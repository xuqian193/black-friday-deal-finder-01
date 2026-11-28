# xuqian193/black-friday-deal-finder-01

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/xuqian193/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/xuqian193/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

Dealcheck — a static Black Friday and Cyber Monday deal finder with 39 real deals, each checked on 28 November 2026 at its store. Every deal shows its product, store, store link, sale price, usual price, discount and check time, plus an honest verdict (new low, strong deal, or routine cut) with the evidence behind it. Searchable and filterable by category, store, discount and verdict, with sorting, a "real deals only" switch, and a same-product price comparison across stores. Pure static files under `app/` — no build step, no network requests, works on desktop and on a phone.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That copies `app/` and `screenshots/` to `out/` and writes `out/dossier.json`. To look at the site while building it:

```sh
node serve.ts
```

then open http://localhost:8080.

## How the deals were checked

Every price was read on 28 November 2026 — on the store's own product page (Best Buy pages and Target search results were opened and read directly), or in a deals roundup that names the store and was cross-checked against a second source. Each deal's card and detail page names its source and check time. Where a list price looks inflated, the card says so (see the Dyson V9 note). No price, store or link was invented.

---

Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards
