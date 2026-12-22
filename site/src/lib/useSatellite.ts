"use client";

/**
 * Satellite index of one cyclone (front CM-05), shared by the map layer, the
 * track markers and the side panel. The per-year index and the legend are cached
 * in dataLoader, so calling this hook from several components costs one fetch.
 */

import { useEffect, useState } from "react";
import { SatelliteEntry, SatelliteLegend } from "@/types/cyclone";
import {
  NotableSatellite,
  loadNotableSatellite,
  loadSatelliteIndex,
  loadSatelliteLegend,
} from "@/lib/dataLoader";

/** ISO time (stored without zone, UTC) → epoch ms. */
export const isoMs = (iso: string) => Date.parse(iso.endsWith("Z") ? iso : `${iso}Z`);

/**
 * Entries of a cyclone: undefined while loading, null when the build has no
 * satellite data for that year, [] when the cyclone has no image.
 */
export function useSatelliteEntries(
  trackId: number | null,
  year: number | null
): SatelliteEntry[] | null | undefined {
  const [entries, setEntries] = useState<SatelliteEntry[] | null | undefined>(undefined);
  useEffect(() => {
    let alive = true;
    setEntries(undefined);
    if (trackId === null || year === null) return;
    loadSatelliteIndex(year).then((idx) => {
      if (alive) setEntries(idx ? (idx.tracks[String(trackId)] ?? []) : null);
    });
    return () => {
      alive = false;
    };
  }, [trackId, year]);
  return entries;
}

export function useSatelliteLegend(): SatelliteLegend | null {
  const [legend, setLegend] = useState<SatelliteLegend | null>(null);
  useEffect(() => {
    let alive = true;
    loadSatelliteLegend().then((l) => alive && setLegend(l));
    return () => {
      alive = false;
    };
  }, []);
  return legend;
}

/** Images of the gallery's cases, fetched when the first case is opened. */
export function useNotableSatellite(enabled: boolean): NotableSatellite | null {
  const [data, setData] = useState<NotableSatellite | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    loadNotableSatellite().then((d) => alive && setData(d));
    return () => {
      alive = false;
    };
  }, [enabled]);
  return data;
}
