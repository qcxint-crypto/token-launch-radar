# Changelog

## 0.2.0 — radar-2 model (current)

- Category-derived base multiples (median mcap/TVL per category, winsorised [0.02, 3.0], shrunk to global median K=6) replace the flat 0.25 multiple.
- Farm plans now vary by TVL, chain count, 7-day TVL change and protocol age.
- A Snapshot insights strip on the dashboard states eight facts computed from the snapshot.
- main.ts refuses a snapshot that yields no usable base multiple; the run log names the model and the top multiple.
- README and STRATEGY.md document the model and its limits.

## 0.1.0 — starter

- Initial entry from the make.fun starter: flat 0.25 base multiple, farm plans in six steps, three screenshots.
