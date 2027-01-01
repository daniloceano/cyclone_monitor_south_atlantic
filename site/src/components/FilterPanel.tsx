"use client";

import { useMemo, useState } from "react";
import {
  FilterState,
  SummaryData,
  BasinFilterState,
  BasinCollection,
  BasinIntersections,
  BasinFilterMode,
  DisplayVariable,
  DisplayVariableInfo,
  EMPTY_BASIN_FILTER,
  EMPTY_FILTERS,
  CPS_GROUP_COLORS,
} from "@/types/cyclone";
import {
  toggleValue,
  hasActiveFilters,
} from "@/lib/filters";
import { named, useI18n } from "@/i18n";
import type { ExplosiveData } from "@/lib/explosive";
import Explain from "./Explain";
import IntensityFilter from "./IntensityFilter";
import ModesFilter, { ModesControl } from "./analysis/ModesFilter";
import Sequence from "./Sequence";

interface FilterPanelProps {
  summaryData: SummaryData;
  filters: FilterState;
  onFiltersChange: (f: FilterState) => void;
  filteredCount: number;
  /** Active display variable and its descriptor, for the intensity section. */
  displayVariable: DisplayVariable;
  displayInfo: DisplayVariableInfo | null;
  /** Explosive cyclones; null hides the section. */
  explosive: ExplosiveData | null;
  /** Orders of the phases of life found in the data, most common first; missing hides the section. */
  sequences?: { code: string; count: number }[];
  /** El Niño / La Niña and SAM; missing hides the section. */
  modes?: ModesControl;
  // Basin filter props
  basinCollection: BasinCollection | null;
  basinIntersections: BasinIntersections | null;
  basinFilter: BasinFilterState;
  onBasinFilterChange: (f: BasinFilterState) => void;
  /** Show only the title until opened (while a cyclone is open). */
  compact: boolean;
}

export default function FilterPanel({
  summaryData,
  filters,
  onFiltersChange,
  filteredCount,
  displayVariable,
  displayInfo,
  explosive,
  sequences,
  modes,
  basinCollection,
  basinIntersections,
  basinFilter,
  onBasinFilterChange,
  compact,
}: FilterPanelProps) {
  const { t, f } = useI18n();
  type SectionKey =
    | "year" | "month" | "region" | "basin"
    | "intensity" | "type" | "explosive" | "sequence" | "modes";
  const [expanded, setExpanded] = useState<SectionKey | null>(null);
  const [openWhileCompact, setOpenWhileCompact] = useState(false);
  const showSections = !compact || openWhileCompact;

  const hasFilters = hasActiveFilters(filters);
  const explosiveCount = useMemo(
    () => (explosive ? summaryData.tracks.filter((s) => explosive.ids.has(s.id)).length : 0),
    [explosive, summaryData]
  );

  const hasBasinFilter = basinFilter.selectedBasins.length > 0;
  const hasAnyFilter = hasFilters || hasBasinFilter;

  function clearAll() {
    onFiltersChange(EMPTY_FILTERS);
    onBasinFilterChange(EMPTY_BASIN_FILTER);
  }

  function toggleCpsGroup(g: string) {
    onFiltersChange({ ...filters, cpsGroups: toggleValue(filters.cpsGroups, g) });
  }
  function toggleCpsClass(c: string) {
    onFiltersChange({ ...filters, cpsClasses: toggleValue(filters.cpsClasses, c) });
  }

  const typeBadge =
    filters.cpsGroups.length +
    filters.cpsClasses.length +
    (filters.warmSeclusionOnly ? 1 : 0);
  const intensityActive =
    filters.intensity.min !== null || filters.intensity.max !== null;

  function toggleYear(y: number) {
    onFiltersChange({ ...filters, years: toggleValue(filters.years, y) });
  }
  function toggleMonth(m: number) {
    onFiltersChange({ ...filters, months: toggleValue(filters.months, m) });
  }
  function toggleRegion(r: string) {
    onFiltersChange({ ...filters, regions: toggleValue(filters.regions, r) });
  }
  function toggleBasin(basinId: string) {
    onBasinFilterChange({
      ...basinFilter,
      selectedBasins: toggleValue(basinFilter.selectedBasins, basinId),
    });
  }
  function setBasinMode(mode: BasinFilterMode) {
    onBasinFilterChange({
      ...basinFilter,
      mode,
    });
  }
  function clearBasinFilter() {
    onBasinFilterChange(EMPTY_BASIN_FILTER);
  }

  // Data of the previous monitor have no place of the 10 m wind: only the centre counts.
  const basinHasWind = Object.values(basinIntersections?.basins ?? {}).some(
    (b) => b.stats.wind_max !== undefined
  );
  const basinMode: BasinFilterMode = basinHasWind ? basinFilter.mode : "center";

  /**
   * Dataset-wide track count for a basin under the current mode.
   *
   * These are counts across the whole catalogue, not within the currently
   * applied filter — they exist to show which basins are worth selecting.
   */
  const getBasinTrackCount = (basinId: string): number => {
    if (!basinIntersections) return 0;
    const basinData = basinIntersections.basins[basinId];
    if (!basinData) return 0;
    return basinData.stats[basinMode] ?? 0;
  };

  return (
    <div className="flex flex-col border-b border-gray-200 flex-shrink-0">
      {/* Panel header */}
      <div className="flex items-center justify-between px-3 py-2.5">
        <div>
          <h2 className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
            {t.filters.title}
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            {t.filters.visible(f.int(filteredCount))}
          </p>
        </div>
        {hasAnyFilter && (
          <button
            onClick={clearAll}
            className="text-xs text-blue-600 hover:text-blue-700 transition"
          >
            {t.filters.clearAll}
          </button>
        )}
        {compact && (
          <button
            onClick={() => setOpenWhileCompact(!openWhileCompact)}
            aria-expanded={openWhileCompact}
            className="text-xs text-gray-500 hover:text-gray-700"
          >
            {openWhileCompact ? t.panel.hide : t.panel.show}
          </button>
        )}
      </div>

      {showSections && (
        <>

      {/* Year filter */}
      <FilterSection
        title={t.filters.year}
        active={filters.years.length > 0}
        expanded={expanded === "year"}
        onToggle={() => setExpanded(expanded === "year" ? null : "year")}
        badgeCount={filters.years.length}
      >
        <div className="grid grid-cols-5 gap-1">
          {summaryData.years.map((y) => (
            <button
              key={y}
              onClick={() => toggleYear(y)}
              className={`text-xs px-1 py-0.5 rounded transition ${
                filters.years.includes(y)
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {y}
            </button>
          ))}
        </div>
      </FilterSection>

      {/* Month filter */}
      <FilterSection
        title={t.filters.month}
        active={filters.months.length > 0}
        expanded={expanded === "month"}
        onToggle={() => setExpanded(expanded === "month" ? null : "month")}
        badgeCount={filters.months.length}
      >
        <div className="grid grid-cols-4 gap-1">
          {summaryData.months.map((m) => (
            <button
              key={m}
              onClick={() => toggleMonth(m)}
              className={`text-xs px-1 py-0.5 rounded transition ${
                filters.months.includes(m)
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {f.month(m)}
            </button>
          ))}
        </div>
      </FilterSection>

      {/* Region filter */}
      <FilterSection
        title={t.filters.region}
        active={filters.regions.length > 0}
        expanded={expanded === "region"}
        onToggle={() => setExpanded(expanded === "region" ? null : "region")}
        badgeCount={filters.regions.length}
      >
        <div className="flex flex-col gap-1">
          {summaryData.regions.map((r) => (
            <button
              key={r}
              onClick={() => toggleRegion(r)}
              className={`text-xs text-left px-2 py-1 rounded transition ${
                filters.regions.includes(r)
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {named(t.data.regions, r)}
            </button>
          ))}
        </div>
      </FilterSection>

      {/* Intensity filter — always describes the ACTIVE display variable, so
          the map's colours and this control can never disagree. */}
      {displayInfo?.intensity_pdf && (
        <FilterSection
          title={t.filters.intensity(t.vars[displayInfo.field].short.toLowerCase())}
          active={intensityActive}
          expanded={expanded === "intensity"}
          onToggle={() => setExpanded(expanded === "intensity" ? null : "intensity")}
          badgeCount={intensityActive ? 1 : 0}
          maxHeightClass="max-h-none"
        >
          <IntensityFilter
            // Remounting on variable change resets the drag state along with
            // the bounds, so no handle is left sitting at a stale position.
            key={displayVariable}
            pdf={displayInfo.intensity_pdf}
            info={displayInfo}
            value={filters.intensity}
            onChange={(intensity) => onFiltersChange({ ...filters, intensity })}
            matchCount={filteredCount}
          />
        </FilterSection>
      )}

      {/* Cyclone type (CPS) filter */}
      {summaryData.cps_groups && summaryData.cps_groups.length > 0 && (
        <FilterSection
          title={t.filters.type}
          active={typeBadge > 0}
          expanded={expanded === "type"}
          onToggle={() => setExpanded(expanded === "type" ? null : "type")}
          badgeCount={typeBadge}
          maxHeightClass="max-h-72"
        >
          <div className="space-y-2">
            <p className="text-[12px] text-gray-400 leading-tight">
              {t.filters.typeNote}
            </p>

            {/* Coarse groups */}
            <div className="flex flex-col gap-1">
              {summaryData.cps_groups.map(({ group, count }) => {
                const on = filters.cpsGroups.includes(group);
                return (
                  <button
                    key={group}
                    onClick={() => toggleCpsGroup(group)}
                    className={`text-xs text-left px-2 py-1 rounded transition flex items-center justify-between ${
                      on ? "text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                    style={on ? { background: CPS_GROUP_COLORS[group] ?? "#2563eb" } : undefined}
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      <span
                        className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{ background: CPS_GROUP_COLORS[group] ?? "#9ca3af" }}
                      />
                      {named(t.data.cpsGroups, group)}
                    </span>
                    <span className={`text-[12px] ${on ? "text-white/70" : "text-gray-400"}`}>
                      {f.int(count)}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Exact phase_class codes */}
            {summaryData.cps_classes && summaryData.cps_classes.length > 0 && (
              <details className="mt-1">
                <summary className="text-[12px] text-gray-500 cursor-pointer hover:text-gray-700">
                  {t.filters.exactCodes}
                </summary>
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {summaryData.cps_classes.map(({ code, label, count }) => {
                    const on = filters.cpsClasses.includes(code);
                    return (
                      <button
                        key={code}
                        onClick={() => toggleCpsClass(code)}
                        title={t.filters.codeTip(named(t.data.cpsLabels, label), f.int(count))}
                        className={`text-[12px] px-1.5 py-0.5 rounded transition ${
                          on
                            ? "bg-blue-600 text-white"
                            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        }`}
                      >
                        {code} <span className="opacity-60">{f.int(count)}</span>
                      </button>
                    );
                  })}
                </div>
              </details>
            )}

            {/* Warm seclusion */}
            {(summaryData.warm_seclusion_count ?? 0) > 0 && (
              <label className="flex items-start gap-1.5 mt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.warmSeclusionOnly}
                  onChange={(e) =>
                    onFiltersChange({ ...filters, warmSeclusionOnly: e.target.checked })
                  }
                  className="mt-0.5"
                />
                <span className="text-[13px] text-gray-600 leading-tight">
                  {t.filters.warmOnly}{" "}
                  <span className="text-gray-400">
                    ({f.int(summaryData.warm_seclusion_count ?? 0)})
                  </span>
                  <span className="block text-[11px] text-gray-400">
                    {t.filters.warmNote}
                  </span>
                </span>
              </label>
            )}
          </div>
        </FilterSection>
      )}

      {/* Explosive cyclones: a way of growing, not a type, hence its own section */}
      {explosive && (
        <FilterSection
          title={t.filters.explosive}
          active={filters.explosiveOnly}
          expanded={expanded === "explosive"}
          onToggle={() => setExpanded(expanded === "explosive" ? null : "explosive")}
          badgeCount={filters.explosiveOnly ? 1 : 0}
          maxHeightClass="max-h-96"
        >
          <label className="flex items-start gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.explosiveOnly}
              onChange={(e) => onFiltersChange({ ...filters, explosiveOnly: e.target.checked })}
              className="mt-0.5"
              data-testid="filter-explosive"
            />
            <span className="text-[13px] text-gray-600 leading-tight">
              {t.filters.explosiveOnly}{" "}
              <span className="text-gray-400">({f.int(explosiveCount)})</span>
              <span className="block text-[11px] text-gray-400">{t.filters.explosiveNote}</span>
            </span>
          </label>
          <Explain topic="explosive" className="mt-2" />
        </FilterSection>
      )}

      {sequences && (
        <FilterSection
          title={t.filters.sequence}
          active={filters.sequences.length > 0}
          expanded={expanded === "sequence"}
          onToggle={() => setExpanded(expanded === "sequence" ? null : "sequence")}
          badgeCount={filters.sequences.length}
          maxHeightClass="max-h-80"
        >
          <p className="text-[12px] text-gray-400 leading-tight mb-1.5">{t.filters.sequenceNote}</p>
          <div className="flex flex-col gap-1">
            {sequences.map(({ code, count }) => {
              const on = filters.sequences.includes(code);
              return (
                <button
                  key={code}
                  aria-pressed={on}
                  data-testid={`sequence-${code}`}
                  onClick={() => onFiltersChange({ ...filters, sequences: toggleValue(filters.sequences, code) })}
                  className={`text-xs px-2 py-1 rounded transition flex items-center justify-between gap-2 ${
                    on ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  <Sequence code={code} wrap />
                  <span className={on ? "text-white/80" : "text-gray-400"}>{f.int(count)}</span>
                </button>
              );
            })}
          </div>
        </FilterSection>
      )}

      {modes && (
        <FilterSection
          title={t.filters.modes.title}
          active={filters.modes.length > 0}
          expanded={expanded === "modes"}
          onToggle={() => setExpanded(expanded === "modes" ? null : "modes")}
          badgeCount={filters.modes.length}
          maxHeightClass="max-h-none"
        >
          <ModesFilter value={filters.modes} onChange={(x) => onFiltersChange({ ...filters, modes: x })} control={modes} />
        </FilterSection>
      )}

      {/* Basin filter */}
      {basinCollection && (
        <FilterSection
          title={t.filters.basin}
          active={hasBasinFilter}
          expanded={expanded === "basin"}
          onToggle={() => setExpanded(expanded === "basin" ? null : "basin")}
          badgeCount={basinFilter.selectedBasins.length}
        >
          <div className="space-y-2">
            {/* Filter mode selector */}
            {basinHasWind && (
            <div className="flex items-center gap-1 mb-2">
              <span className="text-xs text-gray-500 mr-1">{t.filters.filterBy}</span>
              {(["any", "center", "wind_max"] as BasinFilterMode[]).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setBasinMode(mode)}
                  className={`text-[12px] px-1.5 py-0.5 rounded transition ${
                    basinMode === mode
                      ? "bg-teal-600 text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                  title={t.filters.basinModeTip[mode]}
                >
                  {t.filters.basinMode[mode]}
                </button>
              ))}
            </div>
            )}

            {/* Clear basin filter */}
            {hasBasinFilter && (
              <button
                onClick={clearBasinFilter}
                className="text-[12px] text-teal-600 hover:text-teal-700 mb-1"
              >
                {t.filters.clearBasin}
              </button>
            )}

            {/* Basin list */}
            <div className="flex flex-col gap-1 max-h-48 overflow-y-auto custom-scrollbar">
              {basinCollection.features
                .filter((basin) => {
                  // Only show basins that have tracks (for selected mode)
                  const count = getBasinTrackCount(basin.id);
                  return count > 0;
                })
                .sort((a, b) => {
                  // Sort by track count descending
                  return getBasinTrackCount(b.id) - getBasinTrackCount(a.id);
                })
                .map((basin) => {
                  const isSelected = basinFilter.selectedBasins.includes(basin.id);
                  const trackCount = getBasinTrackCount(basin.id);
                  return (
                    <button
                      key={basin.id}
                      onClick={() => toggleBasin(basin.id)}
                      className={`text-xs text-left px-2 py-1.5 rounded transition flex items-center justify-between ${
                        isSelected
                          ? "bg-teal-600 text-white"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}
                    >
                      <span className="truncate mr-2">{basin.properties.display_name}</span>
                      <span className={`text-[12px] ${isSelected ? "text-teal-200" : "text-gray-400"}`}>
                        {f.int(trackCount)}
                      </span>
                    </button>
                  );
                })}
            </div>

            {/* Info text */}
            <p className="text-[12px] text-gray-400 mt-1">
              {t.filters.basinInfo[basinMode]}
            </p>
          </div>
        </FilterSection>
      )}
        </>
      )}
    </div>
  );
}

// ── Sub-component: collapsible filter section ─────────────────────────────────
interface FilterSectionProps {
  title: string;
  active: boolean;
  expanded: boolean;
  onToggle: () => void;
  badgeCount: number;
  /** Tailwind max-height for the expanded body. Sections whose content is taller
   *  than the default (charts, long lists) override it so nothing is clipped. */
  maxHeightClass?: string;
  children: React.ReactNode;
}

function FilterSection({
  title,
  active,
  expanded,
  onToggle,
  badgeCount,
  maxHeightClass = "max-h-40",
  children,
}: FilterSectionProps) {
  return (
    <div className="border-t border-gray-200">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-3 py-2 hover:bg-gray-50 transition"
      >
        <span className={`text-xs font-medium ${active ? "text-blue-600" : "text-gray-500"}`}>
          {title}
        </span>
        <div className="flex items-center gap-1.5">
          {badgeCount > 0 && (
            <span className="text-xs bg-blue-600 text-white rounded-full px-1.5 py-0 leading-4">
              {badgeCount}
            </span>
          )}
          <svg
            viewBox="0 0 16 16"
            fill="currentColor"
            className={`w-3 h-3 text-gray-400 transition-transform ${expanded ? "rotate-180" : ""}`}
          >
            <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" />
          </svg>
        </div>
      </button>

      {expanded && (
        <div className={`px-3 pb-2.5 custom-scrollbar ${maxHeightClass} overflow-y-auto`}>
          {children}
        </div>
      )}
    </div>
  );
}
