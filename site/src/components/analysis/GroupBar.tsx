"use client";

/** What the chosen group of cyclones is, in words, and the switch between groups A and B. */

import { useMemo } from "react";
import { named, useI18n } from "@/i18n";
import { LETTER_PHASE } from "@/lib/analysis";
import { EL_NINO, LA_NINA, ModeCode, SAM_CODES } from "@/lib/modes";
import { Group } from "@/lib/analysisLink";
import type { DisplayVariableInfo } from "@/types/cyclone";
import { GROUP_COLORS } from "./Bars";
import { SMALL_SAMPLE } from "./PlacePanel";

export const SEASONS = { DJF: [12, 1, 2], MAM: [3, 4, 5], JJA: [6, 7, 8], SON: [9, 10, 11] } as const;
export type Season = keyof typeof SEASONS;
export const sameMonths = (a: readonly number[], b: readonly number[]) => a.length === b.length && b.every((x) => a.includes(x));

/** 1979, 1980, 1981, 1990 → "1979–1981, 1990". */
export function yearRanges(years: number[]): string {
  const out: [number, number][] = [];
  for (const y of [...years].sort((a, b) => a - b)) {
    const last = out.at(-1);
    if (last && y === last[1] + 1) last[1] = y;
    else out.push([y, y]);
  }
  return out.map(([a, b]) => (a === b ? `${a}` : `${a}–${b}`)).join(", ");
}

export function useDescribe(info: DisplayVariableInfo | null, placeName: (key: string) => string, basinName: (id: string) => string, classLabel: (code: string) => string) {
  const { t, m, f } = useI18n();
  return useMemo(() => {
    const a = m.analysis;
    const some = (list: string[]) => (list.length > 3 ? `${list.slice(0, 3).join(", ")} +${list.length - 3}` : list.join(", "));
    return (g: Group): string[] => {
      const x = g.filters;
      const season = (Object.keys(SEASONS) as Season[]).find((s) => sameMonths(x.months, SEASONS[s]));
      const { min, max, mode } = x.intensity;
      const phases = (code: string) => [...code].map((l) => t.phases[LETTER_PHASE[l as keyof typeof LETTER_PHASE]].toLowerCase()).join(" → ");
      const phasesOf = (codes: readonly ModeCode[], whole: string) => {
        const on = codes.filter((c) => x.modes.includes(c));
        return on.length === codes.length ? whole : on.map((c) => t.filters.modes.long[c]).join(" + ");
      };
      return [
        x.regions.length ? some(x.regions.map((r) => named(t.data.regions, r))) : "",
        season ? a.seasonNames[season] : some(x.months.map((v) => f.month(v))),
        x.years.length ? yearRanges(x.years) : "",
        some(x.cpsGroups.map((v) => named(t.data.cpsGroups, v))),
        some(x.cpsClasses.map((v) => named(t.data.cpsLabels, classLabel(v)))),
        x.warmSeclusionOnly ? t.filters.warmOnly : "",
        x.explosiveOnly ? t.filters.explosiveOnly : "",
        x.sequences.length === 1 ? phases(x.sequences[0]) : x.sequences.length ? a.groups.orders(f.int(x.sequences.length)) : "",
        [phasesOf(EL_NINO, t.filters.modes.nino), x.modes.includes("en") ? t.filters.modes.long.en : "", phasesOf(LA_NINA, t.filters.modes.nina)].filter(Boolean).join(" + "),
        phasesOf(SAM_CODES, ""),
        some(g.basin.selectedBasins.map(basinName)),
        (min !== null || (max !== null && mode === "range")) && info
          ? `${t.vars[info.field].short} ${mode === "range" && max !== null ? `${min ?? 0}–${max}` : `≥ ${min}`}` : "",
        g.phase ? a.groups.phase(t.phases[LETTER_PHASE[g.phase]].toLowerCase()) : "",
        g.place ? a.groups.near[g.kind](placeName(g.place), f.int(g.km)) : "",
      ].filter(Boolean);
    };
  }, [t, m, f, info, placeName, basinName, classLabel]);
}

export default function GroupBar({
  names, counts, active, onActive, onAdd, onRemove,
}: {
  /** Description of each group. */
  names: string[][];
  counts: (number | null)[];
  active: number;
  onActive: (g: number) => void;
  /** Starts a second group; missing when there are two. */
  onAdd: () => void;
  onRemove: () => void;
}) {
  const { m, f } = useI18n();
  const a = m.analysis.groups;
  const two = names.length > 1;
  return (
    <div className="ui-scale bg-white border-b border-gray-200 px-3 py-2 text-xs text-gray-700 flex flex-col md:flex-row md:items-stretch gap-2" data-testid="groups">
      {names.map((name, g) => {
        const n = counts[g];
        const body = (
          <>
            <span className="font-semibold text-gray-900">{two ? `${g ? "B" : "A"}: ` : `${a.showing} `}</span>
            {name.length ? name.join(" · ") : a.everything}
            {n !== null && (
              <span className={n && n < SMALL_SAMPLE ? "text-amber-800 font-medium" : "text-gray-500"}>
                {" "}({n && n < SMALL_SAMPLE ? a.few(f.int(n)) : a.count(f.int(n))})
              </span>
            )}
          </>
        );
        if (!two) return <p key={g} className="flex-1 self-center min-w-0" data-testid="group-A">{body}</p>;
        return (
          <button key={g} aria-pressed={active === g} onClick={() => onActive(g)} title={a.edit} data-testid={`group-${g ? "B" : "A"}`}
            className={`flex-1 min-w-0 text-left border border-l-4 rounded px-2 py-1 ${active === g ? "bg-blue-50 border-gray-400" : "bg-white border-gray-200 hover:bg-gray-50"}`}
            style={{ borderLeftColor: GROUP_COLORS[g] }}>
            {body}
            {active === g && <span className="block text-[11px] text-blue-800">{a.editing}</span>}
          </button>
        );
      })}
      <button onClick={two ? onRemove : onAdd} data-testid={two ? "group-remove" : "group-add"}
        className="self-start md:self-center whitespace-nowrap border border-gray-300 rounded px-2 py-1 hover:bg-gray-50">
        {two ? a.remove : a.add}
      </button>
    </div>
  );
}
