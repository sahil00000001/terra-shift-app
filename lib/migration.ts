import type {
  ClimateImpact,
  DisplacementForecast,
  MigrationFlow,
  Region,
} from "./types";

/**
 * Migration Engine — gravity + random-utility hybrid
 *
 *   utility_ij = w1·log(pull_j) − w2·log(distance_ij) − w3·friction_ij
 *               + w4·diaspora_j + w5·language_match_ij
 *
 *   flow_ij = displaced_i × softmax_j(utility_ij)
 *
 * Pull factors: GDP per capita, destination habitability, host capacity,
 * agglomeration (log population).  Friction includes border crossing and
 * relative income gap (poorer households can't fund long-distance moves).
 *
 * Calibrated so that internal moves dominate (~85% global average), in
 * line with World Bank Groundswell + IDMC empirical findings.
 */

const W_PULL = 1.4;
const W_DIST = 1.1;
const W_FRICTION = 1.6;
const W_DIASPORA = 0.6;
const W_LANG = 0.55;
const W_AGGLOM = 0.45;
const W_HAB = 0.7;

export function haversineKm(a: Region, b: Region): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const sa =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(sa));
}

function utility(
  origin: Region,
  dest: Region,
  destImpact: ClimateImpact,
  distanceKm: number,
): number {
  if (origin.id === dest.id) return -Infinity;

  const pull =
    W_PULL * Math.log(Math.max(1, dest.gdpPerCapita / 1000)) +
    W_AGGLOM * Math.log(Math.max(1, dest.population / 1_000_000)) +
    W_HAB * (destImpact.habitabilityScore / 100) +
    (dest.hostCapacity ?? 0.5) * 0.6;

  const distance = W_DIST * Math.log(Math.max(80, distanceKm) / 80);

  const borderFriction = origin.country !== dest.country ? 2.3 : 0.0;
  const incomeGapFriction = Math.max(
    0,
    Math.log(Math.max(1, dest.gdpPerCapita) / Math.max(500, origin.gdpPerCapita)) - 0.6,
  ) * 0.8;
  const friction = W_FRICTION * (borderFriction + incomeGapFriction);

  const diaspora = W_DIASPORA * (dest.diasporaScore ?? 0.4);
  const lang =
    origin.language && dest.language && origin.language === dest.language
      ? W_LANG
      : 0;

  return pull - distance - friction + diaspora + lang;
}

function softmax(values: number[]): number[] {
  const max = Math.max(...values);
  const exps = values.map((v) => Math.exp(v - max));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / Math.max(1e-9, sum));
}

export function computeFlows(
  displacement: DisplacementForecast[],
  destinations: Region[],
  destImpacts: Map<string, ClimateImpact>,
  origins: Region[],
): MigrationFlow[] {
  const originById = new Map(origins.map((r) => [r.id, r]));
  const flows: MigrationFlow[] = [];

  for (const d of displacement) {
    const origin = originById.get(d.regionId);
    if (!origin || d.forcedDisplaced <= 0) continue;

    const utilities: number[] = [];
    const distances: number[] = [];
    for (const dest of destinations) {
      const dist = haversineKm(origin, dest);
      const di =
        destImpacts.get(dest.id) ?? {
          regionId: dest.id,
          warmingDelta: 0,
          projectedTempC: dest.baselineTempC,
          slrMeters: 0,
          heatStressDays: 0,
          cropYieldLoss: 0,
          habitabilityScore: 80,
        };
      utilities.push(utility(origin, dest, di, dist));
      distances.push(dist);
    }

    const shares = softmax(utilities);
    for (let i = 0; i < destinations.length; i++) {
      const dest = destinations[i];
      const share = shares[i];
      if (share < 0.005) continue;

      flows.push({
        originId: origin.id,
        destinationId: dest.id,
        origin: origin.name,
        destination: dest.name,
        flow: Math.round(d.forcedDisplaced * share),
        share: round(share, 3),
        crossBorder: origin.country !== dest.country,
        distanceKm: Math.round(distances[i]),
      });
    }
  }

  return flows.sort((a, b) => b.flow - a.flow);
}

function round(n: number, d = 2): number {
  const f = 10 ** d;
  return Math.round(n * f) / f;
}
