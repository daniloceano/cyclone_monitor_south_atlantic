// The address of the maps and statistics page holds the whole view, with the two groups (front CM-13).
import { test } from "node:test";
import assert from "node:assert/strict";
import "./alias.mjs";

const { DEFAULT_ANALYSIS, analysisQuery, parseAnalysisLink } = await import("../src/lib/analysisLink.ts");

test("a view with two groups survives the address", () => {
  const f = DEFAULT_ANALYSIS.filters;
  const view = {
    ...DEFAULT_ANALYSIS, tab: "stats", variable: "wind10",
    filters: { ...f, regions: ["Southeast Brazil"], months: [12, 1, 2], cpsClasses: ["SC_like"], sequences: ["IGMD", "GMD"], modes: ["e2", "e3", "sm"], explosiveOnly: true },
    phase: "M", place: "santos", km: 1000, kind: "genesis",
    other: {
      filters: { ...f, months: [6, 7, 8], cpsGroups: ["Not sustained (<36 h)"], intensity: { mode: "range", min: 20, max: 30 } },
      basin: { selectedBasins: ["santos"], mode: DEFAULT_ANALYSIS.basin.mode }, kind: "track", phase: null, km: 250, place: "-30.5,-48",
    },
    difference: true, cyclones: [19880123, null],
  };
  assert.deepEqual(parseAnalysisLink("?" + analysisQuery(view, "pt")), view);
  const same = { ...view, other: { ...DEFAULT_ANALYSIS, tab: undefined, variable: undefined, other: undefined, cyclones: undefined } };
  assert.notEqual(parseAnalysisLink("?" + analysisQuery(same, "pt")).other, null, "a second group without filters is still a group");
});

test("a link of the first version still opens", () => {
  const v = parseAnalysisLink("?a=stats&m=6~7~8&ph=M&p=santos&km=250&k=lysis");
  assert.deepEqual([v.tab, v.filters.months, v.phase, v.place, v.km, v.kind, v.other], ["stats", [6, 7, 8], "M", "santos", 250, "lysis", null]);
});
