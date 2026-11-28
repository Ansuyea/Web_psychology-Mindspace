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

  const listEl = document.getElementById('scheduleList');
  const addBtn = document.getElementById('openAddForm');
  const addForm = document.getElementById('addForm');
  const cancelBtn = document.getElementById('cancelAdd');
  const addFormEl = document.getElementById('addSchForm');
  const addErr = document.getElementById('addErr');
  const psySelect = document.getElementById('addPsychologistId');

  let psychologists = [];

  async function loadPsychologists() {
    try {
      const data = await apiFetch('/psychologists');
      psychologists = data.psychologists || [];
      psySelect.innerHTML = '<option value="">Pilih psikolog</option>' +
        psychologists.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('');
    } catch (err) {
      psySelect.innerHTML = '<option value="">Gagal memuat psikolog</option>';
    }
  }

  async function loadSchedules() {
    try {
      const data = await apiFetch('/psychologists');
      const { psychologists } = data;
      if (!psychologists.length) {
        listEl.innerHTML = '<p class="sub">Belum ada data psikolog.</p>';
        return;
      }

      const rows = [];
      for (const p of psychologists) {
        try {
          const schData = await apiFetch(`/psychologists/${p.id}/schedules`);
          const schedules = schData.schedules || [];
          schedules.forEach(s => {
            rows.push({ ...s, psychologist_name: p.name });
          });
        } catch {}
      }

      if (!rows.length) {
        listEl.innerHTML = '<p class="sub">Belum ada jadwal.</p>';
        return;
      }

      listEl.innerHTML = rows.map(s => `
        <div class="card">
          <div class="card-row">
            <div class="psy-info">
              <h3 class="psy-name">${esc(s.psychologist_name)}</h3>
              <p class="sub sub-sm" style="color:var(--muted);">Hari offset: ${s.day_offset} ${s.date ? `&middot; ${s.date}` : ''}</p>
            </div>
            <div class="action-btns" style="display:flex;gap:8px;">
              <button class="btn btn-secondary btn-sm" onclick="editSch(${s.id})">Ubah</button>
              <button class="btn btn-secondary btn-sm" style="background:var(--danger);color:#fff;" onclick="deleteSch(${s.id})">Hapus</button>
            </div>
          </div>
          <div style="display:flex;gap:16px;flex-wrap:wrap;margin-top:8px;">
            <span><strong>Waktu:</strong> ${esc(s.start_time)} &ndash; ${esc(s.end_time)}</span>
            <span><strong>Status:</strong> <span class="chip">${esc(s.status)}</span></span>
          </div>
        </div>
      `).join('');
    } catch (err) {
      listEl.innerHTML = `<p class="sub">Gagal memuat jadwal: ${esc(err.message)}</p>`;
    }
  }

  window.editSch = async (id) => {
    const dayOffset = prompt('Hari offset baru:');
    if (dayOffset === null) return;
    const startTime = prompt('Waktu mulai baru (HH:MM):');
    if (startTime === null) return;
    const endTime = prompt('Waktu selesai baru (HH:MM):');
    if (endTime === null) return;
    const status = prompt('Status (available/booked/blocked):', 'available');
    if (status === null) return;
    try {
      await apiFetch(`/admin/schedules/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ day_offset: Number(dayOffset), start_time: startTime, end_time: endTime, status }),
      });
      loadSchedules();
    } catch (err) {
      alert(err.message);
    }
  };

  window.deleteSch = async (id) => {
    if (!confirm('Hapus jadwal ini?')) return;
    try {
      await apiFetch(`/admin/schedules/${id}`, { method: 'DELETE' });
      loadSchedules();
    } catch (err) {
      alert(err.message);
    }
  };

  addBtn.addEventListener('click', () => {
    addForm.style.display = addForm.style.display === 'none' ? 'block' : 'none';
    addErr.style.display = 'none';
  });

  cancelBtn.addEventListener('click', () => {
    addForm.style.display = 'none';
  });

  addFormEl.addEventListener('submit', async (e) => {
    e.preventDefault();
    addErr.style.display = 'none';
    const psychologist_id = Number(psySelect.value);
    const day_offset = Number(document.getElementById('addDayOffset').value);
    const date = document.getElementById('addDate').value || null;
    const start_time = document.getElementById('addStartTime').value;
    const end_time = document.getElementById('addEndTime').value;
    const status = document.getElementById('addStatus').value;

    if (!psychologist_id || !day_offset || !start_time || !end_time) {
      addErr.textContent = 'Psikolog, hari offset, waktu mulai, dan waktu selesai wajib diisi.';
      addErr.style.display = 'block';
      return;
    }

    try {
      await apiFetch('/admin/schedules', {
        method: 'POST',
        body: JSON.stringify({ psychologist_id, day_offset, date, start_time, end_time, status }),
      });
      addForm.style.display = 'none';
      addFormEl.reset();
      loadSchedules();
    } catch (err) {
      addErr.textContent = err.message || 'Gagal menambahkan jadwal.';
      addErr.style.display = 'block';
    }
  });

  await loadPsychologists();
  await loadSchedules();
});
