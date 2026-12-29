const DEFAULT_FILTERS = ['i built', 'i made'];
let activeRegex = buildFilterRegex(DEFAULT_FILTERS);

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildFilterRegex(filters) {
  if (!Array.isArray(filters)) return null;
  const patterns = filters
    .map((item) => String(item || '').trim())
    .filter(Boolean)
    .map((term) => {
      const escaped = escapeRegex(term);
      const prefix = /^\w/.test(term) ? '\\b' : '';
      const suffix = /\w$/.test(term) ? '\\b' : '';
      return `${prefix}${escaped}${suffix}`;
    });

  if (!patterns.length) return null;
  return new RegExp(`(?:${patterns.join('|')})`, 'i');
}

function reportBlocked(titles) {
  if (!titles.length) return;
  try {
    chrome.runtime.sendMessage({
      type: 'POST_BLOCKED',
      count: titles.length,
      titles
    });
  } catch {
    // Ignore errors if the extension context was reloaded.
  }
}

function filterPosts(forceRecheck = false) {
  const posts = document.querySelectorAll('shreddit-post');
  const newlyBlockedTitles = [];

  posts.forEach((post) => {
    if (!forceRecheck && post.dataset.filteredChecked === 'true') return;
    post.dataset.filteredChecked = 'true';

    const attrTitle = post.getAttribute('post-title') || '';
    const elTitle = post.querySelector('[slot="title"]')?.innerText || '';
    const fullTitle = `${attrTitle} ${elTitle}`;
    const shouldBlock = activeRegex ? activeRegex.test(fullTitle) : false;
    const wasBlocked = post.dataset.filteredBlocked === 'true';

    if (shouldBlock) {
      post.style.display = 'none';
      post.dataset.filteredBlocked = 'true';
      if (!wasBlocked) {
        newlyBlockedTitles.push((attrTitle || elTitle || 'Untitled post').trim());
      }
    } else if (wasBlocked) {
      post.style.display = '';
      post.dataset.filteredBlocked = 'false';
    }
  });

  reportBlocked(newlyBlockedTitles);
}

async function init() {
  try {
    chrome.runtime.sendMessage({ type: 'TAB_INIT' });
  } catch {
    // Ignore errors if the extension context was reloaded.
  }

  try {
    const data = await chrome.storage.local.get({ customFilters: DEFAULT_FILTERS });
    activeRegex = buildFilterRegex(data.customFilters);
  } catch {
    activeRegex = buildFilterRegex(DEFAULT_FILTERS);
  }

  filterPosts(true);

  const observer = new MutationObserver(() => filterPosts(false));
  observer.observe(document.body, { childList: true, subtree: true });
}

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'local' && changes.customFilters) {
    activeRegex = buildFilterRegex(changes.customFilters.newValue || []);
    filterPosts(true);
  }
});

init();
