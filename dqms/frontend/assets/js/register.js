// assets/js/register.js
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

document.getElementById('registerForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;

  if (!form.checkValidity()) {
    e.stopPropagation();
    form.classList.add('was-validated');
    return;
  }
  form.classList.add('was-validated');

  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const phone = document.getElementById('phone').value.trim();
  const password = document.getElementById('password').value;

  const btn = document.getElementById('registerBtn');
  const btnText = document.getElementById('registerBtnText');
  const spinner = document.getElementById('registerSpinner');

  btn.disabled = true;
  btnText.textContent = 'Registering...';
  spinner.classList.remove('d-none');

  try {
    const data = await apiRequest('/auth/register', 'POST', { name, email, password, phone });
    saveSession(data.token, data.user);
    showAlert('Registration successful! Redirecting...', 'success');
    setTimeout(() => { window.location.href = 'organizations.html'; }, 1000);
  } catch (error) {
    showAlert(error.message, 'danger');
    btn.disabled = false;
    btnText.textContent = 'Register';
    spinner.classList.add('d-none');
  }
});
