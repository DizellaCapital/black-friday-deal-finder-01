# TrueDeal — Black Friday deal finder

[![make.fun](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/DizellaCapital/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/DizellaCapital/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

A working Black Friday deal finder with **37 real deals**, every price checked on **27 Nov 2026** (07:00 UTC; the Kindle Paperwhite at 06:55 UTC) and every deal given a verdict on whether it is really a deal: **New low** (lowest price ever seen), **Strong price** (a big cut below the usual price), **Routine sale** (a real but small discount) or **Inflated sale** (a padded "was" price).

## What it does

- **Deal list** — 37 deals across Audio, TVs, Laptops, Home, Kitchen, Gaming, Wearables, Phones and E-readers, each with store, sale price, usual price, % off, dollars saved, and the evidence behind its verdict.
- **Search + filters that work** — free-text search, and filters by category, store, minimum discount and verdict, plus sorting by biggest % off, most dollars saved, or price.
- **Deal pages** — every deal has its own page (`#/deal/<id>`) with the full verdict, the evidence, when the price was checked, and the roundup it was read in.
- **Honest signals** — the two "Routine sale" deals say so plainly (Switch 2 bundle: only $50 off, but the $80 game is effectively free; MacBook Neo: only $100 off, but it cancels Apple's June price rise).

## Where the prices come from

Each deal was read on 27 Nov 2026 in a deals roundup that names the selling store: CNN Underscored, Product Bible, The Gadgeteer, TechSpot, Inc., DealNews, DansDeals, Home Stuff Reviews, BestReviews, Pete Matheson and HiTechReports. The source of every deal is shown on its page, and the store link on each card goes to that store's own search for the product. One honest caveat is spelled out on its card: the Kindle Paperwhite's $199.99 "was" price is the newer 2026 model's price — the 2024 model launched at $159.99, so its real saving is $30. Prices move during Black Friday — the store's page is the final word.

## Run it locally

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network requests: the site is static files under `app/` and runs entirely offline.

## Hand in (make.fun)

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored `vendor/makefun-frontend.ts`.

## Entry

Built for the make.fun bounty [Build the best real Black Friday deal finder](https://make.fun/bounty/black-friday-deal-finder-01) (`black-friday-deal-finder-01`).
