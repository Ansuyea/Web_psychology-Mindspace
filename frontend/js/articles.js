function esc(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}

function fmtDate(d) {
  const dt = new Date(d);
  return isNaN(dt) ? '' : dt.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}

async function renderArticles(filter) {
  const list = document.getElementById('artList');
  if (!list) return;
  try {
    const qs = filter ? `?q=${encodeURIComponent(filter)}` : '';
    const data = await apiFetch(`/articles${qs}`);
    const articles = data.articles || [];
    list.innerHTML = articles.length ? articles.map(a => `
      <div class="art">
        <h3>${esc(a.title)}</h3>
        <div class="art-meta">${esc(a.category_name || 'Umum')} &middot; ${esc(a.source_name || 'Sumber eksternal')} &middot; ${esc(fmtDate(a.published_at))}</div>
        <a href="${esc(a.url)}" target="_blank" rel="noopener noreferrer" class="btn sm ghost" style="margin-top:16px">Baca di ${esc(a.source_name || 'Sumber')}</a>
      </div>
    `).join('') : '<p class="sub">Artikel tidak ditemukan.</p>';
  } catch (err) {
    list.innerHTML = `<p class="sub">Gagal memuat artikel: ${esc(err.message)}</p>`;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  renderArticles('');
  const search = document.getElementById('artSearch');
  if (search) {
    let timer;
    search.addEventListener('input', (e) => {
      clearTimeout(timer);
      timer = setTimeout(() => renderArticles(e.target.value), 300);
    });
  }
});
