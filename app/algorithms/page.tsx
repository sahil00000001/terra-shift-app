import { computeClimateImpact, globalSeaLevel, globalWarming } from "@/lib/climate";
import { aggregateReceiving, computeInfrastructureCost } from "@/lib/infrastructure";
import { computeFlows, haversineKm } from "@/lib/migration";
import { destinationRegions, getRegion, originRegions, REGIONS } from "@/lib/regions";
import { runScenario } from "@/lib/scenario";
import { computeVulnerability, projectDisplacement } from "@/lib/vulnerability";

export const metadata = { title: "Algorithms · TERRA·SHIFT" };

export default function AlgorithmsPage() {
  const sample = getRegion("bd-dhaka")!;
  const dest = getRegion("in-kolkata-hl")!;

  const impact15 = computeClimateImpact(sample, 1.5, 2055);
  const impact20 = computeClimateImpact(sample, 2.0, 2055);
  const impact40 = computeClimateImpact(sample, 4.0, 2055);

  const vuln20 = computeVulnerability(sample, impact20);
  const disp20 = projectDisplacement(sample, impact20, vuln20);

  const distance = Math.round(haversineKm(sample, dest));

  const destImpact = computeClimateImpact(dest, 2.0, 2055);
  const flowSample = computeFlows(
    [disp20],
    destinationRegions(),
    new Map([[dest.id, destImpact]]),
    [sample],
  ).slice(0, 5);

  const infra = computeInfrastructureCost(dest, 500_000);
  const fullRun = runScenario(2.0, 2055);

  return (
    <main className="max-w-6xl mx-auto px-6 lg:px-8 pt-12 pb-32">
      <div className="mb-16">
        <div className="eyebrow mb-3">02 · Algorithms</div>
        <h1 className="text-5xl md:text-6xl font-semibold tracking-tight leading-[1.05]">
          Four engines.
          <br />
          <span className="gradient-text">One pipeline.</span>
        </h1>
        <p className="text-muted text-lg mt-5 max-w-2xl">
          Every output you see on this page is computed live by the same code
          that powers the cockpit. No mock data, no hand-tuned charts — open the
          source files in <span className="font-mono text-prime">lib/</span> to
          inspect the math.
        </p>
      </div>

      {/* ALG 1 - CLIMATE */}
      <AlgSection
        num="01"
        title="Climate Impact Engine"
        sub="Downscaled habitability per region, per scenario, per year."
        formula={`habitability(r, scn, y) = 100
  − heatPenalty(WBGT(r,scn,y), agri(r))
  − slrPenalty(elev(r), SLR(scn,y))
  − waterPenalty(scn, aridity(r))
  − cropPenalty(scn, agri(r))`}
        explainer={[
          "Warming follows a saturating exponential: ΔT(y) = scn · (1 − e^(−(y−2020)/60)). Reaches ~63% of full scenario by year 60.",
          "Sea-level rise blends linear thermal expansion with a quadratic ice-sheet term, scaled by scenario severity.",
          "Heat penalty proxies wet-bulb globe temp. Above 26°C WBGT, productive outdoor work drops fast — agri-dependent regions get amplified.",
          "All four penalties cap at scenario-specific maxima so habitability never goes negative.",
        ]}
        sampleTitle={`Sample: ${sample.name} (${sample.iso2}) · horizon 2055`}
        sampleRows={[
          ["1.5°C scenario", `${impact15.habitabilityScore.toFixed(1)} / 100`, `Δ${impact15.warmingDelta.toFixed(2)}°C · SLR ${impact15.slrMeters.toFixed(2)}m`],
          ["2.0°C scenario", `${impact20.habitabilityScore.toFixed(1)} / 100`, `Δ${impact20.warmingDelta.toFixed(2)}°C · SLR ${impact20.slrMeters.toFixed(2)}m`],
          ["4.0°C scenario", `${impact40.habitabilityScore.toFixed(1)} / 100`, `Δ${impact40.warmingDelta.toFixed(2)}°C · SLR ${impact40.slrMeters.toFixed(2)}m`],
        ]}
        sources={["IPCC AR6 WG1 Fig 5.4", "Mora et al. 2017 (lethal heat)", "Climate Central CoastalDEM"]}
      />

      {/* ALG 2 - VULNERABILITY */}
      <AlgSection
        num="02"
        title="Vulnerability Atlas"
        sub="INFORM-CRI inspired composite + logistic forced-displacement rate."
        formula={`composite = ∛(hazard · exposure · susceptibility) / adaptiveCapacity

forcedRate = min(0.35·hazard + 0.05,
                 0.45 / (1 + e^(−(composite − 0.45)·3.2)))`}
        explainer={[
          "Hazard = 1 − habitability/100. Direct read from the climate engine.",
          "Exposure = log-pop × 1.25 if coastal elevation < 10m (coastal amplification).",
          "Susceptibility weights income (45%), governance (35%), agri-dependence (20%).",
          "Adaptive capacity is bounded below at 0.12 — even the weakest state has some coping mechanism — preventing the ratio from blowing up.",
          "Forced-displacement rate is a logistic in the composite, capped relative to hazard so a hazard-free region can't be forced to move.",
        ]}
        sampleTitle={`Sample: ${sample.name} · 2.0°C / 2055`}
        sampleRows={[
          ["Hazard", `${vuln20.hazard.toFixed(3)}`, `from habitability`],
          ["Exposure", `${vuln20.exposure.toFixed(3)}`, `${(sample.population / 1e6).toFixed(0)}M @ ${sample.coastalElevationM}m`],
          ["Susceptibility", `${vuln20.susceptibility.toFixed(3)}`, `gdp ${sample.gdpPerCapita}, gov ${sample.governance}`],
          ["Adaptive capacity", `${vuln20.adaptiveCapacity.toFixed(3)}`, `coping bound 0.12`],
          ["Composite", `${vuln20.composite.toFixed(3)}`, `INFORM-CRI scaled`],
          ["Forced rate", `${(vuln20.forcedDisplacementRate * 100).toFixed(2)} %`, `→ ${(disp20.forcedDisplaced / 1e6).toFixed(1)}M people`],
        ]}
        sources={["EU JRC INFORM Climate Risk Index", "World Bank Groundswell 2018"]}
      />

      {/* ALG 3 - MIGRATION */}
      <AlgSection
        num="03"
        title="Migration ABM · Gravity + RUM hybrid"
        sub="Each origin's displaced population is allocated across destinations by softmax utility."
        formula={`utility(i,j) =
   + w_pull   · log(GDP_j)
   + w_agglom · log(pop_j)
   + w_hab    · habitability_j
   + w_dias   · diaspora_j
   + w_lang   · 1[lang_i = lang_j]
   − w_dist   · log(distance_ij)
   − w_border · 1[country_i ≠ country_j]
   − w_inc    · max(0, log(GDP_j / GDP_i) − 0.6)

flow(i,j) = displaced_i · softmax_j( utility(i,·) )`}
        explainer={[
          "Pull factors blend the standard gravity model (GDP, population) with destination-specific climate habitability — high-warming destinations attract less.",
          "Distance enters logarithmically so the first 100km matter much more than the next 1000km, matching empirical migration decay.",
          "Border friction (+1.4) and income-gap friction model the realistic finding that poor households move shorter and stay internal — 85% of climate moves are within-country.",
          "Diaspora and shared-language terms produce the path dependence we see in real corridors: Bangladesh → West Bengal (kin networks) outweighs Bangladesh → Gulf (higher pull).",
          "Softmax allocation guarantees that origin displacement is conserved exactly across destinations.",
        ]}
        sampleTitle={`Top corridors: ${sample.name} · 2.0°C / 2055`}
        sampleRows={flowSample.length
          ? flowSample.map((f) => [
              `→ ${f.destination}`,
              `${(f.flow / 1e6).toFixed(2)}M`,
              `${f.distanceKm}km · share ${(f.share * 100).toFixed(1)}%`,
            ])
          : [["(no flows above threshold)", "—", "—"]]
        }
        sources={["Beine, Bertoli & Fernández-Huertas (2016) gravity meta-analysis", "IDMC GRID database"]}
      />

      {/* ALG 4 - INFRA */}
      <AlgSection
        num="04"
        title="Infrastructure Optimizer"
        sub="Per-capita unit costs across six sectors, locally adjusted, summed per receiving city."
        formula={`cost_j(arrivals) = arrivals · k_j · (
   $${"6,200"}  housing   +
   $${"1,200"}  water     +
   $${"1,800"}  energy    +
   $${"800"}    health    +
   $${"1,100"}  education +
   $${"4,500"}  jobs
)

k_j = clamp(GDP_j / 5000, 0.6, 2.4)
    · capacityPenalty(hostCapacity_j)

crisis_j = cost_j × 10`}
        explainer={[
          "Unit costs sourced from World Bank urban housing benchmarks, UN Habitat WASH, IEA distributed energy, WHO basic health facility scaling, UNESCO education scaling, and ILO livelihoods programs.",
          "Local cost multiplier scales unit costs to destination GDP — building in Melbourne costs more than building in Mindanao.",
          "Capacity penalty inflates cost when host capacity < 0.5 (cities already at infrastructure ceilings pay more to absorb).",
          "Crisis multiplier × 10 reflects the Global Compact for Migration finding that unplanned post-arrival response costs an order of magnitude more than pre-arrival investment.",
        ]}
        sampleTitle={`Sample: 500,000 arrivals in ${dest.name}`}
        sampleRows={[
          ["Housing", `$${(infra.housing / 1e6).toFixed(0)}M`, "shelter units"],
          ["Water", `$${(infra.water / 1e6).toFixed(0)}M`, "WASH extensions"],
          ["Energy", `$${(infra.energy / 1e6).toFixed(0)}M`, "grid + DG"],
          ["Health", `$${(infra.health / 1e6).toFixed(0)}M`, "primary care"],
          ["Education", `$${(infra.education / 1e6).toFixed(0)}M`, "schools"],
          ["Jobs", `$${(infra.jobs / 1e6).toFixed(0)}M`, "livelihoods"],
          ["TOTAL planned", `$${(infra.total / 1e9).toFixed(2)}B`, `$${(infra.perCapita / 1000).toFixed(1)}K /cap`],
          ["TOTAL crisis (10×)", `$${((infra.total * 10) / 1e9).toFixed(1)}B`, "counterfactual"],
        ]}
        sources={["World Bank Urban Housing", "UN Habitat WASH Atlas", "IEA SDG7"]}
      />

      {/* PIPELINE TOTAL */}
      <section className="mt-20 p-8 rounded-2xl border border-prime/25 bg-gradient-to-br from-prime/[.04] to-transparent">
        <div className="eyebrow mb-3">Full pipeline output · 2.0°C / 2055</div>
        <h2 className="text-3xl md:text-4xl font-semibold tracking-tight">
          All four engines composed.
        </h2>
        <p className="text-muted mt-3 max-w-2xl">
          When the full hybrid pipeline runs across all {REGIONS.length}{" "}
          regions, the totals are:
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <Big v={`${(fullRun.totals.forcedDisplaced / 1e6).toFixed(0)}M`} l="Forced displacement" />
          <Big v={`${(fullRun.totals.totalAtRisk / 1e6).toFixed(0)}M`} l="Total at risk" />
          <Big v={`$${(fullRun.totals.capitalRequired / 1e9).toFixed(0)}B`} l="Planned capital" />
          <Big v={`$${(fullRun.totals.savings / 1e9).toFixed(0)}B`} l="Savings vs crisis" positive />
        </div>
        <div className="mt-6 font-mono text-[11px] text-faint">
          Computed in single-digit milliseconds. Distance: {distance.toLocaleString()}km Dhaka → Kolkata Highlands.
          Algorithm version: <span className="text-prime">{fullRun.meta.algorithm}</span>
        </div>
      </section>
    </main>
  );
}

function AlgSection({
  num,
  title,
  sub,
  formula,
  explainer,
  sampleTitle,
  sampleRows,
  sources,
}: {
  num: string;
  title: string;
  sub: string;
  formula: string;
  explainer: string[];
  sampleTitle: string;
  sampleRows: (string | number)[][];
  sources: string[];
}) {
  return (
    <section className="mt-20 grid lg:grid-cols-[1fr_440px] gap-8">
      <div>
        <div className="font-mono text-[10px] tracking-[0.16em] text-prime">
          ENGINE · {num}
        </div>
        <h2 className="text-3xl md:text-4xl font-semibold tracking-tight mt-2">{title}</h2>
        <p className="text-muted mt-2">{sub}</p>

        <pre className="mt-6 p-5 rounded-xl bg-deep border border-line overflow-x-auto font-mono text-[12.5px] leading-relaxed text-white whitespace-pre">{formula}</pre>

        <ul className="mt-6 space-y-3 text-muted">
          {explainer.map((e, i) => (
            <li key={i} className="pl-4 border-l-2 border-prime/40 text-[14.5px] leading-relaxed">
              {e}
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap gap-2">
          {sources.map((s) => (
            <span key={s} className="px-2.5 py-1 rounded font-mono text-[10px] bg-water/[.07] border border-water/20 text-water tracking-wider">
              {s}
            </span>
          ))}
        </div>
      </div>

      <aside>
        <div className="rounded-xl border border-lineStrong bg-deep">
          <div className="px-4 py-3 border-b border-line bg-surface flex items-center justify-between">
            <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-muted">
              Live · sample run
            </span>
            <span className="font-mono text-[10px] tracking-[0.14em] text-prime">
              ✓ computed
            </span>
          </div>
          <div className="px-4 py-3 border-b border-line">
            <div className="text-[13px] font-medium">{sampleTitle}</div>
          </div>
          <div>
            {sampleRows.map((row, i) => (
              <div key={i} className="grid grid-cols-[1.4fr_1fr_1.4fr] gap-3 px-4 py-2.5 border-b border-line/40 last:border-b-0">
                <span className="text-[12.5px]">{row[0]}</span>
                <span className="font-mono text-[12.5px] text-white tabular-nums">{row[1]}</span>
                <span className="font-mono text-[11px] text-faint">{row[2]}</span>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </section>
  );
}

function Big({ v, l, positive }: { v: string; l: string; positive?: boolean }) {
  return (
    <div className="p-4 rounded-xl bg-surface border border-line">
      <div className={`text-2xl md:text-3xl font-semibold tracking-tight tabular-nums ${positive ? "text-prime" : "text-white"}`}>
        {v}
      </div>
      <div className="font-mono text-[10px] tracking-[0.14em] uppercase text-faint mt-1.5">{l}</div>
    </div>
  );
}
