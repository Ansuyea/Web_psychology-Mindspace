function esc(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}

const MOOD_EMOJI = ['😞', '🙁', '😐', '🙂', '😄'];
const MOOD_LABELS = ['Sangat buruk', 'Buruk', 'Biasa saja', 'Baik', 'Sangat baik'];

function doLogout() {
  clearAuth();
  window.location.href = '../index.html';
}

function getMoods() {
  try {
    return JSON.parse(localStorage.getItem('mindspace_moods') || '[]');
  } catch {
    return [];
  }
}

function renderMoodHistory(box) {
  const moods = getMoods();
  if (!moods.length) {
    box.innerHTML = '<p class="sub">Belum ada catatan mood.</p>';
    return;
  }
  box.innerHTML = [...moods].reverse().slice(0, 10).map(m => {
    const dt = new Date(m.d);
    return `
      <div class="hist-item">
        <div class="date">${esc(dt.toLocaleDateString('id-ID'))}</div>
        <p><span class="mood-emoji">${MOOD_EMOJI[m.v] || ''}</span> ${esc(MOOD_LABELS[m.v] || '')}${m.n ? ' — ' + esc(m.n) : ''}</p>
      </div>
    `;
  }).join('');
}

async function renderScreeningHistory(box) {
  try {
    const data = await apiFetch('/assessment/attempts');
    if (!data.attempts || !data.attempts.length) {
      box.innerHTML = '<p class="sub">Belum ada riwayat skrining.</p>';
      return;
    }
    box.innerHTML = data.attempts.map(a => `
      <div class="hist-item">
        <div class="date">${esc(new Date(a.completed_at).toLocaleDateString('id-ID'))}</div>
        <p>${esc(a.summary_text)}</p>
      </div>
    `).join('');
  } catch (err) {
    box.innerHTML = `<p class="sub">Gagal memuat riwayat skrining: ${esc(err.message)}</p>`;
  }
}

async function renderReservationHistory(box) {
  try {
    const data = await apiFetch('/reservations');
    if (!data.reservations || !data.reservations.length) {
      box.innerHTML = '<p class="sub">Belum ada reservasi.</p>';
      return;
    }
    box.innerHTML = data.reservations.map(r => `
      <div class="hist-item">
        <div class="date">${esc(r.psychologist_name)} &middot; ${esc(new Date(r.date).toLocaleDateString('id-ID'))}</div>
        <p>${esc(r.start_time.slice(0, 5))}-${esc(r.end_time.slice(0, 5))} <span class="status ${esc(r.status)}">${esc(r.status)}</span></p>
      </div>
    `).join('');
  } catch (err) {
    box.innerHTML = `<p class="sub">Gagal memuat riwayat reservasi: ${esc(err.message)}</p>`;
  }
}

function enterEditMode() {
  const user = getAuthUser();
  document.getElementById('editName').value = (user && user.name) || '';
  document.getElementById('editEmail').value = (user && user.email) || '';
  document.getElementById('editForm').style.display = 'block';
  document.getElementById('profileInfo').style.display = 'none';
  document.getElementById('editErr').textContent = '';
}

async function submitEdit(e) {
  e.preventDefault();
  const body = {};
  const name = document.getElementById('editName').value.trim();
  const currentPassword = document.getElementById('editCurrentPass').value;
  const newPassword = document.getElementById('editNewPass').value;

  if (name) body.name = name;
  if (newPassword) {
    if (!currentPassword) {
      document.getElementById('editErr').textContent = 'Password saat ini wajib diisi untuk mengganti password.';
      return;
    }
    body.currentPassword = currentPassword;
    body.newPassword = newPassword;
  }

  const btn = e.target.querySelector('button[type="submit"]');
  btn.disabled = true;
  try {
    const data = await apiFetch('/auth/me', { method: 'PUT', body: JSON.stringify(body) });
    setAuth(getToken(), data.user);
    document.getElementById('pfName').textContent = data.user.name;
    document.getElementById('pfEmail').textContent = data.user.email;
    document.getElementById('editForm').style.display = 'none';
    document.getElementById('profileInfo').style.display = 'block';
    document.getElementById('pfSuccess').textContent = 'Profil berhasil diperbarui.';
    setTimeout(() => { document.getElementById('pfSuccess').textContent = ''; }, 3000);
  } catch (err) {
    document.getElementById('editErr').textContent = err.message;
  } finally {
    btn.disabled = false;
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  const user = getAuthUser();
  if (user) {
    document.getElementById('pfName').textContent = user.name;
    document.getElementById('pfEmail').textContent = user.email;
    document.getElementById('pfRole').textContent = user.role;
  }

  const logout1 = document.getElementById('logoutBtn');
  const logout2 = document.getElementById('logoutBtn2');
  if (logout1) logout1.addEventListener('click', doLogout);
  if (logout2) logout2.addEventListener('click', doLogout);

  const editBtn = document.getElementById('editBtn');
  const cancelEdit = document.getElementById('cancelEdit');
  const editForm = document.getElementById('editForm');
  if (editBtn) editBtn.addEventListener('click', enterEditMode);
  if (cancelEdit) cancelEdit.addEventListener('click', () => {
    editForm.style.display = 'none';
    document.getElementById('profileInfo').style.display = 'block';
  });
  if (editForm) editForm.addEventListener('submit', submitEdit);

  renderMoodHistory(document.getElementById('moodHistory'));
  await Promise.all([
    renderScreeningHistory(document.getElementById('screenHistory')),
    renderReservationHistory(document.getElementById('reservationHistory')),
  ]);
});
