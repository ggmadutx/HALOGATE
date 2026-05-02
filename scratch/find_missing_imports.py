#!/usr/bin/env python3
"""Scan TS files in server/ and shared/ for relative imports whose targets don't exist."""
import os
import re
import sys
from pathlib import Path

ROOT = Path("/home/runner/workspace")
TS_EXTS = [".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"]

import_re = re.compile(
    r'(?:^|\n)\s*(?:import\s+[^"\']*from|export\s+[^"\']*from|import)\s+["\']([^"\']+)["\']'
)

def resolve(import_path: Path) -> bool:
    """Check if an import target exists with any TS extension or as index."""
    if import_path.is_file():
        return True
    for ext in TS_EXTS:
        if Path(str(import_path) + ext).is_file():
            return True
        index_file = import_path / f"index{ext}"
        if index_file.is_file():
            return True
    return False

def scan_dir(dir_path: Path):
    missing = set()
    for root, _, files in os.walk(dir_path):
        for f in files:
            if not any(f.endswith(ext) for ext in TS_EXTS):
                continue
            file_path = Path(root) / f
            if "node_modules" in str(file_path):
                continue
            try:
                content = file_path.read_text(errors="ignore")
            except Exception:
                continue
            for m in import_re.finditer(content):
                spec = m.group(1)
                if not (spec.startswith(".") or spec.startswith("@shared") or spec.startswith("@assets")):
                    continue
                if spec.startswith("@shared/"):
                    target = ROOT / "shared" / spec[len("@shared/"):]
                elif spec.startswith("@shared"):
                    target = ROOT / "shared"
                elif spec.startswith("@assets"):
                    continue  # static assets
                else:
                    target = (file_path.parent / spec).resolve()
                if not resolve(target):
                    missing.add((str(file_path.relative_to(ROOT)), spec, str(target.relative_to(ROOT)) if str(target).startswith(str(ROOT)) else str(target)))
    return missing

def main():
    dirs = [ROOT / "server", ROOT / "shared", ROOT / "client/src"]
    all_missing = set()
    for d in dirs:
        if d.exists():
            all_missing.update(scan_dir(d))
    targets = {}
    for src, spec, target in all_missing:
        targets.setdefault(target, []).append((src, spec))
    for tgt in sorted(targets):
        print(f"{tgt}")
        for src, spec in targets[tgt][:3]:
            print(f"    used by {src} (import '{spec}')")
    print(f"\nTotal unique missing targets: {len(targets)}")

if __name__ == "__main__":
    main()
