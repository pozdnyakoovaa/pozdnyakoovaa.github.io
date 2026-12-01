/* Shared desktop typography. Integer CSS pixels at the default 16px root size;
   rem values preserve the visitor's font-size preference. */
(() => {
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  function tokens(width) {
    const heading = Math.round(clamp(width * 36 / 2600, 18, 26));
    const body = Math.round(clamp(width * 24 / 2600, 13, 16));
    const caption = Math.round(clamp(width * 18 / 2600, 12, 14)) + 1;
    return {
      'font-heading': heading,
      'font-case-heading': Math.round(heading * .9),
      'font-section': Math.round(heading * 1.2),
      'font-body': body,
      'font-caption': caption,
      'heading-line-height': Math.round(heading * 1.146),
      'section-line-height': Math.round(Math.round(heading * 1.2) * 1.2),
      'body-line-height': Math.round(body * 1.4),
      'caption-line-height': Math.round(caption * 1.4),
      'nav-line-height': Math.round(body * 1.146),
      'bar-line-height': Math.round(heading * 1.146),
      'bar-padding-block': Math.round(heading * .052),
      'bar-padding-inline': Math.round(heading * 14 / 36),
    };
  }
  const apply = () => {
    for (const [name, value] of Object.entries(tokens(window.innerWidth))) {
      document.documentElement.style.setProperty(`--${name}`, `${value / 16}rem`);
    }
  };
  // Also used by the isolated comparison; no duplicate sizing formulas.
  window.portfolioTypography = { tokens };
  apply();
  let pending = false;
  window.addEventListener('resize', () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => { pending = false; apply(); });
  }, { passive: true });

  // Bind short Russian prepositions to the following word at any viewport width.
  // Keep editable JSON copy unchanged, and reapply after locale replacement.
  const bindPrepositions = () => {
    if (!document.documentElement.lang.startsWith('ru')) return;
    for (const block of document.querySelectorAll('.case-description')) {
      const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        const text = node.nodeValue.replace(/(?<![а-яё])(в|во|на|с|со|к|ко|у|о|об|обо|от|до|из|за|по|под|над|для|при|без)[ \t]+(?=\S)/giu, '$1\u00a0');
        if (text !== node.nodeValue) node.nodeValue = text;
      }
    }
  };
  document.addEventListener('DOMContentLoaded', () => {
    bindPrepositions();
    const cases = document.querySelector('#selected-projects');
    if (cases) new MutationObserver(bindPrepositions).observe(cases, { childList: true, subtree: true, characterData: true });
  });
})();
