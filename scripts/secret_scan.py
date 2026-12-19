#!/usr/bin/env python3
"""Whole-tree and git-history secret scanner for ClauseBench."""
from __future__ import annotations

import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent

PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("Fireworks API key", re.compile(r"\bfw_[A-Za-z0-9]{16,}\b")),
    ("OpenAI / Anthropic / Generic sk- key", re.compile(r"\bsk-[A-Za-z0-9_-]{20,}\b")),
    ("GitHub token", re.compile(r"\bgh[pousr]_[A-Za-z0-9]{20,}\b")),
    ("Google API key", re.compile(r"\bAIza[0-9A-Za-z_-]{30,}\b")),
    ("Apify API key", re.compile(r"\bapify_api_[A-Za-z0-9]{20,}\b")),
    ("AWS Access Key ID", re.compile(r"\bAKIA[0-9A-Z]{16}\b")),
    ("Private PEM key", re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----")),
    ("Internal email leak", re.compile(r"\b(?:hello@collectivewin\.ca|alet@chefaid\.nyc|alet\.viegas@gmail\.com)\b", re.I)),
]

SKIP_DIRS = {".git", "node_modules", ".wrangler", "dist", "coverage"}
SKIP_FILES = {"package-lock.json"}


def scan_text(label: str, text: str, findings: list[str]) -> None:
    for lineno, line in enumerate(text.splitlines(), start=1):
        for name, pattern in PATTERNS:
            if pattern.search(line):
                findings.append(f"{label}:{lineno}: matched {name}")


def main() -> int:
    findings: list[str] = []

    for path in ROOT.rglob("*"):
        if any(part in SKIP_DIRS for part in path.parts):
            continue
        if not path.is_file() or path.name in SKIP_FILES:
            continue
        try:
            content = path.read_text(encoding="utf-8")
        except UnicodeDecodeError:
            continue
        rel = path.relative_to(ROOT)
        scan_text(str(rel), content, findings)

    git_dir = ROOT / ".git"
    if git_dir.exists():
        proc = subprocess.run(
            ["git", "-C", str(ROOT), "log", "--all", "-p"],
            capture_output=True,
            text=True,
            check=False,
        )
        if proc.returncode == 0 and proc.stdout:
            scan_text("git-history", proc.stdout, findings)

    if findings:
        print("SECRET SCAN FAILED:", file=sys.stderr)
        for item in findings:
            print(f"  - {item}", file=sys.stderr)
        return 1

    print("Secret scan passed: 0 findings across working tree and git history.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
