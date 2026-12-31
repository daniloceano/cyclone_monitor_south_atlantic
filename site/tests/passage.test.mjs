// Which waves belong to a cyclone (fronts CM-14 and CM-13, idea I-46), on a made-up sea.
// Run: npm run test:analysis
import { test } from "node:test";
import assert from "node:assert/strict";
import "./alias.mjs";

const { addWaveTime } = await import("../src/lib/passage.ts");

// 0.5° grid, 60–30° S and 60–20° W; waves come from the west, and the cyclone was 15° west of the place.
const rows = 61, cols = 81;
const grid = (of) => ({
  rows, cols, latFirst: -30, dlat: -0.5, lonFirst: -60, dlon: 0.5,
  values: Float32Array.from({ length: rows * cols }, (_, i) => of(-30 - 0.5 * Math.floor(i / cols), -60 + 0.5 * (i % cols))),
});
const lat = -45, lon = -30;
const place = (la, lo) => la === lat && lo === lon;
const PERIOD = 12;
const speed = (9.81 * PERIOD * 3.6) / (4 * Math.PI); // km/h
const HOURS = 36;
const lags = [{ hours: HOURS, own: { lat, lon: lon - (speed * HOURS) / (111.2 * Math.cos((lat * Math.PI) / 180)) }, others: [] }];

function hoursAt(depth) {
  const max = new Float32Array(rows * cols).fill(NaN);
  const hours = new Float32Array(rows * cols).fill(NaN);
  const always = { values: new Float32Array(rows * cols).fill(1), inclusive: false }; // every wave above 1 m is high
  addWaveTime(max, hours, grid((a, b) => (place(a, b) ? 5 : NaN)), grid(() => PERIOD), grid(() => 270), always, lags, 6, depth);
  return hours[Math.round((-30 - lat) / 0.5) * cols + Math.round((lon + 60) / 0.5)];
}

test("a wave whose way back is all sea belongs to the cyclone", () => {
  assert.equal(hoursAt(grid(() => 999)), 6);
});

test("a wave that would have crossed land does not, even one cell wide", () => {
  assert.ok(Number.isNaN(hoursAt(grid((_, b) => (b === -34 ? NaN : 999)))));
});

test("land beyond the cyclone, and a store without depth, change nothing", () => {
  assert.equal(hoursAt(grid((_, b) => (b < -58 ? NaN : 999))), 6);
  assert.equal(hoursAt(null), 6);
});
