const okEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || '');

const okPhone = (phone) => {
  const p = String(phone || '').replace(/\D/g, '');
  return p.length >= 10 && p.length <= 13;
};

const validateRegister = (req, res, next) => {
  const { name, email, phone, password } = req.body || {};
  if (!name || String(name).trim() === '') {
    return res.status(400).json({ message: 'Nama wajib diisi.' });
  }
  if (!okEmail(email)) {
    return res.status(400).json({ message: 'Email tidak valid.' });
  }
  if (!okPhone(phone)) {
    return res.status(400).json({ message: 'Nomor HP wajib diisi dan valid (10-13 digit).' });
  }
  if (!password || String(password).length < 8) {
    return res.status(400).json({ message: 'Password minimal 8 karakter.' });
  }
  next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body || {};
  if (!okEmail(email)) {
    return res.status(400).json({ message: 'Email tidak valid.' });
  }
  if (!password) {
    return res.status(400).json({ message: 'Password wajib diisi.' });
  }
  next();
};

export { validateRegister, validateLogin };
