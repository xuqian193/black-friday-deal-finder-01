// Rendering for Dealcheck: deal cards, the list page and the detail page.
// One job: turn deals into HTML. No network, no fetching — everything it
// shows comes from the data module passed in.

import { discountOf, savedOf, money, verdictLabel } from "./filters.js";

function esc(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function verdictBadge(deal) {
  return (
    '<span class="verdict verdict-' +
    deal.verdict +
    '" title="' +
    esc(deal.verdictNote) +
    '">' +
    verdictLabel(deal.verdict) +
    "</span>"
  );
}

export function dealCard(deal) {
  const pct = discountOf(deal);
  const saved = savedOf(deal);
  return (
    '<article class="card" data-id="' +
    deal.id +
    '">' +
    '<div class="card-top"><span class="eyebrow">' +
    esc(deal.category) +
    '</span><span class="store-pill">' +
    esc(deal.store) +
    "</span></div>" +
    '<h3 class="card-name"><a href="#/deal/' +
    deal.id +
    '">' +
    esc(deal.name) +
    "</a></h3>" +
    '<div class="price-row"><span class="sale">' +
    money(deal.sale) +
    '</span><span class="usual">' +
    money(deal.usual) +
    '</span><span class="pct">-' +
    pct +
    "%</span></div>" +
    '<div class="save-line">You save <strong>' +
    money(saved) +
    "</strong> · ends " +
    esc(deal.ends) +
    "</div>" +
    '<div class="verdict-row">' +
    verdictBadge(deal) +
    "</div>" +
    '<p class="verdict-note">' +
    esc(deal.verdictNote) +
    "</p>" +
    (deal.note
      ? '<p class="deal-note">' + esc(deal.note) + "</p>"
      : "") +
    '<div class="card-foot"><span class="checked">Checked ' +
    esc(deal.checkedAt) +
    "</span>" +
    '<a class="store-link" href="' +
    esc(deal.url) +
    '" target="_blank" rel="noopener">View at ' +
    esc(deal.store) +
    " &rarr;</a></div>" +
    "</article>"
  );
}

export function statsBar(stats) {
  return (
    '<div class="stats" role="status">' +
    statCell(stats.count, "deals checked") +
    statCell(stats.stores, "stores") +
    statCell(stats.categories, "categories") +
    statCell(stats.newLows, "new lows") +
    statCell(stats.avgDiscount + "%", "average discount") +
    statCell("$" + stats.totalSaved.toLocaleString("en-US"), "total you could save") +
    "</div>"
  );
}

function statCell(value, label) {
  return (
    '<div class="stat"><span class="stat-value">' +
    value +
    '</span><span class="stat-label">' +
    label +
    "</span></div>"
  );
}

export function resultLine(shown, total, state) {
  if (shown === total) return "<p class=\"result-line\">Showing all " + total + " deals, best discount first.</p>";
  const bits = [];
  if (state.q) bits.push('matching &ldquo;' + esc(state.q) + "&rdquo;");
  if (state.category !== "All") bits.push("in " + esc(state.category));
  if (state.store !== "All") bits.push("at " + esc(state.store));
  if (state.minDiscount > 0) bits.push(state.minDiscount + "% off or more");
  if (state.verdict !== "all") bits.push(verdictLabel(state.verdict).toLowerCase());
  if (state.realOnly) bits.push("real deals only");
  return (
    "<p class=\"result-line\">Showing <strong>" +
    shown +
    "</strong> of " +
    total +
    " deals" +
    (bits.length ? " — " + bits.join(", ") : "") +
    '.</p><p class="clear-line"><a href="#/">Clear all filters</a></p>'
  );
}

export function emptyState() {
  return (
    '<div class="empty"><h2>No deals match that search</h2>' +
    "<p>Try a shorter search, a different category, or a lower discount.</p>" +
    '<p><a class="button" href="#/">Show all deals</a></p></div>'
  );
}

export function dealDetail(deal, others) {
  const pct = discountOf(deal);
  const saved = savedOf(deal);
  let compare = "";
  if (others.length) {
    const rows = others
      .map(
        (o) =>
          "<tr><td>" +
          esc(o.store) +
          "</td><td>" +
          money(o.sale) +
          "</td><td>" +
          money(o.usual) +
          "</td><td>-" +
          discountOf(o) +
          "%</td><td>" +
          (o.sale <= deal.sale ? "Cheapest here" : "—") +
          "</td></tr>",
      )
      .join("");
    compare =
      "<section class=\"compare\"><h2>Same product at other stores</h2>" +
      "<table><thead><tr><th>Store</th><th>Sale</th><th>Usual</th><th>Off</th><th>Best</th></tr></thead><tbody>" +
      "<tr class=\"this-store\"><td>" +
      esc(deal.store) +
      " (this deal)</td><td>" +
      money(deal.sale) +
      "</td><td>" +
      money(deal.usual) +
      "</td><td>-" +
      pct +
      "%</td><td>" +
      (others.every((o) => deal.sale <= o.sale) ? "Cheapest here" : "—") +
      "</td></tr>" +
      rows +
      "</tbody></table></section>";
  }
  return (
    '<div class="detail">' +
    '<p class="back"><a href="#/">&larr; Back to all deals</a></p>' +
    '<div class="detail-top"><span class="eyebrow">' +
    esc(deal.category) +
    '</span><span class="store-pill">' +
    esc(deal.store) +
    "</span></div>" +
    "<h2>" +
    esc(deal.name) +
    "</h2>" +
    '<div class="detail-price"><span class="sale big">' +
    money(deal.sale) +
    '</span><span class="usual big">' +
    money(deal.usual) +
    '</span><span class="pct big">-' +
    pct +
    "%</span></div>" +
    '<p class="save-line big">You save <strong>' +
    money(saved) +
    "</strong> · sale ends " +
    esc(deal.ends) +
    "</p>" +
    '<div class="verdict-row">' +
    verdictBadge(deal) +
    "</div>" +
    '<section class="why"><h2>Is it really a deal?</h2><p>' +
    esc(deal.verdictNote) +
    "</p></section>" +
    (deal.note
      ? '<section class="why"><h2>Before you buy</h2><p>' + esc(deal.note) + "</p></section>"
      : "") +
    '<section class="why"><h2>How we checked it</h2><p>Price checked <strong>' +
    esc(deal.checkedAt) +
    "</strong>. Source: " +
    esc(deal.source) +
    ". Prices move during Black Friday week — confirm the price in your cart before paying.</p></section>" +
    compare +
    '<p><a class="button big-button" href="' +
    esc(deal.url) +
    '" target="_blank" rel="noopener">View at ' +
    esc(deal.store) +
    " &rarr;</a></p>" +
    "</div>"
  );
}
