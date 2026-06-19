"use client";

import { geoNaturalEarth1, geoPath, type GeoProjection } from "d3-geo";
import { useMemo, useRef, useState } from "react";
import { feature } from "topojson-client";
import type { FeatureCollection, Geometry } from "geojson";
import worldData from "world-atlas/countries-110m.json";
import type { ScenarioResult } from "@/lib/types";

const REGION_COORDS: Record<string, { lat: number; lon: number; name: string }> = {
  "bd-dhaka":      { lat: 23.685, lon: 90.356,  name: "Dhaka & Coastal BD" },
  "vn-mekong":     { lat: 10.04,  lon: 105.78,  name: "Mekong Delta" },
  "ph-luzon":      { lat: 14.6,   lon: 121.0,   name: "Luzon Coast" },
  "in-sundarbans": { lat: 22.0,   lon: 88.5,    name: "Indo-Gangetic Coast" },
  "pk-karachi":    { lat: 24.86,  lon: 67.0,    name: "Sindh Coast" },
  "eg-nile":       { lat: 31.2,   lon: 30.0,    name: "Nile Delta" },
  "ng-coast":      { lat: 6.45,   lon: 3.4,     name: "Lagos Coast" },
  "sn-sahel":      { lat: 15.0,   lon: -15.0,   name: "Senegal Sahel" },
  "id-jakarta":    { lat: -6.2,   lon: 106.85,  name: "Jakarta Coast" },
  "us-gulf":       { lat: 29.0,   lon: -90.0,   name: "US Gulf & FL" },
  "mv-male":       { lat: 4.17,   lon: 73.51,   name: "Maldives" },
  "tv-funafuti":   { lat: -8.52,  lon: 179.2,   name: "Tuvalu" },
  "bd-sylhet":     { lat: 24.9,   lon: 91.87,   name: "Sylhet Highlands" },
  "vn-dalat":      { lat: 11.94,  lon: 108.46,  name: "Da Lat Highlands" },
  "in-kolkata-hl": { lat: 23.5,   lon: 87.3,    name: "Kolkata Highlands" },
  "in-pune":       { lat: 18.52,  lon: 73.86,   name: "Pune Inland" },
  "vn-hanoi":      { lat: 21.03,  lon: 105.85,  name: "Hanoi Highlands" },
  "th-bangkok-n":  { lat: 18.79,  lon: 98.99,   name: "Northern Thailand" },
  "ph-mindanao":   { lat: 7.07,   lon: 125.61,  name: "Mindanao Highlands" },
  "id-bandung":    { lat: -6.91,  lon: 107.61,  name: "Bandung Highlands" },
  "pk-punjab-n":   { lat: 33.66,  lon: 73.04,   name: "Northern Punjab" },
  "eg-luxor":      { lat: 25.69,  lon: 32.64,   name: "Upper Nile" },
  "ng-abuja":      { lat: 9.07,   lon: 7.49,    name: "Abuja Plateau" },
  "ke-nairobi":    { lat: -1.29,  lon: 36.82,   name: "Nairobi Highlands" },
  "us-midwest":    { lat: 41.88,  lon: -87.63,  name: "Great Lakes Belt" },
  "nl-randstad":   { lat: 52.37,  lon: 4.89,    name: "Randstad" },
  "au-melb":       { lat: -37.81, lon: 144.96,  name: "Melbourne Hinterland" },
};

const W = 1000;
const H = 500;

const FOCUS_VIEWS: { id: string; label: string; lat: number; lon: number; k: number }[] = [
  { id: "global", label: "Global", lat: 0, lon: 10, k: 1 },
  { id: "sasia", label: "South Asia", lat: 23, lon: 84, k: 4.5 },
  { id: "seasia", label: "SE Asia", lat: 8, lon: 110, k: 4.5 },
  { id: "africa", label: "Africa", lat: 8, lon: 18, k: 3.5 },
  { id: "mena", label: "MENA", lat: 28, lon: 35, k: 4.5 },
  { id: "americas", label: "Americas", lat: 28, lon: -88, k: 4 },
  { id: "pacific", label: "Pacific Isl.", lat: -8, lon: 170, k: 5 },
];

function fmt(n: number): string {
  if (n >= 1e9) return (n / 1e9).toFixed(1) + "B";
  if (n >= 1e6) return (n / 1e6).toFixed(1) + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(0) + "K";
  return String(n);
}

interface CountryFeature {
  type: "Feature";
  id: string | number;
  properties: { name?: string };
  geometry: Geometry;
}

interface Props {
  result: ScenarioResult;
  maxFlows?: number;
  showLabels?: boolean;
  showControls?: boolean;
}

export default function WorldMap({
  result,
  maxFlows = 16,
  showLabels = true,
  showControls = true,
}: Props) {
  const [hover, setHover] = useState<string | null>(null);
  const [view, setView] = useState({ k: 1, tx: 0, ty: 0 });
  const [activeFocus, setActiveFocus] = useState("global");
  const dragRef = useRef<{ x: number; y: number } | null>(null);

  const { countries, path, projection } = useMemo(() => {
    const proj = geoNaturalEarth1()
      .scale(180)
      .translate([W / 2, H / 2 + 10]) as GeoProjection;
    const p = geoPath(proj);
    const collection = feature(
      worldData as never,
      (worldData as never as { objects: { countries: never } }).objects.countries,
    ) as unknown as FeatureCollection<Geometry, { name?: string }>;
    return { countries: collection.features as CountryFeature[], path: p, projection: proj };
  }, []);

  const focusTo = (lat: number, lon: number, k: number, id?: string) => {
    if (k === 1) {
      setView({ k: 1, tx: 0, ty: 0 });
    } else {
      const p = projection([lon, lat]);
      if (!p) return;
      setView({ k, tx: W / 2 - p[0] * k, ty: H / 2 - p[1] * k });
    }
    if (id) setActiveFocus(id);
  };

  const zoomBy = (factor: number) => {
    setActiveFocus("custom");
    setView((v) => {
      const newK = Math.max(1, Math.min(14, v.k * factor));
      if (newK === v.k) return v;
      const ratio = newK / v.k;
      return {
        k: newK,
        tx: W / 2 - (W / 2 - v.tx) * ratio,
        ty: H / 2 - (H / 2 - v.ty) * ratio,
      };
    });
  };

  const onMouseDown = (e: React.MouseEvent) => {
    dragRef.current = { x: e.clientX, y: e.clientY };
    (e.currentTarget as HTMLElement).style.cursor = "grabbing";
  };
  const onMouseMove = (e: React.MouseEvent) => {
    if (!dragRef.current) return;
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const dx = ((e.clientX - dragRef.current.x) / rect.width) * W;
    const dy = ((e.clientY - dragRef.current.y) / rect.height) * H;
    setView((v) => ({ ...v, tx: v.tx + dx, ty: v.ty + dy }));
    setActiveFocus("custom");
    dragRef.current = { x: e.clientX, y: e.clientY };
  };
  const onMouseUp = (e: React.MouseEvent) => {
    dragRef.current = null;
    (e.currentTarget as HTMLElement).style.cursor = "grab";
  };

  const top = result.flows.slice(0, maxFlows);

  const originSet = new Map<string, { lat: number; lon: number; flow: number; name: string }>();
  const destSet = new Map<string, { lat: number; lon: number; flow: number; name: string }>();
  for (const f of top) {
    const d = result.displacement.find((x) => x.regionId === f.originId);
    const oc = REGION_COORDS[f.originId];
    const dc = REGION_COORDS[f.destinationId];
    if (!oc || !dc || !d) continue;
    if (!originSet.has(f.originId))
      originSet.set(f.originId, { lat: oc.lat, lon: oc.lon, flow: d.forcedDisplaced, name: f.origin });
    if (!destSet.has(f.destinationId))
      destSet.set(f.destinationId, { lat: dc.lat, lon: dc.lon, flow: 0, name: f.destination });
    destSet.get(f.destinationId)!.flow += f.flow;
  }

  // counter-scale so strokes/labels don't get fat at high zoom
  const strokeScale = 1 / view.k;
  const labelSize = showLabels ? Math.max(6.5, 10 / Math.sqrt(view.k)) : 0;

  return (
    <div
      className="relative rounded-xl border border-line overflow-hidden select-none"
      style={{
        background:
          "radial-gradient(circle at 30% 30%, rgba(94,179,255,.06), transparent 40%)," +
          "radial-gradient(circle at 70% 60%, rgba(255,120,73,.045), transparent 40%)," +
          "linear-gradient(180deg,#050810,#03060c)",
        aspectRatio: "2 / 1",
      }}
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="absolute inset-0 w-full h-full cursor-grab"
        preserveAspectRatio="xMidYMid meet"
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
      >
        <defs>
          <linearGradient id="g_xb" x1="0" x2="1">
            <stop offset="0" stopColor="#ef4444" stopOpacity=".95" />
            <stop offset="1" stopColor="#d946ef" stopOpacity=".9" />
          </linearGradient>
          <linearGradient id="g_in" x1="0" x2="1">
            <stop offset="0" stopColor="#ff7849" stopOpacity=".95" />
            <stop offset="1" stopColor="#00e6a8" stopOpacity=".95" />
          </linearGradient>
          <linearGradient id="g_in2" x1="0" x2="1">
            <stop offset="0" stopColor="#5eb3ff" stopOpacity=".9" />
            <stop offset="1" stopColor="#00e6a8" stopOpacity=".95" />
          </linearGradient>
          <radialGradient id="originGlow">
            <stop offset="0" stopColor="#ef4444" stopOpacity=".35" />
            <stop offset="1" stopColor="#ef4444" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="destGlow">
            <stop offset="0" stopColor="#00e6a8" stopOpacity=".35" />
            <stop offset="1" stopColor="#00e6a8" stopOpacity="0" />
          </radialGradient>
          <filter id="softGlow">
            <feGaussianBlur stdDeviation="2" />
          </filter>
        </defs>

        <g transform={`translate(${view.tx},${view.ty}) scale(${view.k})`}>
          <Graticule projection={projection} />

          {/* countries */}
          <g>
            {countries.map((c) => {
              const d = path(c) ?? "";
              if (!d) return null;
              const isFocus =
                ORIGIN_COUNTRIES.has(String(c.id)) || RECEIVE_COUNTRIES.has(String(c.id));
              return (
                <path
                  key={String(c.id)}
                  d={d}
                  fill={isFocus ? "rgba(0,230,168,0.05)" : "rgba(120,145,180,0.035)"}
                  stroke={isFocus ? "rgba(0,230,168,0.36)" : "rgba(120,145,180,0.22)"}
                  strokeWidth={0.5 * strokeScale}
                  vectorEffect="non-scaling-stroke"
                  onMouseEnter={() => setHover(c.properties?.name ?? null)}
                  onMouseLeave={() => setHover(null)}
                  style={{ transition: "fill .2s" }}
                />
              );
            })}
          </g>

          {/* flows */}
          <g style={{ mixBlendMode: "screen" }}>
            {top.map((f, i) => {
              const o = REGION_COORDS[f.originId];
              const d = REGION_COORDS[f.destinationId];
              if (!o || !d) return null;
              const a = projection([o.lon, o.lat]);
              const b = projection([d.lon, d.lat]);
              if (!a || !b) return null;
              const [ax, ay] = a;
              const [bx, by] = b;
              const distance = Math.hypot(bx - ax, by - ay);
              const lift = Math.min(140, distance * 0.45);
              const mx = (ax + bx) / 2;
              const my = (ay + by) / 2 - lift;
              const grad = f.crossBorder ? "url(#g_xb)" : i % 2 ? "url(#g_in)" : "url(#g_in2)";
              const width = (0.8 + Math.min(4.5, f.share * 22)) * strokeScale;
              const pathD = `M${ax},${ay} Q${mx},${my} ${bx},${by}`;
              return (
                <g key={f.originId + f.destinationId + i}>
                  <path
                    d={pathD}
                    stroke={grad}
                    strokeWidth={width + 2 * strokeScale}
                    fill="none"
                    strokeLinecap="round"
                    opacity={0.35}
                    filter="url(#softGlow)"
                    vectorEffect="non-scaling-stroke"
                  />
                  <path
                    d={pathD}
                    stroke={grad}
                    strokeWidth={width}
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={f.crossBorder ? `${5 * strokeScale} ${4 * strokeScale}` : undefined}
                    vectorEffect="non-scaling-stroke"
                  />
                </g>
              );
            })}
          </g>

          {/* origins */}
          {Array.from(originSet.entries()).map(([id, o]) => {
            const p = projection([o.lon, o.lat]);
            if (!p) return null;
            const r = (3.4 + Math.log10(Math.max(1, o.flow / 200_000))) * strokeScale;
            return (
              <g key={"o" + id}>
                <circle cx={p[0]} cy={p[1]} r={r + 14 * strokeScale} fill="url(#originGlow)" />
                <circle cx={p[0]} cy={p[1]} r={r + 4 * strokeScale} fill="rgba(239,68,68,0.20)" />
                <circle cx={p[0]} cy={p[1]} r={r} fill="#ef4444">
                  <animate attributeName="opacity" values="1;.55;1" dur="2.4s" repeatCount="indefinite" />
                </circle>
                {showLabels && (
                  <text
                    x={p[0] + r + 4 * strokeScale}
                    y={p[1] - 4 * strokeScale}
                    fontSize={labelSize}
                    fill="#ef4444"
                    opacity={0.85}
                    style={{ fontFamily: "ui-monospace, monospace", paintOrder: "stroke" }}
                    stroke="rgba(4,6,12,.6)"
                    strokeWidth={2 * strokeScale}
                  >
                    {o.name.toUpperCase()}
                  </text>
                )}
              </g>
            );
          })}

          {/* destinations */}
          {Array.from(destSet.entries()).map(([id, d]) => {
            const p = projection([d.lon, d.lat]);
            if (!p) return null;
            const r = (3 + Math.log10(Math.max(1, d.flow / 200_000))) * strokeScale;
            return (
              <g key={"d" + id}>
                <circle cx={p[0]} cy={p[1]} r={r + 14 * strokeScale} fill="url(#destGlow)" />
                <circle cx={p[0]} cy={p[1]} r={r + 4 * strokeScale} fill="rgba(0,230,168,0.20)" />
                <circle cx={p[0]} cy={p[1]} r={r} fill="#00e6a8" />
                {showLabels && (
                  <text
                    x={p[0] + r + 4 * strokeScale}
                    y={p[1] - 4 * strokeScale}
                    fontSize={labelSize}
                    fill="#00e6a8"
                    opacity={0.95}
                    style={{ fontFamily: "ui-monospace, monospace", paintOrder: "stroke" }}
                    stroke="rgba(4,6,12,.6)"
                    strokeWidth={2 * strokeScale}
                  >
                    {d.name.toUpperCase()} · {fmt(d.flow)}
                  </text>
                )}
              </g>
            );
          })}
        </g>
      </svg>

      {/* hover tooltip */}
      {hover && (
        <div className="absolute top-3 left-3 px-2.5 py-1.5 rounded-md font-mono text-[10px] tracking-[0.12em] uppercase bg-deep/90 border border-line text-prime backdrop-blur pointer-events-none">
          ◉ {hover}
        </div>
      )}

      {/* zoom controls */}
      {showControls && (
        <>
          <div className="absolute top-3 right-3 flex flex-col gap-1.5 z-10">
            <button onClick={() => zoomBy(1.5)} title="Zoom in"
                    className="w-8 h-8 rounded-md bg-deep/90 border border-line text-prime hover:border-prime/40 transition text-lg leading-none backdrop-blur">+</button>
            <button onClick={() => zoomBy(1 / 1.5)} title="Zoom out"
                    className="w-8 h-8 rounded-md bg-deep/90 border border-line text-prime hover:border-prime/40 transition text-lg leading-none backdrop-blur">−</button>
            <button onClick={() => focusTo(0, 10, 1, "global")} title="Reset"
                    className="w-8 h-8 rounded-md bg-deep/90 border border-line text-muted hover:border-prime/40 hover:text-prime transition font-mono text-xs backdrop-blur">⌂</button>
            <div className="mt-1 px-2 py-1 rounded-md bg-deep/90 border border-line font-mono text-[9px] text-faint text-center backdrop-blur">
              {view.k.toFixed(1)}×
            </div>
          </div>

          <div className="absolute bottom-12 right-3 flex flex-col gap-1 z-10">
            {FOCUS_VIEWS.map((f) => (
              <button
                key={f.id}
                onClick={() => focusTo(f.lat, f.lon, f.k, f.id)}
                className={`px-2.5 py-1 rounded-md font-mono text-[10px] tracking-wider border backdrop-blur transition ${
                  activeFocus === f.id
                    ? "bg-prime/20 border-prime/60 text-prime"
                    : "bg-deep/85 border-line text-muted hover:border-prime/35 hover:text-white"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </>
      )}

      {/* legend */}
      <div className="absolute bottom-3 left-3 flex flex-wrap gap-3 font-mono text-[10px] text-muted pointer-events-none">
        <span className="flex items-center gap-1.5">
          <i className="w-2 h-2 rounded-full bg-crit inline-block" />
          Origin
        </span>
        <span className="flex items-center gap-1.5">
          <i className="w-2 h-2 rounded-full bg-prime inline-block" />
          Receiving
        </span>
        <span className="flex items-center gap-1.5">
          <i className="w-3 h-[2px] bg-flow inline-block" />
          Cross-border
        </span>
        <span className="flex items-center gap-1.5">
          <i className="w-3 h-[2px] bg-water inline-block" />
          Internal
        </span>
      </div>

      <div className="absolute bottom-3 right-3 font-mono text-[9px] tracking-[0.14em] text-faint pointer-events-none">
        NATURAL EARTH · drag to pan · zoom with + / −
      </div>
    </div>
  );
}

function Graticule({ projection }: { projection: GeoProjection }) {
  const lines: string[] = [];
  const p = geoPath(projection);
  for (let lon = -180; lon <= 180; lon += 30) {
    const coords: [number, number][] = [];
    for (let lat = -85; lat <= 85; lat += 5) coords.push([lon, lat]);
    const d = p({ type: "LineString", coordinates: coords });
    if (d) lines.push(d);
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    const coords: [number, number][] = [];
    for (let lon = -180; lon <= 180; lon += 5) coords.push([lon, lat]);
    const d = p({ type: "LineString", coordinates: coords });
    if (d) lines.push(d);
  }
  return (
    <g fill="none" stroke="rgba(120,145,180,.08)" strokeWidth={0.4} vectorEffect="non-scaling-stroke">
      {lines.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </g>
  );
}

const ORIGIN_COUNTRIES = new Set([
  "050", "704", "608", "356", "586", "818", "566", "686", "360", "840", "462", "798",
]);

const RECEIVE_COUNTRIES = new Set([
  "356", "704", "608", "360", "586", "818", "566", "404", "840", "528", "036", "764",
]);
