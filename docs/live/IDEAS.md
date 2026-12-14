# Ideas and open issues (not prioritised)

Anything here is **not** scheduled. The mother conversation decides whether and where an
item enters the queue. Nothing here authorises a change.

| # | Item | Origin | Notes |
|---|---|---|---|
| I-01 | **CPS data have no DOI.** Exported by hand from `paper_energy_patterns`; registry entry has `doi: null`; not reproducible from a public download. | CM-01 checkpoint (verified) | Publishing the CPS dataset (e.g. Zenodo) would close the provenance gap. Scientific decision: Danilo. |
| I-02 | **Map tiles from `tile.openstreetmap.org`**, whose usage policy is restrictive for production sites; Leaflet marker assets loaded from cdnjs. | CM-01 checkpoint (verified in `site/src/components/CycloneMap.tsx`) | Revisit with the MASTER migration (institutional tile source, or self-hosted assets). |
| I-03 | **~581 MB of site JSON committed** under `site/public/data/`. | CM-01 checkpoint (verified: 581 MB on disk) | Natural to solve in CM-02: serve web products from Swell instead of Git. |
| I-04 | **"1979–2020" still shown** in the login page and in the layout metadata, while the catalogue runs to 2021-01-07. | CM-01 checkpoint (verified in `site/src/app/login/page.tsx`, `site/src/app/layout.tsx`) | The About page quotes the dataset titles, which legitimately say 1979–2020; do not change those. |
| I-05 | **Two scripts named `preprocess_data.py`**: `scripts/preprocess_data.py` (consolidated CSV → site JSON) and `scripts/data/preprocess_data.py` (raw → consolidated CSV). | CM-01 checkpoint said "duplicated/divergent"; verified they are **different scripts with the same name**, not copies. | Renaming would reduce confusion (code change, needs a PR). `scripts/preprocess_data.py` still has a "Track-only cyclones" comment (line ~70). |
| I-06 | **No automated tests.** | CM-01 checkpoint (verified: no test files tracked) | Prerequisite for safer migration work. |
| I-07 | **`scripts/README.md` is out of date** (still lists `load_wind100.py` / `merge_wind100.py`, replaced in August 2026). | Found in CM-01 | Documentation fix, small. |
| I-08 | **`wget-log` is tracked at the repository root** (a failed Zenodo download log from 2026-03-31). | Found in CM-01 | Could be removed and ignored; needs Danilo's ok (deletion). |
| I-09 | **Password in Git history.** Removed from current docs and example files in CM-01, but still visible in past commits of this public repository. | CM-01 | History is not rewritten (rule). Changing the password on Vercel is Danilo's action, if wanted. Keep/remove login: CM-02. |
| I-10 | **Larger fonts** on the site. | Danilo, CM-02 stage 6 (2026-12-14) | UI improvement, not a difference from Vercel. |
| I-11 | **Linting is off**: ESLint is not a dependency and builds skip lint (PR #2). | CM-02 stage 6 | Add ESLint and fix the few style errors it reports (unused variables, one unescaped apostrophe). |
| I-12 | **Next.js 14.2.35 has open security advisories** (`npm audit`: 1 critical, 1 high; mostly server features such as Server Actions, image optimisation, rewrites). Fixes are in Next 15/16. | CM-02 stage 6 | Matters when a Next.js server is exposed to the internet; a static export removes the server. Upgrading is a code change with regression risk. |
