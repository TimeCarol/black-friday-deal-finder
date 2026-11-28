// The deal finder: list with search and filters, and a page per deal, on hash routes.
//
//   #/                                  the list
//   #/?q=...&cat=...&store=...&min=...&sort=...   the list, filtered
//   #/deal/<id>                         one deal
//
// window.__shotReady is false while a page renders and true once it is on screen,
// so a screenshot script knows when to capture.

import { deals } from './data.js';
import { card as cardHtml, dealView, listView, missingView } from './views.js';

const app = document.getElementById('app');
const pctOff = (d) => Math.round((1 - d.price / d.was) * 100);

const facets = {
  categories: [...new Set(deals.map((d) => d.category))].sort(),
  stores: [...new Set(deals.map((d) => d.store))].sort(),
};

const DEFAULTS = { q: '', cat: '', store: '', min: '', sort: 'discount' };

function stateFromHash() {
  const hash = location.hash;
  const dealMatch = hash.match(/^#\/deal\/([^/?]+)/);
  if (dealMatch) return { view: 'deal', id: decodeURIComponent(dealMatch[1]) };
  const state = { ...DEFAULTS };
  const query = hash.replace(/^#\/\??/, '');
  if (query !== '') {
    const params = new URLSearchParams(query);
    for (const key of Object.keys(DEFAULTS)) {
      const value = params.get(key);
      if (value !== null) state[key] = value;
    }
  }
  return { view: 'list', ...state };
}

function listHash(state) {
  const params = new URLSearchParams();
  for (const key of Object.keys(DEFAULTS)) {
    if (state[key] !== '' && state[key] !== DEFAULTS[key]) params.set(key, state[key]);
  }
  const query = params.toString();
  return query === '' ? '#/' : `#/?${query}`;
}

function applyFilters(state) {
  const q = state.q.trim().toLowerCase();
  const min = state.min === '' ? 0 : Number(state.min);
  let shown = deals.filter(
    (d) =>
      (q === '' || `${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) &&
      (state.cat === '' || d.category === state.cat) &&
      (state.store === '' || d.store === state.store) &&
      pctOff(d) >= min,
  );
  const by = {
    discount: (a, b) => pctOff(b) - pctOff(a) || b.was - b.price - (a.was - a.price),
    savings: (a, b) => b.was - b.price - (a.was - a.price),
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    name: (a, b) => a.title.localeCompare(b.title),
  };
  shown = [...shown].sort(by[state.sort] ?? by.discount);
  return shown;
}

function render() {
  window.__shotReady = false;
  const state = stateFromHash();
  if (state.view === 'deal') {
    const found = deals.find((d) => d.id === state.id);
    document.title = `${found ? found.title : 'Not found'} | Black Friday Deal Finder`;
    app.innerHTML = found ? dealView(found) : missingView();
    window.scrollTo(0, 0);
    window.__shotReady = true;
    return;
  }
  document.title = 'Black Friday Deal Finder — 32 verified deals';
  app.innerHTML = listView(applyFilters(state), deals.length, state, facets);
  const form = document.getElementById('toolbar');
  const read = () => ({
    q: form.querySelector('#q').value,
    cat: form.querySelector('#cat').value,
    store: form.querySelector('#store').value,
    min: form.querySelector('#min').value,
    sort: form.querySelector('#sort').value,
  });
  const refresh = (syncHash) => {
    const next = read();
    if (syncHash) history.replaceState(null, '', listHash(next));
    const shown = applyFilters(next);
    const grid = app.querySelector('.grid');
    const count = document.getElementById('count');
    const empty = app.querySelector('.empty');
    if (count) count.textContent = `Showing ${shown.length} of ${deals.length} verified deals`;
    if (shown.length === 0) {
      if (grid) grid.remove();
      if (!empty) {
        const p = document.createElement('p');
        p.className = 'empty';
        p.innerHTML = 'No deal matches those filters. <a href="#/">Clear the filters</a>.';
        app.appendChild(p);
      }
    } else {
      if (empty) empty.remove();
      if (!grid) {
        const div = document.createElement('div');
        div.className = 'grid';
        app.appendChild(div);
      }
      app.querySelector('.grid').innerHTML = shown.map((d) => cardHtml(d)).join('');
    }
  };
  form.addEventListener('input', () => refresh(true));
  form.addEventListener('change', () => refresh(true));
  form.addEventListener('submit', (event) => event.preventDefault());
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
