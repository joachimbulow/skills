"""Load a folder of CSV exports into DuckDB.

Usage: uv run --with duckdb python3 load.py <csv_folder>
  -> <csv_folder>/lab.duckdb

Every CSV becomes a table named after its file (lower case, other characters than a-z, 0-9 and _ -> _). On top:
  milestone   every date column of every objects__<type> table as rows (object_type, object_id, milestone, first_ts);
              the column name is the milestone name
  census      per object_type and milestone: objects, coverage, first and last date
"""
import re
import sys
from pathlib import Path

import duckdb

folder = Path(sys.argv[1])
database_path = folder / "lab.duckdb"
database_path.unlink(missing_ok=True)
database = duckdb.connect(str(database_path))


def table_name(path):
    return re.sub(r"[^a-z0-9_]+", "_", path.stem.lower()).strip("_")


def is_date_column(table, column):
    """True when every filled value reads as a timestamp (ids and numbers don't)."""
    filled, dates = database.execute(
        f'SELECT COUNT("{column}"), COUNT(TRY_CAST(CAST("{column}" AS VARCHAR) AS TIMESTAMP)) FROM {table}').fetchone()
    return filled > 0 and filled == dates


selects, totals = [], []
for path in sorted(folder.glob("*.csv")):
    name = table_name(path)
    database.execute(
        f"CREATE TABLE {name} AS SELECT * FROM read_csv_auto(?, header = true, sample_size = -1)", [str(path)])
    rows = database.execute(f"SELECT COUNT(*) FROM {name}").fetchone()[0]
    milestones = []
    if name.startswith("objects__"):
        columns = [row[0] for row in database.execute(f"DESCRIBE {name}").fetchall()]
        milestones = [column for column in columns if column != "object_id" and is_date_column(name, column)]
        object_type = name.removeprefix("objects__")
        totals.append(f"SELECT '{object_type}' AS object_type, {rows} AS total")
        selects += [f"""
            SELECT '{object_type}' AS object_type, CAST(object_id AS VARCHAR) AS object_id, '{column.replace("'", "''")}' AS milestone,
                   CAST(CAST("{column}" AS VARCHAR) AS TIMESTAMP) AS first_ts
            FROM {name} WHERE "{column}" IS NOT NULL""" for column in milestones]
    print(f"{name:<35} {rows:>10,} rows  {len(milestones):>3} milestone columns")

if selects:
    database.execute("CREATE VIEW milestone AS " + " UNION ALL ".join(selects))
    database.execute(f"""
        CREATE VIEW census AS
        WITH totals AS ({" UNION ALL ".join(totals)})
        SELECT object_type, milestone, COUNT(DISTINCT object_id) AS objects,
               ROUND(COUNT(DISTINCT object_id) / ANY_VALUE(total), 3) AS coverage,
               MIN(first_ts) AS first_ts, MAX(first_ts) AS last_ts
        FROM milestone JOIN totals USING (object_type)
        GROUP BY ALL
        ORDER BY object_type, objects DESC""")

print(f"\n{database_path}")
