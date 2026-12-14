import hashlib
import importlib.util
from pathlib import Path
import tempfile
import unittest


SCRIPT = Path(__file__).resolve().parents[1] / "filter-approved-public-copy.py"
SPEC = importlib.util.spec_from_file_location("public_copy_approval", SCRIPT)
MODULE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MODULE)


class PublicCopyApprovalTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.source = self.root / "copy.json"
        self.source.write_text('{"company": "Approved Example"}\n')
        self.record = {
            "schema_version": 1,
            "name_patterns": {"Approved Example": "owner approval"},
            "files": {"copy.json": hashlib.sha256(self.source.read_bytes()).hexdigest()},
        }
        self.findings = ["copy.json:1:Approved Example\n", "other.json:2:Approved Example\n"]

    def test_exact_reviewed_bytes_allow_only_the_approved_file(self):
        self.assertEqual(
            MODULE.filter_findings(self.findings, self.record, "Approved Example", self.root),
            [self.findings[1]],
        )

    def test_changed_copy_keeps_all_findings(self):
        self.source.write_text('{"company": "Approved Example", "other": "Changed"}\n')
        self.assertEqual(
            MODULE.filter_findings(self.findings, self.record, "Approved Example", self.root),
            self.findings,
        )

    def test_unapproved_pattern_is_never_filtered(self):
        self.assertEqual(
            MODULE.filter_findings(self.findings, self.record, "Unapproved Example", self.root),
            self.findings,
        )

    def test_missing_file_keeps_all_findings(self):
        self.source.unlink()
        self.assertEqual(
            MODULE.filter_findings(self.findings, self.record, "Approved Example", self.root),
            self.findings,
        )

    def test_outside_path_is_rejected(self):
        self.record["files"] = {"../outside.json": "a" * 64}
        with self.assertRaises(ValueError):
            MODULE.approved_paths(self.record, "Approved Example", self.root)

    def test_invalid_digest_is_rejected(self):
        self.record["files"]["copy.json"] = "invalid"
        with self.assertRaises(ValueError):
            MODULE.approved_paths(self.record, "Approved Example", self.root)

    def test_symlink_is_rejected(self):
        self.source.rename(self.root / "source.json")
        self.source.symlink_to(self.root / "source.json")
        with self.assertRaises(ValueError):
            MODULE.approved_paths(self.record, "Approved Example", self.root)


    def scoped_product(self):
        product = self.root / "product.json"
        product.write_text('{"description": "Proso is available for Firefox."}\n')
        pattern = r"\bhire me\b|\bnext role\b|\bavailable for\b"
        self.record["pattern_files"] = {
            pattern: {"product.json": hashlib.sha256(product.read_bytes()).hexdigest()}
        }
        return product, pattern, "product.json:1:Proso is available for Firefox.\n"

    def test_scoped_product_approval_does_not_expand_legacy_or_other_paths(self):
        _product, pattern, approved = self.scoped_product()
        self.source.write_text('{"description": "I am available for consulting."}\n')
        self.record["files"]["copy.json"] = hashlib.sha256(self.source.read_bytes()).hexdigest()
        findings = [approved, "copy.json:1:I am available for consulting.\n",
                    "other.json:1:Proso is available for Firefox.\n"]
        self.assertEqual(MODULE.filter_findings(findings, self.record, pattern, self.root),
                         findings[1:])

    def test_personal_availability_changed_from_approved_product_is_not_filtered(self):
        product, pattern, _approved = self.scoped_product()
        product.write_text('{"description": "I am available for consulting."}\n')
        findings = ["product.json:1:I am available for consulting.\n"]
        self.assertEqual(MODULE.filter_findings(findings, self.record, pattern, self.root),
                         findings)

    def test_scoped_product_does_not_approve_another_pattern(self):
        _product, _pattern, approved = self.scoped_product()
        self.assertEqual(MODULE.filter_findings([approved], self.record, "Proso", self.root),
                         [approved])

    def test_scoped_product_invalid_digest_is_rejected(self):
        _product, pattern, _approved = self.scoped_product()
        self.record["pattern_files"][pattern]["product.json"] = "invalid"
        with self.assertRaises(ValueError):
            MODULE.approved_paths(self.record, pattern, self.root)

    def test_scoped_product_outside_path_is_rejected(self):
        _product, pattern, _approved = self.scoped_product()
        self.record["pattern_files"][pattern] = {"../outside.json": "a" * 64}
        with self.assertRaises(ValueError):
            MODULE.approved_paths(self.record, pattern, self.root)



if __name__ == "__main__":
    unittest.main()
