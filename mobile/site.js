const mobileViewport = matchMedia('(max-width: 700px)');
let contactStrip = null;

function updateMobileLayout() {
  const header = document.querySelector('.portfolio-header');
  const tools = header?.querySelector('.ph-tools');
  if (!header || !tools) return;

  const links = [...tools.querySelectorAll(':scope > [data-contact]')];
  const language = tools.querySelector('.ph-language');
  if (mobileViewport.matches) {
    if (contactStrip || !links.length) return;
    contactStrip = document.createElement('div');
    contactStrip.className = 'mobile-contact-strip';
    contactStrip.setAttribute('role', 'group');
    updateContactLabel();
    contactStrip.append(...links);
    header.after(contactStrip);
    return;
  }

  if (!contactStrip) return;
  for (const link of [...contactStrip.querySelectorAll('[data-contact]')]) tools.insertBefore(link, language);
  contactStrip.remove();
  contactStrip = null;
}

function updateContactLabel() {
  if (contactStrip) contactStrip.setAttribute('aria-label', document.documentElement.lang.startsWith('en') ? 'Contact links' : 'Контакты');
}

function updateBentoRatios() {
  for (const card of document.querySelectorAll('.bento .card')) {
    const width = Number(card.dataset.mediaWidth);
    const height = Number(card.dataset.mediaHeight);
    if (width && height) card.style.setProperty('--mobile-ratio', `${width} / ${height}`);
  }
}

const observer = new MutationObserver(() => {
  updateMobileLayout();
  updateBentoRatios();
});
observer.observe(document.body, { childList: true, subtree: true });
updateMobileLayout();
updateBentoRatios();
mobileViewport.addEventListener('change', updateMobileLayout);
new MutationObserver(updateContactLabel).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
