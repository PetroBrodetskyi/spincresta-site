import { buildMarketReview } from './build-market-review.mjs';
import { getxCopy } from './getx-review-copy.mjs';

const stages = [
  [150, 15000, 100, 'Sweet Bonanza', 40],
  [100, 15000, 70, 'Hit Slot 2025', 40],
  [50, 20000, 40, 'Mummyland Treasures', 40],
  [25, 25000, 25, 'Wild Bounty Showdown', 30],
  [25, 25000, 15, 'Le Bandit', 30],
];

buildMarketReview({
  slug: 'getx', copy: getxCopy, published: '2026-06-20',
  editorial({ c, t, loc, section, table, p, h3, currencyLocale, deposits, withdrawals }) {
    const rub = amount => new Intl.NumberFormat(currencyLocale).format(amount) + ' ₽';
    const bonus = loc('Welcome bonus','Willkommensbonus','Bono de bienvenida','Bonus di benvenuto','Bonus powitalny','Вітальний бонус','Bónus de boas-vindas','Bonus de bienvenue','वेलकम बोनस','Tervetuliaisbonus');
    const spins = loc('Free spins','Freispiele','Giros gratis','Giri gratis','Darmowe obroty','Фріспіни','Jogadas grátis','Tours gratuits','फ़्री स्पिन','Ilmaiskierrokset');
    const game = loc('Game','Spiel','Juego','Gioco','Gra','Гра','Jogo','Jeu','गेम','Peli');
    const facts = [[bonus, c.bonus], [c.minimum, rub(2000)], [withdrawals, c.processing], [t('bonus-terms'), '40× / 30×']];
    const answers = [c.intro, c.terms, c.games, c.sports, c.rewards, c.banking, c.limits, c.kyc, c.safer, c.welcome];
    const details = [
      section('bonuses', p(c.welcome) + table(['#', bonus, t('bonus-terms')],
        stages.map(([rate, cap, , , wager], i) => [String(i + 1), rate + '% / ' + rub(cap), wager + '×'])), true),
      section('bonus-terms', p(c.terms) + table(['#', spins, game],
        stages.map(([, , count, title], i) => [String(i + 1), String(count), title])), true),
      section('games', p(c.games), true),
      section('sports', p(c.sports), true),
      section('rewards', p(c.rewards), true),
      section('cashier', h3(deposits) + p(c.banking) + h3(withdrawals) + p(c.limits) + h3('KYC') + p(c.kyc), true),
      section('trust', p(c.safer), true),
    ];
    return { facts, answers, details };
  },
});
