"use client";

/** Statistics of the cyclones that pass the filters, and where one cyclone stands among them. */

import { useMemo } from "react";
import { useI18n } from "@/i18n";
import {
  CLASSIC_SEQUENCE, LETTER_PHASE, PhaseLetter, SECTORS, Tracks, histogram, quantile, sectorOf, shareBelow, speedOf,
} from "@/lib/analysis";
import { PHASE_COLORS, TrackSummary } from "@/types/cyclone";
import Bars from "./Bars";
import { BINS, binBars, binOf } from "./bins";
import CycloneInput from "./CycloneInput";
import DownloadButton from "./DownloadButton";

type Measure = keyof typeof BINS;
const MEASURES: Measure[] = ["duration", "distance", "speed", "vor", "wind"];
const DECIMALS: Record<Measure, number> = { duration: 1, distance: 0, speed: 0, vor: 1, wind: 1 };

/** Value of a cyclone in the unit of the charts. */
export function measure(t: Tracks, s: TrackSummary, what: Measure): number {
  const k = t.index.get(s.id)!;
  if (what === "duration") return t.duration[k] / 24;
  if (what === "distance") return t.distance[k];
  if (what === "speed") return speedOf(t, k);
  return what === "vor" ? s.max_vor42 : (s.max_wind10_6deg ?? NaN);
}

const ARROWS = ["↑", "↗", "→", "↘", "↓", "↙", "←", "↖"];

/** Phases in order, as coloured boxes with the name on hover. */
export function Sequence({ code }: { code: string }) {
  const { t } = useI18n();
  const names = [...code].map((l) => t.phases[LETTER_PHASE[l as PhaseLetter]]);
  return (
    <span className="inline-flex gap-0.5" title={names.join(" → ")} aria-label={names.join(", ")}>
      {[...code].map((l, i) => (
        <span key={i} className="w-3.5 h-3.5 rounded-sm border border-black/10" style={{ background: PHASE_COLORS[LETTER_PHASE[l as PhaseLetter]] }} />
      ))}
    </span>
  );
}

export default function StatsView({
  tracks, list, years, cyclone, onCyclone, find, onDownload,
}: {
  tracks: Tracks;
  /** Cyclones that pass the filters. */
  list: TrackSummary[];
  /** Genesis years in the filter. */
  years: number[];
  cyclone: number | null;
  onCyclone: (id: number | null) => void;
  find: (id: number) => TrackSummary | undefined;
  onDownload: () => Promise<void>;
}) {
  const { t, m, f } = useI18n();
  const a = m.analysis.stats;
  const n = list.length;
  const one = cyclone ? find(cyclone) : undefined;

  const perYear = useMemo(() => {
    const count = new Map(years.map((y) => [y, 0]));
    for (const s of list) count.set(s.year, (count.get(s.year) ?? 0) + 1);
    return years.map((y) => ({ label: String(y), name: String(y), value: count.get(y) ?? 0 }));
  }, [list, years]);
  const perMonth = useMemo(() => {
    const count = new Array(12).fill(0);
    for (const s of list) count[s.month - 1]++;
    return count.map((v, i) => ({ label: f.month(i + 1), name: f.month(i + 1), value: v / years.length }));
  }, [list, years, f]);
  const measures = useMemo(
    () =>
      MEASURES.map((what) => {
        const sorted = Float64Array.from(list, (s) => measure(tracks, s, what)).filter(Number.isFinite).sort();
        const b = BINS[what];
        return { what, sorted, bars: binBars(histogram(sorted, b.start, b.width, b.bins), b.decimals, f, a.orMore) };
      }),
    [list, tracks, f, a]
  );
  const directions = useMemo(() => {
    const count = new Array(8).fill(0);
    for (const s of list) count[sectorOf(tracks.direction[tracks.index.get(s.id)!])]++;
    return SECTORS.map((d, i) => ({ label: `${ARROWS[i]} ${t.compass[d]}`, name: `${ARROWS[i]} ${t.compass[d]}`, value: (100 * count[i]) / Math.max(1, n) }));
  }, [list, tracks, t, n]);
  const sequences = useMemo(() => {
    const count = new Map<string, number>();
    for (const s of list) {
      const code = tracks.sequences[tracks.sequence[tracks.index.get(s.id)!]];
      count.set(code, (count.get(code) ?? 0) + 1);
    }
    return [...count].sort((x, y) => y[1] - x[1]);
  }, [list, tracks]);

  const units: Record<Measure, string> = { duration: a.units.days, distance: a.units.km, speed: a.units.kmh, vor: a.units.vor, wind: a.units.ms };
  const notes: Partial<Record<Measure, string>> = { speed: a.speedNote, wind: a.windNote };
  const top = sequences.slice(0, 8);
  const rest = sequences.slice(8);
  const mostCommon = sequences[0]?.[1] ?? 1;
  const oneIndex = one ? tracks.index.get(one.id)! : null;
  const oneCode = oneIndex === null ? null : tracks.sequences[tracks.sequence[oneIndex]];

  return (
    <div className="ui-scale p-3 md:p-4 space-y-4" data-testid="stats-view">
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3 bg-white border border-gray-200 rounded-lg p-3">
        <div className="max-w-md">
          <h2 className="text-sm font-semibold text-gray-900">{a.position}</h2>
          <p className="text-xs text-gray-500 mb-1.5">{a.positionHint}</p>
          <CycloneInput value={cyclone} onChange={onCyclone} known={(id) => !!find(id)} label={m.analysis.compare.number} testId="position-input" />
          {one && !list.includes(one) && <p className="text-xs text-amber-800 mt-1">{a.positionOutside}</p>}
        </div>
        <div className="md:ml-auto">
          <DownloadButton label={a.download} onDownload={onDownload} disabled={n === 0} testId="download-list" />
        </div>
      </div>

      {n > 0 && (
        <div className="grid gap-4 grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3">
          <Card title={a.years} note={a.yearsNote} className="xl:col-span-2 2xl:col-span-2">
            <Bars bars={perYear} every={years.length > 24 ? 5 : years.length > 12 ? 2 : 1} format={(v) => f.int(v)} unit={a.units.cyclones}
              mark={one ? years.indexOf(one.year) : null} testId="chart-years" />
          </Card>
          <Card title={a.monthly} note={a.monthlyNote}>
            <Bars bars={perMonth} format={(v) => f.num(v, 1)} unit={a.units.perYear} mark={one ? one.month - 1 : null} testId="chart-months" />
          </Card>
          {measures.map(({ what, sorted, bars }) => {
            const v = one ? measure(tracks, one, what) : NaN;
            const show = (x: number) => (DECIMALS[what] ? f.num(x, DECIMALS[what]) : f.int(x));
            return (
              <Card key={what} title={`${a[what]} (${units[what]})`} note={notes[what]}>
                <p className="text-xs text-gray-600 mb-1">
                  {a.summary(show(quantile(sorted, 0.5)), show(quantile(sorted, 0.1)), show(quantile(sorted, 0.9)), units[what])}
                </p>
                <Bars bars={bars} every={BINS[what].every} edges format={(x) => f.int(x)} unit={a.units.cyclones}
                  mark={Number.isFinite(v) ? binOf(v, BINS[what]) : null} testId={`chart-${what}`} />
                {Number.isFinite(v) && (
                  <p className="text-xs mt-1 text-orange-800" data-testid={`position-${what}`}>
                    <strong>{a.positionOf(String(one!.id))}: {show(v)} {units[what]}</strong>, {a.positionAbove(f.int(Math.floor(100 * shareBelow(sorted, v))))}
                  </p>
                )}
              </Card>
            );
          })}
          <Card title={a.direction} note={a.directionNote}>
            <Bars bars={directions} format={(v) => f.num(v, 1)} unit={a.units.share}
              mark={oneIndex === null ? null : sectorOf(tracks.direction[oneIndex])} testId="chart-direction" />
          </Card>
          <Card title={a.phases} note={a.phasesNote} className="2xl:col-span-3">
            <p className="text-xs text-gray-600 mb-2" data-testid="classic-share">
              {a.classic(f.num((100 * (sequences.find(([c]) => c === CLASSIC_SEQUENCE)?.[1] ?? 0)) / n, 1))}
            </p>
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
                {[...top.map(([code, v]) => ({ code, v })), ...(rest.length ? [{ code: null, v: rest.reduce((s, r) => s + r[1], 0) }] : [])].map(({ code, v }) => (
                  <tr key={code ?? "rest"} className={code !== null && code === oneCode ? "bg-orange-50" : ""}>
                    <td className="py-1 pr-3 whitespace-nowrap w-px">{code ? <Sequence code={code} /> : <span className="text-gray-500">{a.otherSequences(f.int(rest.length))}</span>}</td>
                    <td className="py-1 w-full">
                      <div className="h-3 rounded-r-[3px]" style={{ width: `${(100 * v) / Math.max(mostCommon, rest.reduce((s, r) => s + r[1], 0))}%`, background: code ? "#2f6f9f" : "#9ca3af", minWidth: 1 }} />
                    </td>
                    <td className="py-1 pl-2 text-right tabular-nums whitespace-nowrap">{f.int(v)} · {f.num((100 * v) / n, 1)}%</td>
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

function Card({ title, note, className = "", children }: { title: string; note?: string; className?: string; children: React.ReactNode }) {
  return (
    <section className={`bg-white border border-gray-200 rounded-lg p-3 min-w-0 ${className}`}>
      <h3 className="text-sm font-semibold text-gray-900 mb-0.5">{title}</h3>
      {children}
      {note && <p className="text-[12px] text-gray-500 leading-snug mt-1.5">{note}</p>}
    </section>
  );
}
