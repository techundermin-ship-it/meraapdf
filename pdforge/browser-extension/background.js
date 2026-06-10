const PDForge_BASE = 'https://pdforge.com';

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'pdforge-merge',
    title: 'Open with PDForge Merge',
    contexts: ['link', 'page'],
    targetUrlPatterns: ['*://*/*.pdf']
  });

  chrome.contextMenus.create({
    id: 'pdforge-view',
    title: 'View PDF in PDForge',
    contexts: ['link', 'page'],
    targetUrlPatterns: ['*://*/*.pdf']
  });

  chrome.contextMenus.create({
    id: 'pdforge-any',
    title: 'Open PDForge',
    contexts: ['page']
  });
});

chrome.contextMenus.onClicked.addListener((info) => {
  let pdfUrl = null;

  if (info.linkUrl && info.linkUrl.endsWith('.pdf')) {
    pdfUrl = info.linkUrl;
  } else if (info.pageUrl && info.pageUrl.endsWith('.pdf')) {
    pdfUrl = info.pageUrl;
  }

  switch (info.menuItemId) {
    case 'pdforge-merge':
      chrome.tabs.create({ url: `${PDForge_BASE}/merge?pdf=${encodeURIComponent(pdfUrl || '')}` });
      break;
    case 'pdforge-view':
      chrome.tabs.create({ url: `${PDForge_BASE}/view?pdf=${encodeURIComponent(pdfUrl || '')}` });
      break;
    case 'pdforge-any':
      chrome.tabs.create({ url: PDForge_BASE });
      break;
  }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'GET_CURRENT_URL') {
    sendResponse({ url: sender.tab?.url || '' });
  }
  return true;
});
