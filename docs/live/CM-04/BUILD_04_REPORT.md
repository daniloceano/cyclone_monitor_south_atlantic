# CM-04 — Mandate 04 report: Mac preview refreshed with the antimeridian fix

Executed by Claude Code on Danilo's Mac, 2026-12-16, following [MANDATE-04.md](MANDATE-04.md).
Nothing was published; nothing was written to MASTER, to Danilo's usual clone or to
`site/public/data` of any clone. No Swell access was needed.

**Status: all acceptance criteria met.**

| Step | Result |
|---|---|
| Site source | `main` at `ed492ed` (contains `11a6622`, PR #15), copied with `rsync` (without `node_modules`, `public/data`, `out`, `.next`) to a temporary folder in the session scratch area |
| Data | Reused the mandate-03 copy on the Mac: `MANIFEST.sha256.txt` sha256 `d45aca13…12d3b5`; **92 of 92 files match** (`shasum -c`); no new copy from Swell |
| `npm ci` | ok, 0 vulnerabilities |
| `npm run lint` | **clean** |
| `STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/monitor npm run build` | **exit 0** |
| `BASE_PATH=/monitor npm run test:smoke` | **5 / 5 pass** |
| Server | The old mandate-03 server (PID 70444, only that one) was stopped; the new `out/` is served by `python3 -m http.server 8765 --bind 127.0.0.1` through a `monitor` link. **http://localhost:8765/monitor/** answers 200 and is left running until the Mac restarts or the process is stopped |

## Screenshots (`docs/live/CM-04/screens/`, headless Chrome 1440×900, all < 500 kB)

| | |
|---|---|
| [01_map.png](screens/01_map.png) (replaced) | 25,508 tracks, **no horizontal line across the map** (palette-quantised to stay under 500 kB) |
| [02_region_south_america_continent.png](screens/02_region_south_america_continent.png) (replaced) | Region filter "South America (continent)", 3,208 tracks |
| [06_antimeridian_20190361.png](screens/06_antimeridian_20190361.png) (new) | Cyclone 20190361, map zoomed out one level and panned so the **whole track is visible**: one continuous line from the South Atlantic (27.11° S, 38.41° W) to the end at 171.71° E, with its markers on the line, and one timestep selected (wind quadrants shown) |

The unwrapped longitudes are used only for drawing; the track panel keeps the stored values
(lysis at 171.71° E).

## Not done

- Optional step 5 (switch the Swell catalogue clone to `main` and `git pull`): skipped. It
  is not needed for the preview, and the clone is still on `cm04/updated-database` at
  `1ad4156`, whose content is identical to the catalogue `main` apart from the three removed
  `.DS_Store` files.

## What failed

Nothing failed. The first screenshots of 20190361 were taken with the default zoom, where
the track runs off the right edge of the view; the final one uses a zoom out and a pan,
done through the page's own controls (no site code changed).
