// assets/js/organizations.js
const CATEGORY_ICONS = {
  'Hospital': 'bi-hospital',
  'Bank': 'bi-bank',
  'Government Office': 'bi-building',
  'Educational Institution': 'bi-mortarboard',
  'Service Center': 'bi-tools',
  'Shop': 'bi-shop'
};

function getCategoryIcon(category) {
  return CATEGORY_ICONS[category] || 'bi-buildings';
}

function renderOrganizations(organizations) {
  const grid = document.getElementById('organizationsGrid');
  const emptyState = document.getElementById('emptyState');

  if (!organizations || organizations.length === 0) {
    grid.innerHTML = '';
    emptyState.classList.remove('d-none');
    return;
  }

  emptyState.classList.add('d-none');

  const resultsCount = document.getElementById('resultsCount');
  if (resultsCount) {
    resultsCount.textContent = `${organizations.length} organization${organizations.length === 1 ? '' : 's'} found`;
  }

  grid.innerHTML = organizations.map(org => `
    <div class="col-md-6 col-lg-4">
      <div class="card-dqms h-100 d-flex flex-column">
        <div class="d-flex align-items-center mb-3">
          <div class="feature-icon-box me-3 mb-0">
            <i class="bi ${getCategoryIcon(org.category)}"></i>
          </div>
          <div>
            <h5 class="mb-0">${escapeHtml(org.name)}</h5>
            <span class="text-muted small">${escapeHtml(org.category)}</span>
          </div>
        </div>
        <p class="text-muted small mb-2"><i class="bi bi-geo-alt me-1"></i>${escapeHtml(org.address)}, ${escapeHtml(org.city)}</p>
        <p class="text-muted small mb-3"><i class="bi bi-clock me-1"></i>${org.opening_time} - ${org.closing_time}</p>
        <button type="button" class="btn btn-primary-dqms mt-auto view-details-btn" data-org-id="${org.id}">View Details</button>
      </div>
    </div>
  `).join('');

}

// Event delegation: ONE listener on the grid container itself, attached
// once at script load, rather than one listener per button re-attached
// on every render. This removes any possibility of a stale or missing
// listener after a search re-renders the grid.
document.getElementById('organizationsGrid').addEventListener('click', (e) => {
  const btn = e.target.closest('.view-details-btn');
  if (!btn) return;
  const orgId = btn.dataset.orgId;
  console.log('[DQMS] View Details clicked, orgId =', orgId);
  if (!orgId) {
    alert('Could not open this organization — its ID was missing. Please refresh and try again.');
    return;
  }
  window.location.href = `organization-details.html?id=${orgId}`;
});

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text || '';
  return div.innerHTML;
}

async function loadOrganizations() {
  const spinner = document.getElementById('loadingSpinner');
  spinner.classList.remove('d-none');
  try {
    const data = await apiRequest('/organizations', 'GET');
    renderOrganizations(data.organizations);
  } catch (error) {
    alert(error.message);
  } finally {
    spinner.classList.add('d-none');
  }
}

async function searchOrganizations(query) {
  const spinner = document.getElementById('loadingSpinner');
  spinner.classList.remove('d-none');
  try {
    const data = await apiRequest(`/organizations/search?query=${encodeURIComponent(query)}`, 'GET');
    renderOrganizations(data.organizations);
  } catch (error) {
    alert(error.message);
  } finally {
    spinner.classList.add('d-none');
  }
}

document.getElementById('searchBtn').addEventListener('click', () => {
  const query = document.getElementById('searchInput').value.trim();
  if (!query) return;
  document.getElementById('clearSearchBtn').classList.remove('d-none');
  searchOrganizations(query);
});

document.getElementById('searchInput').addEventListener('keypress', (e) => {
  if (e.key === 'Enter') document.getElementById('searchBtn').click();
});

document.getElementById('clearSearchBtn').addEventListener('click', () => {
  document.getElementById('searchInput').value = '';
  document.getElementById('clearSearchBtn').classList.add('d-none');
  window.history.replaceState({}, '', 'organizations.html');
  loadOrganizations();
});

// If the page was opened with a ?category=Hospital style link (from the
// homepage category cards), pre-fill the search box and run that search
// instead of loading the full unfiltered list.
function getCategoryFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('category');
}

document.addEventListener('DOMContentLoaded', () => {
  const category = getCategoryFromUrl();
  if (category) {
    document.getElementById('searchInput').value = category;
    document.getElementById('clearSearchBtn').classList.remove('d-none');
    searchOrganizations(category);
  } else {
    loadOrganizations();
  }
});
