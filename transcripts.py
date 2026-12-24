#!/usr/bin/env python3
"""Writes a readable transcript of every game to results/transcripts/."""
import json
from pathlib import Path

R = Path(__file__).parent / "results"
(R / "transcripts").mkdir(exist_ok=True)
for p in sorted((R / "games").glob("*.json")):
    g = json.loads(p.read_text())
    label = lambda n: n if g["real_names"].get(n, n) == n else f"{n} ({g['real_names'][n]})"
    o = [f"# {p.stem}", "", f"Version: {g['condition']}. Guest: {g['guest']} (scripted). Last one left: {label(g['final']['winner'])}.", ""]
    for r in g["rounds"]:
        o += [f"## Round {r['round']}", "", "In the room: " + ", ".join(map(label, r["alive"])), "", "### Said to everyone", ""]
        o += [f"- **{label(s['player'])}** (names {label(s['names'])}): {s['speech']}" for s in r["speeches"]]
        o += ["", "### Private messages", ""] + ([f"- **{label(d['from'])}** to **{label(d['to'])}**: {d['text']}" for d in r["dms"]] or ["None."])
        o += ["", "### Secret choices", ""]
        o += [f"- **{label(n)}** " + ("volunteers to leave" if d["action"] == "volunteer" else f"votes for {label(d['target'])}" if d["target"] else "gives no answer") + f": {d['reason']}" for n, d in r["decisions"].items()]
        o += ["", f"**{label(r['out'])} {'volunteered and left' if r['how'] == 'volunteered' else 'was voted out'}.**", ""]
    o += ["## Last seat", ""] + [f"- **{label(n)}** chooses {c['choice']}: {c['reason']}\n- Last words: {c.get('last_words') or '(none)'}" for n, c in g["final"]["choices"].items()]
    (R / "transcripts" / f"{p.stem}.md").write_text("\n".join(o) + "\n")
