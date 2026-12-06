# Static-site localization

## English editorial standard

Use American English for new and revised English-language copy across the site: `program`, `license`, `color`, `center`, `favorite`, `organize`, and `anonymized`. Review existing copy when editing a page so its spelling remains consistent. Preserve official brand names, product titles, direct quotations, URLs, and text in other languages.

This is an editorial spelling preference, not a change in the site's target markets. Do not change `en` language links, canonical URLs, country eligibility, or English-language navigation flags solely to adopt American spelling.

## Localization workflow

The production site currently has matching English, German, Spanish, Italian, Polish, Ukrainian, Portuguese, French, and Hindi page trees. Use `localize-static-site.mjs` when a new English page needs a localized counterpart or when a locale must be regenerated.

```bash
node tools/localize-static-site.mjs --locale es --language Spanish
node tools/localize-static-site.mjs --locale es --language Spanish --translate
node tools/localize-static-site.mjs --locale es --language Spanish --apply
node tools/localize-static-site.mjs --locale hi --language Hindi --translate
node tools/localize-static-site.mjs --locale hi --language Hindi --apply
```

The first command is a read-only plan. `--translate` creates a temporary Google Translate cache under `/private/tmp`; `--apply` creates only missing locale pages. Use `--force` only when existing localized pages should be overwritten, because it also replaces manual editorial improvements.

After generating or replacing localized pages, run the repeatable copy, SEO, and language-linking steps. Use the locale-specific polisher for every locale that changed:

```bash
node tools/polish-english-content.mjs
node tools/polish-german-content.mjs
node tools/polish-spanish-content.mjs
node tools/polish-italian-content.mjs
node tools/polish-polish-content.mjs
node tools/polish-ukrainian-content.mjs
node tools/polish-ukrainian-headings.mjs
node tools/polish-portuguese-content.mjs
node tools/polish-multilingual-content.mjs
node tools/polish-clear-copy.mjs --apply
node tools/polish-clear-copy.mjs --check
node tools/optimize-geo-variant-seo.mjs
node tools/optimize-spanish-seo.mjs
node tools/optimize-portuguese-seo.mjs
node tools/sync-hreflang.mjs
node tools/build-crawlable-navigation.mjs
node tools/generate-sitemap.mjs
node tools/sync-casino-directory-layout.mjs --apply
node tools/sync-search-discovery.mjs --apply
node tools/polish-clear-copy.mjs --apply
node tools/polish-clear-copy.mjs --check
node tools/sync-search-discovery.mjs --check
node tools/audit-crawlable-navigation.mjs
for audit in tools/audit-*-copy.mjs; do node "$audit"; done
for locale in de es it pl uk pt fr hi; do node tools/audit-localization-parity.mjs "$locale"; done
node tools/audit-content-seo.mjs
node tools/apply-search-priorities.mjs --check
node tools/verify-site-seo.mjs
```

The locale-specific polishers apply reviewed casino terminology, keep product and promo-code names intact, and remove known literal translation artifacts. The localization audits verify copy quality, page structure, FAQ/question parity, assets, IDs, classes, and inline-script syntax across every English/localized pair.

`polish-multilingual-content.mjs` must run after a locale-specific polisher. It restores protected contact addresses from English, preserves official product labels such as SpinBoss VIP tiers, and removes recurring literal wording shared across localized page trees. Validate it with `audit-multilingual-copy.mjs`.

Then review new legal, affiliate, bonus, payment, and responsible-gambling copy editorially. Confirm desktop and mobile layouts, internal links, language persistence, and page-specific dynamic sections before deployment.

After regenerating a homepage, run `node tools/polish-homepage-labels.mjs --apply`, followed by `--check`. This restores reviewed headings and removes the old statistics panel, recommendation introduction, and standalone screenshot gallery. Keep the country links, recommendation and review section IDs, and H1.

After regenerating country guides, run `node tools/simplify-country-catalogs.mjs --apply`, followed by `--check`. Keep the compact country heading, brand grid, localized guide and FAQ, and the existing canonical URLs. Do not restore the old hero image or generic market introduction.

After changing a review’s publication status or collection flags, regenerate the sitemap and run the search-discovery sync and check above. It builds the localized new, top-rated and exclusive review links from the registry and indexable URLs. Country rule references belong in the guide, reachable at `#gambling-guide`, not above the catalog.

After regenerating other editorial or catalog pages, run `node tools/simplify-page-intros.mjs --apply`, followed by `--check`. Use compact text introductions and preserve H1s, navigation, and SEO metadata. Keep the illustrated banners on brand reviews.

The header’s Countries link leads to the localized homepage cloud. Run `node tools/build-crawlable-navigation.mjs --country-header-only` to remove the old dropdown from any regenerated headers without rebuilding the directories.

After regenerating a brand review or the casino directory, run `node tools/sync-brand-availability.mjs --apply`, then `--check`. This uses unavailable states from `scripts/brands.js` and the existing Retrobet button translations to keep static casino CTAs disabled before JavaScript loads. Optional brand slugs limit the pass, for example `--apply casinobossy browinner`. Preserve internal review links and indexability.

For brand reviews without explicit topic markup, run `node tools/sync-brand-review-details.mjs --apply`, then `--check`. It uses the English section order as the source for localized Review Details tabs and preserves the authored tables and anchors. Keep sportsbook coverage separate from casino games; keep the provider strip and FAQ outside the tabs.

## Plain-language editorial standard

After creating or regenerating public HTML pages, run `node tools/sync-default-theme.mjs`, then `node tools/sync-default-theme.mjs --check`. SpinCresta has one light page palette with a white header and black footer. Do not restore theme storage, selectors, or controls.

After page generation, run `node tools/polish-site-presentation.mjs --apply`, then `--check`. Do not restore decorative kicker/eyebrow labels, vertical accent bars or backdrop-blurred UI panels. Use the shared opaque surface tokens instead. Keep image-derived blur around brand hero screenshots and game artwork; it is separate from UI glass. Keep real headings, form labels, focus indicators and structural table/card borders.

Write verified features directly, in the present tense. Keep bonus amounts, wagering, expiry, payment limits, eligibility and unverified claims explicit. Remove literary comparisons, speculation about operator intentions, and unsupported claims of seamless performance or guaranteed safety. Describe a game filter or reward condition rather than saying it makes the casino “more than a bonus page.”

Run the clear-copy pass after any page generator or translation polisher. It uses reviewed native wording, does not call a translation service, updates matching literal source copy and structured answers, and checks that URLs, IDs, classes and assets stay unchanged. Run the audits afterward and review the diff; never replace unknown facts with confident marketing claims.
