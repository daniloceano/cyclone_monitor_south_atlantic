# Former hosting on Vercel (retired)

**The site is no longer hosted on Vercel.** Since December 2026 it is a static export
served by Apache on MASTER/IAG-USP at https://master.iag.usp.br/monitor/: see
[deployment-master.md](deployment-master.md) for building and publishing.

This page records how the Vercel deployment worked, in case it is ever needed again.

## How it was set up (until December 2026)

- A Vercel project imported from this GitHub repository, with **root directory
  `site/`**, framework auto-detected (Next.js), default build command (`next build`).
- Vercel rebuilt and redeployed automatically on every push to `main`.
- The JSON files in `site/public/data/` are committed to Git, so Vercel served them as
  static assets with the rest of the site.
- No environment variable was required after the login was removed (2026-12-13). A
  leftover `SITE_PASSWORD` variable in the Vercel dashboard is removed when Vercel is
  switched off (front CM-03).

## Switching off (front CM-03, authorised by Danilo on 2026-12-15)

Pausing or disconnecting the Vercel project is reversible; **deleting it needs a
separate authorisation**. The state of the switch-off is recorded in
[`docs/live/CM-03/`](live/CM-03/).

## Bringing it back (if ever needed)

1. Resume the project in the Vercel dashboard (or reconnect it to this repository,
   root directory `site/`).
2. Redeploy `main`. The default `next build` (without `STATIC_EXPORT`) works on Vercel
   as it does locally; no environment variable is needed.
