// Preserve link order for desktop while giving mobile five independently packed rows.
export function renderCountryCloudRows(links) {
  const entries = links.trim().split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  const rows = Math.min(5, entries.length);
  return Array.from({ length: rows }, (_, i) => {
    const row = entries.slice(Math.ceil(i * entries.length / rows), Math.ceil((i + 1) * entries.length / rows));
    return '            <div class="country-cloud-row">\n' + row.join('\n') + '\n            </div>';
  }).join('\n');
}
