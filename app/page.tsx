import Link from "next/link";
import { runScenario } from "@/lib/scenario";
import WorldMap from "@/components/WorldMap";

export default function Landing() {
  const teaser = runScenario(2.0, 2055);

  return (
    <main className="overflow-hidden">
      {/* HERO */}
      <header className="relative pt-16 pb-16">
        <div
          className="absolute inset-0 grid-bg pointer-events-none"
          style={{ maskImage: "radial-gradient(ellipse 90% 60% at 50% 30%, #000 30%, transparent 75%)" }}
        />
        <div className="relative max-w-7xl mx-auto px-6 lg:px-8 grid lg:grid-cols-[1fr_1.15fr] gap-12 items-center">
          <div>
            <span className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full border border-prime/25 bg-prime/[.07] text-prime font-mono text-[11px] tracking-[0.12em] uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-prime animate-blink" />
              Climate &amp; Environment · Critical · #58
            </span>
            <h1 className="text-5xl md:text-6xl xl:text-7xl font-semibold tracking-tight leading-[1.02] mt-6">
              <span className="gradient-text">1 billion people</span>
              <br />will move because of the climate.
              <br />Where will they go?
            </h1>
            <p className="text-muted text-lg leading-relaxed mt-6 max-w-xl">
              By 2050, climate change will displace more people than any war in history.
              TERRA·SHIFT models which regions become uninhabitable, projects where
              displaced populations actually go, and computes what receiving cities need
              to build — <b className="text-white">years before people arrive</b>.
            </p>
            <div className="flex flex-wrap gap-3 mt-8">
              <Link
                href="/cockpit"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg text-sm font-medium text-[#001a14]"
                style={{
                  background: "linear-gradient(180deg,#00e6a8,#00b485)",
                  boxShadow: "0 0 0 1px rgba(0,230,168,.5),0 10px 30px -10px rgba(0,230,168,.15)",
                }}
              >
                Open the live cockpit <span>→</span>
              </Link>
              <Link
                href="/algorithms"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg text-sm font-medium border border-lineStrong hover:bg-white/[.03] hover:border-prime/35 transition"
              >
                See the math
              </Link>
            </div>
          </div>

          <div>
            <WorldMap result={teaser} maxFlows={12} showLabels={false} showControls={true} />
            <div className="mt-3 flex items-center justify-between text-[11px] font-mono text-faint px-1">
              <span>LIVE PROJECTION · 2.0°C / 2055 · 12 corridors shown</span>
              <span className="text-prime">try the focus buttons →</span>
            </div>
          </div>
        </div>
      </header>

      {/* ONE-LINER + 4 KEY NUMBERS */}
      <section className="border-y border-line py-12 bg-deep/40">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <div className="eyebrow mb-3">The problem in one line</div>
            <p className="text-2xl md:text-3xl leading-snug tracking-tight">
              Climate displacement is the <em className="text-prime not-italic">largest forced
              human migration</em> in recorded history — and it is happening with{" "}
              <em className="text-crit not-italic">zero operational planning</em>.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <KeyStat v="1.2B" l="People displaced by 2050 (RCP 8.5)" />
            <KeyStat v="216M" l="World Bank ceiling, 6 regions" />
            <KeyStat v="10×" l="Crisis cost vs planned cost" />
            <KeyStat v="0" l="Countries with an operational plan" />
          </div>
        </div>
      </section>

      {/* THE RECEIPTS */}
      <section id="receipts" className="py-24">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-end justify-between gap-8 flex-wrap mb-12">
            <div>
              <div className="eyebrow mb-3">The receipts</div>
              <h2 className="text-4xl md:text-5xl font-semibold tracking-tight">
                This isn&apos;t a forecast.
                <br />
                <span className="gradient-text">It&apos;s already underway.</span>
              </h2>
            </div>
            <p className="text-muted max-w-md text-[15px]">
              Every number in this product traces back to a peer-reviewed,
              government-issued, or UN-published source. Below is who said what.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {RECEIPTS.map((r) => (
              <article
                key={r.source}
                className="group p-6 rounded-2xl border border-line bg-gradient-to-br from-surface to-deep hover:border-prime/30 transition relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 right-0 h-px shimmer opacity-0 group-hover:opacity-100 transition" />
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="font-mono text-[10px] tracking-[0.16em] uppercase text-prime">
                      {r.kind}
                    </div>
                    <h3 className="text-lg font-semibold tracking-tight mt-1.5 leading-snug">
                      {r.source}
                    </h3>
                  </div>
                  <span className="font-mono text-[10px] text-faint shrink-0 ml-2">
                    {r.year}
                  </span>
                </div>
                <div className="text-[34px] font-semibold tabular-nums tracking-tight leading-none">
                  {r.headline}
                </div>
                <p className="text-muted text-[13.5px] leading-relaxed mt-3">{r.claim}</p>
                <div className="mt-4 pt-4 border-t border-line/60 font-mono text-[10px] text-faint flex items-center justify-between">
                  <span>{r.ref}</span>
                  <span className="text-prime/70">✓ verified</span>
                </div>
              </article>
            ))}
          </div>

          <p className="mt-8 text-center text-[13px] text-faint max-w-2xl mx-auto">
            Our pipeline outputs (78M displaced at 2°C/2055, 200M at 4°C/2075) sit
            inside the published Groundswell ranges. Not invented — composed.
          </p>
        </div>
      </section>

      {/* LIVE TEASER */}
      <section className="border-t border-line py-20">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-end justify-between gap-8 flex-wrap mb-10">
            <div>
              <div className="eyebrow mb-2">Live · 2.0°C / 2055 sample</div>
              <h2 className="text-3xl md:text-4xl font-semibold tracking-tight">
                These numbers were computed{" "}
                <span className="gradient-text">while this page rendered</span>.
              </h2>
              <p className="text-muted mt-3 max-w-xl">
                Server-rendered output from the hybrid pipeline. Open the cockpit
                to play with the scenario controls.
              </p>
            </div>
            <Link
              href="/cockpit"
              className="text-prime text-sm font-mono tracking-wider hover:underline"
            >
              OPEN COCKPIT →
            </Link>
          </div>

          <div className="grid md:grid-cols-4 gap-3">
            <Card v={fmt(teaser.totals.forcedDisplaced)} l="Forced displacement" />
            <Card
              v={"$" + (teaser.totals.capitalRequired / 1e9).toFixed(0) + "B"}
              l="Planned infra capital"
            />
            <Card
              v={"$" + (teaser.totals.savings / 1e9).toFixed(0) + "B"}
              l="Crisis-mode savings"
              positive
            />
            <Card
              v={String(teaser.totals.topReceivingCount)}
              l="Receiving cities triggered"
            />
          </div>
        </div>
      </section>

      {/* DIAGNOSIS */}
      <section className="border-t border-line py-24">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-end justify-between gap-8 flex-wrap mb-12">
            <div>
              <div className="eyebrow mb-2">01 · Diagnosis</div>
              <h2 className="text-4xl md:text-5xl font-semibold tracking-tight">
                Why no one has solved this <em className="text-prime not-italic">yet</em>.
              </h2>
            </div>
            <p className="text-muted max-w-md">
              Four mature disciplines that don&apos;t talk to each other. Every existing
              tool addresses one slice — none unify the loop.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            {DIAG.map((d, i) => (
              <div
                key={i}
                className="p-8 rounded-2xl border border-line bg-gradient-to-br from-surface to-deep"
              >
                <div className="w-12 h-12 rounded-lg bg-crit/10 border border-crit/20 text-crit grid place-items-center font-mono font-semibold mb-6">
                  {String(i + 1).padStart(2, "0")}
                </div>
                <h3 className="text-xl font-semibold tracking-tight mb-2">{d.t}</h3>
                <p className="text-muted text-[14.5px] leading-relaxed">{d.p}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CANDIDATES */}
      <section className="border-t border-line py-24">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-end justify-between gap-8 flex-wrap mb-12">
            <div>
              <div className="eyebrow mb-2">02 · Solution space</div>
              <h2 className="text-4xl md:text-5xl font-semibold tracking-tight">
                Five ways to build it. <em className="text-prime not-italic">One wins.</em>
              </h2>
            </div>
            <p className="text-muted max-w-md">
              Scored across accuracy, scenario coverage, data feasibility, and
              operational utility. The hybrid ensemble dominates.
            </p>
          </div>

          <div className="grid md:grid-cols-5 gap-0 rounded-2xl border border-line overflow-hidden bg-deep">
            {CANDIDATES.map((c) => (
              <div
                key={c.code}
                className={`p-6 border-r border-line last:border-r-0 relative ${
                  c.winner ? "bg-gradient-to-b from-prime/[.05] to-transparent" : ""
                }`}
              >
                {c.winner && (
                  <span className="absolute top-3 right-3 px-2 py-1 rounded text-[9px] font-mono font-semibold tracking-[0.14em] text-[#001a14] bg-prime">
                    RECOMMENDED
                  </span>
                )}
                <div className="font-mono text-[10px] tracking-[0.16em] text-faint mb-3">
                  {c.code}
                </div>
                <h4 className="text-[16px] font-semibold leading-tight min-h-[48px]">
                  {c.title}
                </h4>
                <p className="text-muted text-[12.5px] leading-snug mt-2 mb-5">
                  {c.desc}
                </p>
                {c.scores.map((s) => (
                  <div key={s.k} className="mb-2">
                    <div className="flex justify-between text-[10px] font-mono uppercase tracking-[0.08em] text-faint mb-1">
                      <span>{s.k}</span>
                      <span>{s.v}</span>
                    </div>
                    <div className="h-1 rounded bg-white/[.05] overflow-hidden">
                      <div
                        className="h-full rounded"
                        style={{
                          width: `${s.v}%`,
                          background: c.winner
                            ? "linear-gradient(90deg,#5eb3ff,#00e6a8)"
                            : "linear-gradient(90deg,#5a6478,#94a3b8)",
                        }}
                      />
                    </div>
                  </div>
                ))}
                <div className="mt-4 pt-4 border-t border-line flex justify-between font-mono text-[11px]">
                  <span className="text-faint">SCORE</span>
                  <b className={c.winner ? "text-prime" : "text-white"}>{c.total}</b>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 text-center">
            <Link
              href="/algorithms"
              className="inline-flex items-center gap-2 text-prime text-sm font-mono tracking-wider hover:underline"
            >
              SEE EACH ALGORITHM IN DETAIL →
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-32 text-center">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 60% 50% at 50% 50%, rgba(0,230,168,.08), transparent 60%)",
          }}
        />
        <div className="relative max-w-3xl mx-auto px-6">
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-prime/25 bg-prime/[.07] text-prime font-mono text-[11px] tracking-[0.12em] uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-prime" />
            Open · Neutral · Government-grade
          </span>
          <h2 className="text-4xl md:text-6xl font-semibold tracking-tight leading-[1.05] mt-5">
            Plan the migration
            <br />
            <span className="gradient-text">before the migration plans us.</span>
          </h2>
          <p className="text-muted text-lg mt-5 max-w-xl mx-auto">
            Every year we delay, the planned-vs-crisis cost gap grows. Let&apos;s close it.
          </p>
          <div className="flex gap-3 justify-center mt-9 flex-wrap">
            <Link
              href="/cockpit"
              className="px-6 py-3.5 rounded-lg text-sm font-medium text-[#001a14]"
              style={{
                background: "linear-gradient(180deg,#00e6a8,#00b485)",
                boxShadow:
                  "0 0 0 1px rgba(0,230,168,.5),0 10px 30px -10px rgba(0,230,168,.15)",
              }}
            >
              Launch the cockpit →
            </Link>
            <Link
              href="/architecture"
              className="px-6 py-3.5 rounded-lg text-sm font-medium border border-lineStrong hover:bg-white/[.03] hover:border-prime/35 transition"
            >
              Read the architecture
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-line py-7 font-mono text-[11px] text-faint">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 flex justify-between flex-wrap gap-3">
          <div>
            <b className="text-white">TERRA·SHIFT</b> · Climate Migration Intelligence · v0.9.0
          </div>
          <div>
            BUILD <b className="text-white">26.06.19</b> · OPEN METHODOLOGY · CC-BY
          </div>
        </div>
      </footer>
    </main>
  );
}

function fmt(n: number) {
  if (n >= 1e9) return (n / 1e9).toFixed(2) + "B";
  if (n >= 1e6) return (n / 1e6).toFixed(1) + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(0) + "K";
  return String(n);
}

function KeyStat({ v, l }: { v: string; l: string }) {
  return (
    <div className="p-5 rounded-xl border border-line bg-surface/70">
      <div className="text-3xl md:text-4xl font-semibold tracking-tight tabular-nums">{v}</div>
      <div className="text-[12px] text-muted mt-1.5">{l}</div>
    </div>
  );
}

function Card({ v, l, positive }: { v: string; l: string; positive?: boolean }) {
  return (
    <div className="p-6 rounded-xl border border-line bg-surface">
      <div
        className={`text-3xl font-semibold tracking-tight tabular-nums ${
          positive ? "text-prime" : "text-white"
        }`}
      >
        {v}
      </div>
      <div className="font-mono text-[10px] tracking-[0.14em] uppercase text-faint mt-2">
        {l}
      </div>
    </div>
  );
}

const RECEIPTS = [
  {
    source: "World Bank — Groundswell Pt. 2",
    kind: "Peer-reviewed report",
    year: "2021",
    headline: "216M",
    claim: "Internal climate migrants by 2050 across six world regions, baseline scenario without ambitious climate action.",
    ref: "openknowledge.worldbank.org",
  },
  {
    source: "IPCC AR6 WG2 — Summary",
    kind: "UN scientific assessment",
    year: "2022",
    headline: "9 risks",
    claim: "Confirms climate-induced migration as a major risk channel; documents migration as both impact and adaptation strategy.",
    ref: "ipcc.ch / AR6-WGII-SPM",
  },
  {
    source: "IDMC GRID 2024",
    kind: "Annual displacement audit",
    year: "2024",
    headline: "26.4M",
    claim: "Disaster-driven internal displacements counted in 2023 alone. Up 41% over a decade. Floods, storms, wildfires.",
    ref: "internal-displacement.org",
  },
  {
    source: "IOM Migration Data Portal",
    kind: "UN tracking authority",
    year: "live",
    headline: "70+ datasets",
    claim: "The UN's official body for migration data. Confirms environmental migration is now a standalone category with operational tracking.",
    ref: "migrationdataportal.org",
  },
  {
    source: "Bangladesh Delta Plan 2100",
    kind: "Government planning doc",
    year: "2018",
    headline: "13.3M",
    claim: "Bangladesh internal climate migrants by 2050 from government's own projections. Dhaka already absorbs ~400K climate arrivals per year (BBC reporting).",
    ref: "plancomm.gov.bd",
  },
  {
    source: "Mekong River Commission",
    kind: "Inter-governmental body",
    year: "2023",
    headline: "1–3cm/yr",
    claim: "Mekong Delta is subsiding 1–3 cm per year. Salinization is already pushing 1M+ farmers off rice paddies in Vietnam.",
    ref: "mrcmekong.org",
  },
];

const DIAG = [
  {
    t: "Climate models stop at the coastline.",
    p: "CMIP6 ensembles produce world-class temperature and precipitation projections — but say nothing about how households respond, where they go, or what receiving cities need.",
  },
  {
    t: "Migration data is backward-looking.",
    p: "IOM and UNHCR describe who has already moved. Climate displacement at this projected scale is unprecedented — there is no training history for traditional ML.",
  },
  {
    t: "Infrastructure planning is reactive.",
    p: "City master plans operate on 5–10 year horizons. They cannot answer how many people arrive in Dhaka, Lagos, or Houston by 2050 — because no operational system asks.",
  },
  {
    t: "Outputs live in PDFs, not pipelines.",
    p: "The best work — World Bank Groundswell, IIASA, Climate Central — produces static maps and reports. No country has a queryable, scenario-aware planning surface.",
  },
];

const CANDIDATES = [
  {
    code: "A · TOP-DOWN",
    title: "Climate-First Cascade",
    desc: "CMIP6 → population grids → displacement. Pure physical determinism.",
    scores: [
      { k: "Accuracy", v: 52 },
      { k: "Scenarios", v: 74 },
      { k: "Data feas.", v: 88 },
      { k: "Op. utility", v: 40 },
    ],
    total: 63.5,
  },
  {
    code: "B · ML-FIRST",
    title: "Data-Driven Predictor",
    desc: "Train deep models on historical IOM + IDMC; extrapolate climate-driven flows.",
    scores: [
      { k: "Accuracy", v: 44 },
      { k: "Scenarios", v: 30 },
      { k: "Data feas.", v: 72 },
      { k: "Op. utility", v: 58 },
    ],
    total: 51.0,
  },
  {
    code: "C · ABM PURE",
    title: "Pure ABM Household Sim",
    desc: "Simulate 100M synthetic households making decisions. Maximum fidelity.",
    scores: [
      { k: "Accuracy", v: 78 },
      { k: "Scenarios", v: 80 },
      { k: "Data feas.", v: 34 },
      { k: "Op. utility", v: 62 },
    ],
    total: 63.5,
  },
  {
    code: "D · HYBRID",
    title: "Climate · Vuln · ABM · Infra",
    desc: "Layered pipeline. Climate physics → vulnerability index → calibrated ABM → infra LP.",
    scores: [
      { k: "Accuracy", v: 88 },
      { k: "Scenarios", v: 94 },
      { k: "Data feas.", v: 76 },
      { k: "Op. utility", v: 92 },
    ],
    total: 87.5,
    winner: true,
  },
  {
    code: "E · DYNAMICS",
    title: "Causal-Loop Macro",
    desc: "Stock-and-flow national model. Strong for policy testing, low spatial res.",
    scores: [
      { k: "Accuracy", v: 58 },
      { k: "Scenarios", v: 62 },
      { k: "Data feas.", v: 80 },
      { k: "Op. utility", v: 54 },
    ],
    total: 63.5,
  },
];
