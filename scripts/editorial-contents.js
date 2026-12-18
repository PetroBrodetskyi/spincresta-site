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
    if (sidebar && win.getComputedStyle(sidebar).position === 'sticky' && sidebar.scrollHeight > sidebar.clientHeight) {
      const bounds = sidebar.getBoundingClientRect();
      const current = items[index].link.getBoundingClientRect();
      if (current.top < bounds.top) sidebar.scrollTop += current.top - bounds.top;
      else if (current.bottom > bounds.bottom) sidebar.scrollTop += current.bottom - bounds.bottom;
    }
  };
  const update = () => {
    frame = 0;
    const header = doc.querySelector('.header');
    const readingLine = Math.max(0, header?.getBoundingClientRect().bottom || 0) + Math.max(32, win.innerHeight * .11);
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
  doc.fonts?.ready.then(schedule);
  syncFragment();
}
