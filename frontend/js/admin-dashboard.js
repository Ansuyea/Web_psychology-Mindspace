function esc(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}

document.addEventListener('DOMContentLoaded', async () => {
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      clearAuth();
      window.location.href = '../index.html';
    });
  }

  const box = document.getElementById('adminStats');
  try {
    const data = await apiFetch('/admin/stats');
    const s = data.stats;
    const items = [
      { label: 'User', value: s.users },
      { label: 'Psikolog', value: s.psychologists },
      { label: 'Reservasi', value: s.reservations },
      { label: 'Artikel', value: s.articles },
      { label: 'Asesmen', value: s.assessments },
    ];
    box.innerHTML = items.map(i => `
      <div class="mini-card">
        <h4>${esc(i.label)}</h4>
        <p style="font-size:30px;font-weight:700;color:var(--yellow)">${i.value}</p>
      </div>
    `).join('');
  } catch (err) {
    box.innerHTML = `<p class="sub">Gagal memuat: ${esc(err.message)}</p>`;
  }
});
