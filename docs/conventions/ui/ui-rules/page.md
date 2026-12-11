# Page anatomy (UI-PAGE)

**Load for:** new list / overview screens, settings pages.

The application shell is an office suite (D-37): the app bar (app launcher, app name, search, Agents button, notifications, account), the nav pane on the canvas, and the content area as panes on the canvas ([tokens.md](tokens.md), UI-TOK-010). These rules cover the content area.

---

### UI-PAGE-001 · MUST · A list page is a command bar pane over a list pane, with an optional reading pane
A list page renders, in order:
1. a `Pane` holding `AppCommandBar`
2. a row of panes that fills the remaining height (`min-h-0 flex-1`): the list `Pane` (pane header, then one grid that fills it) and, where UI-PAGE-007 allows it, the reading pane
3. the page's dialogs

The page itself never scrolls; the grid scrolls.
- **Check:** the root element is `flex h-full flex-col gap-pane`; the pane row and the grid container have `min-h-0 flex-1`; no `overflow-auto` on the page root.
- **Evidence:** inventory §2.2–2.3 (5 module shells, about 46 lists: toolbar + full-bleed grid), §13 (`UsersView`); D-37.

```tsx
// ✅
export function OrdersView() {
  return (
    <div className="flex h-full flex-col gap-pane">
      <Pane><AppCommandBar commands={commands} selectionCount={selectionCount} /></Pane>
      <div className="flex min-h-0 flex-1 gap-pane">
        <Pane className="min-w-0 flex-1">
          <PaneHeader title={t("Orders")} count={total} presets={presets} filters={filters} />
          <Suspense fallback={<Skeleton className="h-full w-full" />}>
            <OrdersGrid onSelectionChange={setSelection} />
          </Suspense>
        </Pane>
        {selected && <ReadingPane><OrderSummary id={selected.id} /></ReadingPane>}
      </div>
      <OrderDialog … />
    </div>
  );
}
```

### UI-PAGE-002 · MUST · The list pane opens with a pane header; no breadcrumb
The list pane starts with `PaneHeader`:
- the list's name as `text-pane-title font-semibold` (the same text as the active nav item) and the row count in `text-muted-foreground`
- the quick filters (at most three dropdown chips) on the right
- the saved presets as pivots underneath (UI-PAGE-004)

There is no heading above the command bar and no breadcrumb anywhere.
- **Check:** each list page has exactly one `PaneHeader`, inside the list pane; no `<h1>` or `Breadcrumb` outside it.
- **Evidence:** inventory §2.1 (0 breadcrumbs); D-07 (revised 2026-12-11).

```tsx
// ❌
<div className="flex h-full flex-col">
  <h1 className="text-xl font-semibold">{t("Vehicles")}</h1>
  <AppCommandBar … />
```

### UI-PAGE-003 · MUST · Opening a record never navigates away from the list
Create, edit and view open as a dialog over the current page ([dialog.md](dialog.md), UI-DLG-001). The list keeps its scroll position, selection and filters. There are no `/entity/:id` page routes for records.
- **Check:** no route with an `$id` / `:id` param that renders an edit form; row open calls `useOpenRecord()` or sets dialog state.
- **Evidence:** inventory §5.1–5.2 (edit is never a route in 66 editors; TO / TF open from anywhere); D-15.

### UI-PAGE-004 · SHOULD · Saved list presets are pivots with a query parameter
Predefined subsets of the same list ("All", "To plan", "Needs you", "Ready for invoicing") render as pivots in the `PaneHeader`, each with its count where the API gives one. A pivot routes to the same view with a `?filter=` search param. They are not separate pages and not separate grids. New presets are pivots, not nav entries; preset nav entries that exist today (each one is an app feature in `apps.config.ts`) move to pivots only with a design that also retires their features.
- **Check:** one view component per entity list; presets differ only in the `filter` search param passed to `fetchRows`; a diff adds no nav entry that only adds a filter.
- **Evidence:** inventory §2.2 (transport sidenav presets `transportorder?filter=today|readyfor|…`); D-07 (revised 2026-12-11).

### UI-PAGE-005 · MUST · Every page has all four states, rendered the standard way

| State | How it renders |
|---|---|
| loading | `Skeleton` in the grid slot (the Suspense fallback); the grid's own block loading |
| empty | the grid's localized no-rows overlay |
| error | the grid block error + retry; see [feedback.md](feedback.md) for errors outside the grid |
| permission denied | the shared `PermissionDenied` panel |

The permission-denied panel replaces the whole content area: `flex h-64 items-center justify-center rounded-lg border bg-background p-8 text-sm text-muted-foreground`, with the text `t("PermissionDenied")`.
- **Check:** the view returns `<PermissionDenied />` when the view permission is missing; no custom empty or error markup next to a grid.
- **Evidence:** coding-conventions (four states); inventory §13 (admin views); §3.7.

### UI-PAGE-006 · MUST · Settings (singleton) screens are full pages with one Save
Tenant, host or user settings that are one record are full pages: `AppCommandBar` with a single primary **Save** command, then a scrollable body of `FormSection`s (optionally grouped in `Tabs`). There is no per-section save button.
- **Check:** settings views have exactly one save command; the body is `min-h-0 flex-1 overflow-auto`.
- **Evidence:** inventory §5.1 (about 6 settings pages are the only full-page editors; `tms-settings` "SaveAll" at the top), §4.7.

### UI-PAGE-007 · SHOULD · Operational lists show a reading pane for the selected record
On a list of operational records (orders, trips, invoices, LOS exceptions) selecting exactly one row shows a `ReadingPane` (`w-reading-pane`) to the right of the list: the record's number and status, its name as `text-pane-title`, pivots for its main parts, a short read-only summary, and its latest `AgentNote` ([agents.md](agents.md)). It is a summary, not an editor: editing still opens the dialog (UI-PAGE-003), from the command bar or by double-clicking the row. With no row or several rows selected, the reading pane is not shown and the list takes the width. Master-data lists have no reading pane.
- **Check:** the reading pane contains no inputs; it renders only when `selectionCount === 1`; master-data views do not use it.
- **Evidence:** D-37; the "Office suite, fresh" sketches; proposals A24.
