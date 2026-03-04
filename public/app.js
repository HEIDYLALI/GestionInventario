function showMessage(text) {
  const messageEl = document.getElementById('message');
  messageEl.textContent = text;
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    showMessage('');
    if (!username || !password) return showMessage('Ingresa usuario y contraseña');
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (data.success) {
        // Guardar solo JSON (usuario) en localStorage para sesión simple
        try {
          localStorage.setItem('user', JSON.stringify(data.user));
        } catch (e) {
          console.warn('No se pudo guardar sesión en localStorage', e);
        }
        window.location.href = 'dashboard.html';
      } else {
        showMessage(data.message || 'Usuario o contraseña inválidos');
      }
    } catch (err) {
      console.error('Fetch error:', err);
      showMessage('No se pudo conectar al servidor');
    }
  });
});
