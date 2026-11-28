import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { paymentMethodLabel, labelStaticPaymentIcons } from '../scripts/payment-method-labels.js';

test('all payment icons have readable names in all ten languages', () => {
  const files = readdirSync('icons/payments').filter(file => file.endsWith('.svg'));
  for (const locale of ['en', 'de', 'es', 'it', 'pl', 'uk', 'pt', 'fr', 'hi', 'fi']) {
    for (const file of files) assert.ok(paymentMethodLabel(file.slice(0, -4), locale), `${locale} ${file}`);
    assert.equal(paymentMethodLabel('visa', locale), 'Visa');
    assert.equal(paymentMethodLabel('applepay', locale), 'Apple Pay');
    assert.equal(paymentMethodLabel('bitcoinlightning', locale), 'Bitcoin Lightning');
  }
  assert.equal(paymentMethodLabel('banktransfer', 'uk-UA'), 'Банківський переказ');
  assert.equal(paymentMethodLabel('couriercheck', 'fi-FI'), 'Kuriirisekki');
  assert.equal(paymentMethodLabel('banktransfer', 'fr'), 'Virement bancaire');
  assert.equal(paymentMethodLabel('couriercheck', 'en-US'), 'Courier check');
});

test('legacy badges get native titles, and decorative directory logos keep empty alt', () => {
  const icon = (src, alt) => new Map(Object.entries({ src, alt }));
  const badges = [icon('/icons/payments/visa.svg', 'visa'), icon('icons/payments/banktransfer.svg?v=1', ''), icon('/icons/payments/unrecognized.svg', 'unknown')];
  labelStaticPaymentIcons({
    querySelectorAll: () => badges.map(attrs => ({
      getAttribute: key => attrs.get(key),
      setAttribute: (key, value) => attrs.set(key, value),
    })),
  }, 'uk');
  assert.equal(badges[0].get('title'), 'Visa');
  assert.equal(badges[0].get('alt'), 'Visa');
  assert.equal(badges[1].get('title'), 'Банківський переказ');
  assert.equal(badges[1].get('alt'), '');
  assert.equal(badges[2].has('title'), false);
});

test('dynamically rendered review and catalog badges include the native tooltip', () => {
  const main = readFileSync('scripts/main.js', 'utf8');
  assert.match(main, /labelStaticPaymentIcons\(document, SITE_LOCALE\)/);
  assert.match(main, /<img data-src="\$\{paymentPath\(method\)\}" alt="\$\{name\}" title="\$\{name\}"/);
  assert.match(main, /<img src="\$\{paymentPath\(method\)\}" alt="\$\{name\}" title="\$\{name\}"/);
});
