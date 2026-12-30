# CM-14 — Provisional handoff: publication on MASTER (to discuss alternatives)

From Claude Code on Danilo's Mac to the CM-14 child conversation. **State on 2026-12-30, 17:54 BRT.** Times are local (BRT).
Mandate: [MANDATE-03.md](MANDATE-03.md). Earlier state: [PUBLISH_MASTER.md](PUBLISH_MASTER.md).

## In short

**Nothing is published; the live site is unchanged (`756f67d`).** The only problem is the copy of the new data out of Swell: its network is slow and
irregular. 7 of 29 pieces (about 2.7 of 11.3 GB) are on MASTER and checked against the manifest. None has arrived since 13:56.

## Where things stand

| Item | State |
|---|---|
| MASTER: new data folder `2026-12-29-cm14` | prepared beside the live one (hard links, without `wind/` and the 49 files that differ); manifest in place |
| Route | Swell → lab FTP server (temporary folder) → Mac (stream only) → web machine |
| Swell sender (`tmux` `cm14pub`) | piece `p008` on its third try at about 64 KB/s; it had failed twice |
| Mac receiver | running; waits up to 48 h |
| After the copy | full check of 1,491,602 files, build of `3aeda71`, smoke test, rollback copy, publication, live check: scripts written, not run; about 2 h |

## What was measured

| When | Measure |
|---|---|
| 09:40 to 10:15 | Swell → FTP at about 70, then 30 KB/s (16.8 MB/s on 2026-12-28) |
| 10:16, on Swell | disk reads fast (400 small files in 0.3 s); 4 MB test upload at 69 KB/s; **all interfaces together 47 kB/s in, 12 kB/s out**; load 124 on 112 processors |
| 11:10 to 12:06 | network better: six pieces in under an hour |
| 13:56 to now | about 135, then 64 KB/s |
| 10:00 | FTP → Mac 5.5 MB/s |

**Cause of the slowness: not known** (it is on the Swell side). **Cause of the failed tries: not confirmed.** The first try of `p008` reached 418 MB, apparently
complete, and still failed; very long uploads probably lose the FTP control connection before the final rename.

The LEC download (`lec-arco`, CM-06) was probably stalled at 10:16, given the 47 kB/s in. Not checked, not touched.

## Under way: third Swell connection

Danilo allowed it in the Claude Code conversation, after connections 1 (start, 09:38) and 2 (diagnosis, 10:15). At 17:54 it was still waiting for a gap between
the MPAS watchers' queries. It reads the sender's log and restarts **only this front's sender**: pieces of up to 50 MB from `p009` on, three FTP streams,
each resuming from what the FTP already has, rename as a separate command, new 48 h limit. The 7 checked pieces are not sent again. Resume and rename were
tested on the FTP from the Mac, not yet from Swell. It fixes the lost uploads; **it does not make the network faster.**

## Estimate (about 8.6 GB left)

| Network | Copy ends | Site published |
|---|---|---|
| 1.5 MB/s | about 2 h | the same evening |
| 135 KB/s | 2026-12-31, about noon | 2026-12-31, afternoon |
| 64 KB/s | 2027-01-01, morning | 2027-01-01 |

Three streams may do better than one if the limit is per connection; not measured.

## Alternatives to discuss

| Alternative | For | Against |
|---|---|---|
| **A. Let the restarted sender run** (current) | no new access; nothing lost if it is cut | the time depends on a network we do not control; the Mac and Danilo's MASTER session must stay open |
| **B. Pause and resume when Swell's network is normal** | 2 h of copy at normal speed; less competition with LEC | needs one more Swell connection to stop and one to start, or letting it run slowly meanwhile; publication date open |
| **C. `scp` or similar, Swell → Mac → web machine** (Danilo's question) | helps only if the slowness is specific to the FTP path, **not tested** | an ssh connection open for hours, against the "short connections" rule; it leaves by the same Swell network |
| **D. `scp` straight from Swell to the web machine** | one hop less | needs a login or key from Swell on MASTER: forbidden by the mandate |
| **E. Publish in parts** (for example waves and sea temperature, 3.8 GB, before the wind) | something visible earlier | changes what Danilo accepted; the site code goes with data built from it (T6c), so it needs a scope decision and new checks |

Whoever decides: B, C and E change the mandate and need Danilo's ok. Any new Swell connection does too.

## Using the lab FTP server again

Danilo pointed out on 2026-12-30 that the lab's FTP server is an accepted way to move files; `lftp` or `curl` work on the Mac. It has no encryption, so only
public data. Host, account and folders are not written here; the password is never stored in the repository or on Swell.
