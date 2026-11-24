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

async function renderRingkasan() {
  const box = document.getElementById('ringkasan');
  if (!box) return;

  try {
    const [assesData, resData] = await Promise.all([
      apiFetch('/assessment/attempts'),
      apiFetch('/reservations'),
    ]);

    const attempts = assesData.attempts || [];
    const reservations = resData.reservations || [];
    const upcoming = reservations.filter(r => r.status === 'pending' || r.status === 'confirmed');

    const parts = [];

    const lastAss = attempts[0];
    parts.push(`
      <div class="mini-card">
        <h4>Asesmen Terakhir</h4>
        ${lastAss
          ? `<p>${esc(lastAss.summary_text)}</p><span class="mini-date">${esc(new Date(lastAss.completed_at).toLocaleDateString('id-ID'))}</span>`
          : '<p class="sub">Belum ada asesmen.</p>'}
      </div>
    `);

    parts.push(`
      <div class="mini-card">
        <h4>Reservasi Mendatang</h4>
        ${upcoming.length
          ? upcoming.slice(0, 3).map(r => `
              <p class="res-line">
                <b>${esc(r.psychologist_name)}</b> &middot; ${esc(new Date(r.date).toLocaleDateString('id-ID'))} ${esc(r.start_time.slice(0,5))} — <span class="status ${r.status}">${r.status}</span>
              </p>
            `).join('')
          : '<p class="sub">Tidak ada reservasi mendatang.</p>'}
      </div>
    `);

    box.innerHTML = parts.join('');
  } catch {
    box.innerHTML = '<p class="sub">Ringkasan tidak tersedia.</p>';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  renderUser();
  renderRingkasan();

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      try { await apiFetch('/auth/logout', { method: 'POST' }); } catch { /* abaikan */ }
      clearAuth();
      window.location.href = '../index.html';
    });
  }
});
