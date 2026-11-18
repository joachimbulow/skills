# Creating KPIs, attributes and filters in the Knowledge Model

KM: `dm_perspective_custom_ssuxaispine-km` (`kind: BASE`). Edited as YAML in the Studio KM editor. The current export is `perspective.yaml`: check it for existing IDs before adding a KPI, attribute or filter (no duplicates, reuse what is there). Ready-to-merge example: `golden-km-site-task-milestone.yaml`.

## What the KM already defines (Connect Site Tasks, 2026-11-15)

Reuse these before writing anything new (`celonis_output/2026-11-15_1620/build_view.py` holds the definitions):
- `O_CUSTOM_SITE` dates: `date_selection`, `date_activation`, `date_siv`, `date_ec`, `date_essential_docs`, `date_financial_docs`, `date_training_start`, `date_training_done`, `date_last_other_gate`
- durations: `days_selection_to_activation` (signed), `days_to_activation` (guarded), `days_ec_to_activation`, `days_training_start_vs_ec`, `days_training_start_vs_protocol`, `days_waited_on_training`
- flags and buckets: `trained_before_ec`, `trained_before_protocol`, `training_vs_ec_bucket`, `training_vs_protocol_bucket`, `training_is_last`, `last_gate`, `training_wait_bucket`
- `O_CUSTOM_STUDY`: `date_protocol_approval`, `share_sites_trained_before_ec`, `frontloading_bucket`
- KPIs `site_*` (activation median/P90, EC to activation by trained before/after, shares, waited on training); filters `site_activated`, `site_has_ec_and_training`, `site_has_protocol_and_training`, `site_in_gate_analysis`, `country_fastest_fifth`, `country_slowest_fifth`

## The three building blocks

| KM section | What it is | Referenced in a view as | Example |
|---|---|---|---|
| `records[].attributes` | One value **per object** (a calculated column) | `"o_custom_Site"."days_training_to_siv"` | days between two milestones, a flag, a roundtrip count |
| `kpis` | One **aggregated** number, recalculated per table row / filter | `KPI("site_training_to_siv_median")` | median, P90, share, count |
| `filters` | A reusable population | `pql: site_has_training_to_siv` + `isReferenced: true` | "has both milestones" |

Build them in that order: **attribute → KPI → filter**. The duration is written once in the attribute; KPIs and filters reference it. The existing site contract KPIs repeat the full `DAYS_BETWEEN(PU_MIN ...)` in every KPI - that is what not to copy.

## Record attribute (per-object value)

```yaml
records:
  - id: O_CUSTOM_SITE                    # object table name, upper case
    attributes:
      - id: days_training_to_siv    # becomes "o_custom_Site"."days_training_to_siv"
        displayName: Days last Training completed to SIV
        description: Positive = all Training tasks done before SIV. Negative = still completing after SIV. Null = one is missing.
        pql: |-
          DAYS_BETWEEN(
            ROUND_DAY(PU_MIN("o_custom_Site", "el__Site_Onboarding"."TIMESTAMP",
              "el__Site_Onboarding"."MilestoneType" = 'Task: Last Training completed')),
            ROUND_DAY(PU_MIN("o_custom_Site", "el__Site"."TIMESTAMP",
              "el__Site"."MilestoneType" = 'Initiation Visit')))
        columnType: INTEGER
        unit: " days"
        format: ",.0f"
        type: ATTRIBUTE
        attributeSource: KNOWLEDGE_MODEL
```

- `ROUND_DAY` both sides so "same day" is exactly 0.
- `columnType`: `INTEGER`, `FLOAT`, `STRING`, `BOOLEAN`, `DATE`.
- Bucket attributes for histograms: `FLOOR(<days> / 7.0) * 7` (weekly bins), as in `days_from_negotiation_start_to_fully_signed`.
- Event-pair attributes go on the edge record (`EG__<LOG>`), e.g. `stepDuration` from `"eg__X"."TIMESTAMP_SOURCE"` to `"TIMESTAMP_TARGET"`.

## KPI (aggregated)

```yaml
kpis:
  - id: site_training_to_siv_median
    displayName: "Site: Training done → SIV, median"
    shortDisplayName: ""
    description: Median days of margin between the last completed Training task and SIV, for sites that finished on time.
    pql: |-
      MEDIAN(CASE WHEN "o_custom_Site"."days_training_to_siv" >= 0
        THEN "o_custom_Site"."days_training_to_siv" END)
    unit: days
    format: ",.0f"
    desiredDirection: NONE                # INCREASE | DECREASE | NONE (colours trend arrows)
    breakdowns: []
    aggregations: []
    parameters: []
    targets: []
    type: KPI
    isOverridable: true
```

KPI rules:
- **A KPI must aggregate** (`MEDIAN`, `QUANTILE`, `AVG`, `SUM`, `COUNT`). A per-object expression belongs in `records`. The current KM has three of these mistakes (`days_budget_to_legal_agreed`, `days_from_negotion_start_to_budget_agreed`, `days_from_negtitation_start_to_legal_agreed` are KPIs without aggregation).
- **One family per milestone pair**, same id stem: `_n`, `_share_before`, `_median`, `_p90`, `_late_median`, `_late_p90`. Tiles, tables and the P90 always come from the same attribute.
- **Guard the population in the KPI**, not only in a view filter. `sitecontract_e2e` is an unguarded `MEDIAN(DAYS_BETWEEN(...))`: correct only when the view also applies `sitecontract_has_e2e`; on a tab without it, negative durations pull the median down.
- **Always set `unit` and `format`.** Several existing KPIs have `format: ""`, so tiles show raw decimals.
- **Write a real `description`.** It is shown on hover in every view. Don't copy-paste: the site contract `days_*` attributes all say "How many times a contract oscilates between the states".
- **IDs are permanent.** Lower snake case, object prefix (`site_`, `sitecontract_`), no typos - they cannot be fixed later without breaking views.
- **No blank lines in `pql`.** The doubled newlines in the current KM come from CRLF paste; use `|-` and normal line breaks.

### Parameterised KPI (one definition for many milestone pairs)

None exist in this KM yet (`parameters: []` everywhere), so check the syntax in the KM editor before rolling out. Shape:

```yaml
  - id: site_task_to_site_milestone_median
    displayName: "Site: task milestone → site milestone, median"
    pql: |-
      MEDIAN(CASE WHEN DAYS_BETWEEN(
          ROUND_DAY(PU_MIN("o_custom_Site", "el__Site_Onboarding"."TIMESTAMP", "el__Site_Onboarding"."MilestoneType" = '{p1}')),
          ROUND_DAY(PU_MIN("o_custom_Site", "el__Site"."TIMESTAMP", "el__Site"."MilestoneType" = '{p2}'))) >= 0
        THEN DAYS_BETWEEN(
          ROUND_DAY(PU_MIN("o_custom_Site", "el__Site_Onboarding"."TIMESTAMP", "el__Site_Onboarding"."MilestoneType" = '{p1}')),
          ROUND_DAY(PU_MIN("o_custom_Site", "el__Site"."TIMESTAMP", "el__Site"."MilestoneType" = '{p2}'))) END)
    parameters:
      - id: p1
        displayName: Task milestone
        defaultValue: 'Task: Last Training completed'
      - id: p2
        displayName: Site milestone
        defaultValue: Initiation Visit
```

View: `KPI("site_task_to_site_milestone_median", 'Task: Last eSignature completed', 'Green Light')`.

Use a parameterised KPI when there are more than ~3 pairs of the same shape. Use the attribute + KPI family when one pair is a headline that needs a description, a filter and a bucket chart.

## Filter

```yaml
filters:
  - id: site_has_training_to_siv
    displayName: "Site: has Training completed and SIV"
    description: Sites where both the last Training task completion and SIV are recorded.
    pql: |-
      FILTER "o_custom_Site"."days_training_to_siv" IS NOT NULL
    type: FILTER
```

To make it selectable in a view, also list it under the view's top-level `filters:` (`id`, `name`, `visible`, `editable`).

## Workflow for a new KPI

1. Prototype the PQL inline in a view tile (`pql-patterns.md`) and check the numbers against a row-level export table.
2. Move the per-object part into a `records` attribute on the lead object.
3. Add the KPI family on top of the attribute, plus a filter if a population is reused.
4. Validate in the KM editor (`validationStatus` goes from `OPEN` to valid), then publish the KM.
5. Replace the inline PQL in the view with `KPI("id")` / `"o_custom_X"."attribute"`.
6. Leave `origin`, `validationStatus`, `id`, `tenantId`, `nodeEntityId` as Studio writes them. Don't hand-edit them.

## Export format vs editor format

`perspective.yaml` is an **export**. The KM editor rejects many of the fields it contains ("Property ... is not allowed" / "is not recognized as a field"). Strip these before pasting anything into the editor:

| Where | Remove |
|---|---|
| Root | `id`, `tenantId`, `nodeEntityId`, `isDataModelFromBG` |
| Records, record attributes | `type`, `attributeSource`, `origin` |
| KPIs | `type`, `origin`, empty `breakdowns`, `aggregations`, `targets`, `parameters` |
| Filters | `type`, `origin` |
| `eventLogsV2` entries | `type`, `activityColumnPql`, `registeredEventLogTableName`, `registeredEdgeTableName` (Studio derives these from `id` + `activityColumnId`) |

The `type:` lines in the YAML examples above (and in `golden-km-site-task-milestone.yaml`) are export format. `celonis_output/build_view.py` (`EDITOR_REJECTS`) applies this table when it writes `km-full.yaml`.
