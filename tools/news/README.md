# SpinCresta articles (/articles/)

Copy `first-player-review.json` into a new JSON file in this directory. The filename becomes the stable URL slug. Keep drafts outside this directory: every JSON file here is included.

- Use the actual publication date (YYYY-MM-DD), one category from `spincresta` (project updates), `news` (industry news), `igaming` (industry analysis and products), `events` (conferences and events), or `guides` (practical guides), and an existing image under `/images/`. The category determines the archive filter, card label, and article schema. The localized labels are defined in `tools/news-copy.mjs`.
- Set `updatedAt` (YYYY-MM-DD) when substantively revising an article. The localized update date and Article.dateModified use it; formatting, ratings, comments and deployment do not change it.
- Before publishing a new article, register its shared multilingual feedback slug using `node tools/sync-feedback-articles.mjs --env-file <private-backend-env>`; once the API migration is live, use `--apply` to insert missing articles. Article comments and replies are moderated separately from casino reviews. Article activity never sends email.
- Set `"artStyle": "illustration"` for transparent blue-and-white artwork so cards center the illustration instead of cropping it. The guide cover is generated from `images/articles/casino-checklist.svg` (PNG export at 480 × 352).
- The latest-review section is shared with the localized homepage; `tools/sync-search-discovery.mjs` updates it on article pages whenever the homepage review list changes.
- Write each locale's headline, short summary and sections. Each section is an array containing a heading followed by one or more paragraphs. No HTML.
- Optionally provide a shorter `lead` displayed below the headline. When present, the longer `summary` becomes the article's introductory paragraph and remains the SEO description.
- For an internal link, use `[GETX]` in prose and map it in `links` to a site path without a leading slash or locale. The generator inserts the locale and keeps cards and metadata plain. Omit unused links.
- Use `[localized label|key]` for named links, with an existing internal destination in `links` or a verified HTTPS reference in `sources`. External references open in a separate tab. Use `**strong text**`, `### Subheading`, and consecutive `- ` or numbered lines for semantic lists. An optional `introduction` array keeps the article opening separate from the concise SEO summary.
- Run `node tools/build-news.mjs`, then the site's shell, presentation and clear-copy checks. Update the sitemap using `node tools/generate-sitemap.mjs` and review the diff for unrelated lastmod changes.
- Verify with `node tools/build-news.mjs --check`, `node --test tools/test-news.mjs` and `node tools/verify-site-seo.mjs`. The generator does not delete old pages or redirect renamed URLs. Check the home teasers, archive, article and search before release.
