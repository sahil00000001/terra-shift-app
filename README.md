# TERRA·SHIFT — Climate Migration Intelligence Platform

A Next.js 14 (App Router) application that models climate-driven displacement,
projects migration flows, and computes infrastructure investment for receiving
cities — under 1.5°C / 2°C / 4°C scenarios across 10/30/50-year horizons.

## Quick start

```bash
cd terra-shift-app
npm install
npm run dev
```

Open http://localhost:3000

## Pages

| route             | what it does                                                    |
|-------------------|-----------------------------------------------------------------|
| `/`               | Landing — problem framing, live teaser, solution comparison.    |
| `/algorithms`     | Live, server-computed walkthrough of all four algorithms.       |
| `/architecture`   | Six-layer hybrid system design + delivery roadmap.              |
| `/cockpit`        | **Interactive client-side scenario engine.** Pick scenario × horizon, all results recompute. |
| `/api/scenario`   | `GET ?scenario=2.0&horizon=2055` — full pipeline JSON.          |
| `/api/regions`    | `GET` — region inventory.                                       |

## The algorithm pipeline

`lib/scenario.ts` orchestrates four modules:

1. **`lib/climate.ts`** — Climate impact engine.
   `habitability = 100 − heatPenalty − slrPenalty − waterPenalty − cropPenalty`
   - Warming follows a saturating exponential `scn · (1 − e^(−Δy/60))`.
   - SLR blends linear thermal expansion + quadratic ice-sheet term.

2. **`lib/vulnerability.ts`** — INFORM-CRI composite + logistic displacement rate.
   `composite = ∛(hazard · exposure · susceptibility) / adaptiveCapacity`
   `forcedRate = min(0.35·hazard + 0.05, logistic((composite − 0.45) · 3.2))`

3. **`lib/migration.ts`** — Gravity + random-utility hybrid.
   `flow_ij = displaced_i × softmax_j( utility(i, j) )`
   Eight terms: GDP pull, agglomeration, habitability, diaspora, language,
   distance, border friction, income-gap friction.

4. **`lib/infrastructure.ts`** — Per-sector cost optimizer.
   Unit costs from World Bank / UN Habitat / IEA / WHO / UNESCO / ILO sources,
   adjusted by local GDP and host capacity. Crisis counterfactual = planned × 10.

## Data

`lib/regions.ts` ships 25 seed regions (12 origin + 13 destination) covering the
11 priority nations from the problem statement. Replace with PostGIS or live
ingest from CMIP6/SEDAC/WorldPop in production.

## Why this design

Five candidate architectures scored on `/`:

| code     | approach              | score |
|----------|-----------------------|-------|
| A        | Climate-first cascade | 63.5  |
| B        | ML-first predictor    | 51.0  |
| C        | Pure ABM              | 63.5  |
| **D**    | **Hybrid pipeline**   | **87.5** |
| E        | System dynamics       | 63.5  |

The hybrid (D) is what this codebase implements.

## Tech

- Next.js 14 (App Router) + React 18 + TypeScript
- Tailwind CSS for styling
- All algorithms are pure TypeScript — no Python sidecar, no external services
- API routes serve as the Express alternative (same surface, edge-deployable)
- Cockpit recomputes the full pipeline client-side on every control change
