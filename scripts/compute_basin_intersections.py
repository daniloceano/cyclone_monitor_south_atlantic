#!/usr/bin/env python3
"""
Compute spatial intersections between cyclone tracks and sedimentary basins.

For each track, this script determines which basins are traversed by:
1. The cyclone center
2. The place of the highest 10 m wind within 6 degrees of the centre (every hour)

Only these two sets are stored; the union "centre or wind" is made in the browser.

This pre-computation enables efficient spatial filtering in the web frontend
without requiring runtime geometry operations.

Input:
    site/public/data/basins.geojson       - Basin polygons
    site/public/data/summary.json         - Track summaries with coordinates
    site/public/data/details/{year}.json  - "wind10": [speed, lon, lat] at every timestep
                                            (scripts/build_site_data_from_catalogue.py)

Output:
    site/public/data/basin_intersections.json
"""

import json
import os
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Dict, List, Optional, Set, Tuple

from shapely.geometry import Point, shape
from shapely.prepared import prep

# Project paths
PROJECT_ROOT = Path(__file__).parent.parent
# --data-dir (or SITE_DATA_DIR) points at another output folder, e.g. one built by
# scripts/build_site_data_from_catalogue.py; default is the site's data folder.
DATA_DIR = Path(os.environ.get("SITE_DATA_DIR", PROJECT_ROOT / "site" / "public" / "data"))
if "--data-dir" in sys.argv:
    DATA_DIR = Path(sys.argv[sys.argv.index("--data-dir") + 1])
BASINS_PATH = DATA_DIR / "basins.geojson"
SUMMARY_PATH = DATA_DIR / "summary.json"
DETAILS_DIR = DATA_DIR / "details"

OUTPUT_PATH = DATA_DIR / "basin_intersections.json"


def load_basins() -> Dict[str, dict]:
    """
    Load basin polygons and create prepared geometries for efficient spatial queries.
    
    Returns:
        Dict mapping basin_id -> {
            'geometry': PreparedGeometry,
            'bbox': (minx, miny, maxx, maxy),
            'name': str
        }
    """
    print("Loading basins...")
    with open(BASINS_PATH, 'r', encoding='utf-8') as f:
        geojson = json.load(f)
    
    basins = {}
    for feature in geojson['features']:
        basin_id = feature['id']
        geometry = shape(feature['geometry'])
        prepared_geom = prep(geometry)
        bbox = tuple(feature['properties']['bbox'])
        
        basins[basin_id] = {
            'geometry': prepared_geom,
            'raw_geometry': geometry,
            'bbox': bbox,
            'name': feature['properties']['display_name'],
        }
    
    print(f"  Loaded {len(basins)} basins")
    return basins


def point_in_any_basin(
    lon: float, 
    lat: float, 
    basins: Dict[str, dict]
) -> List[str]:
    """
    Find all basins that contain the given point.
    
    Uses bounding box pre-filtering for efficiency.
    
    Returns:
        List of basin IDs that contain the point.
    """
    point = Point(lon, lat)
    containing_basins = []
    
    for basin_id, basin_data in basins.items():
        minx, miny, maxx, maxy = basin_data['bbox']
        
        # Quick bbox check first
        if not (minx <= lon <= maxx and miny <= lat <= maxy):
            continue
        
        # Precise point-in-polygon check
        if basin_data['geometry'].contains(point):
            containing_basins.append(basin_id)
    
    return containing_basins


def load_summary_tracks() -> Tuple[List[dict], Dict[int, List[Tuple[float, float]]]]:
    """
    Load track summaries and extract center coordinates.
    
    Returns:
        (tracks_list, track_centers_dict)
        track_centers_dict: track_id -> [(lon, lat), ...]
    """
    print("Loading track summaries...")
    with open(SUMMARY_PATH, 'r', encoding='utf-8') as f:
        summary = json.load(f)
    
    tracks = summary['tracks']
    track_centers = {}
    
    for track in tracks:
        track_id = track['id']
        coords = track['coords']  # List of [lon, lat]
        track_centers[track_id] = [(c[0], c[1]) for c in coords]
    
    print(f"  Loaded {len(tracks)} tracks")
    return tracks, track_centers


def load_wind_positions(years: List[int]) -> Dict[int, List[Tuple[float, float]]]:
    """Place of the highest 10 m wind at every timestep: {track_id: [(lon, lat), ...]}."""
    print("Loading wind positions...")
    positions: Dict[int, List[Tuple[float, float]]] = {}
    for year in sorted(years):
        path = DETAILS_DIR / f"{year}.json"
        if not path.exists():
            continue
        with open(path, "r", encoding="utf-8") as f:
            tracks = json.load(f)["tracks"]
        for tid, detail in tracks.items():
            places = [tuple(ts["wind10"][1:]) for ts in detail.get("timesteps", []) if "wind10" in ts]
            if places:
                positions[int(tid)] = places
    if not positions:
        raise SystemExit(f"{DETAILS_DIR}: no timestep has wind10; build the data with "
                         "scripts/build_site_data_from_catalogue.py")
    print(f"  {len(positions):,} tracks with wind positions")
    return positions


def compute_intersections(
    basins: Dict[str, dict],
    track_centers: Dict[int, List[Tuple[float, float]]],
    wind_positions: Dict[int, List[Tuple[float, float]]],
) -> Dict[int, dict]:
    """{track_id: {'center': [...], 'wind': [...]}}, only for tracks that meet a basin."""
    print("Computing intersections...")

    def basins_of(places) -> Set[str]:
        found: Set[str] = set()
        for lon, lat in places:
            found.update(point_in_any_basin(lon, lat, basins))
        return found

    intersections = {}
    total = len(track_centers)
    for i, track_id in enumerate(sorted(track_centers)):
        if (i + 1) % 1000 == 0:
            print(f"  Progress: {i+1}/{total} tracks")
        center = basins_of(track_centers[track_id])
        wind = basins_of(wind_positions.get(track_id, []))
        if center or wind:
            intersections[track_id] = {"center": sorted(center), "wind": sorted(wind)}

    print(f"  Completed: {len(intersections)}/{total} tracks intersect at least one basin")
    return intersections


def compute_basin_statistics(
    intersections: Dict[int, dict],
    basins: Dict[str, dict],
) -> Dict[str, dict]:
    """
    Per-basin track counts, one per filter mode of the site: center, wind_max, any.

    These are dataset-wide counts, shown next to each basin in the filter, not
    counts within the currently applied filter.
    """
    stats = {bid: {"center": 0, "wind_max": 0, "any": 0} for bid in basins}
    for data in intersections.values():
        center, wind = set(data["center"]), set(data["wind"])
        for mode, found in (("center", center), ("wind_max", wind), ("any", center | wind)):
            for bid in found:
                stats[bid][mode] += 1
    return stats


def save_output(
    intersections: Dict[int, dict],
    basin_stats: Dict[str, dict],
    basins: Dict[str, dict],
) -> None:
    """Save intersection data to JSON."""
    
    # Convert track_id keys to strings for JSON
    tracks_data = {str(k): v for k, v in intersections.items()}
    
    # Add basin metadata
    basin_meta = {}
    for basin_id, basin_data in basins.items():
        basin_meta[basin_id] = {
            'name': basin_data['name'],
            'stats': basin_stats[basin_id],
        }
    
    output = {
        'metadata': {
            'generated': datetime.now(timezone.utc).isoformat(timespec='seconds'),
            'description': 'Pre-computed spatial intersections between cyclone tracks and sedimentary basins',
            'total_tracks_with_intersections': len(intersections),
            'basins_used': len(basins),
        },
        'basins': basin_meta,
        'tracks': tracks_data,
    }
    
    # Write minified JSON
    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    with open(OUTPUT_PATH, 'w', encoding='utf-8') as f:
        json.dump(output, f, ensure_ascii=False, separators=(',', ':'))
    
    size_kb = OUTPUT_PATH.stat().st_size / 1024
    print(f"\nOutput written to: {OUTPUT_PATH}")
    print(f"File size: {size_kb:.1f} KB")


def main():
    """Main entry point."""
    print("=" * 60)
    print("Computing Basin-Track Intersections")
    print("=" * 60)
    print()
    
    try:
        # Load data
        basins = load_basins()
        tracks, track_centers = load_summary_tracks()
        
        # Get list of years from tracks
        years = sorted(set(t['year'] for t in tracks))
        wind_positions = load_wind_positions(years)
        
        # Compute intersections
        intersections = compute_intersections(basins, track_centers, wind_positions)
        
        # Compute statistics
        basin_stats = compute_basin_statistics(intersections, basins)
        
        # Print summary
        print("\nBasin intersection statistics:")
        print("-" * 78)
        print(f"{'Basin':<26} {'Center':>8} {'Wind':>8} {'Any':>8}")
        print("-" * 78)
        for basin_id in sorted(basins.keys()):
            st = basin_stats[basin_id]
            name = basins[basin_id]['name']
            if len(name) > 24:
                name = name[:21] + "..."
            print(f"{name:<26} {st['center']:>8} {st['wind_max']:>8} {st['any']:>8}")
        print("-" * 78)
        
        # Save output
        save_output(intersections, basin_stats, basins)
        
        print("\n✓ Intersection computation complete!")
        return 0
        
    except Exception as e:
        import traceback
        print(f"\n✗ Error: {e}", file=sys.stderr)
        traceback.print_exc()
        return 1


if __name__ == "__main__":
    sys.exit(main())
