# Data model (Novo OCPM, Site perspective)

Knowledge Model: `dm_perspective_custom_ssuxaispine-km`. Full export: `perspective.yaml` (source of truth for every name below).

## Objects

| Table | Grain | Notes |
|---|---|---|
| `o_custom_Study` | Study | Study milestones in `el__Study` |
| `o_custom_Country` | Country (per study) | `"Name"`. Milestones in `o_custom_CountryMilestone` |
| `o_custom_Site` | Site | Milestones in `el__Site` and `o_custom_SiteMilestone` |
| `o_custom_SiteContract` | StudyHub site contract | Events in `el__SiteContract`. Attributes `HasMasterCta`, `nn_site_roundtrips`, `days_*` |

## Site milestones (COSMOS)

Two ways to read them, both seen in production views:

```
PU_MIN("o_custom_Site", "el__Site"."TIMESTAMP", "el__Site"."MilestoneType" = 'Initiation Visit')
PU_MIN("o_custom_Site", "o_custom_SiteMilestone"."ActualMilestoneTime", "o_custom_SiteMilestone"."MilestoneType" = 'Initiation Visit')
```

Known `MilestoneType` values: `Site Selected`, `Green Light`, `IRB/IEC Approval`, `Essential Docs Completed`, `Financial Docs Completed`, `Initiation Visit`.
Country: `Health Auth. Approval`. Study: `Last Patient First Visit (LPFV)`.

Study-level CTA milestones in `el__CTAStudy` (lead object `o_custom_Study`): `Study Start`, `Outline Submission`, `Outline Approval`, `Protocol Approval` (final protocol). Pull onto a site with `PU_MIN("o_custom_Study", "el__CTAStudy"."TIMESTAMP", "el__CTAStudy"."MilestoneType" = 'Protocol Approval')` in a site-grain widget (Study → Site is 1:N; not yet verified in Studio).

## Site contract milestones (StudyHub)

`el__SiteContract."MilestoneType"`:
- Negotiation start (any of): `Site contract: with NN`, `with site`, `with NN legal`, `with third party`, `escalated`
- `Site contract: budget agreed`, `legal terms agreed`, `all terms agreed`, `signature started`, `fully signed`
- Flags `IsBudget`, `IsLegal` split the two negotiation tracks.

## Connect task milestones (new, `queries/events/site_task_milestone.sql`)

One event per site, task type and step. Columns `ID`, `Time`, `Site`, `MilestoneType`.

`MilestoneType` = `5%|25%|50%|75%|95% || ' ' || <TaskType> || ' tasks ' || started|completed`, e.g. `50% Training tasks completed`: the moment that share of the site's tasks of that type had reached the step. Quantiles replace first/last so one stray task can't set the milestone. With few tasks the quantiles share a task. (Older versions: `Last Training task completed`, before that `Task: Last Training completed`; views filtering on those names come back empty.)

TaskType (= `distribution.WorkflowType`): `No Workflow`, `Safety Distribution`, `Read and Acknowledge`, `eSignature`, `Training`, `Upload and Accept`, `Edit Collaborate`, `Edit Collaborate eSignature`. `Unknown` is excluded in SQL.

Many types (Safety, Read and Acknowledge) never get a `started` event - only `completed`.

## Event logs (from the KM, `eventLogsV2`)

Use the event log table (`el__<Id>`) in PQL, not the raw event type table. Every log has `"TIMESTAMP"` and `"MilestoneType"`; step durations live in the matching `eg__<Id>` edge table (`"TIMESTAMP_SOURCE"`, `"TIMESTAMP_TARGET"`).

| Event log | Lead object | Event types |
|---|---|---|
| `el__Site` | `o_custom_Site` | `e_custom_CompleteSiteMilestone` (COSMOS site milestones only) |
| `el__Site_Onboarding` | `o_custom_Site` | `e_custom_SiteTaskMilestone` (**Connect task milestones**), plus onboarding-subprocess `CreateRoleSite`, `UpdateSiteLifecycle`, `CompleteSiteMilestone` |
| `el__Site_Selection`, `el__Site_Activation` | `o_custom_Site` | Site events filtered by `"Subprocess"` |
| `el__SiteStudyHub` | `o_custom_Site` | StudyHub site milestones |
| `el__SiteContract` | `o_custom_SiteContract` | `e_custom_SiteContractEvent` |
| `el__SiteTaskEvent` | `o_custom_SiteTask` | `e_custom_SiteTaskEvent` (task status changes; activity column `"MilestoneType"`, not `"ActivityName"`) |
| `el__SiteMilestone` | `o_custom_SiteMilestone` | `e_custom_CompleteSiteMilestone` |
| `el__Study`, `el__CTAStudy` | `o_custom_Study` | Study / global CTA milestones |
| `el__Country`, `el__CTACountry` | `o_custom_Country` | Country / national CTA milestones |
| `el__Site_Candidate`, `el__Country_Candidate` | candidate objects | Feasibility and allocation |

Task milestones are **not** in `el__Site`. Always filter them out of `el__Site_Onboarding` by name:

```
PU_MIN("o_custom_Site", "el__Site_Onboarding"."TIMESTAMP",
  "el__Site_Onboarding"."MilestoneType" = '50% Training tasks completed')
```

## Verify before use

| Item | Check |
|---|---|
| Exact TaskType spelling | Run a table on `"el__Site_Onboarding"."MilestoneType"` with a count before hard-coding names |

## Task status owners (agreed 2026-11-12)

| Owner | `el__SiteTaskEvent`.`MilestoneType` |
|---|---|
| Site | In Process by Site (both casings), Ready for New Upload, Feedback |
| Sponsor | In Process by Sponsor (both casings), Ready for Review |
| QC | In Process by QC |
| System | Processing Certificate, Processing Signature |

Created, Notified, Pending and end states have no owner and are left out of time shares. Time in a status = `HOURS_BETWEEN(TIMESTAMP, ACTIVITY_LEAD(TIMESTAMP)) / 24.0`. Loop (rework) = a Feedback or Ready for New Upload status.
