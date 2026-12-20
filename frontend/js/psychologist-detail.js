function esc(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}

function fmtDate(d) {
  const dt = new Date(d);
  return isNaN(dt) ? '' : dt.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });
}

document.addEventListener('DOMContentLoaded', async () => {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  if (!id) {
    window.location.href = 'psychologists.html';
    return;
  }

  const titleEl = document.getElementById('psyTitle');
  const licenseEl = document.getElementById('psyLicense');
  const profileEl = document.getElementById('psyProfile');
  const schedEl = document.getElementById('psySchedules');

  try {
    const data = await apiFetch(`/psychologists/${id}`);
    const p = data.psychologist;
    const schedules = data.schedules || [];

    titleEl.textContent = p.name;
    licenseEl.textContent = p.licenseNo ? `Lisensi: ${p.licenseNo}` : 'Psikolog terverifikasi';

    profileEl.innerHTML = `
      <div class="card-row">
        <div class="ic ic-lg"><svg class="icon" width="32" height="32" aria-hidden="true"><use href="#i-user"/></svg></div>
        <div class="psy-info">
          <h3 class="psy-name">${esc(p.name)}</h3>
          <p class="sub sub-sm" style="color:var(--muted);">${esc(p.email || '')}${p.phone ? ' &middot; ' + esc(p.phone) : ''}</p>
        </div>
      </div>
      <p class="sub mt-8">${esc(p.bio) || 'Psikolog terverifikasi di MindSpace.'}</p>
      <div class="chips" style="margin-top:12px;">
        ${(p.areas || []).length ? p.areas.map(a => `<span class="chip">${esc(a.name)}</span>`).join('') : '<span class="chip">Konsultasi umum</span>'}
      </div>
      <div class="sub mt-8">
        <a href="reservation.html?psychologist_id=${p.id}" class="btn btn-primary btn-sm">Buat Reservasi</a>
      </div>
    `;

    if (!schedules.length) {
      schedEl.innerHTML = '<p class="sub">Belum ada jadwal tersedia untuk psikolog ini.</p>';
      return;
    }

    schedEl.innerHTML = schedules.map(s => `
      <div class="card">
        <p class="lbl">${esc(fmtDate(s.date))}</p>
        <p class="sub">${esc(s.start_time.slice(0,5))} – ${esc(s.end_time.slice(0,5))}</p>
        <a href="reservation.html?psychologist_id=${p.id}" class="btn btn-secondary btn-sm" style="margin-top:8px;">Pilih Slot</a>
      </div>
    `).join('');
  } catch (err) {
    profileEl.innerHTML = `<p class="sub">Gagal memuat profil psikolog: ${esc(err.message)}</p>`;
  }
});
