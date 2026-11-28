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
      <article class="article-card">
        <a href="${esc(a.url)}" target="_blank" rel="noopener noreferrer" class="article-card-link">
          <div class="article-thumb" aria-hidden="true"></div>
          <div class="article-body">
            <h3 class="article-title">${esc(a.title)}</h3>
            <p class="article-excerpt">${esc(a.category_name || 'Umum')} &middot; ${esc(a.source_name || 'Sumber eksternal')} &middot; ${esc(fmtDate(a.published_at))}</p>
            <div class="article-meta"><span>Baca di ${esc(a.source_name || 'Sumber')}</span></div>
          </div>
        </a>
      </article>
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
