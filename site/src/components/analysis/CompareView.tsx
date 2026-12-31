"use client";

/** Two cyclones side by side: numbers, tracks and the evolution of each since its genesis. */

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { MapContainer, Polyline, CircleMarker, TileLayer, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";

import { named, useI18n } from "@/i18n";
import { LETTER_PHASE, PhaseLetter, SECTORS, Tracks, sectorOf, shareBelow } from "@/lib/analysis";
import { getTrackDetail, loadYearDetails } from "@/lib/dataLoader";
import { downloadCyclone } from "@/lib/download";
import { unwrapLons } from "@/lib/utils";
import type { Timestep, TrackSummary } from "@/types/cyclone";
import { GROUP_COLORS } from "./Bars";
import CycloneInput from "./CycloneInput";
import DownloadButton from "./DownloadButton";
import { Resize } from "./DensityMap";
import Sequence from "@/components/Sequence";
import { measure } from "./StatsView";

const COLORS = GROUP_COLORS;
const MEASURES = ["duration", "distance", "speed", "vor", "wind"] as const;

function useSteps(track: TrackSummary | undefined): Timestep[] | "failed" | null {
  const [got, setGot] = useState<{ id: number; steps: Timestep[] | "failed" } | null>(null);
  useEffect(() => {
    if (!track) return;
    let alive = true;
    loadYearDetails(track.year)
      .then((y) => alive && setGot({ id: track.id, steps: getTrackDetail(y, track.id)?.timesteps ?? "failed" }))
      .catch(() => alive && setGot({ id: track.id, steps: "failed" }));
    return () => {
      alive = false;
    };
  }, [track]);
  return track && got?.id === track.id ? got.steps : null;
}

export default function CompareView({
  tracks, all, find, cyclones, onChange, mapHref,
}: {
  tracks: Tracks;
  /** Every cyclone: the positions in the distribution are among all of them. */
  all: TrackSummary[];
  find: (id: number) => TrackSummary | undefined;
  cyclones: [number | null, number | null];
  onChange: (c: [number | null, number | null]) => void;
  mapHref: (cyclone: number) => string;
}) {
  const { t, m, f } = useI18n();
  const a = m.analysis;
  const pair = cyclones.map((id) => (id ? find(id) : undefined));
  const steps = [useSteps(pair[0]), useSteps(pair[1])];
  const sorted = useMemo(
    () => MEASURES.map((w) => Float64Array.from(all, (s) => measure(tracks, s, w)).filter(Number.isFinite).sort()),
    [all, tracks]
  );
  const units = [a.stats.units.days, a.stats.units.km, a.stats.units.kmh, a.stats.units.vor, a.stats.units.ms];
  const some = pair.some(Boolean);

  const cell = (s: TrackSummary | undefined, of: (s: TrackSummary) => React.ReactNode) => (s ? of(s) : "—");
  const rows: [string, (s: TrackSummary) => React.ReactNode][] = [
    [a.compare.rows.genesis, (s) => <>{f.datetime(s.start)}<br />{f.lat(s.genesis_lat, 1)}, {f.lon(s.genesis_lon, 1)}</>],
    [a.compare.rows.region, (s) => (s.genesis_region ? named(t.data.regions, s.genesis_region) : "—")],
    [a.compare.rows.lysis, (s) => <>{f.datetime(s.end)}<br />{f.lat(s.lysis_lat, 1)}, {f.lon(s.lysis_lon, 1)}</>],
    ...MEASURES.map((w, i): [string, (s: TrackSummary) => React.ReactNode] => [
      a.compare.rows[w],
      (s) => {
        const v = measure(tracks, s, w);
        if (!Number.isFinite(v)) return "—";
        return (
          <>
            <strong>{w === "distance" || w === "speed" ? f.int(v) : f.num(v, 1)} {units[i]}</strong>
            <span className="block text-gray-500">{a.compare.higherThan(f.int(Math.floor(100 * shareBelow(sorted[i], v))))}</span>
          </>
        );
      },
    ]),
    [a.compare.rows.direction, (s) => t.compass[SECTORS[sectorOf(tracks.direction[tracks.index.get(s.id)!])]]],
    [a.compare.rows.phases, (s) => {
      const code = tracks.sequences[tracks.sequence[tracks.index.get(s.id)!]];
      return <><Sequence code={code} /><span className="block text-gray-500">{[...code].map((l) => t.phases[LETTER_PHASE[l as PhaseLetter]]).join(", ")}</span></>;
    }],
  ];

  return (
    <div className="ui-scale p-3 md:p-4 space-y-4 text-xs text-gray-700" data-testid="compare-view">
      <div className="bg-white border border-gray-200 rounded-lg p-3">
        <p className="text-gray-500 mb-2">{a.compare.hint}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {([0, 1] as const).map((i) => (
            <div key={i} className="border-l-4 pl-3 space-y-1.5" style={{ borderColor: COLORS[i] }}>
              <h2 className="text-sm font-semibold text-gray-900">{i === 0 ? a.compare.first : a.compare.second}</h2>
              <CycloneInput
                value={cyclones[i]}
                known={(id) => !!find(id)}
                onChange={(id) => onChange(i === 0 ? [id, cyclones[1]] : [cyclones[0], id])}
                label={a.compare.number}
                testId={`compare-${i + 1}`}
              />
              {pair[i] && (
                <div className="flex flex-wrap items-center gap-3">
                  <Link href={mapHref(pair[i]!.id)} className="text-blue-700 hover:underline">{a.compare.open}</Link>
                  <DownloadButton
                    label={a.actions.csv}
                    title={a.actions.csvTip}
                    disabled={!Array.isArray(steps[i])}
                    onDownload={() => downloadCyclone(pair[i]!, steps[i] as Timestep[])}
                  />
                </div>
              )}
              {pair[i] && steps[i] === null && <p className="text-gray-500">{a.compare.loading}</p>}
              {steps[i] === "failed" && <p role="alert" className="text-red-700">{a.compare.failed}</p>}
            </div>
          ))}
        </div>
      </div>

      {some && (
        <div className="grid gap-4 grid-cols-1 xl:grid-cols-2">
          <div className="bg-white border border-gray-200 rounded-lg p-3 overflow-x-auto">
            <table className="w-full" data-testid="compare-table">
              <thead>
                <tr className="text-left text-gray-900">
                  <th />
                  {pair.map((s, i) => (
                    <th key={i} className="py-1 px-2 text-sm font-semibold border-b-2" style={{ borderColor: COLORS[i] }}>{s?.id ?? "—"}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(([label, of]) => (
                  <tr key={label} className="border-b border-gray-100 align-top">
                    <th className="py-1.5 pr-2 text-left font-medium text-gray-500">{label}</th>
                    {pair.map((s, i) => <td key={i} className="py-1.5 px-2">{cell(s, of)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="space-y-4 min-w-0">
            <div className="h-72 border border-gray-200 rounded-lg overflow-hidden isolate"><Paths steps={steps} /></div>
            {(["vor", "wind"] as const).map((w) => (
              <Evolution key={w} title={`${a.compare[w]} (${w === "vor" ? units[3] : units[4]})`} what={w} steps={steps} ids={cyclones} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

type Steps = (Timestep[] | "failed" | null)[];

function Paths({ steps }: { steps: Steps }) {
  const paths = useMemo(
    () =>
      steps.map((s) => {
        if (!Array.isArray(s)) return [];
        const lons = unwrapLons(s.map((p) => p.lon));
        return s.map((p, i): [number, number] => [p.lat, lons[i]]);
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the two lists, not the array around them
    [steps[0], steps[1]]
  );
  return (
    <MapContainer center={[-42, -35]} zoom={2} style={{ width: "100%", height: "100%" }}>
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        maxZoom={19}
        referrerPolicy="strict-origin-when-cross-origin"
      />
      {paths.map((p, i) => p.length > 0 && (
        <span key={i}>
          <Polyline positions={p} pathOptions={{ color: "#fff", weight: 6, opacity: 0.7 }} />
          <Polyline positions={p} pathOptions={{ color: COLORS[i], weight: 3 }} />
          <CircleMarker center={p[0]} radius={6} pathOptions={{ color: "#fff", weight: 2, fillColor: COLORS[i], fillOpacity: 1 }} />
        </span>
      ))}
      <Fit paths={paths} />
      <Resize />
    </MapContainer>
  );
}

function Fit({ paths }: { paths: [number, number][][] }) {
  const map = useMap();
  useEffect(() => {
    const all = paths.flat();
    // Without animation: the second cyclone can arrive while the map still moves to the first, and Leaflet
    // leaves out a zoom asked for during another one.
    if (all.length) map.fitBounds(all, { padding: [24, 24], maxZoom: 6, animate: false });
  }, [map, paths]);
  return null;
}

function Evolution({ title, what, steps, ids }: { title: string; what: "vor" | "wind"; steps: Steps; ids: [number | null, number | null] }) {
  const { m, f } = useI18n();
  const value = (s: Steps[number], h: number) =>
    Array.isArray(s) && s[h] ? (what === "vor" ? s[h].vor42 : (s[h].wind10?.[0] ?? null)) : null;
  const length = Math.max(0, ...steps.map((s) => (Array.isArray(s) ? s.length : 0)));
  const data = Array.from({ length }, (_, h) => ({ h, a: value(steps[0], h), b: value(steps[1], h) }));
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-3">
      <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
      <div className="flex gap-4 my-1">
        {ids.map((id, i) => id && (
          <span key={i} className="inline-flex items-center gap-1.5">
            <span className="w-4 h-0.5" style={{ background: COLORS[i] }} />{id}
          </span>
        ))}
      </div>
      <div className="h-44">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 5, right: 12, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis dataKey="h" type="number" domain={[0, "dataMax"]} tick={{ fontSize: 11 }} tickFormatter={(h: number) => `${h} h`} />
            <YAxis tick={{ fontSize: 11 }} width={34} domain={what === "vor" ? [0, "auto"] : ["auto", "auto"]} tickFormatter={(v: number) => f.num(v, 0)} />
            <Tooltip
              contentStyle={{ fontSize: 12, padding: 6 }}
              labelFormatter={(h) => `${h} ${m.analysis.compare.hours}`}
              formatter={(v, name) => [typeof v === "number" ? f.num(v, 1) : "—", String(name)]}
            />
            {(["a", "b"] as const).map((k, i) => ids[i] && (
              <Line key={k} dataKey={k} name={String(ids[i])} stroke={COLORS[i]} strokeWidth={2} dot={false} isAnimationActive={false} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <p className="text-gray-400">{m.analysis.compare.hours}</p>
    </div>
  );
}
