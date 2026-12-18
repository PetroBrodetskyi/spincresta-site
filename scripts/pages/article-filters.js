// The archive is fully readable without JavaScript; filters are enhanced in place.
export function articleCategoryFromHash(hash, categories) {
  const key = hash.startsWith('#category-') ? hash.slice(10) : 'all';
  return categories.includes(key) ? key : 'all';
}

export function initArticleFilters(doc = document) {
  const controls = doc.querySelector('[data-article-filters]');
  const catalog = doc.querySelector('[data-article-catalog]');
  if (!controls || !catalog || !controls.hidden) return;

  const win = doc.defaultView;
  const buttons = [...controls.querySelectorAll('button[data-category]')];
  const cards = [...catalog.querySelectorAll('[data-article-category]')];
  const empty = catalog.querySelector('[data-article-empty]');
  const categories = buttons.map(button => button.dataset.category);

  const render = () => {
    const category = articleCategoryFromHash(win.location.hash, categories);
    for (const button of buttons) {
      const selected = button.dataset.category === category;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-pressed', String(selected));
    }
    let visible = 0;
    for (const card of cards) {
      card.hidden = category !== 'all' && card.dataset.articleCategory !== category;
      if (!card.hidden) visible++;
    }
    empty.hidden = visible !== 0;
  };

  controls.addEventListener('click', event => {
    const button = event.target.closest('button[data-category]');
    if (!button || !controls.contains(button)) return;
    const category = button.dataset.category;
    const hash = category === 'all' ? '' : '#category-' + category;
    if (hash !== win.location.hash) {
      win.history.pushState(null, '', win.location.pathname + win.location.search + hash);
    }
    render();
  });
  win.addEventListener('popstate', render);
  win.addEventListener('hashchange', render);
  render();
  controls.hidden = false;
}

if (typeof document !== 'undefined') initArticleFilters();
