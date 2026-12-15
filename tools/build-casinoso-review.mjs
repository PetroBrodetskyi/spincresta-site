import { buildMarketReview } from './build-market-review.mjs';
import { casinosoCopy } from './casinoso-review-copy.mjs';

buildMarketReview({
  slug: 'casinoso',
  copy: casinosoCopy,
  insertBefore: 'casinova',
  editorial({ c, t, loc, section, table, p, h3, minimum, currencyLocale, method, deposits, withdrawals, topic, detail }) {
    const fmt = new Intl.NumberFormat(currencyLocale, { currency: 'EUR', style: 'currency', maximumFractionDigits: 0 });
    const eur = value => fmt.format(value);
    const [minOut, approval, monthly, fee, crypto, cashier, docs] = c.headers;
    const duration = loc('3–24 hours', '3–24 Stunden', '3–24 horas', '3–24 ore', '3–24 godz.', '3–24 год', '3–24 horas', '3 à 24 h', '3–24 घंटे', '3–24 tuntia');
    const ars = value => 'ARS ' + new Intl.NumberFormat(currencyLocale).format(value);
    const facts = [[t('bonuses'), c.bonus], [minimum + ' (CBU/CVU)', ars(5000)], [minOut, eur(10)], [approval, duration]];
    const answers = [c.welcome, c.banking, c.crypto, c.limits, c.verification, c.sports, c.trust, c.safer];
    const details = [
      section('bonuses', p(c.welcome), true),
      section('bonus-terms', p(c.terms), true),
      section('games', p(c.games), true),
      section('sports', p(c.sports) + p(c.sportRules), true),
      section('rewards', p(c.rewards), true),
      section('cashier', h3(deposits) + p(c.banking) + table([method, minimum], [
        ['STBL / Cobranto (CBU/CVU)', ars(5000)], [crypto + ' (Hero Payments)', ars(7500)], ['Mercado Pago / QR', cashier],
      ]) + p(c.crypto) + h3(withdrawals) + table([topic, detail], [
        [minOut, eur(10)], [approval, duration], [monthly, eur(10000) + ' / ' + eur(5000)], [fee, c.fee],
      ]) + p(c.limits) + h3(docs) + p(c.verification), true),
      section('trust', p(c.trust) + p(c.safer), true),
    ];
    return { facts, answers, details };
  },
});
