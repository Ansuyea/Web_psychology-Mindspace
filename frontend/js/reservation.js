function esc(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}

const state = { psychologists: [], schedules: [], selectedPsych: null, selectedSlot: null };

async function hasAssessment() {
  try {
    const data = await apiFetch('/assessment/attempts');
    return data.attempts && data.attempts.length > 0;
  } catch {
    return false;
  }
}

async function loadPsychologists() {
  const data = await apiFetch('/psychologists');
  state.psychologists = data.psychologists;
  const box = document.getElementById('psyList');
  box.innerHTML = state.psychologists.map(p => `
    <div class="psy-opt" data-id="${p.id}">
      <b>${esc(p.name)}</b>
      <span>${esc((p.areas || []).map(a => a.name).join(', '))}</span>
    </div>
  `).join('');
  box.querySelectorAll('.psy-opt').forEach(el => {
    el.addEventListener('click', () => selectPsych(Number(el.dataset.id)));
  });
}

function selectPsych(id) {
  state.selectedPsych = id;
  state.selectedSlot = null;
  document.querySelectorAll('.psy-opt').forEach(el => {
    el.classList.toggle('sel', Number(el.dataset.id) === id);
  });
  loadSchedules(id);
}

async function loadSchedules(id) {
  const data = await apiFetch(`/reservations/schedules?psychologist_id=${id}`);
  state.schedules = data.schedules;
  renderSlots();
}

function renderSlots() {
  const box = document.getElementById('slotList');
  const hint = document.getElementById('slotHint');
  if (!state.schedules.length) {
    box.innerHTML = '';
    hint.textContent = 'Belum ada jadwal tersedia untuk psikolog ini.';
    return;
  }
  hint.textContent = 'Pilih slot jadwal yang tersedia:';
  box.innerHTML = state.schedules.map(s => `
    <div class="slot" data-id="${s.id}">
      <div class="d">${esc(new Date(s.date).toLocaleDateString('id-ID', { weekday:'short', day:'numeric', month:'short' }))}</div>
      <div class="t">${esc(s.start_time.slice(0,5))} - ${esc(s.end_time.slice(0,5))}</div>
    </div>
  `).join('');
  box.querySelectorAll('.slot').forEach(el => {
    el.addEventListener('click', () => selectSlot(Number(el.dataset.id)));
  });
}

function selectSlot(id) {
  state.selectedSlot = id;
  document.querySelectorAll('.slot').forEach(el => {
    el.classList.toggle('sel', Number(el.dataset.id) === id);
  });
  if (id) confirmReserve(id);
}

async function confirmReserve(slotId) {
  if (!confirm('Konfirmasi reservasi untuk jadwal ini?')) return;
  try {
    const data = await apiFetch('/reservations', {
      method: 'POST',
      body: JSON.stringify({ scheduleId: slotId }),
    });
    state.selectedSlot = null;
    document.querySelectorAll('.slot').forEach(el => el.classList.remove('sel'));
    await loadHistory();
    alert(data.message);
  } catch (err) {
    alert(err.message);
    await loadSchedules(state.selectedPsych);
  }
}

async function loadHistory() {
  const box = document.getElementById('historyList');
  try {
    const data = await apiFetch('/reservations');
    if (!data.reservations.length) {
      box.innerHTML = '<p class="sub">Belum ada reservasi.</p>';
      return;
    }
    box.innerHTML = data.reservations.map(r => `
      <div class="hist-item">
        <div class="name">${esc(r.psychologist_name)}</div>
        <div class="meta">${esc(new Date(r.date).toLocaleDateString('id-ID'))} &middot; ${esc(r.start_time.slice(0,5))}-${esc(r.end_time.slice(0,5))}</div>
        <span class="status ${r.status}">${r.status}</span>
        ${r.status === 'pending' ? `<button class="btn sm ghost cancel" data-id="${r.id}">Batalkan</button>` : ''}
      </div>
    `).join('');
    box.querySelectorAll('.cancel').forEach(btn => {
      btn.addEventListener('click', () => cancelRes(Number(btn.dataset.id)));
    });
  } catch (err) {
    box.innerHTML = `<p class="sub">Gagal memuat riwayat: ${esc(err.message)}</p>`;
  }
}

async function cancelRes(id) {
  if (!confirm('Batalkan reservasi ini?')) return;
  try {
    const data = await apiFetch(`/reservations/${id}/cancel`, { method: 'PATCH' });
    alert(data.message);
    await loadHistory();
  } catch (err) {
    alert(err.message);
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      clearAuth();
      window.location.href = '../index.html';
    });
  }

  const gate = document.getElementById('gateBox');
  const content = document.getElementById('resContent');

  const done = await hasAssessment();
  if (!done) {
    gate.style.display = 'block';
    content.style.display = 'none';
    return;
  }

  gate.style.display = 'none';
  content.style.display = 'block';
  try {
    await loadPsychologists();
    const params = new URLSearchParams(window.location.search);
    const preselect = Number(params.get('psychologist_id'));
    if (preselect && state.psychologists.some(p => p.id === preselect)) {
      selectPsych(preselect);
    }
    await loadHistory();
  } catch (err) {
    content.innerHTML = `<div class="res-card"><p class="sub">${esc(err.message)}</p></div>`;
  }
});
