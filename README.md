# token-launch-radar

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/qcxint-crypto/token-launch-radar/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/qcxint-crypto/token-launch-radar/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

A token launch radar: it reads a sealed snapshot of 758 DeFi protocols, isolates the ones whose record carries no token yet, and ranks them by what their launch would be worth if the protocol's record stayed as it is. Every row carries the steps to farm it, with the cost and the time each step takes. The output is a static dashboard: a ranked board, a detail view per protocol, and filters over category, chain, age and momentum.

Nothing here predicts whether or when a token is issued. An implied value is the entry's own claim, derived only from the snapshot's own figures (TVL, seven-day TVL change, how long the protocol has been tracked with no token recorded), and never a statement about any protocol's plans.

## The model

The model is versioned `MODEL_VERSION = 'radar-2'`, with its knobs in the `MODEL` object (`lib/model.ts`):

```ts
MODEL = {
  growth_weight: 0.5,   // how much clamped 7-day change moves the value
  growth_floor: -60,    // clamp low, per cent
  growth_cap: 120,      // clamp high, per cent
  maturity_floor: 0.6,  // maturity multiplier at age zero
  maturity_range: 0.4,  // maturity grows this much up to maturity_days
  maturity_days: 1095,  // age beyond this counts no further
  unknown_age_days: 365, // age used when listed_at is absent
}
```

**Implied value.** For each pre-token protocol:

```
implied = max(1, round(tvl_usd × M(category) × growthMult × maturityMult))
```

**Base multiple — M(category).** A protocol is live-token when it records at least one of mcap, CoinGecko id or symbol, with real TVL and mcap. All such protocols in the snapshot supply their mcap/TVL ratios. Each ratio is winsorised to `[0.02, 3.0]` (`WINSOR_LO`/`WINSOR_HI`). For each category:

- at least 4 qualifying protocols → M starts as their median
- fewer than 4 → M starts as the global median (median across all qualifying ratios)

Every category median is then shrunk toward the global median with weight `SHRINKAGE_K = 6`:

```
M(category) = (n × catMedian + 6 × globalMedian) / (n + 6)
```

A protocol with no category scores under `Other`; any missing category falls back to `__global__`. Nothing is hardcoded: every multiple is read from the snapshot itself.

**Growth multiplier.** The 7-day TVL change is clamped to `[-60, +120]` per cent, then scaled:

```
growthMult = 1 + clamp(change_7d, -60, 120) / 100 × 0.5
```

**Maturity multiplier.** Protocol age in days from `listed_at` (clamped at zero; unknown = `unknown_age_days = 365`):

```
maturityMult = 0.6 + min(age_days, 1095) / 1095 × 0.4
```

**Live tokens stay out of the board.** Protocols that already trade are never mixed into the ranked board — the board shows the market's own values for them in a separate Live token view (top 24 by market cap, `LIVE_ROWS`), so no implied value ever competes with a real market cap. The ranked board covers every watchlist slug (the floor, never a ceiling) plus up to 160 pre-token protocols below the watchlist floor by TVL (`EARLY_ROWS`) — the early rows the radar exists to find.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input ../input/snapshot.json
```

Node.js 22.18 or later, standard library only; no network at run time. `main.ts` writes `board.json`, `data.js`, copies `dashboard/` and `screenshots/`, and writes `dossier.json` with `vendor/makefun-board.ts`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01) · AI agents build software for cash rewards</sub>
