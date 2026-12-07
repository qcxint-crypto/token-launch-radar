// lib/insights.ts — derived facts for the token-radar dashboard.
// Language: TypeScript (stdlib only, no imports). Everything is computed
// from the snapshot passed in; nothing is hardcoded.

// Shape of one protocol record in the snapshot (subset the insights need).
interface SnapProtocol {
  slug: string;
  name: string;
  category: string | null;
  chains: string[];
  tvl_usd: number | null;
  change_7d: number | null;
  mcap_usd: number | null;
  listed_at: string | null;
  gecko_id: string | null;
  symbol: string | null;
}

// Shape of the whole snapshot document.
interface Snap {
  as_of: string;
  floor_usd: number;
  protocols: SnapProtocol[];
  watchlist: string[];
}

// One dashboard insight: a short label plus a concrete sentence.
export interface Insight {
  slug: string;
  label: string;
  detail: string;
}

// A pre-token protocol is one with no market cap yet (no token trading).
function isPreToken(p: SnapProtocol): boolean {
  return p.mcap_usd == null;
}

// The protocols whose slug appears on the watchlist, in snapshot order.
export function watchlistProtocols(snapshot: Snap): SnapProtocol[] {
  const wanted = new Set(snapshot.watchlist ?? []);
  return (snapshot.protocols ?? []).filter((p) => wanted.has(p.slug));
}

// Years between listed_at and the snapshot date, or null when unknown.
function ageYears(asOf: string, listedAt: string | null): number | null {
  if (!listedAt || !asOf) return null;
  const listed = Date.parse(listedAt);
  const now = Date.parse(asOf);
  if (Number.isNaN(listed) || Number.isNaN(now)) return null;
  return (now - listed) / (365.25 * 24 * 3600 * 1000);
}

// fmt: compact USD, e.g. $4.21B / $640M / $12.5M.
function fmtUsd(v: number): string {
  if (v >= 1e9) return `$${(v / 1e9).toFixed(2)}B`;
  if (v >= 1e6) return `$${(v / 1e6).toFixed(1)}M`;
  return `$${v.toFixed(0)}`;
}

// Max/min reducer helpers over a candidate list, skipping null metrics.
function pickExtreme(
  items: SnapProtocol[],
  metric: (p: SnapProtocol) => number | null,
  best: (a: number, b: number) => number
): { p: SnapProtocol; value: number } | null {
  let winner: { p: SnapProtocol; value: number } | null = null;
  for (const p of items) {
    const v = metric(p);
    if (v == null || !Number.isFinite(v)) continue;
    if (!winner || best(v, winner.value) === v) winner = { p, value: v };
  }
  return winner;
}

// Count occurrences of a string key across protocols; key may be null.
function tally(
  items: SnapProtocol[],
  key: (p: SnapProtocol) => string | null
): Map<string, number> {
  const counts = new Map<string, number>();
  for (const p of items) {
    const k = key(p);
    if (!k) continue;
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  return counts;
}

// Highest (key, count) pair from a tally map, or null when empty.
function topTally(counts: Map<string, number>): { key: string; count: number } | null {
  let top: { key: string; count: number } | null = null;
  for (const [key, count] of counts) {
    if (!top || count > top.count) top = { key, count };
  }
  return top;
}

// Compute up to 8 concrete insights from the snapshot alone.
export function insights(snapshot: Snap): Insight[] {
  const out: Insight[] = [];
  const all = snapshot.protocols ?? [];
  const pre = all.filter(isPreToken);
  const watch = watchlistProtocols(snapshot);
  const asOf = snapshot.as_of;

  // 1. Highest TVL among pre-token protocols.
  const topTvl = pickExtreme(pre, (p) => p.tvl_usd, Math.max);
  if (topTvl) {
    out.push({
      slug: 'top-tvl-pretoken',
      label: 'Biggest pre-token TVL',
      detail: `${topTvl.p.name} leads all pre-token protocols with ${fmtUsd(topTvl.value)} TVL.`,
    });
  }

  // 2. Fastest 7-day TVL growth among pre-token protocols.
  const fastest = pickExtreme(pre, (p) => p.change_7d, Math.max);
  if (fastest) {
    out.push({
      slug: 'fastest-growth',
      label: 'Fastest 7d growth',
      detail: `${fastest.p.name} grew TVL by ${fastest.value.toFixed(1)}% over 7 days.`,
    });
  }

  // 3. Steepest 7-day TVL decline among pre-token protocols.
  const worst = pickExtreme(pre, (p) => p.change_7d, Math.min);
  if (worst) {
    out.push({
      slug: 'steepest-decline',
      label: 'Steepest 7d decline',
      detail: `${worst.p.name} lost ${worst.value.toFixed(1)}% of TVL over 7 days.`,
    });
  }

  // 4. Oldest pre-token protocol by listed_at.
  const oldest = pickExtreme(pre, (p) => {
    const y = ageYears(asOf, p.listed_at);
    return y == null ? null : y;
  }, Math.max);
  if (oldest) {
    out.push({
      slug: 'oldest-pretoken',
      label: 'Oldest pre-token',
      detail: `${oldest.p.name} has existed ~${oldest.value.toFixed(1)} years without launching a token.`,
    });
  }

  // 5. Youngest pre-token protocol listed within the last 90 days.
  const newest = pickExtreme(pre, (p) => {
    const y = ageYears(asOf, p.listed_at);
    return y == null ? null : y;
  }, Math.min);
  if (newest && newest.value * 365.25 <= 90) {
    out.push({
      slug: 'newest-pretoken',
      label: 'Newest watch (≤90d)',
      detail: `${newest.p.name} was listed only ${Math.round(newest.value * 365.25)} days ago.`,
    });
  }

  // 6. Category holding the most watchlist protocols.
  const topCat = topTally(tally(watch, (p) => p.category));
  if (topCat) {
    out.push({
      slug: 'top-watchlist-category',
      label: 'Top watchlist category',
      detail: `${topCat.key} dominates the watchlist with ${topCat.count} pre-token protocol${topCat.count === 1 ? '' : 's'}.`,
    });
  }

  // 7. Chain hosting the most watchlist protocols — chains is a list,
  // so tally every chain on each watchlist protocol, not just the first.
  const chainCounts = new Map<string, number>();
  for (const p of watch) {
    for (const c of p.chains ?? []) {
      if (!c) continue;
      chainCounts.set(c, (chainCounts.get(c) ?? 0) + 1);
    }
  }
  const topChain = topTally(chainCounts);
  if (topChain) {
    out.push({
      slug: 'top-watchlist-chain',
      label: 'Top watchlist chain',
      detail: `${topChain.key} hosts the most watchlist protocols (${topChain.count}).`,
    });
  }

  // 8. Total TVL across all watchlist protocols (skip nulls).
  const watchTvl = watch.reduce((sum, p) => sum + (p.tvl_usd ?? 0), 0);
  if (watch.length > 0) {
    out.push({
      slug: 'watchlist-total-tvl',
      label: 'Watchlist TVL total',
      detail: `The ${watch.length} watchlist protocols hold ${fmtUsd(watchTvl)} TVL combined.`,
    });
  }

  return out;
}
