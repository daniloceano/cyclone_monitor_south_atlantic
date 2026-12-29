#!/bin/bash
# Waits (locally only) until a MPAS watcher has just queried and no query is due for MIN seconds,
# with no ssh process on this Mac; then returns.
MIN=${1:-150}
for i in $(seq 1 1700); do
  info=$(ps -axo pid=,ppid=,etime=,command= | /usr/bin/python3 -I -c '
import sys,re
P={}
for l in sys.stdin:
    a=l.split(None,3)
    if len(a)==4: P[a[0]]=a[1:]
rem=[];age=[];busy=0
for pid,(pp,et,cmd) in P.items():
    c=cmd.strip()
    if re.match(r"(\S*/)?(ssh|scp|sftp|rsync)( |$|:)",c): busy+=1
    m=re.fullmatch(r"sleep (\d+)",c)
    if m and pp in P and "swell" in P[pp][2] and "while" in P[pp][2]:
        s=0
        for x in et.replace("-",":").split(":"): s=s*60+int(x)
        rem.append(int(m[1])-s); age.append(s)
n=sum(1 for v in P.values() if "while" in v[2] and re.search(r"ssh .*swell",v[2]) and v[2].startswith("/bin/"))
ok = busy==0 and len(rem)>=1 and min(rem)>='"$MIN"' and min(age)<90
print(int(ok), busy, len(rem), min(rem) if rem else -1, n)
')
  set -- $info
  if [ "$1" = 1 ]; then echo "gate open $(date '+%T'): next MPAS query in $4 s, watchers $3"; exit 0; fi
  # no watcher left: only the no-ssh condition
  if [ "$2" = 0 ] && [ "$5" = 0 ]; then echo "gate open $(date '+%T'): no watcher running"; exit 0; fi
  sleep 1
done
echo "gate never opened: $info"; exit 1
