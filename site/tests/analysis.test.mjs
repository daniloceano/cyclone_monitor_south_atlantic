// Counting rules of the maps and statistics (front CM-13), run on src/lib/analysis.ts as it
// is, with made-up tracks and with the real file. Real counts are compared with a second,
// slower calculation, never with fixed numbers. Run: npm run test:analysis
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { createHash } from "node:crypto";
import * as A from "../src/lib/analysis.ts";

const read = (n) => readFileSync(new URL(`../public/analysis/${n}`, import.meta.url));
const meta = JSON.parse(read("meta.json"));
const packed = read("tracks.bin.gz");
const real = A.decodeTracks(new Uint8Array(gunzipSync(packed)), meta);

/** Tracks from lists of [lat, lon, phase] every 3 h. */
function made(list) {
  const flat = list.flat();
  let n = 0;
  return {
    stepHours: 3, phases: meta.phases, sequences: ["IGMD"], index: new Map(list.map((_, k) => [k, k])),
    id: Int32Array.from(list.keys()), start: new Int32Array(list.length),
    duration: Int32Array.from(list, (p) => (p.length - 1) * 3),
    distance: new Int32Array(list.length), direction: new Int32Array(list.length), sequence: new Int32Array(list.length),
    first: Int32Array.from([0, ...list.map((p) => (n += p.length))]),
    lat: Float32Array.from(flat, (p) => p[0]), lon: Float32Array.from(flat, (p) => p[1]),
    vor: new Float32Array(flat.length).fill(5), wind: new Float32Array(flat.length).fill(20),
    phase: Uint8Array.from(flat, (p) => p[2] ?? 0),
  };
}
const at = (g, lat, lon) => g[((lat - A.GRID.south) / A.GRID.step) * A.GRID_COLS + (lon - A.GRID.west) / A.GRID.step];

test("the file is the one described by its metadata", () => {
  assert.equal(createHash("sha256").update(packed).digest("hex"), meta.sha256);
  assert.equal(real.first[real.id.length], real.lat.length);
  assert.ok(real.id.every((id, k) => k === 0 || id > real.id[k - 1]), "ids repeat or are out of order");
  assert.ok(real.lat.every((v) => v >= -90 && v <= 0), "latitude out of range");
  assert.ok(real.phase.every((p) => p < meta.phases.length));
});

test("a cyclone counts once per place, even if it stays or returns", () => {
  const t = made([[[-40, -30], [-40, -30], [-40, -10], [-40, -30]]]);
  const g = A.density(t, [0], "track", 500);
  assert.equal(at(g, -40, -30), 1);
  assert.equal(Math.max(...g), 1);
});

test("places crossed between two stored positions count", () => {
  const t = made([[[-40, -30], [-40, -24]]]); // 511 km in 3 h
  assert.equal(at(A.density(t, [0], "track", 100), -40, -28), 1);
});

test("genesis, lysis and phase only count their own positions", () => {
  const t = made([[[-30, -50, 0], [-40, -30, 1], [-50, -10, 3]]]);
  assert.equal(at(A.density(t, [0], "genesis", 250), -30, -50), 1);
  assert.equal(at(A.density(t, [0], "genesis", 250), -50, -10), 0);
  assert.equal(at(A.density(t, [0], "lysis", 250), -50, -10), 1);
  assert.equal(at(A.density(t, [0], "track", 250, 3), -30, -50), 0);
  assert.equal(at(A.density(t, [0], "track", 250, 3), -50, -10), 1);
});

test("the circle has the chosen distance at every latitude, and tracks beyond 180° are found", () => {
  for (const lat of [-10, -40, -65]) {
    const g = A.density(made([[[lat, 340], [lat, 340]]]), [0], "genesis", 500); // 340° = 20° W
    for (let r = 0; r < A.GRID_ROWS; r++)
      for (let c = 0; c < A.GRID_COLS; c++) {
        const d = A.distanceKm(lat, -20, A.GRID.south + r, A.GRID.west + c);
        if (Math.abs(d - 500) > 8) assert.equal(g[r * A.GRID_COLS + c], d < 500 ? 1 : 0, `${lat}: ${d} km`);
      }
  }
});

test("the map and a click on a place give the same number", () => {
  const some = Int32Array.from(real.id.keys()).filter((k) => k % 5 === 0);
  for (const kind of A.DENSITY_KINDS)
    for (const km of [100, 500]) {
      const g = A.density(real, some, kind, km);
      for (const [lat, lon] of [[-28, -48], [-46, -60], [-55, 10]]) {
        const n = A.passagesAt(real, some, { lat, lon }, km, kind).length;
        // The map takes the latitude of a centre to 0.1°: a few cyclones at the edge may differ.
        assert.ok(Math.abs(at(g, lat, lon) - n) <= Math.max(1, 0.015 * n), `${kind} ${km} km at ${lat},${lon}: ${at(g, lat, lon)} and ${n}`);
      }
    }
});

test("statistics helpers", () => {
  assert.equal(A.quantile([1, 2, 3, 4], 0.5), 2.5);
  assert.equal(A.shareBelow([1, 2, 2, 3], 2), 0.25);
  assert.deepEqual(A.histogram([0, 5, 12, 99], 0, 10, 3).map((b) => b.n), [2, 1, 1]);
  assert.deepEqual([0, 22, 23, 90, 337, 338].map((d) => A.SECTORS[A.sectorOf(d)]), ["N", "N", "NE", "E", "NW", "N"]);
  for (const m of [0.07, 1, 7, 88, 138, 900]) {
    const e = A.bandEdges(m);
    assert.ok(e.length >= 4 && e.every((x, i) => i === 0 || x > e[i - 1]) && e.at(-1) <= m * 1.001, `${m}: ${e}`);
  }
});
