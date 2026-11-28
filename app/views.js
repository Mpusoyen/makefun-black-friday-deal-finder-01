// Bargain Beacon views: turns deal data into HTML. One job: rendering.
// Prices and discounts are derived here from the raw numbers in deals.js
// so the percentage shown always matches the two prices exactly.

import { DEALS, EVENTS, VERDICTS, CHECKED_AT } from './deals.js';

export function discountPct(deal) {
  return Math.round((1 - deal.sale / deal.was) * 100);
}

export function money(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function moneyShort(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

export function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function verdictChip(deal) {
  const v = VERDICTS[deal.verdict];
  return `<span class="verdict verdict-${deal.verdict}" title="${esc(v.hint)}">${esc(v.label)}</span>`;
}

export function dealCard(deal) {
  const pct = discountPct(deal);
  const saved = deal.was - deal.sale;
  return `<article class="card" data-id="${esc(deal.id)}">
    <div class="card-top">
      <span class="store-badge">${esc(deal.store)}</span>
      <span class="cat-badge">${esc(deal.category)}</span>
    </div>
    <h3><a href="#/deal/${esc(deal.id)}">${esc(deal.product)}</a></h3>
    <div class="price-row">
      <span class="sale-price">${money(deal.sale)}</span>
      <span class="was-price"><s>${money(deal.was)}</s></span>
      <span class="off-badge">−${pct}%</span>
    </div>
    <div class="save-line">You save ${money(saved)}</div>
    ${verdictChip(deal)}
    <p class="evidence">${esc(deal.evidence)}</p>
    <p class="meta">Checked ${esc(CHECKED_AT)} · Source: ${esc(deal.source)}</p>
    <div class="card-actions">
      <a class="btn btn-primary" href="${esc(deal.url)}" target="_blank" rel="noopener">View deal at ${esc(deal.store)}</a>
      <a class="btn btn-ghost" href="#/deal/${esc(deal.id)}">Details</a>
    </div>
  </article>`;
}

export function topDealsStrip() {
  const top = [...DEALS].sort((a, b) => discountPct(b) - discountPct(a)).slice(0, 5);
  const cards = top.map((deal, i) => `<a class="top-card" href="#/deal/${esc(deal.id)}">
      <div class="top-rank">#${i + 1} biggest cut</div>
      <h3>${esc(deal.product)}</h3>
      <div class="top-store">${esc(deal.store)} · ${esc(deal.category)}</div>
      <div class="top-price">${money(deal.sale)}<s>${money(deal.was)}</s></div>
      <span class="top-off">−${discountPct(deal)}% · save ${moneyShort(deal.was - deal.sale)}</span>
    </a>`).join('');
  return `<h2 class="section-title">Top deals — biggest cuts first</h2>
  <p class="section-sub">The five steepest verified discounts in the finder, ranked by percentage off.</p>
  <div class="top-strip">${cards}</div>`;
}

export function eventsSection() {
  const cards = EVENTS.map((ev) => `<div class="event-card">
      <h3>${esc(ev.store)} — ${esc(ev.title)}</h3>
      <p>${esc(ev.detail)}</p>
      <span class="event-code">Code: ${esc(ev.code)}</span>
      <p>Source: ${esc(ev.source)}</p>
    </div>`).join('');
  return `<h2 class="section-title">Store-wide sales worth knowing</h2>
  <p class="section-sub">No single product price here — these are the live site-wide offers, with their codes.</p>
  <div class="events">${cards}</div>`;
}

export function dealDetail(deal) {
  const pct = discountPct(deal);
  const saved = deal.was - deal.sale;
  const same = DEALS.filter((d) => d.group === deal.group).sort((a, b) => a.sale - b.sale);
  const compare = same.length > 1
    ? `<h3>Same product, other stores</h3>
      <table class="compare-table">
        <tr><th>Store</th><th>Price</th><th>Usual</th><th>Off</th><th></th></tr>
        ${same.map((d) => `<tr class="${d.id === deal.id ? 'current' : ''}">
          <td>${esc(d.store)}${d.id === deal.id ? ' (this one)' : ''}</td>
          <td>${money(d.sale)}</td>
          <td>${money(d.was)}</td>
          <td>−${discountPct(d)}%</td>
          <td><a href="${esc(d.url)}" target="_blank" rel="noopener">Shop</a></td>
        </tr>`).join('')}
      </table>`
    : `<h3>Same product, other stores</h3>
      <p class="meta">We found this product at one store only during this check.</p>`;
  return `<div class="detail">
    <a class="back" href="#/">&larr; Back to all deals</a>
    <h2>${esc(deal.product)}</h2>
    <div class="detail-grid">
      <div>
        <div class="detail-price">${money(deal.sale)}<s>${money(deal.was)}</s> <span class="off-badge">−${pct}%</span></div>
        <p class="save-line">You save ${money(saved)} at ${esc(deal.store)}</p>
        ${verdictChip(deal)}
        <dl class="kv">
          <dt>Why this verdict</dt><dd>${esc(deal.evidence)}</dd>
          <dt>Store</dt><dd>${esc(deal.store)}</dd>
          <dt>Category</dt><dd>${esc(deal.category)}</dd>
          <dt>Code / condition</dt><dd>${esc(deal.condition)}</dd>
          <dt>Price checked</dt><dd>${esc(CHECKED_AT)}</dd>
          <dt>Source</dt><dd>${esc(deal.source)}</dd>
        </dl>
        <a class="btn btn-primary" href="${esc(deal.url)}" target="_blank" rel="noopener">View deal at ${esc(deal.store)}</a>
      </div>
      <div>${compare}</div>
    </div>
  </div>`;
}

export function legendSection() {
  return `<section class="legend">
    <h2>How to read the verdicts</h2>
    <ul>
      <li><strong>NEW LOW</strong> — the lowest price yet for this product, confirmed by the source.</li>
      <li><strong>STRONG DEAL</strong> — a genuinely good price, well below the usual price.</li>
      <li><strong>ROUTINE SALE</strong> — the usual sale price; fine, but not special.</li>
      <li><strong>INFLATED</strong> — the “sale” price is no better than the usual street price. We list none right now.</li>
    </ul>
  </section>`;
}
