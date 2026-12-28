/**
 * Times at which the play of the life cycle stops (front CM-16).
 *
 *   track      every 3 h of the cyclone's life (in the gallery, every published position);
 *   satellite  the times that have an image of the product on screen;
 *   era5       the times that have an ERA5 field.
 *
 * The times come from the indexes of the data, never from a fixed interval, so the play
 * follows whatever a build or a case has.
 */

import { useEffect, useMemo, useState } from "react";
import type { SatelliteEntry, SatelliteProduct } from "@/types/cyclone";
import { Era5Meta, Era5Store, loadEra5Meta, nearestEra5Time } from "@/lib/era5";
import { isoMs } from "@/lib/useSatellite";

export const PACES = ["track", "satellite", "era5"] as const;
export type Pace = (typeof PACES)[number];

/** Indices of the points where each pace stops; empty when there is nothing to follow. */
export type PaceStops = Record<Pace, number[]>;

const TRACK_STEP_H = 3;

/** `dates`: times of the open cyclone or case (ISO, UTC, no zone), in order. */
export function usePaceStops(
  dates: string[],
  entries: SatelliteEntry[] | null | undefined,
  product: SatelliteProduct,
  store: Era5Store
): PaceStops {
  const open = dates.length > 0;
  const [era5, setEra5] = useState<{ store: Era5Store; meta: Era5Meta | null } | null>(null);
  useEffect(() => {
    if (!open) return;
    let alive = true;
    loadEra5Meta(store).then((meta) => alive && setEra5({ store, meta }));
    return () => {
      alive = false;
    };
  }, [open, store]);

  return useMemo(() => {
    const where = (keep: (date: string) => boolean) => dates.flatMap((d, i) => (keep(d) ? [i] : []));
    const images = new Set((entries ?? []).filter((e) => e.p.includes(product)).map((e) => e.t));
    const meta = era5?.store === store ? era5.meta : null;
    const track = where((d) => Number(d.slice(11, 13)) % TRACK_STEP_H === 0);
    // The life is played from its first to its last position, whatever their hours.
    if (open && track[0] !== 0) track.unshift(0);
    if (open && track[track.length - 1] !== dates.length - 1) track.push(dates.length - 1);
    return {
      track,
      satellite: where((d) => images.has(d)),
      era5: meta
        ? where((d) => {
            const near = nearestEra5Time(d, meta);
            return near !== null && isoMs(near) === isoMs(d);
          })
        : [],
    };
  }, [dates, open, entries, product, store, era5]);
}

/** Most common gap between the stops, in hours; null with fewer than two. */
export function stopInterval(dates: string[], stops: number[]): number | null {
  const count = new Map<number, number>();
  for (let k = 1; k < stops.length; k++) {
    const h = (isoMs(dates[stops[k]]) - isoMs(dates[stops[k - 1]])) / 3.6e6;
    count.set(h, (count.get(h) ?? 0) + 1);
  }
  return [...count].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}
