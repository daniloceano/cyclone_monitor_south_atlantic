"use client";

/**
 * Satellite image of the selected cyclone drawn ON THE MAP (front CM-05).
 *
 * The catalogue makes one 30° × 30° crop centred on the cyclone every 00 and
 * 12 UTC (south-atlantic-cyclone-catalogue, docs/satellite.md):
 *   - 2018–2020: GOES-16 ABI — enhanced infrared, water vapour, true colour (12 UTC);
 *   - 1980–2017: GridSat-B1 (NOAA CDR) — enhanced infrared and water vapour.
 *
 * Placement: the crop is plate carrée, centred on the track position at the image
 * time (lat ± 15°, lon ± 15°, 512 × 512 px). The map is Web Mercator, so a plain
 * image overlay would stretch it linearly in latitude and shift the cyclone by up
 * to ~2° at mid-latitudes. Each image is therefore re-projected row by row onto a
 * canvas (Mercator rows ← plate carrée rows) before it is laid on the map, so its
 * coastlines sit on the base map's. Longitude needs no change. The centre longitude
 * is the track's drawing longitude (continuous across ±180°), as for the markers.
 *
 * Interaction: times with an image are drawn as stars on the track (CycloneMap).
 * The image shown is the one nearest the selected timestep (within 12 h), at its
 * own position; a note says when it is not exactly the selected time. The control
 * in the top-right corner chooses the product, steps between image times (which
 * selects that timestep on the timeline), sets the opacity and hides the image.
 * The first image shown for a cyclone brings the map to it (once per cyclone);
 * stepping with the arrows re-centres the map on each new image, keeping the zoom;
 * "Zoom to image" fits it again.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ImageOverlay, Pane, Rectangle, useMap } from "react-leaflet";
import L from "leaflet";
import {
  SatelliteEntry,
  SatelliteLegend,
  SatelliteProduct,
  Timestep,
} from "@/types/cyclone";
import { satelliteImageUrl } from "@/lib/dataLoader";
import { isoMs } from "@/lib/useSatellite";
import MapControl from "./MapControl";

const PRODUCTS: { key: SatelliteProduct; label: string }[] = [
  { key: "ir", label: "Infrared" },
  { key: "wv", label: "Water vapour" },
  { key: "tc", label: "True colour" },
];

const SOURCE_LABELS: Record<SatelliteEntry["src"], string> = {
  goes16: "GOES-16 ABI (NOAA)",
  gridsat_b1: "GridSat-B1 (NOAA CDR)",
};

/** Half-size of the crop (degrees) and the largest gap to the selected time. */
const HALF = 15;
const MAX_GAP_MS = 12 * 3.6e6;
/** Web Mercator stops at ±85.0511°; rows beyond are dropped. */
const MERC_LIMIT = 85;

function fmtTime(iso: string): string {
  return `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)} ${iso.slice(11, 13)} UTC`;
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

const mercY = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
const mercLat = (y: number) => ((2 * Math.atan(Math.exp(y)) - Math.PI / 2) * 180) / Math.PI;

/**
 * Re-project a plate carrée crop spanning [south, north] to Mercator rows between
 * the clamped latitudes [s, n]. Returns an object URL of the new PNG.
 */
async function reprojectToMercator(
  url: string,
  south: number,
  north: number,
  s: number,
  n: number
): Promise<string> {
  const img = new Image();
  img.src = url;
  await img.decode();
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no 2d context");
  const yN = mercY(n);
  const yS = mercY(s);
  for (let r = 0; r < h; r++) {
    const lat = mercLat(yN - ((r + 0.5) / h) * (yN - yS));
    const src = Math.min(h - 1, Math.max(0, Math.floor(((north - lat) / (north - south)) * h)));
    ctx.drawImage(img, 0, src, w, 1, 0, r, w, 1);
  }
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/png"));
  if (!blob) throw new Error("canvas export failed");
  return URL.createObjectURL(blob);
}

interface Props {
  trackId: number;
  entries: SatelliteEntry[];
  legend: SatelliteLegend | null;
  timesteps: Timestep[];
  /** Drawing longitudes of the timesteps (continuous across ±180°). */
  drawLons: number[];
  selectedTimestep: Timestep | null;
  onTimestepSelect: (ts: Timestep) => void;
}

export default function SatelliteMapLayer({
  trackId,
  entries,
  legend,
  timesteps,
  drawLons,
  selectedTimestep,
  onTimestepSelect,
}: Props) {
  const [product, setProduct] = useState<SatelliteProduct>("ir");
  const [visible, setVisible] = useState(true);
  const [opacity, setOpacity] = useState(0.85);
  const [overlayUrl, setOverlayUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const map = useMap();
  const fittedFor = useRef<number | null>(null);

  const hasProduct = (p: SatelliteProduct) => entries.some((e) => e.p.includes(p));

  // Keep the product when the cyclone changes if it exists, else fall back to infrared.
  useEffect(() => {
    if (!entries.some((e) => e.p.includes(product))) setProduct("ir");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trackId, entries]);

  const available = useMemo(
    () => entries.filter((e) => e.p.includes(product)),
    [entries, product]
  );

  // Timestep index of each date, to place images and select times.
  const tsIndex = useMemo(() => {
    const m = new Map<string, number>();
    timesteps.forEach((t, i) => m.set(t.date, i));
    return m;
  }, [timesteps]);

  // Image nearest the selected timestep, within 12 h.
  const currentIdx = useMemo(() => {
    if (!selectedTimestep || available.length === 0) return -1;
    const t = isoMs(selectedTimestep.date);
    let best = 0;
    available.forEach((e, i) => {
      if (Math.abs(isoMs(e.t) - t) < Math.abs(isoMs(available[best].t) - t)) best = i;
    });
    return Math.abs(isoMs(available[best].t) - t) <= MAX_GAP_MS ? best : -1;
  }, [selectedTimestep, available]);
  const current = currentIdx >= 0 ? available[currentIdx] : null;

  // Crop box of the current image (drawing coordinates).
  const box = useMemo(() => {
    if (!current) return null;
    const i = tsIndex.get(current.t);
    if (i === undefined) return null;
    const lat = timesteps[i].lat;
    const lon = drawLons[i];
    const south = lat - HALF;
    const north = lat + HALF;
    return {
      south,
      north,
      s: Math.max(south, -MERC_LIMIT),
      n: Math.min(north, MERC_LIMIT),
      west: lon - HALF,
      east: lon + HALF,
    };
  }, [current, tsIndex, timesteps, drawLons]);

  // Load and re-project the image whenever the image, product or box changes.
  useEffect(() => {
    setFailed(false);
    if (!current || !box || !visible) {
      setOverlayUrl(null);
      return;
    }
    let alive = true;
    let made: string | null = null;
    reprojectToMercator(
      satelliteImageUrl(product, trackId, current.t),
      box.south,
      box.north,
      box.s,
      box.n
    )
      .then((u) => {
        made = u;
        if (alive) setOverlayUrl(u);
        else URL.revokeObjectURL(u);
      })
      .catch(() => {
        if (alive) {
          setOverlayUrl(null);
          setFailed(true);
        }
      });
    return () => {
      alive = false;
      if (made) URL.revokeObjectURL(made);
    };
  }, [current, box, product, trackId, visible]);

  const zoomToImage = useCallback(() => {
    if (!box) return;
    // Room on the right for this control, which sits over the map's top-right corner.
    map.fitBounds(
      [
        [box.s, box.west],
        [box.n, box.east],
      ],
      { paddingTopLeft: [30, 30], paddingBottomRight: [300, 30], maxZoom: 6 }
    );
  }, [map, box]);

  // Bring the map to the first image shown for this cyclone.
  useEffect(() => {
    if (overlayUrl && box && fittedFor.current !== trackId) {
      fittedFor.current = trackId;
      zoomToImage();
    }
  }, [overlayUrl, box, trackId, zoomToImage]);

  // Stepping with the arrows re-centres the map on the new image (zoom kept), offset
  // so the image sits in the middle of the area left of this control.
  const recenterNext = useRef(false);
  useEffect(() => {
    if (!box || !recenterNext.current) return;
    recenterNext.current = false;
    const centre = L.latLng((box.s + box.n) / 2, (box.west + box.east) / 2);
    const z = map.getZoom();
    const target = map.unproject(map.project(centre, z).add([135, 0]), z);
    map.panTo(target, { animate: true, duration: 0.4 });
  }, [map, box]);

  const selectImageTime = (iso: string, recenter = false) => {
    const i = tsIndex.get(iso);
    if (i === undefined) return;
    recenterNext.current = recenter;
    onTimestepSelect(timesteps[i]);
  };

  const offsetH =
    current && selectedTimestep
      ? Math.round((isoMs(current.t) - isoMs(selectedTimestep.date)) / 3.6e6)
      : null;
  const legendItem = legend?.products?.[product];
  const stops = legendItem?.stops;
  const src = current?.src ?? entries[0]?.src;

  // Arrows: from no image (or the first/last) step to the neighbouring image time.
  const prevEntry =
    currentIdx > 0
      ? available[currentIdx - 1]
      : currentIdx === -1 && selectedTimestep
        ? [...available].reverse().find((e) => isoMs(e.t) < isoMs(selectedTimestep.date))
        : undefined;
  const nextEntry =
    currentIdx >= 0
      ? available[currentIdx + 1]
      : selectedTimestep
        ? available.find((e) => isoMs(e.t) > isoMs(selectedTimestep.date))
        : available[0];

  return (
    <>
      <Pane name="satellite" style={{ zIndex: 450, pointerEvents: "none" }}>
        {overlayUrl && box && (
          <>
            <ImageOverlay
              url={overlayUrl}
              bounds={[
                [box.s, box.west],
                [box.n, box.east],
              ]}
              opacity={opacity}
              pane="satellite"
            />
            <Rectangle
              bounds={[
                [box.s, box.west],
                [box.n, box.east],
              ]}
              pathOptions={{
                color: "#334155",
                weight: 1,
                dashArray: "4 4",
                fill: false,
                interactive: false,
              }}
              pane="satellite"
            />
          </>
        )}
      </Pane>

      <MapControl position="topright">
        <div
          className="bg-white/95 rounded-lg shadow-md border border-slate-200 p-2.5 w-72 text-slate-700"
          data-testid="satellite-control"
        >
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <div className="min-w-0">
              <p className="text-xs font-semibold">Satellite image</p>
              {src && <p className="text-[10px] text-slate-500 truncate">{SOURCE_LABELS[src]}</p>}
            </div>
            <button
              onClick={() => setVisible((v) => !v)}
              className="text-[11px] px-2 py-0.5 rounded border border-slate-300 hover:bg-slate-100 flex-shrink-0"
              title={visible ? "Hide the image" : "Show the image"}
            >
              {visible ? "Hide" : "Show"}
            </button>
          </div>

          <div className="flex gap-1 mb-2">
            {PRODUCTS.map(({ key, label }) => {
              const enabled = hasProduct(key);
              return (
                <button
                  key={key}
                  disabled={!enabled}
                  onClick={() => {
                    setProduct(key);
                    setVisible(true);
                  }}
                  title={
                    enabled
                      ? label
                      : key === "tc"
                        ? "True colour exists only for 2018–2020 (GOES-16), at 12 UTC"
                        : "Not available for this cyclone"
                  }
                  className={`flex-1 whitespace-nowrap text-[11px] px-1 py-1 rounded border transition-colors ${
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

          {/* Image time with previous / next; stepping selects that timestep. */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => prevEntry && selectImageTime(prevEntry.t, true)}
              disabled={!prevEntry}
              className="text-sm leading-none px-2 py-1 rounded border border-slate-300 disabled:opacity-40 hover:bg-slate-100"
              title="Previous image"
              aria-label="Previous satellite image"
            >
              ‹
            </button>
            <div className="flex-1 text-center text-[11px] font-medium tabular-nums">
              {current ? fmtTime(current.t) : `${available.length} image times`}
            </div>
            <button
              onClick={() => nextEntry && selectImageTime(nextEntry.t, true)}
              disabled={!nextEntry}
              className="text-sm leading-none px-2 py-1 rounded border border-slate-300 disabled:opacity-40 hover:bg-slate-100"
              title="Next image"
              aria-label="Next satellite image"
            >
              ›
            </button>
          </div>

          {!current && (
            <p className="text-[10px] text-slate-500 mt-1.5 leading-snug">
              <span className="text-amber-500">★</span> on the track marks the times with an
              image. Click one, or use the arrows.
            </p>
          )}
          {current && offsetH !== null && offsetH !== 0 && (
            <p className="text-[10px] text-amber-700 mt-1 leading-snug">
              Nearest image: {Math.abs(offsetH)} h {offsetH > 0 ? "after" : "before"} the
              selected time (shown where the cyclone was then).
            </p>
          )}
          {current && failed && (
            <p className="text-[10px] text-red-600 mt-1">Image not found.</p>
          )}

          {current && visible && stops && stops.length > 1 && (
            <div className="mt-2">
              <div className="h-2 rounded" style={{ background: gradientFromStops(stops) }} />
              <div className="relative h-3 text-[10px] text-slate-500 mt-0.5">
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
              <p className="text-[10px] text-slate-500 mt-0.5 leading-snug">
                {legendItem?.label}
                {legendItem?.units ? ` (${legendItem.units})` : ""}
              </p>
            </div>
          )}
          {current && visible && product === "tc" && legendItem?.label && !stops && (
            <p className="text-[10px] text-slate-500 mt-1.5">{legendItem.label}</p>
          )}

          {current && visible && (
            <label className="flex items-center gap-2 mt-2 text-[10px] text-slate-500">
              Opacity
              <input
                type="range"
                min={0.2}
                max={1}
                step={0.05}
                value={opacity}
                onChange={(e) => setOpacity(Number(e.target.value))}
                className="flex-1 accent-slate-700"
                aria-label="Satellite image opacity"
              />
            </label>
          )}
          {current && visible && (
            <div className="flex items-center justify-between mt-1">
              <p className="text-[10px] text-slate-400">30° × 30° centred on the cyclone</p>
              <button
                onClick={zoomToImage}
                className="text-[10px] px-1.5 py-0.5 rounded border border-slate-300 hover:bg-slate-100"
              >
                Zoom to image
              </button>
            </div>
          )}
        </div>
      </MapControl>
    </>
  );
}
