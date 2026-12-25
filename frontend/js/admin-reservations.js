function esc(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}

function fmtDate(d) {
  const dt = new Date(d);
  return isNaN(dt) ? '' : dt.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

document.addEventListener('DOMContentLoaded', async () => {
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      clearAuth();
      window.location.href = '../index.html';
    });
  }

  const listEl = document.getElementById('resList');
  const searchInput = document.getElementById('resSearch');
  const statusFilter = document.getElementById('resStatusFilter');
  const filterBtn = document.getElementById('filterBtn');

  const STATUS_OPTIONS = {
    pending: ['confirmed', 'completed', 'cancelled'],
    confirmed: ['completed', 'cancelled'],
    completed: [],
    cancelled: [],
  };
  const STATUS_LABELS = { pending: 'Pending', confirmed: 'Confirmed', completed: 'Completed', cancelled: 'Cancelled' };

  async function loadReservations() {
    const q = searchInput.value.trim();
    const status = statusFilter.value;
    const params = new URLSearchParams();
    if (status) params.set('status', status);
    if (q) params.set('q', q);
    const qs = params.toString();
    try {
      const data = await apiFetch(`/admin/reservations${qs ? '?' + qs : ''}`);
      const reservations = data.reservations || [];
      if (!reservations.length) {
        listEl.innerHTML = '<p class="sub">Tidak ada reservasi yang cocok.</p>';
        return;
      }
      listEl.innerHTML = reservations.map(r => {
        const opts = STATUS_OPTIONS[r.status] || [];
        const controls = opts.length
          ? `<div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap;">
               ${opts.map(s => `<button class="btn btn-secondary btn-sm set-status" data-id="${r.id}" data-status="${s}">${esc(STATUS_LABELS[s])}</button>`).join('')}
             </div>`
          : '';
        return `
        <div class="card">
          <div class="card-row">
            <div class="psy-info">
              <h3 class="psy-name" style="font-size:14px;">${esc(r.client_name)}</h3>
              <p class="sub sub-sm" style="color:var(--muted);">${esc(r.client_email)}</p>
            </div>
            <div style="text-align:right;">
              <span class="status ${r.status}">${esc(STATUS_LABELS[r.status] || r.status)}</span>
            </div>
          </div>
          <p class="sub sub-sm">Psikolog: ${esc(r.psychologist_name)}</p>
          <p class="sub sub-sm">${esc(fmtDate(r.date))} &middot; ${esc(r.start_time ? r.start_time.slice(0,5) : '')}-${esc(r.end_time ? r.end_time.slice(0,5) : '')}</p>
          <p class="sub sub-sm">Dibuat: ${esc(fmtDate(r.created_at))}</p>
          ${controls}
        </div>
      `;
      }).join('');
    } catch (err) {
      listEl.innerHTML = `<p class="sub">Gagal memuat reservasi: ${esc(err.message)}</p>`;
    }
  }

  listEl.addEventListener('click', async (e) => {
    const btn = e.target.closest('.set-status');
    if (!btn) return;
    const id = btn.dataset.id;
    const status = btn.dataset.status;
    if (!confirm(`Ubah status reservasi #${id} menjadi '${status}'?`)) return;
    try {
      await apiFetch(`/admin/reservations/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      alert('Status reservasi diperbarui.');
      loadReservations();
    } catch (err) {
      alert(err.message);
    }
  });

  filterBtn.addEventListener('click', loadReservations);
  searchInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') loadReservations(); });
  statusFilter.addEventListener('change', loadReservations);

  await loadReservations();
});
