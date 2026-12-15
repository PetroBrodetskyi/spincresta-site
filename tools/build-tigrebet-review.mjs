import { buildMarketReview } from './build-market-review.mjs';
import { tigrebetCopy } from './tigrebet-review-copy.mjs';

buildMarketReview({
  slug: 'tigrebet',
  copy: tigrebetCopy,
  insertBefore: 'trino',
  editorial({ c, t, section, table, p, h3, currencyLocale, deposits, withdrawals }) {
    const [stage, match, cap, spins, checks, help] = c.headers;
    const brl = value => new Intl.NumberFormat(currencyLocale, {
      currency: 'BRL', currencyDisplay: 'code', style: 'currency', maximumFractionDigits: 0,
    }).format(value);
    const facts = [[t('bonuses'), c.bonus], [deposits, 'Pix (BRL)'], [withdrawals, 'Pix (CPF)'], [help, '24/7']];
    const answers = [c.welcome, c.terms, c.banking, c.pending, c.limits, c.verification, c.games, c.sports, c.trust, c.safer];
    const details = [
      section('bonuses', p(c.welcome) + table([stage, `${match} / ${cap}`, spins],
        [[50,150,1000,50], [70,125,1500,60], [85,100,2000,70]].map(([amount, rate, limit, count], i) =>
          [`#${i + 1} ≥ ${brl(amount)}`, `${rate}% / ${brl(limit)}`, String(count)])) + p(c.windows), true),
      section('bonus-terms', p(c.terms), true),
      section('games', p(c.games), true),
      section('sports', p(c.sports) + p(c.sportRules), true),
      section('rewards', p(c.rewards), true),
      section('cashier', h3(deposits) + p(c.banking) + p(c.pending) + p(c.crypto) +
        h3(withdrawals) + p(c.limits) + h3(checks) + p(c.verification), true),
      section('trust', p(c.trust) + h3(help) + p(c.safer), true),
    ];
    return { facts, answers, details };
  },
});
