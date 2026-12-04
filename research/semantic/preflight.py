"""Offline metadata preflight; not artifact verification or legal approval."""
import argparse
import json
import re
from pathlib import Path

def blockers(manifest, mode="formal"):
    if mode not in ("exploratory", "formal"):
        raise ValueError("Unknown research mode")
    errors = []
    for model in manifest["models"]:
        if not model["reviewed"] or not model["license"] or not re.fullmatch(r"[0-9a-f]{40}", model["revision"] or ""):
            errors.append("Unverified model: " + model["id"])
    dataset = manifest["dataset"]
    if mode == "formal" and (not dataset["independentReview"] or not re.fullmatch(r"[0-9a-f]{64}", dataset["frozenSha256"] or "")):
        errors.append("Independent holdout review and hash required")
    if not manifest["runtime"]["dependencyLock"]:
        errors.append("Dependency lock required")
    return errors

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--mode", choices=["exploratory", "formal"], default="formal")
    args = parser.parse_args()
    manifest = json.loads(Path(__file__).with_name("experiment-manifest.json").read_text())
    errors = blockers(manifest, args.mode)
    for error in errors:
        print(error)
    raise SystemExit(1 if errors else 0)
