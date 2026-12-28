"use client";

/**
 * CycloneMap — the interactive Leaflet map.
 *
 * Imported with { ssr: false } from page.tsx because Leaflet requires browser
 * globals (window, document) that are not available during server-side rendering.
 *
 * Canvas renderer is used for track polylines (better performance with
 * thousands of simultaneous features vs. the default SVG renderer).
 *
 * Coordinate convention:
 *   - Track coords from the JSON are stored as [lon, lat] (GeoJSON order).
 *   - Leaflet expects [lat, lon], so coords are flipped on use.
 *
 * Wind overlay:
 *   - Shown when selectedTimestep !== null AND windTrackData / windMeta are
 *     provided. Only the height implied by the active display variable is
 *     drawn — there is no combined view, so the geometry on screen always has
 *     one unambiguous meaning: circles are 10 m, squares are 100 m.
 *   - While the overlay is active the track polyline is dimmed to near-
 *     invisibility; non-selected timestep markers are also faded.
 *   - The selected timestep gets a larger, bright marker.
 *
 * Satellite images (front CM-05):
 *   - Timesteps that have a satellite image (00 and 12 UTC) are drawn as stars
 *     in their phase colour instead of circles; the other timesteps stay circles.
 *   - The image nearest the selected timestep is drawn on the map, under the
 *     track and the markers, by SatelliteMapLayer (control in the top-right corner).
 *   ERA5 fields (front CM-11): pressure, height and wind around the cyclone, by
 *     Era5MapLayer (control in the top-left corner), above the satellite image.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * ## Intensity-Based Track Coloring (unselected state)
 *
 * When no cyclone is selected, track colours reflect the peak value of the
 * ACTIVE display variable — central relative vorticity (×10⁻⁵ s⁻¹), 10 m wind,
 * or 100 m wind (m s⁻¹). The intensity filter reads the same thresholds, so the
 * colours on screen and the filter bounds always describe the same quantity.
 *
 * Color scheme:
 *   - **Gray**: Tracks below the 10th percentile (p10) — low-intensity cyclones
 *   - **Yellow → Orange → Red**: Tracks at or above p10, with more intense
 *     cyclones appearing more red
 *
 * Percentile calculation:
 *   - Computed at the **cyclone level** (the track's peak), not per timestep
 *   - Thresholds are **global** across the entire dataset (6,789 tracks),
 *     not recalculated dynamically for filtered subsets
 *   - Pre-computed in `scripts/build_site_data.py` and stored in `summary.json`
 *
 * When a cyclone is selected:
 *   - Selected track: orange (#ea580c), full opacity
 *   - Other tracks: dimmed light blue (#93c5fd), low opacity
 * ─────────────────────────────────────────────────────────────────────────────
 */

import React, { useEffect, useLayoutEffect, useRef, useCallback, useMemo } from "react";
import {
  MapContainer,
  TileLayer,
  Polyline,
  Circle,
  CircleMarker,
  Marker,
  useMap,
  Tooltip,
  Pane,
  GeoJSON,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

import {
  TrackSummary,
  Timestep,
  PHASE_COLORS,
  QuantileThresholds,
  WindTimestepEntry,
  WindMeta,
  WindMetric,
  WindLevelKey,
  DisplayVariable,
  DisplayVariableInfo,
  BasinCollection,
} from "@/types/cyclone";
import { toLeafletPath, unwrapLons } from "@/lib/utils";
import { named, useI18n } from "@/i18n";
import { getIntensityColor, quantileRank, intensityBands, COLOR_BELOW } from "@/lib/colors";
import MapControl from "./MapControl";
import BandLegend from "./BandLegend";
import WindMapOverlay, { WindLegend } from "./WindMapOverlay";
import { markerShapeFor } from "@/lib/windQuadrants";
import SatelliteMapLayer from "./SatelliteMapLayer";
import Era5MapLayer from "./Era5MapLayer";
import OceanMapLayer from "./OceanMapLayer";
import NotableCasesLayer, { GalleryView, galleryPath } from "./NotableCasesLayer";
import type { FieldLayerId } from "@/lib/era5";
import type { OceanMode } from "@/lib/ocean";
import type { SatelliteView } from "@/lib/viewLink";
import { shownEntries, useNotableSatellite, useSatelliteEntries, useSatelliteLegend } from "@/lib/useSatellite";

// Fix Leaflet's default icon paths broken by webpack. The marker images are
// self-hosted in public/leaflet/ (copied from leaflet/dist/images, same version),
// so the site loads no third-party script or image besides the map tiles and works
// under MASTER's Content Security Policy. The base path (/monitor on MASTER) is
// added by hand because these URLs bypass Next.js routing.
const LEAFLET_ASSETS = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/leaflet`;
delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: `${LEAFLET_ASSETS}/marker-icon-2x.png`,
  iconUrl: `${LEAFLET_ASSETS}/marker-icon.png`,
  shadowUrl: `${LEAFLET_ASSETS}/marker-shadow.png`,
});

interface CycloneMapProps {
  tracks: TrackSummary[];
  selectedTrack: TrackSummary | null;
  timesteps: Timestep[] | null;
  selectedTimestep: Timestep | null;
  /** Active display variable and its descriptor (thresholds, label, unit). */
  displayVariable: DisplayVariable;
  displayInfo: DisplayVariableInfo | null;
  onTrackSelect: (track: TrackSummary) => void;
  onTimestepSelect: (ts: Timestep) => void;
  onClearSelection: () => void;
  // Wind overlay — all optional; overlay is silently skipped when absent
  windTrackData: Record<string, WindTimestepEntry> | null;
  windMeta: WindMeta | null;
  /** Height to draw, derived from displayVariable — never independent of it. */
  windLevel: WindLevelKey;
  windMetric: WindMetric;
  // Basin overlay — all optional
  basinCollection: BasinCollection | null;
  selectedBasins: string[];
  // Layers of the selected cyclone; their state belongs to the page (direct link)
  satellite: SatelliteView;
  onSatelliteChange: (v: SatelliteView) => void;
  era5Layer: FieldLayerId | "off";
  onEra5LayerChange: (l: FieldLayerId | "off") => void;
  /** Wind, wave and sea temperature layers: the value, or compared with the usual. */
  oceanMode: OceanMode;
  onOceanModeChange: (m: OceanMode) => void;
  onOceanBusy: (busy: boolean) => void;
  onSatelliteBusy: (busy: boolean) => void;
  onEra5Busy: (busy: boolean) => void;
  /** Changes when the map should fit the whole selected track (link, list). */
  fitKey: string | null;
  /** While true (play), the map moves to keep the selected time in view. */
  follow: boolean;
  /** Place of the search, drawn as a circle. */
  searchArea: { lat: number; lon: number; km: number } | null;
  /** Gallery of notable cyclones; replaces the catalogue tracks while open. */
  gallery: GalleryView | null;
}

// ── Star icon for timesteps with a satellite image ─────────────────────────────
const starIconCache = new Map<string, L.DivIcon>();
function starIcon(color: string, size: number, stroke: string, strokeWidth: number, opacity: number): L.DivIcon {
  const key = `${color}|${size}|${stroke}|${strokeWidth}|${opacity}`;
  let icon = starIconCache.get(key);
  if (!icon) {
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" style="display:block;opacity:${opacity}">` +
      `<path d="M12 1.8l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.9l-6.4 3.5 1.4-7.1-5.3-5 7.2-.9z" ` +
      `fill="${color}" stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round"/></svg>`;
    icon = L.divIcon({
      html: svg,
      className: "sat-star",
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
      tooltipAnchor: [0, -size / 2],
    });
    starIconCache.set(key, icon);
  }
  return icon;
}

// South Atlantic centre
const MAP_CENTER: [number, number] = [-42, -35];
const MAP_ZOOM = 3;

// Polyline style constants (tuned for light CARTO base layer)
const STYLE_HOVER        = { color: "#1d4ed8", weight: 2,   opacity: 0.70 };
const STYLE_SELECTED     = { color: "#ea580c", weight: 2.5, opacity: 1    };
const STYLE_SELECTED_DIM = { color: "#ea580c", weight: 1.5, opacity: 0.12 }; // timestep-active

// Default style for unselected tracks (intensity color applied separately)
const DEFAULT_WEIGHT = 1;
const INCREASED_WEIGHT = 2.5; // Used when few tracks are visible
const DEFAULT_OPACITY = 0.45;
// Threshold: if fewer than this many tracks visible, increase weight for easier clicking
const FEW_TRACKS_THRESHOLD = 10;

export default function CycloneMap({
  tracks,
  selectedTrack,
  timesteps,
  selectedTimestep,
  displayVariable,
  displayInfo,
  onTrackSelect,
  onTimestepSelect,
  onClearSelection,
  windTrackData,
  windMeta,
  windLevel,
  windMetric,
  basinCollection,
  selectedBasins,
  satellite,
  onSatelliteChange,
  era5Layer,
  onEra5LayerChange,
  oceanMode,
  onOceanModeChange,
  onOceanBusy,
  onSatelliteBusy,
  onEra5Busy,
  fitKey,
  follow,
  searchArea,
  gallery,
}: CycloneMapProps) {
  const { t } = useI18n();
  const thresholds = displayInfo?.quantile_thresholds ?? null;
  // Images and fields of a case are placed by its published positions, never through a
  // catalogue ID.
  const galleryCase = gallery?.selected ?? null;
  const casePoints = useMemo(
    () => galleryCase?.points.map((p) => ({ date: p.t, lat: p.lat, lon: p.lon })) ?? null,
    [galleryCase]
  );
  const caseLons = useMemo(() => casePoints?.map((p) => p.lon) ?? [], [casePoints]);
  const caseSatellite = useNotableSatellite(galleryCase !== null);
  const caseEntries = useMemo(() => {
    const e = galleryCase && caseSatellite?.tracks[galleryCase.id];
    return e ? shownEntries(e) : null;
  }, [galleryCase, caseSatellite]);
  const galleryPoint = gallery?.selected?.points[gallery.index] ?? null;

  // Resolve the wind entry for the selected timestep, at the active height only.
  const windEntry =
    selectedTimestep && windTrackData
      ? (windTrackData[selectedTimestep.date] ?? null)
      : null;
  const levelEntry = windEntry?.[windLevel] ?? null;
  const metricData = levelEntry
    ? windMetric === "max" ? levelEntry.max : levelEntry.p99
    : null;

  // Colour normalisation uses the active level's dataset-wide maximum, so the
  // palette means the same thing at both heights but is not compressed by the
  // stronger 100 m winds when 10 m is being shown.
  const levelMeta = windMeta?.levels?.[windLevel === "w100" ? "wind100" : "wind10"] ?? null;
  const globalMax = levelMeta
    ? windMetric === "max" ? levelMeta.max_global_max : levelMeta.p99_global_max
    : 54; // safe fallback

  const markerShape = markerShapeFor(displayVariable);

  // Drawing longitudes of the selected track, continuous across ±180° (see
  // unwrapLons). Starts at the genesis longitude like the track line, so the
  // markers sit on the line. Labels keep the stored longitudes.
  const drawLons = useMemo(
    () => (timesteps ? unwrapLons(timesteps.map((s) => s.lon)) : null),
    [timesteps]
  );
  const selectedDrawLon = useMemo(() => {
    if (!selectedTimestep || !timesteps || !drawLons) return selectedTimestep?.lon ?? 0;
    const i = timesteps.findIndex(
      (s) => s.date === selectedTimestep.date && s.lon === selectedTimestep.lon
    );
    return i >= 0 ? drawLons[i] : selectedTimestep.lon;
  }, [selectedTimestep, timesteps, drawLons]);

  // Satellite images of the selected cyclone (cached per genesis year).
  const satEntries = useSatelliteEntries(selectedTrack?.id ?? null, selectedTrack?.year ?? null);
  const satLegend = useSatelliteLegend();
  const satTimes = useMemo(
    () => new Set((satEntries ?? []).map((e) => e.t)),
    [satEntries]
  );

  // Dim the polyline further when a specific timestep is focused
  const selectedTrackStyle = selectedTimestep ? STYLE_SELECTED_DIM : STYLE_SELECTED;

  // When few tracks are visible (due to filters), increase stroke weight for easier clicking
  const hasFewTracks = !selectedTrack && tracks.length < FEW_TRACKS_THRESHOLD;
  const effectiveWeight = hasFewTracks ? INCREASED_WEIGHT : DEFAULT_WEIGHT;

  return (
    <div className="relative w-full h-full">
      <MapContainer
        center={MAP_CENTER}
        zoom={MAP_ZOOM}
        style={{ width: "100%", height: "100%" }}
        className="z-0"
        preferCanvas
      >
        {/* OpenStreetMap Standard — no API key required, and the only tile host
            allowed by MASTER's Content Security Policy. Its tile usage policy
            (https://operations.osmfoundation.org/policies/tiles/) asks for visible
            attribution, a valid Referer and no bulk or offline download: keep the
            attribution, send the page origin as Referer and do not add prefetching.
            Changing the tile host needs an IT change to the CSP (docs/live/IDEAS.md I-02). */}
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          maxZoom={19}
          referrerPolicy="strict-origin-when-cross-origin"
        />

        {/* ── Sedimentary Basin polygons (rendered below tracks) ────────────── */}
        {basinCollection && (
          <Pane name="basins" style={{ zIndex: 400 }}>
            <BasinLayer
              basins={basinCollection}
              selectedBasins={selectedBasins}
            />
          </Pane>
        )}

        {/* ── Track polylines pane (above basins, below timestep markers) ──── */}
        <Pane name="tracks" style={{ zIndex: 500 }}>
          {/* Render tracks based on selection state.
              When selected, only render the selected track.
              When not selected, render all tracks with intensity colors. */}
          {gallery ? null : selectedTrack ? (
            // Single selected track mode
            <TrackPolyline
              key={`sel-${selectedTrack.id}`}
              track={selectedTrack}
              positions={toLeafletPath(selectedTrack.coords)}
              style={selectedTrackStyle}
              isSelected={true}
              onSelect={onTrackSelect}
              pane="tracks"
              info={displayInfo}
            />
          ) : (
            // All tracks mode - each track gets a stable key
            tracks.map((track) => {
              const positions = toLeafletPath(track.coords);
              const trackPeak = displayInfo ? track[displayInfo.field] : undefined;
              const intensityColor = thresholds && displayInfo
                ? getIntensityColor(trackPeak, thresholds, displayInfo.field)
                : COLOR_BELOW;
              const style = { color: intensityColor, weight: effectiveWeight, opacity: DEFAULT_OPACITY };

              return (
                <TrackPolyline
                  key={track.id}
                  track={track}
                  positions={positions}
                  style={style}
                  isSelected={false}
                  onSelect={onTrackSelect}
                  pane="tracks"
                  info={displayInfo}
                />
              );
            })
          )}
        </Pane>

        {/* ── Persistent panes — always in the DOM, never block clicks ───────── */}
        <Pane name="wind-markers" style={{ zIndex: 700 }} />

        {/* ── Timestep markers (only for selected track) ──────────────────── */}
        {/* Wrapped in a Pane to ensure markers render above the track polyline */}
        <Pane name="timestep-markers" style={{ zIndex: 650 }}>
          {selectedTrack &&
            timesteps?.map((ts, i) => {
              const pos: [number, number] = [ts.lat, drawLons ? drawLons[i] : ts.lon];
              const color = (ts.phase && PHASE_COLORS[ts.phase]) || "#94a3b8";
              const isThisSelected =
                selectedTimestep !== null &&
                selectedTimestep.date === ts.date &&
                selectedTimestep.lon === ts.lon;

              // Times with a satellite image: a star instead of a circle.
              if (satTimes.has(ts.date)) {
                const faded = selectedTimestep !== null && !isThisSelected;
                const icon = isThisSelected
                  ? starIcon(color, 30, "#1e293b", 2, 1)
                  : starIcon(color, 20, "#1e293b", 1.2, faded ? 0.75 : 1);
                return (
                  <Marker
                    key={`ts-${selectedTrack.id}-${i}`}
                    position={pos}
                    icon={icon}
                    pane="timestep-markers"
                    zIndexOffset={isThisSelected ? 1000 : 100}
                    eventHandlers={{
                      click: (e) => {
                        L.DomEvent.stopPropagation(e);
                        e.originalEvent?.stopPropagation();
                        onTimestepSelect(ts);
                      },
                    }}
                  >
                    <Tooltip direction="top" offset={[0, -4]} opacity={0.9}>
                      <TimestepLabel ts={ts} color={color} note={isThisSelected ? t.map.satOnMap : t.map.satClick} />
                  </Tooltip>
                  </Marker>
                );
              }

              // When a timestep is active, fade all others to context but keep clickable
              if (selectedTimestep && !isThisSelected) {
                return (
                  <CircleMarker
                    key={`ts-${selectedTrack.id}-${i}`}
                    center={pos}
                    radius={6}
                    pathOptions={{
                      fillColor: color,
                      color: "#ffffff",
                      weight: 1,
                      fillOpacity: 0.5,
                      opacity: 0.7,
                    }}
                    eventHandlers={{
                      click: (e) => {
                        L.DomEvent.stopPropagation(e);
                        e.originalEvent?.stopPropagation();
                        onTimestepSelect(ts);
                      },
                    }}
                  >
                    <Tooltip direction="top" offset={[0, -8]} opacity={0.9}>
                      <TimestepLabel ts={ts} color={color} note={t.map.click} />
                  </Tooltip>
                  </CircleMarker>
                );
              }

              // Selected timestep: large highlighted marker
              if (isThisSelected) {
                return (
                  <CircleMarker
                    key={`ts-${selectedTrack.id}-${i}`}
                    center={pos}
                    radius={10}
                    pathOptions={{
                      fillColor: color,
                      color: "#1e293b",
                      weight: 3,
                      fillOpacity: 1,
                    }}
                    eventHandlers={{
                      click: (e) => {
                        L.DomEvent.stopPropagation(e);
                        e.originalEvent?.stopPropagation();
                        onTimestepSelect(ts);
                      },
                    }}
                  >
                    <Tooltip direction="top" offset={[0, -12]} opacity={0.9}>
                      <TimestepLabel ts={ts} color={color} />
                  </Tooltip>
                  </CircleMarker>
                );
              }

              // Normal state (no timestep selected yet)
              return (
                <CircleMarker
                  key={`ts-${selectedTrack.id}-${i}`}
                  center={pos}
                  radius={6}
                  pathOptions={{
                    fillColor: color,
                    color: "#ffffff",
                    weight: 1.5,
                    fillOpacity: 0.9,
                  }}
                  eventHandlers={{
                    click: (e) => {
                      L.DomEvent.stopPropagation(e);
                      onTimestepSelect(ts);
                    },
                  }}
                >
                  <Tooltip direction="top" offset={[0, -8]} opacity={0.9}>
                    <TimestepLabel ts={ts} color={color} />
                  </Tooltip>
                </CircleMarker>
              );
            })}
        </Pane>

        {/* ── Satellite image of the selected cyclone (front CM-05) ────────── */}
        {selectedTrack && timesteps && drawLons && satEntries && satEntries.length > 0 && (
          <SatelliteMapLayer
            trackId={selectedTrack.id}
            entries={satEntries}
            legend={satLegend}
            timesteps={timesteps}
            drawLons={drawLons}
            selectedTimestep={selectedTimestep}
            onTimestepSelect={(i) => onTimestepSelect(timesteps[i])}
            follow={follow}
            view={satellite}
            onViewChange={onSatelliteChange}
            onBusyChange={onSatelliteBusy}
          />
        )}

        {/* ── ERA5 fields around the selected cyclone (front CM-11) ─────────── */}
        {selectedTrack && timesteps && timesteps.length > 0 && drawLons && (
          <Era5MapLayer
            trackId={selectedTrack.id}
            timesteps={timesteps}
            drawLons={drawLons}
            selectedTimestep={selectedTimestep}
            layerId={era5Layer}
            onLayerChange={onEra5LayerChange}
            onBusyChange={onEra5Busy}
          />
        )}

        {/* ── Wind at 0.25°, waves and sea temperature (front CM-14) ────────── */}
        {selectedTrack && timesteps && timesteps.length > 0 && drawLons && (
          <OceanMapLayer
            trackId={selectedTrack.id}
            timesteps={timesteps}
            drawLons={drawLons}
            selectedTimestep={selectedTimestep}
            layerId={era5Layer}
            onLayerChange={onEra5LayerChange}
            mode={oceanMode}
            onModeChange={onOceanModeChange}
            onBusyChange={onOceanBusy}
          />
        )}

        {/* ── Wind overlay (only when a timestep is selected) ──────────────── */}
        {selectedTimestep && (
          <WindMapOverlay
            cycloneLat={selectedTimestep.lat}
            cycloneLon={selectedDrawLon}
            date={selectedTimestep.date}
            data={metricData}
            metric={windMetric}
            shape={markerShape}
            levelLabel={t.wind.names[windLevel]}
            globalMax={globalMax}
          />
        )}

        {/* ── Intensity legend (only when no track selected) ─────────────── */}
        {!gallery && !selectedTrack && thresholds && displayInfo && (
          <IntensityLegend thresholds={thresholds} info={displayInfo} />
        )}

        {/* ── Wind legend (a Leaflet control, stacked above the attribution) ─ */}
        {selectedTimestep && windMeta && (
          <MapControl position="bottomright">
            <WindLegend
              globalMax={globalMax}
              metric={windMetric}
              shape={markerShape}
              levelLabel={t.wind.names[windLevel]}
            />
          </MapControl>
        )}

        {/* ── Empty canvas panes must not swallow clicks (bug fixed in CM-05) ─ */}
        {/* With preferCanvas each pane gets its own <canvas> covering the whole map,
            and Leaflet keeps it after its layers are removed. A higher, empty
            canvas then catches every click, so after "Clear" the tracks below could
            no longer be clicked. Panes only take pointer events while they hold
            interactive layers. */}
        <PanePointerEvents name="timestep-markers" enabled={selectedTrack !== null || !!gallery?.selected} />
        <PanePointerEvents name="wind-markers" enabled={selectedTimestep !== null} />

        {/* ── Place of the search ──────────────────────────────────────────── */}
        {searchArea && !selectedTrack && !gallery && (
          <Circle
            center={[searchArea.lat, searchArea.lon]}
            radius={searchArea.km * 1000}
            pathOptions={{ color: "#b91c1c", weight: 2, dashArray: "6 4", fill: false, interactive: false }}
          />
        )}

        {gallery && <NotableCasesLayer {...gallery} />}
        {gallery?.selected && casePoints && caseEntries && (
          <SatelliteMapLayer
            trackId={gallery.selected.id}
            entries={caseEntries}
            legend={caseSatellite!.legend}
            timesteps={casePoints}
            drawLons={caseLons}
            selectedTimestep={casePoints[gallery.index] ?? null}
            onTimestepSelect={gallery.onPick}
            follow={follow}
            view={satellite}
            onViewChange={onSatelliteChange}
            onBusyChange={onSatelliteBusy}
          />
        )}
        {gallery?.selected && casePoints && (
          <Era5MapLayer
            trackId={gallery.selected.id}
            store="notable"
            timesteps={casePoints}
            drawLons={caseLons}
            selectedTimestep={casePoints[gallery.index] ?? null}
            layerId={era5Layer}
            onLayerChange={onEra5LayerChange}
            onBusyChange={onEra5Busy}
          />
        )}

        <MapView
          path={
            gallery
              ? galleryPath(gallery)
              : selectedTrack
                ? toLeafletPath(selectedTrack.coords)
                : null
          }
          fitKey={fitKey}
          follow={follow}
          position={
            galleryPoint
              ? [galleryPoint.lat, galleryPoint.lon]
              : selectedTimestep
                ? [selectedTimestep.lat, selectedDrawLon]
                : null
          }
        />

        {/* ── Map event handler (click on ocean clears selection) ─────────── */}
        <MapClickHandler onClear={onClearSelection} hasSelection={selectedTrack !== null || !!gallery?.selected} />
      </MapContainer>
    </div>
  );
}

// ── Label of a timestep marker ────────────────────────────────────────────────
function TimestepLabel({ ts, color, note }: { ts: Timestep; color: string; note?: string }) {
  const { t, f } = useI18n();
  return (
    <div className="text-xs">
      <div className="font-semibold">{f.datetime(ts.date)}</div>
      <div>
        {f.lat(ts.lat)}, {f.lon(ts.lon)}
      </div>
      <div style={{ color }}>
        {ts.phase ? `${t.phases[ts.phase]} · ` : ""}ζ = {f.vorticity(ts.vor42)}
      </div>
      {note && <div className="text-gray-500 text-[12px]">{note}</div>}
    </div>
  );
}

// ── Intensity Legend ──────────────────────────────────────────────────────────
/**
 * Banded legend for the active display variable.
 *
 * Labels, unit and bands come from the variable's own descriptor and quantile
 * thresholds — the same objects that colour the tracks — so the legend can
 * never claim a unit or a band the colours do not represent. It is a Leaflet
 * control, so it stacks above the map attribution instead of covering it.
 */
function IntensityLegend({
  thresholds,
  info,
}: {
  thresholds: QuantileThresholds;
  info: DisplayVariableInfo;
}) {
  // Vorticity reads naturally at 1 dp here; winds at 0 dp keep the labels short.
  const { t } = useI18n();
  const nd = info.field === "max_vor42" ? 1 : 0;
  return (
    <MapControl position="bottomright">
      <BandLegend
        title={t.map.peak(t.vars[info.field].label)}
        unit={info.unit}
        bands={intensityBands(thresholds, info.field)}
        below={{ color: COLOR_BELOW, label: t.map.belowP10 }}
        decimals={nd}
        caption={t.map.bands}
        explain={info.field === "max_vor42" ? "mapVorticity" : "mapWind"}
      />
    </MapControl>
  );
}

// ── Per-track polyline with hover handling ────────────────────────────────────
interface TrackPolylineProps {
  track: TrackSummary;
  positions: [number, number][];
  style: { color: string; weight: number; opacity: number };
  isSelected: boolean;
  onSelect: (t: TrackSummary) => void;
  pane: string;
  /** Active display variable, so the tooltip reports the quantity on screen. */
  info: DisplayVariableInfo | null;
}

function TrackPolyline({
  track,
  positions,
  style,
  isSelected,
  onSelect,
  pane,
  info,
}: TrackPolylineProps) {
  // Tooltip reports the ACTIVE variable, and derives the rank from the same
  // thresholds that produced the colour — so the number, the word and the
  // colour on screen can never describe different things.
  const { t, f } = useI18n();
  const label = info ? t.vars[info.field].label : t.map.intensity;
  const peak = info ? track[info.field] : undefined;
  const peakText =
    peak === undefined || peak === null
      ? t.map.noData
      : f.value(peak, info);
  const rank = info ? quantileRank(peak, info.quantile_thresholds) : null;
  const polylineRef = useRef<L.Polyline | null>(null);

  const handleClick = useCallback(
    (e: L.LeafletMouseEvent) => {
      // Stop both Leaflet and DOM propagation so the map-level click handler
      // (which calls onClear) never fires when a track polyline is clicked.
      L.DomEvent.stopPropagation(e);
      e.originalEvent?.stopPropagation();
      onSelect(track);
    },
    [track, onSelect]
  );

  const handleMouseover = useCallback(() => {
    if (!isSelected && polylineRef.current) {
      polylineRef.current.setStyle(STYLE_HOVER);
      polylineRef.current.bringToFront();
    }
  }, [isSelected]);

  const handleMouseout = useCallback(() => {
    if (!isSelected && polylineRef.current) {
      polylineRef.current.setStyle(style);
    }
  }, [isSelected, style]);

  return (
    <Polyline
      ref={polylineRef}
      positions={positions}
      pathOptions={{ ...style, pane }}
      eventHandlers={{
        click: handleClick,
        mouseover: handleMouseover,
        mouseout: handleMouseout,
      }}
    >
      {!isSelected && (
        <Tooltip sticky direction="top" opacity={0.85}>
          <div className="text-xs">
            <div className="font-semibold">{t.map.track(String(track.id))}</div>
            {track.genesis_region && <div>{named(t.data.regions, track.genesis_region)}</div>}
            <div>
              {track.start.slice(0, 10)} → {track.end.slice(0, 10)}
            </div>
            <div>
              {t.map.peak(label)}: {peakText}
              {rank ? ` · ${t.rank[rank]}` : ""}
            </div>
          </div>
        </Tooltip>
      )}
    </Polyline>
  );
}

// ── Pointer events of a pane ──────────────────────────────────────────────────
/** Let a pane (and the canvas Leaflet puts in it) take clicks only when enabled. */
function PanePointerEvents({ name, enabled }: { name: string; enabled: boolean }) {
  const map = useMap();
  useLayoutEffect(() => {
    const pane = map.getPane(name);
    if (pane) pane.style.pointerEvents = enabled ? "" : "none";
  }, [map, name, enabled]);
  return null;
}

// ── Movements of the map asked for by the page ────────────────────────────────
/**
 * Fits the whole path when `fitKey` changes, keeps the selected position in the centre while
 * `follow` is on, and tells Leaflet when its container changes size.
 */
function MapView({
  path,
  fitKey,
  follow,
  position,
}: {
  path: [number, number][] | null;
  fitKey: string | null;
  follow: boolean;
  position: [number, number] | null;
}) {
  const map = useMap();

  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);

  useEffect(() => {
    if (!fitKey || !path?.length) return;
    map.invalidateSize();
    // Room for the map cards on both sides; on phones they start closed.
    const wide = map.getSize().x >= 900;
    map.fitBounds(L.latLngBounds(path), {
      paddingTopLeft: [wide ? 290 : 50, 50],
      paddingBottomRight: [wide ? 310 : 50, 50],
      maxZoom: 6,
    });
    // Only a new request moves the map, not a re-render of the same track.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, fitKey]);

  const lat = position?.[0];
  const lon = position?.[1];
  useEffect(() => {
    if (!follow || lat === undefined || lon === undefined) return;
    // Centred at every step (zoom kept); a constant speed makes the steps read as one movement.
    map.panTo([lat, lon], { animate: true, duration: 0.5, easeLinearity: 1 });
  }, [map, follow, lat, lon]);

  return null;
}

// ── Map-level click clears selection ──────────────────────────────────────────
function MapClickHandler({
  onClear,
  hasSelection,
}: {
  onClear: () => void;
  hasSelection: boolean;
}) {
  const map = useMap();

  // useLayoutEffect (synchronous) ensures the handler is removed immediately
  // after `hasSelection` becomes false — before the next browser paint.
  // This closes the race-condition window where a track click could fire the
  // map click (which calls onClear) within the same React batch, clearing the
  // selection that was just set.
  useLayoutEffect(() => {
    if (!hasSelection) return;
    const handler = () => onClear();
    map.on("click", handler);
    return () => { map.off("click", handler); };
  }, [map, onClear, hasSelection]);

  return null;
}

// ── Basin layer component ─────────────────────────────────────────────────────
// Basin polygon styling constants
// Note: interactive: false allows clicks to pass through to tracks
const BASIN_STYLE_DEFAULT: L.PathOptions = {
  color: "#0d9488",      // teal-600
  weight: 1.5,
  opacity: 0.6,
  fillColor: "#14b8a6",  // teal-500
  fillOpacity: 0.08,
  interactive: false,    // Don't capture mouse events - let tracks handle them
};

const BASIN_STYLE_SELECTED: L.PathOptions = {
  color: "#0f766e",      // teal-700
  weight: 2.5,
  opacity: 0.9,
  fillColor: "#14b8a6",  // teal-500
  fillOpacity: 0.18,
  interactive: false,
};

interface BasinLayerProps {
  basins: BasinCollection;
  selectedBasins: string[];
}

function BasinLayer({ basins, selectedBasins }: BasinLayerProps) {
  const selectedSet = useMemo(() => new Set(selectedBasins), [selectedBasins]);

  // Style function for GeoJSON features
  // Note: interactive: false is set in the style constants, so basins don't capture
  // mouse events. This allows tracks to be clicked even when they overlap basins.
  // Basin selection is done via the FilterPanel, not by clicking on the map.
  const getStyle = useCallback((feature?: GeoJSON.Feature): L.PathOptions => {
    if (!feature) return BASIN_STYLE_DEFAULT;
    const basinId = feature.id as string;
    return selectedSet.has(basinId) ? BASIN_STYLE_SELECTED : BASIN_STYLE_DEFAULT;
  }, [selectedSet]);

  // Create a unique key that changes when selection changes
  // This forces GeoJSON component to re-render with new styles
  const key = `basins-${selectedBasins.sort().join('-')}`;

  return (
    <GeoJSON
      key={key}
      data={basins as unknown as GeoJSON.GeoJsonObject}
      style={getStyle}
    />
  );
}
