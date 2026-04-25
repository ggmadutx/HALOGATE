---
name: vite-dep-optimization
description: Diagnose and fix "Invalid hook call" / "Cannot read properties of null (reading 'useState')" errors caused by Vite re-optimizing dependencies mid-session and forcing a reload that leaves a page holding two React instances. Use whenever a React page crashes with hook errors after a server restart or when adding new shadcn/Tailwind dependencies, when browser console shows "[vite] new dependencies optimized" + "optimized dependencies changed. reloading" right before the crash, or when ErrorBoundary catches an Invalid hook call from a component whose own code looks correct.
---

# Vite Dep Optimization

The Halogate frontend uses Vite + `@vitejs/plugin-react`. When Vite encounters a JS dependency it has not pre-bundled, it bundles it on the fly and emits:

```
[vite] new dependencies optimized: <pkg>, <pkg>
[vite] optimized dependencies changed. reloading
```

Any page rendering during that reload window can end up with one component holding the OLD react instance and another holding the NEW one. The next hook call throws `Invalid hook call` / `Cannot read properties of null (reading 'useState')`. The component's own code is not the bug — the bundler timing is.

## Symptoms

- Browser console: `Warning: Invalid hook call. Hooks can only be called inside of the body of a function component.`
- Followed by: `TypeError: Cannot read properties of null (reading 'useState')` (or `useEffect`, `useRef`, etc.)
- Workflow log shows `✨ optimized dependencies changed. reloading` shortly before the crash.
- Hard refresh of the page often "fixes" it — confirming the timing-window cause.
- Only `node_modules/react` exists at the top level (no real duplicate-install).

## Diagnosis Checklist

Run these in order before changing code:

1. **Confirm React is single-installed:**

   ```bash
   find node_modules -maxdepth 4 -type d -name react 2>/dev/null | grep -v "@types\|react-"
   ```

   Expect only `node_modules/react` (and harmless framework packages like `@uppy/react`, `zustand/react`).

2. **Confirm the reload pattern in workflow logs:**
   Look for `[vite] (client) ✨ new dependencies optimized: <names>` followed by `optimized dependencies changed. reloading` minutes after server start. The names listed are the trigger.

3. **Rule out genuine Rules-of-Hooks violations:**

   ```
   grep -nE "^use[A-Z]\w*\(|^const \{[^}]*\} = use[A-Z]\w*\(" client/src
   ```

   Any matches at file top level (outside a function/hook body) are real bugs and must be fixed first.

4. **Check whether the trigger libs are actually imported by JS:**
   ```
   grep -rn "from ['\"]<pkg>['\"]" client/ shared/ server/
   ```
   If the result is only `package.json` / lockfiles / `tailwind.config.ts`, the lib is CSS-build-time only and should be **excluded** from the dep optimizer (it is being scanned by mistake).

## Fix

Edit `vite.config.ts` and add an `optimizeDeps` block:

```ts
optimizeDeps: {
  include: [
    "react",
    "react-dom",
    "react-dom/client",
    "react/jsx-runtime",
    "react/jsx-dev-runtime",
    "@tanstack/react-query",
    "wouter",
    "lucide-react",
    // add any other library that EVERY page imports
  ],
  exclude: [
    // Tailwind plugins are CSS-build-time only — never imported by app JS.
    "tailwindcss-animate",
    "@tailwindcss/typography",
    // add other CSS-only / config-only libs Vite is mistakenly scanning
  ],
},
```

Then restart the `Start application` workflow and verify:

- Workflow log no longer contains `optimized dependencies changed. reloading` after startup.
- Browser console only shows `[vite] connecting...` on first load.

## Rules of Thumb

- **Pre-include** anything every page touches. The bigger the include list, the less Vite has to discover at runtime.
- **Exclude** Tailwind plugins, PostCSS plugins, and any lib whose only consumer is `tailwind.config.ts` / `postcss.config.*`. They have no business in the JS dep cache.
- After adding a new shadcn component or a new chart/animation library, immediately add the underlying lib to `optimizeDeps.include` to prevent the next mid-session reload.
- This is a dev-only issue. Production builds (`vite build`) are not affected because everything is bundled at once.

## What NOT To Do

- Do not "fix" the crashing component — its code is fine. Touching `CustomerHealthDashboard.tsx`, `PartnerClients.tsx`, etc. only masks the timing problem until the next reload window.
- Do not delete `node_modules/.vite` cache as a permanent fix — it works once, then the same trigger reproduces.
- Do not downgrade React or `@vitejs/plugin-react` — there is no version-bug here, just a config gap.

## Reference

- Original incident: `CustomerHealthDashboard` crashed on 2026-04-20 after Vite optimized `tailwindcss-animate` + `@tailwindcss/typography` mid-session.
- Fix commit: vite.config.ts `optimizeDeps` block added.
- Vite docs: https://vitejs.dev/config/dep-optimization-options.html
