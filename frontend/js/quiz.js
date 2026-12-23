function esc(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}

// Daftar tes. Isi `url` dengan link eksternal dari web lain.
// Biarkan "#" sampai link siap — tombol akan dinonaktifkan sementara.
const TESTS = [
  {
    id: 'mbti',
    name: 'Tes MBTI',
    description: 'Kenali tipe kepribadianmu (16 tipe) melalui tes dari pihak ketiga.',
    url: 'https://funnel.16types.ai/id?utm_source=google&utm_medium=cpc&utm_campaign=23937784921&utm_content=208656674868&utm_term=824755011249&utm_channel=gsrc&utm_mar=yurii&gad_source=1&gad_campaignid=23937784921&gbraid=0AAAABDheCqH-Fy4xSxOmYmS6S8iUiKpv-&gclid=CjwKCAiA_63ZBhBpEiwASTBhpFh6YeyvJ2zfultNITXsPm5Gif8kvSdqHDyM2rciH7ZWMvsJYXbGmBoCT9kQAvD_BwE',
  },
  {
    id: 'kecerdasan',
    name: 'Tes Kecerdasan',
    description: 'Ukur potensi kecerdasan umum dengan tes dari pihak ketiga.',
    url: 'https://www.myiqtested.com/id/',
  },
  {
    id: 'stres',
    name: 'Tes Tingkat Stres',
    description: 'Pahami tingkat stres yang kamu alami dengan tes dari pihak ketiga.',
    url: 'https://satupersen.net/psikotes-online-gratis/tes-tingkat-stress',
  },
];

document.addEventListener('DOMContentLoaded', () => {
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      clearAuth();
      window.location.href = '../index.html';
    });
  }

  const list = document.getElementById('quizList');
  if (!list) return;

  list.innerHTML = TESTS.map(t => {
    const ready = t.url && t.url !== '#';
    return `
      <div class="card card-col quick-card">
        <div class="ic"><svg class="icon" width="26" height="26" aria-hidden="true"><use href="#i-flask"/></svg></div>
        <h3>${esc(t.name)}</h3>
        <p>${esc(t.description)}</p>
        ${ready
          ? `<a href="${esc(t.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm" style="align-self:flex-start">Mulai Tes</a>`
          : `<span class="btn btn-primary btn-sm" style="align-self:flex-start;opacity:.6;pointer-events:none;">Link segera hadir</span>`}
      </div>
    `;
  }).join('');
});
