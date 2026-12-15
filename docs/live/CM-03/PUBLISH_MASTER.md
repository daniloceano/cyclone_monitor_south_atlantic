# CM-03 — Publication of `main` on MASTER (Mandate 02)

Executed by Claude Code on Danilo's Mac, 2026-12-15, following
[MANDATE-02.md](MANDATE-02.md) and [`docs/deployment-master.md`](../../deployment-master.md).
Host names, accounts and server paths are deliberately omitted (public repository); the
same web machine, build folder and publish folder as in CM-02 were used.

## What was published

| Item | Value |
|---|---|
| Commit (`origin/main`) | `95c77936e327711db29d6266c64acfd29720d37b` — "docs(CM-03): mandate 02 (publish main on MASTER) (#8)", includes PR #7 |
| Date | 2026-12-15 (build 11:13–11:19 BRT) |
| Node / npm on the web machine | v20.20.2 / 10.8.2 (requirement ≥ 18.18: met) |
| Next.js | 15.5.29 |

## Checks

| Check | Result |
|---|---|
| `npm ci` | 404 packages, 0 vulnerabilities |
| `npm run lint` | pass, 0 problems |
| `STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/monitor npm run build` | pass (5 static pages, export OK). Warning only: Next.js inferred the workspace root from more than one lockfile on the server; harmless for the static export. |
| `BASE_PATH=/monitor npm run test:smoke` | 5/5 pass |
| sha256, `site/out/` vs publish folder | **141 files each, identical list and hashes** |
| sha256, `site/out/data/` vs Git `site/public/data/` | **91 files each, identical**; Git working tree clean for `site/public/data` |
| `curl -sI` `/monitor/`, `/monitor/about/`, `/monitor/leaflet/marker-icon.png`, `/monitor/data/summary.json` | all **200** |
| Live `https://master.iag.usp.br/monitor/` `index.html` sha256 vs build | identical |

Publish folder size: 583 MB. Rollback copy (`.prev`) holds the previous version (CM-02,
commit `f0524f1`).

## Handoff

**What was done:** the server clone was moved (detached) to the commit above; installed,
linted, built and smoke-tested in the background with a log; rollback copy taken; build
copied to the publish folder; all verifications above passed. The site on MASTER is
updated and byte-identical to the build.

**What failed:** nothing. No rollback needed. Nothing changed on the server outside the
build folder, the publish folder and its `.prev` copy (plus a build log in the user's
home). Vercel and data untouched.

**For the child / Danilo:** open https://master.iag.usp.br/monitor/ with a hard reload
(Cmd+Shift+R) for the visual check. The `.prev` copy allows rollback with
`rsync -a --delete <PUBLISH_DIR>.prev/ <PUBLISH_DIR>/`.
