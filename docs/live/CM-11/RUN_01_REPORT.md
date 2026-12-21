# CM-11 — Run 01 report (mandate [MANDATE-01.md](MANDATE-01.md))

Executed by Claude Code on Danilo's Mac, Swell through ssh with key. No CDS key used;
only the public ARCO-ERA5 bucket (`storage.googleapis.com`) was read. Nothing published
on MASTER. Times in UTC (Swell's clock is UTC).

## Part A — 2026-12-21

### Swell sharing (checked before the sample and before the run)

- Load ≈ 101 on 112 cores (another user's WRF, Danilo's MPAS `atmosphere_model`).
- CM-06 running: `lec_climatology_rerun.pipeline pilot` with 5 download workers
  (run root `/p1-swell/danilocs/lec_catalogue_v1`). CM-10 running: tmux `cm10sample`
  (`make_satellite_values.py sample --workers 3 --conns 1`).
- Because CM-06 is running and the load is high, **`--conns 1`** was used for both the
  sample and the run (mandate rule). The run resumes by itself; it can be restarted later
  with `--conns 2` if Swell is quieter.

### Swell space

`df -h` on `/home` (holds `data/processed/`): 1.3 T size, 556 G used, **681 G free**
(≥ 60 GB needed). OK.

### Code and tests

- Catalogue clone `/home/danilocs/south-atlantic-cyclone-catalogue/` on `main` at
  `2438284` ("CM-11: regional ERA5 store for the site (#9)"), up to date with origin.
- `pip install -e ".[era5]"` in `sacat312`: `numcodecs 0.17.1`, `requests 2.34.2`.
- `pytest -q tests/test_era5_encoding.py`: **13 passed**.

### Plan

`make_era5_fields.py plan`: 1979-01-01T00 → 2021-01-07T00, **61,389 times, 7,675
groups, 491,112 files, read estimate 1.028 TB** — matches the expected values.

### Sample (`sample --n-groups 12 --conns 1`)

Log: `/home/danilocs/cm11_tmp/era5_sample.log` (exit 0). Result:
`data/processed/era5_sample_work/sample_run.json` (2026-12-21T18:17:23Z).

| Quantity | Value |
|---|---|
| Groups | 3652, 4350, 5047, 5745, 6443, 7140, 7838, 8535, 9233, 9931, 10628, 11326 (spread over the range) |
| Read per group | 133.7 MB (8 times) |
| Read rate per group (MB/s) | 8.7, 9.5, 9.4, 9.2, 9.3, 9.2, 8.5, 9.5, 8.9, 9.3, 10.5, 9.3 (mean ≈ 9.3) |
| Seconds per group (mean) | 16.5 |
| kB per time by field | msl 41.1 · u10 57.7 · v10 57.1 · z500 31.7 · u500 58.1 · v500 60.4 · u250 61.1 · v250 63.1 — **total 430.3** |
| Projection | store **26.4 GB**, read **1.026 TB**, run **35.1 h** at the sample rate |
| Clipped values | 0 for every field |
| Observed ranges | msl 926.9 – 1051.2 hPa · u10 −34.4 – 25.8 · v10 −22.4 – 25.7 m/s · z500 4568 – 5965 m · u500 −39.4 – 70.2 · v500 −55.5 – 63.9 · u250 −43.9 – 103.6 · v250 −74.8 – 83.7 m/s |
| `verify` | **pass: true**; 4 groups (3652, 4350, 5047, 5745), 224 files, 0 missing; max abs error equals the quantisation half-step (0.05 for msl/winds, 0.5 m for z500), allowed 0.05 / 0.5 |

### Gate

| Condition | Result |
|---|---|
| `verify.pass` true | yes |
| Nothing clipped | yes (0 everywhere) |
| Projected store ≤ 40 GB | yes (26.4 GB) |
| Projected run ≤ 72 h | yes (35.1 h with 1 connection) |

**Gate passed.**

### Full run

- Started 2026-12-21T18:18:29Z in tmux session **`cm11era5`** on Swell:
  `python scripts/era5/make_era5_fields.py run --conns 1 2>&1 | tee -a /home/danilocs/cm11_tmp/era5_run.log`
- First progress line:
  `progress {"label": "run", "groups": 7675, "done": 1, "left": 7674, "MB_s": 12.1, "eta_hours": 23.51, "last_group": 3652, "last_time": "1978-12-31T00:00:00", "at": "2026-12-21T18:18:42Z"}`
- **Projected end:** between ≈ 2026-12-22T18:00Z (rate of the first group, 23.5 h) and
  ≈ 2026-12-23T05:30Z (sample mean rate, 35.1 h) — i.e. Brasília time between about
  15:00 on 22 Dec and 02:30 on 23 Dec.
- Output: `data/processed/era5/`, work files `data/processed/era5_work/`. Check progress
  with `python scripts/era5/make_era5_fields.py progress`.

### What failed

Nothing.

## Part B

To do: when Danilo says "execute the mandate CM-11/01" again, after the run ends.
