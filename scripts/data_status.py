#!/usr/bin/env python3
"""
Table of the datasets the project downloads: size, progress and state.

The list of datasets is docs/live/data_status.json and their folders are in
config/paths.json. Without options the script
prints the table (in Portuguese, for Danilo) from the last recorded state, so it
works anywhere, including where Swell cannot be reached.

--refresh measures on Swell first, through ssh, and records the result in the
same file; commit it so the cloud conversations see it. The probe only reads:
folder sizes (du), the progress files of the runs, the state of the LEC database
(opened read-only) and the names of the tmux sessions.

Usage:
    python scripts/data_status.py
    python scripts/data_status.py --refresh [--host swell]

Uses only the Python standard library, here and on Swell.
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

REGISTRY = Path(__file__).resolve().parents[1] / "docs" / "live" / "data_status.json"
PATHS = Path(__file__).resolve().parents[1] / "config" / "paths.json"
BRT = timezone(timedelta(hours=-3))
STATES = {"done": "completo", "running": "em andamento", "waiting": "aguardando", "proposed": "proposto"}

# Runs on Swell. The line "REQUEST = ..." is added in front of it.
PROBE = r'''
import json, os, sqlite3, subprocess

def size(paths):
    found = [p for p in paths if os.path.exists(p)]
    if not found:
        return None
    # du can warn about files a run deletes meanwhile; the total is still printed.
    out = subprocess.run(["du", "-sbc"] + found, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
    lines = out.stdout.decode().split("\n")
    return int(lines[-2].split("\t")[0]) if len(lines) > 1 else None

def read(path):
    try:
        with open(path) as f:
            return json.load(f)
    except (OSError, ValueError):
        return None

def states(path):
    try:
        con = sqlite3.connect("file:%s?mode=ro" % path, uri=True, timeout=30)
        try:
            return dict(con.execute("SELECT state, COUNT(*) FROM cyclones GROUP BY state"))
        finally:
            con.close()
    except sqlite3.Error:
        return None

try:
    tmux = subprocess.run(["tmux", "ls", "-F", "#{session_name}"], stdout=subprocess.PIPE,
                          stderr=subprocess.DEVNULL).stdout.decode().split()
except OSError:
    tmux = None
result = {}
for item in REQUEST:
    p = item["progress"] or {}
    result[item["id"]] = {
        "bytes": size(item["paths"]),
        "progress": read(p["file"]) if "file" in p else None,
        "states": states(p["db"]) if "db" in p else None,
        "session": None if tmux is None or "tmux" not in p else p["tmux"] in tmux,
    }
print("DATA_STATUS " + json.dumps(result))
'''


def build_request(registry: dict, roots: dict) -> list[dict]:
    """Items that can be measured on Swell, with their paths written out."""
    def fill(text: str) -> str:
        for name, root in roots.items():
            text = text.replace("{" + name + "}", root)
        return text

    return [
        {
            "id": item["id"],
            "paths": [fill(p) for p in item["paths"]],
            "progress": {k: fill(v) for k, v in item["progress"].items()} if "progress" in item else None,
        }
        for item in registry["items"] if "paths" in item
    ]


def probe(host: str, request: list[dict]) -> dict:
    code = f"REQUEST = json.loads({json.dumps(request)!r})\n"
    done = subprocess.run(["ssh", host, "python3", "-"], input="import json\n" + code + PROBE,
                          capture_output=True, text=True)
    for line in done.stdout.splitlines():
        if line.startswith("DATA_STATUS "):
            return json.loads(line.removeprefix("DATA_STATUS "))
    raise SystemExit(f"Could not measure on {host} (exit {done.returncode}): {done.stderr.strip()[-500:]}")


def fraction_and_hours(item: dict, found: dict) -> tuple[float | None, float | None]:
    """Finished fraction of a run and the hours it still needs, when known."""
    kind, p = item["progress"]["kind"], found.get("progress") or {}
    if kind == "satellite_values" and p.get("times_total"):
        return (p.get("times_done_before", 0) + p["times_done"]) / p["times_total"], p.get("eta_h")
    if kind == "era5_fields" and p.get("groups"):
        return p["done"] / p["groups"], p.get("eta_hours")
    if kind == "lec" and found.get("states"):
        states = found["states"]
        todo = sum(states.values()) - states.get("DEFERRED", 0)
        # Hours of the ARCO route alone; the CDS route shortens them.
        hours = p["times_left"] * p["seconds_per_time"] / 3600 if "times_left" in p else None
        return (states.get("COMPLETE", 0) / todo if todo else None), hours
    return None, None


def describe(item: dict, found: dict | None, when: datetime | None) -> tuple[str, str]:
    """State and expected end of one item, in Portuguese."""
    state = STATES[item["state"]]
    if item["state"] == "waiting":
        state += f" ({item['waiting_for']})"
    end = item.get("expected_end", "")
    if item["state"] != "running" or not found or "progress" not in item:
        return state, end
    share, hours = fraction_and_hours(item, found)
    if share is None:
        return state, end
    if share >= 1:
        return "terminou, falta conferir", ""
    percent = f"{int(share * 1000) / 10:.1f}%".replace(".", ",")
    if found["session"] is False and hours == 0:
        return f"terminou com falhas ({percent})", "verificar"
    if found["session"] is False:
        return f"PARADO em {percent}", "verificar"
    if hours is not None:
        end = f"{when + timedelta(hours=hours):%d/%m, umas %Hh}"
    return f"{state}, {percent}", end


def gb(value: float | None) -> str:
    if value is None:
        return "não medido"
    if value >= 1000:
        return f"{value / 1000:.1f} TB".replace(".", ",")
    if value < 1:
        return f"{value * 1000:.0f} MB"
    return f"{value:.1f}".replace(".", ",").removesuffix(",0") + " GB"


def table(registry: dict) -> str:
    measured = registry["measured"] or {"at": None, "items": {}}
    when = datetime.fromisoformat(measured["at"]).astimezone(BRT) if measured["at"] else None
    lines = ["| Dados | Frente | Leitura | Espaço previsto | Ocupado | Situação | Fim previsto |",
             "|---|---|---|---|---|---|---|"]
    occupied = 0.0
    expected = {"approved": 0.0, "proposed": 0.0}
    for item in registry["items"]:
        found = measured["items"].get(item["id"])
        size = found["bytes"] / 1e9 if found and found["bytes"] is not None else item.get("reported_gb")
        state, end = describe(item, found, when)
        forecast = "não estimado" if "expected_gb" not in item else gb(item["expected_gb"])
        if item.get("expected_is_limit"):
            forecast = f"até {forecast}"
        if item["state"] in ("waiting", "proposed"):
            size_text = "–"
        else:
            size_text = gb(size)
        if not item.get("temporary"):
            occupied += size or 0
            expected["proposed" if item["state"] == "proposed" else "approved"] += item.get("expected_gb", 0)
        read = gb(item["read_gb"]) if "read_gb" in item else "–"
        lines.append(f"| {item['name']} | {item['front']} | {read} | {forecast} | {size_text} | {state} | {end or '–'} |")
    lines += ["", f"{len(registry['items'])} linhas. Previsto para guardar: {gb(expected['approved'])} no que já foi "
              f"aprovado e mais {gb(expected['proposed'])} se as propostas forem aceitas. "
              f"Ocupado conhecido: {gb(occupied)}. Os totais não contam o temporário nem o que não foi estimado ou medido."]
    lines.append(f"Medido na Swell em {when:%d/%m/%Y às %H:%M} (Brasília)." if when else
                 "Ainda sem medição na Swell: valores copiados dos relatórios das frentes.")
    return "\n".join(lines)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--refresh", action="store_true", help="measure on Swell through ssh and record the result")
    ap.add_argument("--host", default="swell", help="ssh name of Swell (default: swell)")
    args = ap.parse_args()
    registry = json.loads(REGISTRY.read_text(encoding="utf-8"))
    if args.refresh:
        print(f"Measuring on {args.host}; large folders can take a few minutes.", file=sys.stderr)
        items = probe(args.host, build_request(registry, json.loads(PATHS.read_text(encoding="utf-8"))))
        registry["measured"] = {"at": datetime.now(timezone.utc).isoformat(timespec="seconds"), "items": items}
        REGISTRY.write_text(json.dumps(registry, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(table(registry))


if __name__ == "__main__":
    main()
