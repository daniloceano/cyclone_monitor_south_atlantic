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

test("the statistics of a phase near a place agree with a count hour by hour", () => {
  // 7 positions, 3 h apart, one degree of latitude each: mature from the 3rd to the 5th.
  const t = made([[0, 0, 2, 2, 2, 3, 3].map((phase, i) => [-40 - i, -30, phase])]);
  t.vor.set([1, 2, 3, 9, 4, 5, 6]);
  t.wind.fill(99); // the wind of the catalogue gives way to that of the fields
  const fields = { km: 1000, wind: Float32Array.from([10, 11, 12, 13, 30, 15, 40]), hs: Float32Array.from([1, 2, NaN, 7, 3, 9, 9]), sst: Float32Array.from([9, 9, 10, 12, NaN, 0, 0]) };
  const whole = A.scoped(t, fields, [0], null, null)[0];
  assert.deepEqual([whole.vor, whole.wind, whole.hs], [9, 40, 9]);
  const [m] = A.scoped(t, fields, [0], 2, null);
  // Hours 5 to 13: the hours between two positions take the phase of the nearest one.
  assert.deepEqual([m.hours, m.vor, m.wind, m.hs, m.sst], [9, 9, 30, 7, 11]);
  assert.ok(Math.abs(m.distance - (8 / 3) * 111.2) < 1);
  // Within 60 km of 43 S only the 4th position and the hour on each side remain.
  const [n] = A.scoped(t, fields, [0], 2, { lat: -43, lon: -30, km: 60, kind: "track" });
  assert.deepEqual([n.hours, n.vor, n.wind, n.hs], [3, 9, 13, 7]);
  // Born there: chooses the cyclone, the hours are the whole life.
  assert.equal(A.scoped(t, fields, [0], null, { lat: -40, lon: -30, km: 60, kind: "genesis" })[0].wind, 40);
  assert.equal(A.scoped(t, fields, [0], null, { lat: -43, lon: -30, km: 60, kind: "peak" }).length, 1);
  assert.equal(A.scoped(t, fields, [0], null, { lat: -40, lon: -30, km: 60, kind: "lysis" }).length, 0);
  assert.equal(A.scoped(t, fields, [0], 1, null).length, 0);
});

test("the statistics near a place count the cyclones that the map and the click count", () => {
  const some = Int32Array.from(real.id.keys()).filter((k) => k % 7 === 0);
  for (const kind of A.DENSITY_KINDS)
    for (const phase of kind === "track" ? [null, 2] : [null]) {
      const place = { lat: -35, lon: -50 };
      const a = A.scoped(real, null, some, phase, { ...place, km: 500, kind }).map((s) => s.k);
      assert.deepEqual(a, A.passagesAt(real, some, place, 500, kind, phase).map((p) => p.k));
    }
});

test("waves and sea temperature belong to these tracks and have possible values", () => {
  const info = JSON.parse(read("fields.json"));
  const file = read("fields.bin.gz");
  assert.equal(createHash("sha256").update(file).digest("hex"), info.sha256);
  const f = A.decodeFields(new Uint8Array(gunzipSync(file)), info, meta.sha256, real.lon.length);
  const range = (v) => v.reduce(([lo, hi, n], x) => (Number.isNaN(x) ? [lo, hi, n] : [Math.min(lo, x), Math.max(hi, x), n + 1]), [Infinity, -Infinity, 0]);
  const [h0, h1, hn] = range(f.hs);
  const [w0, w1, wn] = range(f.wind);
  assert.ok(w0 >= 0 && w1 > 30 && w1 < 60 && wn > real.lon.length / 2, `${w0}..${w1} m/s, ${wn}`);
  const [t0, t1, tn] = range(f.sst);
  assert.ok(h0 >= 0 && h1 > 10 && h1 < 25 && hn > real.lon.length / 2, `${h0}..${h1} m, ${hn}`);
  assert.ok(t0 >= -5 && t1 > 20 && t1 < 35 && tn > real.lon.length / 2, `${t0}..${t1} °C, ${tn}`);
  // Every year has waves: none was left out of the file.
  const years = new Set();
  for (let k = 0; k < real.id.length; k++)
    if (f.hs.subarray(real.first[k], real.first[k + 1]).some((v) => v > 0)) years.add(Math.floor(real.id[k] / 10000));
  assert.equal(years.size, new Set(Array.from(real.id, (id) => Math.floor(id / 10000))).size);
  assert.ok(real.id.every((id, k) => Math.floor(id / 10000) === new Date(real.start[k] * 3.6e6).getUTCFullYear()), "year of the number and of the genesis");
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
