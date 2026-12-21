import { articleFeedbackCopy } from '../scripts/article-feedback-copy.js';
import { renderRatingTeaser } from '../scripts/pages/brand-feedback.js';
import { siteIconMarkup } from '../scripts/site-icons.js';

const escape = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
export const guideSlug = 'how-to-choose-an-online-casino';
export const articleFeedbackScript = '<script type="module" src="/scripts/pages/article-feedback.js?v=20261218-article-layout"></script>';
export const articleFeedbackNav = lang => `<a href="#article-feedback" data-article-feedback-nav>${siteIconMarkup('star','site-icon',20)}<span>${escape(articleFeedbackCopy[lang].rateTitle)}</span></a>`;
// The initial link has the same two rows as the live summary, without assuming a rating.
function articleRatingTeaser(lang) {
  const stars = renderRatingTeaser(null, lang, articleFeedbackCopy[lang].rateTitle).replace(/\n\s*\n/g, '\n');
  return `<a class="brand-rating-teaser article-rating-teaser" href="#article-feedback" data-article-rating-teaser>${stars}</a>`;
}
export const articleMetaRow = (meta, lang) => `<div class="article-meta-row">\n          ${meta}\n          ${articleRatingTeaser(lang)}\n        </div>`;
export const articleFeedbackSection = (lang, slug) => `<section class="brand-player-feedback article-feedback" id="article-feedback" data-article-feedback="${escape(slug)}" aria-label="${escape(articleFeedbackCopy[lang].title)}">
      <p class="brand-feedback-empty">${escape(articleFeedbackCopy[lang].loading)}</p>
    </section>`;
export const articleUpdatedDate = (lang, date) => {
  const formatted = new Intl.DateTimeFormat(lang === 'pt' ? 'pt-PT' : lang, {dateStyle:'long',timeZone:'UTC'}).format(new Date(date));
  return `<span data-article-updated><span class="blog-meta-label">${escape(articleFeedbackCopy[lang].updated)}</span> <time datetime="${date}">${escape(formatted)}</time></span>`;
};

// The existing checklist predates the Articles generator; keep its own
// editorial content and published/modified dates rather than rebuilding it.
export function syncGuideFeedback(html, lang) {
  const modified = html.match(/"dateModified"\s*:\s*"(\d{4}-\d{2}-\d{2})"/)?.[1];
  if (!modified) throw Error('Missing guide update date: ' + lang);
  return html
    .replace(/\sdata-article="[^"]+"/g, '')
    .replace(/(<body\b[^>]*)(>)/, (_, before, after) => before + ` data-article="${guideSlug}"` + after)
    .replace(/\s*<script type="module" src="\/scripts\/pages\/article-feedback\.js[^"]*"[^>]*><\/script>/g, '')
    .replace(/\s*<\/head>/, '\n    ' + articleFeedbackScript + '\n  </head>')
    .replace(/\s*<span data-article-updated>[\s\S]*?<\/time><\/span>/g, '')
    .replace(/(<div class="blog-article-meta">\s*<span>[\s\S]*?<\/time><\/span>)/, '$1\n              ' + articleUpdatedDate(lang, modified))
    .replace(/\s*<a class="brand-rating-teaser article-rating-teaser"[^>]*>[\s\S]*?<\/a>/g,'')
    .replace(/<div class="article-meta-row">\s*(<div class="blog-article-meta">[\s\S]*?<\/div>)\s*<\/div>/g, '$1')
    .replace(/<div class="blog-article-meta">[\s\S]*?<\/div>/, meta => articleMetaRow(meta, lang))
    .replace(/\s*<a href="#article-feedback" data-article-feedback-nav>[\s\S]*?<\/a>/g,'')
    .replace(/(<nav class="account-menu"[^>]*data-editorial-contents>[\s\S]*?)(\s*<\/nav>)/, '$1\n              ' + articleFeedbackNav(lang) + '$2')
    .replace(/\s*<section class="brand-player-feedback article-feedback(?: container)?"[^>]*>[\s\S]*?<\/section>/g, '')
    .replace(/(<\/div>)(\s*<\/div>\s*<\/article>)/, '$1\n          ' + articleFeedbackSection(lang, guideSlug) + '$2');
}
