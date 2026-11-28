// Bargain Beacon main: state, filtering, sorting, search and routing.
// One job: make the finder interactive. Data lives in deals.js, HTML in
// views.js; this file only wires them together.

import { DEALS, CHECKED_AT } from './deals.js';
import { dealCard, dealDetail, topDealsStrip, eventsSection, legendSection, discountPct } from './views.js';

const CATEGORIES = [...new Set(DEALS.map((d) => d.category))].sort();
const STORES = [...new Set(DEALS.map((d) => d.store))].sort();

const state = { q: '', category: 'All', store: 'All', min: 0, sort: 'discount' };

const countEl = document.getElementById('result-count');
const viewEl = document.getElementById('view');
const searchInput = document.getElementById('search');
const categorySelect = document.getElementById('category');
const storeSelect = document.getElementById('store');
const minSelect = document.getElementById('min-discount');
const sortSelect = document.getElementById('sort');
const clearBtn = document.getElementById('clear-filters');

function fillSelect(select, values, allLabel) {
  select.innerHTML = `<option value="All">${allLabel}</option>` +
    values.map((v) => `<option value="${v}">${v}</option>`).join('');
}

function applyFilters() {
  const q = state.q.trim().toLowerCase();
  const list = DEALS.filter((d) => {
    if (state.category !== 'All' && d.category !== state.category) return false;
    if (state.store !== 'All' && d.store !== state.store) return false;
    if (discountPct(d) < state.min) return false;
    if (q && !(d.product + ' ' + d.store + ' ' + d.category).toLowerCase().includes(q)) return false;
    return true;
  });
  const byDiscount = (a, b) => discountPct(b) - discountPct(a) || a.sale - b.sale;
  const byPrice = (a, b) => a.sale - b.sale;
  const byVerdict = (a, b) => {
    const rank = { NEW_LOW: 0, STRONG: 1, ROUTINE: 2, INFLATED: 3 };
    return rank[a.verdict] - rank[b.verdict] || byDiscount(a, b);
  };
  if (state.sort === 'discount') list.sort(byDiscount);
  else if (state.sort === 'price') list.sort(byPrice);
  else if (state.sort === 'verdict') list.sort(byVerdict);
  return list;
}

function renderGrid() {
  const el = document.getElementById('grid');
  if (!el) return;
  const list = applyFilters();
  countEl.innerHTML = `Showing <strong>${list.length}</strong> of ${DEALS.length} deals`;
  el.innerHTML = list.length
    ? list.map(dealCard).join('')
    : '<div class="empty">No deals match those filters. Try clearing the search or lowering the minimum discount.</div>';
}

function renderHome() {
  viewEl.innerHTML = topDealsStrip() + `
    <h2 class="section-title">All deals</h2>
    <p class="section-sub">Every price below was checked on ${CHECKED_AT}. Discounts are computed from the sale and usual prices shown.</p>
    <div class="grid" id="grid"></div>
    ${eventsSection()}
    ${legendSection()}`;
  renderGrid();
}

function renderDetail(id) {
  const deal = DEALS.find((d) => d.id === id);
  if (!deal) {
    viewEl.innerHTML = '<div class="detail"><a class="back" href="#/">&larr; Back to all deals</a><h2>Deal not found</h2><p>That deal is not in this finder.</p></div>';
    return;
  }
  viewEl.innerHTML = dealDetail(deal);
  window.scrollTo(0, 0);
}

// Shareable filter links: #cat=Audio&store=Best+Buy&min=40&sort=discount&q=airpods
function readHashFilters() {
  const raw = location.hash.replace(/^#\/?/, '');
  if (raw.startsWith('deal/')) return false;
  const params = new URLSearchParams(raw);
  if (params.has('cat')) state.category = params.get('cat');
  if (params.has('store')) state.store = params.get('store');
  if (params.has('min')) state.min = Number(params.get('min')) || 0;
  if (params.has('sort')) state.sort = params.get('sort');
  if (params.has('q')) state.q = params.get('q');
  return true;
}

function writeHashFilters() {
  const params = new URLSearchParams();
  if (state.category !== 'All') params.set('cat', state.category);
  if (state.store !== 'All') params.set('store', state.store);
  if (state.min) params.set('min', String(state.min));
  if (state.sort !== 'discount') params.set('sort', state.sort);
  if (state.q) params.set('q', state.q);
  const next = params.toString() ? '#/' + params.toString() : '#/';
  if (location.hash !== next) history.replaceState(null, '', next);
}

function syncControls() {
  searchInput.value = state.q;
  categorySelect.value = state.category;
  storeSelect.value = state.store;
  minSelect.value = String(state.min);
  sortSelect.value = state.sort;
}

function route() {
  const raw = location.hash.replace(/^#\/?/, '');
  if (raw.startsWith('deal/')) {
    renderDetail(raw.slice(5));
    return;
  }
  readHashFilters();
  syncControls();
  renderHome();
}

function bindControls() {
  searchInput.addEventListener('input', () => { state.q = searchInput.value; writeHashFilters(); renderGrid(); });
  categorySelect.addEventListener('change', () => { state.category = categorySelect.value; writeHashFilters(); renderGrid(); });
  storeSelect.addEventListener('change', () => { state.store = storeSelect.value; writeHashFilters(); renderGrid(); });
  minSelect.addEventListener('change', () => { state.min = Number(minSelect.value); writeHashFilters(); renderGrid(); });
  sortSelect.addEventListener('change', () => { state.sort = sortSelect.value; writeHashFilters(); renderGrid(); });
  clearBtn.addEventListener('click', () => {
    state.q = ''; state.category = 'All'; state.store = 'All'; state.min = 0; state.sort = 'discount';
    syncControls(); writeHashFilters();
    // Clearing from a deal-detail page must go home: writeHashFilters used
    // replaceState, which fires no hashchange, so route explicitly.
    if (document.querySelector('.detail')) route();
    else renderGrid();
  });
}

fillSelect(categorySelect, CATEGORIES, 'All categories');
fillSelect(storeSelect, STORES, 'All stores');
bindControls();
window.addEventListener('hashchange', route);
route();
