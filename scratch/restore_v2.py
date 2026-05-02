#!/usr/bin/env python3
"""Restore missing files from MERGE_HEAD (theirs) or HEAD (ours)."""
import subprocess
import sys
from pathlib import Path

ROOT = Path("/home/runner/workspace")

def load_tree_files(ref):
    out = subprocess.check_output(
        ["git", "--no-optional-locks", "ls-tree", "-r", "--name-only", ref],
        cwd=ROOT, text=True
    )
    return set(out.splitlines())

def restore(ref, path):
    p = ROOT / path
    p.parent.mkdir(parents=True, exist_ok=True)
    out = subprocess.run(
        ["git", "--no-optional-locks", "show", f"{ref}:{path}"],
        cwd=ROOT, capture_output=True
    )
    if out.returncode != 0:
        return False
    p.write_bytes(out.stdout)
    return True

def main():
    theirs = load_tree_files("0de67366c152c73ca81fb468c1d0335e5a27db5a")
    ours = load_tree_files("87d59ff5acaca879f1bf106adbb6a976acfe6b3b")
    targets = [l.strip() for l in open("/tmp/missing_targets.txt") if l.strip()]
    EXTS = ["", ".ts", ".tsx", ".js", ".jsx", "/index.ts", "/index.tsx", "/index.js"]
    restored, not_found = 0, []
    for base in targets:
        # Check if it now exists on disk
        found_on_disk = False
        for ext in EXTS:
            if (ROOT / (base + ext)).is_file():
                found_on_disk = True
                break
        if found_on_disk:
            continue
        # Try to find in theirs first, then ours
        found_path = None
        found_ref = None
        for ref, files in [("0de67366c152c73ca81fb468c1d0335e5a27db5a", theirs), ("87d59ff5acaca879f1bf106adbb6a976acfe6b3b", ours)]:
            for ext in EXTS:
                cand = base + ext
                if cand in files:
                    found_path = cand
                    found_ref = ref
                    break
            if found_path:
                break
        if not found_path:
            not_found.append(base)
            continue
        if restore(found_ref, found_path):
            print(f"RESTORED: {found_path} (from {found_ref})")
            restored += 1
        else:
            not_found.append(base)
    print(f"\nRestored: {restored}, Not found: {len(not_found)}")
    if not_found:
        print("Not found:")
        for n in not_found:
            print(f"  {n}")

if __name__ == "__main__":
    main()
