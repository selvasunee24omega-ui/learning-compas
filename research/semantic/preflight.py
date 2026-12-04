"""Offline preflight only; does not download or execute models."""
import json
import re
from pathlib import Path

def blockers(manifest):
    errors = []
    for model in manifest["models"]:
        if not model["reviewed"] or not model["license"] or not re.fullmatch(r"[0-9a-f]{40}", model["revision"] or ""):
            errors.append("Unverified model: " + model["id"])
    dataset = manifest["dataset"]
    if not dataset["independentReview"] or not re.fullmatch(r"[0-9a-f]{64}", dataset["frozenSha256"] or ""):
        errors.append("Independent holdout review and hash required")
    if not manifest["runtime"]["dependencyLock"]:
        errors.append("Dependency lock required")
    return errors

if __name__ == "__main__":
    manifest = json.loads(Path(__file__).with_name("experiment-manifest.json").read_text())
    errors = blockers(manifest)
    for error in errors:
        print(error)
    raise SystemExit(1 if errors else 0)
