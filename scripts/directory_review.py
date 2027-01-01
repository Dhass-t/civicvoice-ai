"""Validate a reviewed authority proposal and emit a candidate directory for diff review."""
import argparse
import json
from datetime import date
from pathlib import Path
from urllib.parse import urlsplit


def official(url):
    parts = urlsplit(url)
    host = parts.hostname or ""
    return parts.scheme == "https" and (host.endswith((".gov.in", ".nic.in")) or host == "cmhelpline.tnega.org")


def validate(entries):
    ids = set()
    aliases = set()
    for row in entries:
        if row["id"] in ids or not all(row[k] for k in ("id", "name", "ta", "jurisdiction", "source")):
            raise ValueError("Duplicate ID or missing office details")
        ids.add(row["id"])
        if not official(row["source"]) or row["routes"] and not official(row["scope"]):
            raise ValueError(row["id"] + " needs official sources")
        if date.fromisoformat(row["checkedAt"]) >= date.fromisoformat(row["reviewDueAt"]):
            raise ValueError("Invalid review dates")
        for key in ("paper", "email", "portal"):
            if key in row and not official(row[key]["source"]):
                raise ValueError("Missing official contact source")
        for alias in row.get("aliases", []):
            if alias.casefold() in aliases:
                raise ValueError("Conflicting alias")
            aliases.add(alias.casefold())


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--reviewed", type=Path, help="JSON array of manually checked new or replacement entries")
    parser.add_argument("--output", type=Path, help="New candidate JSON file for review")
    args = parser.parse_args()
    data = json.loads(Path("src/lib/directory.json").read_bytes())
    if args.reviewed:
        if not args.output:
            parser.error("Supply --output for a proposal")
        by_id = {entry["id"]: entry for entry in data["entries"]}
        incoming = json.loads(args.reviewed.read_bytes())
        if len({r["id"] for r in incoming}) != len(incoming):
            parser.error("Duplicate proposed ID")
        for row in incoming:
            by_id[row["id"]] = row
        data["entries"] = list(by_id.values())
    validate(data["entries"])
    if args.output:
        with args.output.open("x", encoding="utf8") as out:
            json.dump(data, out, ensure_ascii=False, indent=2)
            out.write("\n")
    print(len(data["entries"]), "entries checked")
