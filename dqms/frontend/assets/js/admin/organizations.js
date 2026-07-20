// assets/js/admin/organizations.js
requireAdminAuth();

let allOrgs = [];
let orgModalInstance;
let deleteOrgModalInstance;
let deleteTargetId = null;

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text || '';
  return div.innerHTML;
}

function renderOrgsTable(orgs) {
  const tableWrapper = document.getElementById('tableWrapper');
  const emptyState = document.getElementById('emptyState');
  const tbody = document.getElementById('orgsTableBody');

  if (!orgs || orgs.length === 0) {
    tableWrapper.classList.add('d-none');
    emptyState.classList.remove('d-none');
    return;
  }
  emptyState.classList.add('d-none');
  tableWrapper.classList.remove('d-none');

  tbody.innerHTML = orgs.map(org => `
    <tr>
      <td><strong>${escapeHtml(org.name)}</strong></td>
      <td>${escapeHtml(org.category)}</td>
      <td>${escapeHtml(org.city)}</td>
      <td>${org.opening_time} - ${org.closing_time}</td>
      <td><span class="badge-status ${org.status === 'active' ? 'badge-completed' : 'badge-cancelled'}">${org.status.toUpperCase()}</span></td>
      <td>
        <button class="btn btn-sm btn-outline-dqms me-1 edit-org-btn" data-id="${org.id}"><i class="bi bi-pencil"></i></button>
        <button class="btn btn-sm btn-danger delete-org-btn" data-id="${org.id}" data-name="${escapeHtml(org.name)}"><i class="bi bi-trash"></i></button>
      </td>
    </tr>
  `).join('');

  document.querySelectorAll('.edit-org-btn').forEach(btn => {
    btn.addEventListener('click', () => openEditModal(btn.dataset.id));
  });
  document.querySelectorAll('.delete-org-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      deleteTargetId = btn.dataset.id;
      document.getElementById('deleteOrgName').textContent = btn.dataset.name;
      deleteOrgModalInstance.show();
    });
  });
}

async function loadOrganizations() {
  const spinner = document.getElementById('loadingSpinner');
  spinner.classList.remove('d-none');
  try {
    const data = await apiRequest('/organizations', 'GET');
    allOrgs = data.organizations;
    renderOrgsTable(allOrgs);
  } catch (error) {
    alert(error.message);
  } finally {
    spinner.classList.add('d-none');
  }
}

document.getElementById('searchInput').addEventListener('input', async (e) => {
  const query = e.target.value.trim();
  if (!query) { renderOrgsTable(allOrgs); return; }
  try {
    const data = await apiRequest(`/organizations/search?query=${encodeURIComponent(query)}`, 'GET');
    renderOrgsTable(data.organizations);
  } catch (error) {
    alert(error.message);
  }
});

function resetOrgForm() {
  document.getElementById('orgForm').reset();
  document.getElementById('orgId').value = '';
  document.getElementById('modalAlertBox').classList.add('d-none');
  document.getElementById('orgStatusWrapper').style.display = 'none';
}

document.getElementById('addOrgBtn').addEventListener('click', () => {
  resetOrgForm();
  document.getElementById('orgModalTitle').textContent = 'Add Organization';
  orgModalInstance.show();
});

function openEditModal(id) {
  const org = allOrgs.find(o => String(o.id) === String(id));
  if (!org) return;

  resetOrgForm();
  document.getElementById('orgModalTitle').textContent = 'Edit Organization';
  document.getElementById('orgId').value = org.id;
  document.getElementById('orgName').value = org.name;
  document.getElementById('orgCategoryInput').value = org.category;
  document.getElementById('orgDescriptionInput').value = org.description || '';
  document.getElementById('orgAddressInput').value = org.address;
  document.getElementById('orgCityInput').value = org.city;
  document.getElementById('orgOpeningInput').value = org.opening_time;
  document.getElementById('orgClosingInput').value = org.closing_time;
  document.getElementById('orgStatusWrapper').style.display = 'block';
  document.getElementById('orgStatusInput').value = org.status;

  orgModalInstance.show();
}

document.getElementById('saveOrgBtn').addEventListener('click', async () => {
  const form = document.getElementById('orgForm');
  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  const id = document.getElementById('orgId').value;
  const payload = {
    name: document.getElementById('orgName').value.trim(),
    category: document.getElementById('orgCategoryInput').value,
    description: document.getElementById('orgDescriptionInput').value.trim(),
    address: document.getElementById('orgAddressInput').value.trim(),
    city: document.getElementById('orgCityInput').value.trim(),
    opening_time: document.getElementById('orgOpeningInput').value,
    closing_time: document.getElementById('orgClosingInput').value
  };
  if (id) payload.status = document.getElementById('orgStatusInput').value;

  const btn = document.getElementById('saveOrgBtn');
  btn.disabled = true;
  btn.textContent = 'Saving...';

  try {
    if (id) {
      await apiRequest(`/organizations/${id}`, 'PUT', payload, true);
    } else {
      await apiRequest('/organizations', 'POST', payload, true);
    }
    orgModalInstance.hide();
    loadOrganizations();
  } catch (error) {
    const box = document.getElementById('modalAlertBox');
    box.textContent = error.message;
    box.className = 'alert alert-danger';
  } finally {
    btn.disabled = false;
    btn.textContent = 'Save Organization';
  }
});

document.getElementById('confirmDeleteOrgBtn').addEventListener('click', async () => {
  const btn = document.getElementById('confirmDeleteOrgBtn');
  btn.disabled = true;
  try {
    await apiRequest(`/organizations/${deleteTargetId}`, 'DELETE', null, true);
    deleteOrgModalInstance.hide();
    loadOrganizations();
  } catch (error) {
    alert(error.message);
  } finally {
    btn.disabled = false;
  }
});

document.addEventListener('DOMContentLoaded', () => {
  orgModalInstance = new bootstrap.Modal(document.getElementById('orgModal'));
  deleteOrgModalInstance = new bootstrap.Modal(document.getElementById('deleteOrgModal'));
  loadOrganizations();
});
