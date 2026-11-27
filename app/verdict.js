// The "is it really a deal" signal. Tiers are honest labels tied to evidence
// recorded on each deal in deals.js — never a guess about price history.

import { pctOff } from './format.js';

export const VERDICTS = {
  lowest: { label: 'Lowest ever', cls: 'v-lowest' },
  great: { label: 'Great price', cls: 'v-great' },
  good: { label: 'Good price', cls: 'v-good' },
  modest: { label: 'Modest saving', cls: 'v-modest' },
};

export function verdictOf(deal) {
  return VERDICTS[deal.verdict] ?? VERDICTS.good;
}

export function discountOf(deal) {
  return pctOff(deal.sale, deal.was);
}

// Rank deals for the default sort: lowest-ever first, then biggest discount,
// then biggest dollar saving.
export function dealScore(deal) {
  const tier = { lowest: 0, great: 1, good: 2, modest: 3 }[deal.verdict] ?? 2;
  return tier * 10000 - discountOf(deal) * 100 - (deal.was - deal.sale);
}
