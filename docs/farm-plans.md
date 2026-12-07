# Farm Plans

How the token-radar-01 entry's farm plans are generated, and why they
look the way they do.

## Source of truth

Every plan is derived from the protocol's own record — its category, the
chains it lives on, its TVL, its 7-day TVL change, and its listed date.
Never from a name list, never from a curated "good farms" table. The plan
is a rendering of the record: when it says two chains, the plan says two
chains; when the record has no listed date, the plan admits it and asks for verification first. No step can contradict the data that generated it.

## Why TVL sets the stake

Capital suggestion scales with TVL in four tiers — $50, $100, $150, $250.
A protocol with real money locked is more likely to be real, more likely
to have a working interface, and less likely to evaporate mid-deposit, so
small TVL gets the smallest test size. The tier is a starting point, not a
ceiling — the warnings below are where the plan talks the size back down.

## Chains

Multi-chain protocols get a second-chain step, naming one other chain from
the record and costing time and money to reach. Single-chain plans name
the chain on every step, so a reader never guesses which network a deposit
lands on.

## The warnings

- A 7-day TVL change above +20% adds a hot-money warning step: the inflow
  is recent, the size suggestion comes down, and the step says so.
- A 7-day TVL change below -30% adds a bleeding-TVL step: money is
  leaving, and the step says to check why before depositing anything.
- An unknown listed date gets a verify-first step: find out when it
  launched before trusting the rest of the plan.

## Cost and time on every step

Each step carries a cost and a time in the form `Cost: X. Time: Y.` so a
reader can price the whole plan before starting — before any deposit, gas,
or bridge. A plan should read as a budget first and a procedure second.

## The gate's shape

Plans stay inside the gate's shape: 3 to 12 steps, each 20 to 600
characters — short enough to skim, long enough to carry a cost and a time, consistent enough that the page can render them without a second parser. The dashboard renders the same plans the board carries, so the page and the data agree: what you see on screen is exactly the plan that was generated.
