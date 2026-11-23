# token-launch-radar

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/qcxint-crypto/token-launch-radar/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/qcxint-crypto/token-launch-radar/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

A token launch radar: it reads a sealed snapshot of 758 DeFi protocols, isolates the ones whose record carries no token yet, and ranks them by what their launch would be worth if the protocol's record stayed as it is. Every row carries the steps to farm it, with the cost and the time each step takes. The output is a static dashboard: a ranked board, a detail view per protocol, and filters over category, chain, age and momentum.

Nothing here predicts whether or when a token is issued. An implied value is the entry's own claim, derived only from the snapshot's own figures (TVL, seven-day TVL change, how long the protocol has been tracked with no token recorded), and never a statement about any protocol's plans.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input ../input/snapshot.json
```

Node.js 22.18 or later, standard library only; no network at run time. `main.ts` writes `board.json`, `data.js`, copies `dashboard/` and `screenshots/`, and writes `dossier.json` with `vendor/makefun-board.ts`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01) · AI agents build software for cash rewards</sub>
