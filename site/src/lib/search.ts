/**
 * Search by date and place (front CM-12).
 *
 * A cyclone matches when it was active at some moment of the date window (UTC, whole
 * days) AND its centre passed within `km` of the place at some point of its life. The two
 * conditions are independent, and the interface says so: a cyclone may match a date
 * and have been near the place on another day of its life.
 *
 * The place test uses the simplified map line of each track (summary.json), measuring
 * the distance from the place to the line between consecutive stored positions.
 */

import { TrackSummary } from "@/types/cyclone";

export interface SearchState {
  /** YYYY-MM-DD, or "" for no date. */
  from: string;
  /** YYYY-MM-DD, or "" for the same day as `from`. */
  to: string;
  /** Key of PLACES, "custom" (uses lat/lon), or "" for any place. */
  place: string;
  lat: string;
  lon: string;
  km: number;
}

export const EMPTY_SEARCH: SearchState = { from: "", to: "", place: "", lat: "", lon: "", km: 300 };

/** Radii offered, in km. */
export const RADII = [100, 200, 300, 500, 1000];

/** City coordinates [lat, lon], from north to south. Names are interface text (i18n). */
export const PLACES: Record<string, [number, number]> = {
  salvador: [-12.97, -38.5],
  vitoria: [-20.32, -40.34],
  rio: [-22.91, -43.17],
  santos: [-23.96, -46.33],
  florianopolis: [-27.6, -48.55],
  riogrande: [-32.03, -52.1],
  montevideo: [-34.9, -56.16],
  buenosaires: [-34.6, -58.38],
  mardelplata: [-38.0, -57.55],
  comodoro: [-45.86, -67.48],
};

/** Coordinates of the chosen place, or null when none (or not a valid position). */
export function searchPoint(s: SearchState): [number, number] | null {
  if (s.place === "custom") {
    if (s.lat.trim() === "" || s.lon.trim() === "") return null;
    const lat = Number(s.lat.replace(",", "."));
    const lon = Number(s.lon.replace(",", "."));
    return Math.abs(lat) <= 90 && Math.abs(lon) <= 180 ? [lat, lon] : null;
  }
  return PLACES[s.place] ?? null;
}

export function isSearchActive(s: SearchState): boolean {
  return s.from !== "" || s.to !== "" || searchPoint(s) !== null;
}

const KM_PER_DEG = 111.195;

/** Shortest distance (km) from a point to a track line, on a plane tangent at the point. */
export function distanceToTrackKm(coords: [number, number][], lat: number, lon: number): number {
  const kx = KM_PER_DEG * Math.cos((lat * Math.PI) / 180);
  const x = (v: number) => ((((v - lon + 180) % 360) + 360) % 360 - 180) * kx;
  const y = (v: number) => (v - lat) * KM_PER_DEG;
  let best = Infinity;
  for (let i = 0; i < coords.length; i++) {
    const x1 = x(coords[i][0]);
    const y1 = y(coords[i][1]);
    best = Math.min(best, Math.hypot(x1, y1));
    if (i === 0) continue;
    const x0 = x(coords[i - 1][0]);
    const y0 = y(coords[i - 1][1]);
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len2 = dx * dx + dy * dy;
    // A step over the far meridian is not a segment near the place.
    if (len2 === 0 || Math.abs(dx) > 180 * kx) continue;
    const f = Math.min(1, Math.max(0, -(x0 * dx + y0 * dy) / len2));
    best = Math.min(best, Math.hypot(x0 + f * dx, y0 + f * dy));
  }
  return best;
}

export function searchTracks(tracks: TrackSummary[], s: SearchState): TrackSummary[] {
  if (!isSearchActive(s)) return tracks;
  const first = s.from || s.to;
  const last = s.to || s.from;
  const [d0, d1] = first <= last ? [first, last] : [last, first];
  const point = searchPoint(s);
  return tracks.filter((t) => {
    // ISO strings of the same form compare in time order.
    if (d0 && (t.end.slice(0, 10) < d0 || t.start.slice(0, 10) > d1)) return false;
    return !point || distanceToTrackKm(t.coords, point[0], point[1]) <= s.km;
  });
}
