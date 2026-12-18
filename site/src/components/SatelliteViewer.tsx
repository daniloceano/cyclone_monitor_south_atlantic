"use client";

/**
 * Satellite images of the selected cyclone (front CM-05).
 *
 * One 30°×30° crop centred on the cyclone every 00 and 12 UTC, made by the
 * catalogue (south-atlantic-cyclone-catalogue, docs/satellite.md):
 *   - 2018–2020: GOES-16 ABI — enhanced infrared, water vapour, true colour (12 UTC);
 *   - 1980–2017: GridSat-B1 (NOAA CDR) — enhanced infrared and water vapour.
 *
 * The viewer follows the panel's timeline: when a timestep is selected it shows
 * the image nearest in time; clicking an image time selects that timestep.
 */

import { useEffect, useMemo, useState } from "react";
import {
  SatelliteEntry,
  SatelliteLegend,
  SatelliteProduct,
  Timestep,
} from "@/types/cyclone";
import {
  loadSatelliteIndex,
  loadSatelliteLegend,
  satelliteImageUrl,
} from "@/lib/dataLoader";

const PRODUCTS: { key: SatelliteProduct; label: string }[] = [
  { key: "ir", label: "Infrared" },
  { key: "wv", label: "Water vapour" },
  { key: "tc", label: "True colour" },
];

const SOURCE_LABELS: Record<SatelliteEntry["src"], string> = {
  goes16: "GOES-16 ABI (NOAA)",
  gridsat_b1: "GridSat-B1 (NOAA CDR)",
};

interface Props {
  trackId: number;
  year: number;
  timesteps: Timestep[];
  selectedTimestep: Timestep | null;
  onTimestepSelect: (ts: Timestep | null) => void;
}

const ms = (iso: string) => Date.parse(iso.endsWith("Z") ? iso : `${iso}Z`);

function fmtTime(iso: string): string {
  return `${iso.slice(8, 10)}/${iso.slice(5, 7)} ${iso.slice(11, 13)} UTC`;
}

/** Position (0–100 %) of a value along the colour bar; stops run warm to cold. */
function stopPercent(stops: [number, string][], v: number): number {
  const first = stops[0][0];
  const last = stops[stops.length - 1][0];
  return first === last ? 0 : ((first - v) / (first - last)) * 100;
}

/** CSS gradient with each colour placed at its value (repeated values = sharp step). */
function gradientFromStops(stops: [number, string][]): string {
  const parts = stops.map(([v, c]) => `${c} ${stopPercent(stops, v).toFixed(2)}%`);
  return `linear-gradient(to right, ${parts.join(", ")})`;
}

/** Tick labels at round values (every 20 or 10 units) between the ends of the bar. */
function tickValues(stops: [number, string][]): number[] {
  const hi = Math.max(stops[0][0], stops[stops.length - 1][0]);
  const lo = Math.min(stops[0][0], stops[stops.length - 1][0]);
  const step = hi - lo >= 80 ? 20 : 10;
  const out: number[] = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) out.push(v);
  return out;
}

export default function SatelliteViewer({
  trackId,
  year,
  timesteps,
  selectedTimestep,
  onTimestepSelect,
}: Props) {
  // undefined = loading; null = no satellite data in this build/year
  const [entries, setEntries] = useState<SatelliteEntry[] | null | undefined>(undefined);
  const [legend, setLegend] = useState<SatelliteLegend | null>(null);
  const [product, setProduct] = useState<SatelliteProduct>("ir");
  const [localIdx, setLocalIdx] = useState(0);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    let alive = true;
    setEntries(undefined);
    setLocalIdx(0);
    loadSatelliteIndex(year).then((idx) => {
      if (!alive) return;
      setEntries(idx ? (idx.tracks[String(trackId)] ?? []) : null);
    });
    loadSatelliteLegend().then((l) => alive && setLegend(l));
    return () => {
      alive = false;
    };
  }, [trackId, year]);

  // Times that have the chosen product (true colour exists only at 12 UTC, GOES era).
  const available = useMemo(
    () => (entries ?? []).filter((e) => e.p.includes(product)),
    [entries, product]
  );
  const hasProduct = (p: SatelliteProduct) => (entries ?? []).some((e) => e.p.includes(p));

  // Follow the timeline: nearest image time to the selected timestep.
  useEffect(() => {
    if (!selectedTimestep || available.length === 0) return;
    const t = ms(selectedTimestep.date);
    let best = 0;
    available.forEach((e, i) => {
      if (Math.abs(ms(e.t) - t) < Math.abs(ms(available[best].t) - t)) best = i;
    });
    setLocalIdx(best);
  }, [selectedTimestep, available]);

  useEffect(() => setImgError(false), [product, localIdx, trackId]);

  // A build without satellite data: nothing to show.
  if (entries === null) return null;

  const idx = Math.min(localIdx, Math.max(0, available.length - 1));
  const current = available[idx] ?? null;
  const offsetH =
    current && selectedTimestep
      ? Math.round((ms(current.t) - ms(selectedTimestep.date)) / 3.6e6)
      : null;

  const selectTime = (iso: string) => {
    const ts = timesteps.find((t) => t.date === iso);
    if (ts) onTimestepSelect(ts);
    else setLocalIdx(available.findIndex((e) => e.t === iso));
  };

  const legendItem = legend?.products?.[product];
  const stops = legendItem?.stops;

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5" data-testid="satellite-viewer">
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-semibold text-slate-700">Satellite images</p>
        {current && <span className="text-[10px] text-slate-500">{SOURCE_LABELS[current.src]}</span>}
      </div>

      {entries === undefined ? (
        <p className="text-xs text-gray-500">Loading images…</p>
      ) : entries.length === 0 ? (
        <p className="text-xs text-gray-500">
          No satellite images for this cyclone (the archive used starts in 1980).
        </p>
      ) : (
        <>
          {/* Product selector */}
          <div className="flex gap-1 mb-2">
            {PRODUCTS.map(({ key, label }) => {
              const enabled = hasProduct(key);
              return (
                <button
                  key={key}
                  disabled={!enabled}
                  onClick={() => setProduct(key)}
                  title={
                    enabled
                      ? label
                      : key === "tc"
                        ? "True colour exists only for 2018–2020 (GOES-16), at 12 UTC"
                        : "Not available for this cyclone"
                  }
                  className={`flex-1 text-[11px] px-1.5 py-1 rounded border transition-colors ${
                    product === key
                      ? "bg-slate-700 text-white border-slate-700"
                      : enabled
                        ? "bg-white text-slate-700 border-slate-300 hover:bg-slate-100"
                        : "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {current ? (
            <>
              {/* Image with a cross at the cyclone centre (the crop is centred on it) */}
              <div className="relative w-full aspect-square bg-gray-200 rounded overflow-hidden">
                {!imgError ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={`${product}-${current.t}`}
                    src={satelliteImageUrl(product, trackId, current.t)}
                    alt={`${PRODUCTS.find((p) => p.key === product)?.label} image of cyclone ${trackId} at ${current.t} UTC`}
                    className="w-full h-full object-contain"
                    onError={() => setImgError(true)}
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-xs text-gray-500">
                    Image not found
                  </div>
                )}
                <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                  <div className="w-4 h-4 relative">
                    <div className="absolute left-1/2 top-0 bottom-0 w-px -translate-x-1/2 bg-red-500" />
                    <div className="absolute top-1/2 left-0 right-0 h-px -translate-y-1/2 bg-red-500" />
                  </div>
                </div>
                <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-[10px] px-1.5 py-0.5 flex justify-between">
                  <span>{current.t.replace("T", " ").slice(0, 16)} UTC</span>
                  <span>30° × 30°, centred on the cyclone</span>
                </div>
              </div>

              {offsetH !== null && offsetH !== 0 && (
                <p className="text-[10px] text-amber-700 mt-1">
                  Nearest image: {Math.abs(offsetH)} h {offsetH > 0 ? "after" : "before"} the selected time.
                </p>
              )}

              {/* Colour bar */}
              {stops && stops.length > 1 && (
                <div className="mt-1.5">
                  <div
                    className="h-2 rounded"
                    style={{ background: gradientFromStops(stops) }}
                  />
                  <div className="relative h-3 text-[10px] text-gray-500 mt-0.5">
                    {tickValues(stops).map((v) => (
                      <span
                        key={v}
                        className={`absolute ${
                          stopPercent(stops, v) < 5
                            ? ""
                            : stopPercent(stops, v) > 95
                              ? "-translate-x-full"
                              : "-translate-x-1/2"
                        }`}
                        style={{ left: `${stopPercent(stops, v)}%` }}
                      >
                        {v}
                      </span>
                    ))}
                  </div>
                  <p className="text-[10px] text-gray-500 mt-0.5">
                    {legendItem?.label}
                    {legendItem?.units ? ` (${legendItem.units})` : ""}
                  </p>
                </div>
              )}

              {/* Image times; clicking one selects that timestep on the timeline */}
              <div className="flex items-center gap-1 mt-2">
                <button
                  onClick={() => idx > 0 && selectTime(available[idx - 1].t)}
                  disabled={idx === 0}
                  className="text-xs px-1.5 py-0.5 rounded border border-slate-300 disabled:opacity-40"
                  title="Previous image"
                >
                  ‹
                </button>
                <div className="flex-1 flex gap-1 overflow-x-auto">
                  {available.map((e, i) => (
                    <button
                      key={e.t}
                      onClick={() => selectTime(e.t)}
                      className={`flex-shrink-0 text-[10px] px-1.5 py-0.5 rounded border ${
                        i === idx
                          ? "bg-slate-700 text-white border-slate-700"
                          : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {fmtTime(e.t)}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => idx < available.length - 1 && selectTime(available[idx + 1].t)}
                  disabled={idx >= available.length - 1}
                  className="text-xs px-1.5 py-0.5 rounded border border-slate-300 disabled:opacity-40"
                  title="Next image"
                >
                  ›
                </button>
              </div>
            </>
          ) : (
            <p className="text-xs text-gray-500">No image of this product for this cyclone.</p>
          )}
        </>
      )}
    </div>
  );
}
