import { buildMarketReview } from './build-market-review.mjs';
import { casabetCopy } from './casabet-review-copy.mjs';

buildMarketReview({
  slug: 'casabet',
  copy: casabetCopy,
  insertBefore: 'casinado',
  editorial({ c, t, section, table, p, h3, currencyLocale, deposits, withdrawals }) {
    const [stage, rate, cap, spins, , minimum, sports, casino] = c.headers;
    const eur = amount => new Intl.NumberFormat(currencyLocale, {
      style: 'currency', currency: 'EUR', maximumFractionDigits: 0,
    }).format(amount);
    const facts = [[casino, c.bonus], [minimum, eur(20)], [withdrawals, c.processing], [t('games'), new Intl.NumberFormat(currencyLocale).format(12000) + '+']];
    const answers = [c.welcome, c.terms, c.rules, c.games, c.live, c.sports, c.sportRules, c.cashback, c.banking, c.limits, c.kyc, c.trust, c.safer];
    const details = [
      section('bonuses', p(c.welcome) + table([stage, rate + ' / ' + cap, spins], [
        ['1', '100% / ' + eur(500), '100 · Le Pharaoh'],
        ['2', '80% / ' + eur(200), '50 · Barrel Bonanza'],
        ['3', '70% / ' + eur(500), '100 · Sugar Rush 1000'],
        ['4', '50% / ' + eur(500), '0'],
        ['5', '100% / ' + eur(500), '100 · Sweet Bonanza 1000'],
      ]) + p(c.spins), true),
      section('bonus-terms', p(c.terms) + p(c.rules), true),
      section('games', p(c.games) + p(c.live), true),
      section('sports', p(c.sports) + table([stage, rate + ' / ' + cap, sports], [
        ['1', '100% / ' + eur(400), 'Free Bet'],
        ['2', '75% / ' + eur(300), 'No Risk Bet'],
        ['3', '125% / ' + eur(300), 'Free Money Bet'],
      ]) + p(c.sportRules) + p(c.freeBet), true),
      section('rewards', p(c.cashback) + p(c.rewards), true),
      section('cashier', h3(deposits) + p(c.banking) + h3(withdrawals) + p(c.limits) + h3('KYC') + p(c.kyc), true),
      section('trust', p(c.trust) + p(c.safer), true),
    ];
    return { facts, answers, details };
  },
});
