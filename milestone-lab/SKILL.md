---
name: milestone-lab
description: Load milestone and attribute exports (CSV, e.g. from Celonis tables) into a local DuckDB and test timeline theories in bulk - compare milestones across objects, studies, countries, loop over theories, search for evidence with SQL. Use when asked to test a theory on milestone data, compare timelines across sites/studies/countries, load exports into DuckDB, or rank which levers matter. Not for building dashboards (use a Studio/BI skill for that).
---

# Milestone lab

Raw milestones and attributes go in, everything else (durations, peer comparisons, buckets) is computed in SQL here. Ship no data with this skill: every project keeps its own exports, theories and peer rules in its repository.

## 1. Discover before doing anything

Search the repository, then ask for whatever is missing. Don't guess.

| Need | Look for | If not found, ask |
|---|---|---|
| CSV exports | folders with `objects__*.csv` (often `data/<timestamp>/`, git-ignored) | Where are the exports? Do they follow the contract below? |
| Export definition | a view/query that produces the exports (e.g. `*export*.yaml`, SQL) | Which source system, and which logs/tables hold milestones? |
| Theories | `theories.md`, a `theories/` folder with `*.sql` | What is the lever, the outcome milestone pair, and the expected direction? |
| Peer rules | in the theories doc (e.g. "within study, min 5 sites") | What is the peer group, and the minimum group size? |
| Milestone names | data-model docs, census output | Run the census (step 3) and confirm the names with the user |

## 2. Export contract

File name = table name. Keep it to a few tables:

| File | Columns |
|---|---|
| `objects__<type>.csv` | one row per object: `object_id`, parent ids (`study_id`, `site_id`...), raw attributes, and one date column per milestone named after the milestone (first occurrence) |
| anything else | loaded as a table under its file name (e.g. per-object aggregates) |

Export only raw attributes and first milestone dates; no derived KPIs.

**Keep the export simple: one wide table per object, not one table per event log or per milestone.** One table can pull milestones from several logs as columns (`PU_MIN(<object>, <log>.TIMESTAMP, MilestoneType = '<name>')`), so a handful of tables covers everything: fewer exports to download, and each one is easy to read. Name the milestone columns explicitly, and check them against a quick `MilestoneType` count per log so nothing is missed.

If the source is Celonis, build the export view with the Studio skill:
- One table per tab, a few tabs in total (Studio allows at most 20 tabs).
- `allowDataExport: true`, and tab name = table `displayName` = CSV file name.
- Scrollable grid with `height` of at least 600.
- Each export is capped at 1M rows. Large detail tables (e.g. tasks) go in pre-summed per parent object, or as an existing per-object KPI, never row by row.
- Ask for the view key if the repo doesn't name it.

## 3. Load and check coverage

```bash
uv run --with duckdb python3 <skill>/scripts/load.py <csv_folder>          # -> <csv_folder>/lab.duckdb
uv run --with duckdb python3 <skill>/scripts/query.py <csv_folder>/lab.duckdb "SELECT * FROM census" --rows 200
```

`milestone` holds every date column of the `objects__*` tables as rows (`object_type, object_id, milestone, first_ts`). `census` gives objects, coverage (share of the object table) and first/last date per milestone. Read it with the user before testing anything: low coverage or odd date ranges are the details that break a theory.

## 4. Write theories

Put them in the project's theories folder (next to the theories doc), never in the skill.
- `_*.sql`: setup, run first. `CREATE OR REPLACE TEMP VIEW` only (the database opens read-only), e.g. key dates per object pivoted from `milestone`, durations guarded against out-of-order dates.
- `<theory>.sql`: returns `group_id, object_id, lever, outcome_days`. `lever` is 0/1 (make numeric levers binary in SQL), `group_id` is the peer group. First comment line = the theory in one sentence with the expected direction; the runner prints it.
- Any other result shape is an evidence query and is printed as is.

## 5. Run and search for evidence

```bash
uv run --with duckdb python3 <skill>/scripts/run.py <lab.duckdb> <theories_folder> --group-min 5 --arm-min 2
uv run --with duckdb python3 <skill>/scripts/query.py <lab.duckdb> "<sql>" --setup <theories_folder>
```

The runner compares only within peer groups: per group, median outcome with lever minus without. It reports `lever_share` (size), `gap_days` (median gap over groups), `groups_slower` (consistency) and the counts behind them. A theory is worth pursuing when the lever is common enough and the gap is consistent across groups, not just large overall.

Loop: run → pick the strongest or most surprising theory → query the sites/groups behind it (outliers, missing dates, data artefacts) → adjust the theory or flag the data gap → run again. Report numbers with their n, and say when a result rests on few groups.
