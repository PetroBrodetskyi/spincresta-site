// The homepage owns the localized heading and the crawlable review cards.
// Reuse the same markup on articles instead of maintaining another review list.
const sectionPattern = /<section class="home-showcase-section home-new-reviews"[^>]*>[\s\S]*?<\/section>/;

export function latestReviewSection(home) {
  const section = home.match(sectionPattern)?.[0];
  if (!section) throw Error('Missing shared latest reviews section');
  return section;
}

export function syncArticleReviewSection(html, home) {
  if (!sectionPattern.test(html)) throw Error('Missing article latest reviews section');
  return html.replace(sectionPattern, () => latestReviewSection(home));
}
