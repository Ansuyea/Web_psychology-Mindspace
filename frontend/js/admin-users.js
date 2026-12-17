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

  const listEl = document.getElementById('userList');
  const addBtn = document.getElementById('openAddForm');
  const addForm = document.getElementById('addForm');
  const cancelBtn = document.getElementById('cancelAdd');
  const addFormEl = document.getElementById('addUserForm');
  const addErr = document.getElementById('addErr');

  const ROLE_LABELS = { user: 'User', psychologist: 'Psikolog', admin: 'Admin' };

  async function loadUsers() {
    try {
      const data = await apiFetch('/admin/users');
      const { users } = data;
      if (!users.length) {
        listEl.innerHTML = '<p class="sub">Belum ada akun.</p>';
        return;
      }
      listEl.innerHTML = users.map(u => `
        <div class="card">
          <div class="card-row">
            <div class="ic ic-lg"><svg class="icon" width="28" height="28" aria-hidden="true"><use href="#i-user"/></svg></div>
            <div class="psy-info">
              <h3 class="psy-name">${esc(u.name)}</h3>
              <p class="sub sub-sm" style="color:var(--muted);">${esc(u.email)}</p>
            </div>
            <div class="action-btns" style="display:flex;gap:8px;">
              <select class="form-input role-select" data-id="${u.id}" style="width:auto;padding:6px 10px;font-size:13px;">
                ${Object.entries(ROLE_LABELS).map(([v, l]) => `<option value="${v}" ${u.role === v ? 'selected' : ''}>${l}</option>`).join('')}
              </select>
              <button class="btn btn-secondary btn-sm" style="background:var(--danger);color:#fff;" onclick="deleteUser(${u.id})">Hapus</button>
            </div>
          </div>
          <p class="sub sub-sm">Phone: ${esc(u.phone || '-')} &middot; Bergabung: ${esc(fmtDate(u.created_at))}</p>
        </div>
      `).join('');
    } catch (err) {
      listEl.innerHTML = `<p class="sub">Gagal memuat akun: ${esc(err.message)}</p>`;
    }
  }

  window.deleteUser = async (id) => {
    if (!confirm('Hapus akun ini? Tindakan ini tidak dapat dibatalkan.')) return;
    try {
      await apiFetch(`/admin/users/${id}`, { method: 'DELETE' });
      loadUsers();
    } catch (err) {
      alert(err.message);
    }
  };

  listEl.addEventListener('change', async (e) => {
    const sel = e.target.closest('.role-select');
    if (!sel) return;
    const id = sel.dataset.id;
    const role = sel.value;
    try {
      await apiFetch(`/admin/users/${id}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      });
      alert('Role diperbarui.');
      loadUsers();
    } catch (err) {
      alert(err.message);
      loadUsers();
    }
  });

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
    const role = document.getElementById('addRole').value;

    if (password.length < 8) {
      addErr.textContent = 'Password minimal 8 karakter.';
      addErr.style.display = 'block';
      return;
    }

    try {
      await apiFetch('/admin/users', {
        method: 'POST',
        body: JSON.stringify({ name, email, phone, password, role }),
      });
      addForm.style.display = 'none';
      addFormEl.reset();
      loadUsers();
    } catch (err) {
      addErr.textContent = err.message || 'Gagal menambahkan akun.';
      addErr.style.display = 'block';
    }
  });

  await loadUsers();
});
