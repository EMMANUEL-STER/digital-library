// Handle Register Form
const registerForm = document.getElementById('registerForm');
if (registerForm) {
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const security_question = document.getElementById('security_question').value;
    const security_answer = document.getElementById('security_answer').value;
    const msgEl = document.getElementById('message');

    if (!security_question) {
      msgEl.textContent = 'Please select a security question.';
      msgEl.className = 'error-msg';
      return;
    }

    try {
      const data = await apiRequest('/auth/register', 'POST', {
        name, email, password, security_question, security_answer
      });
      msgEl.textContent = data.message + '. Redirecting to login...';
      msgEl.className = 'success-msg';
      setTimeout(() => window.location.href = 'login.html', 1500);
    } catch (err) {
      msgEl.textContent = err.message;
      msgEl.className = 'error-msg';
    }
  });
}

// Handle Login Form
const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const msgEl = document.getElementById('message');

    try {
      const data = await apiRequest('/auth/login', 'POST', { email, password });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      window.location.href = 'dashboard.html';
    } catch (err) {
      msgEl.textContent = err.message;
      msgEl.className = 'error-msg';
    }
  });
}
