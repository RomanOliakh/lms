# LMS design system — how to build with it

React (19) + Tailwind CSS v4 components built on **base-ui** (`@base-ui/react`), shadcn
"base-nova" style. One indigo accent, hairline borders, 14px body text, Inter.

## Setup
- **Link `styles.css`** — it `@import`s the fonts and the compiled component/token CSS
  (`_ds_bundle.css`). Nothing renders styled without it.
- **No provider/wrapper is required.** Each interactive component manages its own state via
  its Root (`Select`, `Tabs`, `Progress`). Just render the components.
- **Font:** Inter ships and is the default body font (14px). No font class needed.
- **Dark mode:** add class `dark` to an ancestor (e.g. `<html class="dark">`); every token
  flips automatically. Light is the default. Background is `bg-background` (a warm near-white
  `bg-n-0`), never `bg-white`.

## Styling idiom — Tailwind v4 utility classes
Style with utility classes. Use the **semantic token** utilities (they carry the brand and
flip in dark mode) — do not hard-code hex/`bg-white`/`bg-black`:

| Role | Utilities |
|---|---|
| Accent / primary CTA | `bg-primary` + `text-primary-foreground` (indigo); hover `hover:bg-primary/80` |
| Secondary surface | `bg-secondary` + `text-secondary-foreground` |
| Muted / subtle | `bg-muted` + `text-muted-foreground` |
| Card surface | `bg-card` + `text-card-foreground` |
| Danger | `bg-destructive` / `text-destructive` |
| Page | `bg-background` + `text-foreground` |
| Borders | `border-border` (hairline), inputs `border-input` |
| Focus ring | `focus-visible:ring-3 focus-visible:ring-ring/50` |

Opacity modifiers work on any color (`bg-primary/80`, `ring-ring/50`). There is also a raw
LMS palette when you need a specific step: neutrals `bg-n-0`…`bg-n-950` / `text-n-0`…`text-n-950`
(body text is `text-n-700`), accent `bg-lms-accent` (+ `-50/-100/-600/-700`) and `text-lms-accent`,
and status `bg-success` / `bg-warn` / `bg-danger`. Prefer the semantic tokens above for anything
themeable.

**Radii:** `rounded-xs`(4) `rounded-sm`(6, buttons/inputs) `rounded-md`(10, cards) `rounded-lg`(14, modals) `rounded-xl`(20).
**Shadows (sparingly):** `shadow-1` (cards), `shadow-2` (dropdowns), `shadow-pop` (modals). Spacing is 4px-based (`p-2`=8px).

## Composition
Compounds compose sub-parts (all exported):
- **Card** → `CardHeader` (`CardTitle`, `CardDescription`, `CardAction`) · `CardContent` · `CardFooter`.
- **Select** → `Select` (root) › `SelectTrigger`+`SelectValue` and `SelectContent`›`SelectItem`.
- **Tabs** → `Tabs` › `TabsList`›`TabsTrigger` + `TabsContent` (`variant="line"` on the list for underline style).
- **Progress** → `Progress value={n}` renders the bar; add `ProgressLabel`/`ProgressValue` children for a labeled row.

Read each component's `.prompt.md` + `.d.ts` for props (Button/Badge `variant`, Button/Card `size`),
and `guidelines/lms-design-system.md` for the full spec.

## Example
```tsx
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, Badge, Button, Progress } from "lms";

<Card className="w-[340px]">
  <CardHeader>
    <CardTitle>Introduction to TypeScript</CardTitle>
    <CardDescription>Master types, generics, and tooling.</CardDescription>
    <CardAction><Badge variant="outline">Assigned</Badge></CardAction>
  </CardHeader>
  <CardContent className="flex flex-col gap-2">
    <div className="flex justify-between text-sm text-muted-foreground">
      <span>Progress</span><span>8 of 12 lessons</span>
    </div>
    <Progress value={66} />
  </CardContent>
  <CardFooter><Button size="sm">Continue</Button></CardFooter>
</Card>
```
