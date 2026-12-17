#!/usr/bin/env python3
"""Build a copyright-safe 9618 past-paper frequency contract.

The source PDFs are read from a teacher-owned directory outside this repository.
Only paper references, marks, command words and syllabus tags are written. Question
and mark-scheme wording never enters the generated contract.
"""

from __future__ import annotations

import argparse
import collections
import csv
import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CURRICULUM = ROOT / "scripts" / "curriculum"
# Sorted filename + space + SHA-256 + LF for each reviewed QP and MS.
REVIEWED_CORPUS = "ce48c49a9f2404980c5338295456f2830b1e2e1715600b571b7b57c4a16f7849"

COMMAND_WORDS = (
    "compare", "complete", "construct", "convert", "calculate", "define", "describe",
    "design", "draw", "evaluate", "explain", "give", "identify", "justify", "name",
    "outline", "show", "sketch", "state", "suggest", "trace", "write",
)

def paper2_lessons() -> list[dict]:
    lessons = []
    for section in range(9, 13):
        chapter = json.loads((ROOT / "paper2" / "data" / f"s{section}.json").read_text())
        if chapter["n"] != section:
            raise ValueError(f"Unexpected chapter number in s{section}.json")
        lessons.extend({"section": section, "sequenceIndex": lesson["sequenceIndex"]}
                       for lesson in chapter["lessons"])
    if [lesson["sequenceIndex"] for lesson in lessons] != list(range(49, 93)):
        raise ValueError("Expected Paper 2 teaching lessons 049–092 in sequence")
    return lessons


def reviewed_parts(requirement_ids: set[str]) -> dict:
    parts = {}
    with (CURRICULUM / "past-paper-review.tsv").open(encoding="utf-8") as source:
        for row in csv.DictReader(source, delimiter="\t"):
            ref = row["sourceRef"]
            ids = row["requirements"].split()
            if ref in parts or not ids or len(ids) != len(set(ids)) or not set(ids) <= requirement_ids:
                raise ValueError(f"Invalid or duplicate reviewed mapping for {ref}")
            parts[ref] = (int(row["marks"]), ids)
    return parts


def normalise_text(value: str) -> str:
    value = value.replace("’", "'").replace("–", "-").lower()
    value = re.sub(r"\(cid:\d+\)", " ", value)
    value = re.sub(r"[^a-z0-9+#'<>/=.-]+", " ", value)
    return re.sub(r"\s+", " ", value).strip()


def extract_question_lines(pdf_path: Path) -> list[tuple[str, float]]:
    try:
        import pdfplumber
    except ModuleNotFoundError as error:
        if error.name != "pdfplumber":
            raise
        raise SystemExit("PDF extraction requires pdfplumber. Install it in your Python environment with: python -m pip install pdfplumber") from None

    lines = []
    with pdfplumber.open(pdf_path) as document:
        for page in document.pages[1:]:
            for line in page.extract_text_lines():
                # Retain the printed label column; code line numbers and table
                # indices must not become question numbers after whitespace removal.
                if 55 <= line["top"] < page.height - 35:
                    for text in clean_lines(line["text"]):
                        lines.append((text, line["x0"]))
    return lines


def clean_lines(text: str) -> list[str]:
    lines = []
    for raw in text.splitlines():
        line = raw.strip()
        if not line:
            continue
        if "(cid:" in line and len(re.sub(r"\(cid:\d+\)", "", line).strip()) < 8:
            continue
        if re.fullmatch(r"(?:NIGRAM|SIHT|NI|ETIRW|TON|OD|DFD|\*.*\*)", line):
            continue
        if re.search(r"©\s*UCLES|\[Turn over|9618/\d{2}/[A-Z]/[A-Z]/\d{2}", line):
            continue
        line = re.sub(r"\.{8,}", " ", line)
        lines.append(re.sub(r"\s+", " ", line).strip())
    return lines


def parse_subquestions(pdf_path: Path) -> list[dict]:
    lines = extract_question_lines(pdf_path)
    rows: list[dict] = []
    current_question = None
    current_part = ""
    parent_part = ""
    parent_left = 0.0
    buffer: list[str] = []

    def update_label(line: str, left: float) -> str:
        nonlocal current_question, current_part, parent_part, parent_left, buffer
        main = re.match(r"^(\d+)\s+(.*)$", line)
        candidate = int(main.group(1)) if main else None
        expected = 1 if current_question is None else current_question + 1
        if main and candidate == expected and 45 <= left <= 55:
            current_question = candidate
            current_part = ""
            parent_part = ""
            parent_left = 0.0
            buffer = []
            line = main.group(2)
        label = re.match(r"^\(([a-z]|[ivxlcdm]+)\)\s*", line, flags=re.I)
        if label and current_question is not None and left <= 105 and (left <= 80 or re.fullmatch(r"[ivx]+", label.group(1), flags=re.I)):
            value = label.group(1).lower()
            is_nested = bool(parent_part) and re.fullmatch(r"[ivx]+", value) and (len(value) > 1 or left > parent_left + 12)
            if not is_nested:
                parent_part = f"({value})"
                parent_left = left
                current_part = parent_part
            else:
                current_part = parent_part + f"({value})"
            buffer = []
            line = line[label.end():]
            nested = re.match(r"^\(([ivxlcdm]+)\)\s*", line, flags=re.I)
            if nested:
                current_part = parent_part + f"({nested.group(1).lower()})"
                line = line[nested.end():]
        return line

    for line, left in lines:
        line = update_label(line, left)
        if current_question is None:
            continue
        buffer.append(line)
        bracket_values = re.findall(r"\[(\d{1,2})\]", line)
        marks = (
            re.findall(r"(?:^|\s)\[(\d{1,2})\]\s*$", line)
            if len(bracket_values) == 1
            else []
        )
        for mark_text in marks:
            marks_value = int(mark_text)
            if current_question is None or marks_value <= 0 or marks_value > 15:
                continue
            rows.append({
                "question": current_question,
                "part": current_part,
                "marks": marks_value,
                "_prompt": normalise_text(" ".join(buffer)),
            })
            buffer = []

    return rows


def classify_command(text: str) -> str:
    command = re.search(r"\b(" + "|".join(COMMAND_WORDS) + r")\b", text)
    if command:
        return command.group(1)
    if any(token in text for token in ("what is", "what are", "which")):
        return "identify"
    return "apply"


def classify_question_type(command: str, text: str) -> str:
    if command in {"calculate", "convert"} or "show your working" in text:
        return "calculate"
    if any(term in text for term in ("trace", "dry run", "complete the trace")):
        return "trace"
    if command == "write" or (command == "complete" and any(term in text for term in ("pseudocode", "algorithm", "program code"))):
        return "write"
    if any(term in text for term in ("debug", "error in the program", "correct the")):
        return "debug"
    if command in {"draw", "sketch", "construct"}:
        return "diagram"
    if command in {"compare", "evaluate", "justify"}:
        return "evaluate"
    if command in {"explain", "describe", "outline", "suggest"}:
        return "explain"
    return "recall"


def paper_metadata(path: Path) -> tuple[str, int, int, str, str]:
    match = re.fullmatch(r"9618_([sw])(\d{2})_qp_([12])([123])\.pdf", path.name)
    if not match:
        raise ValueError(f"Unsupported question-paper filename: {path.name}")
    series_code, year_short, paper_text, variant = match.groups()
    series = "May/June" if series_code == "s" else "Oct/Nov"
    year = 2000 + int(year_short)
    paper = int(paper_text)
    reference = f"9618/{paper}{variant}/{series_code.upper()}/{year_short}"
    return reference, year, paper, variant, series


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--source-dir", type=Path, required=True)
    parser.add_argument("--syllabus-contract", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()

    syllabus = json.loads(args.syllabus_contract.read_text())
    review = reviewed_parts({row["id"] for row in syllabus["requirements"]})
    paper1 = json.loads((CURRICULUM / "paper1.json").read_text())["lessons"]
    paper2 = paper2_lessons()
    allocations = collections.Counter(lesson["section"] for lesson in paper1 + paper2)

    question_papers = sorted(args.source_dir.rglob("9618_*_qp_[12][123].pdf"))
    mark_schemes = sorted(args.source_dir.rglob("9618_*_ms_[12][123].pdf"))
    if len(question_papers) != 36 or len(mark_schemes) != 36:
        raise SystemExit(f"Expected 36 question papers and 36 mark schemes; found {len(question_papers)} and {len(mark_schemes)}")

    ms_names = {path.name for path in mark_schemes}
    entries = []
    paper_totals = []
    section_stats = {section: {"marks": 0, "paperAppearances": 0, "questionParts": 0} for section in range(1, 13)}
    section_papers = {section: set() for section in range(1, 13)}

    for pdf_path in question_papers:
        reference, year, paper, variant, series = paper_metadata(pdf_path)
        expected_ms = pdf_path.name.replace("_qp_", "_ms_")
        if expected_ms not in ms_names:
            raise SystemExit(f"Missing mark scheme for {pdf_path.name}")
        rows = parse_subquestions(pdf_path)
        total_marks = sum(row["marks"] for row in rows)
        if total_marks != 75:
            raise SystemExit(f"{pdf_path.name}: parsed {total_marks} marks, expected 75")
        paper_totals.append({"reference": reference, "marks": total_marks, "parts": len(rows)})
        for index, row in enumerate(rows, start=1):
            prompt = row.pop("_prompt")
            command = classify_command(prompt)
            question_type = classify_question_type(command, prompt)
            source_ref = f"{reference} Q{row['question']}{row['part']}"
            if source_ref not in review:
                raise ValueError(f"Missing or repeated question part: {source_ref}")
            marks, (primary, *secondary) = review.pop(source_ref)
            if marks != row["marks"]:
                raise ValueError(f"Changed marks for {source_ref}: review the QP and MS again")
            section = int(primary[1:].split(".")[0])
            entry = {
                "id": f"PP-{year}-{series.replace('/', '')}-{paper}{variant}-{index:02d}",
                "sourceRef": source_ref,
                "year": year,
                "series": series,
                "paper": paper,
                "variant": int(variant),
                "question": row["question"],
                "part": row["part"],
                "marks": row["marks"],
                "commandWord": command,
                "questionType": question_type,
                "primaryRequirement": primary,
                "secondaryRequirements": secondary,
                "section": section,
            }
            entries.append(entry)
            section_stats[section]["marks"] += row["marks"]
            section_stats[section]["questionParts"] += 1
            section_papers[section].add(reference)

    for section in range(1, 13):
        section_stats[section]["paperAppearances"] = len(section_papers[section])

    paper_mark_totals = {
        str(paper): sum(entry["marks"] for entry in entries if entry["paper"] == paper)
        for paper in (1, 2)
    }
    if paper_mark_totals != {"1": 1350, "2": 1350}:
        raise SystemExit(f"Unexpected paper mark totals: {paper_mark_totals}")

    if review:
        raise ValueError(f"Reviewed parts missing from extracts: {sorted(review)}")

    manifest = []
    for path in question_papers + mark_schemes:
        manifest.append({
            "filename": path.name,
            "kind": "question-paper" if "_qp_" in path.name else "mark-scheme",
            "sha256": hashlib.sha256(path.read_bytes()).hexdigest(),
        })

    fingerprint = hashlib.sha256()
    for item in sorted(manifest, key=lambda f: f["filename"]):
        fingerprint.update(f"{item['filename']} {item['sha256']}\n".encode())
    if fingerprint.hexdigest() != REVIEWED_CORPUS:
        raise ValueError("The QP/MS corpus changed. Recheck the review ledger before regenerating.")

    output = {
        "schemaVersion": 1,
        "source": {
            "description": "Teacher-owned Cambridge 9618 papers read outside the public repository",
            "review": "curriculum/past-paper-review.tsv",
            "classification": "Reviewed QP/MS topics, primary marks counted once. Secondary requirements include cross-paper skills. Command words and task types are inferred.",
            "window": "2023-2025 May/June and Oct/Nov",
            "questionPapers": len(question_papers),
            "markSchemes": len(mark_schemes),
            "copyrightPolicy": "No question or mark-scheme wording is stored in this contract.",
        },
        "totals": {
            "paper1Marks": paper_mark_totals["1"],
            "paper2Marks": paper_mark_totals["2"],
            "totalMarks": sum(paper_mark_totals.values()),
            "questionParts": len(entries),
        },
        "sectionStatistics": {str(section): section_stats[section] for section in range(1, 13)},
        "lessonAllocation": {
            "paper1TeachingLessons": len(paper1),
            "paper2TeachingLessons": len(paper2),
            "paper1ReviewLesson": paper2[0]["sequenceIndex"] - 1,
            "paper2ReviewLesson": paper2[-1]["sequenceIndex"] + 1,
            "sections": {str(section): allocations[section] for section in range(1, 13)},
            "formula": "Actual teaching sequence in scripts/curriculum/paper1.json and paper2/data/s9.json through s12.json, excluding reviews",
        },
        "paperTotals": paper_totals,
        "entries": entries,
        "sourceManifest": manifest,
    }
    args.output.write_text(json.dumps(output, indent=2, ensure_ascii=True) + "\n")
    print(json.dumps({
        "questionPapers": len(question_papers),
        "markSchemes": len(mark_schemes),
        "entries": len(entries),
        "paperMarks": paper_mark_totals,
        "lessonAllocation": allocations,
    }, indent=2))


if __name__ == "__main__":
    main()
