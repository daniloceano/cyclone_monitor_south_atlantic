// Climate modes of the maps and statistics page (front CM-13): src/lib/modes.ts as it is, on the real index file.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import "./alias.mjs";

const M = await import("../src/lib/modes.ts");
const A = await import("../src/lib/analysis.ts");
const modes = JSON.parse(readFileSync(new URL("../public/analysis/modes.json", import.meta.url)));
const years = Array.from({ length: modes.last - modes.first + 1 }, (_, i) => modes.first + i);

test("classes follow the published values and the rule of five seasons", () => {
  assert.equal(modes.enso.length, years.length * 12);
  modes.enso.forEach((c, i) => {
    const tenth = Math.floor(Math.abs(modes.roni[i]) * 10 + 0.5 + 1e-9);
    if (c) {
      assert.equal(Math.abs(c), tenth >= 15 ? 3 : tenth >= 10 ? 2 : 1, `month ${i}`);
      assert.equal(Math.sign(c), Math.sign(modes.roni[i]));
    }
    assert.equal(modes.samPhase[i], modes.sam[i] >= 1 ? 1 : modes.sam[i] <= -1 ? -1 : 0);
  });
  // Every episode that starts and ends inside the file has at least five months.
  let from = 0;
  for (let i = 1; i < modes.enso.length; i++) {
    if (Math.sign(modes.enso[i]) === Math.sign(modes.enso[i - 1])) continue;
    if (from > 0 && modes.enso[i - 1]) assert.ok(i - from >= 5, `episode of ${i - from} months`);
    from = i;
  }
});

test("known events are where they should be", () => {
  const strong = M.inModes(modes, ["e3"]);
  for (const y of [1982, 1997, 2015]) assert.ok(strong(y, 12), `December ${y}`);
  assert.ok(M.inModes(modes, M.LA_NINA)(1988, 12) && !strong(1988, 12));
});

test("phases of one index add up; the two indices are combined", () => {
  const months = (codes) => M.exposureOf(modes, codes, years, []).months;
  assert.equal(M.ENSO_CODES.reduce((n, c) => n + months([c]), 0), years.length * 12);
  assert.equal(M.SAM_CODES.reduce((n, c) => n + months([c]), 0), years.length * 12);
  assert.equal(M.SAM_CODES.reduce((n, c) => n + months(["e3", c]), 0), months(["e3"]));
});

test("rates: without a mode, the number of years; with one, each month of the calendar weighs the same", () => {
  const all = M.exposureOf(modes, [], years, []);
  assert.ok(all.weight.every((w) => Math.abs(w - 1 / years.length) < 1e-12));
  assert.deepEqual([all.months, all.stretches, all.never], [years.length * 12, 1, []]);
  // Ten cyclones in every January and two in every other month give 32 a year in any phase.
  const born = (m) => (m === 1 ? 10 : 2);
  for (const codes of [["e1"], ["en"], ["sp"], ["sm"]]) {
    const x = M.exposureOf(modes, codes, years, []);
    assert.equal(x.never.length, 0);
    const rate = x.perMonth.reduce((n, c, i) => n + c * born(i + 1) * x.weight[i], 0);
    assert.ok(Math.abs(rate - 32) < 1e-9, `${codes}: ${rate}`);
  }
  const summer = M.exposureOf(modes, ["e3"], years, [12, 1, 2]);
  assert.ok(Math.abs(summer.perMonth.reduce((n, c, i) => n + c * summer.weight[i], 0) - 3) < 1e-9, "one a month is three a summer");
  assert.ok(M.exposureOf(modes, ["e3"], years, []).never.length > 0, "a phase without some months says so");
});

test("a difference is clear only above twice the scatter and with enough cyclones", () => {
  const d = (n, w) => ({ rate: Float32Array.of(n * w), variance: Float32Array.of(n * w * w) });
  const clear = (a, b) => A.difference(a, b).clear[0];
  assert.equal(clear(d(100, 0.1), d(50, 0.1)), 1);
  assert.equal(clear(d(100, 0.1), d(90, 0.1)), 0);
  assert.equal(clear(d(6, 0.1), d(0, 0.1)), 0);
  assert.equal(clear(d(0, 0.1), d(0, 0.1)), 0);
});
