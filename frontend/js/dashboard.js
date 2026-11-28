function getUser() {
  return getAuthUser();
}

function renderUser() {
  const user = getUser();
  const nameEl = document.getElementById('userName');
  if (user && user.name && nameEl) nameEl.textContent = user.name.split(' ')[0];
}

function esc(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}

const MOOD_LABELS = ['Sangat buruk', 'Buruk', 'Biasa saja', 'Baik', 'Sangat baik'];

const QUOTES = [
  { text: '"Pelan-pelan saja. Kamu tidak harus menyelesaikan semuanya hari ini untuk tetap berarti."', author: 'Daily Reminder' },
  { text: '"Perasaanmu valid. Tidak apa-apa untuk tidak baik-baik saja."', author: 'MindSpace' },
  { text: '"Kamu tidak harus memiliki semuanya sudah beres. Bertumbuh butuh waktu."', author: 'MindSpace' },
  { text: '"Bersikap baik pada dirimu sendiri adalah bentuk keberanian yang tidak terlihat."', author: 'MindSpace' },
];

function fmtTodayKey() {
  const d = new Date();
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 10);
}

async function renderMoodCard() {
  const status = document.getElementById('moodStatus');
  if (!status) return;
  try {
    const data = await apiFetch('/mood');
    const moods = data.moods || [];
    const today = moods.find(m => String(m.logged_at).slice(0, 10) === fmtTodayKey());
    if (today) {
      status.textContent = `Mood hari ini: ${MOOD_LABELS[today.mood_value] || ''}${today.note ? ' — ' + today.note : ''}`;
    } else {
      status.textContent = 'Catat suasana hatimu hari ini.';
    }
  } catch {
    status.textContent = 'Catat suasana hatimu hari ini.';
  }
}

function renderQuote() {
  const textEl = document.getElementById('quoteText');
  const authorEl = document.getElementById('quoteAuthor');
  if (!textEl) return;
  let idx = Math.floor(Math.random() * QUOTES.length);
  textEl.textContent = QUOTES[idx].text;
  if (authorEl) authorEl.textContent = QUOTES[idx].author;
  setInterval(() => {
    idx = (idx + 1) % QUOTES.length;
    textEl.textContent = QUOTES[idx].text;
    if (authorEl) authorEl.textContent = QUOTES[idx].author;
  }, 8000);
}

document.addEventListener('DOMContentLoaded', () => {
  renderUser();
  renderMoodCard();
  renderQuote();

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      try { await apiFetch('/auth/logout', { method: 'POST' }); } catch { /* abaikan */ }
      clearAuth();
      window.location.href = '../index.html';
    });
  }
});
