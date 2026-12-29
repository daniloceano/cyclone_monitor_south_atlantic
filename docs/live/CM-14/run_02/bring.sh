#!/usr/bin/env bash
# Connection B: one tar stream on stdout. Data only if the run ended with DONE.
set -euo pipefail
W=/home/danilocs/cm14_tmp/mandate02
OUT=/home/danilocs/cyclone_monitor_site_data/2026-12-29-cm14
STO=/p1-sto-swell/danilocs/south-atlantic-cyclone-catalogue/processed
LEC=/p1-swell/danilocs/lec_catalogue_v1
{ date -u +%FT%TZ; uptime; tmux ls 2>&1 || true; cat $LEC/arco/progress.json; echo; tail -n 15 $LEC/logs/m03_followup.log; } > $W/results/at_fetch.txt 2>&1 || true
if tail -n 1 $W/state | grep -q ' DONE$'; then
    tar -cf - -C $W state run.log results -C $OUT --files-from=$W/results/transfer.lst -C $STO --files-from=$W/results/passage.lst
else
    tar -cf - -C $W state run.log results
fi
