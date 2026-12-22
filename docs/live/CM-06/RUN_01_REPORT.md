# CM-06 — Run 01 report (mandate [MANDATE-01.md](MANDATE-01.md))

Executed by Claude Code on Danilo's Mac, Swell through ssh with key. No key value was
printed, copied or committed. Nothing published on MASTER. Times in UTC.

## Part A — 2026-12-21 and 22

**Result:** pilot gate passed; production approved and started on 2026-12-22 at 12:41 in
`tmux` session `lec-catalogue`. Three of the seven pilots were finished with the second
ERA5 source of [MANDATE-02.md](MANDATE-02.md), not with the CDS (see "Pilots"). Rates and
projected end are in [RUN_02_REPORT.md](RUN_02_REPORT.md).

### A1. Checks

| Check | Result |
|---|---|
| `tmux`, load, RAM | no session of this front; load about 100 on 112 cores; 701 of 1007 GB free |
| `/p1-swell` | 182 TB, 121 TB free (≥ 2 TB needed) |
| CDS key lines | 39, file mode 600 |
| Old corrected run | 3,820 `COMPLETE` (read only) |

### A2. Code

[lec-climatology-rerun PR #2](https://github.com/daniloceano/lec-climatology-rerun/pull/2)
(open, not merged), branch `cm06/catalogue-population`. The article mode is unchanged.

- **Toolkit and phases:** the toolkit runs CycloPhaser and writes `periods.csv` only with
  `-p`, which this workflow never passes, and the terms are final before that step. So the
  per-timestep terms do not depend on phases; catalogue mode validates everything except
  `periods.csv`.

### A3. Run root

`/p1-swell/danilocs/lec_catalogue_v1`, toolkit worktree at `d38cda7`. `config.json`
against the old run: different paths (`paper_repo`, `run_root`, `toolkit_worktree`), new
keys `mode: catalogue` and `status_interval_seconds: 1800`, and worker counts (downloads
22 → 24, backpressure 44 → 48; initial 16 and compute 8 unchanged). `provenance.json`
still shows the worker counts from before the key preflight.

| Tier | Cyclones | 3-hourly steps |
|---|---|---|
| 1 — ARG, LA-PLATA, SE-BR | 7,257 | 242,964 |
| 2 — other genesis boxes | 5,390 | 149,779 |
| 3 — no box | 12,354 | 389,661 |
| 9 — deferred (antimeridian) | 507 | 39,948 |
| **Total** | **25,508** | |

No cyclone lacks points and none is too short.

- **Antimeridian:** the toolkit does not support a box that crosses ±180°. 427 tracks cross
  it and 507 have a box that does; all 507 are deferred (413 without genesis box, 73
  SE-SAO, 10 ARG, 6 LA-PLATA, 2 SA-NAM, 1 each in AT-PEN, SE-BR and WEDDELL).
- **Near the pole:** 24 tracks have a box that passes 90° S at some step. Except one that is
  also in tier 9, they are run; pilot 19800539 is such a case and was validated.

**Reuse (L2):** 6,059 matched, 3,674 of them `COMPLETE` in the old run, **83 reused** (all
from 2020). Not reused: 3,591 because the position differs, 2,385 because the old cyclone
was not complete.

> **For Danilo (science):** the 3,591 position differences are systematic and tiny, about
> 5 × 10⁻⁶ degrees (0.5 m) at nearly every point, i.e. rounding of the 6th decimal. L2 asks
> for identical files, so they are being recomputed. Accepting this difference as equal
> would save up to 3,591 cyclones. Nothing was relaxed.

**Keys:** 27 authorised, 11 without licence, 1 failed authentication.

### A4. Pilots and gate

| Pilot | Why | Tier | Steps | Envelope (deg²) | ERA5 from | Download (s) | Compute (s) | GB | Result |
|---|---|---|---|---|---|---|---|---|---|
| 19790131 | shortest | 3 | 8 | 1,836 | CDS | 15,188 | 25 | 0.07 | complete |
| 19790034 | median | 3 | 26 | 3,825 | CDS | 1,073 | 122 | 0.50 | complete |
| 20150413 | long, small envelope | 2 | 74 | 1,599 | ARCO | – | 71 | 1.42 | complete |
| 19800539 | tier 3, highest latitude | 3 | 50 | 4,590 | ARCO | – | 62 | 2.74 | complete |
| 20150290 | largest envelope below p99 | 3 | 85 | 11,826 | ARCO | – | 169 | 11.97 | complete |
| reusecheck-20200381 | recomputed reuse | – | 15 | – | CDS | 45,677 | 56 | 0.19 | complete |
| reusecheck-20200557 | recomputed reuse | – | 34 | – | CDS | 1,515 | 233 | 0.80 | complete |

- **Reuse comparison:** maximum absolute and relative difference **0** for every integrated
  and pressure-level term of both cyclones.
- **Three pilots changed source.** After 19 h they had 4 of 7, 3 of 12 and 4 of 10 days,
  about 4 h of queue per day of data. Once mandate 02's equivalence gate had passed, their
  downloads were stopped and they were finished from ARCO. The gate (every pilot complete
  and validated) holds, but the CDS route was not tested to the end on the largest
  envelope.

### Decisions taken (reversible)

- Production runs from a separate worktree, `/p1-swell/danilocs/lec-climatology-rerun-cm06`,
  because the usual checkout is on another branch with untracked files.
- The environment `lec-climatology-rerun` does not exist on Swell; the scheduler uses
  `paper_energy_patterns`, as the old run did. The toolkit runs in `lorenz`.

### What failed

- One old test fails on Swell only: it hashes a `.DS_Store` file that exists only on the
  Mac. On the Mac the suite passes.
- A wrong `git checkout` overwrote files of the new worktree; restored at once from its own
  commit. The shared checkout was not affected.

### See progress from the Mac

`lecmon` (one snapshot) or `lecwatch 300` (every 5 min), defined in Danilo's `~/.zshrc`:

```bash
ssh swell "cd /p1-swell/danilocs/lec-climatology-rerun-cm06 && /home/danilocs/.conda/envs/paper_energy_patterns/bin/python scripts/lec_climatology_rerun/monitor.py --run-root /p1-swell/danilocs/lec_catalogue_v1"
```

The same snapshot is written every 30 min to `<run root>/logs/status.txt`.
