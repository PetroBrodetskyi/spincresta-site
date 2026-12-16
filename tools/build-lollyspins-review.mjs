import { buildMarketReview } from './build-market-review.mjs';
import { lollyspinsCopy } from './lollyspins-review-copy.mjs';

buildMarketReview({
  slug: 'lollyspins',
  copy: lollyspinsCopy,
  insertBefore: 'longfu88',
  editorial({ c, t, section, table, p, h3, currencyLocale, deposits, withdrawals }) {
    const [stage, rate, cap, spins, , minimum, sports, casino] = c.headers;
    const eur = amount => new Intl.NumberFormat(currencyLocale, {
      style: 'currency', currency: 'EUR', maximumFractionDigits: 0,
    }).format(amount);
    const facts = [[casino, c.bonus], [minimum, eur(20)], [withdrawals, c.processing], [t('games'), new Intl.NumberFormat(currencyLocale).format(10000) + '+']];
    const answers = [c.welcome, c.terms, c.rules, c.games, c.live, c.sports, c.sportRules, c.cashback, c.banking, c.limits, c.kyc, c.trust, c.safer];
    const details = [
      section('bonuses', p(c.welcome) + table([stage, rate + ' / ' + cap, spins], [
        ['1', '100% / ' + eur(500), '100 · Wanted Dead or a Wild'],
        ['2', '80% / ' + eur(200), '50 · Break the Piggy Bank'],
        ['3', '70% / ' + eur(500), '100 · Duel at Dawn'],
        ['4', '50% / ' + eur(500), '0'],
        ['5', '100% / ' + eur(500), '100 · Lollyspins Rush Bonanza'],
      ]) + p(c.spins), true),
      section('bonus-terms', p(c.terms) + p(c.rules), true),
      section('games', p(c.games) + p(c.live), true),
      section('sports', p(c.sports) + table([stage, rate + ' / ' + cap, sports], [
        ['1', '100% / ' + eur(500), 'Free Bet'],
        ['2', '100% / ' + eur(300), 'Free Money Bet'],
        ['3', '100% / ' + eur(200), 'No Risk Bet'],
      ]) + p(c.sportRules) + p(c.freeBet), true),
      section('rewards', p(c.cashback) + p(c.rewards), true),
      section('cashier', h3(deposits) + p(c.banking) + h3(withdrawals) + p(c.limits) + h3('KYC') + p(c.kyc), true),
      section('trust', p(c.trust) + p(c.safer), true),
    ];
    return { facts, answers, details };
  },
});
