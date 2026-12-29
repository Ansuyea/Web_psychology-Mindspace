const API_URL = 'https://webpsychology-mindspace-production.up.railway.app/api';
function getToken() {
  return localStorage.getItem('mindspace_token') || '';
}

function setAuth(token, user) {
  if (token) localStorage.setItem('mindspace_token', token);
  if (user) localStorage.setItem('mindspace_user', JSON.stringify(user));
}

function clearAuth() {
  localStorage.removeItem('mindspace_token');
  localStorage.removeItem('mindspace_user');
}

function getAuthUser() {
  try {
    return JSON.parse(localStorage.getItem('mindspace_user'));
  } catch {
    return null;
  }
}

async function apiFetch(path, options = {}) {
  const opts = {
    mode: 'cors',
    ...options,
  };

  opts.headers = {
    'Content-Type': 'application/json',
    ...(opts.headers || {}),
  };

  const token = getToken();
  if (token) {
    opts.headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(API_URL + path, opts);
  let data = null;

  try {
    data = await res.json();
  } catch {
    // body kosong atau bukan JSON
  }

  if (!res.ok) {
    throw new Error((data && data.message) || 'Terjadi kesalahan.');
  }

  return data;
}