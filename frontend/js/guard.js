(function () {
  const token = getToken();
  if (!token) {
    const page = (location.pathname.split('/').pop() || 'index.html')
      .replace(/\.html$/, '');
    window.location.href = `login.html?redirect=${encodeURIComponent(page)}`;
  }
})();
