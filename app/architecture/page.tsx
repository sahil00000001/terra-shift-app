export const metadata = { title: "Architecture · TERRA·SHIFT" };

export default function ArchitecturePage() {
  return (
    <main className="max-w-6xl mx-auto px-6 lg:px-8 pt-12 pb-32">
      <div className="mb-12">
        <div className="eyebrow mb-3">03 · Architecture</div>
        <h1 className="text-5xl md:text-6xl font-semibold tracking-tight leading-[1.05]">
          A six-layer hybrid that
          <br />
          <span className="gradient-text">closes the loop.</span>
        </h1>
        <p className="text-muted text-lg mt-5 max-w-2xl">
          TERRA·SHIFT links physical climate science, geospatial vulnerability,
          household decision modeling, and city infrastructure optimization into
          a single scenario-driven pipeline — exposed through a decision cockpit
          governments can actually use.
        </p>
      </div>

      <div className="space-y-4">
        {LAYERS.map((l, i) => (
          <div key={i} className="relative">
            {i > 0 && (
              <div className="absolute -top-4 left-12 w-px h-4 bg-gradient-to-b from-transparent to-lineStrong" />
            )}
            <div className="grid lg:grid-cols-[220px_1fr_260px] gap-6 items-center p-6 rounded-2xl bg-surface border border-line hover:border-lineStrong hover:translate-x-1 transition">
              <div>
                <div className="font-mono text-[11px] tracking-[0.14em] uppercase text-prime">
                  <span className="text-faint mr-2">L{i + 1}</span>
                  {l.tag}
                </div>
              </div>
              <div>
                <div className="font-semibold text-lg tracking-tight mb-1.5">
                  {l.title}
                </div>
                <p className="text-muted text-[14.5px] leading-relaxed">{l.desc}</p>
              </div>
              <div className="flex flex-wrap gap-1.5 lg:justify-end">
                {l.tech.map((t, j) => (
                  <span
                    key={t}
                    className={`px-2 py-1 rounded font-mono text-[10px] tracking-wide border ${TECH_COLOR[(j + i) % TECH_COLOR.length]}`}
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-20 grid md:grid-cols-2 gap-5">
        <Panel title="REST + GraphQL APIs">
          <p className="text-muted text-[14px] leading-relaxed">
            Every pipeline stage exposes a stable API. Run the full hybrid via
            <span className="font-mono text-prime"> GET /api/scenario</span>, or
            plug a single module into your existing planning stack.
          </p>
          <pre className="mt-4 p-4 rounded-lg bg-deep border border-line font-mono text-[11.5px] overflow-x-auto whitespace-pre text-white">{`GET /api/scenario?scenario=2.0&horizon=2055
GET /api/regions

→ {
    totals: { forcedDisplaced, capitalRequired, savings, ... },
    impacts: [...],
    vulnerability: [...],
    flows: [...],
    receiving: [{ destination, arrivals, cost: {...} }]
  }`}</pre>
        </Panel>

        <Panel title="Open data substrate">
          <p className="text-muted text-[14px] leading-relaxed">
            No black boxes. Every projection traces back to a versioned,
            openly-licensed source. Reproducible, citable, peer-reviewable.
          </p>
          <div className="grid grid-cols-2 gap-2 mt-4">
            {SOURCES.map((s) => (
              <div key={s.n} className="px-3 py-2 rounded-lg bg-deep border border-line">
                <div className="font-medium text-[13px]">{s.n}</div>
                <div className="font-mono text-[10px] text-faint mt-0.5">{s.meta}</div>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <div className="mt-20">
        <div className="eyebrow mb-3">07 · Delivery</div>
        <h2 className="text-3xl md:text-4xl font-semibold tracking-tight">
          From whiteboard to ministry, <em className="text-prime not-italic">in 18 months.</em>
        </h2>
        <p className="text-muted mt-2 max-w-xl">
          Phased delivery: Bangladesh + Vietnam pilot, then South + Southeast Asia, then global.
        </p>

        <div className="grid md:grid-cols-4 mt-8 rounded-2xl border border-line overflow-hidden">
          {ROADMAP.map((p, i) => (
            <div key={i} className="p-6 border-r last:border-r-0 border-line bg-surface">
              <div className="font-mono text-[11px] tracking-[0.14em] text-prime">PHASE {String(i + 1).padStart(2, "0")}</div>
              <div className="text-lg font-semibold tracking-tight mt-2">{p.t}</div>
              <div className="font-mono text-[11px] text-faint mb-3.5">{p.when}</div>
              <ul className="space-y-1.5">
                {p.items.map((it) => (
                  <li key={it} className="text-[13px] text-muted leading-snug before:content-['○_'] before:text-prime/55">
                    {it}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

const LAYERS = [
  {
    tag: "DATA SUBSTRATE", title: "Earth-observation & mobility feeds",
    desc: "Continuously ingested climate, demographic, mobility and economic feeds aligned to a global 1 km² grid. Versioned, immutable, openly cited.",
    tech: ["CMIP6", "NASA SEDAC", "WorldPop", "IOM/IDMC", "World Bank", "OSM"],
  },
  {
    tag: "CLIMATE IMPACT ENGINE", title: "Habitability surface · 1.5°C / 2°C / 4°C",
    desc: "Downscaled physical projections for sea-level, heat, water stress and crop yield. Produces a per-cell, per-decade habitability index across every scenario.",
    tech: ["XGBoost", "CDO", "Statistical downscaling", "SLR · Bathtub+"],
  },
  {
    tag: "VULNERABILITY ATLAS", title: "Who is exposed — and who can adapt in place",
    desc: "Fuses habitability with INFORM-CRI, household income, adaptive capacity and governance. Distinguishes forced from adaptive displacement.",
    tech: ["INFORM-CRI", "PCA", "Bayesian fusion", "DHS surveys"],
  },
  {
    tag: "MIGRATION ABM", title: "100M-household decision simulator",
    desc: "Agent-based model of household relocation. Push (habitability, livelihood loss), pull (jobs, kin networks), and friction (cost, borders, language).",
    tech: ["Mesa · NetLogo", "Gravity-RUM", "Bayesian calibration", "GPU/CUDA"],
  },
  {
    tag: "INFRASTRUCTURE OPTIMIZER", title: "Receiving-city investment plan",
    desc: "Translates projected arrivals into housing, water, energy, schools, clinics, jobs by year. Cost-minimization under scenario uncertainty.",
    tech: ["Linear programming", "Stochastic opt.", "Land-use ML", "SDG-aligned"],
  },
  {
    tag: "DECISION COCKPIT", title: "Scenario UI · API · Reports for governments",
    desc: "Geospatial cockpit (this product). Scenario picker, top-10 receiving cities per horizon, capital-stack required, sensitivity sliders.",
    tech: ["Next.js · React", "Mapbox GL", "FastAPI/Edge", "Postgres + PostGIS"],
  },
];

const TECH_COLOR = [
  "bg-water/[.07] border-water/20 text-water",
  "bg-flow/[.07] border-flow/20 text-flow",
  "bg-prime/[.07] border-prime/22 text-prime",
  "bg-heat/[.07] border-heat/20 text-heat",
  "bg-warn/[.07] border-warn/20 text-warn",
];

const SOURCES = [
  { n: "CMIP6", meta: "24-model ensemble · CC-BY" },
  { n: "NASA SEDAC", meta: "LECZ · 1 km² · public" },
  { n: "WorldPop", meta: "demography · CC-BY 4.0" },
  { n: "IOM · IDMC", meta: "migration · annual" },
  { n: "World Bank", meta: "Groundswell · ND-GAIN" },
  { n: "INFORM-CRI", meta: "EU JRC · v0.2" },
];

const ROADMAP = [
  { t: "Foundations", when: "M0 — M3 · Q3 2026", items: [
    "Ingest CMIP6 + WorldPop + SEDAC",
    "1 km² habitability grid v1",
    "Vulnerability index alpha",
    "Open data manifest published",
  ]},
  { t: "Migration Engine", when: "M3 — M9 · Q4 2026", items: [
    "ABM core · 10M agents",
    "Bangladesh pilot calibration",
    "3 scenarios × 3 horizons live",
    "Internal scenario API",
  ]},
  { t: "Cockpit + Infra", when: "M9 — M14 · Q1 2027", items: [
    "Decision cockpit ships",
    "Infra optimizer · 12 cities",
    "Vietnam + Philippines onboarded",
    "UN Habitat / WB pilots",
  ]},
  { t: "Global Ops", when: "M14 — M18 · Q2 2027", items: [
    "100M-agent ABM · GPU cluster",
    "All 11 priority nations live",
    "Public open-data tier",
    "Government SaaS · 5 partners",
  ]},
];

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="p-6 rounded-2xl border border-line bg-gradient-to-br from-surface to-deep">
      <div className="eyebrow mb-3">{title}</div>
      {children}
    </div>
  );
}
