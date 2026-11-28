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

  const listEl = document.getElementById('areaList');
  const addBtn = document.getElementById('openAddForm');
  const addForm = document.getElementById('addForm');
  const cancelBtn = document.getElementById('cancelAdd');
  const addFormEl = document.getElementById('addAreaForm');
  const addErr = document.getElementById('addErr');

  async function loadAreas() {
    try {
      const data = await apiFetch('/psychologists/categories');
      const areas = data.categories || [];
      if (!areas.length) {
        listEl.innerHTML = '<p class="sub">Belum ada bidang keahlian.</p>';
        return;
      }
      listEl.innerHTML = areas.map(a => `
        <div class="card">
          <div class="card-row">
            <div class="psy-info">
              <h3 class="psy-name">${esc(a.name)}</h3>
              <p class="sub sub-sm" style="color:var(--muted);">ID: ${a.id}</p>
            </div>
            <div class="action-btns" style="display:flex;gap:8px;">
              <button class="btn btn-secondary btn-sm" onclick="editArea(${a.id}, '${esc(a.name)}', '${esc(a.description || '')}')">Ubah</button>
              <button class="btn btn-secondary btn-sm" style="background:var(--danger);color:#fff;" onclick="deleteArea(${a.id})">Hapus</button>
            </div>
          </div>
          ${a.description ? `<p class="sub sub-sm">${esc(a.description)}</p>` : ''}
        </div>
      `).join('');
    } catch (err) {
      listEl.innerHTML = `<p class="sub">Gagal memuat bidang keahlian: ${esc(err.message)}</p>`;
    }
  }

  window.editArea = async (id, currentName, currentDesc) => {
    const name = prompt('Nama baru:', currentName);
    if (name === null) return;
    const desc = prompt('Deskripsi baru:', currentDesc);
    if (desc === null) return;
    try {
      await apiFetch(`/admin/service-areas/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ name, description: desc }),
      });
      loadAreas();
    } catch (err) {
      alert(err.message);
    }
  };

  window.deleteArea = async (id) => {
    if (!confirm('Hapus bidang keahlian ini?')) return;
    try {
      await apiFetch(`/admin/service-areas/${id}`, { method: 'DELETE' });
      loadAreas();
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
    const name = document.getElementById('addAreaName').value.trim();
    const desc = document.getElementById('addAreaDesc').value.trim();
    if (!name) {
      addErr.textContent = 'Nama bidang wajib diisi.';
      addErr.style.display = 'block';
      return;
    }
    try {
      await apiFetch('/admin/service-areas', {
        method: 'POST',
        body: JSON.stringify({ name, description: desc }),
      });
      addForm.style.display = 'none';
      addFormEl.reset();
      loadAreas();
    } catch (err) {
      addErr.textContent = err.message || 'Gagal menambahkan bidang keahlian.';
      addErr.style.display = 'block';
    }
  });

  await loadAreas();
});
