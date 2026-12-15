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

Done on 2026-12-15: the `SITE_PASSWORD` variable was removed and the Git repository
disconnected, so Vercel no longer builds on push. Pausing was not available in the
dashboard; the project's addresses already require a Vercel team login (Vercel
Authentication), so the frozen last deployment is not publicly reachable. **The project
was not deleted**; deleting it needs a separate authorisation. Record:
[`docs/live/CM-03/TASKS.md`](live/CM-03/TASKS.md).

## Bringing it back (if ever needed)

1. Reconnect the project to this repository in the Vercel dashboard (Settings → Git),
   root directory `site/`; turn off Vercel Authentication if it must be public.
2. Redeploy `main`. The default `next build` (without `STATIC_EXPORT`) works on Vercel
   as it does locally; no environment variable is needed.
