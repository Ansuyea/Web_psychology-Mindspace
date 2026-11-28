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

  const listEl = document.getElementById('psyList');
  const addBtn = document.getElementById('openAddForm');
  const addForm = document.getElementById('addForm');
  const cancelBtn = document.getElementById('cancelAdd');
  const addFormEl = document.getElementById('addPsyForm');
  const addErr = document.getElementById('addErr');
  const areaBox = document.getElementById('addAreaIds');

  let areas = [];

  async function loadAreas() {
    try {
      const data = await apiFetch('/psychologists/categories');
      areas = data.categories || [];
      areaBox.innerHTML = areas.map(a => `
        <label style="display:flex;align-items:center;gap:6px;">
          <input type="checkbox" name="area_ids" value="${a.id}" />
          <span>${esc(a.name)}</span>
        </label>
      `).join('');
    } catch (err) {
      areaBox.innerHTML = `<p class="sub">Gagal memuat bidang keahlian: ${esc(err.message)}</p>`;
    }
  }

  async function loadPsychologists() {
    try {
      const data = await apiFetch('/psychologists');
      const { psychologists } = data;
      if (!psychologists.length) {
        listEl.innerHTML = '<p class="sub">Belum ada data psikolog.</p>';
        return;
      }
      listEl.innerHTML = psychologists.map(p => `
        <div class="card">
          <div class="card-row">
            <div class="ic ic-lg"><svg class="icon" width="28" height="28" aria-hidden="true"><use href="#i-user"/></svg></div>
            <div class="psy-info">
              <h3 class="psy-name">${esc(p.name)}</h3>
              <p class="sub sub-sm" style="color:var(--muted);">${esc(p.licenseNo || '-')}</p>
            </div>
            <div class="action-btns" style="display:flex;gap:8px;">
              <button class="btn btn-secondary btn-sm" onclick="editPsy(${p.id})">Ubah</button>
              <button class="btn btn-secondary btn-sm" onclick="resetPsyPassword(${p.userId})">Reset Sandi</button>
              <button class="btn btn-secondary btn-sm" style="background:var(--danger);color:#fff;" onclick="deletePsy(${p.id})">Hapus</button>
            </div>
          </div>
          <p class="sub sub-sm">${esc(p.bio || '-')}</p>
          <div class="chips" style="margin-top:8px;">
            ${(p.areas || []).map(a => `<span class="chip">${esc(a.name)}</span>`).join('')}
          </div>
        </div>
      `).join('');
    } catch (err) {
      listEl.innerHTML = `<p class="sub">Gagal memuat psikolog: ${esc(err.message)}</p>`;
    }
  }

  window.editPsy = async (id) => {
    const bio = prompt('Bio baru:');
    if (bio === null) return;
    try {
      await apiFetch(`/admin/psychologists/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ bio }),
      });
      loadPsychologists();
    } catch (err) {
      alert(err.message);
    }
  };

  window.deletePsy = async (id) => {
    if (!confirm('Hapus psikolog ini?')) return;
    try {
      await apiFetch(`/admin/psychologists/${id}`, { method: 'DELETE' });
      loadPsychologists();
    } catch (err) {
      alert(err.message);
    }
  };

  window.resetPsyPassword = async (userId) => {
    const newPass = prompt('Password baru untuk psikolog ini (minimal 8 karakter):');
    if (!newPass) return;
    if (newPass.length < 8) {
      alert('Password minimal 8 karakter.');
      return;
    }
    try {
      await apiFetch(`/admin/reset-password/${userId}`, {
        method: 'POST',
        body: JSON.stringify({ new_password: newPass }),
      });
      alert('Password berhasil direset. Beri tahu psikolog tentang sandi baru.');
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
    const name = document.getElementById('addName').value.trim();
    const email = document.getElementById('addEmail').value.trim();
    const phone = document.getElementById('addPhone').value.trim();
    const password = document.getElementById('addPassword').value;
    const bio = document.getElementById('addBio').value.trim();
    const licenseNo = document.getElementById('addLicenseNo').value.trim();
    const areaInputs = document.querySelectorAll('input[name="area_ids"]:checked');
    const service_area_ids = Array.from(areaInputs).map(i => Number(i.value));

    if (!name || !email || !phone || !password) {
      addErr.textContent = 'Nama, email, nomor HP, dan password wajib diisi.';
      addErr.style.display = 'block';
      return;
    }
    if (password.length < 8) {
      addErr.textContent = 'Password minimal 8 karakter.';
      addErr.style.display = 'block';
      return;
    }

    try {
      await apiFetch('/admin/psychologists', {
        method: 'POST',
        body: JSON.stringify({ name, email, phone, password, bio, license_no: licenseNo, service_area_ids }),
      });
      addForm.style.display = 'none';
      addFormEl.reset();
      loadPsychologists();
    } catch (err) {
      addErr.textContent = err.message || 'Gagal menambahkan psikolog.';
      addErr.style.display = 'block';
    }
  });

  await loadAreas();
  await loadPsychologists();
});
