const MOOD_EMOJI = ['😞', '🙁', '😐', '🙂', '😄'];
const MOOD_LABELS = ['Sangat buruk', 'Buruk', 'Biasa saja', 'Baik', 'Sangat baik'];

function getMoods() {
  try {
    return JSON.parse(localStorage.getItem('mindspace_moods') || '[]');
  } catch {
    return [];
  }
}

function saveMoods(moods) {
  localStorage.setItem('mindspace_moods', JSON.stringify(moods.slice(-30)));
}

function fmtDateKey(d) {
  return d.toDateString();
}

function esc(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}

function renderMoodPicker() {
  const box = document.getElementById('moodPicker');
  const today = fmtDateKey(new Date());
  const moods = getMoods();
  const t = moods.find(m => m.d === today);
  box.innerHTML = MOOD_EMOJI.map((e, i) =>
    `<button class="${t && t.v === i ? 'sel' : ''}" data-v="${i}" aria-label="${MOOD_LABELS[i]}">${e}</button>`
  ).join('');
  box.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => selectMood(Number(btn.dataset.v)));
  });
  const note = document.getElementById('moodNote');
  if (note && t) {
    if (t.n) note.value = t.n;
    document.getElementById('moodStatus').textContent = 'Mood hari ini sudah tercatat. Kamu bisa memperbaruinya.';
  }
}

function selectMood(v) {
  document.querySelectorAll('#moodPicker button').forEach(btn => {
    btn.classList.toggle('sel', Number(btn.dataset.v) === v);
  });
  document.getElementById('moodLabel').textContent = MOOD_LABELS[v];
  document.getElementById('moodLabel').style.opacity = '1';
  document.getElementById('saveMood').disabled = false;
}

function saveMood() {
  const sel = document.querySelector('#moodPicker button.sel');
  if (!sel) {
    alert('Pilih suasana hati terlebih dahulu.');
    return;
  }
  const v = Number(sel.dataset.v);
  const note = document.getElementById('moodNote').value.trim();
  const today = fmtDateKey(new Date());
  const moods = getMoods().filter(m => m.d !== today);
  moods.push({ d: today, v, n: note || null });
  saveMoods(moods);
  renderMoodPicker();
  renderMoodHistory();
  document.getElementById('moodStatus').textContent = 'Mood tersimpan. Terima kasih sudah berbagi.';
  document.getElementById('moodLabel').style.opacity = '0';
  document.getElementById('moodNote').value = '';
  document.getElementById('saveMood').disabled = true;
}

function renderMoodHistory() {
  const box = document.getElementById('moodHistory');
  const moods = getMoods();
  if (!moods.length) {
    box.innerHTML = '<p class="sub">Belum ada catatan mood.</p>';
    return;
  }
  box.innerHTML = [...moods].reverse().map(m => {
    const dt = new Date(m.d);
    const emoji = MOOD_EMOJI[m.v] || '';
    const label = MOOD_LABELS[m.v] || '';
    return `
      <div class="hist-item">
        <div class="date">${esc(dt.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}</div>
        <p><span class="mood-emoji">${emoji}</span> ${esc(label)}${m.n ? ' — ' + esc(m.n) : ''}</p>
      </div>
    `;
  }).join('');
}

document.addEventListener('DOMContentLoaded', () => {
  renderMoodPicker();
  renderMoodHistory();

  const saveBtn = document.getElementById('saveMood');
  if (saveBtn) saveBtn.addEventListener('click', saveMood);

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      clearAuth();
      window.location.href = '../index.html';
    });
  }
});
