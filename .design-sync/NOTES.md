# design-sync notes (LMS)

Repo-specific gotchas for `/design-sync`. Read before every re-sync.

## What this repo is
- **Not a component library** — it's a Next.js 16 app. There is no `dist/`, so the
  bundle is built from source via a synthetic entry: `.design-sync/.cache/ds-entry.ts`
  (re-exports the 8 scoped `components/ui/*` files), passed as `cfg.entry`. That makes
  the converter's `PKG_DIR` walk up to the repo root (where `package.json name:"lms"` lives).
- Components are **shadcn "base-nova"** built on `@base-ui/react` (NOT Radix). Each
  compound (Select, Tabs, Progress) manages its own context via its Root — **no global
  provider is needed** for previews.
- **Scope: 8 of 14** `components/ui` primitives synced (user choice 2026-07-04):
  Button, Badge, Card, Input, Label, Select, Tabs, Progress. The other 6 (accordion,
  dialog, separator, sheet, skeleton, textarea) are authorable on any later re-sync —
  add them to `componentSrcMap` + `dtsPropsFor` + `ds-entry.ts` and author previews.

## CSS — Tailwind v4 JIT (important)
- Styling is Tailwind v4 utilities compiled at build time from source scanning; there is
  **no static stylesheet in the repo**. `cfg.buildCmd` runs the Tailwind CLI over
  `.design-sync/.cache/tw-entry.css` (which `@import`s `app/globals.css`) → `.cache/compiled.css`,
  and `cfg.cssEntry` points at that. **`.cache/` is gitignored, so a fresh clone / re-sync
  MUST run `cfg.buildCmd` before `package-build`** (the resync driver runs it via `cfg.buildCmd`).
- The Tailwind CLI is fetched via `npx @tailwindcss/cli@4.3.0` (network). Match the version
  to `node_modules/tailwindcss` if it changes.
- `compiled.css` is a single monolithic stylesheet: `:root`/`.dark` tokens + all utilities +
  base layer. It becomes `_ds_bundle.css`, `@import`ed by `styles.css` — no separate `tokens/`.

## Fonts
- **Inter** is the brand font (app loads it via `next/font/google`, Latin+Cyrillic). `globals.css`
  `:root` sets `--font-sans: "Inter"`, so we ship `@font-face` for family "Inter" via
  `cfg.extraFonts` = `.design-sync/fonts/inter.css` (variable woff2 latin+cyrillic, fetched from
  `@fontsource-variable/inter`, OFL-1.1). The woff2 are committed so re-sync is offline-safe.
- **JetBrains Mono** (`--font-mono`) is intentionally NOT shipped. The app itself never loads it
  (only Inter goes through next/font); `--font-mono` falls back to system monospace in production
  too, and no scoped component uses `font-mono`. `cfg.runtimeFontPrefixes:["JetBrains Mono"]`
  suppresses `[FONT_MISSING]`. **Accepted substitute = system mono (matches prod).**

## .d.ts contracts
- Synth-entry mode can't auto-extract base-ui's cross-package generic prop types (they came out
  `[key:string]:unknown`). Props are hand-written in `cfg.dtsPropsFor` (the design-facing axes:
  variant/size/value/etc. + common HTML attrs). **If a component's real props change upstream,
  update `dtsPropsFor` to match** — it does not auto-track source.

## Known render warns (triaged — not new on re-sync)
- `[GRID_OVERFLOW] escape (fixed/portal)` on **Card** (CourseCard) and **Progress** (Values,
  WithLabel): base-ui `Progress.Indicator` is absolutely positioned (clipped by the track's
  `overflow-x-hidden`, so visually contained). The heuristic reads the absolute element as
  "escaping"; it does not. Rendered fine; presented via `cfg.overrides.{Card,Progress}.cardMode:"column"`.
  Do not chase these — they can't be cleared without dropping stories to `cardMode:"single"`.

## Re-sync risks (watch-list)
- `compiled.css` and the Tailwind CLI are network/regenerated — re-run `cfg.buildCmd` first.
- `dtsPropsFor` is hand-maintained → can drift if the base-ui component APIs change.
- Preview `Select.tsx` uses base-ui's `items` prop to resolve the closed-trigger label — if that
  API changes, the trigger may show the raw value.
- Playwright `1.61.1` + chromium `1228` installed under `.ds-sync/` (gitignored) — reinstall on a
  fresh clone (`npm i playwright && npx playwright install chromium` inside `.ds-sync`).
- All 8 components are on the floor of "authored + graded good"; grades carry forward via the
  uploaded `_ds_sync.json`.
