"use client";

/**
 * Density map of the statistics page (front CM-13): cyclones per year within the chosen distance of
 * each point (rules in lib/analysis.ts), in discrete bands, with the coast on top. Client side only.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import { Circle, CircleMarker, ImageOverlay, MapContainer, Pane, Polyline, TileLayer, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";

import { useI18n } from "@/i18n";
import { DensityKind, GRID, GRID_COLS, GRID_ROWS, bandEdges } from "@/lib/analysis";
import { ColourBand, WIND_PALETTE } from "@/lib/colors";
import { drawCoast } from "@/lib/coast";
import { loadCoastlines } from "@/lib/dataLoader";
import BandLegend from "../BandLegend";
import MapControl from "../MapControl";
import { GROUP_COLORS } from "./Bars";

const RAD = Math.PI / 180;
const mercY = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * RAD) / 2));
const mercLat = (y: number) => (2 * Math.atan(Math.exp(y)) - Math.PI / 2) / RAD;

/** Open side of the region where the catalogue keeps every cyclone (docs/selection.md there). */
const REGION: [number, number][] = [[-34.8, 20], [-60, 20], [-60, -67.27], [-55.98, -67.27]];

const PX_PER_DEGREE = 10;
const WIDTH = (GRID.east - GRID.west) * PX_PER_DEGREE;

/** WIND_PALETTE (also the report's scale for numbers of cases) spread over n bands. */
function palette(n: number): string[] {
  const rgb = WIND_PALETTE.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
  return Array.from({ length: n }, (_, i) => {
    const x = n === 1 ? 4 : (i * (rgb.length - 1)) / (n - 1);
    const a = Math.floor(x);
    const b = Math.min(rgb.length - 1, a + 1);
    return `#${[0, 1, 2].map((c) => Math.round(rgb[a][c] + (x - a) * (rgb[b][c] - rgb[a][c])).toString(16).padStart(2, "0")).join("")}`;
  });
}

function sampleGrid(g: Float32Array, lat: number, lon: number): number {
  const y = (lat - GRID.south) / GRID.step;
  const x = (lon - GRID.west) / GRID.step;
  if (y < 0 || x < 0 || y > GRID_ROWS - 1 || x > GRID_COLS - 1) return NaN;
  const r = Math.min(GRID_ROWS - 2, Math.floor(y));
  const c = Math.min(GRID_COLS - 2, Math.floor(x));
  const fy = y - r;
  const fx = x - c;
  const i = r * GRID_COLS + c;
  return (1 - fy) * ((1 - fx) * g[i] + fx * g[i + 1]) + fy * ((1 - fx) * g[i + GRID_COLS] + fx * g[i + GRID_COLS + 1]);
}

/** Orange where B has more, blue where A has more (colours of the groups), grey in the middle; lowest band first. */
const DIFFERENCE = [GROUP_COLORS[1], "#d9632b", "#eb9565", "#f6c9ab", "#e5e7eb", "#c3d0f5", "#8fa8ec", "#5578df", GROUP_COLORS[0]];
/** Nine bands, the same on both sides of zero, for differences up to `max`; the middle one is "about the same". */
function differenceBands(max: number): ColourBand[] {
  if (!(max > 0)) return [];
  const raw = max / 5;
  const p = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 1.5, 2, 2.5, 3, 4, 5, 10].map((m) => m * p).find((s) => s >= raw * 0.999) ?? 10 * p;
  const edges = [-Infinity, ...[-4, -3, -2, -1, 1, 2, 3, 4].map((x) => Number((x * step).toPrecision(6)))];
  return edges.map((lower, i) => ({ name: String(i), lower, upper: edges[i + 1] ?? null, color: DIFFERENCE[i] }));
}

/** `clear`: where it is 0 the colour is faint. */
function draw(rate: Float32Array, bands: ColourBand[], coast: number[][] | null, clear: Uint8Array | null): string {
  const yN = mercY(GRID.north);
  const yS = mercY(GRID.south);
  const H = Math.round((WIDTH * (yN - yS)) / ((GRID.east - GRID.west) * RAD));
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(WIDTH, H);
  const colours = bands.map((b) => [1, 3, 5].map((i) => parseInt(b.color.slice(i, i + 2), 16)));
  for (let py = 0; py < H; py++) {
    const lat = mercLat(yN - ((py + 0.5) / H) * (yN - yS));
    for (let px = 0; px < WIDTH; px++) {
      const v = sampleGrid(rate, lat, GRID.west + (px + 0.5) / PX_PER_DEGREE);
      let b = -1;
      while (b + 1 < bands.length && v >= bands[b + 1].lower) b++;
      if (b < 0) continue;
      const i = 4 * (py * WIDTH + px);
      [img.data[i], img.data[i + 1], img.data[i + 2]] = colours[b];
      const middle = clear && b === (bands.length - 1) / 2;
      const row = Math.min(GRID_ROWS - 1, Math.round((lat - GRID.south) / GRID.step));
      const col = Math.min(GRID_COLS - 1, Math.round((px + 0.5) / PX_PER_DEGREE / GRID.step));
      img.data[i + 3] = !clear || (!middle && clear[row * GRID_COLS + col]) ? 215 : 70;
    }
  }
  ctx.putImageData(img, 0, 0);
  drawCoast(ctx, coast, GRID, (lat, lon) => [(lon - GRID.west) * PX_PER_DEGREE, ((yN - mercY(Math.max(-85, lat))) / (yN - yS)) * H]);
  return canvas.toDataURL("image/png");
}

export interface MapPlace {
  lat: number;
  lon: number;
}

export default function DensityMap({
  rate, clear = null, kind, km, busy, lock, place, onPick,
}: {
  /** Cyclones per year at each grid point, or group A minus group B; null until calculated. */
  rate: Float32Array | null;
  /** Only for a difference: 1 where it is larger than chance alone would easily make. */
  clear?: Uint8Array | null;
  kind: DensityKind;
  km: number;
  busy: boolean;
  /** Keep the bands of the previous map. */
  lock: boolean;
  place: MapPlace | null;
  onPick: (p: MapPlace) => void;
}) {
  const { m, f } = useI18n();
  const a = m.analysis.map;
  const [coast, setCoast] = useState<number[][] | null>(null);
  useEffect(() => {
    loadCoastlines().then(setCoast);
  }, []);

  const kept = useRef<number[]>([]);
  const edges = useMemo(() => {
    if (!rate || clear) return [];
    if (lock && kept.current.length) return kept.current;
    let max = 0;
    for (const v of rate) if (v > max) max = v;
    return (kept.current = bandEdges(max));
  }, [rate, clear, lock]);
  const bands = useMemo<ColourBand[]>(() => {
    if (rate && clear) return differenceBands(rate.reduce((m, v, i) => Math.max(m, clear[i] ? Math.abs(v) : 0), 0) || rate.reduce((m, v) => Math.max(m, Math.abs(v)), 0));
    const colours = palette(edges.length);
    return edges.map((lower, i) => ({ name: String(i), lower, upper: edges[i + 1] ?? null, color: colours[i] }));
  }, [edges, rate, clear]);
  const url = useMemo(() => (rate && bands.length ? draw(rate, bands, coast, clear) : null), [rate, bands, coast, clear]);
  const decimals = Math.max(0, ...bands.filter((b) => Number.isFinite(b.lower)).map((b) => (String(b.lower).split(".")[1] ?? "").length));

  return (
    <div className="relative w-full h-full" data-testid="density-map" data-ready={!busy && url !== null}>
      <MapContainer center={[-42, -28]} zoom={3} minZoom={2} style={{ width: "100%", height: "100%" }} className="z-0">
        {/* Same tiles and rules as the main map (CycloneMap). */}
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          maxZoom={19}
          referrerPolicy="strict-origin-when-cross-origin"
        />
        {url && <ImageOverlay url={url} bounds={[[GRID.south, GRID.west], [GRID.north, GRID.east]]} />}
        <Pane name="places" style={{ zIndex: 450, pointerEvents: "none" }}>
          <Polyline positions={REGION} pathOptions={{ color: "#0f172a", weight: 2, dashArray: "7 6", opacity: 0.85, interactive: false }} />
          {place && (
            <>
              <Circle center={[place.lat, place.lon]} radius={km * 1000} pathOptions={{ color: "#1d4ed8", weight: 2.5, fill: false, interactive: false }} />
              <CircleMarker center={[place.lat, place.lon]} radius={5} pathOptions={{ color: "#fff", weight: 2, fillColor: "#1d4ed8", fillOpacity: 1, interactive: false }} />
            </>
          )}
        </Pane>
        <Pointer
          onPick={onPick}
          text={(lat, lon) => {
            const v = rate ? sampleGrid(rate, lat, lon) : NaN;
            return Number.isNaN(v) ? null : clear ? a.cursorDifference(f.num(Math.abs(v), 1), v >= 0 ? "A" : "B", f.int(km)) : a.cursor(f.num(v, v < 10 ? 1 : 0), f.int(km));
          }}
        />
        <Resize />
        {bands.length > 0 && (
          <MapControl position="bottomright">
            <BandLegend
              title={clear ? a.differenceTitle : `${a.legend[kind]} ${f.int(km)} km`}
              unit={a.unit}
              bands={bands}
              decimals={decimals}
              caption={clear ? a.differenceFaint : undefined}
              below={clear ? undefined : { color: "#ffffff", label: a.below(f.num(bands[0].lower, decimals)) }}
              swatch={28}
            />
          </MapControl>
        )}
      </MapContainer>
      {busy && (
        <div className="absolute top-2 left-1/2 -translate-x-1/2 z-[1000] bg-white/95 border border-gray-200 shadow-sm rounded px-3 py-1.5 text-xs text-gray-600 flex items-center gap-2" role="status">
          <span className="w-3 h-3 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          {a.computing}
        </div>
      )}
    </div>
  );
}

/** Value under the cursor, and the click that chooses a place. */
function Pointer({ onPick, text }: { onPick: (p: MapPlace) => void; text: (lat: number, lon: number) => string | null }) {
  const [hover, setHover] = useState<{ x: number; y: number; left: boolean; text: string } | null>(null);
  const wrap = (lon: number) => ((((lon + 180) % 360) + 360) % 360) - 180;
  useMapEvents({
    mousemove(e) {
      const s = text(e.latlng.lat, e.latlng.lng);
      const { x, y } = e.containerPoint;
      setHover(s ? { x, y, left: x > e.target.getSize().x / 2, text: s } : null);
    },
    mouseout: () => setHover(null),
    click(e) {
      if (Math.abs(e.latlng.lat) <= 90) onPick({ lat: Number(e.latlng.lat.toFixed(2)), lon: Number(wrap(e.latlng.lng).toFixed(2)) });
    },
  });
  if (!hover) return null;
  return (
    <div
      className="absolute z-[900] pointer-events-none bg-white/95 border border-gray-200 rounded shadow-sm px-2 py-1 text-xs text-gray-800 whitespace-nowrap"
      style={{ left: hover.x + (hover.left ? -14 : 14), top: hover.y + 14, transform: hover.left ? "translateX(-100%)" : undefined }}
    >
      {hover.text}
    </div>
  );
}

/** Tells Leaflet when its container changes size. */
export function Resize() {
  const map = useMap();
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  return null;
}
