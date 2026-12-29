const DEFAULT_FILTERS = ['i built', 'i made'];

const DEFAULT_STATE = {
  sessionTotal: 0,
  tabCounts: {},
  recentTitles: []
};

async function getState() {
  const data = await chrome.storage.session.get(DEFAULT_STATE);
  return {
    sessionTotal: data.sessionTotal ?? 0,
    tabCounts: data.tabCounts ?? {},
    recentTitles: data.recentTitles ?? []
  };
}

function updateBadge(count) {
  const text = count > 0 ? (count > 999 ? '999+' : String(count)) : '';
  chrome.action.setBadgeBackgroundColor({ color: '#1A1A1B' });
  if (chrome.action.setBadgeTextColor) {
    chrome.action.setBadgeTextColor({ color: '#FFFFFF' });
  }
  chrome.action.setBadgeText({ text });
}

chrome.runtime.onInstalled.addListener(async () => {
  const existing = await chrome.storage.local.get({ customFilters: null });
  if (!Array.isArray(existing.customFilters)) {
    await chrome.storage.local.set({ customFilters: DEFAULT_FILTERS });
  }
  const state = await getState();
  updateBadge(state.sessionTotal);
});

chrome.runtime.onStartup.addListener(async () => {
  await chrome.storage.session.set(DEFAULT_STATE);
  updateBadge(0);
});

chrome.tabs.onRemoved.addListener(async (tabId) => {
  const state = await getState();
  const key = String(tabId);
  if (key in state.tabCounts) {
    delete state.tabCounts[key];
    await chrome.storage.session.set({ tabCounts: state.tabCounts });
  }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  (async () => {
    const state = await getState();
    const tabKey = sender.tab?.id != null ? String(sender.tab.id) : null;

    if (message.type === 'TAB_INIT' && tabKey) {
      state.tabCounts[tabKey] = 0;
      await chrome.storage.session.set({ tabCounts: state.tabCounts });
      updateBadge(state.sessionTotal);
      sendResponse({ ok: true, sessionTotal: state.sessionTotal });
      return;
    }

    if (message.type === 'POST_BLOCKED') {
      const count = Math.max(1, Number(message.count) || 1);
      state.sessionTotal += count;
      if (tabKey) {
        state.tabCounts[tabKey] = (state.tabCounts[tabKey] || 0) + count;
      }

      if (Array.isArray(message.titles)) {
        for (const rawTitle of message.titles) {
          const title = String(rawTitle || '').trim();
          if (title) {
            state.recentTitles.unshift(title);
          }
        }
        state.recentTitles = state.recentTitles.slice(0, 15);
      }

      await chrome.storage.session.set(state);
      updateBadge(state.sessionTotal);
      sendResponse({
        ok: true,
        sessionTotal: state.sessionTotal,
        tabCount: tabKey ? state.tabCounts[tabKey] : 0
      });
      return;
    }

    if (message.type === 'GET_STATS') {
      const activeKey = message.tabId != null ? String(message.tabId) : null;
      sendResponse({
        sessionTotal: state.sessionTotal,
        tabCount: activeKey ? (state.tabCounts[activeKey] || 0) : 0,
        recentTitles: state.recentTitles
      });
      return;
    }

    if (message.type === 'RESET_SESSION') {
      await chrome.storage.session.set(DEFAULT_STATE);
      updateBadge(0);
      sendResponse({ ok: true, sessionTotal: 0, tabCount: 0, recentTitles: [] });
      return;
    }
  })();

  return true;
});
