// Renders the deal grid, the deal detail page and the cross-store compare
// tables into the page. No network calls: everything comes from deals.js.

import { DEALS, COMPARED, CHECKED_DAY, CATEGORIES, STORES } from './deals.js';
import { money, moneyFull, pctOff, saved } from './format.js';
import { verdictOf, discountOf } from './verdict.js';

function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function storeClass(store) {
  return 'st-' + store.toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

function cardHtml(d) {
  const v = verdictOf(d);
  const off = discountOf(d);
  return `<article class="card" data-id="${d.id}">
    <div class="card-top">
      <span class="store ${storeClass(d.store)}">${esc(d.store)}</span>
      <span class="verdict ${v.cls}">${v.label}</span>
    </div>
    <h3 class="card-name"><a href="#/deal/${d.id}">${esc(d.name)}</a></h3>
    <div class="card-cat">${esc(d.category)}</div>
    <div class="card-prices">
      <span class="sale">${money(d.sale)}</span>
      <span class="was">${moneyFull(d.was)}</span>
      <span class="off">-${off}%</span>
    </div>
    <div class="card-save">You save ${money(saved(d.sale, d.was))}</div>
    <p class="card-evidence">${esc(d.evidence)}</p>
    <div class="card-meta">Checked ${CHECKED_DAY} &middot; ${esc(d.source)}</div>
    <a class="shop" href="${esc(d.link)}" target="_blank" rel="noopener">View at ${esc(d.store)} &nearr;</a>
  </article>`;
}

function compareTableHtml(d) {
  const rows = d.compare.map((c) => {
    const best = c.price === Math.min(...d.compare.map((x) => x.price));
    return `<tr class="${best ? 'best' : ''}"><td>${esc(c.store)}</td><td>${money(c.price)}</td><td>${best ? 'Cheapest' : ''}</td></tr>`;
  }).join('');
  return `<table class="compare"><thead><tr><th>Store</th><th>Price</th><th></th></tr></thead><tbody>${rows}</tbody></table>`;
}

export function renderStats(el) {
  const avg = Math.round(DEALS.reduce((s, d) => s + discountOf(d), 0) / DEALS.length);
  const biggest = DEALS.reduce((a, b) => (saved(a.sale, a.was) > saved(b.sale, b.was) ? a : b));
  const stores = new Set(DEALS.map((d) => d.store)).size;
  const lowest = DEALS.filter((d) => d.verdict === 'lowest').length;
  el.innerHTML = `
    <div class="stat"><b>${DEALS.length}</b><span>checked deals</span></div>
    <div class="stat"><b>${stores}</b><span>stores</span></div>
    <div class="stat"><b>${avg}%</b><span>average discount</span></div>
    <div class="stat"><b>${money(saved(biggest.sale, biggest.was))}</b><span>biggest single saving</span></div>
    <div class="stat"><b>${lowest}</b><span>lowest-ever prices</span></div>`;
}

export function renderChips(el, state, onPick) {
  el.innerHTML = CATEGORIES.map((c) =>
    `<button class="chip${state.category === c ? ' on' : ''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('');
  el.querySelectorAll('.chip').forEach((b) => b.addEventListener('click', () => onPick(b.dataset.cat)));
}

export function renderStoreOptions(el, state) {
  el.innerHTML = STORES.map((s) =>
    `<option${state.store === s ? ' selected' : ''}>${esc(s)}</option>`).join('');
}

export function renderGrid(el, list) {
  if (!list.length) {
    el.innerHTML = '<p class="empty">No deals match those filters. Clear the search or lower the discount bar.</p>';
    return;
  }
  el.innerHTML = list.map(cardHtml).join('');
}

export function renderCount(el, shown, total) {
  el.textContent = `Showing ${shown} of ${total} deals · checked ${CHECKED_DAY}`;
}

export function renderCompare(el) {
  el.innerHTML = COMPARED.map((d) => `
    <section class="cmp-block">
      <h3>${esc(d.name)}</h3>
      ${compareTableHtml(d)}
      <p class="cmp-note">All prices checked ${CHECKED_DAY}. ${esc(d.evidence)}</p>
    </section>`).join('');
}

export function renderDetail(el, id) {
  const d = DEALS.find((x) => x.id === id);
  if (!d) {
    el.innerHTML = '<p class="empty">That deal is not on the list. <a href="#/">Back to all deals</a>.</p>';
    return;
  }
  const v = verdictOf(d);
  const off = discountOf(d);
  el.innerHTML = `
    <p class="back"><a href="#/">&larr; All deals</a></p>
    <article class="detail">
      <div class="card-top">
        <span class="store ${storeClass(d.store)}">${esc(d.store)}</span>
        <span class="verdict ${v.cls}">${v.label}</span>
      </div>
      <h2>${esc(d.name)}</h2>
      <div class="card-cat">${esc(d.category)}</div>
      <div class="detail-prices">
        <span class="sale big">${money(d.sale)}</span>
        <span class="was big">${moneyFull(d.was)}</span>
        <span class="off big">-${off}%</span>
      </div>
      <p class="detail-save">You save ${money(saved(d.sale, d.was))} off the usual price of ${moneyFull(d.was)}.</p>
      <h3>Is it really a deal?</h3>
      <p>${esc(d.evidence)}</p>
      <h3>How we checked</h3>
      <p>Price read on ${CHECKED_DAY} from ${esc(d.source)}. Links go to the store's search for this exact product — confirm the price at checkout, because Black Friday prices move during the day.</p>
      ${d.compare.length > 1 ? `<h3>Same product, every store</h3>${compareTableHtml(d)}` : ''}
      <a class="shop big-shop" href="${esc(d.link)}" target="_blank" rel="noopener">View at ${esc(d.store)} &nearr;</a>
    </article>`;
}
