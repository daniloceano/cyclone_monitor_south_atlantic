# Deployment on MASTER/IAG-USP (static export)

Status: **production** (since front CM-02, December 2026). This is the only hosting of the
site; the former Vercel hosting was switched off in front CM-03 ([deployment.md](deployment.md)). Host names,
accounts and server paths are deliberately not written here (public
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

Plain `next build` (without `STATIC_EXPORT`) still works for local development.

## Build

```bash
cd site
npm ci                                  # uses the committed package-lock.json
STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/monitor npm run build
# result: site/out/  (index.html, about/index.html, _next/, data/)

npm run lint                            # ESLint
BASE_PATH=/monitor npm run test:smoke   # serves out/ under /monitor and checks pages,
                                        # assets and data files load
```

Publish only a build whose lint and smoke test passed. The same checks run in CI on
every pull request (`.github/workflows/site-checks.yml`).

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

Check that what is published is exactly the build: compare sha256 of every file in
`site/out/` and `<PUBLISH_DIR>/` (same file list, same hashes), and record the commit of
`main` that was built.

## Moving large data

The lab's FTP server can be reached from Swell and from the Mac and is used to move large sets of files to the web machine in pieces, each checked against a
manifest (route of front CM-12, amendment 1). It has no encryption: public data only. Host, account and password are not written in this repository.

## Updating data

- Replacing the content of an existing JSON file is enough: no rebuild.
- Data come from `site/public/data/` in Git (decision of 2026-12-15). Moving the web
  products to a folder fed from Swell (copied through Danilo's Mac, see
  `docs/live/DECISIONS.md`) belongs to the catalogue rebuild (front CM-04).

## Rollback

`rsync -a --delete <PUBLISH_DIR>.prev/ <PUBLISH_DIR>/` restores the previous version.
