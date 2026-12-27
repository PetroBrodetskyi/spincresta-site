// Use the names customers see in their wallet or cashier, not the asset IDs.
const paymentNames = Object.freeze({
  revolut: 'Revolut',
  americanexpress: 'American Express', applepay: 'Apple Pay', astropay: 'AstroPay',
  bci: 'BCI', binance: 'Binance', bitcoin: 'Bitcoin', bitcoincash: 'Bitcoin Cash',
  bitcoinlightning: 'Bitcoin Lightning', cardano: 'Cardano', cashapp: 'Cash App',
  dash: 'Dash', discover: 'Discover', dogecoin: 'Dogecoin', ecopayz: 'ecoPayz', ethereum: 'Ethereum',
  flexepin: 'Flexepin', googlepay: 'Google Pay', interac: 'Interac', jeton: 'Jeton',
  litecoin: 'Litecoin', maestro: 'Maestro', mastercard: 'Mastercard', mercadopago: 'Mercado Pago',
  mifinity: 'MiFinity', monero: 'Monero', naranjax: 'Naranja X', neosurf: 'Neosurf', neteller: 'Neteller',
  paynow: 'PayNow', surepay: 'SurePay', duitnow: 'DuitNow', touchngo: "Touch 'n Go",
  payop: 'Payop', paypal: 'PayPal', paysafecard: 'PaysafeCard', pix: 'Pix', skrill: 'Skrill', solana: 'Solana',
  sticpay: 'STICPAY', tether: 'Tether (USDT)', tron: 'TRON', trustly: 'Trustly', usdc: 'USDC',
  visa: 'Visa', webmoney: 'WebMoney', wirecard: 'Wirecard', xrp: 'XRP', zimpler: 'Zimpler',
});

// Payment types, not individual brands.
const typeKeys = ['banktransfer', 'couriercheck', 'qr', 'crypto'];
const paymentTypes = Object.freeze({
  en: ['Bank transfer', 'Courier check', 'QR payment', 'Cryptocurrency'],
  de: ['Banküberweisung', 'Kurierscheck', 'QR-Code-Zahlung', 'Kryptowährung'],
  es: ['Transferencia bancaria', 'Cheque por mensajería', 'Pago con código QR', 'Criptomonedas'],
  it: ['Bonifico bancario', 'Assegno tramite corriere', 'Pagamento con codice QR', 'Criptovalute'],
  pl: ['Przelew bankowy', 'Czek kurierski', 'Płatność kodem QR', 'Kryptowaluty'],
  uk: ['Банківський переказ', 'Чек із доставкою кур’єром', 'Оплата за QR-кодом', 'Криптовалюта'],
  pt: ['Transferência bancária', 'Cheque por correio expresso', 'Pagamento por código QR', 'Criptomoedas'],
  fr: ['Virement bancaire', 'Chèque par coursier', 'Paiement par code QR', 'Cryptomonnaies'],
  hi: ['बैंक ट्रांसफ़र', 'कूरियर चेक', 'QR कोड से भुगतान', 'क्रिप्टोकरेंसी'],
  fi: ['Pankkisiirto', 'Kuriirisekki', 'QR-maksu', 'Kryptovaluutat'],
});

export function paymentMethodLabel(method, locale = 'en') {
  const key = String(method).trim().toLowerCase();
  const typeIndex = typeKeys.indexOf(key);
  if (typeIndex !== -1) {
    const language = locale.toLowerCase().split('-')[0];
    const names = Object.hasOwn(paymentTypes, language) ? paymentTypes[language] : paymentTypes.en;
    return names[typeIndex];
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
