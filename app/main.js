// Boots the deal finder: wires search, filters and sort, renders the grid,
// and routes #/deal/<id> to the detail page.

import { DEALS } from './deals.js';
import { applyFilters, defaultState } from './filters.js';
import {
  renderStats, renderChips, renderStoreOptions, renderGrid,
  renderCount, renderCompare, renderDetail,
} from './render.js';

const $ = (id) => document.getElementById(id);
const state = defaultState();

function draw() {
  const list = applyFilters(DEALS, state);
  renderGrid($('grid'), list);
  renderCount($('count'), list.length, DEALS.length);
}

function pickCategory(cat) {
  state.category = cat;
  renderChips($('chips'), state, pickCategory);
  draw();
}

function route() {
  const hash = location.hash || '#/';
  const home = $('home');
  const detail = $('detail');
  if (hash.startsWith('#/deal/')) {
    home.hidden = true;
    detail.hidden = false;
    renderDetail(detail, hash.slice(7).split('?')[0]);
    window.scrollTo(0, 0);
    return;
  }
  // Home view: a hash query such as #/?sort=discount sets the controls.
  const query = new URLSearchParams(hash.split('?')[1] ?? '');
  if (query.has('sort')) state.sort = query.get('sort');
  if (query.has('store')) state.store = query.get('store');
  if (query.has('category')) state.category = query.get('category');
  if (query.has('minoff')) state.minOff = Number(query.get('minoff'));
  if (query.has('q')) state.q = query.get('q');
  $('q').value = state.q;
  $('store').value = state.store;
  $('minoff').value = String(state.minOff);
  $('sort').value = state.sort;
  renderChips($('chips'), state, pickCategory);
  detail.hidden = true;
  home.hidden = false;
  draw();
}

renderStats($('stats'));
renderChips($('chips'), state, pickCategory);
renderStoreOptions($('store'), state);
renderCompare($('compare'));

$('q').addEventListener('input', (e) => { state.q = e.target.value; draw(); });
$('store').addEventListener('change', (e) => { state.store = e.target.value; draw(); });
$('minoff').addEventListener('change', (e) => { state.minOff = Number(e.target.value); draw(); });
$('sort').addEventListener('change', (e) => { state.sort = e.target.value; draw(); });
$('clear').addEventListener('click', () => {
  Object.assign(state, defaultState());
  $('q').value = '';
  $('store').value = 'All stores';
  $('minoff').value = '0';
  $('sort').value = 'best';
  renderChips($('chips'), state, pickCategory);
  draw();
});

window.addEventListener('hashchange', route);
route();
