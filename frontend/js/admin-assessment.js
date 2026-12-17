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

  let categories = [];
  let questions = [];
  let selectedOptionQuestionId = null;

  // ---------- Tabs ----------
  const tabBtns = document.querySelectorAll('.tab-btn');
  const panes = document.querySelectorAll('.tab-pane');
  function switchTab(name) {
    tabBtns.forEach(b => b.classList.toggle('on', b.dataset.tab === name));
    panes.forEach(p => { p.style.display = p.id === 'pane-' + name ? '' : 'none'; });
  }
  tabBtns.forEach(b => b.addEventListener('click', () => switchTab(b.dataset.tab)));

  // ---------- Kategori ----------
  const catList = document.getElementById('catList');
  const openAddCat = document.getElementById('openAddCat');
  const addCatForm = document.getElementById('addCatForm');
  const catFormTitle = document.getElementById('catFormTitle');
  const cancelCat = document.getElementById('cancelCat');
  const catForm = document.getElementById('catForm');
  const catErr = document.getElementById('catErr');
  let editCatId = null;

  async function loadCategories() {
    try {
      const data = await apiFetch('/admin/assessment/categories');
      categories = data.categories || [];
      const qSel = document.getElementById('qCat');
      qSel.innerHTML = '<option value="">Tanpa kategori</option>' + categories.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('');
      if (!categories.length) {
        catList.innerHTML = '<p class="sub">Belum ada kategori.</p>';
        return;
      }
      catList.innerHTML = categories.map(c => `
        <div class="card">
          <div class="card-row">
            <div class="psy-info">
              <h3 class="psy-name">${esc(c.name)}</h3>
              <p class="sub sub-sm" style="color:var(--muted);">Urutan: ${c.sort_order}</p>
            </div>
            <div class="action-btns" style="display:flex;gap:8px;">
              <button class="btn btn-secondary btn-sm" onclick="editCat(${c.id})">Ubah</button>
              <button class="btn btn-secondary btn-sm" style="background:var(--danger);color:#fff;" onclick="deleteCat(${c.id})">Hapus</button>
            </div>
          </div>
          ${c.description ? `<p class="sub sub-sm">${esc(c.description)}</p>` : ''}
        </div>
      `).join('');
      await loadOptionQuestionSel();
    } catch (err) {
      catList.innerHTML = `<p class="sub">Gagal memuat kategori: ${esc(err.message)}</p>`;
    }
  }

  function resetCatForm() {
    editCatId = null;
    catFormTitle.textContent = 'Tambah Kategori';
    catForm.reset();
    document.getElementById('catSort').value = '0';
    catErr.style.display = 'none';
  }

  window.editCat = (id) => {
    const c = categories.find(x => x.id === id);
    if (!c) return;
    editCatId = id;
    catFormTitle.textContent = 'Ubah Kategori';
    document.getElementById('catName').value = c.name || '';
    document.getElementById('catDesc').value = c.description || '';
    document.getElementById('catSort').value = c.sort_order != null ? c.sort_order : 0;
    catErr.style.display = 'none';
    addCatForm.style.display = 'block';
    addCatForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  window.deleteCat = async (id) => {
    if (!confirm('Hapus kategori ini? Pertanyaan di dalamnya akan menjadi tanpa kategori.')) return;
    try {
      await apiFetch(`/admin/assessment/categories/${id}`, { method: 'DELETE' });
      loadCategories();
    } catch (err) {
      alert(err.message);
    }
  };

  openAddCat.addEventListener('click', () => {
    resetCatForm();
    addCatForm.style.display = addCatForm.style.display === 'none' ? 'block' : 'none';
  });
  cancelCat.addEventListener('click', () => { addCatForm.style.display = 'none'; resetCatForm(); });

  catForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    catErr.style.display = 'none';
    const name = document.getElementById('catName').value.trim();
    const description = document.getElementById('catDesc').value.trim();
    const sortOrder = Number(document.getElementById('catSort').value || 0);
    if (!name) { catErr.textContent = 'Nama kategori wajib diisi.'; catErr.style.display = 'block'; return; }
    const payload = { name, description: description || null, sortOrder };
    try {
      if (editCatId) await apiFetch(`/admin/assessment/categories/${editCatId}`, { method: 'PUT', body: JSON.stringify(payload) });
      else await apiFetch('/admin/assessment/categories', { method: 'POST', body: JSON.stringify(payload) });
      addCatForm.style.display = 'none';
      resetCatForm();
      loadCategories();
    } catch (err) {
      catErr.textContent = err.message; catErr.style.display = 'block';
    }
  });

  // ---------- Pertanyaan ----------
  const qList = document.getElementById('qList');
  const openAddQ = document.getElementById('openAddQ');
  const addQForm = document.getElementById('addQForm');
  const qFormTitle = document.getElementById('qFormTitle');
  const cancelQ = document.getElementById('cancelQ');
  const qForm = document.getElementById('qForm');
  const qErr = document.getElementById('qErr');
  let editQId = null;

  async function loadQuestions() {
    try {
      const data = await apiFetch('/admin/assessment/questions');
      questions = data.questions || [];
      await loadOptionQuestionSel();
      if (!questions.length) {
        qList.innerHTML = '<p class="sub">Belum ada pertanyaan.</p>';
        return;
      }
      qList.innerHTML = questions.map(q => `
        <div class="card">
          <div class="card-row">
            <div class="psy-info">
              <h3 class="psy-name" style="font-size:14px;line-height:1.4;">${esc(q.question_text)}</h3>
              <p class="sub sub-sm" style="color:var(--muted);">${esc(q.category_name || 'Tanpa kategori')} &middot; ${q.question_type} &middot; ${q.is_required}${q.has_free_text ? ' &middot; free-text' : ''}</p>
            </div>
            <div class="action-btns" style="display:flex;gap:8px;">
              <button class="btn btn-secondary btn-sm" onclick="editQ(${q.id})">Ubah</button>
              <button class="btn btn-secondary btn-sm" style="background:var(--danger);color:#fff;" onclick="deleteQ(${q.id})">Hapus</button>
            </div>
          </div>
          <p class="sub sub-sm">Urutan: ${q.sort_order}</p>
        </div>
      `).join('');
    } catch (err) {
      qList.innerHTML = `<p class="sub">Gagal memuat pertanyaan: ${esc(err.message)}</p>`;
    }
  }

  function resetQForm() {
    editQId = null;
    qFormTitle.textContent = 'Tambah Pertanyaan';
    qForm.reset();
    document.getElementById('qSort').value = '0';
    document.getElementById('qFree').checked = false;
    qErr.style.display = 'none';
  }

  window.editQ = (id) => {
    const q = questions.find(x => x.id === id);
    if (!q) return;
    editQId = id;
    qFormTitle.textContent = 'Ubah Pertanyaan';
    document.getElementById('qCat').value = q.category_id || '';
    document.getElementById('qText').value = q.question_text || '';
    document.getElementById('qType').value = q.question_type || 'multiple_choice';
    document.getElementById('qRequired').value = q.is_required || 'optional';
    document.getElementById('qSort').value = q.sort_order != null ? q.sort_order : 0;
    document.getElementById('qFree').checked = Boolean(q.has_free_text);
    qErr.style.display = 'none';
    addQForm.style.display = 'block';
    addQForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  window.deleteQ = async (id) => {
    if (!confirm('Hapus pertanyaan ini? Semua pilihan jawabannya juga ikut terhapus.')) return;
    try {
      await apiFetch(`/admin/assessment/questions/${id}`, { method: 'DELETE' });
      loadQuestions();
    } catch (err) {
      alert(err.message);
    }
  };

  openAddQ.addEventListener('click', () => {
    resetQForm();
    addQForm.style.display = addQForm.style.display === 'none' ? 'block' : 'none';
  });
  cancelQ.addEventListener('click', () => { addQForm.style.display = 'none'; resetQForm(); });

  qForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    qErr.style.display = 'none';
    const categoryId = document.getElementById('qCat').value ? Number(document.getElementById('qCat').value) : null;
    const text = document.getElementById('qText').value.trim();
    const type = document.getElementById('qType').value;
    const isRequired = document.getElementById('qRequired').value;
    const sortOrder = Number(document.getElementById('qSort').value || 0);
    const hasFreeText = document.getElementById('qFree').checked;
    if (!text) { qErr.textContent = 'Teks pertanyaan wajib diisi.'; qErr.style.display = 'block'; return; }
    const payload = { categoryId, text, type, isRequired, sortOrder, hasFreeText };
    try {
      if (editQId) await apiFetch(`/admin/assessment/questions/${editQId}`, { method: 'PUT', body: JSON.stringify(payload) });
      else await apiFetch('/admin/assessment/questions', { method: 'POST', body: JSON.stringify(payload) });
      addQForm.style.display = 'none';
      resetQForm();
      loadQuestions();
    } catch (err) {
      qErr.textContent = err.message; qErr.style.display = 'block';
    }
  });

  // ---------- Opsi ----------
  const optList = document.getElementById('optList');
  const optContext = document.getElementById('optContext');
  const optQuestionSel = document.getElementById('optQuestionSel');
  const openAddOpt = document.getElementById('openAddOpt');
  const addOptForm = document.getElementById('addOptForm');
  const optFormTitle = document.getElementById('optFormTitle');
  const cancelOpt = document.getElementById('cancelOpt');
  const optForm = document.getElementById('optForm');
  const optErr = document.getElementById('optErr');
  let editOptId = null;

  async function loadOptionQuestionSel() {
    const prev = String(selectedOptionQuestionId || '');
    optQuestionSel.innerHTML = '<option value="">Pilih pertanyaan...</option>' +
      questions.map(q => `<option value="${q.id}" ${String(q.id) === prev ? 'selected' : ''}>${esc(q.question_text.slice(0, 60))}</option>`).join('');
    if (prev) selectedOptionQuestionId = Number(prev);
  }

  async function loadOptions() {
    if (!selectedOptionQuestionId) {
      optList.innerHTML = '<p class="sub">Pilih pertanyaan untuk melihat opsi.</p>';
      optContext.textContent = '';
      return;
    }
    try {
      const data = await apiFetch(`/admin/assessment/options?questionId=${selectedOptionQuestionId}`);
      const q = questions.find(x => x.id === selectedOptionQuestionId);
      optContext.textContent = q ? 'Pertanyaan: ' + q.question_text : '';
      const opts = data.options || [];
      if (!opts.length) {
        optList.innerHTML = '<p class="sub">Belum ada opsi untuk pertanyaan ini.</p>';
        return;
      }
      optList.innerHTML = opts.map(o => `
        <div class="card">
          <div class="card-row">
            <div class="psy-info"><h3 class="psy-name" style="font-size:14px;">${esc(o.option_text)}</h3></div>
            <div class="action-btns" style="display:flex;gap:8px;">
              <button class="btn btn-secondary btn-sm" onclick="editOpt(${o.id})">Ubah</button>
              <button class="btn btn-secondary btn-sm" style="background:var(--danger);color:#fff;" onclick="deleteOpt(${o.id})">Hapus</button>
            </div>
          </div>
          <p class="sub sub-sm">Urutan: ${o.sort_order}</p>
        </div>
      `).join('');
    } catch (err) {
      optList.innerHTML = `<p class="sub">Gagal memuat opsi: ${esc(err.message)}</p>`;
    }
  }

  optQuestionSel.addEventListener('change', () => {
    selectedOptionQuestionId = optQuestionSel.value ? Number(optQuestionSel.value) : null;
    loadOptions();
  });

  function resetOptForm() {
    editOptId = null;
    optFormTitle.textContent = 'Tambah Opsi';
    optForm.reset();
    document.getElementById('optSort').value = '0';
    optErr.style.display = 'none';
  }

  window.editOpt = (id) => {
    // fetch option detail
    apiFetch(`/admin/assessment/options?questionId=${selectedOptionQuestionId}`).then(data => {
      const o = (data.options || []).find(x => x.id === id);
      if (!o) return;
      editOptId = id;
      optFormTitle.textContent = 'Ubah Opsi';
      document.getElementById('optText').value = o.option_text || '';
      document.getElementById('optSort').value = o.sort_order != null ? o.sort_order : 0;
      optErr.style.display = 'none';
      addOptForm.style.display = 'block';
      addOptForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }).catch(err => alert(err.message));
  };

  window.deleteOpt = async (id) => {
    if (!confirm('Hapus opsi ini?')) return;
    try {
      await apiFetch(`/admin/assessment/options/${id}`, { method: 'DELETE' });
      loadOptions();
    } catch (err) {
      alert(err.message);
    }
  };

  openAddOpt.addEventListener('click', () => {
    if (!selectedOptionQuestionId) { alert('Pilih pertanyaan dahulu.'); return; }
    resetOptForm();
    addOptForm.style.display = addOptForm.style.display === 'none' ? 'block' : 'none';
  });
  cancelOpt.addEventListener('click', () => { addOptForm.style.display = 'none'; resetOptForm(); });

  optForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    optErr.style.display = 'none';
    const text = document.getElementById('optText').value.trim();
    const sortOrder = Number(document.getElementById('optSort').value || 0);
    if (!text) { optErr.textContent = 'Teks opsi wajib diisi.'; optErr.style.display = 'block'; return; }
    if (!selectedOptionQuestionId) { optErr.textContent = 'Pilih pertanyaan dahulu.'; optErr.style.display = 'block'; return; }
    const payload = { questionId: selectedOptionQuestionId, text, sortOrder };
    try {
      if (editOptId) await apiFetch(`/admin/assessment/options/${editOptId}`, { method: 'PUT', body: JSON.stringify(payload) });
      else await apiFetch('/admin/assessment/options', { method: 'POST', body: JSON.stringify(payload) });
      addOptForm.style.display = 'none';
      resetOptForm();
      loadOptions();
    } catch (err) {
      optErr.textContent = err.message; optErr.style.display = 'block';
    }
  });

  // ---------- Init ----------
  await loadCategories();
  await loadQuestions();
});
