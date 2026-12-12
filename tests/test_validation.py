import json
import os
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest

SCRIPT = Path(__file__).resolve().parents[1] / "public/projects/validation/solution.py"


class ValidationPaths(unittest.TestCase):
    def test_rejects_collisions_before_changing_any_files(self):
        with TemporaryDirectory() as folder:
            root = Path(folder)
            (root / "sub").mkdir()
            source = root / "input.jsonl"
            output = root / "accepted.jsonl"
            rejected = root / "rejected.jsonl"
            source.write_text('{"sku":"A","quantity":2}\n', encoding="utf-8")
            output.write_text("keep accepted", encoding="utf-8")
            rejected.write_text("keep rejected", encoding="utf-8")
            symlink = root / "alias.jsonl"
            try:
                symlink.symlink_to(source)
            except OSError:
                self.skipTest("Creating symlinks needs extra privileges on Windows")
            hardlink = root / "copy.jsonl"
            os.link(source, hardlink)
            files = (source, output, rejected, symlink, hardlink)
            before = [path.read_bytes() for path in files]
            for args in [
                ("input.jsonl", str(source), rejected),
                (source, output, "sub/../input.jsonl"),
                (source, output, "sub/../accepted.jsonl"),
                (source, symlink, rejected),
                (source, output, hardlink),
                (source, "new.jsonl", "sub/../new.jsonl"),
            ]:
                with self.subTest(args=args):
                    run = subprocess.run([sys.executable, SCRIPT, *args], cwd=root, capture_output=True, text=True)
                    self.assertNotEqual(run.returncode, 0)
                    self.assertIn("refer to the same file", run.stderr)
                    self.assertEqual([path.read_bytes() for path in files], before)
                    self.assertFalse((root / "new.jsonl").exists())

    def test_normal_run_preserves_source(self):
        with TemporaryDirectory() as folder:
            root = Path(folder)
            source, accepted, rejected = (root / name for name in ("source", "accepted", "rejected"))
            original = '{"sku":" A ","quantity":2}\nwrong json\n'
            source.write_text(original, encoding="utf-8")
            run = subprocess.run([sys.executable, SCRIPT, source, accepted, rejected], check=True, capture_output=True, text=True)
            self.assertEqual(run.stdout.strip(), "Valid: 1 | Rejected: 1")
            self.assertEqual(source.read_text(encoding="utf-8"), original)
            self.assertEqual(json.loads(accepted.read_text(encoding="utf-8")), {"sku": "A", "quantity": 2})
            self.assertEqual(json.loads(rejected.read_text(encoding="utf-8"))["line"], 2)
