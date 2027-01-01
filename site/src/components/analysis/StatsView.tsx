"use client";

/**
 * Statistics of the cyclones of a group, or of two groups side by side, inside their scope (whole life, a
 * phase, a place), and where one cyclone stands among them.
 */

import { useMemo } from "react";
import Sequence from "@/components/Sequence";
import { useI18n } from "@/i18n";
import {
  CLASSIC_SEQUENCE, Fields, LETTER_PHASE, SECTORS, Scoped, Tracks, histogram, quantile, sectorOf, shareBelow, speedOf,
} from "@/lib/analysis";
import { PHASE_COLORS, TrackSummary } from "@/types/cyclone";
import type { Exposure } from "@/lib/modes";
import Bars, { BAR_COLOR, GROUP_COLORS } from "./Bars";
import { Measure, binBars, binOf, rangeFor } from "./bins";
import CycloneInput from "./CycloneInput";
import DownloadButton from "./DownloadButton";
import YearLines from "./YearLines";

const DECIMALS: Record<Measure, number> = { duration: 1, distance: 0, speed: 0, vor: 1, wind: 1, hs: 1, sst: 1 };
const LIFE = ["duration", "distance", "speed", "vor", "wind"] as const;

/** Whole-life value of a cyclone in the unit of the charts. */
export function measure(t: Tracks, s: TrackSummary, what: (typeof LIFE)[number]): number {
  const k = t.index.get(s.id)!;
  if (what === "duration") return t.duration[k] / 24;
  if (what === "distance") return t.distance[k];
  if (what === "speed") return speedOf(t, k);
  return what === "vor" ? s.max_vor42 : (s.max_wind10_6deg ?? NaN);
}

/** Value inside the scope: days for the whole life, hours for a part of it. */
const valueOf = (s: Scoped, what: Measure, part: boolean): number => (what === "duration" ? (part ? s.hours : s.hours / 24) : s[what]);

const ARROWS = ["↑", "↗", "→", "↘", "↓", "↙", "←", "↖"];

export interface GroupStats {
  /** Cyclones with at least one hour in the scope. */
  rows: Scoped[];
  /** Genesis years in the filter. */
  years: number[];
  /** Only some hours count: a phase, or near a place. */
  part: boolean;
  exposure: Exposure;
}

export default function StatsView({
  tracks, fields, groups, byModes, scopeOf, cyclone, onCyclone, find, onDownload,
}: {
  tracks: Tracks;
  fields: Fields | null;
  /** Group A, and B when two are compared. */
  groups: GroupStats[];
  /** Some group has a climate mode chosen: years have different numbers of months that count. */
  byModes: boolean;
  /** One cyclone inside the scope of group A; null when it has no hour there. */
  scopeOf: (id: number) => Scoped | null;
  cyclone: number | null;
  onCyclone: (id: number | null) => void;
  find: (id: number) => TrackSummary | undefined;
  onDownload: () => Promise<void>;
}) {
  const { t, m, f } = useI18n();
  const a = m.analysis.stats;
  const two = groups.length > 1;
  const part = groups.some((g) => g.part);
  const total = groups.reduce((n, g) => n + g.rows.length, 0);
  const one = !two && cyclone ? find(cyclone) : undefined;
  const oneIn = useMemo(() => (one ? scopeOf(one.id) : null), [one, scopeOf]);
  const born = (k: number) => new Date(tracks.start[k] * 3.6e6);

  const years = useMemo(() => {
    const all = groups.flatMap((g) => g.years);
    const first = Math.min(...all);
    return all.length ? Array.from({ length: Math.max(...all) - first + 1 }, (_, i) => first + i) : [];
  }, [groups]);
  const perYear = useMemo(
    () =>
      groups.map((g) => {
        const count = new Map<number, number>(g.years.map((y) => [y, 0]));
        for (const s of g.rows) count.set(yearOf(tracks, s.k), (count.get(yearOf(tracks, s.k)) ?? 0) + 1);
        // Cyclones for each month that counts, when the years do not have the same months.
        return years.map((y) => {
          const months = g.exposure.perYear.get(y) ?? 0;
          return !months ? null : (count.get(y) ?? 0) / (byModes ? months : 1);
        });
      }),
    [groups, years, tracks, byModes]
  );
  const perMonth = useMemo(
    () =>
      groups.map((g) => {
        const count = new Array<number>(12).fill(0);
        for (const s of g.rows) count[new Date(tracks.start[s.k] * 3.6e6).getUTCMonth()]++;
        return count.map((v, i) => v / Math.max(1, g.exposure.perMonth[i]));
      }),
    [groups, tracks]
  );
  const measures = useMemo<Measure[]>(() => [...LIFE, ...(fields ? (["hs", "sst"] as const) : [])], [fields]);
  const charts = useMemo(
    () =>
      measures.map((what) => {
        const sorted = groups.map((g) => Float64Array.from(g.rows, (s) => valueOf(s, what, part)).filter(Number.isFinite).sort());
        const range = rangeFor(what, part, Math.max(0, ...sorted.map((v) => quantile(v, 0.97) || 0)));
        const bars = sorted.map((v) => binBars(histogram(v, range.start, range.width, range.bins), range.decimals, f, a.orMore));
        // Two groups have different sizes: shares, not counts.
        if (two) bars.forEach((b, g) => b.forEach((x) => (x.value = (100 * x.value) / Math.max(1, sorted[g].length))));
        return { what, range, sorted, bars };
      }),
    [groups, measures, part, two, f, a]
  );
  const directions = useMemo(
    () =>
      groups.map((g) => {
        const count = new Array<number>(8).fill(0);
        for (const s of g.rows) count[sectorOf(tracks.direction[s.k])]++;
        return count.map((v) => (100 * v) / Math.max(1, g.rows.length));
      }),
    [groups, tracks]
  );
  const sequences = useMemo(() => {
    const share = new Map<string, number[]>();
    groups.forEach((g, i) => {
      for (const s of g.rows) {
        const code = tracks.sequences[tracks.sequence[s.k]];
        const row = share.get(code) ?? groups.map(() => 0);
        row[i]++;
        share.set(code, row);
      }
    });
    const size = groups.map((g) => Math.max(1, g.rows.length));
    const rank = (v: number[]) => v.reduce((x, n, i) => x + n / size[i], 0);
    return [...share].sort((x, y) => rank(y[1]) - rank(x[1]));
  }, [groups, tracks]);

  const units: Record<Measure, string> = {
    duration: part ? a.units.hours : a.units.days, distance: a.units.km, speed: a.units.kmh, vor: a.units.vor, wind: a.units.ms, hs: a.units.m, sst: a.units.celsius,
  };
  const notes: Partial<Record<Measure, string>> = {
    speed: a.speedNote, wind: fields ? a.windNote(f.int(fields.km)) : a.windNoteCatalogue, hs: fields ? a.hsNote(f.int(fields.km)) : undefined, sst: a.sstNote,
  };
  const names = (what: Measure) => (part && what === "duration" ? a.durationPart : a[what]);
  const show = (what: Measure, x: number) => (Number.isFinite(x) ? (DECIMALS[what] && !(part && what === "duration") ? f.num(x, DECIMALS[what]) : f.int(x)) : "—");
  const colour = (g: number) => (two ? GROUP_COLORS[g] : BAR_COLOR);

  const share = (v: number[], g: number) => (100 * v[g]) / Math.max(1, groups[g].rows.length);
  const top = sequences.slice(0, 8);
  const rest = sequences.slice(8);
  const restRow = groups.map((_, g) => rest.reduce((n, [, v]) => n + v[g], 0));
  const widest = Math.max(1e-9, ...[...top.map(([, v]) => v), restRow].flatMap((v) => groups.map((_, g) => share(v, g))));
  const oneCode = one ? tracks.sequences[tracks.sequence[tracks.index.get(one.id)!]] : null;
  const compass = SECTORS.map((d, i) => `${ARROWS[i]} ${t.compass[d]}`);
  const months = Array.from({ length: 12 }, (_, i) => f.month(i + 1));
  const bar = (labels: string[], values: number[]) => labels.map((l, i) => ({ label: l, name: l, value: values[i] }));

  return (
    <div className="ui-scale p-3 md:p-4 space-y-4" data-testid="stats-view">
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3 bg-white border border-gray-200 rounded-lg p-3">
        {!two && (
          <div className="max-w-md">
            <h2 className="text-sm font-semibold text-gray-900">{a.position}</h2>
            <p className="text-xs text-gray-500 mb-1.5">{a.positionHint}</p>
            <CycloneInput value={cyclone} onChange={onCyclone} known={(id) => !!find(id)} label={m.analysis.compare.number} testId="position-input" />
            {one && !oneIn && <p className="text-xs text-amber-800 mt-1">{a.positionNoHours}</p>}
            {oneIn && !groups[0].rows.some((s) => s.k === oneIn.k) && <p className="text-xs text-amber-800 mt-1">{a.positionOutside}</p>}
          </div>
        )}
        <div className={two ? "" : "md:ml-auto"}>
          <DownloadButton label={a.download} onDownload={onDownload} disabled={total === 0} testId="download-list" />
        </div>
      </div>

      {total > 0 && (
        <div className="grid gap-4 grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3">
          {two && (
            <Card title={a.glance} note={a.glanceNote} className="xl:col-span-2 2xl:col-span-3">
              <div className="overflow-x-auto">
                <table className="w-full text-xs tabular-nums" data-testid="glance">
                  <thead>
                    <tr className="text-left">
                      <th />
                      {groups.map((_, g) => (
                        <th key={g} className="py-1 px-2 font-semibold border-b-2" style={{ borderColor: GROUP_COLORS[g] }}>{a.group(g ? "B" : "A")}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-gray-100">
                      <th className="py-1 pr-2 text-left font-medium text-gray-500">{a.years}</th>
                      {groups.map((g, i) => <td key={i} className="py-1 px-2"><strong>{f.num(g.rows.reduce((n, s) => n + g.exposure.weight[born(s.k).getUTCMonth()], 0), 1)}</strong></td>)}
                    </tr>
                    {charts.map(({ what, sorted }) => (
                      <tr key={what} className="border-b border-gray-100">
                        <th className="py-1 pr-2 text-left font-medium text-gray-500">{names(what)} ({units[what]})</th>
                        {sorted.map((v, i) => (
                          <td key={i} className="py-1 px-2 whitespace-nowrap">
                            <strong>{show(what, quantile(v, 0.5))}</strong>{" "}
                            <span className="text-gray-500 block sm:inline">({show(what, quantile(v, 0.1))} – {show(what, quantile(v, 0.9))})</span>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
          <Card title={byModes ? a.yearsModes : a.years} note={byModes ? `${a.yearsModesNote} ${a.yearsNote}` : a.yearsNote} className="xl:col-span-2 2xl:col-span-2" legend={two}>
            <YearLines years={years} series={perYear} unit={byModes ? a.units.perMonth : a.units.cyclones} decimals={byModes ? 1 : 0} mark={one ? one.year : null} />
          </Card>
          <Card title={a.monthly} note={a.monthlyNote} legend={two}>
            <Bars bars={bar(months, perMonth[0])} other={perMonth[1]} format={(v) => f.num(v, 1)} unit={a.units.perYear}
              mark={one ? born(tracks.index.get(one.id)!).getUTCMonth() : null} testId="chart-months" />
          </Card>
          {charts.map(({ what, range, sorted, bars }) => {
            const v = one && oneIn ? valueOf(oneIn, what, part) : NaN;
            const missing = groups[0].rows.length - sorted[0].length;
            return (
              <Card key={what} title={`${names(what)} (${units[what]})`} note={notes[what]} legend={two}>
                {!two && sorted[0].length > 0 && (
                  <p className="text-xs text-gray-600 mb-1">
                    {a.summary(show(what, quantile(sorted[0], 0.5)), show(what, quantile(sorted[0], 0.1)), show(what, quantile(sorted[0], 0.9)), units[what])}
                  </p>
                )}
                <Bars bars={bars[0]} other={bars[1]?.map((b) => b.value)} every={range.every} edges format={(x) => (two ? f.num(x, 1) : f.int(x))}
                  unit={two ? a.units.share : a.units.cyclones} mark={Number.isFinite(v) ? binOf(v, range) : null} testId={`chart-${what}`} />
                {Number.isFinite(v) && (
                  <p className="text-xs mt-1 text-orange-800" data-testid={`position-${what}`}>
                    <strong>{a.positionOf(String(one!.id))}: {show(what, v)} {units[what]}</strong>, {a.positionAbove(f.int(Math.floor(100 * shareBelow(sorted[0], v))))}
                  </p>
                )}
                {!two && missing > 0 && what !== "speed" && <p className="text-[12px] text-gray-500 mt-1">{a.missing(f.int(missing))}</p>}
              </Card>
            );
          })}
          <Card title={a.direction} note={a.directionNote} legend={two}>
            <Bars bars={bar(compass, directions[0])} other={directions[1]} format={(v) => f.num(v, 1)} unit={a.units.share}
              mark={one ? sectorOf(tracks.direction[tracks.index.get(one.id)!]) : null} testId="chart-direction" />
          </Card>
          <Card title={a.phases} note={a.phasesNote} className="xl:col-span-2 2xl:col-span-3" legend={two}>
            {!two && (
              <p className="text-xs text-gray-600 mb-2" data-testid="classic-share">
                {a.classic(f.num(share(sequences.find(([c]) => c === CLASSIC_SEQUENCE)?.[1] ?? [0], 0), 1))}
              </p>
            )}
            <div className="flex flex-wrap gap-x-3 gap-y-1 mb-2 text-xs text-gray-600">
              {Object.values(LETTER_PHASE).map((p) => (
                <span key={p} className="inline-flex items-center gap-1">
                  <span className="w-3 h-3 rounded-sm border border-black/10" style={{ background: PHASE_COLORS[p] }} />
                  {t.phases[p]}
                </span>
              ))}
            </div>
            <table className="w-full text-xs">
              <tbody>
                {[...top.map(([code, v]) => ({ code, v })), ...(rest.length ? [{ code: null, v: restRow }] : [])].map(({ code, v }) => (
                  <tr key={code ?? "rest"} className={code !== null && code === oneCode ? "bg-orange-50" : ""}>
                    <td className="py-1 pr-3 whitespace-nowrap w-px">{code ? <Sequence code={code} /> : <span className="text-gray-500">{a.otherSequences(f.int(rest.length))}</span>}</td>
                    <td className="py-1 w-full space-y-0.5">
                      {groups.map((_, g) => (
                        <div key={g} className={`${two ? "h-2" : "h-3"} rounded-r-[3px]`}
                          style={{ width: `${(100 * share(v, g)) / widest}%`, background: code ? colour(g) : two ? `${colour(g)}80` : "#9ca3af", minWidth: 1 }} />
                      ))}
                    </td>
                    <td className="py-1 pl-2 text-right tabular-nums whitespace-nowrap">
                      {groups.map((_, g) => <div key={g} className={two ? "leading-[10px]" : ""}>{!two && <>{f.int(v[g])} · </>}{f.num(share(v, g), 1)}%</div>)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      )}
    </div>
  );
}

const yearOf = (t: Tracks, k: number) => new Date(t.start[k] * 3.6e6).getUTCFullYear();

function Card({ title, note, className = "", legend = false, children }: {
  title: string; note?: string; className?: string; legend?: boolean; children: React.ReactNode;
}) {
  const { m } = useI18n();
  return (
    <section className={`bg-white border border-gray-200 rounded-lg p-3 min-w-0 ${className}`}>
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-semibold text-gray-900 mb-0.5">{title}</h3>
        {legend && (
          <span className="flex gap-2.5 text-xs text-gray-600 pt-0.5">
            {(["A", "B"] as const).map((g, i) => (
              <span key={g} className="inline-flex items-center gap-1" title={m.analysis.stats.group(g)}>
                <span className="w-2.5 h-2.5 rounded-sm" style={{ background: GROUP_COLORS[i] }} />{g}
              </span>
            ))}
          </span>
        )}
      </div>
      {children}
      {note && <p className="text-[12px] text-gray-500 leading-snug mt-1.5">{note}</p>}
    </section>
  );
}
