"use client";

import { useMemo, useState } from "react";
import { runScenario } from "@/lib/scenario";
import type { Horizon, Scenario, ScenarioResult } from "@/lib/types";
import WorldMap from "./WorldMap";

const SCN: Scenario[] = [1.5, 2.0, 4.0];
const HRZ: Horizon[] = [2035, 2055, 2075];

function fmtPeople(n: number): string {
  if (n >= 1e9) return (n / 1e9).toFixed(2) + "B";
  if (n >= 1e6) return (n / 1e6).toFixed(1) + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(0) + "K";
  return String(n);
}

function fmtMoney(n: number): string {
  if (n >= 1e12) return "$" + (n / 1e12).toFixed(2) + "T";
  if (n >= 1e9) return "$" + (n / 1e9).toFixed(1) + "B";
  if (n >= 1e6) return "$" + (n / 1e6).toFixed(0) + "M";
  return "$" + n.toLocaleString();
}

// Equirectangular projection [lat, lon] → [x%, y%]
function project(lat: number, lon: number): { x: number; y: number } {
  return {
    x: ((lon + 180) / 360) * 100,
    y: ((90 - lat) / 180) * 100,
  };
}

export default function Cockpit() {
  const [scenario, setScenario] = useState<Scenario>(2.0);
  const [horizon, setHorizon] = useState<Horizon>(2055);

  const result: ScenarioResult = useMemo(
    () => runScenario(scenario, horizon),
    [scenario, horizon],
  );

  const baseline = useMemo(() => runScenario(1.5, horizon), [horizon]);
  const deltaDisplaced =
    result.totals.forcedDisplaced - baseline.totals.forcedDisplaced;

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-8 pb-32">
      <div className="flex items-end justify-between gap-8 flex-wrap mb-10">
        <div>
          <div className="eyebrow mb-3">05 · Decision Cockpit</div>
          <h1 className="text-4xl md:text-5xl font-semibold tracking-tight">
            Live scenario engine
          </h1>
          <p className="text-muted mt-3 max-w-xl">
            Every control re-runs the full hybrid pipeline — climate → vulnerability
            → migration ABM → infrastructure cost — across {result.impacts.length}{" "}
            origin regions and {result.receiving.length} receiving cities.
          </p>
        </div>
        <Confidence result={result} />
      </div>

      <div className="rounded-2xl border border-lineStrong bg-deep overflow-hidden shadow-2xl"
           style={{ boxShadow: "0 30px 100px -40px rgba(0,0,0,.8), 0 0 0 1px rgba(0,230,168,.06), 0 0 80px -20px rgba(0,230,168,.15)" }}>

        {/* TOP BAR */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-line"
             style={{ background: "linear-gradient(180deg,#131a28,#0d131f)" }}>
          <div className="flex items-center gap-4">
            <div className="flex gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#222937]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#222937]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#222937]" />
            </div>
            <span className="font-mono text-[11px] tracking-[0.16em] uppercase text-muted">
              terra-shift › cockpit › scenario:{scenario}°C · horizon:{horizon}
            </span>
          </div>
          <div className="flex items-center gap-4 font-mono text-[10px] tracking-[0.12em] text-faint">
            <span>RUN #{(scenario * 1000 + horizon).toString(36).toUpperCase()}</span>
            <span>CMIP6 · ENS-24</span>
            <span className="text-prime before:content-['●_'] before:animate-blink">LIVE</span>
          </div>
        </div>

        <div className="grid lg:grid-cols-[260px_1fr_300px] min-h-[640px]">
          {/* LEFT - controls */}
          <aside className="p-5 border-r border-line bg-deep/60">
            <h5 className="font-mono text-[10px] tracking-[0.16em] uppercase text-faint mb-3">
              Scenario · °C warming
            </h5>
            <div className="grid gap-2">
              {SCN.map((s) => (
                <button
                  key={s}
                  onClick={() => setScenario(s)}
                  className={`flex justify-between items-center px-3.5 py-3 rounded-lg border font-mono text-xs transition ${
                    scenario === s
                      ? "bg-prime/[.06] border-prime/35 text-prime"
                      : "bg-surface border-line text-white hover:border-lineStrong"
                  }`}
                >
                  <span className="font-bold">{s.toFixed(1)}°C</span>
                  <span className="text-[10px] text-faint">
                    {s === 1.5 ? "Paris-aligned" : s === 2.0 ? "Stated-policy" : "Hot-house"}
                  </span>
                </button>
              ))}
            </div>

            <h5 className="font-mono text-[10px] tracking-[0.16em] uppercase text-faint mb-3 mt-7">
              Horizon
            </h5>
            <div className="grid gap-2">
              {HRZ.map((h) => (
                <button
                  key={h}
                  onClick={() => setHorizon(h)}
                  className={`flex justify-between items-center px-3.5 py-3 rounded-lg border font-mono text-xs transition ${
                    horizon === h
                      ? "bg-prime/[.06] border-prime/35 text-prime"
                      : "bg-surface border-line text-white hover:border-lineStrong"
                  }`}
                >
                  <span>{h}</span>
                  <span className="text-[10px] text-faint">
                    +{h - 2026}y
                  </span>
                </button>
              ))}
            </div>

            <h5 className="font-mono text-[10px] tracking-[0.16em] uppercase text-faint mb-3 mt-7">
              Run telemetry
            </h5>
            <div className="space-y-2 text-[11px] font-mono">
              <Row k="Warming Δ" v={`${result.warmingC.toFixed(2)} °C`} />
              <Row k="Global SLR" v={`${result.globalSLRm.toFixed(2)} m`} />
              <Row k="Origins evaluated" v={String(result.impacts.length)} />
              <Row k="Receiving cities" v={String(result.totals.topReceivingCount)} />
              <Row k="Cross-border share" v={`${(result.totals.crossBorderShare * 100).toFixed(1)}%`} />
              <Row k="Algorithm" v="hybrid v0.9" sub />
            </div>
          </aside>

          {/* CENTER - map + KPIs */}
          <div className="p-5 bg-deep">
            <div className="flex justify-between items-baseline mb-1">
              <h3 className="text-xl font-semibold tracking-tight">
                Global displacement projection
              </h3>
              <div className="font-mono text-[10px] tracking-[0.12em] text-faint">
                EQUIRECTANGULAR · {result.flows.length} FLOWS
              </div>
            </div>
            <p className="text-muted text-[13px] mb-5">
              Top {result.flows.slice(0, 12).length} migration corridors under{" "}
              <b className="text-white">{scenario}°C / {horizon}</b>. Arc width ∝
              flow volume; node radius ∝ population at risk.
            </p>

            <WorldMap result={result} />

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
              <Kpi
                label="Forced displaced"
                value={fmtPeople(result.totals.forcedDisplaced)}
                delta={
                  deltaDisplaced > 0
                    ? `+${fmtPeople(deltaDisplaced)} vs 1.5°C`
                    : "baseline"
                }
                negative={deltaDisplaced > 0}
              />
              <Kpi
                label="Total at risk"
                value={fmtPeople(result.totals.totalAtRisk)}
                delta={`incl. adaptive`}
              />
              <Kpi
                label="Capital required"
                value={fmtMoney(result.totals.capitalRequired)}
                delta={`vs ${fmtMoney(result.totals.crisisCounterfactual)} crisis`}
              />
              <Kpi
                label="Savings vs crisis"
                value={fmtMoney(result.totals.savings)}
                delta="10× efficiency"
                positive
              />
            </div>
          </div>

          {/* RIGHT - top flows + receiving */}
          <aside className="p-5 border-l border-line bg-deep/60 max-h-[calc(640px)] overflow-y-auto scrollbar-thin">
            <h5 className="font-mono text-[10px] tracking-[0.16em] uppercase text-faint mb-3">
              Top migration corridors
            </h5>
            <div className="space-y-2">
              {result.flows.slice(0, 8).map((f) => (
                <div
                  key={f.originId + "→" + f.destinationId}
                  className="p-3 rounded-lg bg-surface border border-line"
                >
                  <div className="flex items-center gap-2 text-[12px] font-medium">
                    <span className="truncate">{f.origin}</span>
                    <span className="text-prime">→</span>
                    <span className="truncate">{f.destination}</span>
                  </div>
                  <div className="flex justify-between mt-1.5 font-mono text-[10px] text-faint">
                    <span>{f.crossBorder ? "cross-border" : "internal"} · {f.distanceKm}km</span>
                    <span className="text-white">{fmtPeople(f.flow)}</span>
                  </div>
                  <div className="mt-1.5 h-[3px] rounded bg-white/[.05] overflow-hidden">
                    <div
                      className="h-full"
                      style={{
                        width: `${Math.min(100, f.share * 240)}%`,
                        background: f.crossBorder
                          ? "linear-gradient(90deg,#d946ef,#5eb3ff)"
                          : "linear-gradient(90deg,#5eb3ff,#00e6a8)",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <h5 className="font-mono text-[10px] tracking-[0.16em] uppercase text-faint mb-3 mt-5">
              Top receiving cities
            </h5>
            <div className="space-y-2">
              {result.receiving.slice(0, 6).map((r) => (
                <div key={r.destinationId} className="p-3 rounded-lg bg-surface border border-line">
                  <div className="flex justify-between items-baseline">
                    <span className="text-[12px] font-medium truncate">{r.destination}</span>
                    <span className="font-mono text-[11px] text-prime">{fmtPeople(r.arrivals)}</span>
                  </div>
                  <div className="flex justify-between mt-1 font-mono text-[10px] text-faint">
                    <span>infra: {fmtMoney(r.cost.total)}</span>
                    <span className="text-warn">saves {fmtMoney(r.savingsVsCrisis)}</span>
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>

      {/* Region breakdown table */}
      <div className="mt-12">
        <div className="flex items-end justify-between mb-5">
          <div>
            <div className="eyebrow mb-2">Region breakdown</div>
            <h3 className="text-2xl font-semibold tracking-tight">
              Habitability collapse, region by region
            </h3>
          </div>
          <div className="font-mono text-[11px] text-faint">
            {result.displacement.length} ORIGINS · sorted by displaced
          </div>
        </div>
        <RegionTable result={result} />
      </div>

      {/* Receiving city table */}
      <div className="mt-12">
        <div className="flex items-end justify-between mb-5">
          <div>
            <div className="eyebrow mb-2">Capital plan</div>
            <h3 className="text-2xl font-semibold tracking-tight">
              Infrastructure stack per receiving city
            </h3>
          </div>
          <div className="font-mono text-[11px] text-faint">
            LP-optimized · {fmtMoney(result.totals.capitalRequired)} total
          </div>
        </div>
        <ReceivingTable result={result} />
      </div>
    </div>
  );
}

function Row({ k, v, sub }: { k: string; v: string; sub?: boolean }) {
  return (
    <div className="flex justify-between py-1.5 border-b border-line">
      <span className={`text-faint ${sub ? "" : ""}`}>{k}</span>
      <span className={sub ? "text-muted" : "text-white"}>{v}</span>
    </div>
  );
}

function Kpi({
  label,
  value,
  delta,
  positive,
  negative,
}: {
  label: string;
  value: string;
  delta?: string;
  positive?: boolean;
  negative?: boolean;
}) {
  return (
    <div className="p-3.5 rounded-lg bg-surface border border-line">
      <div className="text-xl font-semibold tracking-tight tabular-nums">{value}</div>
      <div className="font-mono text-[9px] tracking-[0.14em] uppercase text-faint mt-1">
        {label}
      </div>
      {delta && (
        <div
          className={`font-mono text-[10px] mt-1.5 ${
            positive ? "text-prime" : negative ? "text-crit" : "text-water"
          }`}
        >
          {delta}
        </div>
      )}
    </div>
  );
}

function Confidence({ result }: { result: ScenarioResult }) {
  const c = result.meta.confidence;
  return (
    <div className="flex gap-2 flex-wrap font-mono text-[10px]">
      <Pill label="ENS-AGREE" v={`${(c.ensembleAgreement * 100).toFixed(0)}%`} />
      <Pill label="RMSE" v={c.calibrationRMSE.toFixed(2)} />
      <Pill label="R²" v={c.outSampleR2.toFixed(2)} />
    </div>
  );
}
function Pill({ label, v }: { label: string; v: string }) {
  return (
    <div className="px-3 py-1.5 rounded border border-line bg-surface flex gap-2 items-center">
      <span className="text-faint tracking-[0.12em]">{label}</span>
      <span className="text-prime">{v}</span>
    </div>
  );
}


function RegionTable({ result }: { result: ScenarioResult }) {
  return (
    <div className="rounded-xl border border-line overflow-hidden bg-deep">
      <div className="grid grid-cols-[1.4fr_repeat(6,1fr)] gap-3 px-4 py-3 border-b border-line bg-surface font-mono text-[10px] tracking-[0.14em] uppercase text-faint">
        <div>Region</div>
        <div>Population</div>
        <div>Habitability</div>
        <div>Vulnerability</div>
        <div>Forced</div>
        <div>Adaptive risk</div>
        <div>Total at risk</div>
      </div>
      {result.displacement.slice(0, 12).map((d) => {
        const habFill = `linear-gradient(90deg, ${d.habitability < 30 ? "#ef4444" : d.habitability < 60 ? "#ff7849" : "#00e6a8"}, transparent)`;
        return (
          <div
            key={d.regionId}
            className="grid grid-cols-[1.4fr_repeat(6,1fr)] gap-3 px-4 py-3 border-b border-line/40 items-center text-[13px] hover:bg-surface/60 transition"
          >
            <div>
              <div className="font-medium">{d.region}</div>
              <div className="font-mono text-[10px] text-faint">{d.iso2}</div>
            </div>
            <div className="font-mono tabular-nums">{fmtPeople(d.population)}</div>
            <div>
              <div className="font-mono text-[12px]">{d.habitability.toFixed(0)}</div>
              <div className="h-1 mt-1 rounded bg-white/[.04] overflow-hidden">
                <div className="h-full" style={{ width: `${d.habitability}%`, background: habFill }} />
              </div>
            </div>
            <div className="font-mono">{d.vulnerability.toFixed(2)}</div>
            <div className="font-mono tabular-nums text-crit">{fmtPeople(d.forcedDisplaced)}</div>
            <div className="font-mono tabular-nums text-warn">{fmtPeople(d.adaptiveAtRisk)}</div>
            <div className="font-mono tabular-nums text-white">{fmtPeople(d.totalAtRisk)}</div>
          </div>
        );
      })}
    </div>
  );
}

function ReceivingTable({ result }: { result: ScenarioResult }) {
  return (
    <div className="rounded-xl border border-line overflow-hidden bg-deep">
      <div className="grid grid-cols-[1.4fr_1fr_repeat(6,.8fr)_1fr_1fr] gap-3 px-4 py-3 border-b border-line bg-surface font-mono text-[10px] tracking-[0.14em] uppercase text-faint">
        <div>Receiving city</div>
        <div>Arrivals</div>
        <div>Housing</div>
        <div>Water</div>
        <div>Energy</div>
        <div>Health</div>
        <div>Educ.</div>
        <div>Jobs</div>
        <div>Total</div>
        <div>Saves vs crisis</div>
      </div>
      {result.receiving.slice(0, 10).map((r) => (
        <div
          key={r.destinationId}
          className="grid grid-cols-[1.4fr_1fr_repeat(6,.8fr)_1fr_1fr] gap-3 px-4 py-3 border-b border-line/40 items-center text-[13px] hover:bg-surface/60 transition"
        >
          <div className="font-medium">{r.destination}</div>
          <div className="font-mono tabular-nums text-prime">{fmtPeople(r.arrivals)}</div>
          <div className="font-mono text-faint">{fmtMoney(r.cost.housing)}</div>
          <div className="font-mono text-faint">{fmtMoney(r.cost.water)}</div>
          <div className="font-mono text-faint">{fmtMoney(r.cost.energy)}</div>
          <div className="font-mono text-faint">{fmtMoney(r.cost.health)}</div>
          <div className="font-mono text-faint">{fmtMoney(r.cost.education)}</div>
          <div className="font-mono text-faint">{fmtMoney(r.cost.jobs)}</div>
          <div className="font-mono text-white tabular-nums">{fmtMoney(r.cost.total)}</div>
          <div className="font-mono text-warn tabular-nums">{fmtMoney(r.savingsVsCrisis)}</div>
        </div>
      ))}
    </div>
  );
}
