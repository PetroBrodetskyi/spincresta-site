// Select the section at the reading line, rather than the last clicked hash.
// Shared by the article templates and the existing casino checklist.
export function activeEditorialIndex(tops, readingLine) {
  let active = 0;
  for (let index = 0; index < tops.length; index++) {
    if (tops[index] <= readingLine) active = index;
    else break;
  }
  return active;
}

export function bindEditorialContents(nav, doc = document, win = window) {
  if (!nav) return;
  const items = [...nav.querySelectorAll('a[href^="#"]')].map(link => ({
    link, target: doc.getElementById(link.hash.slice(1)),
  })).filter(item => item.target);
  if (!items.length) return;
  const sidebar = nav.closest('.editorial-contents');
  const isArchive = nav.closest('[data-article-catalog]');
  const layout = nav.closest('.account-layout');
  // The number of lines in a tab depends on the translation and text size.
  const measure = () => {
    if (win.getComputedStyle(nav).position === 'sticky') {
      layout.style.setProperty('--contents-height', nav.offsetHeight + 'px');
    } else {
      layout.style.removeProperty('--contents-height');
    }
  };
  let frame = 0;
  let active = -1;
  const select = index => {
    if (index === active) return;
    active = index;
    items.forEach(({link}, i) => {
      if (i === index) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    // Keep an active item visible within a short, sticky rail without
    // scrolling the document or overriding native fragment navigation.
    if (nav.scrollWidth > nav.clientWidth) {
      const bounds = nav.getBoundingClientRect();
      const current = items[index].link.getBoundingClientRect();
      if (current.left < bounds.left) nav.scrollLeft += current.left - bounds.left;
      else if (current.right > bounds.right) nav.scrollLeft += current.right - bounds.right;
    } else if (sidebar && win.getComputedStyle(sidebar).position === 'sticky' && sidebar.scrollHeight > sidebar.clientHeight) {
      const bounds = sidebar.getBoundingClientRect();
      const current = items[index].link.getBoundingClientRect();
      if (current.top < bounds.top) sidebar.scrollTop += current.top - bounds.top;
      else if (current.bottom > bounds.bottom) sidebar.scrollTop += current.bottom - bounds.bottom;
    }
  };
  const update = () => {
    frame = 0;
    const header = doc.querySelector('.header');
    // On mobile the reading line must clear both the header and the tabs.
    const readingLine = isArchive || win.getComputedStyle(nav).position === 'sticky'
      ? parseFloat(win.getComputedStyle(items[0].target).scrollMarginBlockStart) + 1
      : Math.max(0, header?.getBoundingClientRect().bottom || 0) + Math.max(32, win.innerHeight * .11);
    select(activeEditorialIndex(items.map(({target}) => target.getBoundingClientRect().top), readingLine));
  };
  const schedule = () => { if (!frame) frame = win.requestAnimationFrame(update); };
  const syncFragment = () => {
    const index = items.findIndex(({link}) => link.hash === win.location.hash);
    if (index >= 0) select(index);
    schedule();
  };
  win.addEventListener('scroll', schedule, {passive: true});
  win.addEventListener('resize', schedule, {passive: true});
  win.addEventListener('hashchange', syncFragment);
  measure();
  if (win.ResizeObserver) new win.ResizeObserver(() => {
    measure();
    schedule();
  }).observe(nav);
  doc.fonts?.ready.then(schedule);
  syncFragment();
}
