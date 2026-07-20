// assets/js/admin/dashboard.js
requireAdminAuth();

async function loadOrganizationsIntoSelect() {
  const data = await apiRequest('/organizations', 'GET');
  const select = document.getElementById('orgSelect');
  select.innerHTML = data.organizations.map(org =>
    `<option value="${org.id}">${org.name}</option>`
  ).join('');
  return data.organizations;
}

async function loadStats(organizationId) {
  const data = await apiRequest(`/admin/queue/stats?organization_id=${organizationId}`, 'GET', null, true);
  document.getElementById('statWaiting').textContent = data.stats.waiting_now || 0;
  document.getElementById('statCompleted').textContent = data.stats.completed_today || 0;
  document.getElementById('statSkipped').textContent = data.stats.skipped_today || 0;
}

async function loadServingCount(organizationId, services) {
  const serviceData = await apiRequest(`/organizations/${organizationId}/services`, 'GET');
  if (!serviceData.services || serviceData.services.length === 0) {
    document.getElementById('statServing').textContent = 0;
    return;
  }
  const firstService = serviceData.services[0];
  const todayQueue = await apiRequest(
    `/admin/queue/today?organization_id=${organizationId}&service_id=${firstService.id}`,
    'GET', null, true
  );
  const servingCount = todayQueue.queue.filter(q => q.status === 'serving').length;
  document.getElementById('statServing').textContent = servingCount;
}

async function refreshDashboard(organizationId) {
  await loadStats(organizationId);
  await loadServingCount(organizationId);
}

document.getElementById('orgSelect').addEventListener('change', (e) => {
  refreshDashboard(e.target.value);
});

async function initDashboard() {
  const user = getCurrentUser();
  document.getElementById('adminGreeting').textContent = `Welcome, ${user.name}`;

  const spinner = document.getElementById('loadingSpinner');
  const content = document.getElementById('dashboardContent');

  try {
    const organizations = await loadOrganizationsIntoSelect();
    spinner.classList.add('d-none');
    content.classList.remove('d-none');

    if (organizations.length > 0) {
      await refreshDashboard(organizations[0].id);
    }
  } catch (error) {
    spinner.classList.add('d-none');
    alert(error.message);
  }
}

document.addEventListener('DOMContentLoaded', initDashboard);
