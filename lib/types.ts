export type Scenario = 1.5 | 2.0 | 4.0;
export type Horizon = 2035 | 2055 | 2075;

export interface Region {
  id: string;
  name: string;
  country: string;
  iso2: string;
  lat: number;
  lon: number;
  role: "origin" | "destination" | "both";

  population: number;
  gdpPerCapita: number;
  governance: number;

  baselineTempC: number;
  coastalElevationM: number;
  aridityIndex: number;
  agriDependence: number;

  diasporaScore?: number;
  hostCapacity?: number;

  borderFriction?: Record<string, number>;
  language?: string;
}

export interface ClimateImpact {
  regionId: string;
  warmingDelta: number;
  projectedTempC: number;
  slrMeters: number;
  heatStressDays: number;
  cropYieldLoss: number;
  habitabilityScore: number;
}

export interface VulnerabilityScore {
  regionId: string;
  hazard: number;
  exposure: number;
  susceptibility: number;
  adaptiveCapacity: number;
  composite: number;
  forcedDisplacementRate: number;
}

export interface DisplacementForecast {
  regionId: string;
  region: string;
  iso2: string;
  population: number;
  habitability: number;
  vulnerability: number;
  forcedDisplaced: number;
  adaptiveAtRisk: number;
  totalAtRisk: number;
}

export interface MigrationFlow {
  originId: string;
  destinationId: string;
  origin: string;
  destination: string;
  flow: number;
  share: number;
  crossBorder: boolean;
  distanceKm: number;
}

export interface InfraCostBreakdown {
  housing: number;
  water: number;
  energy: number;
  health: number;
  education: number;
  jobs: number;
  total: number;
  perCapita: number;
}

export interface ReceivingDemand {
  destinationId: string;
  destination: string;
  arrivals: number;
  fromOrigins: { origin: string; flow: number }[];
  cost: InfraCostBreakdown;
  crisisCost: number;
  savingsVsCrisis: number;
}

export interface ScenarioResult {
  scenario: Scenario;
  horizon: Horizon;
  warmingC: number;
  globalSLRm: number;

  impacts: ClimateImpact[];
  vulnerability: VulnerabilityScore[];
  displacement: DisplacementForecast[];
  flows: MigrationFlow[];
  receiving: ReceivingDemand[];

  totals: {
    forcedDisplaced: number;
    totalAtRisk: number;
    capitalRequired: number;
    crisisCounterfactual: number;
    savings: number;
    crossBorderShare: number;
    topReceivingCount: number;
  };

  meta: {
    computedAtIso: string;
    algorithm: string;
    confidence: { ensembleAgreement: number; calibrationRMSE: number; outSampleR2: number };
  };
}
