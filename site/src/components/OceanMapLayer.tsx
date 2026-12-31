"use client";

/**
 * Wind at 0.25°, waves (height, period, energy flux) and sea surface temperature around the open
 * cyclone (fronts CM-14 and CM-18).
 *
 * Data, scales and definitions of an extreme: lib/ocean.ts. One field is shown at a time on the map, so the
 * selection is shared with the ERA5 fields, in the same section of FieldsWindow. The window, the time shown (nearest to the
 * selected timestep) and the drawing follow Era5MapLayer. Arrows: direction of the 10 m
 * wind from the 0.7° store, or where the waves travel to.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ImageOverlay, Pane, useMap, useMapEvents } from "react-leaflet";
import type { Timestep } from "@/types/cyclone";
import {
  Era5Grid,
  Era5Meta,
  FieldLayerId,
  compass,
  loadEra5Grid,
  loadEra5Meta,
  nearestEra5Time,
  neighbourFields,
  sample,
  stampOf,
  windFrom,
} from "@/lib/era5";
import {
  ANOMALY,
  EXTREME_DEFS,
  ExtremeDef,
  HOURS,
  LIMITS,
  OCEAN_LAYERS,
  OceanLayer,
  OceanMode,
  OceanShow,
  OceanView,
  PERCENTILES,
  RARITY_COLORS,
  Scale,
  WaveEnergy,
  hasExtremes,
  isPassage,
  isSea,
  levelsOf,
  loadEnergy,
  loadThreshold,
  loadUsual,
  modeFor,
  offered,
  rarity,
  sampleSea,
  reaches,
  scaleColor,
  showFor,
} from "@/lib/ocean";
import { drawCoast } from "@/lib/coast";
import { loadCoastlines } from "@/lib/dataLoader";
import { Passage, loadPassage } from "@/lib/passage";
import { useI18n } from "@/i18n";
import Explain from "./Explain";
import { FieldsSection, OptionSelect, TimeStepper } from "./FieldsWindow";

const MARGIN = 15; // degrees around the track
const MAX_PX = 1500;
const ARROW_PX = 44;

const mercY = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
const mercLat = (y: number) => ((2 * Math.atan(Math.exp(y)) - Math.PI / 2) * 180) / Math.PI;

interface Box {
  south: number;
  north: number;
  west: number;
  east: number;
}

interface Fields {
  key: string;
  layer: OceanLayer;
  mode: OceanMode;
  value: Era5Grid;
  usual: Era5Grid[];
  /** Direction something comes FROM (degrees) at a place, or NaN. */
  from: ((lat: number, lon: number) => number) | null;
  /** Peak period, height layers of the waves only. */
  period: Era5Grid | null;
  /** Energy layer only; `value` is then its flux. */
  energy: WaveEnergy | null;
  /** Height, period layer only. */
  height: Era5Grid | null;
  /** The whole passage; `value` is then what the colours show. */
  passage: Passage | null;
}

const nearest = (g: Era5Grid, lat: number, lon: number) => {
  // Directions cannot be averaged as numbers: nearest point.
  const r = Math.round((lat - g.latFirst) / g.dlat);
  const c = Math.round(((((lon - g.lonFirst) % 360) + 360) % 360) / g.dlon);
  return r < 0 || r >= g.rows || c >= g.cols ? NaN : g.values[r * g.cols + c];
};

async function loadFields(
  layer: OceanLayer, view: OceanView, meta: Era5Meta, iso: string, key: string, trackId: number | string, track: Point[]
): Promise<Fields> {
  const mode = modeFor(layer, view);
  if (isPassage(mode)) {
    const passage = await loadPassage(layer, meta, (at) => loadThreshold(layer, meta, view, at), trackId, track);
    return { key, layer, mode, value: passage[mode], usual: [], from: null, period: null, energy: null, height: null, passage };
  }
  const stamp = stampOf(iso);
  const energy = layer.base === "energy" ? await loadEnergy(meta, stamp) : null;
  const [value, usual, extra] = await Promise.all([
    energy ? energy.flux : loadEra5Grid(layer.store, meta, layer.field, stamp),
    loadUsual(layer, meta, iso, mode),
    isSea(layer.base)
      ? Promise.all(["mwd", "tp", "hs"].map((f) => loadEra5Grid(layer.store, meta, f, stamp)))
      : layer.base === "wind"
        ? loadEra5Meta("main")
            .then((m) => (m ? Promise.all(["u10", "v10"].map((f) => loadEra5Grid("main", m, f, stamp))) : null))
            .catch(() => null) // the wind is still shown, without arrows
        : null,
  ]);
  let from: Fields["from"] = null;
  if (extra && isSea(layer.base)) from = (lat, lon) => nearest(extra[0], lat, lon);
  if (extra && layer.base === "wind") from = (lat, lon) => windFrom(sample(extra[0], lat, lon), sample(extra[1], lat, lon));
  const period = layer.base === "waves" && extra ? extra[1] : null;
  const height = layer.base === "period" && extra ? extra[2] : null;
  return { key, layer, mode, value, usual, from, period, energy, height, passage: null };
}

/** The deep-water formula of the energy does not hold at the nearest grid point. */
function shallowAt(f: Fields, lat: number, lon: number): boolean {
  const e = f.energy;
  if (!e) return false;
  const r = Math.round((lat - e.hs.latFirst) / e.hs.dlat);
  const c = Math.round(((((lon - e.hs.lonFirst) % 360) + 360) % 360) / e.hs.dlon);
  return r >= 0 && r < e.hs.rows && c < e.hs.cols && e.shallow[r * e.hs.cols + c] === 1;
}

/** Stripes over the colours where the formula does not hold (px of the half-size canvas). */
const striped = (x: number, y: number) => (x + y) % 6 < 2;

/** The peak period jumps where another group of waves takes over: no values in between. */
const valueAt = (f: Fields, lat: number, lon: number) =>
  f.layer.base === "period" ? nearest(f.value, lat, lon) : sampleSea(f.value, lat, lon);

/** What the colours show at a place: the colour, or null. */
function colourAt(f: Fields, lat: number, lon: number): string | null {
  const v = f.mode === "hours" ? nearest(f.value, lat, lon) : valueAt(f, lat, lon);
  if (Number.isNaN(v)) return null;
  if (f.mode === "hours") return scaleColor(v, HOURS);
  if (f.mode === "value" || f.mode === "max") return scaleColor(v, f.layer.value);
  if (f.mode === "limits" && hasExtremes(f.layer.base)) return scaleColor(v, LIMITS[f.layer.base]);
  if (f.mode === "anomaly") return scaleColor(v - sampleSea(f.usual[0], lat, lon), ANOMALY);
  const n = rarity(v, f.usual, lat, lon);
  return n ? RARITY_COLORS[n - 1] : null;
}

async function draw(f: Fields, box: Box, W: number, H: number, arrows: boolean): Promise<string> {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no 2d context");
  const yN = mercY(box.north);
  const yS = mercY(box.south);
  const latAt = (y: number) => mercLat(yN - (y / H) * (yN - yS));
  const lonAt = (x: number) => box.west + (x / W) * (box.east - box.west);

  // Colours at half the resolution (four grids are sampled per point), enlarged without blur.
  const small = document.createElement("canvas");
  const w = (small.width = Math.ceil(W / 2));
  const h = (small.height = Math.ceil(H / 2));
  const sctx = small.getContext("2d");
  if (!sctx) throw new Error("no 2d context");
  const img = sctx.createImageData(w, h);
  const rgb = new Map<string, [number, number, number]>();
  for (let r = 0; r < h; r++) {
    const lat = latAt(((r + 0.5) * H) / h);
    for (let c = 0; c < w; c++) {
      const lon = lonAt(((c + 0.5) * W) / w);
      let colour = colourAt(f, lat, lon);
      if (f.energy && striped(c, r) && !Number.isNaN(sampleSea(f.value, lat, lon)) && shallowAt(f, lat, lon)) colour = "#475569";
      if (!colour) continue;
      let p = rgb.get(colour);
      if (!p) {
        p = [1, 3, 5].map((k) => parseInt(colour.slice(k, k + 2), 16)) as [number, number, number];
        rgb.set(colour, p);
      }
      img.data.set([p[0], p[1], p[2], 255], (r * w + c) * 4);
    }
  }
  sctx.putImageData(img, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(small, 0, 0, W, H);
  drawCoast(ctx, await loadCoastlines(), box, (lat, lon) => [
    ((lon - box.west) / (box.east - box.west)) * W,
    ((yN - mercY(lat)) / (yN - yS)) * H,
  ]);

  if (arrows && f.from) {
    ctx.strokeStyle = ctx.fillStyle = "rgba(30, 41, 59, 0.85)";
    ctx.lineWidth = 1.3;
    const len = ARROW_PX * 0.5;
    for (let y = ARROW_PX / 2; y < H; y += ARROW_PX) {
      for (let x = ARROW_PX / 2; x < W; x += ARROW_PX) {
        const lat = latAt(y);
        const lon = lonAt(x);
        const d = f.from(lat, lon);
        if (Number.isNaN(d) || Number.isNaN(sampleSea(f.value, lat, lon))) continue;
        // From d means towards d + 180; canvas y grows southwards.
        const a = Math.atan2(Math.cos((d * Math.PI) / 180), -Math.sin((d * Math.PI) / 180));
        const x1 = x + (Math.cos(a) * len) / 2;
        const y1 = y + (Math.sin(a) * len) / 2;
        ctx.beginPath();
        ctx.moveTo(x - (Math.cos(a) * len) / 2, y - (Math.sin(a) * len) / 2);
        ctx.lineTo(x1, y1);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x1 - 6 * Math.cos(a - 0.45), y1 - 6 * Math.sin(a - 0.45));
        ctx.lineTo(x1 - 6 * Math.cos(a + 0.45), y1 - 6 * Math.sin(a + 0.45));
        ctx.closePath();
        ctx.fill();
      }
    }
  }
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/png"));
  if (!blob) throw new Error("canvas export failed");
  return URL.createObjectURL(blob);
}

type Point = Pick<Timestep, "date" | "lat" | "lon">;

let lastOpacity = 1;
let lastArrows = true;

interface Props {
  trackId: number | string;
  timesteps: Point[];
  /** Drawing longitudes of the timesteps (continuous across ±180°). */
  drawLons: number[];
  selectedTimestep: Point | null;
  /** The field on the map, shared with the ERA5 fields. */
  layerId: FieldLayerId | "off";
  onTimestepSelect: (index: number) => void;
  view: OceanView;
  onViewChange: (v: OceanView) => void;
  onBusyChange: (busy: boolean) => void;
}

export default function OceanMapLayer({
  trackId, timesteps, drawLons, selectedTimestep, layerId, onTimestepSelect, view, onViewChange, onBusyChange,
}: Props) {
  const { t, f: fmt } = useI18n();
  const o = t.ocean;
  const map = useMap();
  const [metas, setMetas] = useState<Partial<Record<string, Era5Meta>> | null>(null);
  const [fields, setFields] = useState<Fields | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [overlay, setOverlay] = useState<{ url: string; box: Box; key: string } | null>(null);
  const [zoom, setZoom] = useState(map.getZoom());
  const [hover, setHover] = useState<{ x: number; y: number; text: string } | null>(null);
  const [opacity, setOpacity] = useState(lastOpacity);
  const [arrows, setArrows] = useState(lastArrows);

  useEffect(() => {
    lastOpacity = opacity;
    lastArrows = arrows;
  }, [opacity, arrows]);

  useEffect(() => {
    let alive = true;
    Promise.all(OCEAN_LAYERS.map((l) => loadEra5Meta(l.store))).then((all) => {
      if (alive) setMetas(Object.fromEntries(OCEAN_LAYERS.flatMap((l, i) => (all[i] ? [[l.id, all[i]]] : []))));
    });
    return () => {
      alive = false;
    };
  }, []);

  const available = OCEAN_LAYERS.filter((l) => offered(l, metas?.[l.id] ?? null));
  const layer = available.find((l) => l.id === layerId) ?? null;
  const mode: OceanMode = layer ? modeFor(layer, view) : "value";
  const passage = isPassage(mode);
  const meta = layer ? (metas?.[layer.id] ?? null) : null;

  // The cyclone goes where the store has no data (it ends at 100° W and 40° E).
  const pastEdge = useMemo(() => {
    if (!meta || !drawLons.length) return false;
    const g = meta.grid;
    const east = g.lon_first + (g.cols - 1) * g.dlon;
    return Math.min(...drawLons) < g.lon_first || Math.max(...drawLons) > east;
  }, [meta, drawLons]);

  // The whole track plus a margin, inside the region the store keeps.
  const box = useMemo<Box | null>(() => {
    if (!timesteps.length || !meta) return null;
    const lats = timesteps.map((p) => p.lat);
    const g = meta.grid;
    // Waves of the passage can reach any coast: the whole region.
    if (passage && layer?.base === "waves") {
      return { south: g.lat_last, north: g.lat_first, west: g.lon_first, east: g.lon_first + (g.cols - 1) * g.dlon };
    }
    // 1000 km (9°) of the passage is wider in longitude at high latitudes.
    const lonMargin = Math.max(MARGIN, 9.5 / Math.cos((Math.min(70, Math.max(...lats.map(Math.abs))) * Math.PI) / 180));
    const b = {
      south: Math.max(Math.min(...lats) - MARGIN, g.lat_last),
      north: Math.min(Math.max(...lats) + MARGIN, g.lat_first),
      west: Math.max(Math.min(...drawLons) - lonMargin, g.lon_first),
      east: Math.min(Math.max(...drawLons) + lonMargin, g.lon_first + (g.cols - 1) * g.dlon),
    };
    return b.south < b.north && b.west < b.east ? b : null;
  }, [timesteps, drawLons, meta, layer, passage]);

  const ref = selectedTimestep ?? timesteps[0] ?? null;
  const time = meta && ref ? nearestEra5Time(ref.date, meta) : null;
  const near = useMemo(
    () => (meta && ref ? neighbourFields(timesteps.map((p) => p.date), meta, ref.date) : null),
    [meta, timesteps, ref]
  );
  // The passage is one map for the whole life: it does not change with the timestep.
  const counted = passage && layer?.extreme ? `${view.def}${view.level}` : "";
  const key = layer && time ? `${layer.id}/${mode}${counted}/${passage ? trackId : stampOf(time)}` : null;
  const at = passage ? (timesteps[0]?.date ?? null) : time;
  // The value under the cursor belongs to the previous field until the mouse moves again.
  useEffect(() => setHover(null), [key]);

  useEffect(() => {
    if (!meta || !layer || !at || !key) return;
    let alive = true;
    loadFields(layer, view, meta, at, key, trackId, timesteps)
      .then((x) => alive && setFields(x))
      .catch(() => alive && setFailed(key));
    return () => {
      alive = false;
    };
  }, [meta, layer, view, at, key, trackId, timesteps]);

  const words = layer && hasExtremes(layer.base) ? o.passages[layer.base] : null;
  const levels = layer ? levelsOf(layer.base, view.def) : [];
  const levelIndex = Math.min(view.level, levels.length - 1);
  const limitText = (v: number) => `${fmt.num(v, Number.isInteger(v) ? 0 : 1)} ${layer?.unit}`;
  /** The definition in words, e.g. "above p95 of the year". */
  const beyond = o.beyond[view.def](view.def === "limits" ? limitText(levels[levelIndex]) : String(levels[levelIndex]));

  const current = fields && fields.key === key ? fields : null;
  // A cyclone may have nothing beyond the definition.
  const emptyPassage = useMemo(
    () => !!layer?.extreme && !!current?.passage && !current.passage.hours.values.some((h) => h > 0),
    [layer, current]
  );
  const busy = key !== null && box !== null && failed !== key && overlay?.key !== key;
  useEffect(() => {
    onBusyChange(busy);
    return () => onBusyChange(false);
  }, [busy, onBusyChange]);

  const urlRef = useRef<string | null>(null);
  useEffect(() => {
    if (!current || !box) return; // the previous field stays until the next one is drawn
    const nw = map.project([box.north, box.west], zoom);
    const se = map.project([box.south, box.east], zoom);
    const scale = Math.min(1, MAX_PX / Math.max(se.x - nw.x, se.y - nw.y));
    const W = Math.max(64, Math.round((se.x - nw.x) * scale));
    const H = Math.max(64, Math.round((se.y - nw.y) * scale));
    let alive = true;
    draw(current, box, W, H, arrows)
      .then((url) => {
        if (!alive) return URL.revokeObjectURL(url);
        if (urlRef.current) URL.revokeObjectURL(urlRef.current);
        urlRef.current = url;
        setOverlay({ url, box, key: current.key });
      })
      .catch(() => alive && setFailed(current.key));
    return () => {
      alive = false;
    };
  }, [current, box, zoom, arrows, map]);
  useEffect(
    () => () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    },
    []
  );

  const describe = (x: Fields, lat: number, lon: number): string | null => {
    const v = valueAt(x, lat, lon);
    if (Number.isNaN(v)) return null;
    if (x.passage) {
      const max = o.upTo(`${fmt.num(sampleSea(x.passage.max, lat, lon), 1)} ${x.layer.unit}`);
      if (!x.layer.extreme) return max;
      const h = nearest(x.passage.hours, lat, lon);
      return `${max} · ${o.hoursAt(Number.isNaN(h) ? "0" : fmt.num(h, 0), beyond)}`;
    }
    const parts = [`${fmt.num(v, x.layer.decimals)} ${x.layer.unit}`];
    const d = x.from ? x.from(lat, lon) : NaN;
    if (!Number.isNaN(d)) parts[0] += ` ${o.from(t.compass[compass(d)])}`;
    if (x.period) {
      const p = sampleSea(x.period, lat, lon);
      if (!Number.isNaN(p)) parts.push(o.period(fmt.num(p, 0)));
    }
    if (x.height) {
      const h = sampleSea(x.height, lat, lon);
      if (!Number.isNaN(h)) parts.push(o.height(fmt.num(h, 1)));
    } else if (x.energy) {
      parts.push(o.height(fmt.num(sampleSea(x.energy.hs, lat, lon), 1)));
      parts.push(o.energyPeriod(fmt.num(sampleSea(x.energy.te, lat, lon), 0)));
      if (shallowAt(x, lat, lon)) parts.push(o.shallowHere);
    } else if (x.layer.base === "sst") {
      const a = v - sampleSea(x.usual[0], lat, lon);
      if (!Number.isNaN(a)) parts.push(o.anomaly(`${a >= 0 ? "+" : "−"}${fmt.num(Math.abs(a), 1)}`));
    } else if (x.mode === "limits" && hasExtremes(x.layer.base)) {
      const n = LIMITS[x.layer.base].edges.filter((e) => reaches(v, e)).length;
      parts.push(n ? o.limits[x.layer.base][n - 1] : o.belowLimits);
    } else {
      const n = rarity(v, x.usual, lat, lon);
      parts.push(n ? o.stronger(PERCENTILES[n - 1]) : o.common);
    }
    return parts.join(" · ");
  };

  useMapEvents({
    zoomend() {
      setZoom(map.getZoom());
    },
    mousemove(e) {
      const { lat, lng } = e.latlng;
      const inside = box && lat >= box.south && lat <= box.north && lng >= box.west && lng <= box.east;
      const text = layer && current && inside ? describe(current, lat, lng) : null;
      setHover(text ? { x: e.containerPoint.x, y: e.containerPoint.y, text } : null);
    },
    mouseout() {
      setHover(null);
    },
  });

  if (!available.length) return null; // a build without these fields

  const scale: Scale | null = layer && (mode === "hours" ? HOURS : mode === "value" || mode === "max" ? layer.value : mode === "anomaly" ? ANOMALY : null);
  const swatches =
    layer && !scale && mode !== "limits"
      ? PERCENTILES.map((p, i) => ({ colour: RARITY_COLORS[i] as string, label: o.rarest(100 - p) }))
      : [];

  return (
    <>
      <Pane name="ocean" style={{ zIndex: 456, pointerEvents: "none" }}>
        {layer && box && overlay && (
          <ImageOverlay
            url={overlay.url}
            bounds={[
              [overlay.box.south, overlay.box.west],
              [overlay.box.north, overlay.box.east],
            ]}
            opacity={opacity}
            pane="ocean"
          />
        )}
      </Pane>

      {layer && meta && (
        <FieldsSection name="ocean">
              {layer.extreme && (
                <OptionSelect
                  label={o.definition}
                  testId="ocean-def"
                  value={view.def}
                  onChange={(d) => onViewChange({ ...view, def: d as ExtremeDef, level: 1 })}
                  options={EXTREME_DEFS.map((d) => ({ id: d, label: o.defs[d] }))}
                />
              )}
              {layer.shows.length > 1 && (
                <OptionSelect
                  label={o.show}
                  testId="ocean-mode"
                  value={showFor(layer, view)}
                  onChange={(m) => onViewChange({ ...view, show: m as OceanShow })}
                  options={layer.shows.map((m) => ({ id: m, label: o.shows[m] }))}
                />
              )}
              {layer.extreme && passage && hasExtremes(layer.base) && (
                <OptionSelect
                  label={o.level}
                  testId="ocean-level"
                  value={String(levelIndex)}
                  onChange={(n) => onViewChange({ ...view, level: Number(n) })}
                  options={levels.map((v, i) => ({
                    id: String(i),
                    label: view.def === "limits" ? `≥ ${limitText(v)}: ${o.limits[layer.base as "wind" | "waves"][i]}` : o.percentile(v),
                  }))}
                />
              )}
              {passage ? (
                <p className="text-[11px] font-medium text-center mt-1.5">{o.wholeLife}</p>
              ) : (
                <TimeStepper
                  text={time ? `${fmt.datetime(time)}${layer.base === "sst" ? ` ${o.daily}` : ""}` : t.era5.outside}
                  prev={near && near.prev !== null ? () => onTimestepSelect(near.prev!) : null}
                  next={near && near.next !== null ? () => onTimestepSelect(near.next!) : null}
                  prevTitle={t.era5.prev}
                  nextTitle={t.era5.next}
                  testId="ocean-times"
                />
              )}
              <Explain key={layer.id} topic={layer.id === "wind" ? "windField" : layer.id} className="mt-1.5" />
              {box && pastEdge && (
                <p className="text-[10px] text-amber-700 mt-1 leading-snug" data-testid="ocean-edge">{o.edge}</p>
              )}
              {!box && <p className="text-[10px] text-amber-700">{o.outsideRegion}</p>}
              {failed === key && key && <p className="text-[10px] text-amber-700">{t.era5.failed}</p>}
              {busy && passage && <p className="text-[10px] text-slate-500">{t.loading}</p>}
              {emptyPassage && (
                <p className="text-[10px] text-amber-700 mt-1 leading-snug" data-testid="ocean-empty">{words?.none(beyond)}</p>
              )}
              {scale && (
                <div className="mt-1.5" data-testid="ocean-legend">
                  <div className="flex">
                    {[scale.below, ...scale.colors].map((c, i) =>
                      i === 0 && c === null ? null : (
                        <span
                          key={i}
                          className="h-2.5 flex-1 border-y border-slate-300"
                          style={{ background: c || "transparent" }}
                        />
                      )
                    )}
                  </div>
                  <div className="flex text-[9px] tabular-nums text-slate-600">
                    {scale.below !== null && <span className="flex-1" />}
                    {scale.edges.map((e, i) => (
                      <span key={e} className="flex-1">
                        <span className={`inline-block ${i || scale.below !== null ? "-translate-x-1/2" : ""}`}>{fmt.num(e, Number.isInteger(e) ? 0 : 1)}</span>
                      </span>
                    ))}
                  </div>
                  <p className="text-[10px] text-slate-500">
                    {mode === "hours" ? words?.hoursUnit(beyond) : layer.unit}
                    {mode === "anomaly" && ` · ${o.anomalyNote}`}
                    {layer.base === "energy" && ` · ${o.perCrest}`}
                  </p>
                  {layer.base === "energy" && (
                    <p className="flex items-center gap-1.5 text-[10px] text-slate-600 leading-snug">
                      <span
                        className="w-4 h-2.5 shrink-0 border border-slate-300"
                        style={{ background: "repeating-linear-gradient(135deg, #475569 0 1.5px, #fdd27a 1.5px 5px)" }}
                      />
                      {o.shallow}
                    </p>
                  )}
                </div>
              )}
              {mode === "limits" && hasExtremes(layer.base) && (
                <div className="mt-1.5 space-y-0.5" data-testid="ocean-legend">
                  {LIMITS[layer.base].edges.map((e, i) => (
                    <p key={e} className="flex items-baseline gap-1.5 text-[10px] text-slate-600 leading-snug">
                      <span className="w-4 h-2.5 shrink-0 border border-slate-300" style={{ background: LIMITS[layer.base as "wind" | "waves"].colors[i] }} />
                      <span>
                        <span className="tabular-nums font-medium">≥ {fmt.num(e, Number.isInteger(e) ? 0 : 1)} {layer.unit}</span>: {o.limits[layer.base as "wind" | "waves"][i]}
                      </span>
                    </p>
                  ))}
                  <p className="text-[10px] text-slate-500 leading-snug">{o.limitsNote}</p>
                </div>
              )}
              {swatches.length > 0 && (
                <div className="mt-1.5 space-y-0.5" data-testid="ocean-legend">
                  {swatches.map((s) => (
                    <p key={s.colour} className="flex items-center gap-1.5 text-[10px] text-slate-600">
                      <span className="w-4 h-2.5 border border-slate-300" style={{ background: s.colour }} />
                      {s.label}
                    </p>
                  ))}
                  <p className="text-[10px] text-slate-500">{o.rarityNote[mode === "month" ? "month" : "year"]}</p>
                </div>
              )}
              <div className="mt-1.5 flex items-center gap-2 text-[10px] text-slate-600">
                {layer.base !== "sst" && !passage && (
                  <label className="flex items-center gap-1">
                    <input type="checkbox" className="accent-slate-700" checked={arrows} onChange={(e) => setArrows(e.target.checked)} />
                    {t.era5.toggles.arrows}
                  </label>
                )}
                <label className="flex items-center gap-1 flex-1">
                  {t.era5.opacity}
                  <input
                    type="range"
                    min={0.2}
                    max={1}
                    step={0.05}
                    value={opacity}
                    onChange={(e) => setOpacity(Number(e.target.value))}
                    className="flex-1 min-w-0 accent-slate-700"
                  />
                </label>
              </div>
              <p className="mt-1 text-[10px] text-slate-500 leading-snug">{passage ? words?.note : o.layers[layer.id].note}</p>
        </FieldsSection>
      )}

      {hover &&
        createPortal(
          <div
            className="absolute z-[1000] pointer-events-none bg-white/90 text-slate-800 text-[11px] tabular-nums px-1.5 py-0.5 rounded shadow border border-slate-300 whitespace-nowrap"
            style={{ left: hover.x + 14, top: hover.y - 26 }}
            data-testid="ocean-value"
          >
            {hover.text}
          </div>,
          map.getContainer()
        )}
    </>
  );
}
