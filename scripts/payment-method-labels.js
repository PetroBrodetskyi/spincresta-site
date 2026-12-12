// Use the names customers see in their wallet or cashier, not the asset IDs.
const paymentNames = Object.freeze({
  americanexpress: 'American Express', applepay: 'Apple Pay', astropay: 'AstroPay',
  bci: 'BCI', binance: 'Binance', bitcoin: 'Bitcoin', bitcoincash: 'Bitcoin Cash',
  bitcoinlightning: 'Bitcoin Lightning', cardano: 'Cardano', cashapp: 'Cash App',
  dash: 'Dash', discover: 'Discover', dogecoin: 'Dogecoin', ecopayz: 'ecoPayz', ethereum: 'Ethereum',
  flexepin: 'Flexepin', googlepay: 'Google Pay', interac: 'Interac', jeton: 'Jeton',
  litecoin: 'Litecoin', maestro: 'Maestro', mastercard: 'Mastercard', mercadopago: 'Mercado Pago',
  mifinity: 'MiFinity', monero: 'Monero', naranjax: 'Naranja X', neosurf: 'Neosurf', neteller: 'Neteller',
  payop: 'Payop', paypal: 'PayPal', paysafecard: 'PaysafeCard', skrill: 'Skrill', solana: 'Solana',
  sticpay: 'STICPAY', tether: 'Tether (USDT)', tron: 'TRON', trustly: 'Trustly', usdc: 'USDC',
  visa: 'Visa', webmoney: 'WebMoney', wirecard: 'Wirecard', xrp: 'XRP', zimpler: 'Zimpler',
});

// Bank transfers and courier checks are payment types, not brands.
const paymentTypes = Object.freeze({
  en: ['Bank transfer', 'Courier check'],
  de: ['Banküberweisung', 'Kurierscheck'],
  es: ['Transferencia bancaria', 'Cheque por mensajería'],
  it: ['Bonifico bancario', 'Assegno tramite corriere'],
  pl: ['Przelew bankowy', 'Czek kurierski'],
  uk: ['Банківський переказ', 'Чек із доставкою кур’єром'],
  pt: ['Transferência bancária', 'Cheque por correio expresso'],
  fr: ['Virement bancaire', 'Chèque par coursier'],
  hi: ['बैंक ट्रांसफ़र', 'कूरियर चेक'],
  fi: ['Pankkisiirto', 'Kuriirisekki'],
});

export function paymentMethodLabel(method, locale = 'en') {
  const key = String(method).trim().toLowerCase();
  if (key === 'banktransfer' || key === 'couriercheck') {
    const language = locale.toLowerCase().split('-')[0];
    const names = Object.hasOwn(paymentTypes, language) ? paymentTypes[language] : paymentTypes.en;
    return names[key === 'banktransfer' ? 0 : 1];
  }
  return Object.hasOwn(paymentNames, key) ? paymentNames[key] : '';
}

export function labelStaticPaymentIcons(root, locale) {
  for (const image of root.querySelectorAll('img[src*="icons/payments/"]')) {
    const key = image.getAttribute('src')?.match(/(?:^|\/)icons\/payments\/([a-z0-9-]+)\.svg(?:[?#].*)?$/i)?.[1];
    const name = key && paymentMethodLabel(key, locale);
    if (!name) continue;
    image.setAttribute('title', name);
    // The directory already prints the provider name beside decorative logos.
    if (image.getAttribute('alt') !== '') image.setAttribute('alt', name);
  }
}
