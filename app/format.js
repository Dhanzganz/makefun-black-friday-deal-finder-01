// Money and percent formatting for deal prices.

export function money(n) {
  return '$' + n.toFixed(2).replace(/\.00$/, '');
}

export function moneyFull(n) {
  return '$' + n.toFixed(2);
}

export function pctOff(sale, was) {
  return Math.round((1 - sale / was) * 100);
}

export function saved(sale, was) {
  return was - sale;
}
