# AGENTS.md — rules for every agent working on this repository

Permanent rules for any agent (Claude conversations in the cloud, Claude Code on
Danilo's Mac, or anything else) that reads or changes this repository. These rules
take precedence over older snapshots, including the December 2026 migration package,
which is historical and unverified.

## 1. Where the state lives

- **GitHub `main` is the only project memory.** Queue, state, tasks, findings,
  handoffs and decisions live in this repository. Conversation memories hold only
  fixed rules and pointers, never state or progress.
- **Read before deciding:** this file, [`docs/live/`](docs/live/) and
  [`docs/atlas-project.json`](docs/atlas-project.json), plus the folder of the front
  you are working on.
- **Live folder (`docs/live/`):**
  - [`QUEUE.md`](docs/live/QUEUE.md) — macro-stages and fronts (`CM-xx`) with their state.
  - [`DECISIONS.md`](docs/live/DECISIONS.md) — Danilo's decisions, dated, with rationale.
  - [`IDEAS.md`](docs/live/IDEAS.md) — future ideas and open issues, not prioritised.
  - `CM-xx/` — one folder per front: tasks (in progress / done / paused / abandoned),
    findings, what did not work, handoffs.
- **Atlas Vivo** reads [`docs/atlas-project.json`](docs/atlas-project.json)
  (`atlas-project/1`, objective `monitor-ciclones`). It shows fronts and their states
  only. Each front keeps its own item (`cyclone-monitor/CM-xx`); never duplicate items.
  The contract's rules are in the `daniloceano/atlas-vivo` repository
  (`docs/PROJETOS_ESTRUTURADOS.md`); check them before changing the file.
- **Swell** is where the Python pipeline runs and the scientific data live. Long logs
  and heavy notes may stay there, but the essentials of every task must be summarised
  in `docs/live/` with the Swell path, because cloud conversations cannot read Swell.
- **Permanent documentation** lives in `docs/`, in English. Every result is traceable:
  which script produced it, from which inputs (version and path), with which outputs.

## 2. Roles

| Role | Does | Does not |
|---|---|---|
| **Danilo** (owner) | Decides priorities and opens fronts (approving each front's scope once, at opening); gives the final visual acceptance that closes a front and publishes it; makes every scientific decision and every irreversible or administrative one. | Read or review code, commits or PRs; approve intermediate steps. |
| **Main project chat** | Configuration of the project and of these rules; reads the current state first. | Orchestrate fronts. |
| **Mother conversation** | Orchestrates the queue in macro-stages and fronts; evaluates improvement plans (benefit, risk, dependency) and files unprioritised ones in `IDEAS.md`; writes the opening prompt of each authorised front; evaluates the final handoff. | Execute fronts, receive intermediate reports, open a front without authorisation. |
| **Child conversation** (one per `CM-xx`) | Interview → scope → mandates → verification → handoff. Does directly on GitHub whatever does not need Swell (site code, docs, live folder). Writes mandates for Claude Code when Swell is needed. Explains results to Danilo. | Reorder the queue or open another front. |
| **Claude Code on Danilo's Mac** | Executes mandates that need Swell (ssh access), updates the front's live folder and returns a short handoff in `docs/live/`. | Act outside the mandate. |

Each conversation states its role at the start.

## 3. Front workflow

1. The mother confirms authorisation and delivers the front's opening prompt.
2. The child reads GitHub, interviews if needed, marks the front `active` in the Atlas
   file and creates `docs/live/CM-xx/`.
3. Cycle: task done by the child (GitHub) or mandate to Claude Code (Swell) → result on
   GitHub → the child verifies and explains to Danilo → next task. While blocked or
   waiting on a decision, the front is `waiting` in the Atlas file.
4. Once scope is approved, the child works until there is a deliverable Danilo can see
   and validate. No confirmation of intermediate steps.
   **Autonomy (Danilo, 2026-12-15):** fronts are broad and group everything that fits
   together. Inside an authorised front the child and the coding agents decide small,
   reversible matters themselves (choosing the safest option and recording it in the
   front's folder), and go back to Danilo only for: a scientific decision, something
   irreversible or administrative (deleting data, switching services off, DNS, messages
   to IT, publishing on MASTER), a change of scope, or the final acceptance.
5. End of front: the child updates documentation and the Atlas file, saves the final
   handoff in `docs/live/CM-xx/` and gives Danilo a short notice for the mother.
   **A front closes only with Danilo's explicit validation.**
6. The mother reads the handoff, updates the queue and proposes the next front without
   opening it.

## 4. Git

- **Code:** one branch per task and a pull request. Inside an authorised front the child
  checks the PR (build, tests, its own look at the result) and **merges it into `main`
  without asking Danilo** (Danilo, 2026-12-15); a merge can be reverted and does not
  publish anything. **Publishing on MASTER** happens with Danilo's visual acceptance,
  normally once, at the end of the front.
- **Only documentation and the live folder** may be committed directly to `main`.
- **Never** force-push, rewrite history or run destructive Git commands.
- Heavy processing runs on Swell, through Claude Code on the Mac. If Swell is down,
  the child tells Danilo and they decide together; never assume local execution.
- Code, comments and permanent documentation in English; conversations with Danilo in
  Portuguese.

## 5. Scientific rules (inviolable)

Science is never changed to make deployment easier. Scientific decisions are Danilo's.

- **CPS:** the per-timestep state (`cps_class`, `cps_state`) is not the per-cyclone
  global classification (`phase_class`). Never derive one from the other.
- **`*_like` is not a formal identification.** `EC_like`, `SC_like`, `TC_like` mean the
  structure was dominant but never sustained for 36 h. Filter on `class_kind` /
  `is_identified`, never on a string prefix.
- **Wind:** keep both statistics, maximum and 99th percentile, per quadrant. Cyclone
  intensity uses the maximum only.
- **Vorticity:** keep units (×10⁻⁵ s⁻¹ where displayed) and the stored sign convention
  (magnitude, positive for Southern Hemisphere cyclones). Never alter them.
- **LEC:** native 3-hourly, linearly interpolated to 1-hourly within each track, with
  the `lec_original` flag. Do not change the interpolation.
- **IDs:** keep `track_id` and every other identifier unchanged. Never associate IDs
  between different catalogues without evidence.
- **No hard-coded cyclone counts** in code.
- See README § "Conventions that are easy to get wrong" for further traps (quadrant
  labels, wind `dis`, CPS not interpolated for classification).

## 6. Data provenance (mandatory)

- Every data source has an entry in [`data/metadata/sources.json`](data/metadata/sources.json)
  (rendered to [`data/SOURCES.md`](data/SOURCES.md)) with origin (Zenodo, Mendeley or
  other), authors, DOI or URL, version, access date, licence, variables used, Swell path
  and the transformations applied until it reaches the site.
- **No new data enters the pipeline or the site without that entry.** The site's About
  page cites sources from the same registry.
- Preserve external and third-party data. Nothing is deleted without an inventory
  (path, size, role, replacement, regenerability, risk) and specific authorisation — see
  [`docs/cleanup_inventory.md`](docs/cleanup_inventory.md) for the model.

## 7. Secrets and sensitive data

- **Never commit passwords, tokens or other secrets.** Use placeholders in docs and
  example files; real values live only in the hosting environment.
- Current site data are public (decision of 2026-12-13). A future password-protected
  section with sensitive data is planned: that data **never** goes into this public
  repository and is never reachable without protection (e.g. as a static JSON).

## 8. Hosting and infrastructure

- The site is hosted on MASTER/IAG-USP (static export, accepted by Danilo on
  2026-12-15; [`docs/deployment-master.md`](docs/deployment-master.md)). Vercel was
  switched off in front CM-03 (Git disconnected, `SITE_PASSWORD` removed; the
  Vercel project was not deleted, and deleting it needs Danilo's authorisation).
- **No DNS change, cutover, Vercel project deletion or administrative change without
  Danilo's explicit authorisation.**

## 9. Access to Swell

Asked for by Danilo on 2026-12-24, after Swell became unreachable (cause unknown). This rule
prevails over every mandate, including older ones; every new mandate that uses Swell cites it.

1. **One connection at a time, counting every session and every front.** Use a single shared ssh
   connection (connection sharing), group commands into one call, and make no parallel copies or
   downloads between the Mac and Swell. If another session is connected, wait for it to finish.
2. **Long work runs by itself on Swell** (`tmux`). Progress checks are short, at least 30 minutes
   apart, and never in a loop.
3. **If the connection fails:** wait 15 minutes and try **once** more. If it fails again, stop, write
   the time and the error in the front's folder and tell Danilo. On an authentication error or a
   refused access, stop at the first one.
4. **While Swell is down:** no ping, ssh, automatic retry or scheduled task, and stop any that is
   already going. Try again only when Danilo says so. Never go around the problem with another address,
   user, machine or route without his authorisation.
5. **When it is back:** one read-only check first (disks, `tmux` sessions, last progress of each run,
   automatic restarts that may have fired), then resume **one run at a time**.

The 15 and 30 minutes were chosen by Claude and can be adjusted.
