# Basin Filter Integration

This document describes the spatial filtering feature that allows users to filter cyclones by their intersection with Brazilian sedimentary basins.

## Overview

The basin filter enables users to:
1. **View basin boundaries** on the map
2. **Select basins** via the filter panel or by clicking on the map
3. **Filter cyclones** that pass through selected basins, with options for:
   - Cyclone center passes through basin
   - Place of the highest 10 m wind (within 6° of the centre) passes through basin
   - Either condition (default)

## Data Pipeline

### Source Data

Basin boundaries are sourced from ESRI Shapefiles stored in `data/sedimentary_basins/`. Each basin has its own folder containing:
- `bacias_gishub_db.shp` — Geometry
- `bacias_gishub_db.shx` — Index
- `bacias_gishub_db.dbf` — Attributes
- `bacias_gishub_db.prj` — CRS definition (EPSG:4326)

### Processing Scripts

#### 1. `scripts/process_sedimentary_basins.py`

Reads all shapefiles and produces a combined GeoJSON for the web application.

**Input**: `data/sedimentary_basins/{basin}/bacias_gishub_db.shp`

**Output**: `site/public/data/basins.geojson`

**Processing**:
- Validates all geometries (fixes invalid ones)
- Verifies CRS is WGS84 (EPSG:4326)
- Normalizes basin IDs (lowercase, accents removed, underscores to hyphens)
- Creates display names (e.g., "Bacia de Santos", "Bacia do Ceará")
- Computes bounding boxes for efficient spatial queries

**Running**:
```bash
python3 scripts/process_sedimentary_basins.py
```

#### 2. `scripts/compute_basin_intersections.py`

Pre-computes which basins each cyclone track intersects, enabling instant filtering in the frontend.

**Input**:
- `site/public/data/basins.geojson` — Basin polygons
- `site/public/data/summary.json` — Track center coordinates
- `site/public/data/details/{year}.json` — `wind10`: speed and place of the highest 10 m wind at every hour

**Output**: `site/public/data/basin_intersections.json`

**Processing**:
- For each track, tests point-in-polygon for all center positions
- For each track, tests point-in-polygon for all maximum wind positions
- Uses bounding box filtering for efficiency
- Computes per-basin statistics

**Running**:
```bash
python3 scripts/compute_basin_intersections.py
```

### Generated Data Files

| File | Size | Description |
|------|------|-------------|
| `basins.geojson` | ~614 KB | GeoJSON FeatureCollection with all 16 basins |
| `basin_intersections.json` | ~172 KB | Pre-computed track-basin intersections |

> The filter modes are documented under [Modes](#modes) below.

## Frontend Implementation

### Components

1. **FilterPanel.tsx** — Basin filter UI
   - Basin selector (multi-select)
   - Filter mode selector (center / wind_max / any)
   - Track counts per basin

2. **CycloneMap.tsx** — Basin layer on map
   - Basin polygons with teal styling
   - Hover effects
   - Click-to-select functionality
   - Selected basin highlighting

3. **page.tsx** — State management
   - Basin data loading
   - Filter state management
   - Integration with existing filters

### Type Definitions

```typescript
// Filter mode
type BasinFilterMode = "center" | "wind_max" | "any";

// Filter state
interface BasinFilterState {
  selectedBasins: string[];
  mode: BasinFilterMode;
}

// Basin feature from GeoJSON
interface BasinFeature {
  type: "Feature";
  id: string;
  properties: {
    id: string;
    name: string;
    display_name: string;
    bbox: [number, number, number, number];
    area_km2: number;
  };
  geometry: GeoJSON.Polygon;
}
```

### Filter Logic

The filter operates on pre-computed intersection data:

```typescript
function filterTracksByBasin(
  tracks: TrackSummary[],
  basinFilter: BasinFilterState,
  intersections: BasinIntersections | null
): TrackSummary[] {
  if (selectedBasins.length === 0) return tracks;
  
  return tracks.filter(track => {
    const trackData = intersections.tracks[track.id];
    if (!trackData) return false;
    
    // Get relevant basin list based on mode
    const relevantBasins = 
      mode === "center" ? trackData.center :
      mode === "wind_max" ? trackData.wind :
      [...trackData.center, ...trackData.wind];
    
    // Check if track intersects any selected basin
    return relevantBasins.some(b => selectedBasins.includes(b));
  });
}
```

## Adding New Basins

To add a new basin:

1. Place shapefile (`.shp`, `.shx`, `.dbf`, `.prj`) in a new folder under `data/sedimentary_basins/`
2. Ensure the shapefile uses EPSG:4326 (WGS84) coordinate system
3. Run the processing scripts:
   ```bash
   python3 scripts/process_sedimentary_basins.py
   python3 scripts/compute_basin_intersections.py
   ```
4. Rebuild the web application:
   ```bash
   cd site && npm run build
   ```

## Limitations

1. **Static intersection data**: Intersections are pre-computed; runtime spatial queries are not performed. This enables fast filtering but requires re-running scripts if track data changes.

2. **Wind coverage**: every cyclone has the highest 10 m wind and its place at every hour (front CM-14). A track with no intersection record simply intersects no basin.

3. **Point-in-polygon precision**: The filter tests individual points (cyclone center, wind max position) against basin polygons. It does not consider track segments or buffer zones.

4. **Northern basins**: Due to the nature of extratropical cyclones in the South Atlantic, basins north of ~15°S have essentially no cyclone intersections in this dataset.

## CRS and Projections

- **Source shapefiles**: All use EPSG:4326 (WGS84)
- **Web application**: Uses EPSG:4326 for Leaflet
- **No reprojection needed**: All data remains in WGS84 throughout the pipeline

The processing script validates CRS for each shapefile and will reproject if necessary, but in practice all current basins are already in WGS84.

---

## Modes

| Mode | Test |
|---|---|
| `center` | the cyclone centre, on the drawn line (one point every 6 hours) |
| `wind_max` | the place of the highest 10 m wind within 6° of the centre, at any hour |
| `any` | either of them |

Until front CM-14 (2026-12-29) the wind came from the per-quadrant data of the previous monitor, at 10 m and 100 m, for
part of the cyclones, and a second control chose the height. That control and the 100 m wind are gone.

## Precomputed data

`scripts/compute_basin_intersections.py` stores two sets per track, `center` and `wind`; the union is made in the
browser. Per-basin counts are stored for the three modes (`center`, `wind_max`, `any`); they are counts of the whole
catalogue, not of the current filter.

```json
"19790063": {"center": [], "wind": ["pelotas"]}
```

With data of the previous monitor, which have no `wind`, the site tests the centre only.
