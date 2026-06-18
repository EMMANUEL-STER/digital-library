const API_URL = '/api';

function getToken() {
  return localStorage.getItem('token');
}

function getUser() {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = 'login.html';
}

function requireAuth() {
  if (!getToken()) {
    window.location.href = 'login.html';
  }
}

function renderNavbar(containerId) {
  const user = getUser();
  const navContainer = document.getElementById(containerId);
  if (!navContainer) return;

  let links = `<a href="index.html">Home</a> <a href="books.html">Books</a>`;

  if (user) {
    links += ` <a href="dashboard.html">Dashboard</a>`;
    if (user.role === 'admin') {
      links += ` <a href="admin.html">Admin</a>`;
    }
    links += ` <button onclick="logout()">Logout (${user.name})</button>`;
  } else {
    links += ` <a href="login.html">Login</a> <a href="register.html">Register</a>`;
  }

  navContainer.innerHTML = `
    <h1>📚 Digital Library</h1>
    <nav>${links}</nav>
  `;
}

async function apiRequest(endpoint, method = 'GET', body = null, isFormData = false) {
  const headers = {};
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  if (!isFormData && body) {
    headers['Content-Type'] = 'application/json';
  }

  const options = { method, headers };
  if (body) {
    options.body = isFormData ? body : JSON.stringify(body);
  }

  const res = await fetch(`${API_URL}${endpoint}`, options);
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
}
