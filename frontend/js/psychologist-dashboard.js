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

  // ---------- Reservasi ----------
  const resBox = document.getElementById('psyReservations');
  try {
    const data = await apiFetch('/psychologists/me/reservations');
    renderReservations(data);
  } catch (err) {
    resBox.innerHTML = `<p class="sub">Gagal memuat: ${esc(err.message)}</p>`;
  }

  resBox.addEventListener('click', async (e) => {
    const summaryBtn = e.target.closest('.view-summary');
    if (summaryBtn) {
      const summary = summaryBtn.dataset.summary || '';
      if (!summary) {
        alert('Klien belum mengisi asesmen awal.');
        return;
      }
      alert(`Ringkasan Asesmen Klien:\n\n${summary}\n\nCatatan: ringkasan ini bukan diagnosis dan tidak menggantikan pemeriksaan profesional.`);
      return;
    }

    const statusBtn = e.target.closest('.set-status');
    if (!statusBtn) return;
    const id = statusBtn.dataset.id;
    const status = statusBtn.dataset.status;
    if (!confirm(`Ubah status reservasi #${id} menjadi '${status}'?`)) return;
    try {
      await apiFetch(`/reservations/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      alert('Status reservasi diperbarui.');
      const data = await apiFetch('/psychologists/me/reservations');
      renderReservations(data);
    } catch (err) {
      alert(err.message);
    }
  });

  function renderReservations(data) {
    if (!data.reservations.length) {
      resBox.innerHTML = '<p class="sub">Belum ada reservasi.</p>';
      return;
    }
    const STATUS_OPTIONS = {
      pending: ['confirmed', 'completed', 'cancelled'],
      confirmed: ['completed', 'cancelled'],
      completed: [],
      cancelled: [],
    };
    resBox.innerHTML = data.reservations.map(r => {
      const opts = STATUS_OPTIONS[r.status] || [];
      const statusControls = opts.length
        ? `<div class="status-actions" style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;">
             ${opts.map(s => `<button class="btn btn-secondary btn-sm set-status" data-id="${r.id}" data-status="${s}">${esc(s)}</button>`).join('')}
           </div>`
        : '';
      return `
        <div class="hist-item">
          <div class="name">Klien: ${esc(r.client_name)}</div>
          <div class="meta">${esc(new Date(r.date).toLocaleDateString('id-ID'))} &middot; ${esc(r.start_time.slice(0,5))}-${esc(r.end_time.slice(0,5))}</div>
          <span class="status ${r.status}">${r.status}</span>
          <button class="btn btn-secondary btn-sm view-summary" data-summary="${esc((r.summary_text || '').replace(/"/g, '&quot;'))}" style="margin-top:8px">
            ${r.summary_text ? 'Lihat Skrining' : 'Skrining Belum Tersedia'}
          </button>
          ${statusControls}
        </div>
      `;
    }).join('');
  }

  // ---------- Jadwal Saya ----------
  const schBox = document.getElementById('mySchedules');
  const openAddSch = document.getElementById('openAddSch');
  const addSchForm = document.getElementById('addSchForm');
  const cancelSch = document.getElementById('cancelSch');
  const schFormEl = document.getElementById('schForm');
  const schErr = document.getElementById('schErr');

  async function loadMySchedules() {
    try {
      const user = getAuthUser();
      const psyData = await apiFetch('/psychologists');
      const me = psyData.psychologists?.find(p => p.userId === user.id);
      if (!me) {
        schBox.innerHTML = '<p class="sub">Profil psikolog tidak ditemukan.</p>';
        return;
      }

      const schData = await apiFetch(`/psychologists/${me.id}/schedules`);
      const schedules = schData.schedules || [];
      if (!schedules.length) {
        schBox.innerHTML = '<p class="sub">Belum ada jadwal.</p>';
        return;
      }

      schBox.innerHTML = schedules.map(s => `
        <div class="card">
          <div class="card-row">
            <div class="psy-info">
              <p class="lbl">${esc(s.start_time)} &ndash; ${esc(s.end_time)}</p>
              <p class="sub sub-sm">Hari offset: ${s.day_offset} ${s.date ? `&middot; ${s.date}` : ''}</p>
            </div>
            <div class="action-btns" style="display:flex;gap:8px;">
              <button class="btn btn-secondary btn-sm" onclick="editSch(${s.id}, '${esc(s.start_time)}', '${esc(s.end_time)}', ${s.day_offset}, '${s.date || ''}', '${s.status}')">Ubah</button>
              <button class="btn btn-secondary btn-sm" style="background:var(--danger);color:#fff;" onclick="deleteSch(${s.id})">Hapus</button>
            </div>
          </div>
          <span class="chip">${esc(s.status)}</span>
        </div>
      `).join('');
    } catch (err) {
      schBox.innerHTML = `<p class="sub">Gagal memuat jadwal: ${esc(err.message)}</p>`;
    }
  }

  window.editSch = async (id, curStart, curEnd, curDayOffset, curDate, curStatus) => {
    const start = prompt('Waktu mulai (HH:MM):', curStart);
    if (start === null) return;
    const end = prompt('Waktu selesai (HH:MM):', curEnd);
    if (end === null) return;
    const dayOffset = prompt('Hari offset:', curDayOffset);
    if (dayOffset === null) return;
    const status = prompt('Status (available/booked/blocked):', curStatus);
    if (status === null) return;
    try {
      await apiFetch(`/psychologists/schedules/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ day_offset: Number(dayOffset), start_time: start, end_time: end, status, date: curDate || null }),
      });
      loadMySchedules();
    } catch (err) {
      alert(err.message);
    }
  };

  window.deleteSch = async (id) => {
    if (!confirm('Hapus jadwal ini?')) return;
    try {
      await apiFetch(`/psychologists/schedules/${id}`, { method: 'DELETE' });
      loadMySchedules();
    } catch (err) {
      alert(err.message);
    }
  };

  openAddSch.addEventListener('click', () => {
    addSchForm.style.display = addSchForm.style.display === 'none' ? 'block' : 'none';
    schErr.style.display = 'none';
  });

  cancelSch.addEventListener('click', () => {
    addSchForm.style.display = 'none';
  });

  schFormEl.addEventListener('submit', async (e) => {
    e.preventDefault();
    schErr.style.display = 'none';
    const day_offset = Number(document.getElementById('schDayOffset').value);
    const date = document.getElementById('schDate').value || null;
    const start_time = document.getElementById('schStartTime').value;
    const end_time = document.getElementById('schEndTime').value;
    const status = document.getElementById('schStatus').value;

    if (!day_offset || !start_time || !end_time) {
      schErr.textContent = 'Hari offset, waktu mulai, dan waktu selesai wajib diisi.';
      schErr.style.display = 'block';
      return;
    }

    try {
      await apiFetch('/psychologists/schedules', {
        method: 'POST',
        body: JSON.stringify({ day_offset, date, start_time, end_time, status }),
      });
      addSchForm.style.display = 'none';
      schFormEl.reset();
      loadMySchedules();
    } catch (err) {
      schErr.textContent = err.message || 'Gagal menambahkan jadwal.';
      schErr.style.display = 'block';
    }
  });

  await loadMySchedules();
});
