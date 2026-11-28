const SECTION_LABELS = {
  1: 'A. Kondisi Emosional',
  7: 'B. Kondisi Psikologis',
  13: 'C. Permasalahan yang Dihadapi',
  17: 'D. Riwayat Konsultasi',
  20: 'E. Harapan Konsultasi',
};

let questions = [];

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}

function render() {
  const root = document.getElementById('assessmentRoot');
  const sorted = [...questions].sort((a, b) => a.sortOrder - b.sortOrder);

  const parts = [];
  let currentSection = null;

  for (const q of sorted) {
    if (SECTION_LABELS[q.sortOrder]) {
      currentSection = q.sortOrder === 20 ? 20 : (currentSection === 20 ? 20 : q.sortOrder);
      parts.push(`
        <div class="assess-section">
          <h2>${SECTION_LABELS[q.sortOrder]}</h2>
        </div>
      `);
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

  for (const q of questions) {
    const sel = document.querySelector(`input[name="q${q.id}"]:checked`);
    const freeInput = document.querySelector(`[data-freetext-for="q${q.id}"]`);
    const freeText = freeInput ? freeInput.value.trim() : '';

    if (!sel) {
      if (q.isRequired === 'required') {
        valid = false;
        const el = document.getElementById(`q${q.id}`);
        if (el) el.style.borderLeft = '3px solid #ff8a8a';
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
      if (el) el.style.borderLeft = '3px solid #ff8a8a';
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

document.addEventListener('DOMContentLoaded', async () => {
  const submitBtn = document.getElementById('submitBtn');
  const resultBox = document.getElementById('resultBox');

  try {
    const data = await apiFetch('/assessment/questions');
    questions = data.questions;
    render();
  } catch (err) {
    document.getElementById('assessmentRoot').innerHTML =
      `<p class="sub">Gagal memuat pertanyaan. ${esc(err.message)}</p>`;
    submitBtn.style.display = 'none';
    return;
  }

  submitBtn.addEventListener('click', async () => {
    const { answers, valid } = collectAnswers();
    if (!valid) {
      resultBox.style.display = 'block';
      resultBox.innerHTML = '<h3>Perhatian</h3><p>Mohon lengkapi pertanyaan wajib.</p>';
      return;
    }

    try {
      const data = await apiFetch('/assessment/attempts', {
        method: 'POST',
        body: JSON.stringify({ answers }),
      });
      resultBox.style.display = 'block';
      resultBox.innerHTML = `
        <h3>Ringkasan Asesmen</h3>
        <p>${esc(data.summary)}</p>
        <p class="note">Ringkasan ini bukan diagnosis dan tidak menggantikan pemeriksaan profesional.</p>
        <a href="psychologists.html" class="btn btn-primary" style="margin-top:16px">Lihat Rekomendasi</a>
      `;
      submitBtn.style.display = 'none';
    } catch (err) {
      resultBox.style.display = 'block';
      resultBox.innerHTML = `<h3>Error</h3><p>${esc(err.message)}</p>`;
    }
  });
});
