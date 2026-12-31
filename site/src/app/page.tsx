"use client";

import { CSSProperties, useState, useEffect, useMemo, useCallback, useRef } from "react";
import dynamic from "next/dynamic";

import {
  TrackSummary,
  Timestep,
  FilterState,
  SummaryData,
  EMPTY_FILTERS,
  EMPTY_INTENSITY,
  DisplayVariable,
  BasinCollection,
  BasinIntersections,
  BasinFilterState,
  EMPTY_BASIN_FILTER,
  PHASE_COLORS,
} from "@/types/cyclone";
import {
  loadSummary,
  loadSummarySubset,
  loadYearDetails,
  getTrackDetail,
  loadBasins,
  loadBasinIntersections,
} from "@/lib/dataLoader";
import { useExplosive } from "@/lib/explosive";
import { filterTracks, filterTracksByBasin } from "@/lib/filters";
import { EMPTY_SEARCH, SearchState, searchPoint, searchTracks } from "@/lib/search";
import { DEFAULT_SATELLITE, SatelliteView, ViewState, parseViewLink, viewQuery } from "@/lib/viewLink";
import { AnalysisView, DEFAULT_ANALYSIS, analysisQuery } from "@/lib/analysisLink";
import type { FieldLayerId } from "@/lib/era5";
import { DEFAULT_OCEAN, type OceanView } from "@/lib/ocean";
import { Pace, usePaceStops } from "@/lib/playback";
import { useNotableSatellite, useSatelliteEntries } from "@/lib/useSatellite";

import ResizeHandle from "@/components/ResizeHandle";
import FilterPanel from "@/components/FilterPanel";
import AvailableTracksList from "@/components/AvailableTracksList";
import TrackDetailPanel from "@/components/TrackDetailPanel";
import Header from "@/components/Header";
import LifeCyclePlayer, { PlayerPoint, Speed } from "@/components/LifeCyclePlayer";
import { useI18n } from "@/i18n";

import NotableCasesPanel from "@/components/NotableCasesPanel";
import { NotableCase, classStyle, searchNear, useNotable } from "@/lib/notable";

// Leaflet uses browser globals (window, document) — must be loaded client-side only.
const CycloneMap = dynamic(() => import("@/components/CycloneMap"), {
  ssr: false,
  loading: () => <MapPlaceholder />,
});

function MapPlaceholder() {
  const { t } = useI18n();
  return (
    <div className="flex items-center justify-center h-full bg-gray-100">
      <p className="text-gray-400 text-sm">{t.page.initMap}</p>
    </div>
  );
}

export default function HomePage() {
  const { t, m, lang } = useI18n();
  // ── Data state ─────────────────────────────────────────────────────────────
  const [summaryData, setSummaryData] = useState<SummaryData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [initialLoading, setInitialLoading] = useState(true);

  // ── Display variable ───────────────────────────────────────────────────────
  // The single source of truth for "what is being shown". It drives the map's
  // colour ramp and the intensity filter.
  const [displayVariable, setDisplayVariable] = useState<DisplayVariable>("vor42");

  // ── Filter state ───────────────────────────────────────────────────────────
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS);

  // ── Selection state ────────────────────────────────────────────────────────
  const [selectedTrack, setSelectedTrack] = useState<TrackSummary | null>(null);
  const [timesteps, setTimesteps] = useState<Timestep[] | null>(null);
  const [selectedTimestep, setSelectedTimestep] = useState<Timestep | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  // ── Basin state ────────────────────────────────────────────────────────────
  const [basinCollection, setBasinCollection] = useState<BasinCollection | null>(null);
  const [basinIntersections, setBasinIntersections] = useState<BasinIntersections | null>(null);
  const [basinFilter, setBasinFilter] = useState<BasinFilterState>(EMPTY_BASIN_FILTER);

  // ── Search, layers of the open cyclone, playback ───────────────────────────
  const [search, setSearch] = useState<SearchState>(EMPTY_SEARCH);
  const [satellite, setSatellite] = useState<SatelliteView>(DEFAULT_SATELLITE);
  const [era5Layer, setEra5Layer] = useState<FieldLayerId | "off">("off");
  const [satelliteBusy, setSatelliteBusy] = useState(false);
  const [era5Busy, setEra5Busy] = useState(false);
  const [ocean, setOcean] = useState<OceanView>(DEFAULT_OCEAN);
  const [oceanBusy, setOceanBusy] = useState(false);
  /** Side menu in view (from tablets up). */
  const [menuOpen, setMenuOpen] = useState(true);
  const menuRef = useRef<HTMLElement>(null);
  /** Width chosen by dragging its edge (px before the large-text zoom); null: the default. */
  const [menuWidth, setMenuWidth] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<Speed>(6);
  const [pace, setPace] = useState<Pace>("track");
  const [large, setLarge] = useState(false);
  /** Changes when the map should fit the whole open track. */
  const [fitKey, setFitKey] = useState<string | null>(null);

  // ── Gallery of notable cyclones ────────────────────────────────────────────
  // null: the catalogue is open; "all": the list of cases; otherwise a case id.
  const [gallery, setGallery] = useState<string | null>(null);
  const [caseIndex, setCaseIndex] = useState(-1);
  const notable = useNotable(gallery !== null);
  const selectedCase = useMemo(
    () => notable.data?.cases.find((c) => c.id === gallery) ?? null,
    [notable.data, gallery]
  );

  useEffect(() => {
    document.documentElement.toggleAttribute("data-large", large);
    return () => document.documentElement.removeAttribute("data-large");
  }, [large]);

  // ── Direct link ────────────────────────────────────────────────────────────
  // The address is read once, before the data arrive. The cyclone it names may only be
  // in the full catalogue, so it stays pending until found (or known to be missing).
  const linkRef = useRef<ViewState | null>(null);
  const [linkRead, setLinkRead] = useState(false);
  const [pending, setPending] = useState<{ cyclone: number; time: string | null } | null>(null);
  const [pendingCase, setPendingCase] = useState<{ id: string; time: string | null } | null>(null);
  const [linkMissing, setLinkMissing] = useState<number | null>(null);
  const [defaultRegions, setDefaultRegions] = useState<string[]>([]);

  useEffect(() => {
    const link = parseViewLink(window.location.search);
    linkRef.current = link;
    setDisplayVariable(link.variable);
    setBasinFilter(link.basin);
    setSatellite(link.satellite);
    setEra5Layer(link.era5);
    setOcean(link.ocean);
    setSearch(link.search);
    setFilters({ ...link.filters, regions: link.filters.regions ?? [] });
    if (link.gallery !== null) {
      setGallery(link.gallery);
      if (link.gallery !== "all") setPendingCase({ id: link.gallery, time: link.time });
    } else if (link.cyclone !== null) setPending({ cyclone: link.cyclone, time: link.time });
    setLinkRead(true);
  }, []);

  // ── Load summary + basin data on mount ─────────────────────────
  // The page opens on the cyclones with genesis over South America (Danilo,
  // 2026-12-17). Their small file is drawn first; summary.json (all cyclones)
  // follows in the background and then replaces it. Filters are kept.
  const [partialData, setPartialData] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const applyDefaults = (data: SummaryData) => {
      // A link may name a variable that these data do not have.
      const wanted = linkRef.current?.variable;
      if (wanted && !data.display_variables[wanted]) {
        setDisplayVariable("vor42");
        setFilters((f) => ({ ...f, intensity: EMPTY_INTENSITY }));
      }
      const key = data.origin_filters?.south_america;
      if (key && data.regions.includes(key)) {
        setDefaultRegions([key]);
        // A link without `r` keeps the site's default region.
        if (linkRef.current?.filters.regions === null) {
          setFilters((f) => ({ ...f, regions: [key] }));
        }
      }
    };
    Promise.all([
      loadSummarySubset(),
      loadBasins(),
      loadBasinIntersections(),
    ])
      .then(async ([subset, basins, intersections]) => {
        if (cancelled) return;
        setBasinCollection(basins); // null-safe
        setBasinIntersections(intersections); // null-safe
        if (subset) {
          applyDefaults(subset);
          setSummaryData(subset);
          setPartialData(true);
          setInitialLoading(false);
        }
        // Started only now, so it does not share the connection with the first view.
        const data = await loadSummary();
        if (cancelled) return;
        if (!subset) applyDefaults(data);
        setSummaryData(data);
        setPartialData(false);
        setInitialLoading(false);
      })
      .catch((err: Error) => {
        if (cancelled) return;
        setLoadError(err.message);
        setInitialLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // ── The active variable's descriptor ───────────────────────────────────────
  // Both the colour ramp and the intensity filter read this one object, which is
  // what makes it impossible for the map to be coloured by one quantity while
  // the filter constrains another.
  const displayInfo = summaryData?.display_variables?.[displayVariable] ?? null;

  /** Which display variables this build actually has data for. */
  const availableVariables = useMemo<DisplayVariable[]>(() => {
    const dv = summaryData?.display_variables;
    if (!dv) return ["vor42"];
    return (["vor42", "wind10"] as DisplayVariable[]).filter((v) => dv[v]?.n);
  }, [summaryData]);

  /**
   * Switching variable clears the intensity bounds.
   *
   * The bounds are plain numbers in the active variable's units, so carrying
   * "≥ 8" from vorticity (×10⁻⁵ s⁻¹) over to 10 m wind (m s⁻¹) would silently
   * apply a meaningless threshold to a different quantity.
   */
  const handleDisplayVariableChange = useCallback((next: DisplayVariable) => {
    setDisplayVariable(next);
    setFilters((f) => ({ ...f, intensity: EMPTY_INTENSITY }));
  }, []);

  // The explosive cyclones carry catalogue identifiers, which mean other cyclones in
  // the data of the previous monitor (those have no origin_filters).
  const explosive = useExplosive(!!summaryData?.origin_filters);

  // ── Filtered track list ────────────────────────────────────────────────────
  const filteredTracks = useMemo(() => {
    if (!summaryData || !displayInfo) return [];
    const tracks = filterTracks(
      searchTracks(summaryData.tracks, search),
      filters,
      displayInfo,
      summaryData.origin_filters,
      explosive?.ids ?? null
    );
    return filterTracksByBasin(tracks, basinFilter, basinIntersections);
  }, [summaryData, displayInfo, filters, search, basinFilter, basinIntersections, explosive]);

  // ── Track selection handler ────────────────────────────────────────────────
  const requestRef = useRef(0);
  const openTrack = useCallback(async (track: TrackSummary, time: string | null, fit: boolean) => {
    const request = ++requestRef.current;
    setPlaying(false);
    setLinkMissing(null);
    setSelectedTrack(track);
    setSelectedTimestep(null);
    setTimesteps(null);
    setDetailError(null);
    setDetailLoading(true);
    if (fit) setFitKey(`${track.id}/${request}`);

    try {
      const yearDetails = await loadYearDetails(track.year);
      if (request !== requestRef.current) return; // another cyclone was opened meanwhile
      const steps = getTrackDetail(yearDetails, track.id)?.timesteps ?? [];
      setTimesteps(steps);
      if (time) setSelectedTimestep(steps.find((s) => s.date.startsWith(time)) ?? null);
    } catch (err) {
      if (request !== requestRef.current) return;
      setDetailError(err instanceof Error ? err.message : "");
    } finally {
      if (request === requestRef.current) setDetailLoading(false);
    }
  }, []);

  // A click on the map keeps the view; opening from the list fits the track.
  const handleMapSelect = useCallback((track: TrackSummary) => openTrack(track, null, false), [openTrack]);
  const handleListSelect = useCallback((track: TrackSummary) => openTrack(track, null, true), [openTrack]);

  const handleClearSelection = useCallback(() => {
    requestRef.current++;
    setPlaying(false);
    setSelectedTrack(null);
    setTimesteps(null);
    setSelectedTimestep(null);
    setDetailError(null);
    setDetailLoading(false);
  }, []);

  /** A time chosen by hand (map, chart, slider) stops the playback. */
  const handleTimestepSelect = useCallback((ts: Timestep | null) => {
    setPlaying(false);
    setSelectedTimestep(ts);
  }, []);

  // Open the cyclone of the link as soon as its summary is loaded.
  useEffect(() => {
    if (!pending || !summaryData) return;
    const track = summaryData.tracks.find((s) => s.id === pending.cyclone);
    if (track) {
      setPending(null);
      openTrack(track, pending.time, true);
    } else if (!partialData) {
      setPending(null);
      setLinkMissing(pending.cyclone);
    }
  }, [pending, summaryData, partialData, openTrack]);

  // ── Gallery: open, choose a case, go back ──────────────────────────────────
  const openGallery = useCallback(
    (id: string | null) => {
      handleClearSelection();
      setLinkMissing(null);
      setGallery(id);
      setCaseIndex(-1);
      if (id !== null) setFitKey(`gallery-${id}/${++requestRef.current}`);
    },
    [handleClearSelection]
  );
  const handleCaseSelect = useCallback((c: NotableCase | null) => openGallery(c?.id ?? "all"), [openGallery]);
  const handleCasePick = useCallback((i: number) => {
    setPlaying(false);
    setCaseIndex(i);
  }, []);
  const handleFindInCatalogue = useCallback(
    (c: NotableCase) => {
      openGallery(null);
      setSearch(searchNear(c));
      setFilters(EMPTY_FILTERS);
      setBasinFilter(EMPTY_BASIN_FILTER);
    },
    [openGallery]
  );
  // The case of a link, once the gallery's file has arrived.
  useEffect(() => {
    if (!pendingCase || !(notable.data || notable.failed)) return;
    const c = notable.data?.cases.find((x) => x.id === pendingCase.id);
    if (c) setCaseIndex(pendingCase.time ? c.points.findIndex((p) => p.t.startsWith(pendingCase.time!)) : -1);
    else setGallery("all");
    setPendingCase(null);
  }, [pendingCase, notable]);
  // Fit the map when the file arrives after the gallery was opened.
  const galleryLoaded = notable.data !== null;
  useEffect(() => {
    if (galleryLoaded) setFitKey(`gallery-loaded/${++requestRef.current}`);
  }, [galleryLoaded]);

  // ── Playback ───────────────────────────────────────────────────────────────
  const casePoints = useMemo<PlayerPoint[]>(
    () =>
      (selectedCase?.points ?? []).map((p) => ({
        date: p.t,
        color: classStyle(p.c).color,
        label: m.cases.classes[p.c],
      })),
    [selectedCase, m]
  );
  const playerPoints = useMemo<PlayerPoint[]>(
    () =>
      (timesteps ?? []).map((s) => ({
        date: s.date,
        color: s.phase && PHASE_COLORS[s.phase],
        label: s.phase && t.phases[s.phase],
      })),
    [timesteps, t]
  );
  const playerIndex = useMemo(
    () => (timesteps && selectedTimestep ? timesteps.indexOf(selectedTimestep) : -1),
    [timesteps, selectedTimestep]
  );
  // Where the play stops: the same indexes the map layers use, already in cache.
  const caseSatellite = useNotableSatellite(selectedCase !== null);
  const trackImages = useSatelliteEntries(selectedTrack?.id ?? null, selectedTrack?.year ?? null);
  const playerDates = useMemo(
    () => (selectedCase ? casePoints : playerPoints).map((p) => p.date),
    [selectedCase, casePoints, playerPoints]
  );
  const paceStops = usePaceStops(
    playerDates,
    selectedCase ? caseSatellite?.tracks[selectedCase.id] : trackImages,
    satellite.product,
    selectedCase ? "notable" : "main"
  );
  /** Following a layer only makes sense with that layer on the map. */
  const handlePaceChange = useCallback((p: Pace) => {
    setPace(p);
    if (p === "satellite") setSatellite((v) => ({ ...v, visible: true }));
    if (p === "era5") setEra5Layer((l) => (l === "off" ? "surface" : l));
  }, []);
  const handleStep = useCallback((i: number) => setSelectedTimestep(timesteps?.[i] ?? null), [timesteps]);

  // ── Keep the address in step with the view ─────────────────────────────────
  const linkQuery = useCallback(
    () =>
      viewQuery(
        {
          gallery,
          cyclone: selectedTrack?.id ?? null,
          time: (selectedCase ? selectedCase.points[caseIndex]?.t : selectedTimestep?.date)?.slice(0, 13) ?? null,
          variable: displayVariable,
          filters,
          basin: basinFilter,
          satellite,
          era5: era5Layer,
          ocean,
          search,
        },
        defaultRegions,
        lang
      ),
    [gallery, selectedCase, caseIndex, selectedTrack, selectedTimestep, displayVariable, filters, basinFilter, satellite,
      era5Layer, ocean, search, defaultRegions, lang]
  );
  /** The maps and statistics page with the filters of this one. */
  const analysisHref = useCallback(
    (patch: Partial<AnalysisView>) =>
      analysisQuery(
        { ...DEFAULT_ANALYSIS, variable: displayVariable, filters: { ...filters, cpsGroups: [], cpsClasses: [], warmSeclusionOnly: false, explosiveOnly: false }, basin: basinFilter, ...patch },
        lang
      ),
    [displayVariable, filters, basinFilter, lang]
  );
  const getLink = useCallback(
    () => `${window.location.origin}${window.location.pathname}?${linkQuery()}`,
    [linkQuery]
  );
  // Wait for the data, for the cyclone of a link and for the time it names; during the
  // playback the address rests (browsers limit how often it may change).
  const settled = linkRead && !!summaryData && !pending && !pendingCase && !detailLoading && !playing;
  useEffect(() => {
    if (!settled) return;
    const timer = setTimeout(() => window.history.replaceState(null, "", `?${linkQuery()}`), 300);
    return () => clearTimeout(timer);
  }, [settled, linkQuery]);

  const handleRemoveFilters = useCallback(() => {
    setFilters(EMPTY_FILTERS);
    setBasinFilter(EMPTY_BASIN_FILTER);
  }, []);

  const handleCaseClear = useCallback(() => handleCaseSelect(null), [handleCaseSelect]);
  const galleryView = useMemo(
    () =>
      gallery === null
        ? null
        : {
            cases: notable.data?.cases ?? [],
            selected: selectedCase,
            index: caseIndex,
            onSelect: handleCaseSelect,
            onPick: handleCasePick,
          },
    [gallery, notable.data, selectedCase, caseIndex, handleCaseSelect, handleCasePick]
  );

  const searchArea = useMemo(() => {
    const point = searchPoint(search);
    return point && { lat: point[0], lon: point[1], km: search.km };
  }, [search]);

  // ── Render ─────────────────────────────────────────────────────────────────
  if (initialLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-gray-600 text-sm">{t.page.loadingData}</p>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="max-w-sm text-center">
          <p className="text-red-600 font-semibold mb-2">{t.page.loadFailed}</p>
          <p className="text-gray-600 text-sm">{loadError}</p>
          <p className="text-gray-400 text-xs mt-3">
            {t.page.preprocess(
              <code className="bg-gray-200 px-1 rounded">npm run preprocess</code>
            )}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-dvh md:h-dvh md:overflow-hidden">
      <Header
        displayVariable={displayVariable}
        availableVariables={availableVariables}
        displayVariables={summaryData!.display_variables}
        onDisplayVariableChange={handleDisplayVariableChange}
        getLink={getLink}
        large={large}
        onLargeChange={setLarge}
        page="map"
        otherHref={`/analysis?${analysisHref({ cyclones: [null, null] })}`}
      />

      {/* Side by side from tablets up; on phones the map stays on top and the panel
          scrolls under it. */}
      <div className="flex flex-col md:flex-row flex-1 md:overflow-hidden">
        {/* ── Left sidebar ───────────────────────────────────────────────── */}
        {/* Slides out of view from tablets up; hidden, it takes no focus either. */}
        <aside
          id="side-menu"
          ref={menuRef}
          style={menuWidth === null ? undefined : ({ "--menu-w": `${menuWidth}px` } as CSSProperties)}
          className={`ui-scale order-last md:order-none [--menu-w:20rem] xl:[--menu-w:24rem] w-full md:w-[var(--menu-w)] md:flex-shrink-0 bg-white flex flex-col md:overflow-y-auto shadow-sm md:transition-[margin,visibility] md:duration-300 motion-reduce:transition-none ${
            menuOpen ? "" : "md:ml-[calc(var(--menu-w)*-1)] md:invisible"
          }`}
        >
          {!selectedTrack && (
            <div className="flex border-b border-gray-200 flex-shrink-0" role="tablist">
              {([null, "all"] as const).map((g) => {
                const active = (gallery === null) === (g === null);
                return (
                  <button
                    key={String(g)}
                    role="tab"
                    aria-selected={active}
                    onClick={() => openGallery(g)}
                    className={`flex-1 px-3 py-2.5 text-xs font-medium border-b-2 transition ${
                      active
                        ? "border-blue-600 text-blue-700"
                        : "border-transparent text-gray-500 hover:text-gray-800 hover:bg-gray-50"
                    }`}
                    data-testid={g ? "tab-gallery" : "tab-catalogue"}
                  >
                    {g ? m.cases.tabGallery : m.cases.tabCatalogue}
                  </button>
                );
              })}
            </div>
          )}

          {gallery !== null && (
            <NotableCasesPanel
              data={notable.data}
              failed={notable.failed}
              selected={selectedCase}
              index={caseIndex}
              catalogueEnd={summaryData!.date_range.end}
              onSelect={handleCaseSelect}
              onPick={handleCasePick}
              onFind={handleFindInCatalogue}
            />
          )}

          {gallery === null && (
          <FilterPanel
            summaryData={summaryData!}
            filters={filters}
            onFiltersChange={setFilters}
            filteredCount={filteredTracks.length}
            displayVariable={displayVariable}
            displayInfo={displayInfo}
            explosive={explosive}
            basinCollection={basinCollection}
            basinIntersections={basinIntersections}
            basinFilter={basinFilter}
            onBasinFilterChange={setBasinFilter}
            compact={selectedTrack !== null}
          />
          )}

          {gallery === null && !selectedTrack && (
            <AvailableTracksList
              tracks={filteredTracks}
              allTracks={summaryData!.tracks}
              search={search}
              onSearchChange={setSearch}
              onRemoveFilters={handleRemoveFilters}
              dateRange={summaryData!.date_range}
              onTrackSelect={handleListSelect}
              getLink={summaryData!.origin_filters && !partialData ? getLink : null}
            />
          )}

          {selectedTrack && (
            <TrackDetailPanel
              track={selectedTrack}
              timesteps={timesteps}
              selectedTimestep={selectedTimestep}
              onTimestepSelect={handleTimestepSelect}
              onClear={handleClearSelection}
              loading={detailLoading}
              error={detailError !== null ? `${t.page.detailFailed} ${detailError}`.trim() : null}
              displayVariable={displayVariable}
              displayInfo={displayInfo}
              explosive={explosive}
              analysisHref={summaryData!.origin_filters ? (tab) => `/analysis?${analysisHref({ tab, cyclones: [selectedTrack.id, null] })}` : null}
            />
          )}
        </aside>

        {/* ── Map ────────────────────────────────────────────────────────── */}
        {menuOpen && <ResizeHandle target={menuRef} onChange={setMenuWidth} />}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          aria-expanded={menuOpen}
          aria-controls="side-menu"
          title={menuOpen ? t.page.hideMenu : t.page.showMenu}
          aria-label={menuOpen ? t.page.hideMenu : t.page.showMenu}
          className="ui-scale hidden md:flex flex-shrink-0 w-5 flex-col items-center justify-center gap-2 bg-slate-50 hover:bg-slate-200 border-x border-gray-200 text-slate-600 z-[6]"
          data-testid="menu-toggle"
        >
          <span aria-hidden="true">{menuOpen ? "‹" : "›"}</span>
          {!menuOpen && <span className="text-[11px] font-medium [writing-mode:vertical-rl]">{t.page.menu}</span>}
        </button>

        <main className="h-[52dvh] md:h-auto md:flex-1 sticky top-0 md:static z-[5] flex flex-col min-w-0 bg-white">
          <div className="relative flex-1 overflow-hidden">
          {partialData && (
            <div
              className="absolute top-2 left-1/2 -translate-x-1/2 z-[1000] bg-white/95 border border-gray-200 shadow-sm rounded px-3 py-1.5 text-xs text-gray-600 flex items-center gap-2"
              role="status"
            >
              <span className="w-3 h-3 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
              {pending ? t.page.linkWaiting : t.page.partial}
            </div>
          )}
          {linkMissing !== null && (
            <div
              className="absolute top-2 left-1/2 -translate-x-1/2 z-[1000] bg-amber-50 border border-amber-300 shadow-sm rounded px-3 py-1.5 text-xs text-amber-900 flex items-center gap-2"
              role="alert"
            >
              {t.page.linkMissing(String(linkMissing))}
              <button onClick={() => setLinkMissing(null)} aria-label={t.page.close} title={t.page.close}>
                ✕
              </button>
            </div>
          )}
          <CycloneMap
            tracks={filteredTracks}
            selectedTrack={selectedTrack}
            timesteps={timesteps}
            selectedTimestep={selectedTimestep}
            displayInfo={displayInfo}
            onTrackSelect={handleMapSelect}
            onTimestepSelect={handleTimestepSelect}
            onClearSelection={gallery === null ? handleClearSelection : handleCaseClear}
            basinCollection={basinCollection}
            selectedBasins={basinFilter.selectedBasins}
            satellite={satellite}
            onSatelliteChange={setSatellite}
            era5Layer={era5Layer}
            onEra5LayerChange={setEra5Layer}
            ocean={ocean}
            onOceanChange={setOcean}
            onOceanBusy={setOceanBusy}
            onSatelliteBusy={setSatelliteBusy}
            onEra5Busy={setEra5Busy}
            fitKey={fitKey}
            follow={playing}
            searchArea={searchArea}
            gallery={galleryView}
          />
          </div>
          {selectedCase && (
            <LifeCyclePlayer
              points={casePoints}
              index={caseIndex}
              playing={playing}
              speed={speed}
              pace={pace}
              stops={paceStops}
              busy={satelliteBusy || era5Busy || oceanBusy}
              hint={t.player.startCase}
              onPlayingChange={setPlaying}
              onSpeedChange={setSpeed}
              onPaceChange={handlePaceChange}
              onStep={setCaseIndex}
              onPick={handleCasePick}
            />
          )}
          {selectedTrack && timesteps && (
            <LifeCyclePlayer
              points={playerPoints}
              index={playerIndex}
              playing={playing}
              speed={speed}
              pace={pace}
              stops={paceStops}
              busy={satelliteBusy || era5Busy || oceanBusy}
              hint={t.player.start}
              onPlayingChange={setPlaying}
              onSpeedChange={setSpeed}
              onPaceChange={handlePaceChange}
              onStep={handleStep}
              onPick={(i) => handleTimestepSelect(timesteps[i])}
            />
          )}
        </main>
      </div>
    </div>
  );
}
