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
      <div class="psy">
        <div class="av">${esc(p.name.charAt(0))}</div>
        <div class="psy-info">
          <h3>${esc(p.name)} ${p.isRelevant ? '<span class="chip" style="background:var(--yellow);color:var(--purple-dark)">Relevan</span>' : ''}</h3>
          <div class="field">${esc(p.bio) || 'Psikolog terverifikasi.'}</div>
          <div class="chips">${p.areas.map(a => `<span class="chip">${esc(a.name)}</span>`).join('')}</div>
          <a href="reservation.html?psychologist_id=${p.id}" class="btn primary sm" style="margin-top:16px">Lihat Jadwal</a>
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
