#!/usr/bin/env python3
"""Build src/data/sprint.ts from research JSON files (one array of course entries per file).

Usage: python3 scripts/build-sprint.py [--check] research/sprint/r[1-5]*.json
Validates indices and prints sprint hours per course and background (same formula as src/lib/curriculum.ts).
Nothing is written when validation fails. With --check, nothing is written at all: the exit code is 1
when src/data/sprint.ts is out of date with the research files.
"""
import json, math, subprocess, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
BUFFER = 1.15

def raw_courses():
    js = "import('./src/data/raw.ts').then(m=>console.log(JSON.stringify(m.rawCourses)))"
    out = subprocess.run(["node", "--experimental-strip-types", "--no-warnings", "-e", js], cwd=ROOT, capture_output=True, text=True, check=True)
    return {c["id"]: c for c in json.loads(out.stdout)}

def hv(v, bg):
    return v.get(bg, 0) if isinstance(v, dict) else (v or 0)

def round5(x):
    # Math.round in JS rounds halves up; Python's round() rounds them to even.
    return max(5, math.floor(x / 5 + 0.5) * 5)

def ts(v):
    return json.dumps(v, ensure_ascii=False)

def main(args):
    check = "--check" in args
    paths = [a for a in args if a != "--check"]
    if not paths:
        sys.exit(__doc__)
    raw = raw_courses()
    entries = {}
    for p in paths:
        data = json.load(open(p))
        if isinstance(data, dict):
            data = [data]
        for e in data:
            if "id" in e and "sprint" in e:
                entries[e["id"]] = e
    layers, report, errors = {}, [], []
    for cid in sorted(entries, key=lambda x: int(x[1:])):
        if cid not in raw:
            errors.append(f"{cid}: no such course in src/data/raw.ts")
            continue
        e, c = entries[cid], raw[cid]
        add_res, skip_res, add_ex, skip_ex = [], [], [], []
        n_res, n_ex = len(c["res"]), len(c["ex"])
        for k, r in enumerate(e.get("append_res", [])):
            only = r.pop("sprintOnly", False)
            r = {key: r[key] for key in ("t", "u", "s", "k", "h", "c", "w", "n") if key in r and r[key] not in (None, "")}
            add_res.append(r)
            if only:
                skip_res.append(n_res + k)
        for k, x in enumerate(e.get("append_ex", [])):
            add_ex.append(x["t"] if isinstance(x, dict) else x)
            if isinstance(x, dict) and x.get("sprintOnly"):
                skip_ex.append(n_ex + k)
        fix = {}
        for f in e.get("fixes", []):
            if "res" in f and f.get("field") in ("u", "h", "t", "s", "k", "n") and f["res"] < n_res:
                fix.setdefault(f["res"], {})[f["field"]] = f["value"]
        sp = e["sprint"]
        all_res = [{**r, **fix.get(i, {})} for i, r in enumerate(c["res"])] + add_res
        all_ex = c["ex"] + add_ex
        n_a = len(c.get("proj", {}).get("a", [])) if c.get("proj") else 0
        for name, idx, n in (("res", sp["res"], len(all_res)), ("ex", sp["ex"], len(all_ex)), ("exit", sp["exit"], len(c["exit"]))):
            bad = [i for i in idx if not (0 <= i < n)]
            if bad:
                errors.append(f"{cid}: sprint.{name} out of range {bad} (len {n})")
            if len(set(idx)) != len(idx):
                errors.append(f"{cid}: sprint.{name} repeats an index {idx}")
        if not sp["exit"]:
            errors.append(f"{cid}: sprint.exit is empty, so the course would count as finished before it starts")
        if sp.get("proj"):
            if not c.get("proj"):
                errors.append(f"{cid}: sprint.proj set but course has no project")
            elif any(not (0 <= i < n_a) for i in sp["proj"]["a"]):
                errors.append(f"{cid}: sprint.proj.a out of range")
        layer = {"sprint": sp}
        if add_res: layer["addRes"] = add_res
        if add_ex: layer["addEx"] = add_ex
        if fix: layer["fix"] = {str(k): v for k, v in fix.items()}
        fs = {}
        if skip_res: fs["res"] = skip_res
        if skip_ex: fs["ex"] = skip_ex
        if fs: layer["fullSkip"] = fs
        layers[cid] = layer
        hours = {}
        for bg in ("new", "some", "dev"):
            learn = sum(all_res[i]["h"] for i in sp["res"] if i < len(all_res) and (not all_res[i].get("w") or bg[0] in all_res[i]["w"]))
            pr = hv(sp["proj"]["h"], bg) if sp.get("proj") else 0
            hours[bg] = round5((learn + hv(sp["xh"], bg) + pr) * BUFFER)
        report.append((cid, hours))
    body = ",\n".join(f"  {cid}: {ts(layer)}" for cid, layer in layers.items())
    out = ROOT / "src/data/sprint.ts"
    src = out.read_text()
    head = src.split("export const sprintLayers")[0]
    new = head + "export const sprintLayers: Record<string, SprintLayer> = {\n" + body + ",\n};\n"
    stale = new != src
    if not errors and not check:
        out.write_text(new)
    tot = {bg: 0 for bg in ("new", "some", "dev")}
    for cid, h in report:
        print(f"{cid:4} new {h['new']:4}  some {h['some']:4}  dev {h['dev']:4}")
        for bg in tot: tot[bg] += h[bg]
    print(f"TOTAL new {tot['new']}  some {tot['some']}  dev {tot['dev']}  -> some = {tot['some']/15:.1f} weeks at 15 h/week")
    for err in errors: print("ERROR", err)
    if errors:
        print("src/data/sprint.ts was not written.")
    elif check:
        print("src/data/sprint.ts is out of date: run without --check to rebuild it." if stale else "src/data/sprint.ts is up to date.")
    sys.exit(1 if errors or (check and stale) else 0)

if __name__ == "__main__":
    main(sys.argv[1:])
