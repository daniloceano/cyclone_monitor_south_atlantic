/**
 * CSV files with their sources (front CM-13, IDEAS I-27). The first lines, starting with "#", say
 * where the values come from, how to cite them and under which licence, from the provenance registry
 * (data/metadata/sources.json) as on the About page. Column names and notes are in English, decimal
 * point, UTC: the file is the same in both languages of the site.
 */

import { Tracks, speedOf } from "@/lib/analysis";
import { loadSources } from "@/lib/dataLoader";
import type { SourceEntry, Timestep, TrackSummary } from "@/types/cyclone";

/**
 * Shows the download buttons and their text in About. On by decision of Danilo (2026-12-31), although the
 * updated tracks, data of C. B. Gramcianinov, have no DOI yet: each file says so in its first lines.
 */
export const DOWNLOADS: boolean = true;

const SITE = "https://master.iag.usp.br/monitor/";
const REGISTRY_KEYS: [string, string][] = [
  ["catalogue", "Tracks, vorticity and 10 m wind"],
  ["tracking_method", "Published version of the track database and tracking method"],
  ["genesis_regions", "Genesis regions"],
  ["lifecycle_phases", "Life-cycle phases"],
  ["era5", "Reanalysis behind all values"],
];

/** One physical line, whatever the registry holds. */
const line = (s: string) => `# ${s.replace(/\s+/g, " ").trim()}`;

function cite(label: string, e: SourceEntry): string {
  const parts = [
    `${e.authors?.join("; ") ?? ""}${e.year ? ` (${e.year})` : ""}`.trim(),
    e.name,
    e.journal,
    e.version && `version: ${e.version}`,
    e.doi ? `https://doi.org/${e.doi}` : e.url,
    e.pending && "NOT PUBLISHED YET: it will have its own DOI; until then, cite the published version too",
    e.license && `licence: ${e.license}`,
  ];
  return line(`${label}: ${parts.filter(Boolean).join(". ").replace(/\.\. /g, ". ")}`);
}

export async function sourceLines(content: string, link: string, more: [string, string][] = []): Promise<string[]> {
  const registry = await loadSources();
  // Never a file without its sources.
  if (!registry) throw new Error("sources.json did not load");
  return [
    line("South Atlantic Cyclone Monitor, IAG-USP"),
    line(content),
    line(`Downloaded ${new Date().toISOString().slice(0, 10)} from ${link}`),
    line(`Please cite the sources below and the monitor (${SITE}).`),
    ...[...REGISTRY_KEYS, ...more].flatMap(([key, label]) => {
      const e = registry.sources[key] ?? registry.additional_references?.[key];
      return e ? [cite(label, e)] : [];
    }),
    line("Contains modified Copernicus Climate Change Service information; neither the European Commission nor ECMWF is responsible for any use of it."),
    line("Times in UTC. Vorticity: 850 hPa, T42, magnitude (positive for these Southern Hemisphere cyclones), 1e-5 s-1."),
    line("Wind: highest ERA5 10 m wind within 6 degrees of the centre, mean wind without gusts; it tends to be below the real peaks, and it may be too low when the centre is just east of 0 degrees."),
  ];
}

const cell = (v: string | number | undefined | null) => {
  const s = v === undefined || v === null ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
export const csv = (head: string[], columns: string[], rows: (string | number | undefined | null)[][]) =>
  [...head, columns.join(","), ...rows.map((r) => r.map(cell).join(","))].join("\n") + "\n";

function save(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

export async function downloadCyclone(track: TrackSummary, steps: Timestep[]) {
  const head = await sourceLines(`Cyclone ${track.id}, every hour`, `${SITE}?c=${track.id}`);
  save(
    `cyclone_${track.id}.csv`,
    csv(
      head,
      ["track_id", "time_utc", "lat", "lon", "vorticity_1e-5_s-1", "phase", "wind10_m_s-1", "wind10_lat", "wind10_lon"],
      steps.map((s) => [track.id, s.date, s.lat, s.lon, s.vor42, s.phase, s.wind10?.[0], s.wind10?.[2], s.wind10?.[1]])
    )
  );
}

const LIST_COLUMNS = [
  "track_id", "genesis_utc", "genesis_lat", "genesis_lon", "genesis_region", "genesis_on_south_america", "crosses_south_atlantic",
  "lysis_utc", "lysis_lat", "lysis_lon", "duration_h", "distance_km", "mean_speed_km_h", "direction_deg", "phases",
  "max_vorticity_1e-5_s-1", "max_wind10_m_s-1",
];
const LIST_NOTES = [
  line("distance_km: length of the hourly track. direction_deg: where the cyclone goes to, clockwise from north, mean of its life."),
  line("phases: I incipient, G intensification, M mature, D decay, R residual, in order."),
];

/** `extra` adds columns, such as the passage by a place, to each cyclone. */
export async function downloadList(
  t: Tracks, tracks: TrackSummary[], link: string, name: string, content: string,
  extra?: { sources?: [string, string][]; columns: string[]; note: string; of: (track: TrackSummary) => (string | number)[] }
) {
  const head = await sourceLines(content, link, extra?.sources);
  save(
    name,
    csv(
      [...head, ...LIST_NOTES, ...(extra ? [line(extra.note)] : [])],
      [...LIST_COLUMNS, ...(extra?.columns ?? [])],
      tracks.map((s) => {
        const k = t.index.get(s.id);
        if (k === undefined) throw new Error(`cyclone ${s.id} has no positions`);
        return [
          s.id, s.start, s.genesis_lat, s.genesis_lon, s.genesis_region, Number(!!s.genesis_on_continent),
          Number(!!s.touches_south_atlantic), s.end, s.lysis_lat, s.lysis_lon, s.duration_h, t.distance[k],
          speedOf(t, k).toFixed(1), t.direction[k], t.sequences[t.sequence[k]], s.max_vor42, s.max_wind10_6deg,
          ...(extra?.of(s) ?? []),
        ];
      })
    )
  );
}
