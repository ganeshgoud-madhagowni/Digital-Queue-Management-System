// assets/js/organization-details.js
function getOrgIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('id');
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text || '';
  return div.innerHTML;
}

function renderOrganization(org) {
  document.getElementById('orgCategory').textContent = org.category;
  document.getElementById('orgName').textContent = org.name;
  document.getElementById('orgAddress').textContent = `${org.address}, ${org.city}`;
  document.getElementById('orgTiming').textContent = `${org.opening_time} - ${org.closing_time}`;
  document.getElementById('orgDescription').textContent = org.description || '';
}

function renderServices(services) {
  const grid = document.getElementById('servicesGrid');
  const emptyState = document.getElementById('servicesEmptyState');

  if (!services || services.length === 0) {
    grid.innerHTML = '';
    emptyState.classList.remove('d-none');
    return;
  }
  emptyState.classList.add('d-none');

  grid.innerHTML = services.map(service => `
    <div class="col-md-6">
      <div class="card-dqms h-100 d-flex flex-column">
        <h5 class="mb-2">${escapeHtml(service.service_name)}</h5>
        <p class="text-muted small flex-grow-1">${escapeHtml(service.description || '')}</p>
        <p class="text-muted small mb-3"><i class="bi bi-stopwatch me-1"></i>~${service.avg_service_time_minutes} min per person</p>
        <button class="btn btn-primary-dqms join-queue-btn" data-id="${service.id}" data-name="${escapeHtml(service.service_name)}">
          <i class="bi bi-ticket-perforated me-1"></i> Join Queue
        </button>
      </div>
    </div>
  `).join('');

  document.querySelectorAll('.join-queue-btn').forEach(btn => {
    btn.addEventListener('click', () => openJoinModal(btn.dataset.id, btn.dataset.name));
  });
}

let selectedServiceId = null;

function openJoinModal(serviceId, serviceName) {
  if (!getToken()) {
    window.location.href = `login.html`;
    return;
  }
  selectedServiceId = serviceId;
  document.getElementById('modalServiceName').textContent = serviceName;
  new bootstrap.Modal(document.getElementById('joinQueueModal')).show();
}

document.getElementById('confirmJoinBtn').addEventListener('click', async () => {
  const orgId = getOrgIdFromUrl();
  const btn = document.getElementById('confirmJoinBtn');
  btn.disabled = true;
  btn.textContent = 'Joining...';

  try {
    await apiRequest('/queue/join', 'POST', {
      organization_id: Number(orgId),
      service_id: Number(selectedServiceId)
    }, true);

    window.location.href = 'my-queue.html';
  } catch (error) {
    alert(error.message);
    btn.disabled = false;
    btn.textContent = 'Yes, Join Queue';
  }
});

async function loadOrganizationDetails() {
  const orgId = getOrgIdFromUrl();
  const spinner = document.getElementById('loadingSpinner');
  const content = document.getElementById('detailsContent');

  if (!orgId) {
    window.location.href = 'organizations.html';
    return;
  }

  try {
    const orgData = await apiRequest(`/organizations/${orgId}`, 'GET');
    const servicesData = await apiRequest(`/organizations/${orgId}/services`, 'GET');

    renderOrganization(orgData.organization);
    renderServices(servicesData.services);

    spinner.classList.add('d-none');
    content.classList.remove('d-none');
  } catch (error) {
    spinner.classList.add('d-none');
    alert(error.message);
    window.location.href = 'organizations.html';
  }
}

document.addEventListener('DOMContentLoaded', loadOrganizationDetails);
