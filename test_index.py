import csv
import unittest
import build as b


class Snapshot(unittest.TestCase):
    def test_snapshot(self):
        data=b.load("resources.json",{})
        health=b.load("health.json",{})
        self.assertEqual(set(health),set(b.LANGS))
        rows=data["resources"]
        self.assertEqual(len(rows),data["count"])
        self.assertEqual(b.Counter(r["language"] for r in rows),{k:h["count"] for k,h in health.items()})
        for r in rows:
            self.assertTrue(r["title"] and b.urlsplit(r["url"]).scheme in ("https","http"))
            self.assertIsInstance(r["tasks"],list)
            self.assertIsInstance(r["metadata"],dict)
            self.assertIn("status",r["link"])
            if r.get("collection_hours"):
                self.assertEqual(r["type"],"dataset")

    def test_csv(self):
        with (b.OUT/"resources.csv").open(encoding="utf-8-sig",newline="") as f:
            rows=list(csv.DictReader(f))
        self.assertEqual(len(rows),b.load("resources.json",{})["count"])
        self.assertTrue(all(not cell.lstrip().startswith(("=","+","-","@")) for row in rows for cell in row.values()))

    def test_studies(self):
        for study in b.load("studies.json",{}).values():
            self.assertTrue(study["url"].startswith("https://"))
            self.assertTrue(study["results"])
            for r in study["results"]:
                self.assertTrue({"wer","cer","model"}<=r.keys())

    def test_head_false_positive(self):
        from unittest.mock import patch, MagicMock
        with patch.object(b,"urlopen",side_effect=[b.HTTPError("https://doi.org/example",404,"",{},None), MagicMock()]) as mock:
            self.assertEqual(b.check("https://doi.org/example")[1]["status"],"reachable")
            self.assertEqual([c.args[0].method for c in mock.call_args_list],["HEAD","GET"])
