# Studio component catalogue

Every component available in the Studio View editor, and when to use it for milestone analysis.

**YAML** column: `verified` = skeleton in `widgets.md`, taken from a production view. `type only` = the `type:` key is confirmed from a Studio export (`chart-types.yaml`) but `settings` was exported empty (`{}`), so encodings and options are unknown. `-` = no example yet. Don't guess the `type:` key or settings for these. Add the component once in the Studio editor, export the view YAML, copy the skeleton from there, then add it to `widgets.md`.

## KPIs

| Component | `type` | YAML | Use for |
|---|---|---|---|
| KPI list | `kpi-list` | verified | Headline tiles (`layout: tile`), one KPI per component: n, median, P90, share |
| KPI card | - | - | Single KPI with more room: trend, target, comparison |
| KPI meter | `kpi-meter` | type only | Share against a target (e.g. % Training done before SIV vs 90% goal) |

## Process visualizations

| Component | `type` | YAML | Use for |
|---|---|---|---|
| Process Explorer | `process-explorer` | verified | Milestone flow for one event log; restrict with a component `FILTER ... MilestoneType IN (...)` |
| Variant Explorer | - | - | Most common milestone orders, e.g. does Training finish before or after Green Light |
| Network Explorer | - | - | Several objects/event logs together (site + site task + contract) |
| Signal Link Explorer | `signal-link-explorer` | type only | Explorer component; exact purpose and settings not verified |
| Case Explorer | - | - | Drill into single cases |
| Instance Explorer | - | - | Drill into single object instances (OCPM) |
| Event Explorer | `event-explorer` | partial: `settings.eventLogs: [{eventLog: <EL__..._ACTIVITY>, id, order}]` (`chart.yaml`) | Browse raw events |
| Throughput Time Explorer | - | - | Distribution of time between two chosen activities. Quick check before writing a duration KPI |
| Performance Spectrum | - | - | Time between milestone pairs over calendar time: shows batching and drift |
| Adherence Explorer | - | - | Conformance to a reference process |

## Tables

| Component | `type` | YAML | Use for |
|---|---|---|---|
| Table | `table` | verified | Breakdowns (one row per dimension value), the impact matrix, row-level exports |
| Condition list | - | - | Rule list, e.g. "sites with SIV but Training still open" |
| Pivot table | - | - | Two dimensions crossed, e.g. country x task type |

## Category charts

| Component | `type` | YAML | Use for |
|---|---|---|---|
| Bar | `bar-chart` | verified | Bucket distributions (sortable labels), counts per category |
| Stacked bar | - | - | Share of before / same day / after per task type or country |
| Grouped bar | - | - | Median to Green Light vs to SIV, side by side per task type |
| Bar and point | - | - | Median bar with P90 point |
| Pie | `pie-chart` | type only | Composition with few parts; avoid for durations |
| Treemap | `treemap` | type only | Composition with many parts (countries, task types) where size = count |
| Scatterplot | `scatterplot` | shape verified, per-object grain not yet (`widgets.md`) | Per-site comparison of two durations (e.g. days to Green Light vs days to SIV) |

## Time series charts

| Component | `type` | YAML | Use for |
|---|---|---|---|
| Line | `line-chart` | type only | Median / share by month of SIV: is it getting better |
| Column | - | - | Same as line, for volumes |
| Grouped column, Stacked column | - | - | Same, split by task type or bucket |
| Column and line | - | - | Volume (column) plus median (line) on one chart |
| Area, Stacked Area | - | - | Cumulative completion over time |

Time axis: `ROUND_MONTH(<milestone date>)` as dimension.

## Distribution charts

| Component | `type` | YAML | Use for |
|---|---|---|---|
| Histogram | `histogram` | type only | Raw duration distribution. Alternative to the bar chart over a numeric attribute |
| Boxplot | `box-plot` | type only | Median / quartiles / outliers per category in one view. Good for country or task type comparison |

## Advanced charts

| Component | `type` | YAML | Use for |
|---|---|---|---|
| World map | - | - | Country-level medians or shares |
| Sankey | - | - | Flow between buckets or milestone orders |
| Waterfall | - | - | E2E time split into consecutive phases (negotiation start → agreed → signed) |
| Vega Widget | - | - | Custom Vega-Lite spec when nothing else fits |

## Filter components

| Component | `type` | YAML | Use for |
|---|---|---|---|
| Filter dropdown | `filter-dropdown` | verified | Country, study, task type |
| Quick filters | `quick-filters` | verified | Population toggles (measurable only, has SIV, has master CTA) |
| Date range | - | - | Restrict by a milestone date (e.g. SIV in the last 12 months) |
| Search | - | - | Find a site / study by ID |

## User inputs and buttons

Input box, Input dropdown, Button, Date picker: no YAML yet. They set view variables, e.g. a target threshold in days or which site milestone to compare against. Useful together with a parameterised KPI (`knowledge-model.md`).

## Object-specific details

Attribute list, Activity history, Task list, Comments: no YAML yet. For single-object drill-down pages (one site: its attributes and milestone history).

## Design elements

| Component | `type` | YAML | Use for |
|---|---|---|---|
| Text box | `text-box` | verified | **Only** the one plain-English intro at the top of a theory tab (what we look for, readable by a 12-year-old). Otherwise widgets explain themselves through their names; definitions go in attribute descriptions |
| Container, Tab Container | grid element `container:` (not a component) | verified (`chart.yaml`, skeleton in `widgets.md`) | Group widgets. Tab Container = **nested tabs**: sub-questions of one theme inside a top-level tab (see `insight-design.md` §5). Also supports KPI-list navigation and tab-level predefined filters: see `container-components.md` |
| Divider | - | - | Separate sections |
| Image, Iframe | - | - | Rarely needed |

## Picking a component for a milestone question

| Question | Component |
|---|---|
| How many / how long / what share (one number) | KPI list tile (n + median + P90) |
| How is it spread | Bar over a bucket dimension, or Histogram / Boxplot |
| Which category is worst | Table sorted by the KPI, or Boxplot |
| Is it improving | Line / Column by `ROUND_MONTH` |
| Which task type gates which site milestone | Table (impact matrix, `pql-patterns.md` section 7) |
| In what order do milestones happen | Variant Explorer or Process Explorer filtered to the milestones |
| Where does time go across phases | Waterfall, or KPI tiles per phase |

## Adding the `type only` components

Exported with `settings: {}`; grid positions in `chart-types.yaml` are only Studio defaults. Conceptual guidance (inputs, use, pitfalls) is in `chart-components.md`; the docs.celonis.com pages need a login. To complete one: configure it in Studio (dimension, measure, one option per variant), export the view YAML, and add the skeleton to `widgets.md`. Start from the `bar-chart` skeleton there; `visuals` / `encodings` / `dataSources` likely carry over, but this is unconfirmed.
