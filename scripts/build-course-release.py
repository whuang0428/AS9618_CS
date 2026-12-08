#!/usr/bin/env python3
"""Build a deterministic offline release for the single active course surface."""

from __future__ import annotations

import hashlib
import html
import json
import os
import re
import subprocess
import sys
import zipfile
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit


ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
ARCHIVE = DIST / "AS9618-CS-2027-2029-course.zip"
SIDECAR = ARCHIVE.with_suffix(".zip.sha256")


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def add_tree(files: set[Path], directory: Path) -> None:
    if directory.exists():
        files.update(path for path in directory.rglob("*") if path.is_file())


def release_bytes(path: Path) -> bytes:
    content = path.read_bytes()
    if path.suffix != ".html":
        return content

    def explicit_index(match: re.Match[str]) -> str:
        prefix, href, quote = match.groups()
        url = urlsplit(href)
        if url.scheme or url.netloc or not url.path.endswith("/"):
            return match.group(0)
        return prefix + url._replace(path=url.path + "index.html").geturl() + quote

    # Direct file browsing does not resolve directory links to index.html.
    # Rewrite only the packaged HTML, including older bookmark redirects.
    html = content.decode("utf-8")
    for pattern in (r'(\bhref=")([^"]+)(")', r'(\bcontent="\d+;\s*url=)([^"]+)(")'):
        html = re.sub(pattern, explicit_index, html)
    return html.encode("utf-8")


def local_web_reference(source: Path, value: str) -> Path | None:
    """Resolve only local references and refuse paths outside the public tree."""
    url = urlsplit(value)
    if url.scheme or url.netloc or not url.path:
        return None
    web = (ROOT / "web").resolve()
    path = unquote(url.path)
    target = (web / path.lstrip("/") if path.startswith("/") else source.parent / path).resolve()
    if not target.is_relative_to(web):
        raise ValueError(f"Local reference leaves web: {source.name}: {value}")
    if path.endswith("/") or target.is_dir():
        target = (target / "index.html").resolve()
    return target


class Section6Dependencies(HTMLParser):
    def __init__(self, source: Path, documents: set[Path]) -> None:
        super().__init__(convert_charrefs=False)
        self.source = source
        self.documents = documents
        self.files: set[Path] = set()

    def handle_starttag(self, tag: str, attributes: list[tuple[str, str | None]]) -> None:
        attrs = dict(attributes)
        values = []
        if attrs.get("src"):
            values.append(attrs["src"])
        if tag in ("link", "image", "a") and attrs.get("href"):
            values.append(attrs["href"])
        if tag == "image" and attrs.get("xlink:href"):
            values.append(attrs["xlink:href"])
        if attrs.get("srcset"):
            values.extend(part.strip().split()[0] for part in attrs["srcset"].split(",") if part.strip())
        for value in values:
            try:
                target = local_web_reference(self.source, value)
            except ValueError:
                if tag == "a":
                    continue  # It will become non-linked text in the package.
                raise
            if target is None:
                continue
            if tag == "a" and target.suffix.lower() in (".html", ".htm") and target not in self.documents:
                continue
            self.files.add(target)

    handle_startendtag = handle_starttag


def section6_files(documents: set[Path], registered_extracts: set[Path]) -> set[Path]:
    files: set[Path] = set()
    queue = list(documents)
    while queue:
        source = queue.pop()
        if source in files:
            continue
        if not source.is_relative_to((ROOT / "web").resolve()) or not source.is_file():
            raise ValueError(f"Missing or unsafe S6 release dependency: {source}")
        if source.suffix.lower() == ".pdf" or ("past-paper" in source.parent.name and source not in registered_extracts):
            raise ValueError(f"Unregistered S6 source material: {source}")
        files.add(source)
        dependencies: set[Path] = set()
        if source.suffix == ".html":
            parser = Section6Dependencies(source, documents)
            parser.feed(source.read_text(encoding="utf-8"))
            dependencies = parser.files
        elif source.suffix == ".css":
            content = source.read_text(encoding="utf-8")
            refs = re.findall(r"url\(\s*['\"]?([^'\")]+)['\"]?\s*\)", content)
            refs += re.findall(r"@import\s+['\"]([^'\"]+)['\"]", content)
            dependencies = {target for value in refs if (target := local_web_reference(source, value.strip())) is not None}
        elif source.suffix in (".js", ".mjs"):
            content = source.read_text(encoding="utf-8")
            refs = re.findall(r"(?:\bfrom\s*|\bimport\s*\(?\s*)['\"](\.{1,2}/[^'\"]+)['\"]", content)
            refs += re.findall(r"new\s+URL\(\s*['\"](\.{1,2}/[^'\"]+)['\"]\s*,\s*import\.meta\.url", content)
            dependencies = {target for value in refs if (target := local_web_reference(source, value)) is not None}
        queue.extend(dependencies - files)
    return files


class Section6Html(HTMLParser):
    """Change package navigation only; retain source text and external citations."""
    def __init__(self, source: Path, files: set[Path]) -> None:
        super().__init__(convert_charrefs=False)
        self.source, self.files = source, files
        self.output: list[str] = []
        self.anchors: list[str] = []

    def handle_starttag(self, tag: str, attributes: list[tuple[str, str | None]]) -> None:
        attrs = dict(attributes)
        original_attrs = dict(attrs)
        converted = tag
        if tag == "a" and attrs.get("href"):
            value = attrs["href"]
            url = urlsplit(value)
            if not url.scheme and not url.netloc and url.path:
                try:
                    target = local_web_reference(self.source, value)
                except ValueError:
                    target = None
                if target not in self.files:
                    converted = "span"
                    attrs = {name: val for name, val in attrs.items() if name not in ("href", "target", "rel", "download")}
                    attrs["class"] = (attrs.get("class", "") + " offline-unavailable").strip()
                    attrs["aria-disabled"] = "true"
                    attrs["title"] = "Available in the complete course; this offline package contains Section 6 only."
            self.anchors.append(converted)
        elif tag == "a":
            self.anchors.append(tag)
        for name in ("href", "src", "xlink:href"):
            value = attrs.get(name)
            if not value:
                continue
            url = urlsplit(value)
            if url.scheme or url.netloc or not url.path:
                continue
            try:
                target = local_web_reference(self.source, value)
            except ValueError:
                continue
            if target in self.files:
                path = os.path.relpath(target, self.source.parent).replace(os.sep, "/")
                attrs[name] = url._replace(path=path).geturl()
        if converted == tag and attrs == original_attrs:
            self.output.append(self.get_starttag_text())
        else:
            rendered = "".join(f" {name}" if value is None else f' {name}="{html.escape(value, quote=True)}"' for name, value in attrs.items())
            self.output.append(f"<{converted}{rendered}>")

    def handle_startendtag(self, tag: str, attributes: list[tuple[str, str | None]]) -> None:
        self.handle_starttag(tag, attributes)
        if not self.output[-1].endswith("/>"):
            self.output[-1] = self.output[-1][:-1] + "/>"

    def handle_endtag(self, tag: str) -> None:
        self.output.append(f"</{self.anchors.pop() if tag == 'a' and self.anchors else tag}>")

    def handle_data(self, data: str) -> None:
        self.output.append(data)

    def handle_entityref(self, name: str) -> None:
        self.output.append(f"&{name};")

    def handle_charref(self, name: str) -> None:
        self.output.append(f"&#{name};")

    def handle_comment(self, data: str) -> None:
        self.output.append(f"<!--{data}-->")

    def handle_decl(self, decl: str) -> None:
        self.output.append(f"<!{decl}>")


def build_section6() -> None:
    helper = ROOT / "scripts/course-v3-section6-release-sources.mjs"
    result = subprocess.run(["node", str(helper)], cwd=ROOT, check=True, capture_output=True, text=True)
    evidence = json.loads(result.stdout)
    registered = {
        (ROOT / "web" / extract["asset"].lstrip("/")).resolve()
        for question in evidence["questions"]
        for extract in question["qp"]["extracts"] + question["ms"]["extracts"] + question.get("inserts", [])
    }
    documents = {(ROOT / "web/course-v3/section-6" / name).resolve() for name in ("index.html", "presentation.html")}
    documents.update((ROOT / lesson["route"]).resolve() for lesson in evidence["lessons"])
    files = section6_files(documents, registered)
    if not registered.issubset(files):
        raise ValueError("S6 package is missing a registered question or mark-scheme extract.")
    packaged: dict[str, bytes] = {}
    for source in sorted(files):
        content = source.read_bytes()
        if source.suffix == ".html":
            parser = Section6Html(source, files)
            parser.feed(content.decode("utf-8"))
            content = "".join(parser.output).encode("utf-8")
        packaged[source.relative_to(ROOT).as_posix()] = content
    packaged["section-6-source-manifest.json"] = (json.dumps(evidence, ensure_ascii=False, indent=2) + "\n").encode("utf-8")
    packaged["index.html"] = b'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Section 6 offline presentation</title><style>body{max-width:760px;margin:10vh auto;padding:24px;font:18px/1.65 system-ui;color:#163044;background:#f4f8f4}a{color:#146576}h1{line-height:1.2}small{display:block;margin-top:30px}</style></head><body><h1>Section 6<br>Security, privacy and data integrity</h1><p><a href="web/course-v3/section-6/presentation.html">Open the interactive presentation &#8594;</a></p><p><a href="web/course-v3/section-6/index.html">Open the chapter contents</a></p><p>This package contains Section 6 only: the continuous presentation, five lessons, experiments and their local resources. Links to other course chapters appear as non-linked text. Original external source references remain available when connected to the internet.</p><small>Extract all files before opening this page. The original questions and mark schemes retain their reviewed image bytes. Their source metadata is recorded in section-6-source-manifest.json.</small></body></html>'''
    manifest = {"schemaVersion": 2, "release": "AS9618-CS-2027-2029-section-6", "scope": "Section 6 only", "coursePageCount": 5,
                "files": [{"path": name, "sha256": hashlib.sha256(content).hexdigest(), "bytes": len(content)} for name, content in sorted(packaged.items())]}
    packaged["release-manifest.json"] = (json.dumps(manifest, indent=2) + "\n").encode("utf-8")
    archive_path = DIST / "AS9618-CS-2027-2029-section-6.zip"
    DIST.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(archive_path, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for name, content in sorted(packaged.items()):
            info = zipfile.ZipInfo(name, date_time=(2026, 9, 1, 0, 0, 0))
            info.external_attr = 0o644 << 16
            archive.writestr(info, content, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
    digest = sha256(archive_path)
    archive_path.with_suffix(".zip.sha256").write_text(f"{digest}  {archive_path.name}\n", encoding="utf-8")
    print(json.dumps({"archive": str(archive_path), "scope": evidence["scope"], "questions": len(evidence["questions"]), "sha256": digest, "files": len(packaged), "bytes": archive_path.stat().st_size}, indent=2))


def main() -> None:
    contract = json.loads((ROOT / "scripts/course-v3-contract.json").read_text(encoding="utf-8"))
    source_manifest_path = ROOT / "scripts/past-paper-source-manifest.json"
    source_manifest = json.loads(source_manifest_path.read_text(encoding="utf-8"))
    crop_specs = json.loads((ROOT / "scripts/past-paper-extracts.json").read_text(encoding="utf-8"))
    registered_extracts: dict[Path, str] = {}
    source_ids = set()
    for question in source_manifest["questions"]:
        source_ids.add(question["id"])
        spec = {k: crop_specs[question["id"]][k] for k in ("qp", "ms", "insert") if k in crop_specs[question["id"]]}
        spec_hash = hashlib.sha256(json.dumps(spec, sort_keys=True, separators=(",", ":")).encode()).hexdigest()
        if question["extractReview"].get("cropSpecSha256") != spec_hash:
            raise SystemExit(f"Crop changed since visual review: {question['id']}")
        if question["sourceType"] != "past-paper" or question["extractReview"].get("status") != "verified":
            raise SystemExit(f"Unverified past-paper source: {question['id']}")
        for kind in ("qp", "ms"):
            if not question[kind]["extracts"]:
                raise SystemExit(f"Missing official {kind} content: {question['id']}")
        for extract in question["qp"]["extracts"] + question["ms"]["extracts"] + question.get("inserts", []):
            asset_path = ROOT / "web" / extract["asset"].lstrip("/")
            if not asset_path.is_file() or sha256(asset_path) != extract["sha256"]:
                raise SystemExit(f"Changed or missing official extract: {extract['asset']}")
            registered_extracts[asset_path] = extract["sha256"]
    course_source_ids = {q["id"] for lesson in contract["lessons"] for q in lesson["pastPaperQuestions"]}
    if course_source_ids != source_ids:
        raise SystemExit("Course and source manifest disagree on the selected past-paper questions.")
    files: set[Path] = {
        ROOT / "README.md",
        ROOT / "course-v3-map.md",
        ROOT / "web/index.html",
        ROOT / "web/course-v3/index.html",
        ROOT / "web/course-v3/course.css",
        ROOT / "web/course-v3/course.js",
        ROOT / "web/course-v3/section-6/presentation.html",
        ROOT / "web/academic-theme.css",
        ROOT / "web/course-v2.css",
        ROOT / "web/stage7-accessibility.css",
        ROOT / "web/stage7-accessibility.js",
        ROOT / "scripts/course-v3-contract.json",
        ROOT / "scripts/course-v2-migration.json",
        source_manifest_path,
    }
    add_tree(files, ROOT / "web/assessments")
    add_tree(files, ROOT / "web/resources")
    # The presentation reuses the S6 models, experiments and teaching styles.
    # Include the chapter runtimes as well as the new presentation controller.
    for extension in ("js", "css"):
        files.update((ROOT / "web/course-v3").glob(f"section6*.{extension}"))
    for section in range(1, 13):
        files.add(ROOT / "web/course-v3" / f"section-{section}" / "index.html")
    for lesson in contract["lessons"]:
        if lesson["section"] == 2:
            unit = lesson["lessonKey"].rsplit("L", 1)[1]
            files.add(ROOT / "web/course-v3/section-2" / f"unit-{unit}" / "index.html")
    for lesson in range(1, 94):
        files.add(ROOT / "web/course-v3" / f"lesson-{lesson:03d}" / "index.html")
    for lesson in range(1, 152):
        files.add(ROOT / "web" / f"lesson-{lesson:03d}" / "index.html")
    for asset in contract["assets"]:
        files.add(ROOT / asset["path"])

    missing = sorted(str(path.relative_to(ROOT)) for path in files if not path.is_file())
    if missing:
        raise SystemExit(f"Release inputs are missing: {missing}")
    forbidden = [path for path in files if (path.suffix.lower() == ".pdf" or "past-paper" in path.parent.name) and path not in registered_extracts]
    if forbidden:
        raise SystemExit(f"Unregistered source material entered release: {forbidden}")

    manifest_files = []
    for path in sorted(files):
        content = release_bytes(path)
        manifest_files.append({
            "path": path.relative_to(ROOT).as_posix(),
            "sha256": hashlib.sha256(content).hexdigest(),
            "bytes": len(content),
        })

    manifest = {
        "schemaVersion": 2,
        "release": "AS9618-CS-2027-2029-course",
        "coursePageCount": 93,
        "teachingUnitCount": sum(
            len(lesson["knowledgeUnits"])
            for lesson in contract["lessons"]
            if lesson["kind"] == "teaching"
        ),
        "legacyCompatibilityCount": 151,
        "files": manifest_files,
    }
    manifest_bytes = (json.dumps(manifest, indent=2) + "\n").encode("utf-8")

    DIST.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(ARCHIVE, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for source in sorted(files):
            info = zipfile.ZipInfo(source.relative_to(ROOT).as_posix(), date_time=(2026, 9, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            archive.writestr(info, release_bytes(source), compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
        manifest_info = zipfile.ZipInfo("release-manifest.json", date_time=(2026, 9, 1, 0, 0, 0))
        manifest_info.compress_type = zipfile.ZIP_DEFLATED
        manifest_info.external_attr = 0o644 << 16
        archive.writestr(manifest_info, manifest_bytes, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)

    digest = sha256(ARCHIVE)
    SIDECAR.write_text(f"{digest}  {ARCHIVE.name}\n", encoding="utf-8")
    print(json.dumps({"archive": str(ARCHIVE), "sha256": digest, "files": len(files) + 1, "bytes": ARCHIVE.stat().st_size}, indent=2))


if __name__ == "__main__":
    if sys.argv[1:] == ["--section6"]:
        build_section6()
    elif sys.argv[1:]:
        raise SystemExit("Usage: build-course-release.py [--section6]")
    else:
        main()
