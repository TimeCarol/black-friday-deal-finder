// HTML for the deal finder pages. Every value is escaped before it goes into the page.

const escape = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const pctOff = (d) => Math.round((1 - d.price / d.was) * 100);
const saved = (d) => d.was - d.price;
const checkedAt = (iso) =>
  new Date(iso).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'Asia/Shanghai',
  }) + ' CST';

const SIGNAL_LABEL = {
  strong: 'Strong deal',
  good: 'Good deal',
  modest: 'Modest deal',
  small: 'Small saving',
  caution: 'Check the fine print',
};

export function signalBadge(d) {
  return `<span class="signal signal-${escape(d.signal)}">${SIGNAL_LABEL[d.signal] ?? 'Deal'}</span>`;
}

function option(value, current, label) {
  return `<option value="${escape(value)}"${value === current ? ' selected' : ''}>${escape(label)}</option>`;
}

export function card(d) {
  return `<article class="card">
  <p class="card-meta"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></p>
  <h2 class="card-title"><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h2>
  <p class="price"><span class="sale">${usd(d.price)}</span> <s class="was">${usd(d.was)}</s> <span class="off">&minus;${pctOff(d)}%</span></p>
  <p class="save">You save ${usd(saved(d))}</p>
  <p class="signal-line">${signalBadge(d)} <span class="signal-note">${escape(d.signalNote)}</span></p>
  <p class="checked">Checked ${checkedAt(d.checked)} &middot; ${escape(d.source)}</p>
  <p class="buy"><a href="${escape(d.url)}" target="_blank" rel="noopener">See it at ${escape(d.store)} &nearr;</a></p>
</article>`;
}

export function listView(shown, total, state, facets) {
  const cats = [''].concat(facets.categories);
  const stores = [''].concat(facets.stores);
  const toolbar = `<form class="toolbar" id="toolbar">
  <label class="field grow">Search <input type="search" id="q" value="${escape(state.q)}" placeholder="Product, store, category&hellip;" autocomplete="off"></label>
  <label class="field">Category <select id="cat">${cats.map((c) => option(c, state.cat, c === '' ? 'All categories' : c)).join('')}</select></label>
  <label class="field">Store <select id="store">${stores.map((s) => option(s, state.store, s === '' ? 'All stores' : s)).join('')}</select></label>
  <label class="field">Discount <select id="min">
    ${option('', state.min, 'Any discount')}
    ${option('20', state.min, '20% or more')}
    ${option('30', state.min, '30% or more')}
    ${option('50', state.min, '50% or more')}
  </select></label>
  <label class="field">Sort <select id="sort">
    ${option('discount', state.sort, 'Biggest discount')}
    ${option('savings', state.sort, 'Biggest saving')}
    ${option('price-asc', state.sort, 'Lowest price')}
    ${option('price-desc', state.sort, 'Highest price')}
    ${option('name', state.sort, 'Name A&ndash;Z')}
  </select></label>
</form>
<p class="count" id="count">Showing ${shown.length} of ${total} verified deals</p>`;
  if (shown.length === 0) {
    return `${toolbar}<p class="empty">No deal matches those filters. <a href="#/">Clear the filters</a>.</p>`;
  }
  return `${toolbar}<div class="grid">${shown.map(card).join('')}</div>`;
}

export function dealView(d) {
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <p class="card-meta"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></p>
  <h1>${escape(d.title)}</h1>
  <p class="price big"><span class="sale">${usd(d.price)}</span> <s class="was">${usd(d.was)}</s> <span class="off">&minus;${pctOff(d)}%</span></p>
  <p class="save big">You save ${usd(saved(d))} off the usual price of ${usd(d.was)}.</p>
  <p class="signal-line big">${signalBadge(d)} <span class="signal-note">${escape(d.signalNote)}</span></p>
  <dl class="facts">
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}</dd>
    <dt>Discount</dt><dd>${pctOff(d)}% off</dd>
    <dt>Checked</dt><dd>${checkedAt(d.checked)}</dd>
    <dt>Price read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p class="buy big"><a href="${escape(d.url)}" target="_blank" rel="noopener">See it at ${escape(d.store)} &nearr;</a></p>
</article>`;
}

export function missingView() {
  return `<h1>Not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
