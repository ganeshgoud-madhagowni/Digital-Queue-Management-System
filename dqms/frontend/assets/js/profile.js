// assets/js/profile.js
requireUserAuth();

function showAlert(message, type = 'danger') {
  const box = document.getElementById('alertBox');
  box.textContent = message;
  box.className = `alert alert-${type}`;
}

async function loadProfile() {
  const spinner = document.getElementById('loadingSpinner');
  const form = document.getElementById('profileForm');

  try {
    const data = await apiRequest('/users/profile', 'GET', null, true);
    document.getElementById('profileEmail').value = data.user.email;
    document.getElementById('profileName').value = data.user.name;
    document.getElementById('profilePhone').value = data.user.phone;

    spinner.classList.add('d-none');
    form.classList.remove('d-none');
  } catch (error) {
    spinner.classList.add('d-none');
    showAlert(error.message);
  }
}

document.getElementById('updateProfileForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target;

  if (!form.checkValidity()) {
    e.stopPropagation();
    form.classList.add('was-validated');
    return;
  }

  const name = document.getElementById('profileName').value.trim();
  const phone = document.getElementById('profilePhone').value.trim();

  const btn = document.getElementById('updateBtn');
  const btnText = document.getElementById('updateBtnText');
  const spinner = document.getElementById('updateSpinner');

  btn.disabled = true;
  btnText.textContent = 'Updating...';
  spinner.classList.remove('d-none');

  try {
    const data = await apiRequest('/users/profile', 'PUT', { name, phone }, true);

    const currentUser = getCurrentUser();
    currentUser.name = data.user.name;
    currentUser.phone = data.user.phone;
    localStorage.setItem('dqms_user', JSON.stringify(currentUser));

    showAlert('Profile updated successfully!', 'success');
    renderNavbarUser();
  } catch (error) {
    showAlert(error.message);
  } finally {
    btn.disabled = false;
    btnText.textContent = 'Update Profile';
    spinner.classList.add('d-none');
  }
});

document.addEventListener('DOMContentLoaded', loadProfile);
