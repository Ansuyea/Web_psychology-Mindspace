const MOOD_LABELS = ['Sangat buruk', 'Buruk', 'Biasa saja', 'Baik', 'Sangat baik'];

function esc(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}

function fmtDate(d) {
  const dt = new Date(d);
  return isNaN(dt) ? '' : dt.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

function fmtTodayKey() {
  const d = new Date();
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 10);
}

function localDayKey(d) {
  const dt = new Date(d);
  if (isNaN(dt)) return '';
  const off = dt.getTimezoneOffset();
  return new Date(dt.getTime() - off * 60000).toISOString().slice(0, 10);
}

let todayMood = null;

function renderMoodPicker() {
  const box = document.getElementById('moodPicker');
  if (!box) return;
  box.innerHTML = MOOD_LABELS.map((label, i) => `
    <label class="mood-group">
      <input type="radio" name="mood" class="mood-input" value="${i}" data-v="${i}" ${todayMood && todayMood.value === i ? 'checked' : ''}>
      <span class="card mood-btn">${esc(label)}</span>
    </label>
  `).join('');

  box.querySelectorAll('.mood-input').forEach(input => {
    input.addEventListener('change', () => selectMood(Number(input.value)));
  });

  const label = document.getElementById('moodLabel');
  if (label) {
    label.textContent = todayMood ? MOOD_LABELS[todayMood.value] : 'Biasa saja';
    label.style.opacity = todayMood ? '1' : '0';
  }
  const saveBtn = document.getElementById('saveMood');
  if (saveBtn) saveBtn.disabled = !todayMood;
}

function selectMood(v) {
  const label = document.getElementById('moodLabel');
  if (label) { label.textContent = MOOD_LABELS[v]; label.style.opacity = '1'; }
  const saveBtn = document.getElementById('saveMood');
  if (saveBtn) saveBtn.disabled = false;
}

async function saveMood() {
  const sel = document.querySelector('#moodPicker .mood-input:checked');
  if (!sel) {
    alert('Pilih suasana hati terlebih dahulu.');
    return;
  }
  const v = Number(sel.value);
  const note = document.getElementById('moodNote').value.trim();
  try {
    const data = await apiFetch('/mood', {
      method: 'POST',
      body: JSON.stringify({ value: v, note: note || null }),
    });
    todayMood = data.mood ? { value: data.mood.mood_value, note: data.mood.note } : { value: v, note: note || null };
    const status = document.getElementById('moodStatus');
    if (status) status.textContent = 'Mood tersimpan. Terima kasih sudah berbagi.';
    const fresh = await apiFetch('/mood');
    moodData = fresh.moods || [];
    await renderMoodHistory({ moods: moodData });
  } catch (err) {
    alert(err.message);
  }
}

let moodData = [];

async function renderMoodHistory(data) {
  const box = document.getElementById('moodHistory');
  if (!box) return;
  const moods = data.moods || [];
  if (!moods.length) {
    box.innerHTML = '<p class="sub">Belum ada catatan mood.</p>';
    return;
  }
  box.innerHTML = moods.map(m => `
    <div class="hist-item">
      <div class="date">${esc(fmtDate(m.logged_at))}</div>
      <p><span class="mood-emoji"></span> ${esc(MOOD_LABELS[m.mood_value] || '')}${m.note ? ' — ' + esc(m.note) : ''}</p>
    </div>
  `).join('');
}

document.addEventListener('DOMContentLoaded', async () => {
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      clearAuth();
      window.location.href = '../index.html';
    });
  }

  const saveBtn = document.getElementById('saveMood');
  if (saveBtn) saveBtn.addEventListener('click', saveMood);

  try {
    const data = await apiFetch('/mood');
    moodData = data.moods || [];
    const t = moodData.find(m => localDayKey(m.logged_at) === fmtTodayKey());
    todayMood = t ? { value: t.mood_value, note: t.note } : null;
    if (todayMood && todayMood.note) {
      const note = document.getElementById('moodNote');
      if (note) note.value = todayMood.note;
    }
  } catch {
    todayMood = null;
    moodData = [];
  }

  renderMoodPicker();
  await renderMoodHistory({ moods: moodData });
});
