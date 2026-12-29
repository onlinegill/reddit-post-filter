const DEFAULT_FILTERS = ['i built', 'i made'];

const sessionCountEl = document.getElementById('session-count');
const tabCountEl = document.getElementById('tab-count');
const recentListEl = document.getElementById('recent-list');
const emptyStateEl = document.getElementById('empty-state');
const resetBtn = document.getElementById('reset-btn');
const filterForm = document.getElementById('filter-form');
const filterInput = document.getElementById('filter-input');
const filterChipsEl = document.getElementById('filter-chips');
const filtersEmptyEl = document.getElementById('filters-empty');

let currentFilters = [...DEFAULT_FILTERS];

function renderStats(stats) {
  sessionCountEl.textContent = String(stats.sessionTotal ?? 0);
  tabCountEl.textContent = String(stats.tabCount ?? 0);

  const titles = Array.isArray(stats.recentTitles) ? stats.recentTitles : [];
  recentListEl.innerHTML = '';

  if (titles.length === 0) {
    emptyStateEl.style.display = 'block';
    return;
  }

  emptyStateEl.style.display = 'none';
  for (const title of titles) {
    const li = document.createElement('li');
    li.className = 'recent-item';
    li.textContent = title;
    recentListEl.appendChild(li);
  }
}

function renderFilters() {
  filterChipsEl.innerHTML = '';

  if (currentFilters.length === 0) {
    filtersEmptyEl.style.display = 'block';
    return;
  }

  filtersEmptyEl.style.display = 'none';
  currentFilters.forEach((term, index) => {
    const chip = document.createElement('span');
    chip.className = 'chip';

    const label = document.createElement('span');
    label.className = 'chip-text';
    label.textContent = term;

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'chip-remove';
    removeBtn.setAttribute('aria-label', `Remove ${term}`);
    removeBtn.textContent = '×';
    removeBtn.addEventListener('click', () => removeFilter(index));

    chip.appendChild(label);
    chip.appendChild(removeBtn);
    filterChipsEl.appendChild(chip);
  });
}

async function saveFilters(nextFilters) {
  currentFilters = nextFilters;
  await chrome.storage.local.set({ customFilters: currentFilters });
  renderFilters();
}

async function removeFilter(index) {
  const next = currentFilters.filter((_, i) => i !== index);
  await saveFilters(next);
}

filterForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const value = filterInput.value.trim();
  if (!value) return;

  const exists = currentFilters.some((item) => item.toLowerCase() === value.toLowerCase());
  if (!exists) {
    await saveFilters([...currentFilters, value]);
  }
  filterInput.value = '';
  filterInput.focus();
});

async function loadFilters() {
  const data = await chrome.storage.local.get({ customFilters: null });
  if (Array.isArray(data.customFilters)) {
    currentFilters = data.customFilters;
  } else {
    currentFilters = [...DEFAULT_FILTERS];
    await chrome.storage.local.set({ customFilters: currentFilters });
  }
  renderFilters();
}

async function loadStats() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const stats = await chrome.runtime.sendMessage({
    type: 'GET_STATS',
    tabId: tab?.id ?? null
  });
  if (stats) renderStats(stats);
}

resetBtn.addEventListener('click', async () => {
  const stats = await chrome.runtime.sendMessage({ type: 'RESET_SESSION' });
  if (stats) renderStats(stats);
});

loadFilters();
loadStats();
