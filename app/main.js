// Dealcheck boot + routing. One job: read the page's hash, wire the
// controls, and render the list or a deal's detail page.
//
// Routes:
//   #/                          the deal list (filters live in the query part)
//   #/?q=airpods&cat=Audio&store=Amazon&min=50&verdict=new-low&sort=saved&real=1
//   #/deal/<id>                 one deal, with its check and its compare table
// The hash is the whole state, so a filtered view is a link you can share,
// and the back button works.

import { DEALS, CATEGORIES, STORES } from "./deals.js";
import {
  defaultState,
  applyFilters,
  sortDeals,
  sameProduct,
  siteStats,
} from "./filters.js";
import {
  dealCard,
  statsBar,
  resultLine,
  emptyState,
  dealDetail,
} from "./render.js";

const listEl = document.getElementById("deal-list");
const resultEl = document.getElementById("result-line");
const statsEl = document.getElementById("stats");
const searchEl = document.getElementById("search");
const categoryEl = document.getElementById("category");
const storeEl = document.getElementById("store");
const discountEl = document.getElementById("discount");
const verdictEl = document.getElementById("verdict");
const sortEl = document.getElementById("sort");
const realOnlyEl = document.getElementById("real-only");
const clearEl = document.getElementById("clear-filters");

function fillSelect(el, options, current) {
  el.innerHTML = "";
  for (const option of options) {
    const node = document.createElement("option");
    node.value = option;
    node.textContent = option;
    if (option === current) node.selected = true;
    el.appendChild(node);
  }
}

function readState() {
  const state = defaultState();
  const hash = window.location.hash || "#/";
  const queryIndex = hash.indexOf("?");
  if (queryIndex === -1) return state;
  const params = new URLSearchParams(hash.slice(queryIndex + 1));
  if (params.get("q")) state.q = params.get("q");
  if (params.get("cat") && CATEGORIES.includes(params.get("cat"))) state.category = params.get("cat");
  if (params.get("store") && STORES.includes(params.get("store"))) state.store = params.get("store");
  const min = Number(params.get("min"));
  if ([0, 20, 30, 40, 50].includes(min)) state.minDiscount = min;
  if (["all", "new-low", "strong", "routine"].includes(params.get("verdict"))) state.verdict = params.get("verdict");
  if (["discount", "saved", "price-low", "price-high", "name"].includes(params.get("sort"))) state.sort = params.get("sort");
  state.realOnly = params.get("real") === "1";
  return state;
}

function stateToHash(state) {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.category !== "All") params.set("cat", state.category);
  if (state.store !== "All") params.set("store", state.store);
  if (state.minDiscount > 0) params.set("min", String(state.minDiscount));
  if (state.verdict !== "all") params.set("verdict", state.verdict);
  if (state.sort !== "discount") params.set("sort", state.sort);
  if (state.realOnly) params.set("real", "1");
  const query = params.toString();
  return "#/" + (query ? "?" + query : "");
}

function renderList(state) {
  document.getElementById("detail-view").hidden = true;
  document.getElementById("list-view").hidden = false;
  statsEl.innerHTML = statsBar(siteStats(DEALS));
  const shown = sortDeals(applyFilters(DEALS, state), state.sort);
  resultEl.innerHTML = resultLine(shown.length, DEALS.length, state);
  listEl.innerHTML = shown.length ? shown.map(dealCard).join("") : emptyState();
  searchEl.value = state.q;
  fillSelect(categoryEl, ["All", ...CATEGORIES], state.category);
  fillSelect(storeEl, ["All", ...STORES], state.store);
  discountEl.value = String(state.minDiscount);
  verdictEl.value = state.verdict;
  sortEl.value = state.sort;
  realOnlyEl.checked = state.realOnly;
}

function renderDetail(id) {
  const deal = DEALS.find((d) => d.id === id);
  document.getElementById("list-view").hidden = true;
  const detailEl = document.getElementById("detail-view");
  detailEl.hidden = false;
  if (!deal) {
    detailEl.innerHTML =
      '<div class="empty"><h2>That deal is not on this page</h2>' +
      '<p><a class="button" href="#/">Back to all deals</a></p></div>';
    return;
  }
  statsEl.innerHTML = statsBar(siteStats(DEALS));
  detailEl.innerHTML = dealDetail(deal, sameProduct(DEALS, deal));
  window.scrollTo(0, 0);
}

function render() {
  const hash = window.location.hash || "#/";
  const dealMatch = hash.match(/^#\/deal\/([a-z0-9-]+)/);
  if (dealMatch) {
    renderDetail(dealMatch[1]);
    return;
  }
  renderList(readState());
}

function pushStateFromControls() {
  const state = {
    q: searchEl.value.trim(),
    category: categoryEl.value,
    store: storeEl.value,
    minDiscount: Number(discountEl.value),
    verdict: verdictEl.value,
    sort: sortEl.value,
    realOnly: realOnlyEl.checked,
  };
  window.location.hash = stateToHash(state);
}

let searchTimer = 0;
searchEl.addEventListener("input", () => {
  window.clearTimeout(searchTimer);
  searchTimer = window.setTimeout(pushStateFromControls, 250);
});
for (const el of [categoryEl, storeEl, discountEl, verdictEl, sortEl, realOnlyEl]) {
  el.addEventListener("change", pushStateFromControls);
}
clearEl.addEventListener("click", (event) => {
  event.preventDefault();
  window.location.hash = "#/";
});

window.addEventListener("hashchange", render);
render();
