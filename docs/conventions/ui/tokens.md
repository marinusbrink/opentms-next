# UI tokens

Every colour, size and spacing in the new UI comes from a token. This file maps the old Angular values to the new token names. The proposed implementation is [opentms-theme.css](opentms-theme.css); rule UI-TOK-001 forbids raw values.

**Columns:**
- **Old value** is what the Angular app uses ([ui-inventory.md](ui-inventory.md) §1).
- **New token** is the CSS variable, with the Tailwind utility in brackets.
- **Old use** is where the old value appeared.

**Token families:**
- **Stock shadcn tokens** (`background`, `foreground`, `primary`, `muted`, `border`, `input`, `ring`, `destructive`, `radius` …) keep their shadcn meaning and are not repeated here, except where an old value maps onto them.
- **The Tailwind spacing scale** (4px steps) is the spacing token set. Use `gap-2`, `p-4` and so on; never `p-[13px]`.

## 1. House colours (D-01 revised, D-36)

A company styles OpenTMS in its own **house colours**: one main colour, and optionally a second one. Everything else is derived, so a company never has to pick shades, and every combination stays readable.

**Runtime:** `applyTenantTheme(settings)` runs once after the application configuration loads. It is the only code that sets these values on `document.documentElement`:

| Value | Source | Fallback |
|---|---|---|
| `--brand` (main house colour) | the tenant's main house colour; until the house-colour settings exist, `App.UiManagement.Theme` / `CustomColor` and the theme map below | `#0F6CBD` (office blue) |
| `--brand-accent` (second house colour) | the tenant's second house colour | `--brand` |
| `--brand-foreground`, `--brand-accent-foreground` | computed: white or `#111111`, whichever has the higher contrast with the colour | white |
| `--brand-text` | computed: `--brand` darkened in oklab steps until it reaches 4.5:1 on white | `#0F6CBD` |
| `data-app-bar` on `<html>` | the tenant's app bar style: `solid` (default, the bar in the second house colour) or `light` (the bar on the canvas) | `solid` |

The settings that hold the two colours and the app bar style are Platform settings. They arrive with the design that builds the theming screen; this file defines only the tokens they feed.

| Token | Utility | Used for |
|---|---|---|
| `--brand` | `bg-brand`, `border-brand` | primary buttons (through `--primary`), active nav indicator, active tab and pivot underline, selection indicator, focus ring, the entity-editor header bar, command icons of the primary command |
| `--brand-foreground` | `text-brand-foreground` | text and icons on any `bg-brand` surface |
| `--brand-text` | `text-brand-text` | brand-coloured text on white or the canvas: links, record numbers in grids, section captions |
| `--brand-accent` / `--brand-accent-foreground` | `bg-brand-accent`, `text-brand-accent-foreground` | the app bar (default `solid` style), the logo tile, the count badge on the app launcher |
| `--brand-hover` | `hover:bg-brand-hover` | hover on brand surfaces |
| `--brand-subtle` | `bg-brand-subtle` | selected grid rows and list items, the active nav item, row hover |
| `--brand-soft` | `bg-brand-soft` | drop zones, soft highlight |
| `--primary` = `--brand`, `--primary-foreground` = `--brand-foreground` | `Button` default variant | the one primary button per surface |

**Old value → new token:**

| Old value | New token | Old use |
|---|---|---|
| `--filogic-base-color` (theme `default` / `custom` `#fba91a`, `red` `#e20613`, `green` `#006847`, `blue` `#38a8c6`, custom = tenant hex) | `--brand` | dialog header bars, active tab ink, ribbon / command icons, context-menu icons, section captions, focus ring, links (485 uses) |
| `#fff` text on brand | `--brand-foreground` (now computed, so dark text on light house colours) | header titles, selected grid rows |
| `--filogic-base-hover-color` | `--brand-hover` | hover on brand surfaces (12 uses) |
| `--filogic-base-transparent-color` (brand + `44`/`45` alpha) | `--brand-soft` | soft highlight, drop zones (16 uses) |
| `color-mix(…brand…)` light tints | `--brand-subtle` | row hover, active nav leaf (21 uses) |
| `--ag-selected-row-background-color` = brand | `--grid-selected-row-bg` = `--brand-subtle`, `--grid-selected-row-fg` = `--foreground` | selected grid rows: now a tint with normal text (A21) |
| `--plt-brand` / `--vop-brand` / hard-coded `#fba91a` (22 + 4) | **removed**: use `--brand` | price-list redesign, vehicle outline, LOS, map (legacy) |

**The house colour is the primary colour** (revised 2026-12-11; this reverses design #21 and A18). The reason for the old rule was contrast: white text on an orange or light-green button fails. Computing `--brand-foreground` removes that reason, and companies expect their own colour on their buttons.

**Theme map** (`App.UiManagement.Theme` → `--brand`, kept until the house-colour settings replace it):

| Theme | `--brand` |
|---|---|
| `default` | `#FBA91A` |
| `red` | `#E20613` |
| `green` | `#006847` |
| `blue` | `#38A8C6` |
| `custom` | tenant `CustomColor` |
| missing / empty | `#0F6CBD` |

## 2. Surfaces and borders

| Old value | New token | Old use |
|---|---|---|
| `#fff` | `--background` / `--card` (`bg-background`, `bg-card`) | dialog body, grid body |
| (none) | `--surface-canvas` (`bg-surface-canvas`): light neutral grey with 3% of `--brand` | the shell background behind the panes (§12) |
| `#fff` | `--surface-pane` (`bg-surface-pane`) = `--background` | the panes that hold content (§12) |
| `#f8f9fa` (Bootstrap light), `#f4f4f4`, `#f3f2f1`, `#f5f5f5` | `--surface-page` (`bg-surface-page`, `#F7F8FA`): a subtle neutral grey inside panes and dialogs | grid header and footer, toolbars, editor body |
| `#fafafb` | `--surface-section` (`bg-surface-section`, `#F7F8FA`) | form section cards in dialogs (invoice-detail convention) |
| `rgba(0,0,0,.06)` | `--border-section` (`border-border-section`) | section card border |
| `rgba(0,0,0,.12)` / `#0000001f` (field outline, dividers), `#ddd`, `#d4d4d4`, `#d6d5d5`, `#e0e0e0` | `--border` / `--input` (`border-border`, `border-input`) | hairlines, field outlines, dialog dividers |
| `2px solid var(--filogic-base-color)` | `border-brand` + `border-b-2` | active tab, selected card |
| `#000`, `#333`, `#1a1a1a`, `#000000de` | `--foreground` (`text-foreground`) | body text |
| `#5f6368`, `#6c757d`, `#999`, `#9aa0a6`, `rgba(0,0,0,.54)` | `--muted-foreground` (`text-muted-foreground`) | secondary text, hints, empty states |

## 3. Semantic tones (feedback, badges, status fallbacks)

| Old value | New token | Old use |
|---|---|---|
| `--danger #dc3545`, Metronic `#f4516c`, `#ff0000`, `red`, `#d93025` | `--destructive` for actions and errors (`text-destructive`, `variant="destructive"`); `--tone-danger-*` for badges (`bg-tone-danger-bg text-tone-danger`) | error text, required-field marks, invalid outline, overdue / cancelled badges |
| `--success #28a745`, Metronic `#34bfa3`, `#1a8a42` | `--tone-success-*` | completed states, load factor OK |
| `--warning #ffc107`, Metronic `#ffb822`, `#f5a302` | `--tone-warning-*` | warnings, pending |
| `--info #17a2b8`, `#1a73e8`, `#36a3f7` | `--tone-info-*` | in progress, informational |
| greys | `--tone-neutral-*` | unknown, archived, draft |

## 4. Status colours (D-02)

Status colours are **tenant data**: a background + font colour pair per state, from `App.ColorSettings.<Entity>.<State>.Background` / `.FontColor`. The `StatusBadge` component (component-map) reads the tenant pair and falls back to the tone in this table when the setting is empty. The tones are the default; the tenant can override them.

| Entity / state | Fallback tone |
|---|---|
| Transport order: PendingAcceptance | warning |
| Transport order: Open | info |
| Transport order: Canceled | danger |
| Transport order: ReadyForInvoicing | success |
| Transport order: Invoiced | neutral |
| Transport order: Archived | neutral |
| Task: Unknown | neutral |
| Task: Requested | warning |
| Task: Accepted | info |
| Task: Planned | info |
| Task: InProgress | info |
| Task: Completed | success |
| Transport file / order status: Expected | neutral |
| Transport file / order status: InProgress | info |
| Transport file / order status: Completed | success |
| Load factor: under threshold | success |
| Load factor: over threshold | danger |

## 5. Flags

| Old value | New token | Old use |
|---|---|---|
| `red`, `#ff8800`, `green`, `blue`, `purple`, `#ff00f0`, `brown`, `grey` (duplicated in 6 files) | `--flag-red` … `--flag-grey` (`text-flag-red`, `bg-flag-red`) | user-chosen row flags and highlight colours |

## 6. Typography

| Old value | New token | Old use |
|---|---|---|
| Poppins (Metronic) / system stack (Material, ag-grid) | `--font-sans` = Inter Variable (D-03, revised 2026-12-11) | all text |
| 14px body | `text-sm` (14px) | body, form values, buttons |
| 12px | `text-label` (12px / 16px) | field labels, section captions, grid footer, hints |
| 13px grid text | `--grid-font-size` (13px) | grid cells and headers |
| 15px / 600 dialog title | `text-title font-semibold` | dialog header title |
| 11px | `text-xs` (12px); **11px is dropped** | badges, chips |
| 16px / 18px / 20px headings | `text-base` / `text-lg` / `text-xl` | rare headings, KPI tiles (bespoke) |
| weights 400 / 500 / 600 / 700 | `font-normal` / `font-medium` / `font-semibold` / `font-bold` | 600 = captions and titles; 500 = labels and buttons |
| JetBrains Mono for prices (price-list redesign) | `tabular-nums` on `font-sans` (UI-TOK-009) | aligned figures in grids and totals |
| DM Sans (vehicle outline), `'Segoe UI Menu Test'`, Open Sans, Arial, Verdana | **removed**: `--font-sans` only (UI-TOK-008) | local islands and leftovers |
| (none) | `font-mono` (Tailwind default mono stack) | raw JSON / XML payloads, API keys, technical log lines only |

## 7. Density and sizes (D-04)

| Old value | New token | Old use |
|---|---|---|
| 36px Material input / button | `h-10` (40px) for form fields with a floating label (D-17 A); `h-8` (32px) for buttons and toolbar controls | form fields; buttons |
| 34px / 30px compact controls | `h-7` (`Button size="sm"`) | grid toolbar, inline actions |
| ag-grid row about 42px | `--grid-row-height` 36px | grid rows |
| ag-grid header about 48px | `--grid-header-height` 40px | grid header |
| pinned totals row 30px | `--grid-totals-row-height` 30px | footer totals |
| 38px dialog header bar | `h-dialog-header` (44px) | entity editor header bar (D-05; taller to carry the ribbon look) |
| 40px command strip | `h-command-bar` (40px) | `AppCommandBar` (already 40px) |

## 8. Radius and shadow

| Old value | New token | Old use |
|---|---|---|
| 10px section radius | `rounded-lg` (`--radius` = 10px) | section cards, dialogs, popovers |
| 4px / 5px field and button radius | `rounded-md` (8px): the shadcn control default; old 4px is not kept | inputs, buttons |
| 6px header top corners | the dialog's `rounded-lg`, clipped by `overflow-hidden` | dialog header |
| `50%` / `999px` | `rounded-full` | avatars, pills, badges |
| (none) | `rounded-pane` (12px) | the shell panes (§12) |
| 62 distinct box-shadows | `shadow-pane` (shell panes), `shadow-sm` (menus), `shadow-lg` (popovers, toasts), `shadow-xl` (dialogs). **No other shadows.** | |

## 9. Dialog sizes (D-16)

| Old value | New token | Old use |
|---|---|---|
| 400–500 × 175 | `max-w-dialog-confirm` (420px) | confirm dialogs |
| 500 / 550px | `max-w-dialog-sm` (560px) | small master data, action dialogs |
| 700–900px | `max-w-dialog-md` (880px) | medium master data |
| 1200–1400px | `max-w-dialog-lg` (1360px) | invoice, purchase order, vehicle |
| 95–98vw × 95–98vh | `full`: `w-[98vw] h-[96vh]`, inside the `EntityDialog` `size="full"` variant only | transport order / file, relation, price list, wizards |

Viewport units appear in exactly one place, the `full` variant inside `EntityDialog`. Feature code passes `size`, never a width.

## 10. Breakpoints

| Old value | New token | Old use |
|---|---|---|
| Bootstrap sm 576 / md 768 / lg 992 / xl 1200 | Tailwind `sm` 640 / `md` 768 / `lg` 1024 / `xl` 1280 | the back office is desktop-first. Only portals and the nav-pane collapse respond to width. |

## 11. AG Grid theme

The grid must use the AG Theming API (not the legacy `ag-theme-*.css`), fed from these tokens. Proposed `src/components/ui/grid-theme.ts`:

```ts
import { themeQuartz } from "ag-grid-enterprise";

// Read once per render of the grid; tokens may change at runtime (tenant brand).
const css = (name: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();

export function opentmsGridTheme() {
  return themeQuartz.withParams({
    fontFamily: "inherit",
    fontSize: parseInt(css("--grid-font-size"), 10),
    rowHeight: parseInt(css("--grid-row-height"), 10),
    headerHeight: parseInt(css("--grid-header-height"), 10),
    accentColor: "var(--brand)",
    selectedRowBackgroundColor: "var(--grid-selected-row-bg)",   // brand-subtle tint (A21)
    rowHoverColor: "var(--brand-subtle)",
    borderColor: "var(--border)",
    headerBackgroundColor: "var(--surface-page)",
    foregroundColor: "var(--foreground)",
    backgroundColor: "var(--background)",
    wrapperBorderRadius: 0,
    cellHorizontalPadding: 12,
  });
}
```

Selected-row text colour (`--grid-selected-row-fg`) is applied with a `rowClassRules` / CSS rule on `.ag-row-selected`, because the Theming API has no selected-row foreground parameter.

## 12. Shell: app bar, canvas and panes (D-37)

The visual direction is an **office suite, fresh** (PO decision 2026-12-11): an app bar in the house colour with the app launcher (a flyout with **Find apps** and colourful app tiles), a nav pane, a command bar, and content in white panes that float on a light grey canvas. Reference sketches: the "Office suite, fresh" artboards in the design canvas *OpenTMS style options* (https://claude.ai/artifact/86tYHZLz73Qn2vCWf8V3Yh).

| Token | Utility | Value | Used for |
|---|---|---|---|
| `--app-bar-bg` / `--app-bar-fg` / `--app-bar-muted` | `bg-app-bar`, `text-app-bar-foreground`, `text-app-bar-muted` | solid (default): `--brand-accent` + its computed foreground; light: canvas + foreground | the app bar |
| `--app-bar-search-bg` | `bg-app-bar-search` | `--background` | the search box in the app bar |
| `--spacing-app-bar` | `h-app-bar` | 48px | app bar height |
| `--surface-canvas` | `bg-surface-canvas` | light grey + 3% brand | everything behind the panes, the nav pane included |
| `--surface-pane` | `bg-surface-pane` | `--background` | command bar pane, list pane, reading pane, side panes |
| `--pane-gap` | `gap-pane`, `p-pane` | 8px | space between panes and around them |
| `--pane-radius` | `rounded-pane` | 12px | pane corners |
| `--pane-shadow` | `shadow-pane` | two soft layers | pane elevation |
| `--container-nav-pane` | `w-nav-pane` | 228px | nav pane width (collapses to icons below `lg`) |
| `--container-reading-pane` | `w-reading-pane` | 420px | reading pane width (UI-PAGE-007) |
| `--text-pane-title` | `text-pane-title` | 20px / 28px | the list or reading pane title (UI-PAGE-002) |

## 13. Agents (D-38)

Agent work has one colour in every company, so people learn to recognise it. It is never the house colour and never a status colour.

| Token | Utility | Value | Used for |
|---|---|---|---|
| `--agent` / `--agent-foreground` | `text-agent`, `bg-agent`, `text-agent-foreground` | `#C4501B` / white | the spark icon (`AgentMark`), agent avatars |
| `--agent-subtle` | `bg-agent-subtle` | `#FFF6F1` | the background of an `AgentNote` |
| `--agent-border` | `border-agent-border` | `#F4D3C2` | the border of an `AgentNote` |
