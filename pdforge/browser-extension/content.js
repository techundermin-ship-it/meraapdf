const pdfLinkPattern = /\.pdf($|\?)/i;

function addQuickViewButtons() {
  document.querySelectorAll('a[href]').forEach((link) => {
    if (!pdfLinkPattern.test(link.href)) return;
    if (link.dataset.pdForgeDecorated) return;

    const wrapper = document.createElement('span');
    wrapper.style.display = 'inline-flex';
    wrapper.style.alignItems = 'center';
    wrapper.style.gap = '4px';

    const button = document.createElement('button');
    button.textContent = 'View';
    button.style.border = '1px solid #6366f1';
    button.style.background = 'transparent';
    button.style.color = '#6366f1';
    button.style.borderRadius = '4px';
    button.style.padding = '2px 6px';
    button.style.cursor = 'pointer';
    button.style.fontSize = '12px';

    button.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      window.open(`https://pdforge.com/view?pdf=${encodeURIComponent(link.href)}`, '_blank');
    });

    wrapper.appendChild(button);
    link.parentNode?.insertBefore(wrapper, link.nextSibling);
    link.dataset.pdForgeDecorated = 'true';
  });
}

const observer = new MutationObserver(addQuickViewButtons);
observer.observe(document.body, { childList: true, subtree: true });
addQuickViewButtons();
