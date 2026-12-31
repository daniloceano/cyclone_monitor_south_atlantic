"use client";

/**
 * Maps and statistics (front CM-13): where the cyclones act, how many and what they are like, and
 * two of them side by side, with the filters of the map page. Everything is computed here from the
 * summary and one file of positions (lib/analysis.ts); the address holds the whole view
 * (lib/analysisLink.ts).
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";

import FilterPanel from "@/components/FilterPanel";
import Header from "@/components/Header";
import PlacePanel, { SMALL_SAMPLE } from "@/components/analysis/PlacePanel";
import StatsView from "@/components/analysis/StatsView";
import type { MapPlace } from "@/components/analysis/DensityMap";
import { useI18n } from "@/i18n";
import {
  DENSITY_KINDS, DISTANCES, LETTER_PHASE, PhaseLetter, Tracks, densityInSlices, loadTracks,
} from "@/lib/analysis";
import { ANALYSIS_TABS, AnalysisView, DEFAULT_ANALYSIS, analysisQuery, mapQuery, parseAnalysisLink } from "@/lib/analysisLink";
import { loadBasinIntersections, loadBasins, loadSummary } from "@/lib/dataLoader";
import { downloadList } from "@/lib/download";
import { filterTracks, filterTracksByBasin } from "@/lib/filters";
import { PLACES } from "@/lib/search";
import { BasinCollection, BasinIntersections, EMPTY_INTENSITY, SummaryData, TrackSummary } from "@/types/cyclone";

const DensityMap = dynamic(() => import("@/components/analysis/DensityMap"), { ssr: false });
const CompareView = dynamic(() => import("@/components/analysis/CompareView"), { ssr: false });

const SEASONS = { DJF: [12, 1, 2], MAM: [3, 4, 5], JJA: [6, 7, 8], SON: [9, 10, 11] } as const;
const same = (a: readonly number[], b: readonly number[]) => a.length === b.length && b.every((x) => a.includes(x));

/** Centroid of the largest ring of a basin. */
function basinCentre(geometry: { type: string; coordinates: unknown }): MapPlace | null {
  const rings = (geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates) as number[][][][];
  let best = { area: 0, x: 0, y: 0 };
  for (const [ring] of rings) {
    let area = 0, x = 0, y = 0;
    for (let i = 0; i + 1 < ring.length; i++) {
      const c = ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
      area += c;
      x += (ring[i][0] + ring[i + 1][0]) * c;
      y += (ring[i][1] + ring[i + 1][1]) * c;
    }
    if (Math.abs(area) > Math.abs(best.area)) best = { area, x: x / (3 * area), y: y / (3 * area) };
  }
  return best.area ? { lat: best.y, lon: best.x } : null;
}

export default function AnalysisPage() {
  const { t, m, f, lang } = useI18n();
  const a = m.analysis;
  const [view, setView] = useState<AnalysisView>(DEFAULT_ANALYSIS);
  const [linkRead, setLinkRead] = useState(false);
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [tracks, setTracks] = useState<Tracks | null>(null);
  const [failed, setFailed] = useState(false);
  const [basins, setBasins] = useState<BasinCollection | null>(null);
  const [intersections, setIntersections] = useState<BasinIntersections | null>(null);
  const [large, setLarge] = useState(false);
  const [lock, setLock] = useState(false);
  const set = useCallback((patch: Partial<AnalysisView>) => setView((v) => ({ ...v, ...patch })), []);

  useEffect(() => {
    setView(parseAnalysisLink(window.location.search));
    setLinkRead(true);
  }, []);
  const load = useCallback(() => {
    setFailed(false);
    Promise.all([loadSummary(), loadTracks()])
      .then(([s, p]) => {
        setSummary(s);
        setTracks(p);
      })
      .catch(() => setFailed(true));
    loadBasins().then(setBasins);
    loadBasinIntersections().then(setIntersections);
  }, []);
  useEffect(load, [load]);
  useEffect(() => {
    document.documentElement.toggleAttribute("data-large", large);
    return () => document.documentElement.removeAttribute("data-large");
  }, [large]);

  // The positions carry catalogue numbers, which mean other cyclones in the previous monitor's data.
  const oldData = summary !== null && !summary.origin_filters;
  // CPS and explosive cyclones enter with their statistics (second step of the front).
  const shown = useMemo<SummaryData | null>(
    () => summary && { ...summary, cps_groups: undefined, cps_classes: undefined }, [summary]
  );
  const variable = summary?.display_variables[view.variable] ? view.variable : "vor42";
  const info = summary?.display_variables[variable] ?? null;
  const byId = useMemo(() => new Map(summary?.tracks.map((s) => [s.id, s]) ?? []), [summary]);
  const find = useCallback((id: number): TrackSummary | undefined => (tracks?.index.has(id) ? byId.get(id) : undefined), [byId, tracks]);

  const { filters, basin } = view;
  const list = useMemo(() => {
    if (!summary || !info || !tracks || oldData || !linkRead) return null;
    return filterTracksByBasin(filterTracks(summary.tracks, filters, info, summary.origin_filters), basin, intersections)
      .filter((s) => tracks.index.has(s.id));
  }, [summary, info, tracks, oldData, linkRead, filters, basin, intersections]);
  const chosen = useMemo(() => (list && tracks ? Int32Array.from(list, (s) => tracks.index.get(s.id)!) : null), [list, tracks]);
  const years = useMemo(() => {
    const all = summary?.years ?? [];
    return filters.years.length ? all.filter((y) => filters.years.includes(y)) : all;
  }, [summary, filters.years]);

  // ── Density map ────────────────────────────────────────────────────────────
  const phase = view.kind === "track" && view.phase && tracks ? tracks.phases.indexOf(LETTER_PHASE[view.phase]) : null;
  const [map, setMap] = useState<{ key: unknown; counts: Float32Array } | null>(null);
  const key = useMemo(() => ({ chosen, kind: view.kind, km: view.km, phase }), [chosen, view.kind, view.km, phase]);
  useEffect(() => {
    if (view.tab !== "maps" || !tracks || !key.chosen) return;
    let stop = false;
    densityInSlices(tracks, key.chosen, key.kind, key.km, key.phase, () => stop).then((counts) => {
      if (counts) setMap({ key, counts });
    });
    return () => {
      stop = true;
    };
  }, [view.tab, tracks, key]);

  // ── Place ──────────────────────────────────────────────────────────────────
  const basinPlaces = useMemo(
    () =>
      (basins?.features ?? [])
        .map((b) => ({ key: `b:${b.id}`, name: b.properties.display_name, at: basinCentre(b.geometry as never) }))
        .filter((b): b is { key: string; name: string; at: MapPlace } => b.at !== null)
        .sort((x, y) => x.name.localeCompare(y.name, "pt")),
    [basins]
  );
  const place = useMemo<{ at: MapPlace; name: string } | null>(() => {
    if (!view.place) return null;
    if (view.place in PLACES) return { at: { lat: PLACES[view.place][0], lon: PLACES[view.place][1] }, name: t.search.places[view.place] };
    if (view.place.startsWith("b:")) return basinPlaces.find((b) => b.key === view.place) ?? null;
    const [lat, lon] = view.place.split(",").map(Number);
    return Math.abs(lat) <= 90 && Math.abs(lon) <= 180 ? { at: { lat, lon }, name: a.place.clicked } : null;
  }, [view.place, basinPlaces, t, a]);

  // ── Address ────────────────────────────────────────────────────────────────
  const link = useCallback(() => `${window.location.origin}${window.location.pathname}?${analysisQuery(view, lang)}`, [view, lang]);
  useEffect(() => {
    if (!linkRead) return;
    const timer = setTimeout(() => window.history.replaceState(null, "", `?${analysisQuery(view, lang)}`), 300);
    return () => clearTimeout(timer);
  }, [linkRead, view, lang]);
  const defaultRegions = useMemo(() => (summary?.origin_filters ? [summary.origin_filters.south_america] : []), [summary]);
  const mapHref = useCallback((id: number | null) => `/?${mapQuery(view, defaultRegions, lang, id)}`, [view, defaultRegions, lang]);

  const ready = list !== null && tracks !== null && chosen !== null && info !== null;
  const mapBusy = !map || map.key !== key;
  const select = "border border-gray-300 rounded bg-white px-1.5 py-1 text-xs w-full md:w-auto md:max-w-[14rem]";

  return (
    <div className="flex flex-col min-h-dvh md:h-dvh md:overflow-hidden bg-gray-50">
      <Header
        displayVariable={variable}
        availableVariables={(["vor42", "wind10"] as const).filter((v) => summary?.display_variables[v]?.n)}
        displayVariables={summary?.display_variables ?? {}}
        onDisplayVariableChange={(v) => set({ variable: v, filters: { ...filters, intensity: EMPTY_INTENSITY } })}
        getLink={link}
        large={large}
        onLargeChange={setLarge}
        page="analysis"
        otherHref={mapHref(null)}
      />
      <h1 className="sr-only">{a.title}</h1>

      <div className="flex flex-col md:flex-row flex-1 md:overflow-hidden">
        {view.tab !== "compare" && (
          <aside className="ui-scale order-last md:order-none w-full md:w-72 md:flex-shrink-0 bg-white border-r border-gray-200 md:overflow-y-auto">
            <div className="px-3 pt-3 pb-2 border-b border-gray-200">
              <p className="text-xs font-semibold text-gray-600">{a.seasons}</p>
              <div className="flex flex-wrap gap-1 mt-1">
                {([null, "DJF", "MAM", "JJA", "SON"] as const).map((s) => {
                  const months = s ? [...SEASONS[s]] : [];
                  const on = same(filters.months, months);
                  return (
                    <button key={s ?? "all"} aria-pressed={on} onClick={() => set({ filters: { ...filters, months } })}
                      title={s ? SEASONS[s].map((x) => f.month(x)).join(", ") : undefined}
                      className={`text-xs px-2 py-0.5 rounded ${on ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
                      data-testid={`season-${s ?? "all"}`}>
                      {s ? a.seasonNames[s] : a.allYear}
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-gray-400 mt-1">{a.seasonNote}</p>
            </div>
            {shown && !oldData && (
              <FilterPanel
                summaryData={shown} filters={filters} onFiltersChange={(x) => set({ filters: x })} filteredCount={list?.length ?? 0}
                displayVariable={variable} displayInfo={info} explosive={null}
                basinCollection={basins} basinIntersections={intersections} basinFilter={basin}
                onBasinFilterChange={(x) => set({ basin: x })} compact={false}
              />
            )}
          </aside>
        )}

        <main className="flex-1 flex flex-col min-w-0 md:overflow-hidden">
          <div className="ui-scale flex border-b border-gray-200 bg-white overflow-x-auto flex-shrink-0" role="tablist">
            {ANALYSIS_TABS.map((x) => (
              <button key={x} role="tab" aria-selected={view.tab === x} onClick={() => set({ tab: x })} data-testid={`tab-${x}`}
                className={`px-2 md:px-4 py-2.5 text-xs md:text-sm font-medium border-b-2 whitespace-nowrap ${
                  view.tab === x ? "border-blue-600 text-blue-700" : "border-transparent text-gray-500 hover:text-gray-800"}`}>
                {a.tabs[x]}
              </button>
            ))}
            {list && view.tab !== "compare" && (
              <span className="hidden md:block ml-auto self-center px-4 text-xs text-gray-500" data-testid="selected-count">
                {a.selected(f.int(list.length), f.int(tracks!.id.length))}
              </span>
            )}
          </div>

          {!ready && (
            <div className="flex-1 min-h-[50dvh] flex flex-col items-center justify-center gap-3 text-sm text-gray-600 px-6 text-center" role="status">
              {oldData ? a.oldData : failed ? (
                <>
                  {a.failed}
                  <button onClick={load} className="px-3 py-1 text-xs border border-gray-300 rounded bg-white">{a.retry}</button>
                </>
              ) : (
                <>
                  <span className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                  {a.loading}
                </>
              )}
            </div>
          )}

          {ready && view.tab !== "compare" && list.length < SMALL_SAMPLE && (
            <p className="ui-scale bg-amber-50 border-b border-amber-200 text-amber-900 text-xs px-4 py-1.5" role="status">
              {list.length ? a.fewCyclones(f.int(list.length)) : a.noCyclones}
            </p>
          )}

          {ready && view.tab === "maps" && (
            <div className="flex-1 flex flex-col lg:flex-row md:overflow-y-auto lg:overflow-hidden">
              <div className="flex flex-col flex-1 min-w-0">
                <div className="ui-scale bg-white border-b border-gray-200 px-3 py-2 grid grid-cols-2 md:flex md:flex-wrap items-end md:items-center gap-x-4 gap-y-2 text-xs text-gray-600">
                  <label className="flex flex-col md:flex-row md:items-center gap-x-1.5 min-w-0">{a.map.show}
                    <select className={select} value={view.kind} onChange={(e) => set({ kind: e.target.value as AnalysisView["kind"] })} data-testid="kind">
                      {DENSITY_KINDS.map((k) => <option key={k} value={k}>{a.map.kinds[k]}</option>)}
                    </select>
                  </label>
                  {view.kind === "track" && (
                    <label className="flex flex-col md:flex-row md:items-center gap-x-1.5 min-w-0">{a.map.phase}
                      <select className={select} value={view.phase ?? ""} onChange={(e) => set({ phase: (e.target.value || null) as PhaseLetter | null })} data-testid="phase">
                        <option value="">{a.map.allPhases}</option>
                        {(Object.keys(LETTER_PHASE) as PhaseLetter[]).map((l) => <option key={l} value={l}>{t.phases[LETTER_PHASE[l]]}</option>)}
                      </select>
                    </label>
                  )}
                  <label className="flex flex-col md:flex-row md:items-center gap-x-1.5 min-w-0">{a.map.distance}
                    <select className={select} value={view.km} onChange={(e) => set({ km: Number(e.target.value) })} data-testid="km">
                      {DISTANCES.map((km) => <option key={km} value={km}>{f.int(km)} km</option>)}
                    </select>
                  </label>
                  <label className="flex flex-col md:flex-row md:items-center gap-x-1.5 min-w-0">{a.place.choose}
                    <select className={select} value={/^-?\d/.test(view.place) ? "clicked" : view.place} onChange={(e) => e.target.value !== "clicked" && set({ place: e.target.value })} data-testid="place">
                      <option value="">{a.place.none}</option>
                      {/^-?\d/.test(view.place) && <option value="clicked">{a.place.clicked}</option>}
                      <optgroup label={a.place.cities}>
                        {Object.keys(PLACES).map((p) => <option key={p} value={p}>{t.search.places[p]}</option>)}
                      </optgroup>
                      <optgroup label={a.place.basins}>
                        {basinPlaces.map((b) => <option key={b.key} value={b.key}>{b.name}</option>)}
                      </optgroup>
                    </select>
                  </label>
                  <label className="inline-flex items-center gap-1.5" title={a.map.lockTip}>
                    <input type="checkbox" checked={lock} onChange={(e) => setLock(e.target.checked)} />
                    {a.map.lock}
                  </label>
                </div>
                <div className="h-[60dvh] lg:h-auto lg:flex-1 relative">
                  <DensityMap counts={map?.counts ?? null} years={Math.max(1, years.length)} kind={view.kind} km={view.km} busy={mapBusy} lock={lock}
                    place={place?.at ?? null} onPick={(p) => set({ place: `${p.lat},${p.lon}` })} />
                </div>
                <div className="ui-scale bg-white border-t border-gray-200 px-3 py-2 text-xs text-gray-600 space-y-1">
                  {!place && <p className="text-blue-800">{a.map.hint}</p>}
                  <p data-testid="bias">{a.map.bias}</p>
                  <HowToRead texts={a.explain.maps} />
                </div>
              </div>
              {place && (
                <div className="ui-scale lg:w-80 flex-shrink-0 bg-white border-t lg:border-t-0 lg:border-l border-gray-200 lg:overflow-y-auto">
                  <PlacePanel tracks={tracks} chosen={chosen} summaries={byId} place={place.at} name={place.name} km={view.km} kind={view.kind}
                    phase={phase} years={years} info={info} link={link} mapHref={mapHref} onClose={() => set({ place: "" })} />
                </div>
              )}
            </div>
          )}

          {ready && view.tab === "stats" && (
            <div className="flex-1 md:overflow-y-auto">
              <div className="ui-scale px-4 pt-3"><HowToRead texts={a.explain.stats} /></div>
              <StatsView tracks={tracks} list={list} years={years} cyclone={view.cyclones[0]} find={find}
                onCyclone={(id) => set({ cyclones: [id, view.cyclones[1]] })}
                onDownload={() => downloadList(tracks, list, link(), "cyclones_filtered.csv", "Cyclones that pass the filters of the link below")} />
            </div>
          )}

          {ready && view.tab === "compare" && (
            <div className="flex-1 md:overflow-y-auto">
              <CompareView tracks={tracks} all={summary!.tracks} find={find} cyclones={view.cyclones} onChange={(c) => set({ cyclones: c })} mapHref={mapHref} />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function HowToRead({ texts }: { texts: string[] }) {
  const { m } = useI18n();
  return (
    <details className="text-xs">
      <summary className="cursor-pointer text-blue-700 hover:underline">{m.analysis.explain.title}</summary>
      <div className="mt-1.5 space-y-1.5 rounded-md bg-blue-50 border border-blue-100 px-2.5 py-2 text-slate-700 leading-relaxed max-w-3xl">
        {texts.map((x) => <p key={x}>{x}</p>)}
      </div>
    </details>
  );
}
