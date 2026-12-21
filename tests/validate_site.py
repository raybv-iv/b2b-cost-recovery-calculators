import json
import re
import unittest
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"

ALLOWED_EMAILS = {
    "290066404+raybv-iv@users.noreply.github.com",
    "290066404+raybv-iv@users.noreply.github.com",
}


class B2bHtmlAuditor(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tables = 0
        self.tab_panels = 0
        self.json_ld = []
        self._in_ld = False
        self._buf = []

    def handle_starttag(self, tag, attrs):
        amap = dict(attrs)
        if tag == "table":
            self.tables += 1
        elif tag == "section" and "tab-panel" in amap.get("class", ""):
            self.tab_panels += 1
        elif tag == "script" and amap.get("type") == "application/ld+json":
            self._in_ld = True
            self._buf = []

    def handle_data(self, data):
        if self._in_ld:
            self._buf.append(data)

    def handle_endtag(self, tag):
        if tag == "script" and self._in_ld:
            self._in_ld = False
            self.json_ld.append("".join(self._buf))


class TestArchive4Validation(unittest.TestCase):
    def test_five_calculators_five_tables_and_json_ld(self):
        auditor = B2bHtmlAuditor()
        auditor.feed((PUBLIC / "index.html").read_text("utf-8"))
        self.assertEqual(auditor.tab_panels, 5, "Expected 5 interactive calculator panels")
        self.assertGreaterEqual(auditor.tables, 5, "Expected 5 factual comparison tables")
        ld = json.loads(auditor.json_ld[0])
        types = {n.get("@type") for n in ld.get("@graph", [])}
        self.assertIn("WebApplication", types)
        self.assertIn("FAQPage", types)

    def test_dual_hosting_and_studio_hygiene(self):
        raw = re.sub(r"^\s*//.*$", "", (ROOT / "wrangler.jsonc").read_text("utf-8"), flags=re.MULTILINE)
        self.assertEqual(json.loads(raw)["pages_build_output_dir"], "./public")
        wf = (ROOT / ".github" / "workflows" / "pages.yml").read_text("utf-8")
        self.assertIn("./public", wf)
        self.assertIn("npm test", wf)

        email_re = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
        for path in [x for x in ROOT.rglob("*") if ".git" not in x.parts]:
            if not path.is_file() or "__pycache__" in path.parts or path.suffix == ".pyc" or path.name == "validate_site.py":
                continue
            txt = path.read_text("utf-8", errors="ignore")
            for bad in (r"\[TBD\]", r"\[Insert\s+", r"Lorem\s+ipsum"):
                self.assertIsNone(re.search(bad, txt, re.I))
            for em in email_re.findall(txt):
                self.assertIn(em, ALLOWED_EMAILS)


if __name__ == "__main__":
    unittest.main()
