# CM-14 — Publication on MASTER (mandate 03)

**2026-12-31, 01:30 BRT — stopped again: the MASTER session dropped a second time. Waiting for Danilo to reopen it. Nothing published; the live site is unchanged.**

- Resumed at 23:27 on 2026-12-30 after Danilo reopened the session. No login was tried.
- Half of the years passed: 19 of 40 complete (1979–1996, 1998). Waves and SST equal to Swell byte by byte in every year checked.
- Still to send: 21 years (1999–2017, 2020, 2021). 1999 is checked on the Mac and ready to send; 2000–2003 are on GitHub until about 01:00 BRT on 2027-01-01.
- The download of 1999 timed out once in the same minutes (it passed on the second try); an unstable network on the Mac's side is a possible cause, not confirmed.
- Pace in the second stretch: about 13 minutes per year, so about 4.5 h for what is left.

**2026-12-30, 22:50 BRT — stopped: the MASTER session dropped. Waiting for Danilo to reopen it. Nothing published; the live site is unchanged (`756f67d`; the publish folder was never touched).**

- The connection to the web machine closed while 1988 was being sent, and the shared session was found gone at 22:51. No login was tried (mandate 03B). Cause not known.
- Complete and verified on MASTER: the Swell files (steps 1 to 3) and, from GitHub, 1979–1983 and 1985–1987 (23,368 files). 1996 also passed step 5 (wind differs in 0.1860% of points, never by more than 0.1 m/s; 2019: 0.1858%).
- Waves and SST were equal to Swell byte by byte in every year checked.
- Still to send: 31 years (1984, 1988–1995, 1998–2017, 2020, 2021). 1988 may be partly written in the new data folder; it is sent again whole and verified.
- 1982 and 1984 each had one download cut by the network; 1982 passed on the second run, 1984 is still to be fetched.
- Artifacts left on GitHub: 1984, 1988, 1989 (about 0.8 GB, gone by themselves on 2026-12-31 about 22:30 BRT; far below the free 360 GB-hours).

**2026-12-30, 21:50 BRT — mandate 03B, steps 1 to 3 done.** Step 2 passes (waves and SST 91/91 equal to Swell; wind 0/28, as expected). Step 3: 14,649 Swell files (817 MB) sent from the Mac and verified on MASTER. Step 4 started: 2019 from GitHub equals Swell byte by byte in waves and SST (4,745 files); wind differs in 0.1858% of points, never by more than 0.1 m/s.

## 2026-12-30, evening — mandate 03B stopped at step 2; waiting for Danilo

**Nothing published; the live site is unchanged (`756f67d`).** Times are local (BRT).

- **Before leaving, checked with Danilo:** `gh` signed in, MASTER session open, charger connected, `caffeinate` running.
- **Step 1, done:** the Mac receiver stopped. The script waiting for the third Swell connection was stopped before it connected: **no third connection**.
  The Swell sender was left alone.
- **Step 2, failed as written:** of the 119 files of `publish_03/sha256_2021_cloud.txt`, **0 have the sha256 of Swell's manifest**, `waves/` and `sst/` included.
- **Cause, shown for 35 files** (7 `sst/`, 28 `waves/hs/`, taken from the new folder on MASTER): the content is the same and **only byte 9 of the gzip header differs**
  (operating system: `0x03` in Swell's files, `0xff` in the cloud's). Recompressing Swell's content at level 6 reproduces Swell's bytes, and setting byte 9 to
  `0xff` gives exactly the cloud's sha256. The other 84 files (`waves/mwd`, `waves/tp`, `wind025/`) could not be checked: neither MASTER nor the Mac has Swell's 2021 ones.
  The difference probably comes from the Python version (not checked).
- **Proposed fix, needs Danilo's ok:** set byte 9 of each downloaded file to `0x03` before comparing and copying (or make the workflow write it). `waves/` and `sst/`
  must then match Swell's manifest unchanged, so the rule "must be equal" stays as it is.
- **Not started:** step 3 and everything after it; no wait for `GITHUB_READY` (`no` at this time).
- **Already on MASTER:** 107,455 of the 261,415 files (pieces `p001` to `p007`), checked; 153,960 are missing.
- **Left running:** `caffeinate` on the Mac; the sender on Swell, which may put up to six more pieces in the temporary FTP folder and gives up after 48 h.

**State on 2026-12-30, 10:20 BRT: copying, slowly. Nothing published; the live site is unchanged (`756f67d`).**
By Claude Code on Danilo's Mac. Times are local (BRT).

## Done

- MASTER and FTP answered before any connection to Swell. Live code `756f67d`, an ancestor of `3aeda71`; 1.2 TB and 155 million inodes free.
- The two manifests compared on the Mac: 261,415 new or changed files; the 49 outside the three stores equal `run_02/differs.txt`; 43 files gone, all in `wind/`.
- New data folder `2026-12-29-cm14` prepared (hard links, without `wind/` and the 49); the live folder is unchanged. Manifest (`879a85ec…`) sent from the Mac's copy.
- **Swell connection 1**, 09:38:14 to 09:38:25: sender started in `tmux` session `cm14pub` (work folder `/home/danilocs/cm14_tmp/publish/`), 29 pieces, 11.3 GB.
- **Swell connection 2**, 10:15:39 to 10:16:29, with Danilo's ok, to find the cause of the slowness. No third one without a new ok.

## The slowness

- First piece leaving Swell at about 70 KB/s, later about 30 KB/s (16.8 MB/s on 2026-12-28). FTP to Mac: 5.5 MB/s.
- On Swell: disk reads fast (400 small files in 0.3 s), my `tar` waiting on the network, a 4 MB test upload at 69 KB/s. **All interfaces together: 47 kB/s in,
  12 kB/s out**, so the LEC download (`lec-arco`, CM-06) is probably stalled too; not looked into, nothing touched.
- Load average 124 on 112 processors. The sender was left as it was: restarting it would not help.

## Running now

The sender on Swell and the receiver on the Mac (`~/cm14_publish/down.sh`) go on by themselves; both give up after 48 h. The Mac and Danilo's MASTER session must stay open.
