# Deployment on MASTER/IAG-USP (static export)

Status: **in progress (front CM-02)**. Vercel stays the production site until MASTER is
accepted. Host names, accounts and server paths are deliberately not written here (public
repository); placeholders in `<ANGLE_BRACKETS>` stand for them.

## How it works

On MASTER the site is a **static export**: `next build` writes plain HTML, CSS, JS and JSON
to `site/out/`, and the lab's Apache web server serves that folder under a sub-path
(`/monitor/`). No Node.js process is exposed to the internet.

```
GitHub (code) ──build──▶ site/out/ ──Apache Alias /monitor/──▶ browser
Swell (science) ──web products (JSON)──▶ data folder ──────────▶ browser (fetch)
```

The same code still builds the Vercel version with plain `next build`.

## Build

```bash
cd site
npm ci                                  # uses the committed package-lock.json
STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/monitor npm run build
# result: site/out/  (index.html, about/index.html, _next/, data/)
```

- `NEXT_PUBLIC_BASE_PATH` must match the sub-path Apache uses. Page links get it from
  Next.js; data fetches get it from `site/src/lib/dataLoader.ts`.
- `trailingSlash` is on for the export, so `/monitor/about/` is a real folder with an
  `index.html` and needs no rewrite rule.

## Apache (done by IT)

One entry in the existing HTTPS virtual host, in the same style as the lab's other static
projects:

```apache
Alias /monitor/ <MONITOR_DIR>/site/out/
<Directory <MONITOR_DIR>/site/out/>
    Options -Indexes
    AllowOverride None
    Require all granted
</Directory>
```

`mod_deflate` (already enabled) should compress `application/json`: the largest file,
`summary.json`, is about 11 MB uncompressed.

## Updating data

- Replacing the content of an existing JSON file is enough: no rebuild.
- Data still come from `site/public/data/` in Git until MASTER is accepted. Moving the web
  products to a folder fed from Swell (copied through Danilo's Mac, see
  `docs/live/DECISIONS.md`) is a later step of CM-02.

## Rollback

Keep the previous `out/` (e.g. renamed `out.prev/`) before replacing it; to roll back, put
it back. Vercel remains available as the fallback until cut-over is authorised.
