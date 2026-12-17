import { buildMarketReview } from './build-market-review.mjs';
import { peachesCopy } from './casinopeaches-review-copy.mjs';
import { franceCopy } from './casinopeaches-fr-review-copy.mjs';

for (const [slug, copy] of [['casinopeaches', peachesCopy], ['casinopeaches-fr', franceCopy]]) buildMarketReview({
  slug, copy,
  published: '2026-03-09',
  editorial({ c, section, table, p, h3, currencyLocale, deposits, withdrawals }) {
    const [stage, rate, cap, welcome, minimum, limit, rollover] = c.headers;
    const eur = amount => new Intl.NumberFormat(currencyLocale, {
      style: 'currency', currency: 'EUR', maximumFractionDigits: 0,
    }).format(amount);
    const facts = [[welcome, c.bonus], [minimum, eur(20)], [limit, eur(5000)], [rollover, '40×']];
    const answers = [c.welcome, c.terms, c.access, c.games, c.sports, c.rewards, c.banking, c.limits, c.kyc, c.safer];
    const details = [
      section('bonuses', p(c.welcome) + table([stage, rate, cap], [
        ['1', '100%', eur(250)], ['2', '50%', eur(250)], ['3', '100%', eur(500)],
      ]), true),
      section('bonus-terms', p(c.terms), true),
      section('games', p(c.games), true),
      section('sports', p(c.sports), true),
      section('rewards', p(c.rewards), true),
      section('cashier', h3(deposits) + p(c.banking) + h3(withdrawals) + p(c.limits) + h3('KYC') + p(c.kyc), true),
      section('trust', p(c.access) + p(c.safer), true),
    ];
    return { facts, answers, details };
  },
});
