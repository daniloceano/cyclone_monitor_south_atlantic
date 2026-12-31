# CM-14 — Run 02: site data and preview (mandate 02)

**State: done on 2026-12-30. The preview is ready at `http://localhost:8767/monitor/` on Danilo's Mac. Nothing published, MASTER not contacted.**
It took four connections (two authorised at first, two more after a stop caused by a wrong test). Sections are in the order things happened.

## Conditions (checked on the Mac, 2026-12-29)

All four met: Part B done for the three stores; CM-10/CM-11 data live and accepted (mandate 01 of CM-12, `QUEUE.md`); `main`
includes `756f67d`, PR #35 and the three sources; PR #43 and `FieldsWindow.tsx` present.

## Connection A — 2026-12-29, 19:04:32 to 19:04:59 UTC

- Right after an MPAS watcher's query (next one 368 s later), with no other ssh process on the Mac. Nothing of MPAS was touched.
- Before: `/home` 274 GB free, storage area 318 TB free. `cm15copy` (started 19:00:44 UTC) and the three `lec-*` sessions
  were running and were not touched. LEC: 3.93 s per time (5,040 times done at 19:04:05).
- Started [`run_02/run.sh`](run_02/run.sh) in `tmux` session `cm14m02`, lowered priority. Work folder
  `/home/danilocs/cm14_tmp/mandate02/` (`state`, `run.log`, `results/`); new build `/home/danilocs/cyclone_monitor_site_data/2026-12-29-cm14/`.
- When the connection closed: steps 9 and 10 done (54 rows of cases; 7 of 300 low wind points), `git pull` of the site clone running.

## Connection B — how

One ssh call running `bash /home/danilocs/cm14_tmp/mandate02/bring.sh`, which writes one tar to stdout (data only if the last state is
`DONE`), limited to 20 MB/s on the Mac, extracted into a new empty folder. Wait for a safe window with
[`run_02/gate.sh`](run_02/gate.sh) and check that no other ssh, CM-15's included, is connected.

## Connection B — 2026-12-29, 22:05:06 to 22:05:08 UTC

One ssh call, right after an MPAS watcher's query (next one 382 s later), with no other ssh process on the Mac. The last state was
`FAILED at: 2 checks`, so only the state, the log and the small result files came (72 kB). No site data was brought.
`cm15copy` and the `lec-*` sessions were running and were not touched.

## Result of the build (step 2)

Site clone at `a3196fb`. Build and basin intersections both finished, 19:05:06 to 19:12:43 UTC. [`run_02/checks.json`](run_02/checks.json),
[`run_02/build_log.json`](run_02/build_log.json):

| Check | Result |
|---|---|
| `problems`, `warnings` | empty (so no point without a 10 m wind was reported) |
| `wind025` | 61,392 times, 61,392 files, 7.13 GB |
| `waves` | 61,392 times, 184,176 files, 2.70 GB |
| `sst` | 15,348 times, 15,348 files, 1.07 GB |
| `satellite`, `era5` | equal to `2026-12-23-cm11` |
| `counts` | equal but the wind: `with_wind10` 25,508 = `tracks`; `with_wind100` gone |
| no `wind/` folder | pass |
| `sources.json` has the three entries | reported **FAIL**, wrongly |

**The wrong test.** It looked for `era5_ocean`, `explosive_deepening` and `cps_notable` at the top level of `sources.json`; they are under
its `sources` key. The registry the build used has the same sha256 as the one in the repository, and that one has the three under
`sources`. The written `sources.json` in the build was not read back.

## Not done

- On Swell: `MANIFEST.sha256.txt`, the list of files that differ from `2026-12-23-cm11`, the sizes (step 8), the list of files for the Mac.
- Steps 3 to 7: Mac copy, preview, tests, passage comparison, times, screenshots.
- `CASES_CHECK.md` and `LOW_WIND_POINTS.md` were not written. Their raw tables came: [`run_02/cases.csv`](run_02/cases.csv) (54 rows)
  and [`run_02/low_wind.csv`](run_02/low_wind.csv) (the hours around the 7 low points of 300).

## To finish, if Danilo authorises it

The build in `/home/danilocs/cyclone_monitor_site_data/2026-12-29-cm14/` stays and need not be made again. It takes two more connections:
one to correct the test (`["sources"]`) and run `checks.py` and `manifest.py` in `tmux`, one later to bring the files with `bring.sh`.
The duration of the manifest (about 1.5 million files) was not measured.

## LEC pace

3.93 s per time at 19:04 UTC and 3.95 s at 22:04 UTC. `retried_requests` went from 0 to 132, with no failure listed; cause not looked into.

## Connection C — 2026-12-30, 01:51:00 to 01:51:28 UTC

Authorised by Danilo ("Sim" to two more connections, same conditions). Right after an MPAS watcher's query (next one 497 s later), with no other ssh
process on the Mac. Sent [`run_02/checks_v2.py`](run_02/checks_v2.py) (only change: `["sources"]`; 12 of 12 pass on the Mac and on Swell) and
[`run_02/resume.sh`](run_02/resume.sh), started in `tmux` session `cm14m02`. Nothing is rebuilt. When the connection closed, the manifest was being made.
`/home` had 263 GB free. `cm15copy` and the `lec-*` sessions were not touched.

Steps 9 and 10 are written: [`../CM-08/CASES_CHECK.md`](../CM-08/CASES_CHECK.md), [`LOW_WIND_POINTS.md`](LOW_WIND_POINTS.md).
Connection D is the same `bring.sh` call of connection B.

## Connection D — 2026-12-30, 10:37:50 to 10:44:52 UTC

Right after an MPAS watcher's query, with no other ssh process on the Mac. One stream at up to 20 MB/s: 1.62 GB in 421 s, every part exit 0.
Last state on Swell: `DONE` (01:56:25 UTC; checks and manifest took 323 s). `cm15copy` was no longer in `tmux`; this front did not touch it.

## Step 8 — build and sizes

`/home/danilocs/cyclone_monitor_site_data/2026-12-29-cm14/` (code `a3196fb`); `MANIFEST.sha256.txt` sha256 `879a85ec…79f7`.

| Part | Files | Bytes |
|---|---:|---:|
| `wind025/` | 61,433 | 7,131,378,081 |
| `waves/` | 184,217 | 2,701,292,959 |
| `sst/` | 15,716 | 1,086,758,784 |
| All new or changed against `2026-12-23-cm11` | 261,415 | 11,309,701,685 |
| Whole `data/` | 1,491,602 | 65,243,501,830 |

Outside the three stores 49 files differ: `SOURCES.md`, `sources.json`, `basin_intersections.json`, `build_log.json`, `catalogue_stats.json`, the two
`summary` files and the 42 `details/`. The only 43 files of the earlier build that are gone are in `wind/`.
Space on Swell: `/home` 274 GB free before, 263 GB after (30 GB needed); storage area 318 TB.

## Step 3 — Mac copy

`~/cm14_site_data/2026-12-29-cm14/data/`: hard links of the CM-11 tree without `wind/`, then the 25,336 files brought (1.46 GB) put in place in the new
tree only. All four years (1996, 1997, 2018, 2019). The files brought and the six passage files match their sha256, and so does the **whole new tree,
85,991 files, 0 failures**. Mac free space afterwards: 42 GB.

## Step 4 — preview

Copy of `site/` at `a3196fb` in `~/cm14_site_data/_preview/`. `npm ci` ok, `npm run lint` no issues, static build ok, `npm run test:smoke`
**10 of 10**, the explosive-cyclone check of CM-08 included. Served on 127.0.0.1:8767 by `python3 -m http.server`, until the Mac restarts.
Only 1996, 1997, 2018 and 2019 have wind, waves and sea temperature here; satellite and ERA5 fields only 1997 and 2019, as in the CM-11 copy.

## Step 5 — passage in the browser against Swell

Headless Chrome, mouse on the grid point (within 0.003°), places at least three grid points inside the cyclone's patch. **All 24 readings equal
Swell's** (12 places, in `em=max` and `em=hours`): strongest value = array `max`, hours = `steps_p95` × 6.

| Layer | Cyclone | Places (lat, lon): strongest value and hours, equal on Swell and screen |
|---|---|---|
| wind | 20190612 | 49.00 S 12.50 W: 7.9 m/s, 0 h · 26.75 S 51.50 W: 7.1 m/s, 6 h · 38.25 S 29.00 W: 20.3 m/s, 18 h |
| wind | 19970361 | 40.00 S 32.75 W: 10.4 m/s, 0 h · 41.25 S 44.75 W: 16.2 m/s, 6 h · 31.25 S 60.00 W (land): 11.2 m/s, 48 h |
| waves | 20190612 | 28.0 S 8.0 W: 4.1 m, 18 h · 30.5 S 10.0 W: 4.6 m, 24 h · 36.5 S 14.5 W: 6.6 m, 30 h |
| waves | 19970361 | 36.5 S 2.0 E: 10.1 m, 12 h · 32.5 S 7.5 W: 5.1 m, 24 h · 43.0 S 58.5 W: 5.4 m, 72 h |

## Step 6 — time to open

Local server, so no network time: on MASTER it will be longer. From choosing the layer until the field is on the map.

| Cyclone | wind `value` | wind `hours` | waves `value` | waves `hours` |
|---|---|---|---|---|
| 20190612 (71 time steps) | 0.12 s, 0.48 MB | 0.17 s, 1.65 MB | 0.13 s, 0.08 MB | 0.16 s, 1.06 MB |
| 20190419 (391 time steps, longest of 2019) | 0.14 s, 0.48 MB | 0.35 s, 7.95 MB | 0.13 s, 0.08 MB | 0.51 s, 3.41 MB |

## Step 7 — screenshots and interface checks

1440×900, all under 180 kB, in [`screens/`](screens/); 20190612 at its strongest hour (2019-09-10 11 UTC, 23.3 m/s).

- Wind: [value](screens/01_wind_value.webp), [compared](screens/02_wind_compared.webp), [limits](screens/03_wind_limits.webp), [max](screens/04_wind_max.webp), [hours](screens/05_wind_hours.webp), [hours, English](screens/11_wind_hours_en.webp).
- Waves: [value](screens/06_waves_value.webp), [limits](screens/07_waves_limits.webp), [hours](screens/08_waves_hours.webp). Sea temperature: [value](screens/09_sst_value.webp), [compared](screens/10_sst_compared.webp).
- [Map coloured by the 10 m wind](screens/12_map_wind10.webp), [panel with the chart](screens/13_panel_wind_series.webp), [wind of the chosen time](screens/14_panel_wind_time.webp), [satellite with ERA5 Surface](screens/15_satellite_and_surface.webp), [side menu hidden](screens/16_menu_hidden.webp).

| Check | Result |
|---|---|
| Arrows of the satellite and of the ERA5 Surface times, next and previous | change the time |
| Click on another time step of the track: no layer, wind, waves | opens it in the three |
| "100 m" or "quadrant" in the text of the screens photographed and of About | not found |
| Console errors | only the 404 of `favicon.ico` on the local server |

The time arrows of the wind, wave and sea temperature layers were not clicked.

Scripts and raw results of steps 5 to 8: [`run_02/browser/`](run_02/browser/), [`run_02/sizes.json`](run_02/sizes.json),
[`run_02/differs.txt`](run_02/differs.txt).

## What failed

- The wrong test of the sources (above), which cost two more connections.
- A first run of the browser comparison put the mouse 40 pixels off the points (a mistake of the script, seen in the recorded position);
  the table is from the corrected run.

## For Danilo at the visual acceptance

- The numbers by quadrant left the panel together with the 100 m wind (T6c). This was the mother's reading, to be confirmed here.

## Run 02B — 2026-12-30: preview refreshed with Danilo's four changes

[Mandate 02B](MANDATE-02B.md). No connection to Swell or MASTER, no data copied. Code `1803446` (same `site/`, `scripts/` and `data/` as `3aeda71`), copy in
`~/cm14_site_data/_preview_02b/`, data as hard links of the run 02 tree; only `sources.json` and `SOURCES.md` written again from the commit (the copy
of the registry inside `summary.json` is still the one of the build). `npm ci`, lint, static build ok; smoke **10/10**. The server of run 02 on port 8767
was stopped and the new build is served on the same address (127.0.0.1, PID 67681). The first build stays on disk.

**Checks** (headless Chrome, 1440×900, 20190612 and 19970361): no console error but the 404 of `favicon.ico`.

- `era=jet250`: blue to purple, legend from 40.
- Previous and next of `wind`, `windx`, `waves`, `sst`: the time changes, in both cyclones.
- Side menu dragged 200 px: 384 → 584 → 384 px; map 1026 → 826 → 1026 px.
- Opacity 100 % in satellite and ERA5 at first load; coast visible over the colours.
- Hours at the same places (`em=hours`). With `ed` absent, the wind hours of 20190612 (0, 6, 18 h) equal the table of step 5; so do all other default values.

| Cyclone | Place (lat, lon) | Wind: year / month / limits (17.5 m/s) | Waves: year / month / limits (3 m) |
|---|---|---|---|
| 20190612 | wind 49.00 S 12.50 W · waves 28.0 S 8.0 W | 0 / 0 / 0 | 18 / 12 / 30 |
| 20190612 | wind 26.75 S 51.50 W · waves 30.5 S 10.0 W | 6 / 6 / 0 | 24 / 18 / 24 |
| 20190612 | wind 38.25 S 29.00 W · waves 36.5 S 14.5 W | 18 / 18 / 6 | 30 / 30 / 54 |
| 19970361 | wind 40.00 S 32.75 W · waves 36.5 S 2.0 E | 0 / 0 / 0 | 12 / 12 / 12 |
| 19970361 | wind 41.25 S 44.75 W · waves 32.5 S 7.5 W | 6 / 6 / 0 | 24 / 18 / 24 |
| 19970361 | wind 31.25 S 60.00 W · waves 43.0 S 58.5 W | 48 / 48 / 0 | 72 / 60 / 84 |

The wind hours of year and month are equal at these six places. So that this was not taken on trust, 171 places around 20190612 were compared: 60 have
hours under either definition and 8 of them differ.

Screenshots: [jet](screens/02b_jet.webp), [wind extremes, hours, month](screens/02b_windx_hours_month.webp),
[wave extremes, hours, limits](screens/02b_wavesx_hours_limits.webp), [wide menu](screens/02b_menu_wide.webp).

**Failed:** nothing.
