---
name: celonis-studio-views
description: Build or change Celonis Studio View YAML (dashboards) and Knowledge Model YAML (KPIs, calculated record attributes, filters) on the Novo OCPM model - KPI tiles, breakdown tables, bucket bar charts, process explorers - and write the PQL behind them. Use when asked for a Celonis dashboard, view, tab, widget, KPI, KM attribute, KM filter, PQL measure, or "how does milestone X impact milestone Y", including dashboards on site_task_milestone. Not for the SQL that builds objects/events (that lives in queries/).
---

# Celonis Studio Views

**Read first, every time:** `references/insight-design.md`, the thinking layer. Decide the questions, measures and visuals from first principles, and write an insight brief before any YAML.

Syntax references (how to write YAML, **not** what to build; never copy their layout or KPI set):
- `references/golden-site-task-milestone.yaml` - a valid tab: shows the shape of tiles, a bucket chart and a table.
- `references/golden-km-site-task-milestone.yaml` - shows the shape of KM attributes, KPIs and filters (export format; see `knowledge-model.md` before pasting).
- The StudyHub Site Contracting view (production) - its widgets are distilled into `references/widgets.md`.

Read on demand:
- `references/components.md` - full catalogue of Studio components (KPI, process, tables, charts, filters, inputs, design), when to use each, and which have verified YAML (scatterplot now included) (box-plot, histogram, treemap, pie-chart, line-chart, signal-link-explorer: type keys only, settings unverified)
- `references/chart-components.md` - how and when to use box-plot, histogram, treemap, pie-chart, line-chart, signal-link-explorer (inputs and pitfalls; YAML settings not yet verified)
- `references/container-components.md` - Tab Container: nested tabs, KPI-list / button navigation, tab-level predefined filters (behaviour documented; YAML not yet verified)
- `references/widgets.md` - verified YAML skeletons (kpi-list, table, bar-chart, filter-dropdown, quick-filters, process-explorer, tab container), grid rules and grid modes (scale to fit vs scrollable), ID rules
- `references/height-container.yaml` - Studio export of one scatterplot (two non-aggregated KM attributes; gave only 7 dots, per-site grain still unverified). Source for the scatterplot skeleton in `widgets.md`. The earlier full-view export with the scrollable tab container is in git history
- `references/pql-patterns.md` - milestone extraction, durations, medians/P90, shares, buckets, filters, impact matrix
- `references/knowledge-model.md` - how to create KM attributes, KPIs (incl. parameterised) and filters, rules, and what is wrong in the current KM
- `references/data-model.md` - objects, event logs (`el__*`), milestone names, task types, what still needs verifying
- `references/perspective.yaml` - **full export of the live KM** (source of truth). Look up here before writing any table, column, attribute, KPI or filter name. Search, don't read it whole (~1,300 lines):
  - event logs and their lead object / event types: `grep -n -A3 "registeredEventLogTableName\|leadObjectId" references/perspective.yaml`
  - existing KPI / filter IDs: `grep -n "^  - id:" references/perspective.yaml` (KPIs follow `kpis:`, filters follow `filters:`)
  - calculated attributes on an object: `grep -n -A2 "id: O_CUSTOM_SITECONTRACT" references/perspective.yaml`
  - how an existing name is used in PQL: `grep -n '"o_custom_Site"' references/perspective.yaml`

  If the KM changes in Celonis, re-export and overwrite this file; if it disagrees with `data-model.md`, the YAML wins.
  It is in **export** format: never paste it (or YAML copied from it) into the KM editor unchanged. Strip the fields listed in `knowledge-model.md` → "Export format vs editor format".

## Workflow

1. **Think (`insight-design.md`).** Name the user and the decision, generate questions through the lenses, keep the 5–8 that matter, give each a hypothesis.
2. **Insight brief.** One table: question, hypothesis, measure and grain, visual, the decision it informs. Show it to the user and align **before** building.
3. **Define measures once.** Per-case values become KM attributes (`knowledge-model.md`); widgets reference them. Inline PQL only for one-off exploration.
4. **Pick visuals by the comparison the reader has to make** (`insight-design.md` §4), not by what has a skeleton. If the right component has no verified YAML, propose it and ask the user to build it once in Studio and paste it back.
5. **Shape each tab as answer → why → where → who.** Different questions give different tabs; one parameter gives a selector, not cloned tabs.
6. **Write the YAML** with the skeletons from `widgets.md`, fresh UUIDs (`uuidgen | tr A-Z a-z`) for every `id`, and a new versioned output folder (`celonis_output/<timestamp>/` + `CHANGELOG.md`).

## KPI in the Knowledge Model vs inline PQL

| | KM KPI `KPI("id")` | Inline PQL |
|---|---|---|
| Use for | Headline numbers, anything reused in tiles + tables, anything with a definition people argue about | Exploration, one-off breakdowns, bucket dimensions, shares that only live on one tab |
| Gains | One definition, `description` shown in UI, renaming via KM, reusable in tables per row | Fast to iterate, visible in the view YAML |
| Costs | Needs KM edit rights and a publish | Copies drift (the golden view has the same median written 3 times) |

Rules:
- A KPI used in a tile **and** a breakdown table must be a KM KPI. The same `KPI("id")` then recalculates per table row (per country, per task type) - that is "calculating in line".
- Medians and P90 come in pairs: `<name>` and `<name>_p90`.
- Shared population filters (e.g. "measurable") belong in the KM as a filter, referenced with `pql: <filter_id>` + `isReferenced: true`.
- Keep existing KM IDs as they are, typos included (`sitecontract_agrred_to`). Renaming an ID breaks every view that uses it; change `displayName` instead.
- Many milestone pairs with the same shape: use one parameterised KPI (`pql-patterns.md`, section 8) rather than 20 copies.

## Readable PQL (non-negotiable)

Every PQL expression must be readable by a colleague in one go. If it isn't, the design is wrong, not the formatting.

- **Name it once, reference it everywhere.** A milestone date, duration or flag that is used more than once becomes a
  KM attribute (`date_selection`, `days_ec_to_activation`, `training_is_last`). Widgets reference the attribute.
  Never paste the same `PU_MIN(...)` into an expression twice.
- **Build in layers:** dates → durations → flags/buckets → KPIs. Each layer reads only the layer below by name.
- **One idea per expression.** At most one `CASE`, at most one level of nesting. An argmax over several columns, a
  rank, or anything that compares many milestones per object belongs in a KM attribute built from named parts, or
  upstream in SQL (`queries/`, Databricks), not in a widget.
- **Compare dates, not derived days.** `date_training_done > date_ec` beats re-deriving "days after selection" for both.
- **Hard limit: 300 characters per widget `pql`, 600 per KM attribute.** Longer means a missing attribute. Python
  generators that build PQL from constants paste every constant in full; watch the expanded length, not the source.
- **Explain in words next to the code.** PQL itself takes no comments, so: a one-line `description` on every non-obvious
  attribute, and a short comment above each definition in the generator.
- **Prefer the simpler KPI.** If "which of 5 gates was last" needs a monster, ask whether "share of sites where training
  finished after every other gate" answers the same question with one comparison.

## Rules that bite

- **No explanatory text boxes, with one exception.** A theory or hypothesis tab starts with **one** small `text-box` (36 wide, about 4 rows) that says in plain English, so a 12-year-old understands it, what we are looking for and why: two or three short sentences, no jargon, no metric definitions. Nothing else gets a text box: no tab titles, section headers or reading guides. Every widget explains itself through its names: tile names say measure + unit + population ("Median days EC approval to Activation"), chart dimension and measure `displayName`s are the axis titles, table `displayName`s say what the rows are. Definitions go in the attribute `description`.
- **Histograms are vertical.** Ordered buckets go on the x axis (`x: {type: ordinal}`, `y: {stack: ...}`); horizontal bars only for named categories (milestones, countries) with long labels.
- **Charts over tables.** A table only when it breaks down a headline KPI that no chart can show. Breakdowns by country, study or group become bars (ranked, or 100% stacked for composition). Vary the visuals: tiles, columns, ranked bars, stacked bars, process explorer.
- **Table sort field is a column.** `sortBy.field` must be the id of one of the table's own attributes. Never build a fresh attribute for the sort (e.g. calling a label factory twice): the table breaks.
- **Tall tabs scroll.** Any tab taller than one screen (theory tabs, tab containers) uses `grid: {mode: scrollable, height: <px>}`, not `full-height`, which shrinks everything to fit. Keep every row gapless and non-overlapping so Studio does not shift elements (`widgets.md`, Grid modes).
- **Studio limits.** At most 20 tabs per view; a scrollable grid needs `height` of at least 600.
- **Data exports for analysis** (e.g. for the milestone-lab skill): one wide table per object, with raw attributes and one column per milestone date. Don't make one table per event log or milestone. Exports are capped at 1M rows: never export at task grain (10M+). Sum tasks per site, or take an existing per-site KM attribute (e.g. `training_rounds`).
- **Keep the view key.** `metadata.key` stays what the view was created with (`connect-site-tasks`); change `name` instead, or Studio treats it as a different view.

- **Guard durations.** `DAYS_BETWEEN` returns negative values when data is entered out of order, and NULL when a milestone is missing. Medians always filter `>= 0`; shares use `1.0 / 0.0 / NULL` so missing data drops out of the denominator.
- **Always show n.** Every median tile or table row gets a count of the population behind it.
- **Sortable bucket labels.** Prefix bucket labels with a digit (`'1 Before SIV'`, `'2 0-14 days after'`) so charts sort correctly.
- **No CRLF, no comments in `pql`.** Use YAML block scalars (`pql: |`) and put explanations in `description`. Strings pasted from the Celonis editor often carry `\r`; strip them.
- **Durations at the right object.** `PU_MIN("o_custom_Site", ...)` gives one value per site. Pulling a `o_custom_Study` milestone onto a site table is fine (parent → child); the other way needs an aggregation.
- **Filter syntax.** Component and data source filters start with `FILTER`; referenced KM filters are the bare ID.

## Check pass (always, before handing over)

After building, print every widget per tab with its type, orientation and all `displayName`s (dataSource and attributes), and read it as a stranger would:
- Does each name say what is measured, in which unit, for which population? Is "median" / "P90" / "share" in the name?
- Do bucket labels sort in their real order (digit prefix), including edge buckets (missing dates, out of order)?
- Is any `text-box` left other than the one plain-English intro on a theory tab? Would a 12-year-old understand that intro? Is any histogram horizontal?
- Are the same concepts named the same way across tabs?
- Print the length of every `pql` (widget and KM). Anything over 300 (widget) / 600 (KM) **fails the check**: split it into named KM attributes or move it to SQL, then rebuild. Read the three longest expressions aloud: can you say what they do in one sentence?
- Does every table's `sortBy.field` point to one of its columns? Is any table left that isn't a KPI breakdown?
- Is `metadata.key` still `connect-site-tasks`?

Fix what fails, rebuild, and print again until nothing fails. Mention the fixes in the reply.

## Done when

- The check pass ran and found nothing left to fix; no `text-box` in the YAML.
- Every widget traces back to a question in the insight brief, and every tab answers a different question.
- No layout or KPI set was copied from the golden files.
- Every number has a unit, a format (`",.0f"` days, `".0%"` shares) and a `description` if it is not obvious.
- Every median tile has its P90 and n next to it.
- No `pql` longer than 300 characters in the view or 600 in the KM; no expression repeats a sub-expression.
- The YAML parses (`python3 -c "import yaml,sys; yaml.safe_load(open(sys.argv[1]))" file.yaml`) and all `id` values are unique.
- Placeholders from `data-model.md` that were not verified are listed in the reply.
