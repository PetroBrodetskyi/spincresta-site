import assert from 'node:assert/strict';
import test from 'node:test';
import {placeCountryReviewLinks} from './country-review-links.mjs';
const row = slug => `<a href="/brands/${slug}/">${slug}</a>`;
const rows = slugs => slugs.split(' ').map(row);
test('adding or repositioning one brand leaves the original links in editorial order', () => {
  const before = rows('a d b c');
  const eligible = rows('a b c d n');
  const selected = new Set(['/brands/n/']);
  for (const original of [before, [row('n'), ...before]]) {
    const updated = placeCountryReviewLinks(original, eligible, selected);
    assert.deepEqual(updated, [...before, row('n')]);
    assert.deepEqual(placeCountryReviewLinks(updated, eligible, selected), updated);
  }
});
test('a full rebuild removes stale links, inserts new ones and preserves all surviving neighbors', () => {
  const result = placeCountryReviewLinks(rows('a z d b'), rows('a b c d'));
  assert.deepEqual(result, rows('a c d b'));
  assert.deepEqual(placeCountryReviewLinks(result, rows('a b c d')), result);
  assert.deepEqual(placeCountryReviewLinks(rows('a d b'), rows('a b c d'), new Set(['/brands/c/'])),result);
});
