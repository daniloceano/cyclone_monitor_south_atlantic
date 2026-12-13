# Deployment Guide (Vercel)

## Prerequisites

- A [Vercel](https://vercel.com) account (free tier works)
- The processed data files already generated (see README § Setup)
- The repository pushed to GitHub / GitLab / Bitbucket

## Step 1 — Commit the processed data

The JSON artefacts in `site/public/data/` must be committed to the repository so Vercel's
build can serve them as static files:

```bash
git add site/public/data/
git commit -m "chore: add preprocessed cyclone track JSON artefacts"
git push
```

> If `site/public/data/` is large (>1 GB), consider using Git LFS.
> For this dataset (~583 MB total), standard git works fine.

## Step 2 — Import project in Vercel

1. Go to [vercel.com/new](https://vercel.com/new)
2. Select **Import Git Repository**
3. Choose the `cyclone_monitor_south_atlantic` repository

## Step 3 — Set the root directory

Because the Next.js application lives in `site/`, you must tell Vercel where to find it:

- In **Configure Project**, set **Root Directory** to `site`

Vercel will then auto-detect Next.js. Build settings should be left as defaults:
- Build command: `next build`
- Output directory: `.next`
- Install command: `npm install`

## Step 4 — Environment variables

None are required. The site has no login since 2026-12-13 (decision in
[`docs/live/DECISIONS.md`](live/DECISIONS.md)): all current data are public. Access
protection will be designed again when a sensitive-data section exists.

> Never commit `.env` or `.env.local` to git, and never write secrets in any tracked
> file: this repository is public. A leftover `SITE_PASSWORD` variable in the Vercel
> dashboard is no longer read by the code; removing it is an administrative change
> that needs Danilo's ok.

## Step 5 — Deploy

Click **Deploy**. The app will be available at `https://your-project.vercel.app`.

## Redeploying after data updates

```bash
python3 scripts/preprocess_data.py   # run from project root
git add site/public/data/
git commit -m "chore: regenerate processed data artefacts"
git push
```

Vercel redeploys automatically on push.

## Environment variables reference

| Variable | Required | Description |
|----------|----------|-------------|
| `NODE_ENV` | Auto | Set by Next.js/Vercel; rarely needs a manual override. |

## Local production build test

```bash
cd site
npm run build
npm start
# Open http://localhost:3000
```
