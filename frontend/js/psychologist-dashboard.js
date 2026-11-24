function esc(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}

document.addEventListener('DOMContentLoaded', async () => {
  const user = getAuthUser();
  if (user && user.name) {
    document.getElementById('psyName').textContent = user.name;
  }

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      clearAuth();
      window.location.href = '../index.html';
    });
  }

  const box = document.getElementById('psyReservations');
  try {
    const data = await apiFetch('/psychologists/me/reservations');
    if (!data.reservations.length) {
      box.innerHTML = '<p class="sub">Belum ada reservasi.</p>';
      return;
    }
    box.innerHTML = data.reservations.map(r => `
      <div class="hist-item">
        <div class="name">Klien: ${esc(r.client_name)}</div>
        <div class="meta">${esc(new Date(r.date).toLocaleDateString('id-ID'))} &middot; ${esc(r.start_time.slice(0,5))}-${esc(r.end_time.slice(0,5))}</div>
        <span class="status ${r.status}">${r.status}</span>
      </div>
    `).join('');
  } catch (err) {
    box.innerHTML = `<p class="sub">Gagal memuat: ${esc(err.message)}</p>`;
  }
});
