import { buildMarketReview } from './build-market-review.mjs';
import { betflareCopy } from './betflare-review-copy.mjs';

buildMarketReview({
  slug: 'betflare',
  copy: betflareCopy,
  insertBefore: 'betfm-ke',
  editorial({ c, t, section, table, p, h3, minimum, currencyLocale, deposits, withdrawals }) {
    const [stage, match, spins, checks, support] = c.headers;
    const eur = amount => new Intl.NumberFormat(currencyLocale, {
      style: 'currency', currency: 'EUR', maximumFractionDigits: 0,
    }).format(amount);
    const facts = [[t('bonuses'), c.bonus], [minimum, eur(20)], [withdrawals, c.processing], [checks, 'KYC']];
    const answers = [c.welcome, c.spins, c.terms, c.rules, c.games, c.cashback, c.banking, c.limits, c.kyc, c.trust, c.safer];
    const details = [
      section('bonuses', p(c.welcome) + table([stage, match, spins], [
        ['1', '100% / ' + eur(500), '100 · Wanted Dead or a Wild'],
        ['2', '50% / ' + eur(1000), '100 · Le King'],
        ['3', '100% / ' + eur(500), '100 · Gates of Olympus 1000'],
      ]) + p(c.spins), true),
      section('bonus-terms', p(c.terms) + p(c.rules), true),
      section('games', p(c.games) + p(c.live), true),
      section('rewards', p(c.cashback) + p(c.rewards), true),
      section('cashier', h3(deposits) + p(c.banking) + h3(withdrawals) + p(c.limits) + h3(checks) + p(c.kyc), true),
      section('trust', p(c.trust) + h3(support) + p(c.safer), true),
    ];
    return { facts, answers, details };
  },
});
