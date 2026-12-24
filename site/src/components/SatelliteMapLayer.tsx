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
 *
 * Values (front CM-10): where the build has the brightness-temperature crops
 * (index entry "v"), infrared and water vapour are fetched as bytes, coloured here
 * with the chosen colour map (default: the catalogue's table, i.e. the CM-05 look),
 * drawn with Natural Earth coastlines and the 10° grid as the CM-05 images were, and
 * re-projected the same way. The value under the cursor is read from the bytes, not
 * from the picture, and shown next to the cursor and on the colour bar. Products or
 * builds without values fall back to the CM-05 WebP images.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ImageOverlay, Pane, Rectangle, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import {
  SatelliteEntry,
  SatelliteLegend,
  SatelliteProduct,
  Timestep,
} from "@/types/cyclone";
import { loadCoastlines, satelliteImageUrl, satelliteValueUrl } from "@/lib/dataLoader";
import {
  DEFAULT_ENCODING,
  Stops,
  buildLut,
  byteToValue,
  codeAt,
  colourMapsFor,
  colourise,
  fetchValueCrop,
  isValueProduct,
} from "@/lib/satelliteValues";
import { SHOWN_PRODUCTS, isoMs } from "@/lib/useSatellite";
import type { SatelliteView } from "@/lib/viewLink";
import { Formatters, named, useI18n } from "@/i18n";
import Explain from "./Explain";
import MapControl, { ControlCard } from "./MapControl";

const PRODUCTS: SatelliteProduct[] = SHOWN_PRODUCTS;

/** Half-size of the crop (degrees) and the largest gap to the selected time. */
const HALF = 15;
const MAX_GAP_MS = 12 * 3.6e6;
/** Web Mercator stops at ±85.0511°; rows beyond are dropped. */
const MERC_LIMIT = 85;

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

async function loadImage(url: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.src = url;
  await img.decode();
  return img;
}

/**
 * Re-project a plate carrée crop (an image or a canvas, w × h) spanning
 * [south, north] to Mercator rows between the clamped latitudes [s, n].
 * Returns an object URL of the new PNG.
 */
async function reprojectToMercator(
  source: CanvasImageSource,
  w: number,
  h: number,
  south: number,
  north: number,
  s: number,
  n: number
): Promise<string> {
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
    ctx.drawImage(source, 0, src, w, 1, 0, r, w, 1);
  }
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/png"));
  if (!blob) throw new Error("canvas export failed");
  return URL.createObjectURL(blob);
}

const COAST = "rgba(255, 215, 0, 1)"; // gold, as in the CM-05 images
const GRID = "rgba(255, 255, 255, 0.35)";

/**
 * Plate carrée canvas of a value crop: colours from the lookup table, then the
 * 10° grid and the coastlines (shifted by ±360° when the box crosses ±180°).
 */
function valueCanvas(
  rgba: Uint8ClampedArray,
  w: number,
  h: number,
  box: { west: number; east: number; south: number; north: number },
  rings: number[][] | null
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no 2d context");
  ctx.putImageData(new ImageData(new Uint8ClampedArray(rgba), w, h), 0, 0);
  const sx = w / (box.east - box.west);
  const sy = h / (box.north - box.south);
  ctx.lineWidth = 1;
  ctx.strokeStyle = GRID;
  ctx.beginPath();
  for (let g = Math.ceil(box.west / 10) * 10; g <= box.east; g += 10) {
    const x = Math.round((g - box.west) * sx) + 0.5;
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
  }
  for (let g = Math.ceil(box.south / 10) * 10; g <= box.north; g += 10) {
    const y = Math.round((box.north - g) * sy) + 0.5;
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
  }
  ctx.stroke();
  if (rings) {
    ctx.strokeStyle = COAST;
    ctx.beginPath();
    for (const ring of rings) {
      let lo0 = Infinity, lo1 = -Infinity, la0 = Infinity, la1 = -Infinity;
      for (let i = 0; i < ring.length; i += 2) {
        lo0 = Math.min(lo0, ring[i]);
        lo1 = Math.max(lo1, ring[i]);
        la0 = Math.min(la0, ring[i + 1]);
        la1 = Math.max(la1, ring[i + 1]);
      }
      if (la1 < box.south || la0 > box.north) continue;
      for (const shift of [-360, 0, 360]) {
        if (lo1 + shift < box.west || lo0 + shift > box.east) continue;
        for (let i = 0; i < ring.length; i += 2) {
          const x = (ring[i] + shift - box.west) * sx;
          const y = (box.north - ring[i + 1]) * sy;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      }
    }
    ctx.stroke();
  }
  return canvas;
}

/**
 * Value text; at the ends of the encoded range (bytes 1 and 255) the source value was
 * at or beyond the range and was clipped, so it is shown as "≤" / "≥" (CM-10).
 */
function fmtValue(v: number, f: Formatters, b?: number): string {
  const sign = b === 1 ? "≤ " : b === 255 ? "≥ " : "";
  return `${sign}${f.num(v, 1).replace("-", "−")} °C (${sign}${f.num(v + 273.15, 1)} K)`;
}

/** Width kept free for the control: none on phones, where it is closed by default. */
const controlRoom = (map: L.Map) => (map.getSize().x < 700 ? 30 : 300);

/** All the layer needs of a cyclone: where and when (UTC, no zone). */
type SatellitePoint = Pick<Timestep, "date" | "lat" | "lon">;

interface Props {
  /** Catalogue ID, or the text id of a notable case (gallery, front CM-12). */
  trackId: number | string;
  entries: SatelliteEntry[];
  legend: SatelliteLegend | null;
  timesteps: SatellitePoint[];
  /** Drawing longitudes of the timesteps (continuous across ±180°). */
  drawLons: number[];
  selectedTimestep: SatellitePoint | null;
  onTimestepSelect: (index: number) => void;
  /** The play is running: the cyclone stays in the centre of the map. */
  follow: boolean;
  /** Product and visibility, held by the page (they are part of the direct link). */
  view: SatelliteView;
  onViewChange: (v: SatelliteView) => void;
  /** True while the image of the current time is being fetched or drawn. */
  onBusyChange: (busy: boolean) => void;
}

export default function SatelliteMapLayer({
  trackId,
  entries,
  legend,
  timesteps,
  drawLons,
  selectedTimestep,
  onTimestepSelect,
  follow,
  view,
  onViewChange,
  onBusyChange,
}: Props) {
  const { t, f } = useI18n();
  const { product, visible } = view;
  const [opacity, setOpacity] = useState(0.85);
  const [overlayUrl, setOverlayUrl] = useState<string | null>(null);
  const [drawnKey, setDrawnKey] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [mapIds, setMapIds] = useState<Record<"ir" | "wv", string>>({ ir: "grey", wv: "grey" });
  const [crop, setCrop] = useState<{ key: string; codes: Uint8Array } | null>(null);
  const [rings, setRings] = useState<number[][] | null>(null);
  const [hover, setHover] = useState<{ x: number; y: number; v: number | null; b: number } | null>(null);
  const map = useMap();
  const fittedFor = useRef<number | string | null>(null);

  const hasProduct = (p: SatelliteProduct) => entries.some((e) => e.p.includes(p));

  // Keep the product when the cyclone changes if it exists, else fall back to infrared.
  useEffect(() => {
    if (!entries.some((e) => e.p.includes(product))) onViewChange({ ...view, product: "ir" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trackId, entries]);

  const available = useMemo(
    () => entries.filter((e) => e.p.includes(product)),
    [entries, product]
  );

  // Timestep index of each date, to place images and select times.
  const tsIndex = useMemo(() => {
    const m = new Map<string, number>();
    timesteps.forEach((s, i) => m.set(s.date, i));
    return m;
  }, [timesteps]);

  // Image nearest the selected timestep, within 12 h.
  const currentIdx = useMemo(() => {
    if (!selectedTimestep || available.length === 0) return -1;
    const sel = isoMs(selectedTimestep.date);
    let best = 0;
    available.forEach((e, i) => {
      if (Math.abs(isoMs(e.t) - sel) < Math.abs(isoMs(available[best].t) - sel)) best = i;
    });
    return Math.abs(isoMs(available[best].t) - sel) <= MAX_GAP_MS ? best : -1;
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

  // Values (CM-10) for this image and product?
  const valueProduct = isValueProduct(product) && current?.v?.includes(product) ? product : null;
  const encoding = (valueProduct && legend?.encoding?.[valueProduct]) || DEFAULT_ENCODING;
  const cropKey = current && valueProduct ? `${trackId}/${valueProduct}/${current.t}` : null;
  const colourMaps = useMemo(
    () => (valueProduct ? colourMapsFor(valueProduct, legend?.products?.[valueProduct]?.stops) : []),
    [valueProduct, legend]
  );
  const colourMap = valueProduct
    ? (colourMaps.find((m) => m.id === mapIds[valueProduct]) ?? colourMaps[0])
    : undefined;

  // Coastlines, once, when the first value crop is shown.
  useEffect(() => {
    if (cropKey && !rings) loadCoastlines().then((r) => r && setRings(r));
  }, [cropKey, rings]);

  // Tell the page (play of the life cycle) while the current image is not on the map yet.
  const imageKey = current && visible ? `${trackId}/${product}/${current.t}` : null;
  const busy = imageKey !== null && !failed && drawnKey !== imageKey;
  useEffect(() => {
    onBusyChange(busy);
    return () => onBusyChange(false);
  }, [busy, onBusyChange]);

  // Fetch the bytes of a value crop.
  useEffect(() => {
    if (!cropKey || !current || !valueProduct || !visible) return;
    if (crop?.key === cropKey) return;
    let alive = true;
    setFailed(false);
    fetchValueCrop(satelliteValueUrl(valueProduct, trackId, current.t), encoding)
      .then((codes) => alive && setCrop({ key: cropKey, codes }))
      .catch(() => {
        if (alive) {
          setOverlayUrl(null);
          setFailed(true);
        }
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cropKey, visible]);

  const codes = crop && crop.key === cropKey ? crop.codes : null;

  // Draw the overlay: coloured values (CM-10) or the CM-05 image, re-projected.
  useEffect(() => {
    if (!current || !box || !visible) {
      setOverlayUrl(null);
      return;
    }
    if (valueProduct && !codes) return; // bytes still loading
    if (!valueProduct) setFailed(false);
    let alive = true;
    let made: string | null = null;
    const draw = valueProduct
      ? Promise.resolve().then(() => {
          const lut = buildLut(colourMap!.stops, encoding);
          const canvas = valueCanvas(
            colourise(codes!, lut),
            encoding.width,
            encoding.height,
            box,
            rings
          );
          return reprojectToMercator(canvas, encoding.width, encoding.height, box.south, box.north, box.s, box.n);
        })
      : loadImage(satelliteImageUrl(product, trackId, current.t)).then((img) =>
          reprojectToMercator(img, img.naturalWidth, img.naturalHeight, box.south, box.north, box.s, box.n)
        );
    draw
      .then((u) => {
        made = u;
        if (alive) {
          setOverlayUrl(u);
          setDrawnKey(imageKey);
        } else URL.revokeObjectURL(u);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, box, product, trackId, visible, valueProduct, codes, colourMap, rings]);

  // Value under the cursor, read from the bytes.
  useMapEvents({
    mousemove(e) {
      if (!codes || !box || !visible) {
        if (hover) setHover(null);
        return;
      }
      const b = codeAt(codes, encoding, box, e.latlng.lat, e.latlng.lng);
      if (b === null) {
        if (hover) setHover(null);
        return;
      }
      const v = byteToValue(b, encoding);
      setHover({ x: e.containerPoint.x, y: e.containerPoint.y, v: Number.isNaN(v) ? null : v, b });
    },
    mouseout() {
      setHover(null);
    },
  });
  useEffect(() => setHover(null), [cropKey, visible]);

  const zoomToImage = useCallback(() => {
    if (!box) return;
    // Room on the right for this control, which sits over the map's top-right corner.
    map.fitBounds(
      [
        [box.s, box.west],
        [box.n, box.east],
      ],
      { paddingTopLeft: [30, 30], paddingBottomRight: [controlRoom(map), 30], maxZoom: 6 }
    );
  }, [map, box]);

  // Bring the map to the first image shown for this cyclone.
  useEffect(() => {
    if (overlayUrl && box && fittedFor.current !== trackId) {
      fittedFor.current = trackId;
      const i = follow && selectedTimestep ? tsIndex.get(selectedTimestep.date) : undefined;
      if (i === undefined) {
        zoomToImage();
        return;
      }
      // During the play only the zoom is taken from the image: fitting it beside this
      // control would move the cyclone off the centre (IDEAS I-39).
      const image = L.latLngBounds([box.s, box.west], [box.n, box.east]);
      const zoom = Math.min(6, map.getBoundsZoom(image, false, L.point(controlRoom(map) + 30, 60)));
      map.setView([timesteps[i].lat, drawLons[i]], zoom);
    }
  }, [overlayUrl, box, trackId, zoomToImage, follow, selectedTimestep, tsIndex, timesteps, drawLons, map]);

  // Stepping with the arrows re-centres the map on the new image (zoom kept), offset
  // so the image sits in the middle of the area left of this control.
  const recenterNext = useRef(false);
  useEffect(() => {
    if (!box || !recenterNext.current) return;
    recenterNext.current = false;
    const centre = L.latLng((box.s + box.n) / 2, (box.west + box.east) / 2);
    const z = map.getZoom();
    const target = map.unproject(map.project(centre, z).add([controlRoom(map) / 2 - 15, 0]), z);
    map.panTo(target, { animate: true, duration: 0.4 });
  }, [map, box]);

  const selectImageTime = (iso: string, recenter = false) => {
    const i = tsIndex.get(iso);
    if (i === undefined) return;
    recenterNext.current = recenter;
    onTimestepSelect(i);
  };

  const offsetH =
    current && selectedTimestep
      ? Math.round((isoMs(current.t) - isoMs(selectedTimestep.date)) / 3.6e6)
      : null;
  const legendItem = legend?.products?.[product];
  const stops: Stops | undefined = colourMap?.stops ?? legendItem?.stops;
  const hoverPct =
    hover && hover.v !== null && stops && stops.length > 1
      ? Math.min(100, Math.max(0, stopPercent(stops, hover.v)))
      : null;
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
        <ControlCard title={t.sat.title} className="w-72" testId="satellite-control">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <div className="min-w-0">
              {src && <p className="text-[10px] text-slate-500 truncate">{t.sat.sources[src]}</p>}
            </div>
            <button
              onClick={() => onViewChange({ product, visible: !visible })}
              className="text-[11px] px-2 py-0.5 rounded border border-slate-300 hover:bg-slate-100 flex-shrink-0"
              title={visible ? t.sat.hideTip : t.sat.showTip}
            >
              {visible ? t.sat.hide : t.sat.show}
            </button>
          </div>

          <div className="flex gap-1 mb-2">
            {PRODUCTS.map((key) => {
              const label = t.sat.products[key];
              const enabled = hasProduct(key);
              return (
                <button
                  key={key}
                  disabled={!enabled}
                  onClick={() => onViewChange({ product: key, visible: true })}
                  title={
                    enabled
                      ? label
                      : key === "tc"
                        ? t.sat.tcOnly
                        : t.sat.notAvailable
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

          <Explain key={product} overlay topic={product} className="mb-2" />

          {/* Image time with previous / next; stepping selects that timestep. */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => prevEntry && selectImageTime(prevEntry.t, true)}
              disabled={!prevEntry}
              className="text-sm leading-none px-2 py-1 rounded border border-slate-300 disabled:opacity-40 hover:bg-slate-100"
              title={t.sat.prev}
              aria-label={t.sat.prev}
            >
              ‹
            </button>
            <div className="flex-1 text-center text-[11px] font-medium tabular-nums">
              {current ? f.datetime(current.t) : t.sat.times(f.int(available.length))}
            </div>
            <button
              onClick={() => nextEntry && selectImageTime(nextEntry.t, true)}
              disabled={!nextEntry}
              className="text-sm leading-none px-2 py-1 rounded border border-slate-300 disabled:opacity-40 hover:bg-slate-100"
              title={t.sat.next}
              aria-label={t.sat.next}
            >
              ›
            </button>
          </div>

          {!current && (
            <p className="text-[10px] text-slate-500 mt-1.5 leading-snug">
              {typeof trackId === "string"
                ? t.sat.pickPosition
                : t.sat.stars(<span className="text-amber-500">★</span>)}
            </p>
          )}
          {current && offsetH !== null && offsetH !== 0 && (
            <p className="text-[10px] text-amber-700 mt-1 leading-snug">
              {t.sat.nearest(String(Math.abs(offsetH)), offsetH > 0)}
            </p>
          )}
          {current && failed && (
            <p className="text-[10px] text-red-600 mt-1">{t.sat.notFound}</p>
          )}

          {current && visible && stops && stops.length > 1 && (
            <div className="mt-2">
              <div className="relative">
                <div className="h-2 rounded" style={{ background: gradientFromStops(stops) }} />
                {hoverPct !== null && (
                  <div
                    className="absolute -top-0.5 h-3 w-0.5 bg-slate-900 -translate-x-1/2"
                    style={{ left: `${hoverPct}%` }}
                  />
                )}
              </div>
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
                {legendItem
                  ? named(
                      t.data.satellite,
                      // "Enhanced" names the catalogue's colour table only
                      colourMap && colourMap.id !== "catalogue"
                        ? legendItem.label.replace(/^Enhanced infrared/, "Infrared")
                        : legendItem.label
                    )
                  : null}
                {legendItem?.units ? ` (${legendItem.units})` : ""}
              </p>
              {valueProduct && colourMaps.length > 1 && (
                <label className="flex items-center gap-2 mt-1.5 text-[10px] text-slate-500">
                  {t.sat.colours}
                  <select
                    value={colourMap?.id}
                    onChange={(e) => setMapIds((m) => ({ ...m, [valueProduct]: e.target.value }))}
                    className="flex-1 text-[11px] border border-slate-300 rounded px-1 py-0.5 bg-white text-slate-700"
                    aria-label={t.sat.colourMap}
                    data-testid="satellite-colour-map"
                  >
                    {colourMaps.map((m) => (
                      <option key={m.id} value={m.id}>
                        {t.sat.colourMaps[valueProduct][m.id]}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {valueProduct && (
                <p className="text-[10px] text-slate-400 mt-1 leading-snug">
                  {hover
                    ? hover.v === null
                      ? t.sat.cursorNoData
                      : t.sat.cursor(fmtValue(hover.v, f, hover.b))
                    : t.sat.point}
                </p>
              )}
            </div>
          )}
          {current && visible && product === "tc" && legendItem?.label && !stops && (
            <p className="text-[10px] text-slate-500 mt-1.5">{named(t.data.satellite, legendItem.label)}</p>
          )}

          {current && visible && (
            <label className="flex items-center gap-2 mt-2 text-[10px] text-slate-500">
              {t.sat.opacity}
              <input
                type="range"
                min={0.2}
                max={1}
                step={0.05}
                value={opacity}
                onChange={(e) => setOpacity(Number(e.target.value))}
                className="flex-1 accent-slate-700"
                aria-label={t.sat.opacityLabel}
              />
            </label>
          )}
          {current && visible && (
            <div className="flex items-center justify-between mt-1">
              <p className="text-[10px] text-slate-400">{t.sat.crop}</p>
              <button
                onClick={zoomToImage}
                className="text-[10px] px-1.5 py-0.5 rounded border border-slate-300 hover:bg-slate-100"
              >
                {t.sat.zoom}
              </button>
            </div>
          )}
        </ControlCard>
      </MapControl>

      {hover &&
        createPortal(
          <div
            className="absolute z-[1000] pointer-events-none bg-white/90 text-slate-800 text-[11px] tabular-nums px-1.5 py-0.5 rounded shadow border border-slate-300 whitespace-nowrap"
            style={{ left: hover.x + 14, top: hover.y + 14 }}
            data-testid="satellite-value"
          >
            {hover.v === null ? t.sat.noData : fmtValue(hover.v, f, hover.b)}
          </div>,
          map.getContainer()
        )}
    </>
  );
}
