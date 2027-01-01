"use client";

/** What the cyclones of the filters did near one place: how many, in which months, how strong. */

import { useMemo } from "react";
import Link from "next/link";
import { useI18n } from "@/i18n";
import { DensityKind, Tracks, histogram, isoHour, passagesAt, quantile } from "@/lib/analysis";
import type { Exposure } from "@/lib/modes";
import { downloadList } from "@/lib/download";
import type { DisplayVariableInfo, TrackSummary } from "@/types/cyclone";
import type { MapPlace } from "./DensityMap";
import Bars from "./Bars";
import { BINS, binBars } from "./bins";
import DownloadButton from "./DownloadButton";

/** Below this number of cyclones the panel warns about the sample. */
export const SMALL_SAMPLE = 30;

export default function PlacePanel({
  tracks, chosen, summaries, place, name, km, kind, phase, years, exposure, byModes, info, link, mapHref, onClose,
}: {
  tracks: Tracks;
  chosen: Int32Array;
  /** Summary of each cyclone of `chosen`, by id. */
  summaries: Map<number, TrackSummary>;
  place: MapPlace;
  name: string;
  km: number;
  kind: DensityKind;
  phase: number | null;
  years: number[];
  /** What each cyclone stands for, per year. */
  exposure: Exposure;
  /** A climate mode is chosen: the months are then those of the genesis, as the phase is. */
  byModes: boolean;
  info: DisplayVariableInfo;
  link: () => string;
  mapHref: (cyclone: number) => string;
  onClose: () => void;
}) {
  const { t, m, f } = useI18n();
  const a = m.analysis.place;
  const list = useMemo(() => passagesAt(tracks, chosen, place, km, kind, phase), [tracks, chosen, place, km, kind, phase]);
  const field = info.field === "max_vor42" ? "vor" : "wind";
  const unit = field === "vor" ? m.analysis.stats.units.vor : m.analysis.stats.units.ms;

  const months = useMemo(() => {
    const n = new Array(12).fill(0);
    for (const p of list) n[Number(isoHour(byModes ? tracks.start[p.k] : p.time).slice(5, 7)) - 1]++;
    return n.map((v, i) => ({
      label: f.month(i + 1)[0].toUpperCase(), name: f.month(i + 1), value: v / Math.max(1, byModes ? exposure.perMonth[i] : years.length),
    }));
  }, [list, years, f, tracks, exposure, byModes]);
  const rate = useMemo(() => list.reduce((n, p) => n + exposure.weight[new Date(tracks.start[p.k] * 3.6e6).getUTCMonth()], 0), [list, tracks, exposure]);
  const values = useMemo(() => Float64Array.from(list, (p) => p[field]).sort(), [list, field]);
  const strongest = useMemo(() => [...list].sort((x, y) => y[field] - x[field]).slice(0, 5), [list, field]);
  const hours = useMemo(() => Float64Array.from(list, (p) => p.hours).sort(), [list]);
  const bin = BINS[field];

  return (
    <section className="p-3 space-y-3 text-xs text-gray-700" data-testid="place-panel">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-gray-900">{name}</h2>
          <p className="text-gray-500">{f.lat(place.lat, 1)}, {f.lon(place.lon, 1)}</p>
        </div>
        <button onClick={onClose} aria-label={a.close} title={a.close} className="text-gray-400 hover:text-gray-700 px-1">✕</button>
      </div>

      {list.length === 0 ? (
        <p>{a.zero}</p>
      ) : (
        <>
          <div>
            <p className="text-gray-900">
              <strong className="text-xl font-semibold tabular-nums" data-testid="place-rate">{a.perYear(f.num(rate, 1))}</strong>
            </p>
            <p>
              {a.count(list.length, f.int(list.length))} {a.rate[kind]} {f.int(km)} km · {byModes ? a.everyMonth(f.int(exposure.months)) : a.everyYear(Math.min(...years), Math.max(...years), f.int(years.length))}
            </p>
          </div>
          {list.length < SMALL_SAMPLE && (
            <p className="bg-amber-50 border border-amber-200 text-amber-900 rounded px-2 py-1">{a.few(list.length, f.int(list.length))}</p>
          )}
          <div>
            <h3 className="font-semibold text-gray-800">{byModes ? a.monthsGenesis : kind === "track" ? a.months : a.monthsEvent}</h3>
            <Bars bars={months} format={(v) => f.num(v, 1)} unit={m.analysis.stats.units.perYear} height={84} testId="place-months" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-800">{a.intensity(t.vars[info.field].label)}</h3>
            <Bars bars={binBars(histogram(values, bin.start, bin.width, bin.bins), bin.decimals, f, m.analysis.stats.orMore)} every={bin.every} edges
              format={(v) => f.int(v)} unit={m.analysis.stats.units.cyclones} height={84} />
            <p className="mt-1">
              {a.median} <strong>{f.num(quantile(values, 0.5), 1)}</strong> {unit}. {a.p90} <strong>{f.num(quantile(values, 0.9), 1)}</strong> {unit}.
            </p>
            {field === "wind" && <p className="text-gray-500 mt-0.5">{a.windNote}</p>}
          </div>
          {kind === "track" && <p>{a.stay(f.int(Math.round(quantile(hours, 0.5))))}</p>}
          <div>
            <h3 className="font-semibold text-gray-800">{a.strongest}</h3>
            <ul>
              {strongest.map((p) => (
                <li key={p.k} className="flex justify-between gap-2 border-b border-gray-100 py-1">
                  <Link href={mapHref(tracks.id[p.k])} className="text-blue-700 hover:underline">{tracks.id[p.k]}</Link>
                  <span className="text-gray-500">{f.datetime(isoHour(p.time)).replace(/ \d\d:00 UTC$/, "")}</span>
                  <span className="tabular-nums">{f.num(p[field], 1)} {unit}</span>
                </li>
              ))}
            </ul>
          </div>
          <p className="text-gray-500">{a.exposure}</p>
          <DownloadButton
            label={a.download}
            onDownload={() => {
              const by = new Map(list.map((p) => [tracks.id[p.k], p]));
              return downloadList(
                tracks, list.map((p) => summaries.get(tracks.id[p.k])!), link(), "cyclones_near_place.csv",
                `Cyclones of the filters whose ${{ track: "centre passed", genesis: "genesis was", peak: "highest vorticity was", lysis: "lysis was" }[kind]} within ${km} km of latitude ${place.lat}, longitude ${place.lon}${phase === null || kind !== "track" ? "" : ` during the phase ${tracks.phases[phase]}`}`,
                {
                  columns: ["near_first_utc", "near_hours", "near_closest_km", "near_max_vorticity_1e-5_s-1", "near_max_wind10_m_s-1"],
                  note: "near_*: while the centre was within the distance, from positions every 3 h with a straight line between them. near_max_wind10 is around the cyclone, not at the place.",
                  of: (s) => {
                    const p = by.get(s.id)!;
                    return [isoHour(p.time), p.hours, Math.round(p.nearestKm), p.vor.toFixed(1), p.wind.toFixed(1)];
                  },
                }
              );
            }}
          />
        </>
      )}
    </section>
  );
}
