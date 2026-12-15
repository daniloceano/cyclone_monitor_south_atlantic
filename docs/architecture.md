# Architecture

## Repository layout

```
cyclone_monitor_south_atlantic/
├── data/                              # Data (raw CSV not committed)
│   └── raw/
│       └── tracks_SAt_filtered_with_energetics.csv
├── scripts/
│   └── build_site_data.py             # CSV → JSON pipeline (run from project root)
├── site/                              # Next.js web application
│   ├── public/
│   │   └── data/                      # Pre-processed static JSON (committed)
│   │       ├── summary.json
│   │       └── details/{year}.json
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── lib/
│   │   └── types/
│   ├── package.json
│   └── next.config.js
├── docs/
└── README.md
```

## Design principle: no raw CSV in the browser

The source CSV is 172 MB / 631,009 rows. Loading it in the browser would cause
unacceptable initial load times and memory usage. A Python preprocessing script
converts it into two categories of static JSON artefacts, published as plain files with
the site (static export, see [deployment-master.md](deployment-master.md)):

```
CSV (372 MB)  →  summary.json (~10 MB)  +  details/{year}.json (~6.5 MB × 43)
```

The frontend never touches the raw CSV.

## Data flow

```
Initial page load
  → fetch /data/summary.json  (10 MB raw / ~2.5 MB gzip)
  → render all track polylines from summary.tracks[].coords
  → populate filter dropdowns from summary.years / summary.months / summary.regions

User applies filters
  → client-side array.filter() over summary.tracks[]  (no network request)

User clicks a track
  → fetch /data/details/{year}.json  (~6.5 MB raw / ~1.5 MB gzip)
  → find track by id in yearDetails.tracks
  → render CircleMarker for each timestep
  → show TrackDetailPanel with lifecycle info

User clicks a timestep marker
  → read from already-loaded yearDetails object  (no network request)
  → show TimestepDetail with full LEC diagnostics
```

## Component tree

```
page.tsx  (state owner)
├── Header.tsx
├── aside
│   ├── FilterPanel.tsx
│   └── TrackDetailPanel.tsx  (conditional)
│       ├── VorticityTimeSeries.tsx  (vorticity lifecycle chart)
│       ├── LECTimeSeries.tsx  (energy cycle time series)
│       └── LECBoxDiagram.tsx  (energy box diagram)
└── main
    └── CycloneMap.tsx  (dynamic import, ssr: false)
        ├── MapContainer (Leaflet)
        │   ├── TileLayer (CARTO light)
        │   ├── Pane "basins" (z-index 400)
        │   │   └── BasinLayer.tsx  (GeoJSON sedimentary basins)
        │   ├── Pane "tracks" (z-index 500)
        │   │   └── TrackPolyline × N  (canvas renderer)
        │   ├── Pane "timestep-markers" (z-index 650)
        │   │   └── CircleMarker × M  (selected track timesteps only)
        │   ├── Pane "wind100-markers" (z-index 700)
        │   │   └── Wind100MapOverlay.tsx  (wind quadrant visualization)
        │   └── MapClickHandler
        └── Tooltip (Leaflet native)

about/page.tsx  (standalone)
├── Header (inline variant with nav links)
└── Content sections
    ├── Data Sources
    ├── Preprocessing
    ├── Methodology
    ├── Limitations
    └── References
```

### Layer z-index ordering

The map uses explicit Leaflet Panes to control layer ordering:

| Pane | z-index | Contents |
|------|---------|----------|
| basins | 400 | Sedimentary basin polygons (below tracks) |
| tracks | 500 | Cyclone track polylines |
| timestep-markers | 650 | Timestep circle markers |
| wind100-markers | 700 | Wind100 quadrant visualization |

This ensures tracks are always clickable above basin polygons, and timestep
markers are always visible above tracks.

## State management

All state is owned by `page.tsx` and passed down as props. No Context or external
state library — the component tree is shallow enough that prop drilling is clean.

| State | Description |
|-------|-------------|
| `summaryData` | Loaded once on mount; never mutated |
| `filters` | Year/month/region selections |
| `filteredTracks` | Derived via `useMemo` from `summaryData` + `filters` |
| `selectedTrack` | The currently selected `TrackSummary` or null |
| `timesteps` | Full timestep array for selected track (loaded async) |
| `selectedTimestep` | One timestep clicked in the sidebar or on the map |

## Performance choices

| Decision | Rationale |
|----------|-----------|
| Canvas renderer for polylines | 6 789 simultaneous SVG paths causes noticeable jank; canvas handles them smoothly |
| Coordinate downsampling (max 120 pts/track) | Reduces `summary.json` by ~40% with imperceptible visual loss at map zoom levels 3–7 |
| Lazy year-file loading | The 43 year detail files (~6.5 MB each) are only fetched when a user clicks a track from that year |
| Module-level JS cache for loaded files | `Map<year, YearDetails>` in `dataLoader.ts` avoids re-fetching when navigating between tracks in the same year |

## Visualization components

### VorticityTimeSeries

Displays the central vorticity (vor42) time series with lifecycle phase visualization:

- **Data source**: `timesteps[].vor42` and `timesteps[].phase` from year detail files
- **X-axis**: Hour index (0 to n-1 for n timesteps)
- **Y-axis**: vor42 (×10⁻⁵ s⁻¹)
- **Phase visualization**: Colored background regions using `ReferenceArea` from recharts
- **Interactive**: Click on chart to select timestep

Phase colors follow the CycloPhaser convention (de Souza et al., IJC 2024):
- Incipient: `#b1cff2` (light blue)
- Intensification: `#fad99b` (light orange)
- Mature: `#ea9393` (light red)
- Decay: `#ccd3bf` (light green-gray)
- Dissipation: `#9e9e9e` (gray)

### LECTimeSeries / LECBoxDiagram

Energy cycle visualizations from de Souza et al. (Climate Dynamics 2025).
See the About page for methodology details.

## SSR / Leaflet compatibility

Leaflet accesses `window` and `document` at import time, which crashes Next.js SSR.
The map component is imported with `dynamic(() => import('@/components/CycloneMap'), { ssr: false })`.
All Leaflet-specific code lives inside `CycloneMap.tsx` and never executes on the server.

## Access

The site is public and has no login. The password middleware, the `/login` page and
the `/api/auth` routes were removed on 2026-12-13 (see
[`live/DECISIONS.md`](live/DECISIONS.md)): current data are public and the static JSON
under `/data/` was never behind the login anyway. When a sensitive-data section is
added, its protection must be designed so that the protected data are never served as
public static files.

## Deployment

The Next.js app lives in `site/` and is published as a static export on MASTER under
`/monitor/`. See [deployment-master.md](deployment-master.md). The former Vercel
hosting is described, for the record, in [deployment.md](deployment.md).
