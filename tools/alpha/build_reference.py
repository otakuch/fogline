#!/usr/bin/env python3
"""Build twice, compare output hashes and retain diagnostic evidence."""
import argparse
import hashlib
import json
import platform
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUTPUTS = ("index.html", "proto/seuil-prototype.html", "proto/t.html")


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def run_build(out, number):
    with (out / f"build-{number}.log").open("w", encoding="utf-8") as log:
        proc = subprocess.run([sys.executable, "build.py"], cwd=ROOT / "proto",
                              stdout=log, stderr=subprocess.STDOUT, timeout=180)
    if proc.returncode:
        raise RuntimeError(f"build {number} exited {proc.returncode}")
    return {name: {"sha256": sha(ROOT / name), "bytes": (ROOT / name).stat().st_size}
            for name in OUTPUTS}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", default="alpha-report")
    parser.add_argument("--candidate", action="store_true", help="test a generated candidate; tracked index parity remains a separate release gate")
    args = parser.parse_args()
    out = Path(args.out).resolve()
    out.mkdir(parents=True, exist_ok=True)
    report = {"revision": subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT,
                                                   text=True).strip(),
              "python": sys.version, "platform": platform.platform(),
              "status": "failed", "release_validated": False}
    try:
        # Keep baseline before the generated file is overwritten.
        report["committed_index_sha256"] = sha(ROOT / "index.html")
        report["first"] = run_build(out, 1)
        report["second"] = run_build(out, 2)
        report["reproducible_same_environment"] = report["first"] == report["second"]
        report["matches_committed_index"] = (
            report["second"]["index.html"]["sha256"] == report["committed_index_sha256"])
        report["tracked_index_gate"] = "passed" if report["matches_committed_index"] else "failed"
        report["candidate_mode"] = args.candidate
        report["status"] = "passed" if (report["reproducible_same_environment"]
                                         and (report["matches_committed_index"] or args.candidate)) else "failed"
    except (OSError, RuntimeError, subprocess.TimeoutExpired) as exc:
        report["error"] = str(exc)
    finally:
        (out / "build-reference.json").write_text(json.dumps(report, indent=2) + "\n",
                                                   encoding="utf-8")
        print(json.dumps(report, indent=2))
    return 0 if report["status"] == "passed" else 1


if __name__ == "__main__":
    sys.exit(main())
