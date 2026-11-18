"""Run SQL against a lab database and print the result.

Usage: uv run --with duckdb python3 query.py <lab.duckdb> "<sql>" | <file.sql> [--setup <folder>] [--rows N]
  --setup runs every _*.sql in the folder first (project views such as site dates).
"""
import argparse
from pathlib import Path

import duckdb

parser = argparse.ArgumentParser()
parser.add_argument("database")
parser.add_argument("sql")
parser.add_argument("--setup")
parser.add_argument("--rows", type=int, default=50)
arguments = parser.parse_args()

database = duckdb.connect(arguments.database, read_only=True)
if arguments.setup:
    for path in sorted(Path(arguments.setup).glob("_*.sql")):
        database.execute(path.read_text())

sql = Path(arguments.sql).read_text() if arguments.sql.endswith(".sql") else arguments.sql
database.sql(sql).show(max_rows=arguments.rows, max_width=250)
