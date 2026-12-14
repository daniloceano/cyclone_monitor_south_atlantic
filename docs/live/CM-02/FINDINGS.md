# CM-02 — Findings

**Verified** = tested in a cloud session on 2026-12-13 (Linux container, Node, Next.js
14.2.35, the repository's own `site/public/data/`). **Reported** = not checkable from
GitHub alone. Nothing here was tested on MASTER or Swell.

## F1 — Static export is feasible (verified)

Tested on the login-removal branch (PR #1) with `output: "export"` added to
`site/next.config.js` in a scratch build (not committed).

| Check | Result |
|---|---|
| Dynamic routes, route handlers, middleware | None left after PR #1 (the only ones were the login). With the login still present, export would fail. |
| `next build` with `output: "export"` | **Passes.** `/`, `/about`, `/404` prerendered as static HTML into `site/out/`. |
| Served by a plain static file server (`python -m http.server`) | **Works.** Map, 6,789 tracks, filters and track details (clicked `19790001`: genesis, CPS, peak vorticity and wind) load with no page errors. |
| `/about` route | Exported as `about.html`. A plain server returns 404 for `/about`; needs either a server rule (`try_files $uri $uri.html` in Nginx, or a rewrite in Apache) or `trailingSlash: true` (which writes `about/index.html`). Small config choice, to make once the server is known. |
| `next/image`, redirects, rewrites, headers in config | None used. |
| Fonts | `next/font/google` (Inter) is downloaded **at build time** and self-hosted in `_next/static`; the browser does not call Google at runtime. The build machine needs internet access to Google Fonts. |
| Data fetches | Seven fetches with **absolute paths** `/data/...` in `site/src/lib/dataLoader.ts`. Fine on a subdomain or at the server root. Under a **subfolder** (e.g. `/ciclones/`) they need `basePath` plus a prefix in the loader (small code change). |
| `site/public/data/` in the build | Copied in full into `out/`: **583 MB** (`details/` 279 MB in 43 yearly files, `wind/` 291 MB, `summary.json` 11 MB). The JavaScript and HTML themselves are a few MB. To update data without a rebuild, `/data/` should be served from a separate folder (e.g. a Swell publishable-products folder) instead of from the build. |

## F2 — External dependencies (verified in code; runtime check in the browser)

| Dependency | Where | When | Notes / options (basemap choice is Danilo's) |
|---|---|---|---|
| Map tiles `tile.openstreetmap.org` | `CycloneMap.tsx` | Every map view | OSM's usage policy is restrictive for production sites. Options: an institutional tile server if MASTER has one; a commercial/free-tier provider with a key; self-hosted tiles for the South Atlantic at low zoom. |
| Leaflet marker icons from `cdnjs.cloudflare.com` | `CycloneMap.tsx` (default icon setup) | Only if a default Leaflet marker is drawn; not requested in the tested session | Can be self-hosted from the `leaflet` npm package (small code change). |
| Google Fonts (Inter) | `layout.tsx` | Build time only | No runtime call. |
| Links to `doi.org`, GitHub, OpenStreetMap | About page, attribution | Only when clicked | Normal links, not dependencies. |

Runtime check: the only external host the browser contacted while loading the map and a
track was `tile.openstreetmap.org`.

## F3 — MASTER environment as relayed by Danilo (reported, not verified)

Relayed on 2026-12-13 from an earlier agent's notes and IT's messages. Host name, user and
exact paths are deliberately **not** recorded in this public repository.

- IT prepared an account for Danilo and a target folder on the lab's web machine; IT
  asked for the initial password to be changed (the machine was compromised before).
- IT's instructions suggest they ran `create-next-app@14` in that folder (with `sudo`)
  to prepare a runtime test; this does not touch this repository.
- IT says the lab site "is on GitLab" in an institutional repository. Its role
  (backend? whole site? deploy source?) is unknown. Checked 2026-12-13 from the cloud:
  the GitLab API returns *404 Project Not Found* without login, so it is private or the
  path differs. Do not modify it before understanding it.
- IT says MASTER can reach Swell directly. How (mount, path, user) is unknown.
- Unknown until inspected: full host name, SSH port/VPN/jump host, `sudo` rights, web
  server (Apache/Nginx) and its user, deploy mechanism, whether Node runs permanently.

## F4 — Stage 0 inspection of the MASTER web machine (2026-12-13)

Done by Danilo with read-only commands. Because this repository is public and the
machine was compromised before, the results (software, configuration, network) are kept
only in the CM-02 conversation, not here. Outcome relevant to the plan: IT must add one
web-server entry before anything we publish reaches a browser; architecture choice
pending with Danilo.

## F5 — Publication on MASTER (2026-12-14)

- The static site works under `/monitor/` on the lab's domain, served by Apache from a
  publish folder separate from the build folder (see `docs/deployment-master.md`).
- The lab's Apache sends a site-wide `Content-Security-Policy`. Its `img-src` does not
  list the OpenStreetMap tile host, so browsers block the basemap tiles (grey map).
  Inline scripts and same-origin fetches are allowed, so the rest of the site works.
  Options: IT adds the tile host to `img-src` for `/monitor/` only; or tiles are served
  from MASTER itself (code change). The OSM usage-policy question (IDEAS I-02) stands.
- The first rollback copy is empty (first publication); rollback works from the second
  publication on.

## F6 — Reported, not verified (Vercel)

- Vercel production and preview behaviour (not checked from this session).
- Anything about MASTER (server, URL, Swell access): see the questions in
  [MASTER_QUESTIONS.md](MASTER_QUESTIONS.md).
