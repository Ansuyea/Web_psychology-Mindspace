const okEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || '');

const validateRegister = (req, res, next) => {
  const { name, email, password } = req.body || {};
  if (!name || String(name).trim() === '') {
    return res.status(400).json({ message: 'Nama wajib diisi.' });
  }
  if (!okEmail(email)) {
    return res.status(400).json({ message: 'Email tidak valid.' });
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
