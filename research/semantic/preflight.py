"""Offline metadata preflight; not artifact verification or legal approval."""
import argparse
import json
import re
from pathlib import Path

def blockers(manifest, mode="formal", model_id=None):
    if mode not in ("exploratory", "formal"):
        raise ValueError("Unknown research mode")
    errors = []
    models = manifest["models"]
    if model_id is not None:
        models = [model for model in models if model["id"] == model_id]
        if len(models) != 1:
            return ["Unknown or duplicate selected model: " + model_id]
    if not models:
        return ["No models configured"]
    for model in models:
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
    parser.add_argument("--model", help="Exact candidate ID; omit to check all candidates")
    args = parser.parse_args()
    manifest = json.loads(Path(__file__).with_name("experiment-manifest.json").read_text())
    errors = blockers(manifest, args.mode, args.model)
    for error in errors:
        print(error)
    raise SystemExit(1 if errors else 0)
