const PDForge_BASE = 'https://pdforge.com';

document.querySelectorAll('.tool-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const tool = btn.dataset.tool;
    chrome.tabs.create({ url: `${PDForge_BASE}/${tool}` });
  });
});

document.getElementById('open-all').addEventListener('click', () => {
  chrome.tabs.create({ url: PDForge_BASE });
});
