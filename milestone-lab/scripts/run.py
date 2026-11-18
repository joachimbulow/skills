"""Run every theory in a folder against a lab database and rank them.

Usage: uv run --with duckdb python3 run.py <lab.duckdb> <theories_folder> [--group-min 5] [--arm-min 2]

  _*.sql      setup, run first in name order (project views: site dates, peer groups)
  *.sql       a theory if it returns group_id, object_id, lever (0/1), outcome_days;
              anything else is an evidence query and is printed as is

A theory is tested within its peer groups only: a group counts when it has at least --group-min objects
with an outcome and at least --arm-min objects on each side of the lever.
  gap_days          median over groups of (median outcome with lever - median outcome without)
  groups_slower     share of groups where objects with the lever are slower
"""
import argparse
from pathlib import Path

import duckdb

THEORY_COLUMNS = {"group_id", "object_id", "lever", "outcome_days"}

parser = argparse.ArgumentParser()
parser.add_argument("database")
parser.add_argument("theories")
parser.add_argument("--group-min", type=int, default=5)
parser.add_argument("--arm-min", type=int, default=2)
arguments = parser.parse_args()

database = duckdb.connect(arguments.database, read_only=True)
folder = Path(arguments.theories)
for path in sorted(folder.glob("_*.sql")):
    database.execute(path.read_text())


def summary_line(sql):
    comments = [line[2:].strip() for line in sql.splitlines() if line.startswith("--")]
    return comments[0] if comments else ""


results = []
for path in sorted(folder.glob("[!_]*.sql")):
    sql = path.read_text().strip().rstrip(";")
    relation = database.sql(sql)
    if not THEORY_COLUMNS <= set(relation.columns):
        print(f"\n== {path.stem} (evidence query): {summary_line(sql)}")
        relation.show(max_rows=30, max_width=250)
        continue
    row = database.execute(f"""
        WITH theory AS ({sql}),
        measured AS (SELECT * FROM theory WHERE outcome_days IS NOT NULL AND lever IS NOT NULL),
        per_group AS (
            SELECT group_id, COUNT(*) AS objects, SUM(lever) AS with_lever,
                   MEDIAN(outcome_days) FILTER (WHERE lever = 1) - MEDIAN(outcome_days) FILTER (WHERE lever = 0) AS gap
            FROM measured GROUP BY group_id
            HAVING COUNT(*) >= {arguments.group_min}
               AND SUM(lever) >= {arguments.arm_min} AND COUNT(*) - SUM(lever) >= {arguments.arm_min})
        SELECT (SELECT COUNT(*) FROM measured) AS objects_measured,
               (SELECT ROUND(AVG(lever), 3) FROM measured) AS lever_share,
               SUM(objects) AS objects_compared, COUNT(*) AS groups_compared,
               ROUND(MEDIAN(gap), 1) AS gap_days, ROUND(AVG(CASE WHEN gap > 0 THEN 1.0 ELSE 0.0 END), 3) AS groups_slower
        FROM per_group""").fetchone()
    results.append((path.stem, *row, summary_line(sql)))

if results:
    database.execute("""CREATE TEMP TABLE ranking (theory VARCHAR, objects_measured BIGINT, lever_share DOUBLE,
        objects_compared HUGEINT, groups_compared BIGINT, gap_days DOUBLE, groups_slower DOUBLE, summary VARCHAR)""")
    database.executemany("INSERT INTO ranking VALUES (?, ?, ?, ?, ?, ?, ?, ?)", results)
    print("\n== Theories, ranked by size of the within-group gap")
    database.sql("SELECT * FROM ranking ORDER BY ABS(gap_days) DESC NULLS LAST").show(max_width=250)
