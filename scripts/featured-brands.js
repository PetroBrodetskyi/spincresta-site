const HOME_RECOMMENDATION_SLUGS = [
  'onlywin', 'fraga-ar', 'spinboss', 'stonevegas', 'lizaro',
  'zarbet', 'trino', 'gamblezen', '10bet', 'spinrise',
  'pinco', 'ybets', 'dazard', 'coolzino', '22bet',
  'casinado', 'magneticslots', 'goldenstar', 'moonwin', 'mrpunter',
];

const HOME_RECOMMENDATION_PINS = ['allstarslots', 'mafia', 'winairlines', 'winolot', 'westace'];

export const getBrandDetailSlug = brand =>
  String(brand?.urlDetail || '')
    .replace(/^\/?brands\//i, '')
    .replace(/\.html$/i, '')
    .replace(/^\/+|\/+$/g, '');

const isAvailable = brand => !brand.notRecommended && !brand.temporarilyUnavailable;

export const getCountryCardBrands = (brands, countryCode) => {
  const market = countryCode.toUpperCase();
  const priority = brand => Number.isFinite(brand.countryPagePriority)
    ? brand.countryPagePriority
    : Number.MAX_SAFE_INTEGER;
  return brands
    .filter(brand => isAvailable(brand) && brand.countries?.some(code => code.toUpperCase() === market))
    .sort((a, b) => priority(a) - priority(b));
};

const selectFeaturedBrands = (brands, slugs) => {
  const brandBySlug = new Map(brands.filter(brand =>
    brand.hasDetailPage && brand.urlDetail && isAvailable(brand)
  ).map(brand => [getBrandDetailSlug(brand), brand]));
  return slugs.map(slug => brandBySlug.get(slug)).filter(Boolean);
};

// The search suggestions keep their independent editorial order.
export const getFeaturedHomeBrands = brands => selectFeaturedBrands(brands, HOME_RECOMMENDATION_SLUGS);

export const getDefaultHomeRecommendations = brands =>
  selectFeaturedBrands(brands, [...new Set([...HOME_RECOMMENDATION_PINS, ...HOME_RECOMMENDATION_SLUGS])]);

// Reorder an already eligible market list; never insert a brand outside that market.
export const prioritizeHomeRecommendations = brands => [
  ...selectFeaturedBrands(brands, HOME_RECOMMENDATION_PINS),
  ...brands.filter(brand => !HOME_RECOMMENDATION_PINS.includes(getBrandDetailSlug(brand))),
];
