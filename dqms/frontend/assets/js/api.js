// assets/js/api.js
const API_BASE_URL = 'http://localhost:5000/api';

async function apiRequest(endpoint, method = 'GET', body = null, requiresAuth = false) {
  const headers = { 'Content-Type': 'application/json' };

  if (requiresAuth) {
    const token = localStorage.getItem('dqms_token');
    if (!token) {
      window.location.href = getLoginRedirectPath();
      return;
    }
    headers['Authorization'] = `Bearer ${token}`;
  }

  const options = { method, headers };
  if (body) options.body = JSON.stringify(body);

  const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
  const data = await response.json().catch(() => ({}));

  if (response.status === 401) {
    localStorage.removeItem('dqms_token');
    localStorage.removeItem('dqms_user');
    window.location.href = getLoginRedirectPath();
    return;
  }

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong. Please try again.');
  }

  return data;
}

function getLoginRedirectPath() {
  return window.location.pathname.includes('/admin/') ? 'login.html' : '/login.html';
}
