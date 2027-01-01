"use client";

/**
 * Maps and statistics (front CM-13): where the cyclones act, how many and what they are like, and
 * two of them side by side, with the filters of the map page. A group is a choice of cyclones and of the
 * hours that count (filters, phase, place); a second group can be compared with the first. Everything is
 * computed here from the summary and two files of positions (lib/analysis.ts); the address holds the whole
 * view (lib/analysisLink.ts).
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";

import FilterPanel from "@/components/FilterPanel";
import Header from "@/components/Header";
import PlacePanel from "@/components/analysis/PlacePanel";
import GroupBar, { SEASONS, sameMonths, useDescribe } from "@/components/analysis/GroupBar";
import StatsView, { GroupStats } from "@/components/analysis/StatsView";
import type { MapPlace } from "@/components/analysis/DensityMap";
import { useI18n } from "@/i18n";
import {
  DENSITY_KINDS, DISTANCES, Fields, LETTER_PHASE, Near, PhaseLetter, Tracks, clearShare, densityInSlices, difference, loadFields, loadTracks, scoped,
} from "@/lib/analysis";
import { ANALYSIS_TABS, AnalysisView, DEFAULT_ANALYSIS, Group, analysisQuery, groupOf, mapQuery, parseAnalysisLink } from "@/lib/analysisLink";
import { loadBasinIntersections, loadBasins, loadSummary } from "@/lib/dataLoader";
import { GROUP_COLORS } from "@/components/analysis/Bars";
import { downloadList } from "@/lib/download";
import { useExplosive } from "@/lib/explosive";
import { filterTracks, filterTracksByBasin } from "@/lib/filters";
import { Exposure, ModeCode, Modes, exposureOf, inModes, loadModes } from "@/lib/modes";
import { PLACES } from "@/lib/search";
import { BasinCollection, BasinFilterState, BasinIntersections, EMPTY_INTENSITY, FilterState, SummaryData, TrackSummary } from "@/types/cyclone";

const DensityMap = dynamic(() => import("@/components/analysis/DensityMap"), { ssr: false });
const CompareView = dynamic(() => import("@/components/analysis/CompareView"), { ssr: false });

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

/** Both groups count the same thing, within the same distance. */
const alike = (v: AnalysisView, { kind, km }: Group): AnalysisView => ({ ...v, kind, km, other: v.other && { ...v.other, kind, km } });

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
  /** Group that the panel and the bar change: 0 = A, 1 = B. */
  const [chosenGroup, setChosenGroup] = useState(0);
  /** Undefined while loading, null when the file is absent. */
  const [modes, setModes] = useState<Modes | null | undefined>(undefined);
  const [fields, setFields] = useState<Fields | null>(null);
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
    loadModes().then(setModes);
    loadBasins().then(setBasins);
    loadBasinIntersections().then(setIntersections);
  }, []);
  useEffect(load, [load]);
  // Waves and sea temperature: only the statistics need them.
  useEffect(() => {
    if (view.tab === "stats" && tracks && !fields) loadFields().then(setFields);
  }, [view.tab, tracks, fields]);
  useEffect(() => {
    document.documentElement.toggleAttribute("data-large", large);
    return () => document.documentElement.removeAttribute("data-large");
  }, [large]);

  // The positions carry catalogue numbers, which mean other cyclones in the previous monitor's data.
  const oldData = summary !== null && !summary.origin_filters;
  const variable = summary?.display_variables[view.variable] ? view.variable : "vor42";
  const info = summary?.display_variables[variable] ?? null;
  const byId = useMemo(() => new Map(summary?.tracks.map((s) => [s.id, s]) ?? []), [summary]);
  const find = useCallback((id: number): TrackSummary | undefined => (tracks?.index.has(id) ? byId.get(id) : undefined), [byId, tracks]);

  const explosive = useExplosive(summary !== null && !oldData);

  const active = view.other ? chosenGroup : 0;
  const group: Group = active && view.other ? view.other : view;
  const setGroup = useCallback(
    (patch: Partial<Group>) =>
      setView((v) => {
        const next = active && v.other ? { ...v, other: { ...v.other, ...patch } } : { ...v, ...patch };
        // A difference only makes sense between maps of the same thing.
        return v.difference && next.other ? alike(next, active ? next.other : next) : next;
      }),
    [active]
  );
  const { filters, basin } = group;

  const listOf = useCallback(
    (x: FilterState, b: BasinFilterState): TrackSummary[] | null => {
      if (!summary || !info || !tracks || oldData || !linkRead || (x.modes.length && modes === undefined)) return null;
      const orders = x.sequences.length ? new Set(x.sequences.map((c) => tracks.sequences.indexOf(c))) : null;
      const inPhase = modes && x.modes.length ? inModes(modes, x.modes) : null;
      return filterTracksByBasin(filterTracks(summary.tracks, x, info, summary.origin_filters, explosive?.ids ?? null), b, intersections)
        .filter((s) => tracks.index.has(s.id) && (!inPhase || inPhase(s.year, s.month)) && (!orders || orders.has(tracks.sequence[tracks.index.get(s.id)!])));
    },
    [summary, info, tracks, oldData, linkRead, explosive, intersections, modes]
  );
  const listA = useMemo(() => listOf(view.filters, view.basin), [listOf, view.filters, view.basin]);
  const otherFilters = view.other?.filters;
  const otherBasin = view.other?.basin;
  const listB = useMemo(() => (otherFilters && otherBasin ? listOf(otherFilters, otherBasin) : null), [listOf, otherFilters, otherBasin]);
  const list = active ? listB : listA;
  const chosen = useMemo(() => (list && tracks ? Int32Array.from(list, (s) => tracks.index.get(s.id)!) : null), [list, tracks]);
  const allYears = summary?.years;
  const yearsOf = useCallback(
    (x: number[]) => (x.length ? (allYears ?? []).filter((y) => x.includes(y)) : (allYears ?? [])), [allYears]
  );
  const years = useMemo(() => yearsOf(filters.years), [yearsOf, filters.years]);
  const exposureFor = useCallback(
    (x: FilterState): Exposure => exposureOf(modes ?? null, x.modes, yearsOf(x.years), x.months), [modes, yearsOf]
  );
  const exposures = useMemo(() => [exposureFor(view.filters), ...(otherFilters ? [exposureFor(otherFilters)] : [])], [exposureFor, view.filters, otherFilters]);
  const exposure = exposures[active] ?? exposures[0];
  const byModes = [view.filters, ...(otherFilters ? [otherFilters] : [])].some((x) => x.modes.length > 0);
  const modesControl = useMemo(
    () =>
      modes && allYears
        ? {
            months: (codes: string[]) => exposureOf(modes, codes, allYears, []).months,
            onCompare: (x: ModeCode[], y: ModeCode[]) => {
              setView((v) => {
                const base = groupOf(v);
                return {
                  ...v, filters: { ...base.filters, modes: x }, other: { ...base, filters: { ...base.filters, modes: y } },
                  difference: true,
                };
              });
              setChosenGroup(0);
            },
          }
        : undefined,
    [modes, allYears]
  );
  const orders = useMemo(() => {
    if (!tracks) return undefined;
    const count = new Array<number>(tracks.sequences.length).fill(0);
    for (const s of tracks.sequence) count[s]++;
    return tracks.sequences.map((code, i) => ({ code, count: count[i] }));
  }, [tracks]);

  // ── Density map ────────────────────────────────────────────────────────────
  const phaseOf = useCallback((g: Group) => (g.phase && tracks && g.kind === "track" ? tracks.phases.indexOf(LETTER_PHASE[g.phase]) : null), [tracks]);
  const phase = phaseOf(group);
  const subtract = view.difference && view.other !== null;
  const [map, setMap] = useState<{ key: unknown; rate: Float32Array; clear: Uint8Array | null } | null>(null);
  const phaseA = phaseOf(view);
  const phaseB = view.other ? phaseOf(view.other) : null;
  const key = useMemo(() => {
    const part = (list: TrackSummary[] | null, x: Exposure, at: number | null) => ({ list, weight: x.weight, phase: at });
    const a = part(listA, exposures[0], phaseA);
    const b = exposures[1] ? part(listB, exposures[1], phaseB) : a;
    return { parts: subtract ? [a, b] : [active ? b : a], kind: group.kind, km: group.km };
  }, [listA, listB, exposures, phaseA, phaseB, subtract, active, group.kind, group.km]);
  useEffect(() => {
    if (view.tab !== "maps" || !tracks || key.parts.some((x) => !x.list)) return;
    let stop = false;
    (async () => {
      const done = [];
      for (const x of key.parts) {
        const d = await densityInSlices(
          tracks, x.list!.map((s) => tracks.index.get(s.id)!), key.kind, key.km, x.phase,
          (k) => x.weight[new Date(tracks.start[k] * 3.6e6).getUTCMonth()], () => stop
        );
        if (!d) return;
        done.push(d);
      }
      setMap({ key, ...(done.length > 1 ? difference(done[0], done[1]) : { rate: done[0].rate, clear: null }) });
    })();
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
  const placeOf = useCallback(
    (key: string): { at: MapPlace; name: string } | null => {
      if (!key) return null;
      if (key in PLACES) return { at: { lat: PLACES[key][0], lon: PLACES[key][1] }, name: t.search.places[key] };
      if (key.startsWith("b:")) return basinPlaces.find((b) => b.key === key) ?? null;
      const [lat, lon] = key.split(",").map(Number);
      return Math.abs(lat) <= 90 && Math.abs(lon) <= 180 ? { at: { lat, lon }, name: a.place.clicked } : null;
    },
    [basinPlaces, t, a]
  );
  const place = useMemo(() => placeOf(group.place), [placeOf, group.place]);
  const describe = useDescribe(
    info,
    useCallback((key: string) => {
      const p = placeOf(key);
      return !p ? "…" : /^-?\d/.test(key) ? `${f.lat(p.at.lat, 1)}, ${f.lon(p.at.lon, 1)}` : p.name;
    }, [placeOf, f]),
    useCallback((id: string) => basinPlaces.find((b) => b.key === `b:${id}`)?.name ?? id, [basinPlaces]),
    useCallback((code: string) => summary?.cps_classes?.find((c) => c.code === code)?.label ?? code, [summary])
  );

  // ── Statistics ─────────────────────────────────────────────────────────────
  const stats = view.tab === "stats";
  /** The hours of the group that count; `k` = one cyclone, whatever the filters. */
  const statsOf = useCallback(
    (g: Group, from: TrackSummary[] | null): GroupStats | null => {
      if (!tracks || !from) return null;
      const at = placeOf(g.place);
      if (g.place && !at) return null; // names of the basins still loading
      const near: Near | null = at ? { ...at.at, km: g.km, kind: g.kind } : null;
      const phaseAt = g.phase ? tracks.phases.indexOf(LETTER_PHASE[g.phase]) : null;
      const rows = scoped(tracks, fields, from.map((s) => tracks.index.get(s.id)!), phaseAt, near);
      const part = phaseAt !== null || near?.kind === "track";
      // The highest values of the whole life are the hourly ones of the summary.
      if (!part) for (const s of rows) {
        const x = byId.get(tracks.id[s.k])!;
        s.vor = x.max_vor42;
        if (!fields) s.wind = x.max_wind10_6deg ?? NaN;
      }
      return { rows, part, years: yearsOf(g.filters.years), exposure: exposureFor(g.filters) };
    },
    [tracks, fields, placeOf, byId, yearsOf, exposureFor]
  );
  const statsA = useMemo(() => (stats ? statsOf(view, listA) : null), [stats, statsOf, view, listA]);
  const statsB = useMemo(() => (stats && view.other ? statsOf(view.other, listB) : null), [stats, statsOf, view.other, listB]);
  const groups = useMemo(() => (statsA && (!view.other || statsB) ? [statsA, ...(statsB ? [statsB] : [])] : null), [statsA, statsB, view.other]);
  const scopeOf = useCallback((id: number) => statsOf(view, [byId.get(id)!])?.rows[0] ?? null, [statsOf, view, byId]);
  const counts = stats ? [statsA?.rows.length ?? null, statsB?.rows.length ?? null] : [listA?.length ?? null, listB?.length ?? null];

  const cpsKnown = useMemo(() => summary?.tracks.reduce((n, s) => n + (s.cps_class && s.cps_class !== "no_cps_data" ? 1 : 0), 0) ?? 0, [summary]);
  const byType = [view, ...(view.other ? [view.other] : [])].some(({ filters: x }) => x.cpsGroups.length + x.cpsClasses.length > 0 || x.warmSeclusionOnly);

  // ── Address ────────────────────────────────────────────────────────────────
  const link = useCallback(() => `${window.location.origin}${window.location.pathname}?${analysisQuery(view, lang)}`, [view, lang]);
  useEffect(() => {
    if (!linkRead) return;
    const timer = setTimeout(() => window.history.replaceState(null, "", `?${analysisQuery(view, lang)}`), 300);
    return () => clearTimeout(timer);
  }, [linkRead, view, lang]);
  const defaultRegions = useMemo(() => (summary?.origin_filters ? [summary.origin_filters.south_america] : []), [summary]);
  const mapHref = useCallback((id: number | null) => `/?${mapQuery(group, view.variable, defaultRegions, lang, id)}`, [group, view.variable, defaultRegions, lang]);

  const download = async () => {
    const g = groups?.[active] ?? groups?.[0];
    if (!g || !tracks) return;
    const row = new Map(g.rows.map((x) => [tracks.id[x.k], x]));
    const n = (v: number, d: number) => (Number.isFinite(v) ? v.toFixed(d) : "");
    await downloadList(
      tracks, list!.filter((x) => row.has(x.id)), link(), "cyclones_filtered.csv",
      `Cyclones of group ${active ? "B" : "A"} of the link below`,
      {
        sources: [
          ...(fields ? [["era5_ocean", "Columns wind10_counted, wave_height_counted and sea_temperature_counted"] as [string, string]] : []),
          ...(modes ? [["climate_modes", "Columns enso and sam"] as [string, string]] : []),
        ],
        columns: ["hours_counted", "vorticity_counted_1e-5_s-1", "wind10_counted_m_s-1", ...(fields ? ["wave_height_counted_m", "sea_temperature_counted_degC"] : []), ...(modes ? ["enso", "sam"] : [])],
        note:
          "columns ending in _counted: only the hours that the link asks for (a phase, or near a place; the whole life otherwise)." +
          (fields ? ` wind10_counted and wave_height_counted: highest ERA5 values, every 6 h, within ${fields.km} km of the centre and nearer to this cyclone than to any other; max_wind10 is the hourly one of the catalogue, within 6 degrees. sea_temperature_counted: mean under the centre, ERA5.` : "") +
          (modes ? " enso: month of genesis, 0 neutral, 1 weak, 2 moderate, 3 strong El Nino, negative for La Nina (RONI). sam: 1 positive (index >= 1), -1 negative (index <= -1), 0 between." : ""),
        of: (x) => {
          const v = row.get(x.id)!;
          return [v.hours, n(v.vor, 1), n(v.wind, 1), ...(fields ? [n(v.hs, 1), n(v.sst, 1)] : []), ...(modes ? [modes.enso[(x.year - modes.first) * 12 + x.month - 1] ?? "", modes.samPhase[(x.year - modes.first) * 12 + x.month - 1] ?? ""] : [])];
        },
      }
    );
  };

  const ready = list !== null && tracks !== null && chosen !== null && info !== null;
  const mapBusy = !map || map.key !== key;
  const select = "border border-gray-300 rounded bg-white px-1.5 py-1 text-xs w-full md:w-auto md:max-w-[14rem]";

  const kindSelect = (
    <label className="flex flex-col md:flex-row md:items-center gap-x-1.5 min-w-0">{stats ? a.map.choose : a.map.show}
      <select className={select} value={group.kind} onChange={(e) => setGroup({ kind: e.target.value as AnalysisView["kind"] })} data-testid="kind">
        {DENSITY_KINDS.map((k) => <option key={k} value={k}>{stats ? a.map.chooseKinds[k] : a.map.kinds[k]}</option>)}
      </select>
    </label>
  );
  const distanceSelect = (
    <label className="flex flex-col md:flex-row md:items-center gap-x-1.5 min-w-0">{a.map.distance}
      <select className={select} value={group.km} onChange={(e) => setGroup({ km: Number(e.target.value) })} data-testid="km">
        {DISTANCES.map((km) => <option key={km} value={km}>{f.int(km)} km</option>)}
      </select>
    </label>
  );

  return (
    <div className="flex flex-col min-h-dvh md:h-dvh md:overflow-hidden bg-gray-50">
      <Header
        displayVariable={variable}
        availableVariables={(["vor42", "wind10"] as const).filter((v) => summary?.display_variables[v]?.n)}
        displayVariables={summary?.display_variables ?? {}}
        onDisplayVariableChange={(v) => {
          // The limits of the filter are in the unit of the variable, one for both groups.
          const clear = (g: Group) => ({ ...g, filters: { ...g.filters, intensity: EMPTY_INTENSITY } });
          setView((x) => ({ ...x, ...clear(groupOf(x)), variable: v, other: x.other && clear(x.other) }));
        }}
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
            {view.other && (
              <p className="px-3 py-1.5 text-xs font-semibold text-white" style={{ background: GROUP_COLORS[active] }}>{a.groups.panel(active ? "B" : "A")}</p>
            )}
            <div className="px-3 pt-3 pb-2 border-b border-gray-200">
              <p className="text-xs font-semibold text-gray-600">{a.seasons}</p>
              <div className="flex flex-wrap gap-1 mt-1">
                {([null, "DJF", "MAM", "JJA", "SON"] as const).map((s) => {
                  const months = s ? [...SEASONS[s]] : [];
                  const on = sameMonths(filters.months, months);
                  return (
                    <button key={s ?? "all"} aria-pressed={on} onClick={() => setGroup({ filters: { ...filters, months } })}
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
            {summary && !oldData && (
              <FilterPanel
                summaryData={summary} filters={filters} onFiltersChange={(x) => setGroup({ filters: x })} filteredCount={list?.length ?? 0}
                displayVariable={variable} displayInfo={info} explosive={explosive} sequences={orders} modes={modesControl}
                basinCollection={basins} basinIntersections={intersections} basinFilter={basin}
                onBasinFilterChange={(x) => setGroup({ basin: x })} compact={false}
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

          {ready && view.tab !== "compare" && (
            <>
              <GroupBar names={[view, ...(view.other ? [view.other] : [])].map((g) => describe(stats ? g : { ...g, place: "", phase: g.kind === "track" ? g.phase : null }))} counts={counts} active={active} onActive={setChosenGroup}
                onAdd={() => {
                  set({ other: groupOf(view), tab: "stats" });
                  setChosenGroup(1);
                }}
                onRemove={() => set({ other: null, difference: false })} />
          <div className="ui-scale bg-white border-b border-gray-200 px-3 py-2 grid grid-cols-2 md:flex md:flex-wrap items-end md:items-center gap-x-4 gap-y-2 text-xs text-gray-600">
            {!stats && view.other && (
              <label className="flex flex-col md:flex-row md:items-center gap-x-1.5 min-w-0">{a.map.which}
                <select className={select} value={subtract ? "d" : String(active)} data-testid="which-map"
                  onChange={(e) => {
                    if (e.target.value === "d") setView((v) => ({ ...alike(v, active && v.other ? v.other : v), difference: true }));
                    else {
                      set({ difference: false });
                      setChosenGroup(Number(e.target.value));
                    }
                  }}>
                  <option value="0">{a.stats.group("A")}</option>
                  <option value="1">{a.stats.group("B")}</option>
                  <option value="d">{a.map.difference}</option>
                </select>
              </label>
            )}
            {!stats && kindSelect}
            {(stats || group.kind === "track") && (
              <label className="flex flex-col md:flex-row md:items-center gap-x-1.5 min-w-0">{a.map.phase}
                <select className={select} value={group.phase ?? ""} onChange={(e) => setGroup({ phase: (e.target.value || null) as PhaseLetter | null })} data-testid="phase">
                  <option value="">{a.map.allPhases}</option>
                  {(Object.keys(LETTER_PHASE) as PhaseLetter[]).map((l) => <option key={l} value={l}>{t.phases[LETTER_PHASE[l]]}</option>)}
                </select>
              </label>
            )}
            {!stats && distanceSelect}
            <label className="flex flex-col md:flex-row md:items-center gap-x-1.5 min-w-0">{a.place.choose}
              <select className={select} value={/^-?\d/.test(group.place) ? "clicked" : group.place} onChange={(e) => e.target.value !== "clicked" && setGroup({ place: e.target.value })} data-testid="place">
                <option value="">{a.place.none}</option>
                {/^-?\d/.test(group.place) && <option value="clicked">{a.place.clicked}</option>}
                <optgroup label={a.place.cities}>
                  {Object.keys(PLACES).map((p) => <option key={p} value={p}>{t.search.places[p]}</option>)}
                </optgroup>
                <optgroup label={a.place.basins}>
                  {basinPlaces.map((b) => <option key={b.key} value={b.key}>{b.name}</option>)}
                </optgroup>
              </select>
            </label>
            {stats && place && <>{kindSelect}{distanceSelect}</>}
            {!stats && !subtract && (
            <label className="inline-flex items-center gap-1.5" title={a.map.lockTip}>
              <input type="checkbox" checked={lock} onChange={(e) => setLock(e.target.checked)} />
              {a.map.lock}
            </label>
            )}
          </div>
              {byType && <p className="ui-scale bg-amber-50 border-b border-amber-200 text-amber-900 text-xs px-4 py-1.5" role="status" data-testid="type-coverage">{a.typeCoverage(f.int(cpsKnown), f.int(byId.size))}</p>}
              {byModes && (
                <p className="ui-scale bg-slate-50 border-b border-gray-200 text-slate-700 text-xs px-4 py-1.5" data-testid="modes-note">
                  {exposures.map((x, g) => `${view.other ? `${g ? "B" : "A"}: ` : ""}${a.modes.exposure(f.int(x.months), f.int(x.stretches), x.stretches)}${
                    x.never.length && x.months ? ` ${a.modes.never(x.never.map((v) => f.month(v)).join(", "))}` : ""}`).join(" ")} {a.modes.note}
                </p>
              )}
              {counts.slice(0, view.other ? 2 : 1).includes(0) && (
                <p className="ui-scale bg-amber-50 border-b border-amber-200 text-amber-900 text-xs px-4 py-1.5" role="status">{a.noCyclones}</p>
              )}
            </>
          )}

          {ready && view.tab === "maps" && (
            <div className="flex-1 flex flex-col lg:flex-row md:overflow-y-auto lg:overflow-hidden">
              <div className="flex flex-col flex-1 min-w-0">
                <div className="h-[60dvh] lg:h-auto lg:flex-1 relative">
                  <DensityMap rate={map?.rate ?? null} clear={map?.clear} kind={group.kind} km={group.km} busy={mapBusy} lock={lock}
                    place={place?.at ?? null} onPick={(p) => setGroup({ place: `${p.lat},${p.lon}` })} />
                </div>
                <div className="ui-scale bg-white border-t border-gray-200 px-3 py-2 text-xs text-gray-600 space-y-1">
                  {!place && <p className="text-blue-800">{a.map.hint}</p>}
                  {subtract && map?.clear && (
                    <p data-testid="difference-note"><strong>{a.map.differenceShare(f.int(Math.round(100 * clearShare(map.clear))))}</strong> {a.map.differenceNote}</p>
                  )}
                  <p data-testid="bias">{a.map.bias}</p>
                  <HowToRead texts={a.explain.maps} />
                </div>
              </div>
              {place && (
                <div className="ui-scale lg:w-80 flex-shrink-0 bg-white border-t lg:border-t-0 lg:border-l border-gray-200 lg:overflow-y-auto">
                  <PlacePanel tracks={tracks} chosen={chosen} summaries={byId} place={place.at} name={place.name} km={group.km} kind={group.kind}
                    phase={phase} years={years} exposure={exposure} byModes={filters.modes.length > 0} info={info} link={link} mapHref={mapHref} onClose={() => setGroup({ place: "" })} />
                </div>
              )}
            </div>
          )}

          {ready && view.tab === "stats" && (
            <div className="flex-1 md:overflow-y-auto">
              <div className="ui-scale px-4 pt-3"><HowToRead texts={a.explain.stats} /></div>
              {groups && (
                <StatsView tracks={tracks} fields={fields} groups={groups} byModes={byModes} scopeOf={scopeOf} cyclone={view.cyclones[0]} find={find}
                  onCyclone={(id) => set({ cyclones: [id, view.cyclones[1]] })} onDownload={download} />
              )}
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
