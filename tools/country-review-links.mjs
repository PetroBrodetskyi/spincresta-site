// Existing rows have editorial order. Ranking is a placement hint for new or
// explicitly selected rows, never a reason to sort their neighbors.
const href = row => row.match(/^<a href="([^"]+)"/)[1];
export function placeCountryReviewLinks(existing, eligible, selected = null) {
  const rank = new Map(eligible.map((row, i) => [href(row), i]));
  const untouched = existing.filter(row => selected ? !selected.has(href(row)) : rank.has(href(row)))
    .map(row => selected ? row : eligible[rank.get(href(row))]);
  const present = new Set(untouched.map(href));
  for (const row of eligible) {
    const url = href(row);
    if (present.has(url) || (selected && !selected.has(url))) continue;
    const index = untouched.findIndex(other => rank.get(href(other)) > rank.get(url));
    untouched.splice(index < 0 ? untouched.length : index, 0, row);
    present.add(url);
  }
  return untouched;
}
