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
    renderTrend();
    await renderMoodHistory({ moods: moodData });
  } catch (err) {
    alert(err.message);
  }
}

let moodData = [];
let trendDays = 7;

function moodBadge(i) {
  const faces = ['😞', '😕', '😐', '🙂', '😄'];
  return faces[i] || faces[2];
}

function renderTrend() {
  const box = document.getElementById('moodTrend');
  if (!box) return;
  const map = new Map(moodData.map(m => [localDayKey(m.logged_at), m.mood_value]));
  const days = [];
  const today = new Date();
  for (let k = trendDays - 1; k >= 0; k--) {
    const d = new Date(today);
    d.setDate(d.getDate() - k);
    const key = localDayKey(d);
    days.push({ key, value: map.has(key) ? map.get(key) : null });
  }

  const W = 720, H = 180, padB = 26, padT = 18;
  const innerW = W - 16, innerH = H - padB - padT;
  const bw = Math.max(8, Math.min(26, (innerW / days.length) - 6));
  const gap = (innerW - bw * days.length) / Math.max(1, days.length - 1);

  const bars = days.map((d, i) => {
    const x = 8 + i * (bw + gap);
    const val = Math.min(4, Math.max(0, d.value));
    const h = d.value == null ? 10 : Math.max(10, (val + 1) / 5 * innerH);
    const y = padT + innerH - h;
    const label = new Date(d.key + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
    return `<g>
      <rect class="bar ${d.value == null ? 'empty' : ''}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="4">
        <title>${d.value == null ? 'Tidak ada catatan' : moodBadge(d.value)} — ${label}</title>
      </rect>
      ${d.value != null ? `<text class="bar-value" x="${(x + bw / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle">${d.value + 1}</text>` : ''}
      <text class="bar-label" x="${(x + bw / 2).toFixed(1)}" y="${H - 8}" text-anchor="middle" ${i % 4 === 0 ? '' : 'opacity="0.35"'}>${esc(label)}</text>
    </g>`;
  }).join('');

  box.innerHTML = `
    <svg class="trend-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafik tren mood ${trendDays} hari terakhir">
      ${bars}
    </svg>
    <div class="trend-legend">
      <span class="lg"><span class="swatch" style="background:var(--navy-primary)"></span> Nilai mood (1–5)</span>
      <span class="lg"><span class="swatch" style="background:rgba(38,50,77,0.12)"></span> Tidak ada catatan</span>
    </div>`;
}

function refreshTrendButtons() {
  document.querySelectorAll('.trend-toggle .btn').forEach(b => {
    b.classList.toggle('on', Number(b.dataset.days) === trendDays);
  });
}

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

  document.querySelectorAll('.trend-toggle .btn').forEach(b => {
    b.addEventListener('click', () => {
      trendDays = Number(b.dataset.days) || 7;
      refreshTrendButtons();
      renderTrend();
    });
  });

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
  refreshTrendButtons();
  renderTrend();
  await renderMoodHistory({ moods: moodData });
});
