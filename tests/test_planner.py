from contextlib import closing
from pathlib import Path
import sqlite3
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest

PROJECT = Path(__file__).resolve().parents[1] / "public/projects/planner"


class Planner(unittest.TestCase):
    def setUp(self):
        folder = TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.db = Path(folder.name) / "school.sqlite3"

    def run_cli(self, *args, check=True):
        return subprocess.run([sys.executable, PROJECT / "solution.py", self.db, *args], check=check, capture_output=True, text=True)

    def test_add_with_spaces_and_duplicate(self):
        self.assertIn("Added 1 new assignment", self.run_cli("add", "Read Python notes", "2026-12-01").stdout)
        self.assertIn("Assignment already exists", self.run_cli("add", "Read Python notes", "2026-12-01").stdout)
        self.assertEqual(self.run_cli("list").stdout.strip(), "1. Read Python notes (2026-12-01)")

    def test_invalid_date_does_not_insert(self):
        invalid = self.run_cli("add", "Invalid date", "2026-02-29", check=False)
        self.assertNotEqual(invalid.returncode, 0)
        self.assertIn("Use a real date in YYYY-MM-DD format", invalid.stderr)
        self.assertEqual(self.run_cli("list").stdout, "")

    def test_legacy_database_and_commands(self):
        with closing(sqlite3.connect(self.db)) as db, db:
            db.execute("CREATE TABLE assignments (id INTEGER PRIMARY KEY, title TEXT NOT NULL, due TEXT NOT NULL, done INTEGER NOT NULL DEFAULT 0, UNIQUE(title, due))")
            db.execute("INSERT INTO assignments VALUES (7, 'Existing assignment', '2026-11-30', 0)")
        self.assertIn("7. Existing assignment", self.run_cli("list").stdout)
        self.assertIn("Completed assignment 7", self.run_cli("done", "7").stdout)
        self.assertIn("Imported 3 new assignments", self.run_cli("import", PROJECT / "assignments.csv").stdout)
        self.assertIn("Imported 0 new assignments", self.run_cli("import", PROJECT / "assignments.csv").stdout)
        self.assertNotIn("Existing assignment", self.run_cli("list").stdout)
        self.assertIn("Added 1", self.run_cli("add", "New assignment", "2026-12-08").stdout)

    def test_overdue_excludes_today_and_completed(self):
        self.run_cli("add", "Yesterday", "2026-12-01")
        self.run_cli("add", "Today", "2026-12-02")
        self.run_cli("add", "Tomorrow", "2026-12-03")
        command = ("overdue", "--as-of", "2026-12-02")
        self.assertEqual(self.run_cli(*command).stdout.strip(), "1. Yesterday (2026-12-01)")
        self.run_cli("done", "1")
        self.assertEqual(self.run_cli(*command).stdout, "")
        invalid = self.run_cli("overdue", "--as-of", "2026-12-99", check=False)
        self.assertIn("Invalid date", invalid.stderr)
