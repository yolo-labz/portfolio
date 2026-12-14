#!/usr/bin/env python3
"""Keep scan findings unless exact reviewed bytes authorize the matching pattern."""

import hashlib
import json
from pathlib import Path
import re
import sys


def approved_paths(record, pattern, root):
    if record.get("schema_version") != 1:
        raise ValueError("Unsupported public-copy approval schema")
    selected = dict(record["files"]) if pattern in record["name_patterns"] else {}
    scoped = record.get("pattern_files", {}).get(pattern, {})
    for relative, expected in scoped.items():
        if relative in selected and selected[relative] != expected:
            raise ValueError("Conflicting approval file digests")
        selected[relative] = expected

    permitted = set()
    for relative, expected in selected.items():
        path = Path(relative)
        if path.is_absolute() or ".." in path.parts:
            raise ValueError("Approval paths must stay inside the repository")
        if not re.fullmatch(r"[0-9a-f]{64}", expected):
            raise ValueError("Approval file digest must be SHA-256")
        source = root / path
        if source.is_symlink():
            raise ValueError("Approval paths must not be symbolic links")
        if source.is_file() and hashlib.sha256(source.read_bytes()).hexdigest() == expected:
            permitted.add(relative)
    return permitted


def filter_findings(findings, record, pattern, root):
    permitted = approved_paths(record, pattern, root)
    return [line for line in findings if line.partition(":")[0] not in permitted]


def main():
    if len(sys.argv) != 2:
        print("Usage: filter-approved-public-copy.py PATTERN", file=sys.stderr)
        return 1
    try:
        record = json.loads(Path(".github/public-copy-approvals.json").read_text())
        remaining = filter_findings(sys.stdin.readlines(), record, sys.argv[1], Path.cwd())
    except (OSError, ValueError, KeyError, TypeError) as error:
        print(f"Public-copy approval could not be validated: {error}", file=sys.stderr)
        return 1
    sys.stdout.writelines(remaining)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
