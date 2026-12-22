"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import dynamic from "next/dynamic";

import {
  TrackSummary,
  Timestep,
  FilterState,
  SummaryData,
  EMPTY_FILTERS,
  EMPTY_INTENSITY,
  DisplayVariable,
  WindYearData,
  WindMeta,
  WindMetric,
  WindTimestepEntry,
  BasinCollection,
  BasinIntersections,
  BasinFilterState,
  EMPTY_BASIN_FILTER,
} from "@/types/cyclone";
import {
  loadSummary,
  loadSummarySubset,
  loadYearDetails,
  getTrackDetail,
  loadWindMeta,
  loadWindYear,
  loadBasins,
  loadBasinIntersections,
} from "@/lib/dataLoader";
import { filterTracks, filterTracksByBasin } from "@/lib/filters";
import { windLevelFor } from "@/lib/windQuadrants";

import FilterPanel from "@/components/FilterPanel";
import AvailableTracksList from "@/components/AvailableTracksList";
import TrackDetailPanel from "@/components/TrackDetailPanel";
import Header from "@/components/Header";
import { useI18n } from "@/i18n";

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
  const { t } = useI18n();
  // ── Data state ─────────────────────────────────────────────────────────────
  const [summaryData, setSummaryData] = useState<SummaryData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [initialLoading, setInitialLoading] = useState(true);

  // ── Display variable ───────────────────────────────────────────────────────
  // The single source of truth for "what is being shown". It drives the map's
  // colour ramp, the intensity filter, the marker geometry and the height of
  // every wind diagnostic. There is deliberately no separate wind-height state:
  // two independent states could disagree, and a user reading a 10 m number
  // under a 100 m heading has been misled.
  const [displayVariable, setDisplayVariable] = useState<DisplayVariable>("vor42");

  // ── Filter state ───────────────────────────────────────────────────────────
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS);

  // ── Selection state ────────────────────────────────────────────────────────
  const [selectedTrack, setSelectedTrack] = useState<TrackSummary | null>(null);
  const [timesteps, setTimesteps] = useState<Timestep[] | null>(null);
  const [selectedTimestep, setSelectedTimestep] = useState<Timestep | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  // ── Wind state ─────────────────────────────────────────────────────────────
  // Only the statistic is held here; the height comes from displayVariable.
  const [windMeta, setWindMeta] = useState<WindMeta | null>(null);
  const [windYearData, setWindYearData] = useState<WindYearData | null>(null);
  const [windMetric, setWindMetric] = useState<WindMetric>("max");

  // ── Basin state ────────────────────────────────────────────────────────────
  const [basinCollection, setBasinCollection] = useState<BasinCollection | null>(null);
  const [basinIntersections, setBasinIntersections] = useState<BasinIntersections | null>(null);
  const [basinFilter, setBasinFilter] = useState<BasinFilterState>(EMPTY_BASIN_FILTER);

  // ── Load summary + wind meta + basin data on mount ─────────────────────────
  // The page opens on the cyclones with genesis over South America (Danilo,
  // 2026-12-17). Their small file is drawn first; summary.json (all cyclones)
  // follows in the background and then replaces it. Filters are kept.
  const [partialData, setPartialData] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const defaultRegion = (data: SummaryData) => {
      const key = data.origin_filters?.south_america;
      if (key && data.regions.includes(key)) {
        setFilters((f) => (f === EMPTY_FILTERS ? { ...f, regions: [key] } : f));
      }
    };
    Promise.all([
      loadSummarySubset(),
      loadWindMeta(),
      loadBasins(),
      loadBasinIntersections(),
    ])
      .then(async ([subset, meta, basins, intersections]) => {
        if (cancelled) return;
        setWindMeta(meta); // null-safe: meta is null if file absent
        setBasinCollection(basins); // null-safe
        setBasinIntersections(intersections); // null-safe
        if (subset) {
          defaultRegion(subset);
          setSummaryData(subset);
          setPartialData(true);
          setInitialLoading(false);
        }
        // Started only now, so it does not share the connection with the first view.
        const data = await loadSummary();
        if (cancelled) return;
        if (!subset) defaultRegion(data);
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
  const displayInfo = useMemo(
    () => summaryData?.display_variables?.[displayVariable] ?? null,
    [summaryData, displayVariable],
  );

  /** Which display variables this build actually has data for. */
  const availableVariables = useMemo<DisplayVariable[]>(() => {
    const dv = summaryData?.display_variables;
    if (!dv) return ["vor42"];
    return (["vor42", "wind10", "wind100"] as DisplayVariable[]).filter(
      (v) => dv[v] && dv[v].n > 0,
    );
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

  // ── Filtered track list ────────────────────────────────────────────────────
  const filteredTracks = useMemo(() => {
    if (!summaryData || !displayInfo) return [];
    const tracks = filterTracks(
      summaryData.tracks,
      filters,
      displayInfo,
      summaryData.origin_filters
    );
    return filterTracksByBasin(tracks, basinFilter, basinIntersections);
  }, [summaryData, displayInfo, filters, basinFilter, basinIntersections]);

  // ── Per-track wind lookup for the selected track ───────────────────────────
  const windTrackData = useMemo((): Record<string, WindTimestepEntry> | null => {
    if (!selectedTrack || !windYearData) return null;
    return windYearData.tracks[String(selectedTrack.id)] ?? null;
  }, [selectedTrack, windYearData]);

  // Level key ("w10" / "w100") implied by the display variable. Under
  // vorticity this falls back to 10 m — see windLevelFor().
  const windLevel = windLevelFor(displayVariable);

  // ── Track selection handler ────────────────────────────────────────────────
  const handleTrackSelect = useCallback(async (track: TrackSummary) => {
    setSelectedTrack(track);
    setSelectedTimestep(null);
    setTimesteps(null);
    setDetailError(null);
    setDetailLoading(true);
    setWindYearData(null); // clear stale data while loading

    try {
      // One wind file per year carries both heights, so switching the display
      // variable later needs no further fetch.
      const [yearDetails, windYear] = await Promise.all([
        loadYearDetails(track.year),
        loadWindYear(track.year), // null if wind data absent
      ]);
      const detail = getTrackDetail(yearDetails, track.id);
      setTimesteps(detail?.timesteps ?? []);
      setWindYearData(windYear);
    } catch (err) {
      setDetailError(err instanceof Error ? err.message : "");
    } finally {
      setDetailLoading(false);
    }
  }, []);

  const handleClearSelection = useCallback(() => {
    setSelectedTrack(null);
    setTimesteps(null);
    setSelectedTimestep(null);
    setDetailError(null);
    setWindYearData(null);
  }, []);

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
    <div className="flex flex-col h-screen overflow-hidden">
      <Header
        displayVariable={displayVariable}
        availableVariables={availableVariables}
        displayVariables={summaryData!.display_variables}
        onDisplayVariableChange={handleDisplayVariableChange}
      />

      <div className="flex flex-1 overflow-hidden">
        {/* ── Left sidebar ───────────────────────────────────────────────── */}
        <aside className="w-80 xl:w-96 flex-shrink-0 bg-white border-r border-gray-200 flex flex-col overflow-hidden shadow-sm">
          <FilterPanel
            summaryData={summaryData!}
            filters={filters}
            onFiltersChange={setFilters}
            filteredCount={filteredTracks.length}
            displayVariable={displayVariable}
            displayInfo={displayInfo}
            basinCollection={basinCollection}
            basinIntersections={basinIntersections}
            basinFilter={basinFilter}
            onBasinFilterChange={setBasinFilter}
          />

          {!selectedTrack && (
            <AvailableTracksList
              tracks={filteredTracks}
              onTrackSelect={handleTrackSelect}
            />
          )}

          {selectedTrack && (
            <TrackDetailPanel
              track={selectedTrack}
              timesteps={timesteps}
              selectedTimestep={selectedTimestep}
              onTimestepSelect={setSelectedTimestep}
              onClear={handleClearSelection}
              loading={detailLoading}
              error={detailError !== null ? `${t.page.detailFailed} ${detailError}`.trim() : null}
              displayVariable={displayVariable}
              displayInfo={displayInfo}
              windTrackData={windTrackData}
              windMeta={windMeta}
              windLevel={windLevel}
              windMetric={windMetric}
              onWindMetricChange={setWindMetric}
            />
          )}
        </aside>

        {/* ── Map ────────────────────────────────────────────────────────── */}
        <main className="flex-1 relative overflow-hidden">
          {partialData && (
            <div
              className="absolute top-2 left-1/2 -translate-x-1/2 z-[1000] bg-white/95 border border-gray-200 shadow-sm rounded px-3 py-1.5 text-xs text-gray-600 flex items-center gap-2"
              role="status"
            >
              <span className="w-3 h-3 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
              {t.page.partial}
            </div>
          )}
          <CycloneMap
            tracks={filteredTracks}
            selectedTrack={selectedTrack}
            timesteps={timesteps}
            selectedTimestep={selectedTimestep}
            displayVariable={displayVariable}
            displayInfo={displayInfo}
            onTrackSelect={handleTrackSelect}
            onTimestepSelect={setSelectedTimestep}
            onClearSelection={handleClearSelection}
            windTrackData={windTrackData}
            windMeta={windMeta}
            windLevel={windLevel}
            windMetric={windMetric}
            basinCollection={basinCollection}
            selectedBasins={basinFilter.selectedBasins}
          />
        </main>
      </div>
    </div>
  );
}
