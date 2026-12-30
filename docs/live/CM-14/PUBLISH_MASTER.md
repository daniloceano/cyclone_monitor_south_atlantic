# CM-14 — Publication on MASTER (mandate 03)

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
