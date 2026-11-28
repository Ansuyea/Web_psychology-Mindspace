function removeErr(id) {
  const el = document.getElementById(id);
  if (el) {
    el.classList.remove('show');
    const input = el.previousElementSibling;
    if (input) input.classList.remove('error');
  }
}

function showErr(inputId, errId, msg) {
  const input = document.getElementById(inputId);
  const err = document.getElementById(errId);
  if (input) input.classList.add('error');
  if (err) {
    err.textContent = msg;
    err.classList.add('show');
  }
}

function okEmail(val) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
}

function okPass(val) {
  return val.length >= 8;
}

function okPhone(val) {
  const p = String(val || '').replace(/\D/g, '');
  return p.length >= 10 && p.length <= 13;
}

function redirectAfterAuth(user) {
  const role = user && user.role;
  if (role === 'psychologist') {
    window.location.href = '../pages/psychologist-dashboard.html';
    return;
  }
  if (role === 'admin') {
    window.location.href = '../pages/admin-dashboard.html';
    return;
  }
  window.location.href = '../pages/dashboard.html';
}

document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('lEmail').value;
      const pass = document.getElementById('lPass').value;
      removeErr('lEmailErr'); removeErr('lPassErr');
      let ok = true;
      if (!okEmail(email)) { showErr('lEmail', 'lEmailErr', 'Email tidak valid.'); ok = false; }
      if (pass.trim() === '') { showErr('lPass', 'lPassErr', 'Password wajib diisi.'); ok = false; }
      if (!ok) return;

      const btn = loginForm.querySelector('button[type="submit"]');
      btn.disabled = true;
      btn.textContent = 'Memproses...';
      try {
        const data = await apiFetch('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email: email.trim(), password: pass }),
        });
        setAuth(data.token, data.user);
        redirectAfterAuth(data.user);
      } catch (err) {
        showErr('lPass', 'lPassErr', err.message);
      } finally {
        btn.disabled = false;
        btn.textContent = 'Masuk';
      }
    });
  }

  const registerForm = document.getElementById('registerForm');
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('rName').value;
      const email = document.getElementById('rEmail').value;
      const phone = document.getElementById('rPhone').value;
      const pass = document.getElementById('rPass').value;
      const pass2 = document.getElementById('rPass2').value;
      ['rNameErr','rEmailErr','rPhoneErr','rPassErr','rPass2Err'].forEach(removeErr);
      let ok = true;
      if (name.trim() === '') { showErr('rName','rNameErr','Nama wajib diisi.'); ok = false; }
      if (!okEmail(email)) { showErr('rEmail','rEmailErr','Email tidak valid.'); ok = false; }
      if (!okPhone(phone)) { showErr('rPhone','rPhoneErr','Nomor HP wajib diisi (10-13 digit).'); ok = false; }
      if (!okPass(pass)) { showErr('rPass','rPassErr','Password minimal 8 karakter.'); ok = false; }
      if (pass !== pass2) { showErr('rPass2','rPass2Err','Password tidak cocok.'); ok = false; }
      if (!ok) return;

      const btn = registerForm.querySelector('button[type="submit"]');
      btn.disabled = true;
      btn.textContent = 'Memproses...';
      try {
        const data = await apiFetch('/auth/register', {
          method: 'POST',
          body: JSON.stringify({ name: name.trim(), email: email.trim(), phone: phone.trim(), password: pass }),
        });
        setAuth(data.token, data.user);
        redirectAfterAuth(data.user);
      } catch (err) {
        showErr('rEmail', 'rEmailErr', err.message);
      } finally {
        btn.disabled = false;
        btn.textContent = 'Daftar';
      }
    });
  }
});
