"use client";

/**
 * ERA5 fields around the open cyclone, drawn ON THE MAP (front CM-11).
 *
 * Data: the catalogue's regional ERA5 store (lib/era5.ts): every 6 h, 0.703125° grid,
 * 90° S – 20° N, all longitudes. Only the files of the times looked at are fetched
 * (≈ 30–60 kB each), plus the neighbouring times so stepping along the track is quick.
 *
 * Time: the field shown is the 6-hourly ERA5 time nearest the timestep selected on
 * the track or in the panel (at most 3 h away; the control says so when it is not
 * exact). With no timestep selected, the cyclone's first timestep is used.
 *
 * Window: the cyclone's whole track plus a 15° margin, fixed while the cyclone is
 * open, so stepping in time does not move the picture. It is drawn on a canvas
 * directly in Web Mercator (every pixel samples the plate carrée grid bilinearly),
 * at the map's current resolution, and redrawn after zooming.
 *
 * Layers (one at a time, chosen in the top-left control):
 *   Surface  — mean sea level pressure (contours every 4 hPa) + 10 m wind;
 *   500 hPa  — geopotential height (contours every 6 dam) + wind;
 *   250 hPa  — wind (jet streams).
 * Wind speed is shaded in discrete bands of the site's wind palette (CM-09:
 * every colour scale is banded); arrows point where the wind blows TO, with a
 * length proportional to the speed. Shading, contours and arrows can be switched
 * off; the value under the cursor is read from the fields, not from the picture.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ImageOverlay, Pane, useMap, useMapEvents } from "react-leaflet";
import { Timestep } from "@/types/cyclone";
import { WIND_PALETTE } from "@/lib/colors";
import {
  ERA5_LAYERS,
  Era5Grid,
  Era5LayerId,
  Era5Meta,
  compass,
  contourLevels,
  contourSegments,
  loadEra5Grid,
  loadEra5Meta,
  nearestEra5Time,
  sample,
  stampOf,
  windBand,
  windBandsLegend,
  windFrom,
} from "@/lib/era5";
import MapControl from "./MapControl";

const MARGIN = 15; // degrees around the track
const MERC_LIMIT = 85;
const MAX_PX = 1800;
const ARROW_SPACING_PX = 42;

const mercY = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
const mercLat = (y: number) => ((2 * Math.atan(Math.exp(y)) - Math.PI / 2) * 180) / Math.PI;

const hexRgb = (h: string): [number, number, number] => [
  parseInt(h.slice(1, 3), 16),
  parseInt(h.slice(3, 5), 16),
  parseInt(h.slice(5, 7), 16),
];
const PALETTE_RGB = WIND_PALETTE.map(hexRgb);

// The chosen layer and switches are kept when another cyclone is opened.
let lastLayer: Era5LayerId | "off" = "off";
let lastShow = { shade: true, contours: true, arrows: true };
let lastOpacity = 0.7;

function fmtTime(iso: string): string {
  return `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)} ${iso.slice(11, 13)} UTC`;
}

interface Box {
  south: number;
  north: number;
  west: number;
  east: number;
}

interface Fields {
  key: string;
  u: Era5Grid;
  v: Era5Grid;
  c: Era5Grid | null;
}

/** Draw the layer for the window on a Mercator canvas; returns an object URL. */
async function drawLayer(
  f: Fields,
  layer: (typeof ERA5_LAYERS)[number],
  box: Box,
  W: number,
  H: number,
  show: { shade: boolean; contours: boolean; arrows: boolean }
): Promise<string> {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no 2d context");
  const yN = mercY(box.north);
  const yS = mercY(box.south);
  const rowLat = new Float64Array(H);
  for (let r = 0; r < H; r++) rowLat[r] = mercLat(yN - ((r + 0.5) / H) * (yN - yS));
  const colLon = new Float64Array(W);
  for (let c = 0; c < W; c++) colLon[c] = box.west + ((c + 0.5) / W) * (box.east - box.west);
  const px = (lat: number, lon: number): [number, number] => [
    ((lon - box.west) / (box.east - box.west)) * W,
    ((yN - mercY(lat)) / (yN - yS)) * H,
  ];

  if (show.shade) {
    const img = ctx.createImageData(W, H);
    const d = img.data;
    for (let r = 0; r < H; r++) {
      for (let c = 0; c < W; c++) {
        const u = sample(f.u, rowLat[r], colLon[c]);
        const v = sample(f.v, rowLat[r], colLon[c]);
        const b = windBand(Math.hypot(u, v), layer.wind);
        if (b < 0) continue;
        const o = (r * W + c) * 4;
        const [R, G, B] = PALETTE_RGB[b];
        d[o] = R;
        d[o + 1] = G;
        d[o + 2] = B;
        d[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  // Contours: marching squares on the grid nodes inside the window.
  if (show.contours && layer.contour && f.c) {
    const g = f.c;
    const r0 = Math.max(0, Math.floor((box.north - g.latFirst) / g.dlat));
    const r1 = Math.min(g.rows - 1, Math.ceil((box.south - g.latFirst) / g.dlat));
    const c0 = Math.floor((box.west - g.lonFirst) / g.dlon);
    const c1 = Math.ceil((box.east - g.lonFirst) / g.dlon);
    const rows = r1 - r0 + 1;
    const cols = c1 - c0 + 1;
    if (rows > 1 && cols > 1) {
      const win = new Float32Array(rows * cols);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const gc = (((c0 + c) % g.cols) + g.cols) % g.cols;
          win[r * cols + c] = g.values[(r0 + r) * g.cols + gc];
        }
      }
      const toPx = (rr: number, cc: number) =>
        px(g.latFirst + (r0 + rr) * g.dlat, g.lonFirst + (c0 + cc) * g.dlon);
      const labels: { x: number; y: number; text: string }[] = [];
      for (const level of contourLevels(win, layer.contour.interval)) {
        const seg = contourSegments(win, rows, cols, level);
        if (seg.length === 0) continue;
        const strong = level === layer.contour.emphasise;
        ctx.strokeStyle = "rgba(15, 23, 42, 0.9)";
        ctx.lineWidth = strong ? 2.2 : 1.1;
        ctx.beginPath();
        for (let i = 0; i < seg.length; i += 4) {
          const [x0, y0] = toPx(seg[i], seg[i + 1]);
          const [x1, y1] = toPx(seg[i + 2], seg[i + 3]);
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
        }
        ctx.stroke();
        // A label on the line every ~60 segments (at least one per level).
        const n = seg.length / 4;
        const every = Math.max(1, Math.floor(n / Math.max(1, Math.round(n / 60))));
        for (let k = Math.floor(every / 2); k < n; k += every) {
          const [x, y] = toPx((seg[4 * k] + seg[4 * k + 2]) / 2, (seg[4 * k + 1] + seg[4 * k + 3]) / 2);
          if (labels.some((l) => Math.abs(l.x - x) < 70 && Math.abs(l.y - y) < 24)) continue;
          labels.push({ x, y, text: String(Math.round(level * layer.contour.unitScale)) });
        }
      }
      ctx.font = "600 11px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const l of labels) {
        ctx.lineWidth = 3;
        ctx.strokeStyle = "rgba(255, 255, 255, 0.95)";
        ctx.strokeText(l.text, l.x, l.y);
        ctx.fillStyle = "#0f172a";
        ctx.fillText(l.text, l.x, l.y);
      }
    }
  }

  // Arrows on a regular pixel lattice: they point where the wind blows to.
  if (show.arrows) {
    const ref = layer.wind.start + 4 * layer.wind.step; // speed drawn one spacing long
    ctx.strokeStyle = "rgba(30, 41, 59, 0.85)";
    ctx.fillStyle = "rgba(30, 41, 59, 0.85)";
    ctx.lineWidth = 1.3;
    for (let y = ARROW_SPACING_PX / 2; y < H; y += ARROW_SPACING_PX) {
      const lat = mercLat(yN - (y / H) * (yN - yS));
      for (let x = ARROW_SPACING_PX / 2; x < W; x += ARROW_SPACING_PX) {
        const lon = box.west + (x / W) * (box.east - box.west);
        const u = sample(f.u, lat, lon);
        const v = sample(f.v, lat, lon);
        const s = Math.hypot(u, v);
        if (!(s > 0.5)) continue;
        const len = Math.min(1.3, s / ref) * ARROW_SPACING_PX * 0.85;
        const dx = (u / s) * len;
        const dy = (-v / s) * len;
        const x0 = x - dx / 2;
        const y0 = y - dy / 2;
        const x1 = x + dx / 2;
        const y1 = y + dy / 2;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
        const a = Math.atan2(dy, dx);
        const h = Math.min(6, 2 + len * 0.25);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x1 - h * Math.cos(a - 0.45), y1 - h * Math.sin(a - 0.45));
        ctx.lineTo(x1 - h * Math.cos(a + 0.45), y1 - h * Math.sin(a + 0.45));
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/png"));
  if (!blob) throw new Error("canvas export failed");
  return URL.createObjectURL(blob);
}

interface Props {
  trackId: number;
  timesteps: Timestep[];
  /** Drawing longitudes of the timesteps (continuous across ±180°). */
  drawLons: number[];
  selectedTimestep: Timestep | null;
}

export default function Era5MapLayer({ trackId, timesteps, drawLons, selectedTimestep }: Props) {
  const map = useMap();
  const [meta, setMeta] = useState<Era5Meta | null | undefined>(undefined);
  const [layerId, setLayerId] = useState<Era5LayerId | "off">(lastLayer);
  const [show, setShow] = useState(lastShow);
  const [opacity, setOpacity] = useState(lastOpacity);
  const [fields, setFields] = useState<Fields | null>(null);
  const [failed, setFailed] = useState(false);
  const [overlay, setOverlay] = useState<{ url: string; box: Box } | null>(null);
  const [zoom, setZoom] = useState(map.getZoom());
  const [hover, setHover] = useState<{ x: number; y: number; text: string } | null>(null);

  useEffect(() => {
    lastLayer = layerId;
    lastShow = show;
    lastOpacity = opacity;
  }, [layerId, show, opacity]);

  useEffect(() => {
    let alive = true;
    loadEra5Meta().then((m) => alive && setMeta(m));
    return () => {
      alive = false;
    };
  }, []);

  const layer = ERA5_LAYERS.find((l) => l.id === layerId) ?? null;

  // Window: the whole track + margin (drawing longitudes), clamped to the band kept.
  const box = useMemo<Box | null>(() => {
    if (!timesteps.length || !meta) return null;
    let s = Infinity, n = -Infinity, w = Infinity, e = -Infinity;
    timesteps.forEach((t, i) => {
      s = Math.min(s, t.lat);
      n = Math.max(n, t.lat);
      w = Math.min(w, drawLons[i]);
      e = Math.max(e, drawLons[i]);
    });
    const south = Math.max(s - MARGIN, meta.grid.lat_last, -MERC_LIMIT);
    const north = Math.min(n + MARGIN, meta.grid.lat_first, MERC_LIMIT);
    let west = w - MARGIN;
    let east = e + MARGIN;
    if (east - west > 300) {
      west = (w + e) / 2 - 150;
      east = (w + e) / 2 + 150;
    }
    return { south, north, west, east };
  }, [timesteps, drawLons, meta]);

  const refTs = selectedTimestep ?? timesteps[0] ?? null;
  const era5Time = meta && refTs ? nearestEra5Time(refTs.date, meta) : null;
  const offsetH =
    era5Time && refTs
      ? Math.round((Date.parse(`${era5Time}Z`) - Date.parse(`${refTs.date}Z`)) / 3.6e6)
      : null;

  // Fetch the fields of the current layer and time (+ neighbours in the background).
  useEffect(() => {
    if (!meta || !layer || !era5Time) return;
    const stamp = stampOf(era5Time);
    const key = `${layer.id}/${stamp}`;
    let alive = true;
    setFailed(false);
    const want = [layer.u, layer.v, ...(layer.contour ? [layer.contour.field] : [])];
    Promise.all(want.map((f) => loadEra5Grid(meta, f, stamp)))
      .then(([u, v, c]) => {
        if (alive) setFields({ key, u, v, c: c ?? null });
        // Prefetch the previous and next 6-hourly times.
        const t = Date.parse(`${era5Time}Z`);
        for (const dt of [-6, 6]) {
          const iso = new Date(t + dt * 3.6e6).toISOString().slice(0, 19);
          if (nearestEra5Time(iso, meta) === iso) {
            want.forEach((f) => loadEra5Grid(meta, f, stampOf(iso)).catch(() => undefined));
          }
        }
      })
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [meta, layer, era5Time]);

  useMapEvents({
    zoomend() {
      setZoom(map.getZoom());
    },
    mousemove(e) {
      if (!layer || !fields || !box) {
        if (hover) setHover(null);
        return;
      }
      const { lat, lng } = e.latlng;
      if (lat < box.south || lat > box.north || lng < box.west || lng > box.east) {
        if (hover) setHover(null);
        return;
      }
      const u = sample(fields.u, lat, lng);
      const v = sample(fields.v, lat, lng);
      if (Number.isNaN(u) || Number.isNaN(v)) {
        if (hover) setHover(null);
        return;
      }
      const s = Math.hypot(u, v);
      let text = `${s.toFixed(1)} m/s from ${compass(windFrom(u, v))}`;
      if (layer.contour && fields.c) {
        const c = sample(fields.c, lat, lng);
        if (!Number.isNaN(c)) {
          text += layer.contour.unit === "dam"
            ? ` · ${(c * layer.contour.unitScale).toFixed(1)} dam`
            : ` · ${c.toFixed(1)} hPa`;
        }
      }
      setHover({ x: e.containerPoint.x, y: e.containerPoint.y, text });
    },
    mouseout() {
      setHover(null);
    },
  });

  // Draw (again) when the fields, the layer, the switches or the zoom change.
  const current = fields && layer && era5Time && fields.key === `${layer.id}/${stampOf(era5Time)}` ? fields : null;
  const urlRef = useRef<string | null>(null);
  useEffect(() => {
    if (!current || !layer || !box) {
      setOverlay(null);
      return;
    }
    const nw = map.project([box.north, box.west], zoom);
    const se = map.project([box.south, box.east], zoom);
    const scale = Math.min(1, MAX_PX / Math.max(se.x - nw.x, se.y - nw.y));
    const W = Math.max(64, Math.round((se.x - nw.x) * scale));
    const H = Math.max(64, Math.round((se.y - nw.y) * scale));
    let alive = true;
    drawLayer(current, layer, box, W, H, show)
      .then((url) => {
        if (!alive) {
          URL.revokeObjectURL(url);
          return;
        }
        if (urlRef.current) URL.revokeObjectURL(urlRef.current);
        urlRef.current = url;
        setOverlay({ url, box });
      })
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [current, layer, box, zoom, show, map]);

  useEffect(
    () => () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    },
    []
  );
  useEffect(() => setHover(null), [layerId, trackId]);

  if (meta === undefined) return null; // still checking whether the build has ERA5
  const outside = meta && refTs && !era5Time;

  return (
    <>
      <Pane name="era5" style={{ zIndex: 455, pointerEvents: "none" }}>
        {layer && overlay && (
          <ImageOverlay
            url={overlay.url}
            bounds={[
              [overlay.box.south, overlay.box.west],
              [overlay.box.north, overlay.box.east],
            ]}
            opacity={show.shade ? opacity : 1}
            pane="era5"
          />
        )}
      </Pane>

      <MapControl position="topleft">
        <div
          className="bg-white/95 rounded-lg shadow-md border border-slate-200 p-2.5 w-64 text-slate-700"
          data-testid="era5-control"
        >
          <div className="flex items-baseline justify-between gap-2 mb-1.5">
            <p className="text-xs font-semibold">ERA5 fields</p>
            <p className="text-[10px] text-slate-500">0.7° · every 6 h</p>
          </div>
          {meta === null ? (
            <p className="text-[10px] text-slate-500 leading-snug">
              This build has no ERA5 fields yet.
            </p>
          ) : (
            <>
              <div className="grid grid-cols-4 gap-1 mb-1.5">
                {[{ id: "off" as const, short: "Off", label: "No ERA5 field" }, ...ERA5_LAYERS].map((l) => (
                  <button
                    key={l.id}
                    onClick={() => setLayerId(l.id)}
                    title={l.label}
                    className={`text-[11px] px-1 py-1 rounded border whitespace-nowrap transition-colors ${
                      layerId === l.id
                        ? "bg-slate-700 text-white border-slate-700"
                        : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100"
                    }`}
                    data-testid={`era5-layer-${l.id}`}
                  >
                    {l.short}
                  </button>
                ))}
              </div>

              {layer && (
                <>
                  <p className="text-[11px] font-medium">{layer.label}</p>
                  <p className="text-[11px] tabular-nums text-slate-600">
                    {era5Time ? fmtTime(era5Time) : "—"}
                    {!selectedTimestep && " (first time of the track)"}
                  </p>
                  {offsetH !== null && offsetH !== 0 && (
                    <p className="text-[10px] text-amber-700 leading-snug">
                      Nearest ERA5 time: {Math.abs(offsetH)} h {offsetH > 0 ? "after" : "before"} the
                      selected time.
                    </p>
                  )}
                  {outside && (
                    <p className="text-[10px] text-red-600">Outside the time range of the ERA5 fields.</p>
                  )}
                  {failed && <p className="text-[10px] text-red-600">Field not found.</p>}
                  {!failed && era5Time && !current && (
                    <p className="text-[10px] text-slate-500">Loading…</p>
                  )}

                  {show.shade && (
                    <div className="mt-1.5">
                      <p className="text-[10px] text-slate-500 mb-0.5">{layer.windLabel} (m s⁻¹)</p>
                      <div className="flex">
                        {windBandsLegend(layer.wind).map((b) => (
                          <div key={b.label} className="flex-1 min-w-0">
                            <div className="h-2" style={{ background: b.color, opacity }} />
                          </div>
                        ))}
                      </div>
                      <div className="flex text-[9px] text-slate-500 tabular-nums">
                        {windBandsLegend(layer.wind).map((b, i) => (
                          <span key={b.label} className="flex-1 min-w-0 truncate">
                            {i % 2 === 0 ? b.label.split("–")[0] : ""}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {show.contours && layer.contour && (
                    <p className="text-[10px] text-slate-500 mt-1 leading-snug">
                      Lines: {layer.contour.label.toLowerCase()}, every{" "}
                      {layer.contour.interval * layer.contour.unitScale} {layer.contour.unit}
                      {layer.contour.emphasise !== undefined &&
                        ` (thick: ${layer.contour.emphasise * layer.contour.unitScale} ${layer.contour.unit})`}
                    </p>
                  )}
                  {show.arrows && (
                    <p className="text-[10px] text-slate-500 leading-snug">
                      Arrows: wind direction; one spacing long ≈{" "}
                      {layer.wind.start + 4 * layer.wind.step} m s⁻¹.
                    </p>
                  )}

                  <div className="flex gap-2 mt-1.5 text-[10px] text-slate-600">
                    {(
                      [
                        ["shade", "Colours"],
                        ["contours", "Lines"],
                        ["arrows", "Arrows"],
                      ] as const
                    )
                      .filter(([k]) => k !== "contours" || layer.contour)
                      .map(([k, label]) => (
                        <label key={k} className="flex items-center gap-1">
                          <input
                            type="checkbox"
                            checked={show[k]}
                            onChange={(e) => setShow((s) => ({ ...s, [k]: e.target.checked }))}
                            className="accent-slate-700"
                          />
                          {label}
                        </label>
                      ))}
                  </div>
                  {show.shade && (
                    <label className="flex items-center gap-2 mt-1 text-[10px] text-slate-500">
                      Opacity
                      <input
                        type="range"
                        min={0.2}
                        max={1}
                        step={0.05}
                        value={opacity}
                        onChange={(e) => setOpacity(Number(e.target.value))}
                        className="flex-1 accent-slate-700"
                        aria-label="ERA5 colours opacity"
                      />
                    </label>
                  )}
                  <p className="text-[10px] text-slate-400 mt-1 leading-snug">
                    {hover ? `Cursor: ${hover.text}` : "Point at the map to read the values."}
                  </p>
                </>
              )}
              {!layer && (
                <p className="text-[10px] text-slate-500 leading-snug">
                  Pressure and wind around this cyclone, at the selected time.
                </p>
              )}
            </>
          )}
        </div>
      </MapControl>

      {hover &&
        createPortal(
          <div
            className="absolute z-[1000] pointer-events-none bg-white/90 text-slate-800 text-[11px] tabular-nums px-1.5 py-0.5 rounded shadow border border-slate-300 whitespace-nowrap"
            style={{ left: hover.x + 14, top: hover.y - 26 }}
            data-testid="era5-value"
          >
            {hover.text}
          </div>,
          map.getContainer()
        )}
    </>
  );
}
