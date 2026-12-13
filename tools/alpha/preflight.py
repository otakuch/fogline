#!/usr/bin/env python3
"""Alpha readiness inventory; no game result is inferred from static checks."""
import argparse
import csv
import json
import platform
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MISSIONS = ("c4", "asw", "hc")
COUNTRIES = ("FR", "US")
SEEDS = range(101, 106)
STRATEGIES = ("prudence", "offensive", "secours", "inaction")
TESTS = ("uiv50.js", "uiv51.js", "uiv55.js", "uiv59.js", "uiv61.js", "uiv62.js", "uiv63.js")
VERSION = "0.1.0-alpha.1-planned"


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def audit(root):
    proto = root / "proto"
    data = read_json(proto / "scenarios.json")["scenarios"]
    profiles = read_json(proto / "world-data.json")["prof"]
    director = read_json(proto / "director-data.json")["mis"]
    ids = [s["id"] for s in data]
    checks = []

    def record(key, ok, detail):
        checks.append({"id": key, "status": "present" if ok else "gap", "detail": detail})

    record("unique-missions", len(ids) == len(set(ids)), f"{len(ids)} scenario records")
    for mission in MISSIONS:
        record(f"{mission}-scenario", mission in ids, "scenario record")
        record(f"{mission}-national-profile", mission in profiles, "FR selection prerequisite only; not engine capability")
        record(f"{mission}-director-profile", mission in director, "specific director profile; regional fallback may exist")
    for name in ("build.py", "naval-alloc.test.js", *TESTS):
        record(f"file-{name}", (proto / name).is_file(), "file exists; execution not implied")
    return checks


def matrix(version):
    for mission in MISSIONS:
        for country in COUNTRIES:
            for seed in SEEDS:
                yield {"version": version, "mission": mission, "country": country,
                       "seed": seed, "mode": "solo",
                       **{s: "not_tested" for s in STRATEGIES}, "evidence": ""}


def command(args, cwd, out, name, timeout=600):
    log = out / (name + ".log")
    with log.open("w", encoding="utf-8") as f:
        try:
            p = subprocess.run(args, cwd=cwd, stdout=f, stderr=subprocess.STDOUT,
                               timeout=timeout, check=False)
            status = "passed" if p.returncode == 0 else "failed"
            return {"name": name, "status": status, "exit": p.returncode, "log": log.name}
        except subprocess.TimeoutExpired:
            return {"name": name, "status": "failed", "reason": "timeout", "log": log.name}
        except OSError as e:
            f.write(str(e))
            return {"name": name, "status": "not_tested", "reason": str(e), "log": log.name}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", default="alpha-report")
    parser.add_argument("--version", default=VERSION)
    parser.add_argument("--strict", action="store_true", help="fail if static gaps exist")
    parser.add_argument("--run", action="store_true", help="run build and selected existing tests")
    args = parser.parse_args()
    out = Path(args.out).resolve()
    out.mkdir(parents=True, exist_ok=True)
    checks = audit(ROOT)
    revision = "unknown"
    try:
        revision = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip()
    except (OSError, subprocess.CalledProcessError):
        pass
    with (out / "matrix.csv").open("w", newline="", encoding="utf-8") as f:
        rows = list(matrix(args.version))
        writer = csv.DictWriter(f, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)
    planned = [("build", [sys.executable, "build.py"]),
               ("naval-alloc", ["node", "--test", "naval-alloc.test.js"])]
    planned += [(Path(t).stem, ["node", t]) for t in TESTS]
    results = []
    build_ok = False
    for name, cmd in planned:
        if not args.run or (name != "build" and not build_ok):
            results.append({"name": name, "status": "not_tested",
                            "reason": "not requested" if not args.run else "build not passed"})
            continue
        result = command(cmd, ROOT / "proto", out, name)
        results.append(result)
        if name == "build":
            build_ok = result["status"] == "passed"
    report = {"revision": revision, "target_version": args.version, "platform": platform.platform(),
              "python": sys.version, "static_checks": checks, "execution": results,
              "matrix_configurations": len(rows), "planned_strategy_runs": len(rows)*len(STRATEGIES),
              "release_validated": False}
    (out / "report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")
    print(json.dumps(report, ensure_ascii=False, indent=2))
    blocked = any(c["status"] == "gap" for c in checks)
    incomplete = args.run and any(r["status"] != "passed" for r in results)
    return 1 if (args.strict and blocked) or incomplete else 0


if __name__ == "__main__":
    sys.exit(main())
