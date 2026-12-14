// Only skip the literal brand name in a First review link or review card.
// "First" elsewhere, including mixed-language phrases, still needs review.
export function withoutFirstBrandLabel(html) {
  return html.replace(/(<a\b[^>]*\shref=["']\/(?:[a-z]{2}\/)?brands\/first\/["'][^>]*>\s*(?:<span\b[^>]*>\s*<img\b[^>]*>\s*<\/span>\s*<strong>)?)First(?=(?:<\/strong>)?\s*<\/a>)/g, '$1');
}
