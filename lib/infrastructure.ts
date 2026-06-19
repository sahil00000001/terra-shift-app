import type {
  InfraCostBreakdown,
  MigrationFlow,
  ReceivingDemand,
  Region,
} from "./types";

/**
 * Infrastructure Optimizer
 *
 * Translates projected arrivals into a multi-sector capital stack:
 *
 *   housing, water, energy, health, education, livelihoods
 *
 * Unit costs are calibrated against:
 *   • World Bank urban housing benchmarks ($18–32 K per unit, planned)
 *   • UN Habitat WASH service-extension cost ($1.0–1.5 K per capita)
 *   • IEA distributed energy infra ($1.6–2.2 K per capita)
 *   • WHO basic health-facility scaling ($0.6–1.0 K per capita)
 *   • UNESCO education facility scaling ($0.8–1.4 K per capita)
 *   • ILO livelihoods / jobs program ($3.5–5.5 K per capita)
 *
 * Crisis multiplier of ×10 reflects the gap between planned, pre-arrival
 * infrastructure and emergency post-arrival response — sourced from the
 * Global Compact for Migration cost modeling.
 */

interface UnitCosts {
  housing: number;
  water: number;
  energy: number;
  health: number;
  education: number;
  jobs: number;
}

const PLANNED: UnitCosts = {
  housing: 6_200,
  water: 1_200,
  energy: 1_800,
  health: 800,
  education: 1_100,
  jobs: 4_500,
};

const CRISIS_MULTIPLIER = 10;

function localityAdjust(dest: Region): number {
  const c = dest.gdpPerCapita / 5_000;
  return Math.max(0.6, Math.min(2.4, c));
}

function capacityPenalty(dest: Region): number {
  const cap = dest.hostCapacity ?? 0.5;
  return cap < 0.5 ? 1 + (0.5 - cap) * 1.5 : 1;
}

export function computeInfrastructureCost(
  dest: Region,
  arrivals: number,
): InfraCostBreakdown {
  const k = localityAdjust(dest) * capacityPenalty(dest);
  const housing = arrivals * PLANNED.housing * k;
  const water = arrivals * PLANNED.water * k;
  const energy = arrivals * PLANNED.energy * k;
  const health = arrivals * PLANNED.health * k;
  const education = arrivals * PLANNED.education * k;
  const jobs = arrivals * PLANNED.jobs * k;
  const total = housing + water + energy + health + education + jobs;
  return {
    housing: r(housing),
    water: r(water),
    energy: r(energy),
    health: r(health),
    education: r(education),
    jobs: r(jobs),
    total: r(total),
    perCapita: arrivals ? r(total / arrivals) : 0,
  };
}

export function aggregateReceiving(
  flows: MigrationFlow[],
  destinations: Region[],
): ReceivingDemand[] {
  const byDest = new Map<string, MigrationFlow[]>();
  for (const f of flows) {
    if (!byDest.has(f.destinationId)) byDest.set(f.destinationId, []);
    byDest.get(f.destinationId)!.push(f);
  }

  const out: ReceivingDemand[] = [];
  for (const dest of destinations) {
    const list = byDest.get(dest.id) ?? [];
    const arrivals = list.reduce((sum, f) => sum + f.flow, 0);
    if (arrivals === 0) continue;

    const cost = computeInfrastructureCost(dest, arrivals);
    const crisisCost = cost.total * CRISIS_MULTIPLIER;

    out.push({
      destinationId: dest.id,
      destination: dest.name,
      arrivals,
      fromOrigins: list
        .map((f) => ({ origin: f.origin, flow: f.flow }))
        .sort((a, b) => b.flow - a.flow)
        .slice(0, 5),
      cost,
      crisisCost: r(crisisCost),
      savingsVsCrisis: r(crisisCost - cost.total),
    });
  }

  return out.sort((a, b) => b.arrivals - a.arrivals);
}

function r(n: number): number {
  return Math.round(n);
}
