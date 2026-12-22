/**
 * Explosive cyclones (front CM-08): pressure at the centre falling fast within 24 h.
 *
 * Class and rate come from the South Atlantic Cyclone Catalogue (docs/explosive.md
 * there: relative criterion of Lim and Simmonds, 2002) through
 * scripts/build_explosive.py; nothing is calculated here. "Explosive" tells how fast a
 * cyclone deepened, not its structural type, so it is kept apart from the CPS classes.
 */

import { useEffect, useState } from "react";
import type { TrackSummary } from "@/types/cyclone";

interface ExplosiveFile {
  window_hours: number;
  /** track id → [rate in bergerons, start of the 24 h (YYYY-MM-DDTHH, UTC)] */
  explosive: Record<string, [number, string]>;
  not_assessed: number[];
}

export interface Deepening {
  /** Largest rate in bergerons; 1 is the threshold of an explosive cyclone. */
  rate: number;
  /** The 24 h of that rate and their middle, ISO without zone (UTC). */
  start: string;
  middle: string;
  end: string;
}

export interface ExplosiveData {
  ids: ReadonlySet<number>;
  /** Deepening of an explosive cyclone, "no" when it is not one, "unknown" when not assessed. */
  of: (track: TrackSummary) => Deepening | "no" | "unknown";
}

const addHours = (iso: string, h: number) =>
  new Date(Date.parse(`${iso}:00:00Z`) + h * 3600000).toISOString().slice(0, 19);

function read(file: ExplosiveFile): ExplosiveData {
  const notAssessed = new Set(file.not_assessed);
  return {
    ids: new Set(Object.keys(file.explosive).map(Number)),
    of(track) {
      const hit = file.explosive[String(track.id)];
      if (!hit) return notAssessed.has(track.id) ? "unknown" : "no";
      const [rate, start] = hit;
      return {
        rate,
        start: addHours(start, 0),
        middle: addHours(start, file.window_hours / 2),
        end: addHours(start, file.window_hours),
      };
    },
  };
}

/** Null until loaded, and for good when the file is absent: the site then hides the topic. */
export function useExplosive(enabled: boolean): ExplosiveData | null {
  const [data, setData] = useState<ExplosiveData | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    fetch(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/explosive/explosive.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((file: ExplosiveFile) => !cancelled && setData(read(file)))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [enabled]);
  return data;
}
