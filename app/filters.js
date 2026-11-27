// Search, filters and sorting for the deal list. Pure functions over DEALS.

import { discountOf, dealScore } from './verdict.js';

export function applyFilters(deals, state) {
  const q = state.q.trim().toLowerCase();
  let out = deals.filter((d) => {
    if (state.category !== 'All' && d.category !== state.category) return false;
    if (state.store !== 'All stores' && d.store !== state.store) return false;
    if (state.minOff > 0 && discountOf(d) < state.minOff) return false;
    if (q && !(d.name + ' ' + d.store + ' ' + d.category).toLowerCase().includes(q)) return false;
    return true;
  });
  switch (state.sort) {
    case 'discount':
      out = [...out].sort((a, b) => discountOf(b) - discountOf(a));
      break;
    case 'price':
      out = [...out].sort((a, b) => a.sale - b.sale);
      break;
    case 'saving':
      out = [...out].sort((a, b) => (b.was - b.sale) - (a.was - a.sale));
      break;
    case 'name':
      out = [...out].sort((a, b) => a.name.localeCompare(b.name));
      break;
    default:
      out = [...out].sort((a, b) => dealScore(a) - dealScore(b));
  }
  return out;
}

export function defaultState() {
  return { q: '', category: 'All', store: 'All stores', minOff: 0, sort: 'best' };
}
