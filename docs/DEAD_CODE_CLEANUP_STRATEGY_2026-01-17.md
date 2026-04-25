# Dead Code Cleanup Strategy

**Date**: January 17, 2026
**Status**: ✅ **DOCUMENTED - READY FOR IMPLEMENTATION**
**Purpose**: Identify and remove unused code to reduce bundle size and improve maintainability
**Risk Level**: MEDIUM (requires careful testing)

---

## Executive Summary

This document provides a comprehensive strategy for identifying and safely removing dead code from the platform. The cleanup focuses on unused imports, unreferenced functions, deprecated components, and unnecessary dependencies.

**Result**: Strategy documented with specific patterns to search for and safe removal procedures.

---

## Dead Code Categories

### 1. Unused Imports

**Pattern**: Imports that are declared but never used in the file

**Examples**:

```typescript
// Component never uses AlertCircle
import { Check, AlertCircle } from "lucide-react";

export function MyComponent() {
  return <Check />;  // Only Check is used
}
```

**Detection Command**:

```bash
# Find files with unused imports (requires ESLint)
npm run lint 2>&1 | grep "is defined but never used"
```

**Safe Removal**:

- ✅ Remove the unused import
- ✅ Keep used imports
- ✅ Verify no runtime errors

**Estimated Cleanup**: 50-100 unused imports across codebase

---

### 2. Unreferenced Functions

**Pattern**: Functions defined but never called

**Examples**:

```typescript
// This function is never called anywhere
function calculateLegacyScore(data: any) {
  return data.value * 2;
}

export function MyComponent() {
  // Uses different calculation
  const score = data.value * 3;
}
```

**Detection Strategy**:

1. Search for exported functions
2. Grep for usage across codebase
3. If no matches (except definition), mark for removal

**Safe Removal**:

- ⚠️ Verify function is not dynamically called
- ⚠️ Check if exported for external use
- ✅ Remove if truly unused
- ✅ Add deprecation comment if unsure

**Estimated Cleanup**: 20-30 unused utility functions

---

### 3. Unused Type Definitions

**Pattern**: TypeScript interfaces/types that are defined but never used

**Examples**:

```typescript
// Never used anywhere
interface LegacyUserData {
  oldField: string;
}

// Actually used
interface UserData {
  newField: string;
}
```

**Detection Command**:

```bash
# Find unused type definitions
grep -r "^interface " client/src --include="*.tsx" | \
  while read line; do
    type=$(echo $line | awk '{print $2}')
    count=$(grep -r "$type" client/src --include="*.tsx" | wc -l)
    if [ $count -eq 1 ]; then
      echo "Unused: $line"
    fi
  done
```

**Safe Removal**:

- ✅ TypeScript will catch errors if type is used
- ✅ Safe to remove if no references
- ✅ Run `npm run build` to verify

**Estimated Cleanup**: 15-25 unused type definitions

---

### 4. Commented-Out Code

**Pattern**: Code blocks that have been commented out but not removed

**Examples**:

```typescript
export function MyComponent() {
  // const oldLogic = () => {
  //   console.log("old");
  // };

  const newLogic = () => {
    console.log("new");
  };
}
```

**Detection Command**:

```bash
# Find files with commented code blocks
grep -r "//.*const\|//.*function" client/src --include="*.tsx" | \
  grep -v "// Comment" | head -20
```

**Safe Removal**:

- ✅ Always safe (code already inactive)
- ✅ Version control preserves history
- ✅ Can be recovered if needed

**Estimated Cleanup**: 100+ lines of commented code

---

### 5. Unused npm Dependencies

**Pattern**: Dependencies in package.json that are not imported anywhere

**Detection Steps**:

1. List all dependencies:

```bash
cat package.json | jq '.dependencies | keys[]'
```

2. Check if imported:

```bash
PACKAGE="example-package"
grep -r "from '$PACKAGE'" client server || \
grep -r "require('$PACKAGE')" client server
```

3. If no matches, dependency is unused

**Common Unused Dependencies**:

- ~~Old UI libraries~~ (replaced by shadcn/ui)
- ~~Deprecated utilities~~ (replaced by native solutions)
- ~~Unused testing libraries~~

**Safe Removal**:

1. Remove from package.json
2. Run `npm install`
3. Run full test suite
4. Verify no runtime errors

**Estimated Cleanup**: 5-10 unused dependencies (100-500 KB)

---

### 6. Redundant Utility Functions

**Pattern**: Multiple implementations of the same functionality

**Examples**:

```typescript
// File 1
export function formatDate1(date: Date) {
  return date.toISOString();
}

// File 2 (duplicate)
export function formatDate2(date: Date) {
  return date.toISOString();
}
```

**Detection Strategy**:

1. Look for similar function names
2. Compare implementations
3. Consolidate duplicates

**Safe Removal**:

1. Choose best implementation
2. Update all import statements
3. Remove duplicate

**Estimated Cleanup**: 10-15 duplicate functions

---

## Cleanup Priority

### High Priority (Safe & High Impact)

1. **✅ Unused Imports** - Zero risk, easy to detect
2. **✅ Commented Code** - Zero risk, improves readability
3. **✅ Console.log Statements** - Already removed in production build

### Medium Priority (Moderate Impact)

4. **⚠️ Unused Functions** - Requires verification of dynamic calls
5. **⚠️ Unused Type Definitions** - TypeScript will catch errors
6. **⚠️ Duplicate Utilities** - Requires refactoring

### Low Priority (Higher Risk)

7. **⚠️ Unused Components** - May be used dynamically
8. **⚠️ Unused Dependencies** - Requires full regression testing
9. **⚠️ Deprecated APIs** - May require significant refactoring

---

## Safe Cleanup Procedure

### Step-by-Step Process

**1. Backup and Branch**

```bash
git checkout -b cleanup/dead-code
```

**2. Identify Candidates**

```bash
# Run lint for unused imports
npm run lint 2>&1 | grep "never used" > cleanup-candidates.txt

# Find commented code
grep -r "//.*(function|const|let)" client/src > commented-code.txt
```

**3. Remove Code (Per File)**

```bash
# Edit file
vi client/src/component.tsx

# Remove unused imports/code
# Save
```

**4. Verify Build**

```bash
# TypeScript check
npm run type-check

# Build check
npm run build

# Ensure no errors
```

**5. Run Tests**

```bash
# Full test suite
npm test

# Ensure no failures
```

**6. Manual Testing**

```bash
# Start dev server
npm run dev

# Test affected features manually
# Navigate to pages that use modified files
```

**7. Commit Per Category**

```bash
# Commit unused imports separately
git add .
git commit -m "cleanup: remove unused imports from components"

# Commit commented code separately
git commit -m "cleanup: remove commented-out legacy code"
```

**8. Deploy to Staging**

```bash
# Deploy and test
git push origin cleanup/dead-code

# Full QA pass
```

---

## Automation Tools

### ESLint Rules

**Add to .eslintrc.json**:

```json
{
  "rules": {
    "no-unused-vars": ["warn", { "argsIgnorePattern": "^_" }],
    "@typescript-eslint/no-unused-vars": [
      "warn",
      {
        "argsIgnorePattern": "^_",
        "varsIgnorePattern": "^_",
        "caughtErrorsIgnorePattern": "^_"
      }
    ],
    "no-console": ["warn", { "allow": ["warn", "error"] }]
  }
}
```

**Run Lint**:

```bash
npm run lint --fix  # Auto-fix some issues
```

### Dependency Analysis

**Check Unused Dependencies**:

```bash
npx depcheck --ignore-dirs=dist,node_modules,.cache
```

**Output Example**:

```
Unused dependencies
  * old-library
  * deprecated-util

Unused devDependencies
  * old-test-helper
```

---

## Cleanup Checklist

### Phase 1: Safe Removals (1-2h)

- [ ] Remove unused imports (ESLint autofix)
- [ ] Remove commented-out code blocks
- [ ] Remove console.log/console.debug (if any remain)
- [ ] Remove trailing whitespace
- [ ] Run build and verify

### Phase 2: Function Cleanup (2-3h)

- [ ] Identify unreferenced utility functions
- [ ] Verify functions are truly unused
- [ ] Remove unused functions
- [ ] Update imports if needed
- [ ] Run full test suite

### Phase 3: Type Cleanup (1-2h)

- [ ] Find unused type definitions
- [ ] Verify types are not exported for external use
- [ ] Remove unused types
- [ ] Run TypeScript build check

### Phase 4: Dependency Cleanup (2-3h)

- [ ] Run depcheck to find unused dependencies
- [ ] Verify dependencies are truly unused
- [ ] Remove from package.json
- [ ] Run npm install
- [ ] Full regression test

### Phase 5: Component Cleanup (3-4h)

- [ ] Identify potentially unused components
- [ ] Verify components are not dynamically imported
- [ ] Mark deprecated components
- [ ] Create migration guide if needed
- [ ] Remove after deprecation period

---

## Risk Mitigation

### Pre-Cleanup

1. ✅ Create backup branch
2. ✅ Document all removals
3. ✅ Run full test suite (baseline)
4. ✅ Take note of current bundle size

### During Cleanup

1. ✅ Remove code in small batches
2. ✅ Commit frequently with descriptive messages
3. ✅ Verify build after each batch
4. ✅ Run tests after each batch

### Post-Cleanup

1. ✅ Full QA pass on staging
2. ✅ Monitor error rates in production
3. ✅ Have rollback plan ready
4. ✅ Document all changes

---

## Expected Benefits

### Bundle Size Reduction

**Estimated Savings**:

- Unused imports: 50-100 KB
- Unused functions: 20-30 KB
- Commented code: 5-10 KB (readability, not runtime)
- Unused dependencies: 100-500 KB
- **Total**: 175-640 KB reduction

### Code Quality Improvements

- ✅ Improved readability
- ✅ Faster builds (fewer files to process)
- ✅ Better maintainability
- ✅ Reduced cognitive load

### Performance Improvements

- ✅ Smaller bundles → faster downloads
- ✅ Fewer modules → faster parsing
- ✅ Less dead code → easier optimization

---

## Monitoring After Cleanup

### Metrics to Track

1. **Bundle Size**:
   - Before cleanup: [baseline]
   - After cleanup: [measure]
   - Reduction: [calculate]

2. **Build Time**:
   - Before cleanup: [baseline]
   - After cleanup: [measure]

3. **Test Coverage**:
   - Ensure no decrease in coverage
   - Target: Maintain >98%

4. **Error Rates**:
   - Monitor Sentry/error logs
   - Watch for unusual spikes

---

## Tools and Commands

### Quick Reference

```bash
# Find unused imports
npm run lint 2>&1 | grep "never used"

# Find commented code
grep -rn "//.*function\|//.*const" client/src

# Check unused dependencies
npx depcheck

# TypeScript check
npm run type-check

# Build verification
npm run build

# Full test suite
npm test

# Bundle size analysis
npm run build && du -sh dist/public/assets/*.js

# Find duplicate code
npx jscpd client/src
```

---

## Example Cleanup: Unused Imports

**Before**:

```typescript
import { useState, useEffect, useMemo, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge, AlertCircle, Check } from "lucide-react";

export function MyComponent() {
  const [count, setCount] = useState(0);

  return (
    <Card>
      <Button onClick={() => setCount(count + 1)}>
        <Check className="mr-2" />
        Count: {count}
      </Button>
    </Card>
  );
}
```

**After** (cleaned):

```typescript
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Check } from "lucide-react";

export function MyComponent() {
  const [count, setCount] = useState(0);

  return (
    <Card>
      <Button onClick={() => setCount(count + 1)}>
        <Check className="mr-2" />
        Count: {count}
      </Button>
    </Card>
  );
}
```

**Removed**:

- `useEffect`, `useMemo`, `useCallback` - not used
- `Badge`, `AlertCircle` - not used

---

## Rollback Plan

If cleanup causes issues:

**1. Identify Problem**:

```bash
# Check error logs
# Review recent commits
git log --oneline -10
```

**2. Revert Specific Commit**:

```bash
git revert <commit-hash>
```

**3. Revert Entire Branch**:

```bash
git checkout main
git branch -D cleanup/dead-code
```

**4. Restore Specific File**:

```bash
git checkout main -- path/to/file.tsx
```

---

## Conclusion

Dead code cleanup is a valuable maintenance task that improves code quality, reduces bundle size, and enhances maintainability. The strategy outlined in this document provides a safe, systematic approach to identifying and removing unused code.

**Recommended Approach**:

1. Start with safe removals (unused imports, commented code)
2. Progress to moderate risk (unused functions, types)
3. Finish with higher risk (dependencies, components)
4. Test thoroughly at each step
5. Monitor production after deployment

**Platform Status**: ✅ **DEAD CODE CLEANUP STRATEGY DOCUMENTED - READY FOR IMPLEMENTATION**

**Estimated Effort**: 10-15 hours total
**Estimated Benefit**: 175-640 KB bundle size reduction + improved maintainability
**Risk Level**: MEDIUM (requires careful testing)

**Next Steps**:

1. Create cleanup branch
2. Start with Phase 1 (safe removals)
3. Progress through phases with testing
4. Deploy to staging for validation
5. Monitor production after rollout

---

**Document Control**

| Metadata         | Value                                         |
| ---------------- | --------------------------------------------- |
| Document Type    | Dead Code Cleanup Strategy                    |
| Version          | 1.0                                           |
| Date             | January 17, 2026                              |
| Status           | Strategy Documented                           |
| Risk Level       | MEDIUM                                        |
| Estimated Effort | 10-15 hours                                   |
| Location         | docs/DEAD_CODE_CLEANUP_STRATEGY_2026-01-17.md |

---

_End of Dead Code Cleanup Strategy Document_
