// Optional artwork export: node tools/render-home-preview.mjs (requires sharp).
// The site serves the checked-in PNG; normal builds need no image tooling.
import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { badges, previewPath } from './social-preview.mjs';

const sharp = createRequire(import.meta.url)('sharp');
const asset = name => fileURLToPath(new URL('../images/' + name, import.meta.url));
const crown = readFileSync(asset('spincresta-newsletter-crown.png')).toString('base64');
const wordmark = readFileSync(asset('spincresta-wordmark.svg'), 'utf8');

// Keep both marks inside the center 630px for square link thumbnails.
const artwork = badge => `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
  width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="sky" cx="50%" cy="42%" r="65%">
      <stop stop-color="#fff"/><stop offset="0.55" stop-color="#edf5ff"/>
      <stop offset="1" stop-color="#d5e7ff"/>
    </radialGradient>
    <radialGradient id="shadow">
      <stop stop-color="#12376b" stop-opacity=".24"/>
      <stop offset="1" stop-color="#12376b" stop-opacity="0"/>
    </radialGradient>
    <path id="spark" d="M0 -25Q3 -3 25 0Q3 3 0 25Q-3 3 -25 0Q-3 -3 0 -25Z"/>
  </defs>
  <rect width="1200" height="630" fill="url(#sky)"/>
  <g fill="none" stroke="#fff" stroke-opacity=".68" stroke-width="2">
    <circle cx="600" cy="315" r="418"/><circle cx="600" cy="315" r="513"/>
  </g>
  <g fill="#3676cf">
    <use xlink:href="#spark" transform="translate(${badge ? '258 145' : '330 172'})"/>
    <use xlink:href="#spark" transform="translate(893 373) scale(.8)"/>
  </g>
  <g fill="#88b5ee">
    <use xlink:href="#spark" transform="translate(844 137) scale(.58)"/>
    <use xlink:href="#spark" transform="translate(274 393) scale(.48)"/>
    <circle cx="238" cy="278" r="7"/><circle cx="944" cy="233" r="8"/>
  </g>
  <ellipse cx="600" cy="400" rx="300" ry="32" fill="url(#shadow)"/>
  ${badge}
  <image x="300" y="34" width="600" height="400" xlink:href="data:image/png;base64,${crown}"/>
  <g transform="translate(316.2 438) scale(2.2)">${wordmark}</g>
</svg>`;

async function badgeFor(src) {
  const flag = src.endsWith('.svg');
  const portrait = src.startsWith('/images/team/');
  let bytes = readFileSync(new URL('..' + src, import.meta.url));
  // The Luxembourg flag is UTF-16LE; the other SVGs are UTF-8.
  if (flag && bytes.readUInt16LE(0) === 0xfeff) bytes = Buffer.from(bytes.toString('utf16le'));
  // Use the painted bounds of Mexico's flag, not its padded square canvas.
  if (src === '/icons/mexico-flag-icon.svg') {
    bytes = Buffer.from(bytes.toString().replace('height="512"', 'height="356"')
      .replace('viewBox="0 0 512 512"', 'viewBox="0 75 512 356"'));
  }
  const icon = sharp(bytes, flag ? {density: 600} : {});
  const size = portrait ? 132 : 174;
  const png = await icon.resize(size * 2, portrait ? size * 2 : 256, {fit: portrait ? 'cover' : 'inside'})
    .png().toBuffer();
  const href = 'data:image/png;base64,' + png.toString('base64');
  if (portrait) return `<clipPath id="photo"><circle cx="406" cy="140" r="66"/></clipPath>
    <circle cx="406" cy="140" r="72" fill="white"/>
    <image x="340" y="74" width="132" height="132" clip-path="url(#photo)" xlink:href="${href}"/>`;
  if (!flag) return `<image x="316" y="51" width="180" height="165" xlink:href="${href}"/>`;
  return `<g transform="translate(400 132) rotate(-8)">
    <rect x="-94" y="-68" width="188" height="142" rx="18" fill="#3265af" opacity=".14"/>
    <rect x="-94" y="-71" width="188" height="142" rx="18" fill="#fff"/>
    <image x="-87" y="-64" width="174" height="128" xlink:href="${href}"/>
  </g>`;
}

mkdirSync(asset('social'), { recursive: true });
for (const [route, src] of [['', null], ...badges]) {
  const svg = artwork(src ? await badgeFor(src) : '');
  await sharp(Buffer.from(svg)).removeAlpha().png({ compressionLevel: 9 })
    .toFile(fileURLToPath(new URL('..' + previewPath(route), import.meta.url)));
}
