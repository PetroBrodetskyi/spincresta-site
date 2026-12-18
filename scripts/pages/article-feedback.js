import { articleFeedbackCopy } from '../article-feedback-copy.js?v=20261218-article-feedback';
import { escapeHtml, renderStars, renderRatingOptions, renderRatingTeaser, accountBridge, waitForAccountBridge } from './brand-feedback.js?v=20261218-shared-feedback';
import { siteIconMarkup } from '../site-icons.js?v=20261119-site-icons';

const ENDPOINT = 'https://api.spincresta.com/api/article-feedback';
const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const number = (locale, value) => new Intl.NumberFormat(locale).format(value);
const copyFor = locale => articleFeedbackCopy[locale] || articleFeedbackCopy.en;

export async function fetchArticleFeedback(url, options = {}) {
  const response = await fetch(url, {cache: 'no-store', ...options});
  const result = await response.json();
  if (!response.ok || result?.ok !== true || !Array.isArray(result.comments) ||
      typeof result.pagination?.hasMore !== 'boolean') throw Error('feedback_unavailable');
  const summary = result.summary;
  if (!summary || !Number.isSafeInteger(summary.ratingCount) || summary.ratingCount < 0 ||
      !Number.isSafeInteger(summary.commentCount) || summary.commentCount < 0 ||
      !Number.isFinite(summary.averageRating) || (summary.ratingCount ? summary.averageRating < 1 || summary.averageRating > 5 : summary.averageRating !== 0)) {
    throw Error('feedback_unavailable');
  }
  return result;
}

const feedbackCounts = (summary, locale) => {
  const copy = copyFor(locale);
  const ratings = summary.ratingCount ? `${copy.ratings}: ${number(locale, summary.ratingCount)}` : copy.noRatings;
  return `${ratings} · ${copy.comments}: ${number(locale, summary.commentCount)}`;
};

function authorMarkup(comment, locale, copy) {
  const name = comment.author?.displayName || copy.reader;
  let avatar = '';
  try {
    const url = new URL(comment.author?.avatarUrl);
    if (url.protocol === 'https:') avatar = `<img src="${escapeHtml(url.href)}" alt="" loading="lazy" referrerpolicy="no-referrer" />`;
  } catch { /* use initial */ }
  const date = new Date(comment.createdAt);
  const time = Number.isFinite(date.valueOf())
    ? `<time datetime="${escapeHtml(date.toISOString())}">${escapeHtml(new Intl.DateTimeFormat(locale, {dateStyle:'medium',timeStyle:'short'}).format(date))}</time>` : '';
  return `<div class="brand-feedback-author">${avatar || `<span aria-hidden="true">${escapeHtml(Array.from(name)[0]?.toLocaleUpperCase(locale) || '')}</span>`}<div><strong>${escapeHtml(name)}</strong>${time}</div></div>`;
}

function messageLanguage(value) {
  return Object.hasOwn(articleFeedbackCopy, value) ? value : '';
}

export function renderArticleComment(comment, locale) {
  const copy = copyFor(locale);
  if (!UUID.test(comment?.id || '')) return '';
  return `<article class="brand-feedback-review" id="article-comment-${comment.id}">
    <header>${authorMarkup(comment, locale, copy)}</header>
    <p${messageLanguage(comment.language) ? ` lang="${comment.language}"` : ''}>${escapeHtml(comment.body)}</p>
    ${(Array.isArray(comment.replies) ? comment.replies : []).filter(reply => UUID.test(reply?.id || '')).map(reply =>
      `<div class="brand-feedback-reply" id="article-comment-${reply.id}">${authorMarkup(reply, locale, copy)}<p${messageLanguage(reply.language) ? ` lang="${reply.language}"` : ''}>${escapeHtml(reply.body)}</p></div>`).join('')}
    <button class="brand-feedback-signin article-feedback-reply-button" type="button" data-article-reply="${comment.id}" aria-expanded="false">${escapeHtml(copy.reply)}</button>
    <form class="brand-feedback-reply-form" data-article-comment-form data-parent-id="${comment.id}" hidden>
      <label><span>${escapeHtml(copy.replyLabel)}</span><textarea name="body" rows="3" minlength="3" maxlength="3000" required></textarea></label>
      <button type="submit">${escapeHtml(copy.sendReply)}</button><small role="status" aria-live="polite"></small>
    </form>
  </article>`;
}

export function starRatingLabel(locale, value, copy = copyFor(locale)) {
  if (locale === 'uk') return `${value} ${value === 1 ? 'зірка' : value < 5 ? 'зірки' : 'зірок'}`;
  if (locale === 'pl') return `${value} ${value === 1 ? 'gwiazdka' : value < 5 ? 'gwiazdki' : 'gwiazdek'}`;
  return `${number(locale, value)} ${value === 1 ? copy.star : copy.stars}`;
}

function feedbackMarkup(locale) {
  const c = copyFor(locale);
  return `<div class="brand-feedback-heading">
    <div><h2 id="article-feedback-title">${siteIconMarkup('chat','site-icon site-icon--heading')} ${escapeHtml(c.title)}</h2><p>${escapeHtml(c.intro)}</p></div>
    <div class="brand-feedback-score" aria-live="polite" data-article-score hidden>
      <strong data-article-average hidden></strong>
      <div class="brand-feedback-stars" data-article-stars aria-hidden="true">${renderStars(0)}</div>
      <span data-article-counts></span>
    </div>
  </div>
  <div class="brand-feedback-compose" data-article-compose hidden>
    <button type="button" class="brand-feedback-signin" data-article-signin>${escapeHtml(c.signIn)}</button>
    <form data-article-rating-form hidden>
      <h3 id="article-rate-title">${siteIconMarkup('star','site-icon site-icon--heading')} ${escapeHtml(c.rateTitle)}</h3>
      <p>${escapeHtml(c.rateHint)}</p>
      <fieldset class="brand-feedback-rating" aria-labelledby="article-rate-title"><div class="brand-feedback-rating-options">${renderRatingOptions(c,{idPrefix:'article-rating',labelFor:value=>starRatingLabel(locale,value,c)})}</div></fieldset>
      <button class="brand-feedback-submit" type="submit">${escapeHtml(c.saveRating)}</button>
      <p class="brand-feedback-status" role="status" aria-live="polite"></p>
    </form>
    <form data-article-comment-form hidden>
      <h3 id="article-comment-title">${siteIconMarkup('chat','site-icon site-icon--heading')} ${escapeHtml(c.commentTitle)}</h3>
      <label><span class="article-comment-label">${escapeHtml(c.placeholder)}</span><textarea name="body" rows="4" minlength="3" maxlength="3000" placeholder="${escapeHtml(c.placeholder)}" required></textarea></label>
      <small>${escapeHtml(c.lengthHint)}</small>
      <button class="brand-feedback-submit" type="submit">${escapeHtml(c.sendComment)}</button>
      <p class="brand-feedback-status" role="status" aria-live="polite"></p>
    </form>
  </div>
  <div class="brand-feedback-list" data-article-comments aria-live="polite" aria-busy="true">
    <p class="brand-feedback-empty">${escapeHtml(c.loading)}</p>
  </div>
  <div class="article-feedback-more"><button type="button" class="brand-feedback-signin" data-article-more hidden>${escapeHtml(c.more)}</button><p class="brand-feedback-status" data-article-load-status role="status" aria-live="polite"></p></div>`;
}

export async function initArticleFeedback({ section, teaser, locale = 'en', endpoint = ENDPOINT }) {
  if (!section?.dataset.articleFeedback || section.dataset.initialized) return;
  const article = section.dataset.articleFeedback;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(article)) return;
  section.dataset.initialized = 'true';
  const copy = copyFor(locale);
  section.innerHTML = feedbackMarkup(locale);
  const list = section.querySelector('[data-article-comments]');
  const compose = section.querySelector('[data-article-compose]');
  const signIn = section.querySelector('[data-article-signin]');
  const ratingForm = section.querySelector('[data-article-rating-form]');
  const topComment = section.querySelector('[data-article-comment-form]');
  const more = section.querySelector('[data-article-more]');
  const loadStatus = section.querySelector('[data-article-load-status]');
  const score = section.querySelector('[data-article-score]');
  let ready = false, page = 0, loading = false;
  const state = () => accountBridge()?.getState?.() || {};
  const registered = () => Boolean(state().signedIn && state().registrationComplete);
  let previousUser = null;
  const syncAuth = () => {
    const currentUser = state().userId || null;
    if (previousUser !== currentUser) {
      // Do not carry private drafts or submitted state into a different account.
      section.querySelectorAll('form').forEach(form => {
        form.reset();
        delete form.dataset.requestId;
        delete form.dataset.requestBody;
        const status = form.querySelector('[role="status"]');
        if (status) { status.textContent = ''; delete status.dataset.state; }
        if (form.dataset.parentId) {
          form.hidden = true;
          form.previousElementSibling?.setAttribute('aria-expanded','false');
        }
      });
      previousUser = currentUser;
    }
    const canWrite = ready && registered();
    compose.hidden = !ready;
    signIn.hidden = canWrite;
    signIn.textContent = state().signedIn ? copy.complete : copy.signIn;
    ratingForm.hidden = !canWrite;
    topComment.hidden = !canWrite;
    if (!canWrite) section.querySelectorAll('[data-parent-id]').forEach(form => {
      form.hidden = true;
      form.previousElementSibling?.setAttribute('aria-expanded','false');
    });
  };
  const openSignIn = async () => (await waitForAccountBridge())?.openSignIn?.();
  signIn.addEventListener('click', openSignIn);
  window.addEventListener('spincresta:account-state', syncAuth);
  window.addEventListener('spincresta:account-ready', syncAuth);
  syncAuth();
  const requestUrl = next => {
    const url = new URL(endpoint, window.location.origin);
    url.searchParams.set('article', article);
    url.searchParams.set('page', String(next));
    url.searchParams.set('limit', '10');
    return url;
  };
  const renderSummary = summary => {
    score.hidden = false;
    const average = section.querySelector('[data-article-average]');
    average.hidden = !summary.ratingCount;
    average.textContent = summary.ratingCount ? new Intl.NumberFormat(locale, {minimumFractionDigits:1, maximumFractionDigits:1}).format(summary.averageRating) : '';
    section.querySelector('[data-article-stars]').innerHTML = renderStars(summary.averageRating);
    section.querySelector('[data-article-counts]').textContent = feedbackCounts(summary, locale);
    if (teaser) {
      teaser.innerHTML = renderRatingTeaser(summary, locale, feedbackCounts(summary, locale));
      teaser.hidden = false;
    }
  };
  const load = async () => {
    if (loading) return;
    loading = true;
    more.disabled = true;
    list.setAttribute('aria-busy','true');
    loadStatus.textContent = '';
    try {
      const payload = await fetchArticleFeedback(requestUrl(page + 1));
      renderSummary(payload.summary);
      if (!page) list.replaceChildren();
      const seen = new Set([...list.querySelectorAll('.brand-feedback-review[id]')].map(node => node.id));
      const comments = payload.comments.filter(comment => !seen.has('article-comment-' + comment.id));
      list.insertAdjacentHTML('beforeend', comments.map(comment => renderArticleComment(comment, locale)).join(''));
      if (!page && !list.children.length) list.innerHTML = `<p class="brand-feedback-empty">${escapeHtml(copy.noComments)}</p>`;
      page++;
      more.hidden = !payload.pagination.hasMore;
      more.textContent = copy.more;
      ready = true;
      syncAuth();
    } catch {
      if (!page) {
        list.innerHTML = `<p class="brand-feedback-empty">${escapeHtml(copy.unavailable)}</p>`;
        ready = false;
        syncAuth();
      } else loadStatus.textContent = copy.unavailable;
      more.hidden = false;
      more.textContent = page ? copy.more : copy.retry;
    } finally {
      loading = false;
      more.disabled = false;
      list.setAttribute('aria-busy','false');
    }
  };
  more.addEventListener('click', load);
  section.addEventListener('click', async event => {
    const button = event.target.closest?.('[data-article-reply]');
    if (!button) return;
    if (!registered()) return openSignIn();
    const form = button.nextElementSibling;
    if (!form?.matches('[data-parent-id]')) return;
    form.hidden = !form.hidden;
    button.setAttribute('aria-expanded', String(!form.hidden));
    if (!form.hidden) form.elements.body.focus();
  });
  section.addEventListener('submit', async event => {
    const form = event.target;
    if (!form.matches('[data-article-rating-form], [data-article-comment-form]')) return;
    event.preventDefault();
    if (form.dataset.busy || !ready || !registered()) return;
    const status = form.querySelector('[role="status"]');
    const button = form.querySelector('[type="submit"]');
    const rating = form.matches('[data-article-rating-form]');
    const data = new FormData(form);
    const payload = { article, action: rating ? 'rate' : 'comment' };
    const show = (message, kind = '') => { status.textContent = message; status.dataset.state = kind; };
    if (rating) {
      payload.rating = Number(data.get('rating'));
      if (!payload.rating) return show(copy.selectRating, 'error');
    } else {
      payload.body = String(data.get('body') || '').trim();
      if (Array.from(payload.body).length < 3 || Array.from(payload.body).length > 3000) return show(copy.lengthHint, 'error');
      payload.parentId = form.dataset.parentId || null;
      payload.language = locale;
      if (form.dataset.requestBody !== payload.body || !form.dataset.requestId) {
        form.dataset.requestBody = payload.body;
        form.dataset.requestId = crypto.randomUUID();
      }
      payload.requestId = form.dataset.requestId;
    }
    const expectedUser = state().userId;
    form.dataset.busy = 'true';
    button.disabled = true;
    show('');
    try {
      const bridge = await waitForAccountBridge();
      const token = await bridge?.getAccessToken?.();
      if (!token || state().userId !== expectedUser || !registered()) { if (!token) bridge?.openSignIn?.(); return; }
      const response = await fetch(endpoint, {method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify(payload)});
      const result = await response.json().catch(() => ({}));
      if (state().userId !== expectedUser) return;
      if (response.status === 401 || result.error === 'registration_incomplete') { bridge?.openSignIn?.(); return; }
      if (result.error === 'rate_limited') return show(copy.rateLimited,'error');
      if (!response.ok || result.ok !== true) throw Error('submission_failed');
      if (rating) {
        show(copy.saved,'success');
        try { renderSummary((await fetchArticleFeedback(requestUrl(1))).summary); } catch { /* rating is already saved */ }
      } else {
        form.reset();
        delete form.dataset.requestId;
        delete form.dataset.requestBody;
        show(result.status === 'pending' ? copy.pending : copy.received,'success');
      }
    } catch { if (state().userId === expectedUser) show(copy.failed,'error'); }
    finally { delete form.dataset.busy; button.disabled = false; }
  });
  await load();
}

if (typeof document !== 'undefined') {
  const start = () => {
    const section = document.querySelector('[data-article-feedback]');
    if (section) initArticleFeedback({ section, teaser:document.querySelector('[data-article-rating-teaser]'),
      locale:document.documentElement.lang.split('-')[0] || 'en',
      endpoint:document.documentElement.dataset.articleFeedbackEndpoint || ENDPOINT }).catch(() => {});
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',start,{once:true}); else start();
}
