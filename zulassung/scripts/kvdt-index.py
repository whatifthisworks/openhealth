"""Reproduce the two offline indexes from the five pinned KBV PDFs, without redistributing them."""
from collections import Counter
import hashlib
import json
from pathlib import Path
import re
import sys

import pdfplumber
from pypdf import PdfReader

DATA = Path(__file__).resolve().parents[1] / "lib" / "data"


def requirements(path):
    # Only IDs following a function heading. Ignore the history, references and tables of examples.
    result = {}
    heading = re.compile(r"^((KONDITIONALE |OPTIONALE )?(PFLICHT)?FUNKTION)\b")
    for page, source in enumerate(PdfReader(path).pages, start=1):
        if not 14 <= page <= 167:
            continue
        lines = [line.strip() for line in source.extract_text().splitlines() if line.strip()]
        for pos, line in enumerate(lines):
            if not heading.match(line):
                continue
            key = lines[pos + 1].split()[0]
            if not re.fullmatch(r"(?:KP?|P)\d+(?:\.\d+)?-\d+", key) or key in result:
                raise ValueError(f"Unklare Funktionskennung auf Seite {page}")
            result[key] = page
    if Counter(re.match("[A-Z]+", key)[0] for key in result) != {"P": 118, "KP": 85, "K": 37}:
        raise ValueError("Kataloggliederung prüfen")
    return result


def fields(path):
    # Coordinates are specific to DSB 6.10. Preserve repeated FKs in different branches.
    records = iter(["con0", "con9", "besa", "rvsa", "adt0", "adt9", "0101", "0102", "0103", "0104"])
    result = {}
    with pdfplumber.open(path) as pdf:
        for page in [*range(21, 27), *range(37, 71)]:
            words = pdf.pages[page - 1].extract_words()
            keys = [w for w in words if 50 < w["x0"] < 82 and re.fullmatch(r"\d{4}", w["text"])]
            for index, key in enumerate(keys):
                if key["text"] == "8000":
                    record = next(records)
                    result[record] = {}
                end = keys[index + 1]["top"] - 3 if index + 1 < len(keys) else 796
                row = [w for w in words if key["top"] - 3 < w["top"] < end]
                count, = [w for w in row if w["text"] in ("n", "1")
                          and 87 < w["x0"] < 160 and abs(w["top"] - key["top"]) < 3]
                kind, = [w["text"] for w in row if w["text"] in ("M", "m", "K", "k")
                         and 290 < w["x0"] < 382]
                pitch = 13.5 if record == "rvsa" else 22.5 if page < 39 else 18.5
                depth = 1 + round((count["x0"] - 96) / pitch)
                token = key["text"] + kind + count["text"] + str(depth)
                result[record].setdefault(page, []).append(token)
    if next(records, None) is not None:
        raise ValueError("Satztabellen unvollständig")
    return {name: {p: " ".join(rows) for p, rows in pages.items()} for name, pages in result.items()}


def build(directory):
    sources = json.loads((DATA / "kvdt-quellen.json").read_text())
    files = {key: directory / data["url"].split("/")[-1] for key, data in sources.items()}
    for key, path in files.items():
        if hashlib.sha256(path.read_bytes()).hexdigest() != sources[key]["sha256"]:
            raise ValueError(f"Abweichende KBV-Fassung, fachliche Prüfung erforderlich: {key}")
    return {"requirements": requirements(files["katalog"]), "fields": fields(files["satz"])}


if __name__ == "__main__":
    print(json.dumps(build(Path(sys.argv[1])), indent=2))
