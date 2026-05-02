#!/usr/bin/env python3
"""Resolve git merge conflicts by taking the 'theirs' (incoming/origin) side."""
import sys
from pathlib import Path

def resolve_file(path: Path) -> tuple[bool, int]:
    try:
        text = path.read_text()
    except Exception as e:
        print(f"SKIP {path}: {e}", file=sys.stderr)
        return False, 0
    lines = text.splitlines(keepends=True)
    out = []
    i = 0
    n = len(lines)
    conflicts = 0
    while i < n:
        line = lines[i]
        if line.startswith("<<<<<<< "):
            conflicts += 1
            # skip "ours" section: from <<<<<< through =======
            j = i + 1
            while j < n and not lines[j].startswith("======="):
                # also handle ||||||| base marker (3-way) - just skip
                j += 1
            if j >= n:
                print(f"WARN {path}: unterminated <<<<<<< at line {i+1}", file=sys.stderr)
                return False, conflicts
            # j is at =======, advance past it, keep theirs until >>>>>>>
            j += 1
            while j < n and not lines[j].startswith(">>>>>>> "):
                out.append(lines[j])
                j += 1
            if j >= n:
                print(f"WARN {path}: unterminated >>>>>>> at line {i+1}", file=sys.stderr)
                return False, conflicts
            # skip the >>>>>>> line
            i = j + 1
        else:
            out.append(line)
            i += 1
    new_text = "".join(out)
    if new_text != text:
        path.write_text(new_text)
        return True, conflicts
    return False, conflicts

def main():
    files = [Path(p.strip()) for p in sys.stdin if p.strip()]
    total_changed = 0
    total_conflicts = 0
    failed = []
    for f in files:
        if not f.exists():
            print(f"MISSING {f}", file=sys.stderr)
            continue
        changed, c = resolve_file(f)
        total_conflicts += c
        if changed:
            total_changed += 1
            print(f"FIXED {f} ({c} conflicts)")
        elif c > 0:
            failed.append(f)
            print(f"FAILED {f} ({c} conflicts unresolved)")
    print(f"\nTotal: changed={total_changed}, conflicts={total_conflicts}, failed={len(failed)}")
    if failed:
        sys.exit(1)

if __name__ == "__main__":
    main()
