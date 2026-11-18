# Chart components: box-plot, histogram, treemap, pie-chart, line-chart, signal-link-explorer

Source: a research handoff based on the legacy Analysis docs (help.celonis.com `charts-and-tables`) and Community posts. The Studio View YAML schema for these is **not publicly documented**. Confirmed from a Studio export (`chart.yaml`): only the `type` keys below and the component shape `{id: <type>-<uuid>, type, settings}`. Everything under "Settings" is **unverified**: do not write YAML from it. Export a configured component from Studio and add the skeleton to `widgets.md`, then change "type only" to "verified" in `components.md`.

Legacy Analysis input rules (dimension + KPI) probably carry over to View components, but that is not confirmed.

## Overview

| `type` | Shows | Inputs (conceptual) |
|---|---|---|
| `box-plot` | Distribution of a number: median, quartiles, whiskers, outliers | 1 numeric value (one observation per case), 0-1 grouping dimension |
| `histogram` | Count of observations per numeric bucket | 1 numeric KPI, bucket config |
| `treemap` | Nested rectangles, area = measure | 1+ hierarchical dimensions, 1 size measure, optional colour measure |
| `pie-chart` | Share of total per category | 1 dimension, 1 KPI (sets slice size) |
| `line-chart` | Trend over an ordered dimension | 1 ordered dimension (date), 1+ KPIs, optional secondary axis |
| `signal-link-explorer` | Graph of connected objects and their attributes | Object relationships in the OCPM model |

## box-plot

- **Use for:** compare spread, not just the average: days between milestones per country, task type or study. Shows whether a median hides a long tail.
- **Configure:** the value must stay at the grain of one row per observation (per site, per site task). Do not pre-aggregate to a median first, or the distribution is gone. Add a dimension to get one box per category.
- **Check in your version:** how whiskers and outliers are calculated.
- **Milestone ideas:** `DAYS_BETWEEN(Green Light, SIV)` by country; guard `>= 0` and non-NULL as in `pql-patterns.md`.

## histogram

- **Use for:** raw distribution of a numeric KPI, long-tail detection. Buckets on x, count on y (vertical, as the skill rules require).
- **Configure:** KPI, bucket count or width, population. Too few buckets hide patterns, too many add noise. Use fixed widths when comparing periods. Extreme values stretch the range: filter or cap them.
- **Interaction:** selecting a bucket (or dragging across several) filters the view.
- **Versus bar chart:** bar chart over a hand-written `CASE` bucket gives labelled, ordered buckets with edge cases (missing, out of order); histogram buckets a numeric automatically.

## treemap

- **Use for:** composition across a hierarchy where size is count or value (sites by country, then study). Needs non-negative measures.
- **Configure:** the dimension order sets the nesting; size = count or sum; optional colour = a second measure (e.g. median days).
- **Watch:** small rectangles lose labels. Not for durations as the size measure.

## pie-chart

- **Use for:** few categories (about 5 or fewer) that add to a meaningful whole, e.g. task status share.
- **Configure:** one dimension, one KPI; the first KPI sets slice size; legend shows the dimension values. Group small categories into "Other". Keep the denominator consistent when showing percentages.
- **Avoid:** many or similar-sized categories, and durations.

## line-chart

- **Use for:** is it getting better: median or share by month (`ROUND_MONTH(<milestone date>)`), volume next to median.
- **Configure:** ordered dimension sorted chronologically (not alphabetically), 1+ KPIs. Different units or scales need a secondary axis, otherwise the comparison misleads. Decide how missing periods show (gap, zero, interpolation).
- **Medians and P90:** put both on the same chart as two KPIs.

## signal-link-explorer

- **Not a chart:** a graph explorer for connected objects (site, site task, contract) with attributes, KPIs and drill-down per node.
- **Naming (unverified):** the handoff says it is the older name for Network Explorer (redesigned 2023). `components.md` lists Network Explorer separately; the export here uses the `signal-link-explorer` type, so treat it as what Studio gives you today.
- **Data model:** `OBJECT_LINK` = relationship between objects; `SIGNAL_LINK` = link between activities across activity tables. An activity-to-activity link is not an object-to-object relationship. Check the links in `data-model.md` / `perspective.yaml` first.
- **Use for:** exploring site to site-task to contract connections, then drilling into one site. Needs the object relationships from the OCPM model; add it as its own piece of work.

## Rollout order (simplest first)

pie-chart, line-chart, histogram, box-plot, treemap, signal-link-explorer. Export each from Studio once configured, in this order, to turn them into verified skeletons.
