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

## Part B — 2026-12-22/23 (steps 1–2 only; stopped at the amendment's condition (a))

### 1. Run summary

| Quantity | Value |
|---|---|
| Groups | **7,675 done, 0 failed** (`era5_work/failed.jsonl` not created; no retry needed) |
| Time range | 1979-01-01T00 → 2021-01-07T00, 61,389 times |
| `era5/` | **491,113 files** (491,112 field files = 8 × 61,389, plus `meta.json`), **26,448,859,736 bytes (26.45 GB)**, years 1979–2021 in each of `msl u10 v10 z500 u500 v500 u250 v250` |
| Mean read rate | 9.8 MB/s (`--conns 1`, from the last `progress` line) |
| Run time | 2026-12-21T18:18:29Z → 2026-12-22T23:28:22Z = **29 h 10 min** (sample projection 35.1 h) |
| Log | `/home/danilocs/cm11_tmp/era5_run.log`; tmux `cm11era5` closed by itself at the end |

Last progress line:
`{"label": "run", "groups": 7675, "done": 7675, "left": 0, "MB_s": 9.8, "eta_hours": 0.0, "last_group": 11326, "last_time": "2021-01-07T00:00:00", "at": "2026-12-22T23:28:22Z"}`

### 2. Checks

Run in tmux `cm11chk`, log `/home/danilocs/cm11_tmp/era5_checks.log`; both exit 0; results
in `data/processed/era5_checks.json` (keys `check`, `verify`, both `pass: true`).

| Check | Result |
|---|---|
| `check` (`--n-decode 2000`) | **pass**: 61,389 times, 491,112 files, 26.45 GB, 2,000 times fully decoded, 0 missing, 0 bad, 0 implausible, 0 clipped in every field, 7,675 groups done (2026-12-22T23:58:43Z) |
| `verify --n-verify 30` | **pass**: 30 random groups (4012 … 10600) re-read from the source, 1,920 files, 0 missing; max abs error = quantisation half-step (0.05 hPa / m s⁻¹; 0.5 m for z500), within the allowed values (2026-12-23T00:32:02Z). Slow (≈ 34 min) because Swell was loaded (≈ 108 on 112 cores) and the read rate fell to ≈ 2 MB/s. |

`data/processed/MANIFEST_era5.sha256.txt`:

```
a1e80df43a8b5a09803ea89a6e4d57ec5fb2f94f60d81b33e4c5a3bd16edaabc  era5/meta.json
89ee079310145140ff3ec85dc7ef2c4dc18729be5530b1779eb3e92fa31e5af0  era5_checks.json
```

### Swell paths

- Store: `/home/danilocs/south-atlantic-cyclone-catalogue/data/processed/era5/`
  (format `i16-delta-gzip/1`, `era5/{field}/{YYYY}/{YYYYMMDDHH}.i16.gz`, grid 157 × 512,
  0.703125°, 20.04° N → 89.65° S).
- Checks and manifest: `.../data/processed/era5_checks.json`, `.../data/processed/MANIFEST_era5.sha256.txt`.
- Work files: `.../data/processed/era5_work/`; sample: `era5_sample/`, `era5_sample_work/`.

### Why steps 3–6 were not done

The mandate's amendment of 2026-12-22 requires, before step 3: (a) CM-10's run finished
**and its Part B done**, with `satellite_values_index.parquet` present and checked; (b) the
site `main` with CM-12's PRs #31 and #33.

- (b) is met: PR #31 merged 2026-12-22T14:31Z, PR #33 merged 2026-12-22T15:59Z.
- (a) is **not met**. On Swell, CM-10's run seems finished: `satellite_values_index.parquet`
  was written 2026-12-22T14:52Z and tmux `cm10val` is gone. But
  [CM-10's report](../CM-10/RUN_01_REPORT.md) still says Part B is not done, and
  `satellite_values_checks.json` is still the sample's (2026-12-21T18:33Z), so the values
  have not been checked. Doing CM-10's Part B is outside this mandate.

**Next:** run "execute the mandate CM-10/01" (its Part B), then "execute the mandate
CM-11/01" again. That execution starts at step 3 (steps 1–2 above are done and must not be
redone).

### What failed

Nothing. Swell was shared throughout with CM-06 (tmux `lec-catalogue`, `lec-arco`); no job
of theirs was touched.
