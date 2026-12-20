function esc(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}

document.addEventListener('DOMContentLoaded', async () => {
  const list = document.getElementById('psychList');
  if (!list) return;

  const params = new URLSearchParams(window.location.search);
  const categoryId = params.get('category_id');

  try {
    const qs = categoryId ? `?category_id=${encodeURIComponent(categoryId)}` : '';
    const data = await apiFetch(`/psychologists${qs}`);
    const { psychologists, hasCategory } = data;

    list.innerHTML = psychologists.map(p => `
      <div class="card card-col quick-card">
        <div class="card-row">
          <div class="ic ic-lg"><svg class="icon" width="28" height="28" aria-hidden="true"><use href="#i-user"/></svg></div>
          <div class="psy-info">
            <h3 class="psy-name">${esc(p.name)} ${p.isRelevant ? '<span class="chip">Relevan</span>' : ''}</h3>
          </div>
        </div>
        <p class="sub sub-sm">${esc(p.bio) || 'Psikolog terverifikasi.'}</p>
        <div class="chips">${p.areas.map(a => `<span class="chip">${esc(a.name)}</span>`).join('')}</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
          <a href="psychologist-detail.html?id=${p.id}" class="btn btn-primary btn-sm">Lihat Profil</a>
          <a href="reservation.html?psychologist_id=${p.id}" class="btn btn-secondary btn-sm">Lihat Jadwal</a>
        </div>
      </div>
    `).join('');

    if (hasCategory && !psychologists.some(p => p.isRelevant)) {
      const note = document.createElement('p');
      note.className = 'sub';
      note.textContent = 'Belum ada psikolog yang spesifik cocok di kategori ini, namun Anda tetap dapat memilih dari daftar berikut.';
      list.parentNode.insertBefore(note, list.nextSibling);
    }
  } catch (err) {
    list.innerHTML = `<p class="sub">Gagal memuat psikolog: ${esc(err.message)}</p>`;
  }
});
