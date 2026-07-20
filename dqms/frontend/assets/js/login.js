// assets/js/login.js
function showAlert(message, type = 'danger') {
  const box = document.getElementById('alertBox');
  box.textContent = message;
  box.className = `alert alert-${type}`;
}

document.getElementById('togglePassword').addEventListener('click', () => {
  const pw = document.getElementById('password');
  const icon = document.querySelector('#togglePassword i');
  const isHidden = pw.type === 'password';
  pw.type = isHidden ? 'text' : 'password';
  icon.className = isHidden ? 'bi bi-eye-slash' : 'bi bi-eye';
});

document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;

  if (!form.checkValidity()) {
    e.stopPropagation();
    form.classList.add('was-validated');
    return;
  }

  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;

  const btn = document.getElementById('loginBtn');
  const btnText = document.getElementById('loginBtnText');
  const spinner = document.getElementById('loginSpinner');

  btn.disabled = true;
  btnText.textContent = 'Logging in...';
  spinner.classList.remove('d-none');

  try {
    const data = await apiRequest('/auth/login', 'POST', { email, password });

    if (data.user.role === 'admin') {
      saveSession(data.token, data.user);
      showAlert('Admin account detected. Redirecting to admin dashboard...', 'success');
      setTimeout(() => { window.location.href = 'admin/dashboard.html'; }, 1000);
      return;
    }

    saveSession(data.token, data.user);
    showAlert('Login successful! Redirecting...', 'success');
    setTimeout(() => { window.location.href = 'organizations.html'; }, 800);
  } catch (error) {
    showAlert(error.message, 'danger');
    btn.disabled = false;
    btnText.textContent = 'Login';
    spinner.classList.add('d-none');
  }
});
