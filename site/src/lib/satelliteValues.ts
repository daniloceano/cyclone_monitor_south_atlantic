/**
 * Satellite brightness-temperature values (front CM-10).
 *
 * The catalogue stores each infrared / water-vapour crop as 512 × 512 bytes, row 0
 * north, gzip-compressed (south-atlantic-cyclone-catalogue, docs/satellite.md,
 * "Values instead of colours"):
 *   byte 0      = no data,
 *   bytes 1–255 = vmin + (b − 1) · (vmax − vmin) / 254  °C  (vmin −110, vmax +55).
 *
 * The bytes are inflated by the browser (DecompressionStream, or transparently when
 * the server sends Content-Encoding: gzip) and read directly, never through a canvas,
 * so the value under the cursor is exact even where browsers add noise to canvas
 * read-back. Colouring is a 256-entry lookup table built from the chosen colour map.
 */

import { SatelliteValueEncoding, SatelliteValueProduct } from "@/types/cyclone";

export const DEFAULT_ENCODING: SatelliteValueEncoding = {
  format: "u8-gzip/1",
  width: 512,
  height: 512,
  nodata: 0,
  vmin: -110,
  vmax: 55,
  units: "°C",
};

/** Value (°C) of a byte; NaN for no data. */
export function byteToValue(b: number, enc: SatelliteValueEncoding): number {
  if (b === enc.nodata) return NaN;
  return enc.vmin + ((b - 1) * (enc.vmax - enc.vmin)) / 254;
}

/** Fetch and inflate one value crop. Throws when missing or of the wrong size. */
export async function fetchValueCrop(url: string, enc: SatelliteValueEncoding): Promise<Uint8Array> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  let bytes = new Uint8Array(await res.arrayBuffer());
  // gzip magic: inflate here (a server sending Content-Encoding: gzip has done it already)
  if (bytes.length >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b) {
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
    bytes = new Uint8Array(await new Response(stream).arrayBuffer());
  }
  if (bytes.length !== enc.width * enc.height) {
    throw new Error(`expected ${enc.width * enc.height} bytes, got ${bytes.length}`);
  }
  return bytes;
}

export type Stops = [number, string][];

export interface ColourMap {
  id: string;
  label: string;
  /** [value °C, "#rrggbb"] in display order, warm to cold; equal values = sharp step. */
  stops: Stops;
}

const TURBO = [
  "#30123b", "#4662d7", "#36aaf9", "#1ae4b6", "#72fe5e",
  "#c8ef34", "#faba39", "#f66b19", "#ca2a04", "#7a0403",
];

/** Evenly spaced stops from warm to cold. */
function spread(colours: string[], warm: number, cold: number): Stops {
  return colours.map((c, i) => [warm + ((cold - warm) * i) / (colours.length - 1), c]);
}

/**
 * Colour maps offered for a product. The first is the catalogue's own table
 * (legend.json), so the default look is the CM-05 one.
 */
export function colourMapsFor(product: SatelliteValueProduct, legendStops: Stops | undefined): ColourMap[] {
  const maps: ColourMap[] = [];
  if (legendStops && legendStops.length > 1) {
    maps.push({
      id: "catalogue",
      label: product === "ir" ? "Enhanced (default)" : "Water vapour (default)",
      stops: legendStops,
    });
  }
  if (product === "ir") {
    maps.push({ id: "grey", label: "Greyscale (cold = white)", stops: [[40, "#000000"], [-90, "#ffffff"]] });
    maps.push({ id: "turbo", label: "Turbo (cold = red)", stops: spread(TURBO, 30, -90) });
  } else {
    maps.push({ id: "grey", label: "Greyscale (moist = white)", stops: [[-5, "#000000"], [-80, "#ffffff"]] });
    maps.push({ id: "turbo", label: "Turbo (moist = red)", stops: spread(TURBO, -5, -80) });
  }
  return maps;
}

function hexRgb(h: string): [number, number, number] {
  const c = h.replace("#", "");
  return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)];
}

/**
 * Colour of a value: linear RGB between neighbouring stops, end colours beyond the
 * range. At a sharp step (two stops with the same value) the value takes the warmer
 * side's colour, as the catalogue's tables do.
 */
export function colourAt(stops: Stops, v: number): [number, number, number] {
  if (v >= stops[0][0]) return hexRgb(stops[0][1]);
  const last = stops[stops.length - 1];
  if (v <= last[0]) return hexRgb(last[1]);
  for (let i = 0; i < stops.length - 1; i++) {
    const [v0, c0] = stops[i];
    const [v1, c1] = stops[i + 1];
    if (v0 === v1) continue;
    if (v <= v0 && v >= v1) {
      const f = (v0 - v) / (v0 - v1);
      const a = hexRgb(c0);
      const b = hexRgb(c1);
      return [0, 1, 2].map((k) => Math.round(a[k] + (b[k] - a[k]) * f)) as [number, number, number];
    }
  }
  return hexRgb(last[1]);
}

/** RGBA lookup table (256 × 4) for the bytes of an encoding; byte 0 transparent. */
export function buildLut(stops: Stops, enc: SatelliteValueEncoding): Uint8ClampedArray {
  const lut = new Uint8ClampedArray(256 * 4);
  for (let b = 0; b < 256; b++) {
    if (b === enc.nodata) continue;
    const [r, g, bl] = colourAt(stops, byteToValue(b, enc));
    lut.set([r, g, bl, 255], b * 4);
  }
  return lut;
}

/** RGBA pixels of a crop through a lookup table. */
export function colourise(codes: Uint8Array, lut: Uint8ClampedArray): Uint8ClampedArray {
  const out = new Uint8ClampedArray(codes.length * 4);
  for (let i = 0; i < codes.length; i++) {
    const j = codes[i] * 4;
    const o = i * 4;
    out[o] = lut[j];
    out[o + 1] = lut[j + 1];
    out[o + 2] = lut[j + 2];
    out[o + 3] = lut[j + 3];
  }
  return out;
}

/** Byte of the crop at a map position, or null outside the crop. */
export function codeAt(
  codes: Uint8Array,
  enc: SatelliteValueEncoding,
  box: { west: number; east: number; south: number; north: number },
  lat: number,
  lon: number
): number | null {
  const col = Math.floor(((lon - box.west) / (box.east - box.west)) * enc.width);
  const row = Math.floor(((box.north - lat) / (box.north - box.south)) * enc.height);
  if (col < 0 || col >= enc.width || row < 0 || row >= enc.height) return null;
  return codes[row * enc.width + col];
}

export const isValueProduct = (p: string): p is SatelliteValueProduct => p === "ir" || p === "wv";
