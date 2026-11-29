import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const files = ['styles.css', ...readdirSync(new URL('../styles/', import.meta.url))
  .filter(entry => entry.endsWith('.css')).map(entry => 'styles/' + entry)];
const content = files.map(file => [file, read(file).replace(/\/\*[\s\S]*?\*\//g, '')]);
const tokens = new Map();
for (const [, css] of content) {
  for (const [, name, value] of css.matchAll(/(--[\w-]+):\s*([^;{}]+);/g)) {
    const values = tokens.get(name) ?? new Set();
    values.add(value);
    tokens.set(name, values);
  }
}

function greenRgb(r, g, b) {
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  return max - min >= 8 && g > r && g >= b && (b <= r || (b - r) / (max - min) <= 0.9);
}

function greenStroke(value, visited = new Set()) {
  if (/\b(?:green|lime|seagreen|darkgreen|forestgreen|mediumseagreen|lightgreen|palegreen)\b/i.test(value)) return true;
  for (const [, hex] of value.matchAll(/#([\da-f]{8}|[\da-f]{6}|[\da-f]{4}|[\da-f]{3})\b/gi)) {
    const expanded = hex.length <= 4 ? Array.from(hex, char => char + char).join('') : hex;
    if (greenRgb(...[0, 2, 4].map(index => parseInt(expanded.slice(index, index + 2), 16)))) return true;
  }
  for (const [, r, g, b] of value.matchAll(/rgba?\(\s*(\d+)\s*[, ]\s*(\d+)\s*[, ]\s*(\d+)/gi)) {
    if (greenRgb(+r, +g, +b)) return true;
  }
  for (const [, hue, saturation] of value.matchAll(/hsla?\(\s*(\d+(?:\.\d+)?)(?:deg)?[ ,]+(\d+(?:\.\d+)?)%/gi)) {
    if (+hue >= 75 && +hue <= 174 && +saturation >= 5) return true;
  }
  for (const [, name] of value.matchAll(/var\(\s*(--[\w-]+)/g)) {
    if (visited.has(name)) continue;
    const next = new Set([...visited, name]);
    if ([...(tokens.get(name) ?? [])].some(candidate => greenStroke(candidate, next))) return true;
  }
  return false;
}

test('review cards keep a neutral hover border and visible keyboard focus', () => {
  const css = read('styles/pages.css');
  assert.match(css, /\.home-new-review-card:hover\s*\{[^}]*border-color:\s*var\(--surface-border\)/);
  assert.match(css, /\.home-new-review-card:focus-visible\s*\{[^}]*outline:\s*2px solid var\(--control-focus\)/);
});

test('shared styles have no green borders, outlines, or shadow rings', () => {
  const offenders = [];
  for (const [name, css] of content) {
    for (const { 1: property, 2: value, index } of css.matchAll(/(?:^|[;{\n])\s*(border(?:-[\w-]+)?|outline(?:-[\w-]+)?|box-shadow):\s*([^;{}]+)/gm)) {
      if (greenStroke(value)) offenders.push(`${name}:${css.slice(0, index).split('\n').length} ${property}: ${value}`);
    }
  }
  assert.deepEqual(offenders, []);
});
