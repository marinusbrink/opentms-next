# Tokens (UI-TOK)

**Load for:** every UI task.

Token names and values: [../tokens.md](../tokens.md). Proposed implementation: [../opentms-theme.css](../opentms-theme.css).

---

### UI-TOK-001 · MUST · No raw colours, sizes or shadows in feature code
Feature code uses only token utilities (`bg-brand`, `text-muted-foreground`, `border-border-section`, `max-w-dialog-md`, the Tailwind spacing scale). There are no hex, rgb or oklch values, and no arbitrary values in brackets (`p-[13px]`, `bg-[#F8F9FA]`, `w-[550px]`).
- **Check:** grep the diff for `#[0-9a-fA-F]{3,8}\b`, `rgb(`, `oklch(` and `-\[` inside `className`. Every hit outside `src/styles/` and `components/ui/` is a violation. Inside `components/ui/` a hit needs a comment naming the token it implements.
- **Evidence:** inventory §1.4 (177 distinct hex values, about 15 near-duplicate greys), §1.7 (62 distinct shadows), §5.3 (about 40 dialog widths).

```tsx
// ✅
<div className="bg-surface-section rounded-lg border border-border-section p-4" />
// ❌
<div className="rounded-[10px] border border-[rgba(0,0,0,.06)] bg-[#fafafb] p-[15px]" />
```

### UI-TOK-002 · MUST · The house colour is the primary colour; brand text uses `brand-text`
`--primary` is the main house colour (`--brand`), so the default `Button` variant is the house colour with the computed `--brand-foreground`. Use the house colour for:
- the one primary button per surface (`<Button>`, default variant)
- the active nav item's indicator, the active tab or pivot underline, the selection indicator
- the entity-editor header bar
- the focus ring

Text in the house colour on a white or canvas background uses `text-brand-text`, never `text-brand`: a light house colour (orange, yellow, light green) is unreadable as text, and `--brand-text` is darkened to 4.5:1. Selected rows use the `brand-subtle` tint with normal text, never a brand fill.
- **Check:** no `bg-brand` on a `<Button>` or `buttonVariants` (use the default variant); no `text-brand` outside a `bg-brand-*` surface; no `bg-brand` on rows or list items.
- **Evidence:** D-01 (revised 2026-12-11), D-36; proposals A21, A22, A25.

```tsx
// ✅
<Button onClick={save}>{t("Save")}</Button>
<a className="text-brand-text hover:underline">{order.number}</a>
// ❌
<Button className="bg-brand text-white">{t("Save")}</Button>
<span className="text-brand">{order.number}</span>
```

### UI-TOK-003 · MUST · House colours are company-specific: never hard-code them
Only `applyTenantTheme()` sets `--brand`, `--brand-accent`, `--brand-foreground`, `--brand-accent-foreground`, `--brand-text` and the `data-app-bar` attribute. Code never assumes a particular hue: no "orange", "blue" or "petrol" in names, no fixed brand-coloured images or SVG fills, and no contrast decision of its own (the computed foregrounds make it). The product petrol `#0B7A75` is a fallback, not a design constant.
- **Check:** grep for `#0B7A75`, `#0F6CBD`, `#fba91a`, `#FBA91A` outside `src/styles/` and `applyTenantTheme`. SVG icons use `currentColor`. Text on `bg-brand` uses `text-brand-foreground`; on `bg-brand-accent`, `text-brand-accent-foreground`.
- **Evidence:** inventory §1.1 (5 themes + custom colour; the hard-coded orange broke tenant theming in 9 files); D-01, D-36.

### UI-TOK-004 · MUST · The AG Grid theme comes from tokens
Grids get their theme through `opentmsGridTheme()` (the AG Theming API with token-based params). Never import `ag-theme-*.css` and never set `rowHeight`, `headerHeight` or colours per grid.
- **Check:** no `ag-theme-` class or CSS import; no `rowHeight=` / `headerHeight=` props outside `OpenTmsGrid`.
- **Evidence:** inventory §1.10 (one theme, no per-grid overrides in 61 grids); tokens.md §11; D-04.

### UI-TOK-005 · MUST · Status, flag and tone colours come from their own token families
- Business states use `StatusBadge` (tenant colour pair with tone fallback).
- Row flags use `--flag-*`.
- Feedback uses `destructive` and the `tone-*` tokens.
- **Never** use Tailwind palette colours (`bg-green-100`, `text-red-800`).
- **Check:** grep the diff for `(bg|text|border)-(red|green|blue|amber|yellow|gray|slate|sky|emerald|rose|violet|indigo)-\d`.
- **Evidence:** inventory §1.2–1.3 (tenant `App.ColorSettings`, three conflicting semantic palettes); D-02.

```tsx
// ✅
<StatusBadge entity="TransportOrder" state={row.orderState} />
// ❌
<span className="rounded-full bg-green-100 px-2 text-green-800">{t("Invoiced")}</span>
```

### UI-TOK-006 · MUST · Use the type scale only
The type scale:

| Use | Classes |
|---|---|
| body | `text-sm` |
| labels, captions, hints, footers | `text-label` |
| dialog title | `text-title font-semibold` |
| list and reading pane title | `text-pane-title font-semibold` |
| rare headings | `text-base` / `text-lg` |

Weights: `font-medium` for labels and buttons, `font-semibold` for captions and titles. There is no `text-[11px]`, no `text-xs` for body text, and no `font-bold` on body text.
- **Check:** grep for `text-\[` and `font-bold` in the diff.
- **Evidence:** inventory §1.5 (de facto scale 11–20px, 12px labels, 15/600 title, 600 captions).

### UI-TOK-007 · SHOULD · Spacing follows a small set of steps
Use spacing steps 1, 2, 3, 4, 6 (4, 8, 12, 16, 24px):

| Use | Step |
|---|---|
| inside a field | `gap-1` |
| between fields | `gap-3` |
| between sections | `gap-4` |
| dialog body padding | `p-4` |
| page gutters | `px-6` |

- **Check:** spacing classes outside {0.5, 1, 1.5, 2, 3, 4, 6} need a reason.
- **Evidence:** inventory §1.6 (G3 code uses a 4px grid; legacy 5px grid dropped).

### UI-TOK-008 · MUST · One font family: `--font-sans` (Geist)
- **All UI text** uses the inherited `font-sans` (Geist Variable, from `@fontsource-variable/geist` in `index.css`).
- **Feature code** never imports fonts (`@fontsource/*`, Google Fonts links, `@font-face`), never sets `font-family` / `fontFamily`, and never uses `font-[…]`.
- **`font-mono`** is allowed only for raw technical content: JSON / XML payloads, API keys, log lines in technical screens.
- **Check:** grep the diff for `@font-face`, `fonts.googleapis`, `@fontsource`, `font-family`, `fontFamily` and `font-\[`; `font-mono` only around payload or log text.
- **Evidence:** inventory §1.5 (Poppins + the system stack + DM Sans + JetBrains Mono + a test font coexist, about 127 `font-family` declarations: the drift this prevents); D-03.

```tsx
// ✅
<pre className="font-mono text-label">{payloadJson}</pre>
// ❌
<span style={{ fontFamily: "'JetBrains Mono'" }}>{f.amount(total)}</span>
```

### UI-TOK-009 · MUST · Numbers that are compared use tabular figures
`tabular-nums` (fixed-width digits) applies to:
- numeric, amount, date and date-time grid cells
- totals blocks
- numeric inputs
- any column of figures in a summary

Digits then line up vertically without a monospace font. The grid cells (`NumberCell`, `AmountCell`, `DateCell`, `DateTimeCell`), the totals block and `NumberInput` apply it themselves; feature code adds it only for figures it renders by hand.
- **Check:** the library cells and the totals block have `tabular-nums`; hand-rendered columns of figures in the diff have it too.
- **Evidence:** inventory §1.5 (the price-list redesign used JetBrains Mono so prices align: the intent, without the second font); UI-GRID-004, UI-GRID-015.

### UI-TOK-010 · MUST · Content sits in panes on the canvas
The shell background is `bg-surface-canvas`. Every content area (command bar, list, reading pane, side pane, a settings body) is a pane: `rounded-pane bg-surface-pane shadow-pane`, separated by `gap-pane` and inset by `p-pane`. Inside a pane everything is flat: no nested cards with their own shadow, no second rounded container around a grid. The nav pane is not a pane: it sits directly on the canvas.
- **Check:** shell layouts use the `Pane` component (or exactly those three classes); no `shadow-*` or `rounded-*` container inside a pane except the documented `FormSection` and `AgentNote`.
- **Evidence:** D-37; the "Office suite, fresh" sketches.

```tsx
// ✅
<div className="flex min-h-0 flex-1 gap-pane p-pane">
  <Pane className="min-w-0 flex-1"><OrdersGrid /></Pane>
  <Pane className="w-reading-pane"><OrderReadingPane id={selectedId} /></Pane>
</div>
// ❌
<div className="rounded-xl bg-white p-6 shadow-md"><div className="rounded-lg border shadow-sm"><OrdersGrid /></div></div>
```

### UI-TOK-011 · MUST · The agent colour marks agent work and nothing else
`agent`, `agent-subtle` and `agent-border` appear only on agent work ([agents.md](agents.md)): the spark icon, agent avatars, agent notes. They are never used for status, warnings or decoration, and agent work is never shown by colour alone: the spark icon (`AgentMark`) is always present.
- **Check:** `text-agent`, `bg-agent*` and `border-agent*` appear only inside `AgentMark`, `AgentAvatar`, `AgentNote` and the LOS decision components.
- **Evidence:** D-38.
