# PQL patterns

All examples use the Connect task milestones on `o_custom_Site`. Swap table/milestone names for other domains. Task milestones are read from the `el__Site_Onboarding` event log (see `data-model.md`).

## 0. Readable first (see SKILL.md, Readable PQL)

Bad (what an inline generator produced for "last gate before activation", 22k characters, `Site Selected` 70 times):

```
CASE WHEN CASE WHEN DAYS_BETWEEN(ROUND_DAY(PU_MIN(... 'Site Selected')), ROUND_DAY(PU_MIN(... 'IRB/IEC Approval')))
  <= DAYS_BETWEEN(ROUND_DAY(PU_MIN(... 'Site Selected')), ROUND_DAY(PU_MIN(... 'Site Activation'))) THEN ... END
  = GREATEST(CASE WHEN ... END, CASE WHEN ... END, ...) THEN '1 IRB/IEC approval' WHEN ... (x5)
```

Good: named KM attributes on `O_CUSTOM_SITE`, one line each, each with a description:

```
date_selection      PU_MIN("o_custom_Site", "el__Site"."TIMESTAMP", "el__Site"."MilestoneType" = 'Site Selected')
date_activation     PU_MIN("o_custom_Site", "el__Site"."TIMESTAMP", "el__Site"."MilestoneType" = 'Site Activation')
date_ec             PU_MIN("o_custom_Site", "el__Site"."TIMESTAMP", "el__Site"."MilestoneType" = 'IRB/IEC Approval')
date_training_done  PU_MIN("o_custom_Site", "el__Site_Onboarding"."TIMESTAMP", "el__Site_Onboarding"."MilestoneType" = '95% Training tasks completed')
last_gate_date      GREATEST("o_custom_Site"."date_ec", "o_custom_Site"."date_essential_docs", ..., "o_custom_Site"."date_training_done")
training_is_last    CASE WHEN "o_custom_Site"."date_training_done" > GREATEST(<the other four dates>) THEN 1 ELSE 0 END
```

Widget: `AVG("o_custom_Site"."training_is_last")`. If a per-object rule still needs many comparisons, compute it in
SQL upstream and load it as a column.

## 1. Milestone date per object

```
PU_MIN("o_custom_Site", "el__Site_Onboarding"."TIMESTAMP",
  "el__Site_Onboarding"."MilestoneType" = 'Task: Last Training completed')
```

- `PU_MIN` = first occurrence, `PU_MAX` = latest. A "start" made of several event types: `IN ('a', 'b', ...)`.
- Wrap in `ROUND_DAY(...)` for a date column in an export table (`columnType: date`, `format: "%c"`).

## 2. Duration between two milestones

```
DAYS_BETWEEN(
  PU_MIN("o_custom_Site", "el__Site_Onboarding"."TIMESTAMP",
    "el__Site_Onboarding"."MilestoneType" = 'Task: Last Training completed'),
  PU_MIN("o_custom_Site", "el__Site"."TIMESTAMP",
    "el__Site"."MilestoneType" = 'Initiation Visit'))
```

Positive = A before B. Negative = B came first (out of order or genuinely late). NULL = one is missing.

## 3. Median / P90, guarded

```
MEDIAN(CASE WHEN <duration> >= 0 THEN <duration> ELSE NULL END)
QUANTILE(CASE WHEN <duration> >= 0 THEN <duration> ELSE NULL END, 0.9)
```

If the duration is a calculated attribute on the object (`"o_custom_Site"."days_x_to_y"`), reference it instead of repeating the PU expression.

## 4. Share (percentage) with a clean denominator

```
AVG(CASE
  WHEN <duration> > 0 THEN 1.0
  WHEN <duration> IS NOT NULL THEN 0.0
  ELSE NULL END)
```

`format: .0%`. NULL rows are left out, so the share is "of sites where both happened". Use `>= 0` for "on or before", `= 0` for "same day".

Count of sites with both: `SUM(CASE WHEN <duration> IS NOT NULL THEN 1 ELSE 0 END)`.

## 5. Gap size, one direction

```
MEDIAN(CASE WHEN <duration> < 0 THEN -<duration> END)   -- how late, when B came first
MEDIAN(CASE WHEN <duration> <> 0 THEN ABS(<duration>) ELSE NULL END)   -- either direction
```

(Comments shown here for reading only. Do not put them in view YAML.)

## 6. Bucket dimension (bar chart y-axis)

```
CASE
  WHEN <duration> IS NULL THEN NULL
  WHEN <duration> <= -60 THEN '1 SIV 60+ days before'
  WHEN <duration> <= -15 THEN '2 SIV 15-59 days before'
  WHEN <duration> < 0   THEN '3 SIV 1-14 days before'
  WHEN <duration> = 0   THEN '4 Same day'
  WHEN <duration> < 15  THEN '5 Done 1-14 days before SIV'
  WHEN <duration> < 60  THEN '6 Done 15-59 days before SIV'
  ELSE '7 Done 60+ days before SIV'
END
```

Pair with `COUNT_TABLE("o_custom_Site")` on x, and a data source filter `FILTER <duration> IS NOT NULL`.

## 7. Impact matrix: every task milestone vs one site milestone

The golden question: "which task types finish before / hold up SIV?". Grain = the event table, one row per `MilestoneType`. The site milestone is pulled down to each event (site → event is 1:N, so no extra aggregation needed):

Dimension:
```
"el__Site_Onboarding"."MilestoneType"
```

Measures:
```
COUNT("el__Site_Onboarding"."MilestoneType")

MEDIAN(CASE WHEN DAYS_BETWEEN("el__Site_Onboarding"."TIMESTAMP",
    PU_MIN("o_custom_Site", "el__Site"."TIMESTAMP", "el__Site"."MilestoneType" = 'Initiation Visit')) IS NOT NULL
  THEN DAYS_BETWEEN("el__Site_Onboarding"."TIMESTAMP",
    PU_MIN("o_custom_Site", "el__Site"."TIMESTAMP", "el__Site"."MilestoneType" = 'Initiation Visit'))
  END)

AVG(CASE
  WHEN DAYS_BETWEEN("el__Site_Onboarding"."TIMESTAMP",
    PU_MIN("o_custom_Site", "el__Site"."TIMESTAMP", "el__Site"."MilestoneType" = 'Initiation Visit')) >= 0 THEN 1.0
  WHEN PU_MIN("o_custom_Site", "el__Site"."TIMESTAMP", "el__Site"."MilestoneType" = 'Initiation Visit') IS NOT NULL THEN 0.0
  ELSE NULL END)
```

Read the median signed here (not `>= 0` guarded): negative median = that milestone typically lands after SIV, which is the finding. Duplicate the column set for `Green Light`, `IRB/IEC Approval` etc. to see which site milestone each task type gates.

Filter to `Last ... completed` rows (`FILTER "el__Site_Onboarding"."MilestoneType" LIKE 'Task: Last % completed'`) for "everything of this type done", or `First ... started` for "work began".

## 8. Parameterised KM KPI (one definition, many milestone pairs)

KM KPI with parameters `{p1}` (from) and `{p2}` (to), defined once:

```
MEDIAN(CASE WHEN DAYS_BETWEEN(
    PU_MIN("o_custom_Site", "el__Site_Onboarding"."TIMESTAMP", "el__Site_Onboarding"."MilestoneType" = '{p1}'),
    PU_MIN("o_custom_Site", "el__Site"."TIMESTAMP", "el__Site"."MilestoneType" = '{p2}')) >= 0
  THEN DAYS_BETWEEN(
    PU_MIN("o_custom_Site", "el__Site_Onboarding"."TIMESTAMP", "el__Site_Onboarding"."MilestoneType" = '{p1}'),
    PU_MIN("o_custom_Site", "el__Site"."TIMESTAMP", "el__Site"."MilestoneType" = '{p2}'))
  END)
```

Used in a view: `KPI("site_task_to_site_milestone_median", 'Task: Last Training completed', 'Initiation Visit')`. Confirm parameter syntax in the KM editor before rolling out.

## 9. Many-to-many: Site and SiteTask

Site and SiteTask are joined through the bridge `r_o_custom_SiteTask__Site`:
`o_custom_Site 1 → N r_o_custom_SiteTask__Site N ← 1 o_custom_SiteTask`.
A `PU_*("o_custom_Site", <SiteTask column>)` fails with "do not have a 1:N relationship ... make use of the BIND function".

To get across, pull the task value onto the bridge with `BIND`, then aggregate it up to Site:

```
PU_COUNT_DISTINCT("o_custom_Site", BIND("r_o_custom_SiteTask__Site", "o_custom_SiteTask"."ID"))

PU_MAX("o_custom_Site",
  BIND("r_o_custom_SiteTask__Site",
    PU_MIN("o_custom_SiteTask", "el__SiteTaskEvent"."TIMESTAMP", "el__SiteTaskEvent"."MilestoneType" = 'SiteTask: Completed')),
  BIND("r_o_custom_SiteTask__Site", "o_custom_SiteTask"."CreatedUtc") <= <site milestone PU_MIN>)
```

- Every SiteTask column in the value **and** in the condition gets its own `BIND`.
- **Fan-out.** A task linked to several sites counts once per site (common for Safety). Say so in the description.
- **Filters cross the bridge.** A filter on SiteTask (e.g. TaskType) removes bridge rows, and sites without any matching task drop out.
- Keep `BIND` out of views: put each cross-bridge value in a KM attribute on `O_CUSTOM_SITE` once, and reference that attribute in widgets. See `celonis_output/2026-11-10_1537/km-additions.yaml`.

## 10. Filters

| Where | Syntax |
|---|---|
| KM filter, referenced | `- pql: sitecontract_has_e2e` + `isReferenced: true` |
| Inline data source / component filter | `- pql: FILTER <condition>` + `isReferenced: false` |
| Quick filter button | data source with `pql: ""` and one inline filter, `displayName` = button label |
| Process explorer subset | component `filters:` with `FILTER "<eventlog>"."MilestoneType" IN (...)` |

Population filter for "has both milestones": `FILTER <duration> IS NOT NULL`. Population filter for "measurable only" should become a KM filter once it is reused.

## 11. Top and bottom categories (fastest / slowest countries), not yet verified

Bar charts have no verified sort or limit setting, so filter the categories in PQL. Country objects are per study, so
aggregate per country **name** with `DOMAIN_TABLE`, require a minimum n, then cut at a quantile of those medians:

```
COUNTRY_MEDIAN = CASE WHEN PU_COUNT(DOMAIN_TABLE("o_custom_Country"."Name"), "o_custom_Site"."ID", <days> >= 0) >= 20
                      THEN PU_MEDIAN(DOMAIN_TABLE("o_custom_Country"."Name"), <guarded days>) END
fastest: FILTER COUNTRY_MEDIAN <= PU_QUANTILE(CONSTANT(), COUNTRY_MEDIAN, 0.2)
slowest: FILTER COUNTRY_MEDIAN >= PU_QUANTILE(CONSTANT(), COUNTRY_MEDIAN, 0.8)
```

Name the category axis after the cut ("Fastest countries", "Slowest countries") so the two charts can't be confused.

**Sorting and n.** Bar charts sort categories alphabetically (seen in Studio), so build the label as
`CONCAT(<zero-padded median>, ' days | ', <country>, ' | ', TO_STRING(<n>), ' sites')` with
`<zero-padded median>` = `CASE WHEN m < 10 THEN '00' WHEN m < 100 THEN '0' ELSE '' END` + `TO_STRING(ROUND(m))`.
Fastest ends up on top, and every bar shows how many sites its median rests on. `ROUND` already returns INT: wrapping it in `TO_INT` fails ("TO_INT is not compatible with an input of type INT"). Not yet verified: `CONCAT`, `TO_STRING`.

## 12. Rework in Connect

Rework does **not** show as a loop inside one task: "Ready for New Upload" spawns a follow-up task
(`task_task_association`, SPAWNED_FROM). Counting Feedback / Ready for New Upload statuses per task gives ~100% first
time right. Measure rework as "task has a spawned follow-up" once that link is in the data model. Upload and Accept
tasks don't end in `SiteTask: Completed`; check their end status before filtering on it.

## 13. Previous value per object across the bridge (LAG), verified 2026-11-16

"Previous training assignment day of the same site" on the Site ↔ SiteTask bridge (one row per task and site).
`ORDER BY` and `PARTITION BY` are both required: without `PARTITION BY` LAG reads the previous row of the whole
table (other sites), which looked like a one-day gap everywhere.

```
LAG(BIND("r_o_custom_SiteTask__Site", "o_custom_SiteTask"."training_day"),
    ORDER BY (BIND("r_o_custom_SiteTask__Site", "o_custom_SiteTask"."training_day") ASC),
    PARTITION BY ("r_o_custom_SiteTask__Site"."SITE_ID"))
```

- The bridge's site column is `"r_o_custom_SiteTask__Site"."SITE_ID"` in PQL.
- Gap to the previous row: `DAYS_BETWEEN(<LAG>, <value>)`, null on each object's first row.
- Restrict to one task type with a KM attribute that is null for the others (`training_day`), not with a widget
  filter: KM attributes don't see widget filters.
- Count "starts" up to the object: `PU_SUM("o_custom_Site", CASE WHEN COALESCE(<gap>, 8) > 7 THEN 1 ELSE 0 END, <window>)`.
  Used for `training_rounds` (`celonis_output/2026-11-16_1229`).
- Test such expressions first in a Studio table on the bridge, one expression per column on a single line.
