# Deployment on MASTER/IAG-USP (static export)

Status: **in progress (front CM-02)**. Vercel stays the production site until MASTER is
accepted. Host names, accounts and server paths are deliberately not written here (public
repository); placeholders in `<ANGLE_BRACKETS>` stand for them.

## How it works

On MASTER the site is a **static export**: `next build` writes plain HTML, CSS, JS and JSON
to `site/out/`, and the lab's Apache web server serves that folder under a sub-path
(`/monitor/`). No Node.js process is exposed to the internet.

Apache does not point at the build folder (`site/out/`), which `next build` empties and
rewrites. It points at a separate **publish folder** (`<PUBLISH_DIR>`), updated only after
a build succeeded, so the live site never sees a half-written build.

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
Alias /monitor/ <PUBLISH_DIR>/
<Directory <PUBLISH_DIR>/>
    Options -Indexes
    AllowOverride None
    Require all granted
    AddOutputFilterByType DEFLATE application/json
</Directory>
```

The `DEFLATE` line compresses the JSON data (the largest file, `summary.json`, is about
11 MB uncompressed); `mod_deflate` is already enabled on the server.

## Publish

```bash
# after a successful build
rsync -a --delete <PUBLISH_DIR>/ <PUBLISH_DIR>.prev/   # keep the current version
rsync -a --delete site/out/ <PUBLISH_DIR>/
```

## Updating data

- Replacing the content of an existing JSON file is enough: no rebuild.
- Data still come from `site/public/data/` in Git until MASTER is accepted. Moving the web
  products to a folder fed from Swell (copied through Danilo's Mac, see
  `docs/live/DECISIONS.md`) is a later step of CM-02.

## Rollback

`rsync -a --delete <PUBLISH_DIR>.prev/ <PUBLISH_DIR>/` restores the previous version. Vercel remains available as the fallback until cut-over is authorised.
