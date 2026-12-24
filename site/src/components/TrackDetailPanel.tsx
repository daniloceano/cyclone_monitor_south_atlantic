"use client";

import { useState } from "react";
import {
  TrackSummary,
  Timestep,
  PHASE_COLORS,
  DisplayVariable,
  DisplayVariableInfo,
  WindTimestepEntry,
  WindMeta,
  WindMetric,
  WindLevelKey,
  WindQArray,
} from "@/types/cyclone";
import { named, useI18n } from "@/i18n";
import { quantileRank, getWindColor, windBands } from "@/lib/colors";
import {
  GRID_KEYS,
  QUADRANT_DISPLAY,
  globalQuadrant,
  quadrantDistance,
} from "@/lib/windQuadrants";
import dynamic from "next/dynamic";
import Explain from "./Explain";
import type { ExplosiveData } from "@/lib/explosive";
import { useSatelliteEntries } from "@/lib/useSatellite";

// Dynamic imports for chart components (client-side only, no SSR)
const LECTimeSeries = dynamic(() => import("./LECTimeSeries"), { ssr: false });
const LECBoxDiagram = dynamic(() => import("./LECBoxDiagram"), { ssr: false });
const VorticityTimeSeries = dynamic(() => import("./VorticityTimeSeries"), { ssr: false });
const HartPhaseDiagram = dynamic(() => import("./HartPhaseDiagram"), { ssr: false });

interface TrackDetailPanelProps {
  track: TrackSummary;
  timesteps: Timestep[] | null;
  selectedTimestep: Timestep | null;
  onTimestepSelect: (ts: Timestep | null) => void;
  onClear: () => void;
  loading: boolean;
  error: string | null;
  /** Active display variable and its descriptor. */
  displayVariable: DisplayVariable;
  displayInfo: DisplayVariableInfo | null;
  /** Explosive cyclones; null hides the topic. */
  explosive: ExplosiveData | null;
  // Wind data for this track (keyed by ISO timestamp), all heights
  windTrackData: Record<string, WindTimestepEntry> | null;
  windMeta: WindMeta | null;
  /** Height to report, derived from displayVariable — never independent. */
  windLevel: WindLevelKey;
  windMetric: WindMetric;
  onWindMetricChange: (m: WindMetric) => void;
}

export default function TrackDetailPanel({
  track,
  timesteps,
  selectedTimestep,
  onTimestepSelect,
  onClear,
  loading,
  error,
  displayVariable,
  displayInfo,
  explosive,
  windTrackData,
  windMeta,
  windLevel,
  windMetric,
  onWindMetricChange,
}: TrackDetailPanelProps) {
  const { t, f } = useI18n();
  const trackIdStr = String(track.id);
  const [showLECCharts, setShowLECCharts] = useState(false);
  const [lecTab, setLecTab] = useState<"timeseries" | "boxdiagram">("timeseries");
  const [showCPS, setShowCPS] = useState(false);

  // Count timesteps that carry LEC data
  const lecCount = timesteps?.filter((s) => s.Kz !== undefined).length ?? 0;
  // Count timesteps carrying phase-space parameters, and how many were computed
  const cpsCount = timesteps?.filter((s) => s.cps_B !== undefined).length ?? 0;
  const cpsOriginalCount = timesteps?.filter((s) => s.cps_original === true).length ?? 0;
  // Life-cycle phases: CycloPhaser run by the catalogue for every cyclone (CM-05).
  const phaseCount = timesteps?.filter((s) => s.phase !== undefined).length ?? 0;
  const deepening = explosive?.of(track);
  const originParts = [
    track.genesis_on_continent ? t.panel.originContinent : null,
    track.touches_south_atlantic ? t.panel.originOcean : null,
  ].filter(Boolean);

  const rank = displayInfo
    ? quantileRank(track[displayInfo.field], displayInfo.quantile_thresholds)
    : null;

  // Wind at the ACTIVE height only. Every wind number in this panel comes from
  // here, so the panel can never show a height other than the one the display
  // selector names.
  const levelKey = windLevel === "w100" ? "wind100" : "wind10";
  const levelMeta = windMeta?.levels?.[levelKey] ?? null;
  const levelLabel = t.wind.names[windLevel];

  const windEntryAll =
    selectedTimestep && windTrackData
      ? (windTrackData[selectedTimestep.date] ?? null)
      : null;
  const w100Entry = windEntryAll?.[windLevel] ?? null;

  return (
    <div className="flex flex-col flex-1 md:overflow-hidden border-t border-gray-200">
      {/* ── Panel header ──────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-3 py-2.5 flex-shrink-0 bg-orange-50 border-b border-orange-100">
        <div>
          <h2 className="text-xs font-semibold text-orange-700 uppercase tracking-wide">
            {t.panel.selected}
          </h2>
          <p className="text-xs text-gray-500 font-mono mt-0.5">#{trackIdStr}</p>
        </div>
        <button
          onClick={onClear}
          className="text-xs text-gray-400 hover:text-gray-600 transition px-1.5 py-0.5 rounded hover:bg-orange-100"
          title={t.panel.clearTip}
        >
          {t.panel.clear}
        </button>
      </div>

      <div className="flex-1 md:overflow-y-auto custom-scrollbar px-3 pb-4 space-y-3 pt-2">
        {/* ── Track summary ─────────────────────────────────────────────── */}
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-2.5 space-y-1.5">
          <InfoRow label={t.panel.genesis} value={f.datetime(track.start)} />
          <InfoRow
            label={t.panel.genesisLoc}
            value={`${f.lat(track.genesis_lat)}, ${f.lon(track.genesis_lon)}`}
          />
          <InfoRow label={t.panel.region} value={track.genesis_region ? named(t.data.regions, track.genesis_region) : "—"} highlight />
          {originParts.length > 0 && (
            <InfoRow label={t.panel.catalogue} value={originParts.join("; ")} />
          )}
          <InfoRow label={t.panel.lysis} value={f.datetime(track.end)} />
          <InfoRow
            label={t.panel.lysisLoc}
            value={`${f.lat(track.lysis_lat)}, ${f.lon(track.lysis_lon)}`}
          />
          <InfoRow label={t.panel.duration} value={f.duration(track.duration_h)} />
          <InfoRow label={t.panel.genesisMonth} value={f.month(track.month)} />
          {track.cps_label && (
            <InfoRow
              label={t.panel.structure}
              value={`${named(t.data.cpsLabels, track.cps_label)}${track.cps_seq ? ` · ${track.cps_seq}` : ""}`}
              highlight
            />
          )}
          {(deepening === "no" || deepening === "unknown") && (
            <InfoRow label={t.panel.explosive} value={t.panel.explosiveValue[deepening]} />
          )}
          {track.warm_seclusion && (
            <p className="text-[12px] text-amber-700 bg-amber-50 border border-amber-200 rounded px-1.5 py-1 leading-tight">
              {t.panel.warmSeclusion}
            </p>
          )}
        </div>

        {/* ── Explosive deepening (front CM-08) ─────────────────────────── */}
        {deepening && typeof deepening === "object" && (
          <div
            className="bg-red-50 border border-red-200 rounded-lg p-2.5 space-y-1.5"
            data-testid="explosive"
          >
            <p className="text-xs font-semibold text-red-800">{t.panel.explosive}</p>
            <p className="text-xs text-red-900 leading-tight">
              {t.panel.explosiveRate(f.num(deepening.rate, 1))}
            </p>
            <InfoRow label={t.panel.explosiveFrom} value={f.datetime(deepening.start)} />
            <InfoRow label={t.panel.explosiveTo} value={f.datetime(deepening.end)} />
            {timesteps?.some((s) => s.date === deepening.middle) && (
              <button
                onClick={() =>
                  onTimestepSelect(timesteps.find((s) => s.date === deepening.middle) ?? null)
                }
                className="text-xs text-blue-700 hover:underline"
              >
                {t.panel.explosiveGo}
              </button>
            )}
            <Explain topic="explosive" />
          </div>
        )}

        {/* ── Intensity ─────────────────────────────────────────────────── */}
        {/* Every variable is listed, with the active one marked, so the panel
            answers "how intense is this cyclone?" without forcing the user to
            flip the display selector to find out. The rank is computed from the
            active variable's thresholds — the same ones that colour the map. */}
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-2.5 space-y-1.5">
          <p className="text-xs font-semibold text-gray-700 mb-1">{t.panel.peak}</p>

          <InfoRow
            label={t.vars.max_vor42.label}
            value={f.vorticity(track.max_vor42)}
            highlight={displayVariable === "vor42"}
          />
          <InfoRow
            label={t.vars.max_wind10.label}
            value={f.value(track.max_wind10, { unit: "m s⁻¹", decimals: 2 })}
            highlight={displayVariable === "wind10"}
          />
          <InfoRow
            label={t.vars.max_wind100.label}
            value={f.value(track.max_wind100, { unit: "m s⁻¹", decimals: 2 })}
            highlight={displayVariable === "wind100"}
          />

          {displayInfo && (
            <InfoRow
              label={t.panel.rank(t.vars[displayInfo.field].short.toLowerCase())}
              value={rank ? t.rank[rank] : "—"}
              highlight={rank === "top 5%" || rank === "top 10%"}
            />
          )}

          <p className="text-xs text-gray-400 mt-1 leading-tight">
            {t.panel.peakNote(f.int(displayInfo?.n ?? 0))}
          </p>
          <Explain topic="peak" />
        </div>

        {/* ── Data availability (catalogue rebuild, front CM-04) ───────── */}
        {timesteps && (lecCount === 0 || phaseCount === 0 || track.old_id === undefined) && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-2.5 text-xs text-amber-900 space-y-1">
            <p className="font-semibold">{t.panel.rebuilding}</p>
            {lecCount === 0 && (
              <p>{t.panel.noLec}</p>
            )}
            {phaseCount === 0 && <p>{t.panel.noPhases}</p>}
            {track.old_id === undefined && (
              <p>{t.panel.noWindCps}</p>
            )}
          </div>
        )}

        {/* ── Phase legend ──────────────────────────────────────────────── */}
        {phaseCount > 0 && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-2.5">
          <p className="text-xs font-semibold text-gray-700 mb-1.5">{t.panel.phases}</p>
          <div className="flex flex-wrap gap-x-3 gap-y-1">
            {Object.entries(t.phases).map(([key, label]) => (
              <div key={key} className="flex items-center gap-1">
                <span
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ background: PHASE_COLORS[key] }}
                />
                <span className="text-xs text-gray-600">{label}</span>
              </div>
            ))}
          </div>
          <Explain topic="phases" className="mt-1.5" />
        </div>
        )}

        {/* ── Vorticity Time Series ───────────────────────────────────────── */}
        {timesteps && timesteps.length > 0 && !loading && (
          <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-2.5">
            <p className="text-xs font-semibold text-indigo-700 mb-2">
              {t.panel.vorticitySeries}
            </p>
            <Explain topic="vorticity" className="mb-2" />
            <VorticityTimeSeries
              timesteps={timesteps}
              selectedTimestep={selectedTimestep}
              onTimestepSelect={(ts) => onTimestepSelect(ts)}
            />
          </div>
        )}

        {/* ── Loading / error ────────────────────────────────────────────── */}
        {loading && (
          <div className="flex items-center gap-2 text-xs text-gray-500 py-2">
            <div className="w-3 h-3 border border-blue-500 border-t-transparent rounded-full animate-spin" />
            {t.panel.loading}
          </div>
        )}

        {error && (
          <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-2 py-1.5">
            {error}
          </p>
        )}

        {/* ── Timestep navigator (slider + prev/next) ──────────────────────── */}
        {timesteps && !loading && (
          <TimestepNavigator
            timesteps={timesteps}
            selectedTimestep={selectedTimestep}
            onSelect={onTimestepSelect}
            lecCount={lecCount}
          />
        )}

        {/* ── Satellite images (front CM-05) ──────────────────────────────── */}
        {timesteps && timesteps.length > 0 && !loading && (
          <SatelliteNote trackId={track.id} year={track.year} />
        )}

        {/* ── Wind section ───────────────────────────────────────────────── */}
        {timesteps && !loading && levelMeta && (
          <WindSection
            selectedTimestep={selectedTimestep}
            entry={w100Entry}
            levelLabel={levelLabel}
            shape={windLevel === "w100" ? "square" : "circle"}
            globalMaxForMetric={(m) =>
              m === "max" ? levelMeta.max_global_max : levelMeta.p99_global_max
            }
            metric={windMetric}
            onMetricChange={onWindMetricChange}
          />
        )}

        {/* ── Cyclone Phase Space Section ────────────────────────────────── */}
        {timesteps && cpsCount > 0 && (
          <div className="bg-fuchsia-50 border border-fuchsia-200 rounded-lg overflow-hidden">
            <button
              onClick={() => setShowCPS(!showCPS)}
              className="w-full flex items-center justify-between px-3 py-2 text-left hover:bg-fuchsia-100 transition"
            >
              <span className="text-xs font-semibold text-fuchsia-800">
                {t.panel.cps}
              </span>
              <span className="text-fuchsia-600 text-xs">
                {showCPS ? t.panel.hide : t.panel.show}
              </span>
            </button>

            {showCPS && (
              <div className="px-3 pb-3 space-y-2">
                <Explain topic="cps" />
                <div className="bg-white rounded-lg p-2 border border-fuchsia-100">
                  <HartPhaseDiagram
                    timesteps={timesteps}
                    selectedTimestep={selectedTimestep}
                    onTimestepSelect={(p) => onTimestepSelect(timesteps.find((ts) => ts.date === p.date) ?? null)}
                  />
                </div>
                <p className="text-[12px] text-fuchsia-700 leading-tight">
                  {t.panel.cpsCaption(
                    f.int(cpsCount),
                    cpsOriginalCount > 0 ? f.int(cpsOriginalCount) : null
                  )}
                </p>
              </div>
            )}
          </div>
        )}

        {/* ── LEC Charts Section ─────────────────────────────────────────── */}
        {timesteps && lecCount > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg overflow-hidden">
            <button
              onClick={() => setShowLECCharts(!showLECCharts)}
              className="w-full flex items-center justify-between px-3 py-2 text-left hover:bg-blue-100 transition"
            >
              <span className="text-xs font-semibold text-blue-700">
                {t.panel.lecCharts}
              </span>
              <span className="text-blue-500 text-xs">
                {showLECCharts ? t.panel.hide : t.panel.show}
              </span>
            </button>

            {showLECCharts && (
              <div className="px-3 pb-3 space-y-3">
                <Explain topic="lec" />
                {/* Tab selector */}
                <div className="flex gap-1 border-b border-blue-200 pb-2">
                  <button
                    onClick={() => setLecTab("timeseries")}
                    className={`px-2 py-1 text-xs rounded-t transition ${
                      lecTab === "timeseries"
                        ? "bg-white text-blue-700 font-medium border border-b-white border-blue-200 -mb-[1px]"
                        : "text-blue-500 hover:text-blue-700"
                    }`}
                  >
                    {t.panel.lecSeries}
                  </button>
                  <button
                    onClick={() => setLecTab("boxdiagram")}
                    className={`px-2 py-1 text-xs rounded-t transition ${
                      lecTab === "boxdiagram"
                        ? "bg-white text-blue-700 font-medium border border-b-white border-blue-200 -mb-[1px]"
                        : "text-blue-500 hover:text-blue-700"
                    }`}
                  >
                    {t.panel.lecBox}
                  </button>
                </div>

                {/* Chart content */}
                <div className="bg-white rounded-lg p-2 border border-blue-100">
                  {lecTab === "timeseries" ? (
                    <LECTimeSeries timesteps={timesteps} />
                  ) : (
                    <LECBoxDiagram timesteps={timesteps} />
                  )}
                </div>

                <p className="text-xs text-blue-600 leading-tight">
                  {t.panel.lecCaption}
                </p>
              </div>
            )}
          </div>
        )}

        {/* ── Selected timestep detail ──────────────────────────────────── */}
        {selectedTimestep && (
          <TimestepDetail
            ts={selectedTimestep}
            entry={w100Entry}
            levelLabel={levelLabel}
            metric={windMetric}
          />
        )}
      </div>
    </div>
  );
}

// ── Timestep navigator ────────────────────────────────────────────────────────

interface TimestepNavigatorProps {
  timesteps: import("@/types/cyclone").Timestep[];
  selectedTimestep: import("@/types/cyclone").Timestep | null;
  onSelect: (ts: import("@/types/cyclone").Timestep | null) => void;
  lecCount: number;
}

function TimestepNavigator({ timesteps, selectedTimestep, onSelect, lecCount }: TimestepNavigatorProps) {
  const { t, f } = useI18n();
  const n = timesteps.length;

  // Index of the currently selected timestep (-1 = none)
  const idx = selectedTimestep
    ? timesteps.findIndex(
        (ts) => ts.date === selectedTimestep.date && ts.lon === selectedTimestep.lon
      )
    : -1;

  // Slider display value: use the found index, default to 0 when unset
  const sliderVal = idx >= 0 ? idx : 0;

  // Build a CSS linear-gradient coloring each segment by lifecycle phase
  const trackGradient =
    n <= 1
      ? ((timesteps[0]?.phase && PHASE_COLORS[timesteps[0].phase]) || "#94a3b8")
      : `linear-gradient(to right, ${timesteps
          .map((ts, i) => {
            const pct = ((i / (n - 1)) * 100).toFixed(1);
            return `${(ts.phase && PHASE_COLORS[ts.phase]) || "#94a3b8"} ${pct}%`;
          })
          .join(", ")})`;

  const goTo = (newIdx: number) => onSelect(timesteps[newIdx]);
  const canPrev = idx > 0;
  const canNext = idx < n - 1;

  // Thumb color follows the current phase (or neutral when nothing selected)
  const thumbColor =
    idx >= 0 ? ((timesteps[idx].phase && PHASE_COLORS[timesteps[idx].phase!]) || "#94a3b8") : "#cbd5e1";

  return (
    <div className="space-y-1.5">
      {/* ── Count row ───────────────────────────────────────────────── */}
      <div className="flex items-center justify-between text-xs text-gray-400">
        <span>
          {t.steps.count(f.int(n))}
          {lecCount > 0 && (
            <>
              {" · "}
              <span className="text-blue-600 font-medium">{lecCount}</span> {t.steps.withLec}
            </>
          )}
        </span>
        {idx >= 0 && (
          <span className="font-mono text-gray-500">
            {idx + 1} / {n}
          </span>
        )}
      </div>

      {/* ── Slider + prev/next row ───────────────────────────────────── */}
      <div className="flex items-center gap-2">
        {/* Prev button */}
        <button
          onClick={() => goTo(idx <= 0 ? 0 : idx - 1)}
          disabled={!canPrev}
          className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center border transition
            disabled:opacity-30 disabled:cursor-not-allowed
            enabled:hover:bg-orange-50 enabled:hover:border-orange-300 enabled:active:bg-orange-100
            border-gray-300 text-gray-600 text-base leading-none"
          title={t.steps.prev}
          aria-label={t.steps.prev}
        >
          ‹
        </button>

        {/* Slider track */}
        <div className="relative flex-1 py-1">
          <input
            type="range"
            min={0}
            max={n - 1}
            step={1}
            value={sliderVal}
            onChange={(e) => goTo(parseInt(e.target.value))}
            className="timestep-slider w-full cursor-pointer"
            style={
              {
                "--track-bg": trackGradient,
                "--thumb-color": thumbColor,
              } as React.CSSProperties
            }
            aria-label={t.steps.slider}
          />
        </div>

        {/* Next button */}
        <button
          onClick={() => goTo(idx < 0 ? 0 : Math.min(idx + 1, n - 1))}
          disabled={canNext === false && idx >= 0}
          className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center border transition
            disabled:opacity-30 disabled:cursor-not-allowed
            enabled:hover:bg-orange-50 enabled:hover:border-orange-300 enabled:active:bg-orange-100
            border-gray-300 text-gray-600 text-base leading-none"
          title={t.steps.next}
          aria-label={t.steps.next}
        >
          ›
        </button>
      </div>

      {/* ── Selected timestep info card ──────────────────────────────── */}
      {selectedTimestep ? (
        <div className="p-2 bg-orange-50 rounded-lg border border-orange-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs min-w-0">
              <span
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ background: selectedTimestep.phase ? PHASE_COLORS[selectedTimestep.phase] : "#94a3b8" }}
              />
              <span className="font-medium text-orange-800 truncate">
                {selectedTimestep.phase ? t.phases[selectedTimestep.phase] : t.steps.phaseMissing}
              </span>
              <span className="text-gray-500 flex-shrink-0">·</span>
              <span className="text-gray-600 font-mono text-[13px] flex-shrink-0">
                {f.datetime(selectedTimestep.date)}
              </span>
            </div>
            <button
              onClick={() => onSelect(null)}
              className="ml-2 px-2 py-1 text-xs bg-orange-100 hover:bg-orange-200 text-orange-700 rounded transition flex-shrink-0"
              title={t.steps.backTip}
            >
              {t.steps.back}
            </button>
          </div>
          <div className="mt-1.5 grid grid-cols-2 gap-x-4 gap-y-0.5 text-xs text-gray-600">
            <span>Lat: {f.lat(selectedTimestep.lat)}</span>
            <span>Lon: {f.lon(selectedTimestep.lon)}</span>
            <span>ζ: {f.num(selectedTimestep.vor42, 2)}</span>
            {selectedTimestep.Kz !== undefined && (
              <span className="text-blue-600">{t.steps.lecAvailable}</span>
            )}
          </div>
        </div>
      ) : (
        <p className="text-[13px] text-gray-400 italic text-center">
          {t.steps.hint}
        </p>
      )}

      {/* ── LEC legend ──────────────────────────────────────────────── */}
      {lecCount > 0 && (
        <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-gray-400">
          <span className="flex items-center gap-1">
            <span className="font-bold">●</span> {t.steps.lecOriginal}
          </span>
          <span className="flex items-center gap-1">
            <span className="font-bold">○</span> {t.steps.lecInterpolated}
          </span>
        </div>
      )}
    </div>
  );
}

// ── Wind section ────────────────────────────────────────────────────────────

/**
 * Per-quadrant wind statistics for the selected timestep.
 *
 * Reports BOTH max and p99 — the MAX/P99 toggle switches which is shown, and
 * both remain available. That the intensity filter uses only `max` is a
 * separate decision about classifying a whole track; it is no reason to hide
 * the percentile here, where the question is what the wind field looked like.
 *
 * The height is not selectable in this panel: it follows the display variable,
 * so the heading and the numbers cannot disagree.
 */
interface WindSectionProps {
  selectedTimestep: Timestep | null;
  entry: WindLevelEntryOrNull;
  levelLabel: string;
  /** Marker geometry for this height, echoed in the header. */
  shape: "circle" | "square";
  globalMaxForMetric: (m: WindMetric) => number;
  metric: WindMetric;
  onMetricChange: (m: WindMetric) => void;
}

type WindLevelEntryOrNull = { max: WindMetricEntryT | null; p99: WindMetricEntryT | null } | null;
type WindMetricEntryT = NonNullable<
  NonNullable<WindTimestepEntry["w10"]>["max"]
>;

function WindSection({
  selectedTimestep,
  entry,
  levelLabel,
  shape,
  globalMaxForMetric,
  metric,
  onMetricChange,
}: WindSectionProps) {
  const metricData = entry ? (metric === "max" ? entry.max : entry.p99) : null;
  const { t, f } = useI18n();
  const globalMax = globalMaxForMetric(metric);
  // Recomputed from the values; the source stores it as a label, and the two
  // agree exactly (verified over 74,242 timestep-metric comparisons).
  const gq = globalQuadrant(metricData);

  return (
    <div className="bg-emerald-50 border border-emerald-200 rounded-lg overflow-hidden">
      {/* Header row */}
      <div className="flex items-center justify-between px-3 py-2 bg-emerald-50 border-b border-emerald-100">
        <span className="text-xs font-semibold text-emerald-800 flex items-center gap-1.5">
          🌬️ {levelLabel}
          {/* The marker geometry used for this height on the map */}
          <span
            className="inline-block border border-emerald-400 bg-emerald-200"
            style={{ width: 8, height: 8, borderRadius: shape === "circle" ? "50%" : 2 }}
            title={t.wind.shownAs[shape]}
          />
        </span>

        {/* Metric toggle */}
        <div className="flex gap-0.5 bg-white border border-emerald-200 rounded-md p-0.5">
          <button
            onClick={() => onMetricChange("max")}
            className={`px-2 py-0.5 text-[12px] font-semibold rounded transition ${
              metric === "max"
                ? "bg-emerald-600 text-white"
                : "text-emerald-700 hover:bg-emerald-50"
            }`}
          >
            MAX
          </button>
          <button
            onClick={() => onMetricChange("p99")}
            className={`px-2 py-0.5 text-[12px] font-semibold rounded transition ${
              metric === "p99"
                ? "bg-emerald-600 text-white"
                : "text-emerald-700 hover:bg-emerald-50"
            }`}
          >
            P99
          </button>
        </div>
      </div>
      <Explain topic="wind" className="px-3 pt-2" />

      <div className="px-3 py-2 space-y-2">
        {/* Metric description */}
        <p className="text-[12px] text-emerald-700 leading-tight">
          {t.wind.desc[metric](levelLabel)}
        </p>

        {!selectedTimestep ? (
          <p className="text-xs text-gray-400 italic py-1">
            {t.wind.select}
          </p>
        ) : !entry || (entry.max === null && entry.p99 === null) ? (
          <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded px-2 py-1.5">
            {t.wind.noData(levelLabel)}
          </p>
        ) : !metricData ? (
          <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded px-2 py-1.5">
            {t.wind.noMetric(metric === "max" ? "max" : "P99")}
          </p>
        ) : (
          <>
            {/* Quadrant grid — GRID_KEYS iterates dataset keys in geographic
                display order: SW→NW(top-left), SE→NE(top-right),
                NW→SW(bottom-left), NE→SE(bottom-right). */}
            <div className="grid grid-cols-2 gap-1.5">
              {GRID_KEYS.map((qd) => {
                const q: WindQArray | null = metricData[qd];
                const isGlobal = gq === qd;
                const geoLabel = t.quadrants[QUADRANT_DISPLAY[qd]];
                if (!q) {
                  return (
                    <div key={qd} className="bg-white border border-gray-200 rounded-md px-2 py-1.5 opacity-50">
                      <div className="flex items-center gap-1 mb-0.5">
                        <span className="text-[12px] font-bold text-gray-500">{geoLabel}</span>
                      </div>
                      <span className="text-[12px] text-gray-400">—</span>
                    </div>
                  );
                }
                const [dLon, dLat, qVal] = q;
                if (qVal == null) return null;
                // Euclidean degrees, exactly as the source defines it.
                const qDist = quadrantDistance(q);
                const color = getWindColor(qVal, globalMax);
                return (
                  <div
                    key={qd}
                    className={`bg-white rounded-md px-2 py-1.5 border ${
                      isGlobal ? "border-emerald-400 ring-1 ring-emerald-300" : "border-gray-200"
                    }`}
                  >
                    <div className="flex items-center gap-1 mb-0.5">
                      <span
                        className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{ background: color, border: "1px solid #e5e7eb" }}
                      />
                      <span className="text-[12px] font-bold text-gray-700">{geoLabel}</span>
                      {isGlobal && (
                        <span className="text-[11px] text-emerald-600 font-semibold">★</span>
                      )}
                    </div>
                    <div className="text-[13px] font-semibold text-gray-900">
                      {f.num(qVal, 2)} <span className="text-[11px] font-normal text-gray-500">m s⁻¹</span>
                    </div>
                    {qDist != null && (
                      <div className="text-[11px] text-gray-500">{t.wind.dist}: {f.num(qDist, 2)}°</div>
                    )}
                    {dLon != null && dLat != null && (
                      <div className="text-[11px] text-gray-400 leading-tight">
                        Δ{f.num(dLon, 2)}°, Δ{f.num(dLat, 2)}°
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Global quad note */}
            {gq && (
              <p className="text-[12px] text-gray-500 leading-tight">
                {t.wind.largestIn(
                  <span className="font-semibold text-emerald-700">
                    {t.quadrants[QUADRANT_DISPLAY[gq]]}
                  </span>,
                  f.num(globalMax, 1),
                  levelLabel
                )}
              </p>
            )}

            {/* Mini color scale */}
            <MiniColorScale globalMax={globalMax} />
          </>
        )}
      </div>
    </div>
  );
}

// ── Mini color scale for the panel ────────────────────────────────────────────

function MiniColorScale({ globalMax }: { globalMax: number }) {
  // Same nine bands as the map legend (see windBands in lib/colors).
  const bands = windBands(globalMax);
  return (
    <div className="mt-1">
      <div className="flex h-2 rounded-sm overflow-hidden border border-gray-200">
        {bands.map((b) => (
          <div key={b.name} className="flex-1" style={{ backgroundColor: b.color }} />
        ))}
      </div>
      <div className="relative h-3 mt-0.5">
        {bands.map((b, i) => (
          <span
            key={b.name}
            className="absolute text-[11px] text-gray-400 leading-none"
            style={{
              left: `${(i / bands.length) * 100}%`,
              transform: i === 0 ? undefined : "translateX(-50%)",
            }}
          >
            {i % 2 === 0 ? String(b.lower) : ""}
          </span>
        ))}
      </div>
      <p className="text-[11px] text-gray-400 text-right mt-0.5">m s⁻¹</p>
    </div>
  );
}

// ── Timestep detail card ───────────────────────────────────────────────────────
interface TimestepDetailProps {
  ts: Timestep;
  /** Wind data at the ACTIVE height only. */
  entry: WindLevelEntryOrNull;
  levelLabel: string;
  metric: WindMetric;
}

function TimestepDetail({ ts, entry, levelLabel, metric }: TimestepDetailProps) {
  const { t, f } = useI18n();
  const hasEnergetics =
    ts.Az  !== undefined || ts.Ae  !== undefined ||
    ts.Kz  !== undefined || ts.Ke  !== undefined;

  const fJ  = (v: number | undefined) => v !== undefined ? `${f.num(v, 0)} J m⁻²` : "—";
  const fW  = (v: number | undefined) => v !== undefined ? `${f.num(v, 3)} W m⁻²` : "—";

  // Wind at the active height, for the selected statistic.
  const metricData = entry ? (metric === "max" ? entry.max : entry.p99) : null;
  const metricLabel = t.wind.metricLong[metric];
  const gq = globalQuadrant(metricData);

  // Format wind value
  const fWind = (v: number | undefined) => v !== undefined ? `${f.num(v, 1)} m s⁻¹` : "—";
  // Distance is stored as angular distance in degrees, not km
  const fDist = (v: number | undefined) => v !== undefined ? `${f.num(v, 2)}°` : "—";
  const fDelta = (v: number | undefined) => v !== undefined ? `${v > 0 ? "+" : ""}${f.num(v, 2)}°` : "—";

  return (
    <div className="bg-white border border-orange-200 rounded-lg p-2.5 space-y-1.5 shadow-sm">
      <p className="text-xs font-semibold text-orange-700 mb-1">{t.detail.title}</p>
      <InfoRow label={t.detail.datetime} value={f.datetime(ts.date)} />
      <InfoRow label={t.detail.position} value={`${f.lat(ts.lat)}, ${f.lon(ts.lon)}`} />
      <InfoRow label={t.detail.phase} value={ts.phase ? (t.phases[ts.phase] ?? ts.phase) : "—"} highlight />
      <InfoRow label={t.detail.vorticity} value={f.vorticity(ts.vor42)} />

      {/* ── Cyclone Phase Space at this timestep ───────────────────────── */}
      {ts.cps_B !== undefined && (
        <div className="pt-1.5 border-t border-gray-200">
          <p className="text-xs font-semibold text-fuchsia-700 mb-1.5">
            {t.detail.phaseSpace}
            <span className="font-normal text-gray-400 ml-1">
              {ts.cps_original ? t.detail.computed : t.detail.interpolated}
            </span>
          </p>
          {ts.cps_class && (
            <InfoRow label={t.detail.structure} value={t.cpsStates[ts.cps_class] ?? ts.cps_class} highlight />
          )}
          <InfoRow label={t.detail.b} value={`${f.num(ts.cps_B, 1)} m`} />
          <InfoRow
            label={t.detail.vtl}
            value={ts.cps_VTL !== undefined ? f.num(ts.cps_VTL, 1) : "—"}
          />
          <InfoRow
            label={t.detail.vtu}
            value={ts.cps_VTU !== undefined ? f.num(ts.cps_VTU, 1) : "—"}
          />
          {ts.cps_size_km !== undefined && (
            <InfoRow label={t.detail.radius} value={`${f.num(ts.cps_size_km, 0)} km`} />
          )}
          {ts.cps_dir !== undefined && (
            <InfoRow label={t.detail.motion} value={`${f.num(ts.cps_dir, 0)}°`} />
          )}
        </div>
      )}

      {/* ── Wind at the active height ─────────────────────────────────── */}
      <div className="pt-1.5 border-t border-gray-200">
        <p className="text-xs font-semibold text-emerald-700 mb-1.5">
          🌬️ {levelLabel} ({metricLabel})
          {!metricData && (
            <span className="font-normal text-gray-400 ml-1">
              {t.detail.unavailable}
            </span>
          )}
        </p>

        {metricData ? (
          <div className="space-y-1">
            {/* Largest of the four quadrants at this timestep */}
            {(() => {
              const globalData = gq ? metricData[gq] : null;
              const geoLabel = gq ? t.quadrants[QUADRANT_DISPLAY[gq]] : null;
              if (!globalData || !geoLabel) {
                return <InfoRow label={t.detail.largest} value={t.detail.noData} />;
              }
              // Stored as offsets from the cyclone centre.
              const [dlon, dlat, val] = globalData;
              return (
                <>
                  <InfoRow label={`${t.detail.largest} (${geoLabel})`} value={fWind(val ?? undefined)} />
                  <InfoRow
                    label="  Δlon, Δlat"
                    value={`${fDelta(dlon ?? undefined)}, ${fDelta(dlat ?? undefined)}`}
                  />
                  <InfoRow
                    label={`  ${t.detail.distance}`}
                    value={fDist(quadrantDistance(globalData) ?? undefined)}
                  />
                </>
              );
            })()}
            
            {/* Per-quadrant values — GRID_KEYS gives geographic display order */}
            <p className="text-xs text-gray-400 font-medium mt-1.5">{t.detail.byQuadrant}</p>
            {GRID_KEYS.map((q) => {
              const qData = metricData[q];
              const isGlobal = gq === q;
              const geoLabel = t.quadrants[QUADRANT_DISPLAY[q]];
              if (!qData) {
                return <InfoRow key={q} label={geoLabel} value={t.detail.noData} />;
              }
              const [dlon, dlat, val] = qData;
              return (
                <div
                  key={q}
                  className={`pl-1 border-l-2 ${
                    isGlobal ? "border-emerald-400" : "border-emerald-100"
                  } ml-1`}
                >
                  <InfoRow
                    label={`${geoLabel}${isGlobal ? " ★" : ""}`}
                    value={fWind(val ?? undefined)}
                  />
                  <InfoRow
                    label="  Δlon, Δlat"
                    value={`${fDelta(dlon ?? undefined)}, ${fDelta(dlat ?? undefined)}`}
                  />
                  <InfoRow
                    label={`  ${t.detail.distance}`}
                    value={fDist(quadrantDistance(qData) ?? undefined)}
                  />
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-gray-400 italic">
            {t.detail.noWind}
          </p>
        )}
      </div>

      {/* ── All LEC terms ──────────────────────────────────────────────── */}
      <div className="pt-1.5 border-t border-gray-200">
        <p className="text-xs font-semibold text-gray-600 mb-1.5">
          {t.detail.lec}
          {!hasEnergetics && (
            <span className="font-normal text-gray-400 ml-1">
              {t.detail.unavailable}
            </span>
          )}
        </p>

        {hasEnergetics ? (
          <div className="space-y-1">
            {/* Energy reservoirs (J m⁻²) */}
            <p className="text-xs text-gray-400 font-medium mt-1">{t.detail.reservoirs}</p>
            <InfoRow label={`Az — ${t.lec.names.Az}`}  value={fJ(ts.Az)} />
            <InfoRow label={`Ae — ${t.lec.names.Ae}`}   value={fJ(ts.Ae)} />
            <InfoRow label={`Kz — ${t.lec.names.Kz}`}   value={fJ(ts.Kz)} />
            <InfoRow label={`Ke — ${t.lec.names.Ke}`}    value={fJ(ts.Ke)} />
            {/* Conversion terms (W m⁻²) */}
            <p className="text-xs text-gray-400 font-medium mt-1.5">{t.detail.conversions}</p>
            <InfoRow label="Ca — Az→Ae"      value={fW(ts.Ca)} />
            <InfoRow label="Ce — Ae→Ke"      value={fW(ts.Ce)} />
            <InfoRow label="Ck — Ke→Kz (+)"  value={fW(ts.Ck)} />
            <InfoRow label="Cz — Az→Kz"      value={fW(ts.Cz)} />
            {/* Generation terms (W m⁻²) */}
            <p className="text-xs text-gray-400 font-medium mt-1.5">{t.detail.generation}</p>
            <InfoRow label={`Gz — ${t.lec.names.Gz}`} value={fW(ts.Gz)} />
            <InfoRow label={`Ge — ${t.lec.names.Ge}`}  value={fW(ts.Ge)} />
            {/* Boundary fluxes (W m⁻²) */}
            <p className="text-xs text-gray-400 font-medium mt-1.5">{t.detail.boundary}</p>
            <InfoRow label={`BAz — ${t.lec.names.BAz}`} value={fW(ts.BAz)} />
            <InfoRow label={`BAe — ${t.lec.names.BAe}`} value={fW(ts.BAe)} />
            <InfoRow label={`BKz — ${t.lec.names.BKz}`} value={fW(ts.BKz)} />
            <InfoRow label={`BKe — ${t.lec.names.BKe}`} value={fW(ts.BKe)} />
            {/* Residual terms (W m⁻²) */}
            <p className="text-xs text-gray-400 font-medium mt-1.5">{t.detail.residuals}</p>
            <InfoRow label={`RGz — ${t.lec.names.RGz}`} value={fW(ts.RGz)} />
            <InfoRow label={`RGe — ${t.lec.names.RGe}`}  value={fW(ts.RGe)} />
            <InfoRow label={`RKz — ${t.lec.names.RKz}`}  value={fW(ts.RKz)} />
            <InfoRow label={`RKe — ${t.lec.names.RKe}`}   value={fW(ts.RKe)} />
          </div>
        ) : (
          <p className="text-xs text-gray-400 italic">
            {t.detail.lecHint}
          </p>
        )}
      </div>
    </div>
  );
}

// ── Utility: info row ──────────────────────────────────────────────────────────
// ── Satellite note: the images themselves are drawn on the map ────────────────
function SatelliteNote({ trackId, year }: { trackId: number; year: number }) {
  const { t, f } = useI18n();
  const entries = useSatelliteEntries(trackId, year);
  if (entries === undefined || entries === null) return null;
  return (
    <div
      className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-600"
      data-testid="satellite-note"
    >
      <p className="font-semibold text-slate-700 mb-0.5">{t.sat.noteTitle}</p>
      {entries.length === 0 ? (
        <p>{t.sat.noteNone}</p>
      ) : (
        <p>
          {t.sat.note(
            f.int(entries.length),
            t.sat.sourcesShort[entries[0].src] ?? entries[0].src,
            <span className="text-amber-500">★</span>
          )}
        </p>
      )}
    </div>
  );
}

function InfoRow({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-2">
      <span className="text-xs text-gray-500 flex-shrink-0">{label}</span>
      <span
        className={`text-xs text-right font-medium leading-tight ${
          highlight ? "text-blue-700" : "text-gray-800"
        }`}
      >
        {value}
      </span>
    </div>
  );
}
