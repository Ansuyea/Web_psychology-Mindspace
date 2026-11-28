function esc(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}

const SECTION_LABELS = {
  1: 'A. Kondisi Emosional',
  7: 'B. Kondisi Psikologis',
  13: 'C. Permasalahan yang Dihadapi',
  17: 'D. Riwayat Konsultasi',
  20: 'E. Harapan Konsultasi',
};

const state = {
  questions: [],
  psychologists: [],
  schedules: [],
  selectedPsych: null,
  selectedSlot: null,
  profileComplete: false,
  screeningDone: false,
  categoryId: null,
  personalizedPsychologists: [],
};

function showStep(id) {
  document.querySelectorAll('.step').forEach(el => el.classList.remove('active'));
  const el = document.getElementById(id);
  if (el) el.classList.add('active');
  const labels = {
    'step-info': 'Langkah 1 dari 6 &middot; Penjelasan',
    'step-profile': 'Langkah 2 dari 6 &middot; Data Diri',
    'step-screening': 'Langkah 3 dari 6 &middot; Skrining',
    'step-summary': 'Langkah 4 dari 6 &middot; Ringkasan',
    'step-personalize': 'Langkah 5 dari 6 &middot; Pilih Psikolog & Jadwal',
    'step-confirm': 'Langkah 6 dari 6 &middot; Konfirmasi',
  };
  const label = document.getElementById('stepLabel');
  if (label) label.innerHTML = labels[id] || '';
  const order = ['step-info', 'step-profile', 'step-screening', 'step-summary', 'step-personalize', 'step-confirm'];
  const idx = order.indexOf(id);
  const stepEls = document.querySelectorAll('#progressSteps span');
  stepEls.forEach((s, i) => s.classList.toggle('done', i <= idx));
}

async function hasAssessment() {
  try {
    const data = await apiFetch('/assessment/attempts');
    return data.attempts && data.attempts.length > 0;
  } catch {
    return false;
  }
}

async function checkProfile() {
  try {
    const data = await apiFetch('/auth/me');
    const user = data.user;
    state.profileComplete = Boolean(user.name && user.email && user.phone);
    return user;
  } catch {
    state.profileComplete = false;
    return null;
  }
}

async function checkScreening() {
  try {
    const data = await apiFetch('/assessment/attempts');
    const attempts = data.attempts || [];
    if (attempts.length > 0) {
      state.screeningDone = true;
      state.categoryId = attempts[0].identified_category_id || null;
      return attempts[0];
    }
    state.screeningDone = false;
    state.categoryId = null;
    return null;
  } catch {
    state.screeningDone = false;
    state.categoryId = null;
    return null;
  }
}

async function loadProfile() {
  try {
    const data = await apiFetch('/auth/me');
    const user = data.user;
    const nameEl = document.getElementById('pName');
    const phoneEl = document.getElementById('pPhone');
    const emailEl = document.getElementById('pEmail');
    if (nameEl && user.name) nameEl.value = user.name;
    if (phoneEl && user.phone) phoneEl.value = user.phone;
    if (emailEl && user.email) emailEl.value = user.email;
  } catch {
    // ignore, form stays empty
  }
}

async function saveProfile() {
  const nameEl = document.getElementById('pName');
  const phoneEl = document.getElementById('pPhone');
  const emailEl = document.getElementById('pEmail');
  const errEl = document.getElementById('profileErr');

  const name = (nameEl && nameEl.value) ? nameEl.value.trim() : '';
  const phone = (phoneEl && phoneEl.value) ? phoneEl.value.trim() : '';
  const email = (emailEl && emailEl.value) ? emailEl.value.trim() : '';

  if (errEl) errEl.style.display = 'none';

  if (!name) {
    if (errEl) { errEl.textContent = 'Nama wajib diisi.'; errEl.style.display = 'block'; }
    if (nameEl) nameEl.focus();
    return false;
  }
  const okEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!okEmail) {
    if (errEl) { errEl.textContent = 'Email tidak valid.'; errEl.style.display = 'block'; }
    if (emailEl) emailEl.focus();
    return false;
  }
  const p = String(phone).replace(/\D/g, '');
  if (p.length < 10 || p.length > 13) {
    if (errEl) { errEl.textContent = 'Nomor HP wajib diisi dan valid (10-13 digit).'; errEl.style.display = 'block'; }
    if (phoneEl) phoneEl.focus();
    return false;
  }

  try {
    await apiFetch('/auth/me', {
      method: 'PUT',
      body: JSON.stringify({ name, phone }),
    });
    state.profileComplete = true;
    return true;
  } catch (err) {
    if (errEl) { errEl.textContent = err.message || 'Gagal menyimpan data diri.'; errEl.style.display = 'block'; }
    return false;
  }
}

async function showPersonalize() {
  const summaryEl = document.getElementById('personalizeSummary');
  const hintEl = document.getElementById('personalizeHint');
  const listEl = document.getElementById('psyListPersonalize');

  let label = 'Psikolog umum';
  let categoryName = null;

  if (state.categoryId) {
    try {
      const data = await apiFetch('/assessment/questions');
      const cats = data.categories || [];
      const cat = cats.find(c => c.id === state.categoryId);
      if (cat) categoryName = cat.name;
    } catch {}
    label = 'Psikolog sesuai hasil skriningmu';
  }

  if (summaryEl) summaryEl.textContent = label;
  if (hintEl) {
    hintEl.textContent = state.categoryId
      ? 'Berikut psikolog yang spesialisasi sesuai hasil skrining kamu.'
      : 'Hasil skrining tidak mengidentifikasi kategori spesifik. Berikut daftar psikolog umum.';
  }

  await loadPsychologists(categoryName);

  if (listEl) {
    const list = state.personalizedPsychologists.length
      ? state.personalizedPsychologists
      : state.psychologists;
    listEl.innerHTML = list.map(p => `
      <div class="psy-opt" data-id="${p.id}">
        <b>${esc(p.name)}</b>
        <span>${esc((p.areas || []).map(a => a.name).join(', '))}</span>
      </div>
    `).join('');
    listEl.querySelectorAll('.psy-opt').forEach(el => {
      el.addEventListener('click', () => selectPsych(Number(el.dataset.id)));
    });
  }

  showStep('step-personalize');
}

async function loadQuestions() {
  const data = await apiFetch('/assessment/questions');
  state.questions = data.questions || [];
  const root = document.getElementById('assessmentRoot');
  const sorted = [...state.questions].sort((a, b) => a.sortOrder - b.sortOrder);
  const parts = [];
  let currentSection = null;
  for (const q of sorted) {
    if (SECTION_LABELS[q.sortOrder]) {
      currentSection = q.sortOrder;
      parts.push(`<div class="assess-section"><h2>${SECTION_LABELS[q.sortOrder]}</h2></div>`);
    }
    const opts = q.options.map(o => `
      <label>
        <input type="radio" name="q${q.id}" value="${o.id}" data-text="${esc(o.text)}">
        <span>${esc(o.text)}</span>
      </label>
    `).join('');
    const freeText = q.hasFreeText ? `<input class="free-text" data-freetext-for="q${q.id}" placeholder="Tulis jawaban Anda di sini...">` : '';
    parts.push(`
      <div class="q" id="q${q.id}">
        <div class="q-text">${esc(q.text)}${q.isRequired === 'required' ? '<span class="tag">wajib</span>' : ''}</div>
        <div class="opt">${opts}</div>
        ${freeText}
      </div>
    `);
  }
  root.innerHTML = parts.join('');
}

function collectAnswers() {
  const answers = [];
  let valid = true;
  for (const q of state.questions) {
    const sel = document.querySelector(`input[name="q${q.id}"]:checked`);
    const freeInput = document.querySelector(`[data-freetext-for="q${q.id}"]`);
    const freeText = freeInput ? freeInput.value.trim() : '';
    if (!sel) {
      if (q.isRequired === 'required') {
        valid = false;
        const el = document.getElementById(`q${q.id}`);
        if (el) el.style.borderLeft = '3px solid #c4453a';
      } else {
        answers.push({ questionId: q.id, status: 'skipped' });
      }
      continue;
    }
    const optionText = sel.dataset.text;
    const needsText = q.hasFreeText && (optionText === 'Masalah lainnya' || optionText === 'Lainnya');
    if (needsText && !freeText) {
      valid = false;
      const el = document.getElementById(`q${q.id}`);
      if (el) el.style.borderLeft = '3px solid #c4453a';
      continue;
    }
    answers.push({
      questionId: q.id,
      optionId: Number(sel.value),
      optionText,
      status: 'answered',
      text: needsText ? freeText : null,
    });
  }
  return { answers, valid };
}

async function submitScreening() {
  const { answers, valid } = collectAnswers();
  if (!valid) {
    const box = document.getElementById('resultBox');
    box.style.display = 'block';
    box.innerHTML = '<h3 class="psy-name">Perhatian</h3><p class="sub">Mohon lengkapi pertanyaan wajib.</p>';
    return;
  }
  try {
    const data = await apiFetch('/assessment/attempts', {
      method: 'POST',
      body: JSON.stringify({ answers }),
    });
    const box = document.getElementById('resultBox');
    box.style.display = 'block';
    box.innerHTML = `
      <h3 class="psy-name">Ringkasan Asesmen</h3>
      <p class="sub">${esc(data.summary)}</p>
      <p class="sub sub-sm" style="margin-top:10px">Ringkasan ini bukan diagnosis dan tidak menggantikan pemeriksaan profesional.</p>
    `;
    await checkScreening();
    showStep('step-personalize');
    await showPersonalize();
  } catch (err) {
    const box = document.getElementById('resultBox');
    box.style.display = 'block';
    box.innerHTML = `<h3 class="psy-name">Error</h3><p class="sub">${esc(err.message)}</p>`;
  }
}

async function loadPsychologists(categoryName) {
  const data = await apiFetch('/psychologists');
  state.psychologists = data.psychologists || [];

  let list = state.psychologists;
  if (categoryName) {
    const cn = categoryName.toLowerCase();
    const matched = state.psychologists.filter(p =>
      (p.areas || []).some(a => a.name.toLowerCase().includes(cn))
    );
    const unmatched = state.psychologists.filter(p =>
      !(p.areas || []).some(a => a.name.toLowerCase().includes(cn))
    );
    list = [...matched, ...unmatched];
    state.personalizedPsychologists = matched;
  } else {
    state.personalizedPsychologists = [];
  }

  const box = document.getElementById('psyListPersonalize');
  if (box) {
    box.innerHTML = list.map(p => `
      <div class="psy-opt" data-id="${p.id}">
        <b>${esc(p.name)}</b>
        <span>${esc((p.areas || []).map(a => a.name).join(', '))}</span>
      </div>
    `).join('');
    box.querySelectorAll('.psy-opt').forEach(el => {
      el.addEventListener('click', () => selectPsych(Number(el.dataset.id)));
    });
  }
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
  try {
    const data = await apiFetch(`/reservations/schedules?psychologist_id=${id}`);
    state.schedules = data.schedules || [];
    renderSlots();
  } catch (err) {
    const hint = document.getElementById('slotHint');
    if (hint) hint.textContent = err.message;
  }
}

function renderSlots() {
  const box = document.getElementById('slotList');
  const hint = document.getElementById('slotHint');
  if (!state.schedules.length) {
    box.innerHTML = '';
    if (hint) hint.textContent = 'Belum ada jadwal tersedia untuk psikolog ini.';
    return;
  }
  if (hint) hint.textContent = 'Pilih slot jadwal yang tersedia:';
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
  const slot = state.schedules.find(s => s.id === id);
  const info = document.getElementById('confirmInfo');
  const btn = document.getElementById('confirmBtn');
  if (info && slot) {
    info.textContent = `${esc(new Date(slot.date).toLocaleDateString('id-ID', { weekday:'long', day:'numeric', month:'long' }))} • ${esc(slot.start_time.slice(0,5))} - ${esc(slot.end_time.slice(0,5))}`;
  }
  if (btn) {
    btn.disabled = false;
    btn.textContent = 'Konfirmasi Reservasi';
  }
  loadHistory();
  showStep('step-confirm');
}

async function confirmReserve() {
  if (!state.selectedSlot) return;
  if (!confirm('Konfirmasi reservasi untuk jadwal ini?')) return;
  try {
    const data = await apiFetch('/reservations', {
      method: 'POST',
      body: JSON.stringify({ scheduleId: state.selectedSlot }),
    });
    const info = document.getElementById('confirmInfo');
    if (info) info.textContent = 'Reservasi berhasil dibuat. Terima kasih!';
    const btn = document.getElementById('confirmBtn');
    if (btn) btn.disabled = true;
    state.selectedSlot = null;
    await loadHistory();
    showStep('step-confirm');
  } catch (err) {
    alert(err.message);
    await loadSchedules(state.selectedPsych);
  }
}

async function loadHistory() {
  const box = document.getElementById('historyList');
  if (!box) return;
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
        ${r.status === 'pending' ? `<button class="btn btn-secondary btn-sm cancel" data-id="${r.id}" style="margin-top:8px">Batalkan</button>` : ''}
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

  const startBtn = document.getElementById('startScreening');
  if (startBtn) startBtn.addEventListener('click', async () => {
    await checkProfile();
    if (!state.profileComplete) {
      showStep('step-profile');
      await loadProfile();
      return;
    }
    showStep('step-screening');
    await loadQuestions();
  });

  const saveProfileBtn = document.getElementById('saveProfile');
  if (saveProfileBtn) saveProfileBtn.addEventListener('click', async () => {
    const ok = await saveProfile();
    if (ok) {
      await checkScreening();
      if (state.screeningDone) {
        showPersonalize();
      } else {
        showStep('step-info');
      }
    }
  });

  const submitBtn = document.getElementById('submitBtn');
  if (submitBtn) submitBtn.addEventListener('click', submitScreening);

  const confirmBtn = document.getElementById('confirmBtn');
  if (confirmBtn) confirmBtn.addEventListener('click', confirmReserve);

  const profileForm = document.getElementById('profileForm');
  if (profileForm) {
    profileForm.addEventListener('submit', (e) => e.preventDefault());
  }

  // Orchestrasi alur awal
  await checkProfile();
  if (!state.profileComplete) {
    showStep('step-profile');
    await loadProfile();
    return;
  }

  await checkScreening();
  if (state.screeningDone) {
    showPersonalize();
  } else {
    showStep('step-info');
  }
});
