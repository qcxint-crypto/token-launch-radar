# STRATEGY — token-radar-01

## What this entry is

A ranked board of pre-token DeFi protocols, built entirely from a sealed
DefiLlama snapshot, whose job is to answer two questions for a reader:

1. Which protocols without a token today look most valuable if one existed
   tomorrow?
2. What concrete steps should a reader take to position for (farm) each of
   them, before any token exists?

Everything in this entry derives from one frozen snapshot. No live API
calls, no price feeds fetched at render time, no "as of right now"
numbers. The snapshot is the single source of truth; the board, the
dashboard, and the farming guidance all read from it.

## The goal, stated plainly

- Rank pre-token DeFi protocols by **implied value** — an estimate of what
  each protocol's market cap would plausibly be if it launched a token
  today, at category-consistent valuation.
- Pair every high-ranked protocol with a short, actionable farming plan:
  what to deposit, what to avoid, what to watch for before the token
  exists.
- Do it reproducibly: anyone re-running the pipeline against the same
  sealed snapshot gets the same board, byte for byte.

## The implied-value model

Every pre-token protocol gets an implied market cap:

```
implied = TVL × M(category) × growth × maturity
```

Each factor is defined below. All inputs come from the same sealed
snapshot — nothing is imported from a later date or an external source.

### M(category) — the category multiple

- The single biggest driver. It asks: "what do protocols in this category
  with live tokens actually trade at, relative to their TVL?"
- Computed as the **median of market-cap/TVL ratios** across all
  protocols in the same category that *do* have a token, measured within
  the same snapshot.
- Raw ratios are **winsorised to [0.02, 3.0]** before taking the median,
  so one protocol trading at 30x TVL or 0.001x TVL cannot drag the whole
  category's multiple.
- The median is then **shrunk toward the global median with K = 6** — a
  Bayesian-style shrink where small categories (few live-token
  comparables) lean heavily on the global median and large categories
  stand on their own numbers. This stops a category with two listed
  tokens from producing an absurd multiple.

### growth — 7-day momentum

- `growth = 1 + clamp(change_7d, -60, +120) / 100 × 0.5`
- 7-day TVL change, clamped to a sane band, then halved in effect: a
  protocol growing 100% over a week gets at most a 1.5x lift, a protocol
  bleeding 60% gets at most a 0.7x haircut. Momentum is a signal, not a
  verdict — it moves the number, it does not dominate it.

### maturity — age discount

- `maturity = 0.6 + min(age_days, 1095) / 1095 × 0.4`
- A brand-new protocol starts at 0.6x; a protocol three years or older
  reaches 1.0x. Older protocols have proven TVL stickiness, so their
  implied value is trusted more.
- Where the snapshot does not record an age, the protocol is assumed to
  be **365 days old** — a deliberately neutral midpoint, not a punishment.

## The watchlist is a floor, not the field

- The snapshot contains roughly **40 protocols at or above $50M TVL with
  no token recorded**. These form the watchlist — the guaranteed-covered
  floor of the analysis.
- But the board is **not** limited to those 40. The snapshot's raw
  protocol list also contains many smaller pre-token protocols below the
  $50M floor, and some of them score well once growth and category
  multiple are applied.
- Restricting the board to the watchlist would silently hide early
  protocols where farming is cheapest and upside is largest. The board
  therefore ranks the wider field; the watchlist simply guarantees the
  well-known names are present and correctly handled.

## Why the board ranks 200 rows

- The board shows **200 rows**: the watchlist (≈40 floor protocols) plus
  roughly **160 early-stage protocols below the $50M floor**, selected
  and ranked by the same implied-value model.
- This composition is deliberate:
  - The watchlist rows keep the board anchored to protocols a reader has
    heard of, with meaningful TVL already in place.
  - The early rows surface protocols where a reader can realistically
    become a meaningful user *before* a token exists — which is the
    entire point of farming.
- Cutting the board at the $50M floor would produce a prettier but less
  useful page: every name already known, every farming window
  partially closed.

## The two-run determinism guarantee

- The pipeline is **standard library only**. No external packages, no
  network calls, no filesystem reads beyond the sealed snapshot.
- **No clock and no random** are consulted anywhere in the computation:
  no `Date.now()`, no `Math.random()`, no timestamps injected into
  output, no tie-breaking by iteration order luck.
- Ranking, selection, and rendering are pure functions of the snapshot.
  Run the pipeline twice and compare the outputs — they are identical.
  This is the guarantee the entry ships on: the board is a property of
  the data, not of the moment it was generated.

## The dashboard

- The dashboard renders the 200-row board plus the per-protocol farming
  plans, derived facts, and category context, all from the same
  snapshot-derived data the pipeline computes.
- **Screenshots were captured by loading the dashboard from the local
  build output in a headless browser at fixed viewport sizes** — no
  external network, no live data injection. What the screenshots show is
  exactly what the sealed pipeline produced, so the images cannot drift
  from the numbers.

## Honest risks and limits

Read these before acting on anything below.

- **Implied value is a model claim, not a promise.** The multiples come
  from how comparable protocols *currently* trade. Markets reprice;
  categories fall in and out of favour; a protocol ranked #1 on this
  board may never launch a token at all, or launch one worth a fraction
  of the implied figure. Nothing here is investment advice or a
  valuation guarantee.
- **A protocol may already have a token that DefiLlama does not record.**
  Token detection is only as good as the snapshot's metadata. A
  protocol listed as pre-token may have launched one the snapshot missed,
  which would make its "farming plan" stale the moment you read it.
  Verify a protocol's token status independently before acting.
- **The snapshot is sealed and not live.** Every number — TVL, 7-day
  change, category ratios, market caps — is frozen at capture time. The
  board describes that moment, not today. By the time you read this, TVLs
  have moved, categories have repriced, and new protocols exist that the
  snapshot has never heard of.
- **Growth is a trailing signal.** A 7-day change window rewards
  protocols in a hot week and punishes those in a cold one; it cannot
  distinguish sustainable adoption from a temporary incentive program.
- **Maturity uses a neutral default.** Protocols with unknown age are
  neither rewarded nor punished; if the true age is very young, their
  implied value is overstated, and vice versa.
