// assets/js/admin/services.js
requireAdminAuth();

let allOrgsForServices = [];
let currentServices = [];
let serviceModalInstance;
let deleteServiceModalInstance;
let deleteServiceTargetId = null;

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text || '';
  return div.innerHTML;
}

function getSelectedOrgId() {
  return document.getElementById('orgSelect').value;
}

function renderServicesTable(services) {
  const tableWrapper = document.getElementById('tableWrapper');
  const emptyState = document.getElementById('emptyState');
  const tbody = document.getElementById('servicesTableBody');

  if (!services || services.length === 0) {
    tableWrapper.classList.add('d-none');
    emptyState.classList.remove('d-none');
    return;
  }
  emptyState.classList.add('d-none');
  tableWrapper.classList.remove('d-none');

  tbody.innerHTML = services.map(s => `
    <tr>
      <td><strong>${escapeHtml(s.service_name)}</strong></td>
      <td>${escapeHtml(s.description || '')}</td>
      <td>${s.avg_service_time_minutes}</td>
      <td><span class="badge-status ${s.status === 'active' ? 'badge-completed' : 'badge-cancelled'}">${s.status.toUpperCase()}</span></td>
      <td>
        <button class="btn btn-sm btn-outline-dqms me-1 edit-service-btn" data-id="${s.id}"><i class="bi bi-pencil"></i></button>
        <button class="btn btn-sm btn-danger delete-service-btn" data-id="${s.id}" data-name="${escapeHtml(s.service_name)}"><i class="bi bi-trash"></i></button>
      </td>
    </tr>
  `).join('');

  document.querySelectorAll('.edit-service-btn').forEach(btn => {
    btn.addEventListener('click', () => openEditServiceModal(btn.dataset.id));
  });
  document.querySelectorAll('.delete-service-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      deleteServiceTargetId = btn.dataset.id;
      document.getElementById('deleteServiceName').textContent = btn.dataset.name;
      deleteServiceModalInstance.show();
    });
  });
}

async function loadServicesForSelectedOrg() {
  const orgId = getSelectedOrgId();
  if (!orgId) return;

  const spinner = document.getElementById('loadingSpinner');
  spinner.classList.remove('d-none');
  try {
    const data = await apiRequest(`/organizations/${orgId}/services`, 'GET');
    currentServices = data.services;
    renderServicesTable(currentServices);
  } catch (error) {
    alert(error.message);
  } finally {
    spinner.classList.add('d-none');
  }
}

async function loadOrganizationsIntoSelect() {
  const data = await apiRequest('/organizations', 'GET');
  allOrgsForServices = data.organizations;
  const select = document.getElementById('orgSelect');
  select.innerHTML = allOrgsForServices.map(org => `<option value="${org.id}">${org.name}</option>`).join('');
}

document.getElementById('orgSelect').addEventListener('change', loadServicesForSelectedOrg);

function resetServiceForm() {
  document.getElementById('serviceForm').reset();
  document.getElementById('serviceId').value = '';
  document.getElementById('modalAlertBox').classList.add('d-none');
  document.getElementById('serviceStatusWrapper').style.display = 'none';
}

document.getElementById('addServiceBtn').addEventListener('click', () => {
  if (!getSelectedOrgId()) {
    alert('Please select an organization first.');
    return;
  }
  resetServiceForm();
  document.getElementById('serviceModalTitle').textContent = 'Add Service';
  serviceModalInstance.show();
});

function openEditServiceModal(id) {
  const service = currentServices.find(s => String(s.id) === String(id));
  if (!service) return;

  resetServiceForm();
  document.getElementById('serviceModalTitle').textContent = 'Edit Service';
  document.getElementById('serviceId').value = service.id;
  document.getElementById('serviceNameInput').value = service.service_name;
  document.getElementById('serviceDescriptionInput').value = service.description || '';
  document.getElementById('serviceAvgTimeInput').value = service.avg_service_time_minutes;
  document.getElementById('serviceStatusWrapper').style.display = 'block';
  document.getElementById('serviceStatusInput').value = service.status;

  serviceModalInstance.show();
}

document.getElementById('saveServiceBtn').addEventListener('click', async () => {
  const form = document.getElementById('serviceForm');
  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  const id = document.getElementById('serviceId').value;
  const payload = {
    service_name: document.getElementById('serviceNameInput').value.trim(),
    description: document.getElementById('serviceDescriptionInput').value.trim(),
    avg_service_time_minutes: Number(document.getElementById('serviceAvgTimeInput').value)
  };

  if (id) {
    payload.status = document.getElementById('serviceStatusInput').value;
  } else {
    payload.organization_id = Number(getSelectedOrgId());
  }

  const btn = document.getElementById('saveServiceBtn');
  btn.disabled = true;
  btn.textContent = 'Saving...';

  try {
    if (id) {
      await apiRequest(`/services/${id}`, 'PUT', payload, true);
    } else {
      await apiRequest('/services', 'POST', payload, true);
    }
    serviceModalInstance.hide();
    loadServicesForSelectedOrg();
  } catch (error) {
    const box = document.getElementById('modalAlertBox');
    box.textContent = error.message;
    box.className = 'alert alert-danger';
  } finally {
    btn.disabled = false;
    btn.textContent = 'Save Service';
  }
});

document.getElementById('confirmDeleteServiceBtn').addEventListener('click', async () => {
  const btn = document.getElementById('confirmDeleteServiceBtn');
  btn.disabled = true;
  try {
    await apiRequest(`/services/${deleteServiceTargetId}`, 'DELETE', null, true);
    deleteServiceModalInstance.hide();
    loadServicesForSelectedOrg();
  } catch (error) {
    alert(error.message);
  } finally {
    btn.disabled = false;
  }
});

document.addEventListener('DOMContentLoaded', async () => {
  serviceModalInstance = new bootstrap.Modal(document.getElementById('serviceModal'));
  deleteServiceModalInstance = new bootstrap.Modal(document.getElementById('deleteServiceModal'));
  await loadOrganizationsIntoSelect();
  await loadServicesForSelectedOrg();
});
