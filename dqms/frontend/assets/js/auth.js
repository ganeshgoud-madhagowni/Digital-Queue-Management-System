// assets/js/auth.js
function saveSession(token, user) {
  localStorage.setItem('dqms_token', token);
  localStorage.setItem('dqms_user', JSON.stringify(user));
}

function getToken() {
  return localStorage.getItem('dqms_token');
}

function getCurrentUser() {
  const raw = localStorage.getItem('dqms_user');
  return raw ? JSON.parse(raw) : null;
}

function logout(redirectPath = 'login.html') {
  localStorage.removeItem('dqms_token');
  localStorage.removeItem('dqms_user');
  window.location.href = redirectPath;
}

function requireUserAuth() {
  const user = getCurrentUser();
  if (!getToken() || !user) {
    window.location.href = 'login.html';
  }
}

function requireAdminAuth() {
  const user = getCurrentUser();
  if (!getToken() || !user || user.role !== 'admin') {
    window.location.href = 'login.html';
  }
}

function renderNavbarUser() {
  const user = getCurrentUser();
  const nameEl = document.getElementById('navbarUserName');
  const guestLinks = document.getElementById('guestLinks');
  const authLinks = document.getElementById('authLinks');

  if (user && nameEl) {
    nameEl.textContent = user.name;
    if (guestLinks) guestLinks.classList.add('d-none');
    if (authLinks) authLinks.classList.remove('d-none');
  } else {
    if (guestLinks) guestLinks.classList.remove('d-none');
    if (authLinks) authLinks.classList.add('d-none');
  }
}

document.addEventListener('DOMContentLoaded', renderNavbarUser);
