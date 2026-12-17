// Export the site wordmark and small notification symbols at 2x for email clients.
const sharp = require('sharp');
const { mkdirSync } = require('node:fs');
const { resolve } = require('node:path');
const images = resolve(__dirname, '../images');
const output = resolve(images, 'email');
const symbols = {
  reply: `<g transform="rotate(8 66 40)" fill="#164586"><path d="M47 13h39q10 0 10 10v19q0 10-10 10h-2v10L68 52H47q-10 0-10-10V23q0-10 10-10Z"/></g>
    <g transform="rotate(-6 49 48)"><path fill="white" d="M33 27h36q10 0 10 10v18q0 10-10 10H48L35 75V65h-2Q23 65 23 55V37q0-10 10-10Z"/>
    <g fill="#164586" stroke="none"><circle cx="39" cy="46" r="3.3"/><circle cx="51" cy="46" r="3.3"/><circle cx="63" cy="46" r="3.3"/></g></g>`,
  review: `<g transform="rotate(8 60 41)"><rect x="37" y="12" width="51" height="59" rx="8" fill="#164586"/></g>
    <g transform="rotate(-7 54 44)"><rect x="29" y="14" width="51" height="59" rx="8" fill="white"/>
    <path d="M42 52h24M42 61h14"/><path fill="#164586" stroke-width="2" d="m54 23 3.2 6.5 7.3 1-5.3 5.2 1.3 7.2-6.5-3.4-6.5 3.4 1.3-7.2-5.3-5.2 7.3-1Z"/></g>`,
  confirm: `<g transform="rotate(-6 60 44)"><rect x="26" y="23" width="67" height="46" rx="7" fill="#164586"/>
    <path d="m29 26 30 24 31-24M29 66l21-22m39 22L68 44" stroke="white" stroke-width="2.5"/>
    <circle cx="88" cy="24" r="14" fill="white"/><path d="m82 24 4 4 8-8"/></g>`,
};

async function render() {
  mkdirSync(output, { recursive: true });
  await sharp(resolve(images, 'spincresta-wordmark.svg'), { density: 144 })
    .resize(344, 80).png().toFile(resolve(output, 'spincresta.png'));
  for (const [name, shape] of Object.entries(symbols)) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="88" viewBox="0 0 120 88">
      <circle cx="60" cy="44" r="43" fill="#eaf2ff"/>
      <path d="M20 5q0 10 10 10-10 0-10 10 0-10-10-10Q20 15 20 5ZM102 53q0 8 8 8-8 0-8 8 0-8-8-8 8 0 8-8Z" fill="#3472cc"/>
      <circle cx="106" cy="39" r="2.5" fill="#96b9f1"/><circle cx="12" cy="50" r="3" fill="#96b9f1"/>
      <g fill="none" stroke="#164586" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${shape}</g>
    </svg>`;
    await sharp(Buffer.from(svg), { density: 144 }).png().toFile(resolve(output, name + '.png'));
  }
}
render().catch(error => { console.error(error); process.exitCode = 1; });
