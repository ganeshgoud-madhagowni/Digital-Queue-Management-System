// assets/js/queue.js
requireUserAuth();

let cancelTargetId = null;
let pollTimer = null;

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text || '';
  return div.innerHTML;
}

function statusBadgeClass(status) {
  return `badge-${status}`;
}

function renderQueueCard(queue, positionData) {
  const isWaiting = queue.status === 'waiting';
  const isServing = queue.status === 'serving';

  const positionBlock = isWaiting ? `
    <div class="col-6 col-md-3">
      <div class="text-center">
        <div class="text-muted small">Your Position</div>
        <div class="fs-4 fw-bold text-primary">${positionData.position}</div>
      </div>
    </div>
    <div class="col-6 col-md-3">
      <div class="text-center">
        <div class="text-muted small">Est. Wait Time</div>
        <div class="fs-4 fw-bold text-primary">${positionData.estimatedWaitMinutes} min</div>
      </div>
    </div>
  ` : '';

  return `
    <div class="card-dqms mb-4">
      <div class="row align-items-center g-4">
        <div class="col-md-4">
          <div class="token-card">
            <div class="text-white-50 small">YOUR TOKEN</div>
            <div class="token-number">T-${String(queue.token_number).padStart(3, '0')}</div>
          </div>
        </div>
        <div class="col-md-8">
          <div class="d-flex justify-content-between align-items-start mb-2">
            <div>
              <h5 class="mb-1">${escapeHtml(queue.organization_name)}</h5>
              <p class="text-muted small mb-0">${escapeHtml(queue.service_name)}</p>
            </div>
            <span class="badge-status ${statusBadgeClass(queue.status)}">${queue.status.toUpperCase()}</span>
          </div>
          <div class="row g-3 mt-2">
            <div class="col-6 col-md-3">
              <div class="text-center">
                <div class="text-muted small">Now Serving</div>
                <div class="fs-4 fw-bold">${positionData.currentServingToken ? 'T-' + String(positionData.currentServingToken).padStart(3, '0') : '—'}</div>
              </div>
            </div>
            ${positionBlock}
          </div>
          ${isWaiting ? `<button class="btn btn-outline-dqms mt-3 cancel-btn" data-id="${queue.id}"><i class="bi bi-x-circle me-1"></i> Cancel Queue</button>` : ''}
          ${isServing ? `<div class="alert alert-success mt-3 mb-0"><i class="bi bi-bell-fill me-2"></i>It's your turn! Please proceed to the counter.</div>` : ''}
        </div>
      </div>
    </div>
  `;
}

async function loadMyQueue() {
  const spinner = document.getElementById('loadingSpinner');
  const emptyState = document.getElementById('emptyState');
  const container = document.getElementById('queueCardsContainer');

  spinner.classList.remove('d-none');

  try {
    const data = await apiRequest('/queue/active', 'GET', null, true);
    const queues = data.queues;

    if (!queues || queues.length === 0) {
      container.innerHTML = '';
      emptyState.classList.remove('d-none');
      spinner.classList.add('d-none');
      return;
    }
    emptyState.classList.add('d-none');

    const cardsHtml = await Promise.all(queues.map(async (queue) => {
      const positionData = await apiRequest(`/queue/${queue.id}/position`, 'GET', null, true);
      return renderQueueCard(queue, positionData);
    }));

    container.innerHTML = cardsHtml.join('');

    document.querySelectorAll('.cancel-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        cancelTargetId = btn.dataset.id;
        new bootstrap.Modal(document.getElementById('cancelModal')).show();
      });
    });
  } catch (error) {
    alert(error.message);
  } finally {
    spinner.classList.add('d-none');
  }
}

document.getElementById('confirmCancelBtn').addEventListener('click', async () => {
  const btn = document.getElementById('confirmCancelBtn');
  btn.disabled = true;
  try {
    await apiRequest(`/queue/${cancelTargetId}/cancel`, 'PUT', null, true);
    bootstrap.Modal.getInstance(document.getElementById('cancelModal')).hide();
    loadMyQueue();
  } catch (error) {
    alert(error.message);
  } finally {
    btn.disabled = false;
  }
});

document.getElementById('refreshBtn').addEventListener('click', loadMyQueue);

document.addEventListener('DOMContentLoaded', () => {
  loadMyQueue();
  pollTimer = setInterval(loadMyQueue, 15000);
});

window.addEventListener('beforeunload', () => {
  if (pollTimer) clearInterval(pollTimer);
});
