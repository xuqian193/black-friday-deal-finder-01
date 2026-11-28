// Filtering, sorting and verdict helpers for Dealcheck.
// One job: turn a filter state into the list of deals a shopper sees.
// All maths here is plain arithmetic on the deal's two prices, so the
// discount a card shows always matches the prices on that same card.

export function discountOf(deal) {
  if (!deal.usual || deal.usual <= 0) return 0;
  return Math.round((1 - deal.sale / deal.usual) * 100);
}

export function savedOf(deal) {
  return Math.max(0, deal.usual - deal.sale);
}

export function money(n) {
  return "$" + n.toFixed(2).replace(/\.00$/, "");
}

export const VERDICTS = {
  "new-low": { label: "NEW LOW", hint: "Lowest price we found" },
  strong: { label: "STRONG DEAL", hint: "A genuine cut" },
  routine: { label: "ROUTINE CUT", hint: "Real, but small" },
};

export function verdictLabel(verdict) {
  return (VERDICTS[verdict] || VERDICTS.routine).label;
}

// state: { q, category, store, minDiscount, verdict, sort, realOnly }
//   q            free text, matched against name, brand, store, category
//   category     one category name, or "All"
//   store        one store name, or "All"
//   minDiscount  lowest discount percent to show (0, 20, 30, 40, 50)
//   verdict      "all" | "new-low" | "strong" | "routine"
//   sort         "discount" | "saved" | "price-low" | "price-high" | "name"
//   realOnly     when true, hide "routine" deals
export function defaultState() {
  return {
    q: "",
    category: "All",
    store: "All",
    minDiscount: 0,
    verdict: "all",
    sort: "discount",
    realOnly: false,
  };
}

export function applyFilters(deals, state) {
  const q = (state.q || "").trim().toLowerCase();
  return deals.filter((deal) => {
    if (state.category !== "All" && deal.category !== state.category) return false;
    if (state.store !== "All" && deal.store !== state.store) return false;
    if (discountOf(deal) < state.minDiscount) return false;
    if (state.verdict !== "all" && deal.verdict !== state.verdict) return false;
    if (state.realOnly && deal.verdict === "routine") return false;
    if (q) {
      const hay = (deal.name + " " + deal.brand + " " + deal.store + " " + deal.category).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function sortDeals(deals, sort) {
  const list = deals.slice();
  switch (sort) {
    case "saved":
      list.sort((a, b) => savedOf(b) - savedOf(a));
      break;
    case "price-low":
      list.sort((a, b) => a.sale - b.sale);
      break;
    case "price-high":
      list.sort((a, b) => b.sale - a.sale);
      break;
    case "name":
      list.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case "discount":
    default:
      list.sort((a, b) => discountOf(b) - discountOf(a) || savedOf(b) - savedOf(a));
      break;
  }
  return list;
}

// Same product at another store: match on brand + the product name with its
// store-only wording stripped. Used by the detail view's compare table.
export function sameProduct(deals, deal) {
  const key = deal.name.toLowerCase().replace(/[^a-z0-9 ]/g, "");
  return deals.filter(
    (d) => d.id !== deal.id && d.name.toLowerCase().replace(/[^a-z0-9 ]/g, "") === key,
  );
}

export function siteStats(deals) {
  const discounts = deals.map(discountOf);
  const totalSaved = deals.reduce((sum, d) => sum + savedOf(d), 0);
  const stores = new Set(deals.map((d) => d.store)).size;
  const categories = new Set(deals.map((d) => d.category)).size;
  const newLows = deals.filter((d) => d.verdict === "new-low").length;
  const avg = discounts.length ? Math.round(discounts.reduce((a, b) => a + b, 0) / discounts.length) : 0;
  const best = discounts.length ? Math.max(...discounts) : 0;
  return {
    count: deals.length,
    stores,
    categories,
    newLows,
    avgDiscount: avg,
    bestDiscount: best,
    totalSaved: Math.round(totalSaved),
  };
}
