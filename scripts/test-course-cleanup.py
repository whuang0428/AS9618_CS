#!/usr/bin/env python3
"""Rehearse retiring Sections 1–12 materials in disposable offline course copies.

    python3 scripts/test-course-cleanup.py --list    # paths present in this checkout
    python3 scripts/test-course-cleanup.py           # two clean rebuilds, six ZIPs and formal tests
    python3 scripts/test-course-cleanup.py --tests-only
    AS9618_PLAYWRIGHT_MODULE=/path/to/playwright python3 scripts/test-course-cleanup.py

Checks the retiring files by hash without importing them. Never edits the checkout.
The optional browser checks run on the same isolated tree as the static tests.
"""
import argparse
import hashlib
import json
import os
import posixpath
import re
import runpy
import shutil
import subprocess
import sys
import tempfile
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
INPUTS = ("web", "paper2", "teacher", "scripts", "docs", "tools", "README.md", "CHAPTER_AUTHORING_GUIDE.md")
ARCHIVES = ("AS9618-CS-2027-2029-course.zip", "AS9618-CS-2027-2029-section-6.zip",
            "AS9618-CS-2027-2029-teacher.zip")
LITERAL_FILE = re.compile(r"""(?:['"]|url\(\s*)([^<>"'\\\s]{1,480}\.(?:html?|js|css|jpe?g|png|webp|svg)(?:[?#][^<>"'\\\s]*)?)(?=['"]|\s*\))""", re.I)

# A frozen path register is independent of the code and picture trees it describes.
# Reject duplicate and unsafe entries before using the register as an exclusion list.
def read_register():
    data = json.loads((ROOT / "scripts/retired-course-files.json").read_text(encoding="utf-8"))
    names = list(data["initial"]) + list(data["additional"])
    paper2 = runpy.run_path(str(ROOT / "scripts/paper2-retirement.py"))
    paper2["retirement_paths"]()  # Fail on any changed or partially removed batch.
    names.extend(paper2["retirement_register"]())
    if len(names) != len(set(names)) or any(
            Path(name).is_absolute() or ".." in Path(name).parts or
            Path(name).as_posix() != name for name in names):
        raise ValueError("Invalid retired path register")
    return set(data["initial"]), set(names)


def present(root, blocked):
    return sorted(name for name in blocked if (root / name).is_file())


def paper2_output(path):
    return (path.startswith(("teacher/paper2/", "web/course-v3/paper2-routes.json")) or
            re.match(r"web/course-v3/(section-(9|1[012])|lesson-0(49|[5-8]\d|9[0-3]))/", path))


def copy_inputs(source, target, blocked, cold=False):
    target.mkdir()
    for name in INPUTS:
        item = source / name
        for file in item.rglob("*") if item.is_dir() else [item]:
            rel = file.relative_to(source)
            if cold and paper2_output(rel.as_posix()):
                continue
            if rel.as_posix() in blocked or any(
                    part.startswith(".") or part in {"__pycache__", "node_modules"} for part in rel.parts):
                continue
            if file.is_symlink():
                raise ValueError(f"Unexpected symlink {rel}")
            if file.is_file() and file.suffix != ".pyc":
                out = target / rel
                out.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(file, out)


def check_absent(root, blocked):
    unexpected = present(root, blocked)
    if unexpected:
        raise ValueError(f"Retired files regenerated in {root.name}: {unexpected}")


def rebuild(root, blocked, scoped):
    print(f"Building {root.name} fixture...", flush=True)
    if scoped:
        before = digest(root / "scripts/course-v3-contract.json")
        for section in range(1, 13):
            subprocess.run(["node", "scripts/render-course-v3.mjs", f"--section{section}"], cwd=root, check=True)
            check_absent(root, blocked)
            if digest(root / "scripts/course-v3-contract.json") != before:
                raise ValueError(f"Scoped render changed the approved course contract: Section {section}")
    subprocess.run(["node", "scripts/render-course-v3.mjs"], cwd=root, check=True)
    for flags in ([], ["--section6"]):
        subprocess.run([sys.executable, "-B", "scripts/build-course-release.py", *flags], cwd=root, check=True)
    subprocess.run(["node", "teacher/tools/index.mjs", "--check"], cwd=root, check=True)
    subprocess.run([sys.executable, "-B", "teacher/tools/package.py"], cwd=root, check=True)
    check_absent(root, blocked)


def run_tests(root, blocked):
    # Override per-suite path variables to avoid accidentally exercising the checkout,
    # a local server or a preview folder in place of the isolated publication.
    env = {key: value for key, value in os.environ.items() if not key.startswith("AS9618_")}
    for key in ("AS9618_PLAYWRIGHT_MODULE", "AS9618_PAST_PAPER_ROOT",
                "AS9618_PAST_PAPER_PUBLIC_ROOT", "AS9618_PAST_PAPER_INSERT_ROOT"):
        if os.environ.get(key):
            env[key] = str(Path(os.environ[key]).resolve())
    env.update(PYTHONDONTWRITEBYTECODE="1", TMPDIR=str(root.parent), AS9618_BROWSER_BASE_URL="")
    files = sorted(p.relative_to(root).as_posix() for p in (root / "scripts").rglob("*")
                   if p.name.endswith((".test.mjs", ".test.cjs")) or
                   p.relative_to(root).as_posix() == "scripts/active-tests/section-8/papers.mjs")
    env["AS9618_FORMAL_PAPER2"] = "1"
    files.extend(sorted(p.relative_to(root).as_posix() for p in (root / "paper2").rglob("*.test.*")
                        if p.suffix in {".mjs", ".cjs"}))
    if not files or blocked.intersection(files):
        raise ValueError("Unexpected formal test selection")
    print(f"Running {len(files)} formal suites in {root.name}...", flush=True)
    subprocess.run(["node", "--test", "--test-reporter=tap", "--test-concurrency=4", *files], cwd=root, env=env, check=True)
    if env.get("AS9618_PLAYWRIGHT_MODULE"):
        subprocess.run(["node", "paper2/browser.mjs", "--formal"], cwd=root, env=env, check=True)
        subprocess.run(["node", "teacher/tools/verify.mjs"], cwd=root, env=env, check=True)
    check_absent(root, blocked)


class PageLinks(HTMLParser):
    def __init__(self, entry, blocked, names):
        super().__init__()
        self.entry = entry
        self.blocked = blocked
        self.names = names

    def handle_starttag(self, tag, attrs):
        for key, ref in attrs:
            if key in ("src", "href", "poster", "data-prev-page", "data-next-page") and ref:
                self.check_target(ref, html_link=True)
            if key == "srcset" and ref:
                for option in ref.split(","):
                    if option.strip():
                        self.check_target(option.split()[0], html_link=True)

    def check_target(self, ref, html_link=False):
        url = urlsplit(ref)
        if url.scheme or url.netloc or not url.path:
            return
        path = unquote(url.path)
        base = "web" if path.startswith("/") else posixpath.dirname(self.entry)
        target = posixpath.normpath(posixpath.join(base, path.lstrip("/")))
        if target in self.blocked:
            raise ValueError(f"Retired teaching target in ZIP: {self.entry} -> {ref}")
        if html_link and (path.startswith("/") or target not in self.names):
            raise ValueError(f"Unresolved offline link in ZIP: {self.entry} -> {ref}")


class CourseDirectory(HTMLParser):
    def __init__(self):
        super().__init__()
        self.chapters = []
        self.lessons = []
        self.grid_depth = 0
        self.href = None
        self.number = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        classes = attrs.get("class", "").split()
        if tag == "div" and (self.grid_depth or "section-grid" in classes):
            self.grid_depth += 1
        if tag == "a":
            self.href = attrs.get("href")
            if self.grid_depth:
                self.chapters.append(self.href)
        if tag == "span" and "course-number" in classes:
            self.number = ""

    def handle_data(self, data):
        if self.number is not None:
            self.number += data

    def handle_endtag(self, tag):
        if tag == "div" and self.grid_depth:
            self.grid_depth -= 1
        if tag == "span" and self.number is not None:
            self.lessons.append((self.number.strip(), self.href))
            self.number = None
        if tag == "a":
            self.href = None


def check_course_directory(archive):
    base = "web/course-v3"
    page = CourseDirectory()
    page.feed(archive.read(f"{base}/index.html").decode("utf-8"))
    page.close()
    lessons = json.loads(archive.read("scripts/course-v3-contract.json"))["lessons"]
    names = set(archive.namelist())

    def check_link(label, href, target):
        path, separator, fragment = target.partition("#")
        expected = posixpath.relpath(path, base) + separator + fragment
        if href != expected or path not in names:
            raise ValueError(f"Offline course directory {label}: {href!r}, expected {expected!r} with {path} in ZIP")

    if len(page.chapters) != 12:
        raise ValueError(f"Expected 12 course directory chapter links, found {len(page.chapters)}")
    for section, href in enumerate(page.chapters, 1):
        check_link(f"Section {section}", href, f"{base}/section-{section}/index.html")

    numbers = list(range(1, 94))  # Includes both review lessons, 048 and 093.
    if ([lesson["sequenceIndex"] for lesson in lessons] != numbers or
            [label for label, href in page.lessons] != [f"{n:03}" for n in numbers]):
        raise ValueError("Expected each numbered lesson 001–093, in order, in both the ZIP contract and course directory")
    for (label, href), lesson in zip(page.lessons, lessons):
        if lesson["kind"] == "teaching":
            section = lesson["section"]
            target = lesson["presentation"]
            path, _, fragment = target.partition("#")
            if (section not in range(1, 13) or path != f"{base}/section-{section}/index.html" or
                    fragment not in {unit.get("entry", unit["id"]) for unit in lesson["knowledgeUnits"]}):
                raise ValueError(f"Lesson {label} has no matching chapter presentation unit: {target!r}")
        else:
            target = lesson["route"]
            if target != f"{base}/lesson-{label}/index.html":
                raise ValueError(f"Lesson {label} has an unexpected active lesson route: {target!r}")
        check_link(f"Lesson {label}", href, target)


def inspect_archive(path, blocked, required):
    with ZipFile(path) as archive:
        names = set(archive.namelist())
        forbidden = sorted(names & blocked)
        missing = sorted(required - names)
        if forbidden or missing:
            raise ValueError(f"{path.name}: retired entries {forbidden}; missing active entries {missing}")
        if path.name == ARCHIVES[0]:
            check_course_directory(archive)
        for name in names:
            if not name.endswith((".html", ".js", ".css")):
                continue
            source = archive.read(name).decode("utf-8")
            parser = PageLinks(name, blocked, names)
            if name.endswith(".html"):
                parser.feed(source)
                parser.close()
            for ref in LITERAL_FILE.findall(source):
                parser.check_target(ref)


def digest(path):
    result = hashlib.sha256()
    with path.open("rb") as source:
        for chunk in iter(lambda: source.read(1024 * 1024), b""):
            result.update(chunk)
    return result.hexdigest()


def compare_archives(baseline, cleaned, blocked):
    lessons = {f"web/course-v3/lesson-{n:03}/index.html" for n in range(1, 94)}
    old_bookmarks = {f"web/lesson-{n:03}/index.html" for n in range(1, 152)}
    chapters = {f"web/course-v3/section-{n}/index.html" for n in range(1, 13)}
    remaining = {"web/course-v3/paper2-routes.json",
                 "web/assessments/figures/logic-sectionCheck.svg", "web/course-v3/section-1/models.js"}
    checks = {f"web/course-v3/section-{n}/checks.html" for n in range(1, 13)}
    for directory in ("section-9", "section-10", "section-11", "section-12", "lesson-093"):
        remaining.update(f"web/course-v3/{directory}/{name}" for name in (
            "checks.html", "pages.json", "support.json", "segments.json", "deck.css", "deck.js", "labs.css", "labs.js"))
    full = lessons | old_bookmarks | chapters | remaining | checks | {
        f"web/course-v3/section-2/unit-{n:02}/index.html" for n in range(1, 9)}
    chapter7 = "web/course-v3/section-7"
    full.update(f"{chapter7}/lessons/lesson-{n:03}/index.html" for n in range(38, 42))
    full.update(f"{chapter7}/{file}" for file in (
        "book.js", "ethics.css", "ownership.css", "recognition.css", "impacts.css", "reading/lesson.css",
        "reading/index.html", "reading/reading.css", "reading/reading.js", "papers/sources.json",
        "media/reading-assistant-scene.png", "media/reception.svg", "media/notice.wav",
        "media/waves.js", "media/command.wav", "media/exit.wav", "media/type.wav"))
    chapter8 = "web/course-v3/section-8"
    full.update(f"{chapter8}/reading/lesson-{n:03}/index.html" for n in range(42, 48))
    full.update(f"{chapter8}/{file}" for file in (
        "reading/labs.html", "reading/labs.js", "reading/models.js", "papers/sources.json",
        "workbench/index.html", "workbench/LICENSE", "workbench/pglite.js", "workbench/engine.js"))
    full.update(f"web/course-v3/section-9/{file}" for file in (
        "classroom.css", "control.css", "design.css", "desk.css", "lesson.js", "control.js",
        "desk.js", "bridge.js", "design.js", "viewer.js"))
    full.update(f"web/course-v3/section-{n}/papers/sources.json" for n in (4, 5))
    # Include images and scripts selected dynamically, even if an entry was
    # accidentally left out of both the source and the rebuilt contract.
    full.update(path.relative_to(baseline).as_posix() for path in (baseline / chapter8).rglob("*")
                if path.is_file() and path.suffix in {".html", ".js", ".css", ".png"})
    single = {"index.html", "web/course-v3/section-6/checks.html", "web/course-v3/section-6/index.html", "web/course-v3/section-6/presentation.html",
              *(f"web/course-v3/lesson-{n:03}/index.html" for n in range(33, 38)),
              *(f"web/lesson-{n:03}/index.html" for n in range(31, 35))}
    staff = {"teacher/index.html", "teacher/course-data.js", "teacher/paper2/index.html",
             "teacher/paper2/data.js", "teacher/paper2/app.js", "teacher/paper2/p2.css"}
    for name, required in zip(ARCHIVES, (full, single, full | staff)):
        original, stripped = (folder / "dist" / name for folder in (baseline, cleaned))
        inspect_archive(stripped, blocked, required)
        expected, actual = digest(original), digest(stripped)
        if actual != expected:
            with ZipFile(original) as a, ZipFile(stripped) as b:
                a_names, b_names = set(a.namelist()), set(b.namelist())
                changed = sorted(n for n in a_names & b_names if a.read(n) != b.read(n))
            raise ValueError(f"{name} differs: removed {sorted(a_names - b_names)}, "
                             f"added {sorted(b_names - a_names)}, changed {changed}")
        print(f"{name} matches byte for byte: {actual}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    modes = parser.add_mutually_exclusive_group()
    modes.add_argument("--list", action="store_true", help="list all retired paths still present")
    modes.add_argument("--initial-list", action="store_true", help="list only the original batch still present")
    modes.add_argument("--tests-only", action="store_true", help="test a clean copy without a rendering pass")
    args = parser.parse_args()
    initial, blocked = read_register()
    if args.list or args.initial_list:
        for name in present(ROOT, initial if args.initial_list else blocked):
            print(name)
        return
    with tempfile.TemporaryDirectory(prefix="as9618-cleanup-") as temporary:
        baseline, cleaned = (Path(temporary).resolve() / name for name in ("full", "scoped-and-full"))
        copy_inputs(ROOT, cleaned, blocked)
        check_absent(cleaned, blocked)
        if not args.tests_only:
            # Independently reconstruct Paper 2 without any existing decks or teacher output.
            copy_inputs(ROOT, baseline, blocked, cold=True)
            rebuild(baseline, blocked, scoped=False)
            rebuild(cleaned, blocked, scoped=True)
            compare_archives(baseline, cleaned, blocked)
        run_tests(cleaned, blocked)
        print(f"Cleanup rehearsal passed with {len(blocked)} paths physically excluded.")


if __name__ == "__main__":
    main()
