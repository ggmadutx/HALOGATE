#!/bin/bash
# For each missing import target, search all git history (and worktrees) to find and restore the file.
set +e

restored=0
not_found=0

# Try various extensions for each base path
EXTS=(".ts" ".tsx" ".js" ".jsx" "/index.ts" "/index.tsx" "/index.js")

while IFS= read -r base; do
  [ -z "$base" ] && continue
  found_path=""
  found_commit=""
  # Try each extension
  for ext in "${EXTS[@]}"; do
    candidate="${base}${ext}"
    [ -e "$candidate" ] && { found_path=""; break; }
    commit=$(git --no-optional-locks log --all --pretty=format:"%H" -- "$candidate" 2>/dev/null | head -1)
    if [ -n "$commit" ]; then
      found_path="$candidate"
      found_commit="$commit"
      break
    fi
  done
  if [ -z "$found_path" ]; then
    # Check worktree directories for the file
    for ext in "${EXTS[@]}"; do
      candidate=".claude/worktrees/agent-aa3d5280/${base}${ext}"
      if [ -f "$candidate" ]; then
        found_path="${base}${ext}"
        mkdir -p "$(dirname "$found_path")"
        cp "$candidate" "$found_path"
        echo "RESTORED (from worktree): $found_path"
        restored=$((restored+1))
        found_path="WORKTREE_RESTORED"
        break
      fi
    done
    if [ -z "$found_path" ]; then
      echo "NOT_FOUND: $base"
      not_found=$((not_found+1))
    fi
    continue
  fi
  if [ "$found_path" = "WORKTREE_RESTORED" ]; then
    continue
  fi
  mkdir -p "$(dirname "$found_path")"
  if git --no-optional-locks show "${found_commit}:${found_path}" > "$found_path" 2>/dev/null; then
    echo "RESTORED: $found_path (from $found_commit)"
    restored=$((restored+1))
  else
    rm -f "$found_path"
    echo "RESTORE_FAILED: $found_path"
    not_found=$((not_found+1))
  fi
done < /tmp/missing_targets.txt

echo ""
echo "Restored: $restored, Not found: $not_found"
