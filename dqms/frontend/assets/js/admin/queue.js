// assets/js/admin/queue.js
requireAdminAuth();

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text || '';
  return div.innerHTML;
}

function getSelectedOrgId() {
  return document.getElementById('orgSelect').value;
}
function getSelectedServiceId() {
  return document.getElementById('serviceSelect').value;
}

function renderQueueTable(queue) {
  const tableWrapper = document.getElementById('tableWrapper');
  const emptyState = document.getElementById('emptyState');
  const tbody = document.getElementById('queueTableBody');

  if (!queue || queue.length === 0) {
    tableWrapper.classList.add('d-none');
    emptyState.classList.remove('d-none');
    document.getElementById('nowServingToken').textContent = '—';
    return;
  }
  emptyState.classList.add('d-none');
  tableWrapper.classList.remove('d-none');

  tbody.innerHTML = queue.map(q => `
    <tr>
      <td><strong>T-${String(q.token_number).padStart(3, '0')}</strong></td>
      <td>${escapeHtml(q.user_name)}</td>
      <td>${escapeHtml(q.phone || '')}</td>
      <td><span class="badge-status badge-${q.status}">${q.status.toUpperCase()}</span></td>
    </tr>
  `).join('');

  const serving = queue.find(q => q.status === 'serving');
  document.getElementById('nowServingToken').textContent =
    serving ? `T-${String(serving.token_number).padStart(3, '0')}` : '—';
}

async function loadTodaysQueue() {
  const orgId = getSelectedOrgId();
  const serviceId = getSelectedServiceId();
  if (!orgId || !serviceId) return;

  const spinner = document.getElementById('loadingSpinner');
  spinner.classList.remove('d-none');
  try {
    const data = await apiRequest(`/admin/queue/today?organization_id=${orgId}&service_id=${serviceId}`, 'GET', null, true);
    renderQueueTable(data.queue);
  } catch (error) {
    alert(error.message);
  } finally {
    spinner.classList.add('d-none');
  }
}

async function loadStats() {
  const orgId = getSelectedOrgId();
  if (!orgId) return;
  try {
    const data = await apiRequest(`/admin/queue/stats?organization_id=${orgId}`, 'GET', null, true);
    document.getElementById('statWaiting').textContent = data.stats.waiting_now || 0;
    document.getElementById('statCompleted').textContent = data.stats.completed_today || 0;
    document.getElementById('statSkipped').textContent = data.stats.skipped_today || 0;
  } catch (error) {
    alert(error.message);
  }
}

async function refreshAll() {
  await loadTodaysQueue();
  await loadStats();
}

async function loadOrganizationsIntoSelect() {
  const data = await apiRequest('/organizations', 'GET');
  const select = document.getElementById('orgSelect');
  select.innerHTML = data.organizations.map(org => `<option value="${org.id}">${org.name}</option>`).join('');
}

async function loadServicesIntoSelect() {
  const orgId = getSelectedOrgId();
  if (!orgId) return;
  const data = await apiRequest(`/organizations/${orgId}/services`, 'GET');
  const select = document.getElementById('serviceSelect');
  select.innerHTML = data.services.map(s => `<option value="${s.id}">${s.service_name}</option>`).join('');
}

document.getElementById('orgSelect').addEventListener('change', async () => {
  await loadServicesIntoSelect();
  await refreshAll();
});
document.getElementById('serviceSelect').addEventListener('change', refreshAll);

document.getElementById('callNextBtn').addEventListener('click', async () => {
  const orgId = getSelectedOrgId();
  const serviceId = getSelectedServiceId();
  if (!orgId || !serviceId) return;

  const btn = document.getElementById('callNextBtn');
  btn.disabled = true;
  try {
    const data = await apiRequest('/admin/queue/call-next', 'PUT', {
      organization_id: Number(orgId),
      service_id: Number(serviceId)
    }, true);

    if (!data.nextToken) {
      alert('No one is waiting in this queue.');
    }
    await refreshAll();
  } catch (error) {
    alert(error.message);
  } finally {
    btn.disabled = false;
  }
});

async function getCurrentServingQueueId() {
  const orgId = getSelectedOrgId();
  const serviceId = getSelectedServiceId();
  const data = await apiRequest(`/admin/queue/today?organization_id=${orgId}&service_id=${serviceId}`, 'GET', null, true);
  const serving = data.queue.find(q => q.status === 'serving');
  return serving ? serving.id : null;
}

document.getElementById('skipCurrentBtn').addEventListener('click', async () => {
  const btn = document.getElementById('skipCurrentBtn');
  btn.disabled = true;
  try {
    const servingId = await getCurrentServingQueueId();
    if (!servingId) {
      alert('No token is currently being served.');
      return;
    }
    await apiRequest(`/admin/queue/${servingId}/skip`, 'PUT', null, true);
    await refreshAll();
  } catch (error) {
    alert(error.message);
  } finally {
    btn.disabled = false;
  }
});

document.getElementById('completeCurrentBtn').addEventListener('click', async () => {
  const btn = document.getElementById('completeCurrentBtn');
  btn.disabled = true;
  try {
    const servingId = await getCurrentServingQueueId();
    if (!servingId) {
      alert('No token is currently being served.');
      return;
    }
    await apiRequest(`/admin/queue/${servingId}/complete`, 'PUT', null, true);
    await refreshAll();
  } catch (error) {
    alert(error.message);
  } finally {
    btn.disabled = false;
  }
});

document.getElementById('tokenSearchBtn').addEventListener('click', async () => {
  const orgId = getSelectedOrgId();
  const token = document.getElementById('tokenSearchInput').value.trim();
  if (!orgId || !token) return;

  try {
    const data = await apiRequest(`/admin/queue/search?token=${token}&organization_id=${orgId}`, 'GET', null, true);
    renderQueueTable([{
      token_number: data.queue.token_number,
      user_name: data.queue.user_name,
      phone: '',
      status: data.queue.status
    }]);
  } catch (error) {
    alert(error.message);
  }
});

document.addEventListener('DOMContentLoaded', async () => {
  try {
    await loadOrganizationsIntoSelect();
    await loadServicesIntoSelect();
    await refreshAll();
  } catch (error) {
    alert(error.message);
  }
});
