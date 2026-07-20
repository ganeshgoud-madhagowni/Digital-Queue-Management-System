// assets/js/queue-history.js
requireUserAuth();

let allHistoryRows = [];

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text || '';
  return div.innerHTML;
}

function statusBadgeClass(status) {
  return `badge-${status}`;
}

function renderHistoryTable(rows) {
  const tableWrapper = document.getElementById('tableWrapper');
  const emptyState = document.getElementById('emptyState');
  const tbody = document.getElementById('historyTableBody');

  if (!rows || rows.length === 0) {
    tableWrapper.classList.add('d-none');
    emptyState.classList.remove('d-none');
    return;
  }

  emptyState.classList.add('d-none');
  tableWrapper.classList.remove('d-none');

  tbody.innerHTML = rows.map(q => `
    <tr>
      <td><strong>T-${String(q.token_number).padStart(3, '0')}</strong></td>
      <td>${escapeHtml(q.organization_name)}</td>
      <td>${escapeHtml(q.service_name)}</td>
      <td>${q.queue_date}</td>
      <td><span class="badge-status ${statusBadgeClass(q.status)}">${q.status.toUpperCase()}</span></td>
    </tr>
  `).join('');
}

async function loadHistory() {
  const spinner = document.getElementById('loadingSpinner');
  spinner.classList.remove('d-none');
  try {
    const data = await apiRequest('/queue/history', 'GET', null, true);
    allHistoryRows = data.queues;
    renderHistoryTable(allHistoryRows);
  } catch (error) {
    alert(error.message);
  } finally {
    spinner.classList.add('d-none');
  }
}

document.getElementById('historySearchInput').addEventListener('input', (e) => {
  const query = e.target.value.trim().toLowerCase();
  if (!query) {
    renderHistoryTable(allHistoryRows);
    return;
  }
  const filtered = allHistoryRows.filter(q =>
    q.organization_name.toLowerCase().includes(query) ||
    q.service_name.toLowerCase().includes(query)
  );
  renderHistoryTable(filtered);
});

document.addEventListener('DOMContentLoaded', loadHistory);
