# AS9618 Computer Science 2027–2029 — visual teaching course

This repository contains an AS Level-only course for Cambridge International Computer Science 9618, syllabus years 2027–2029.

The active curriculum contains 91 teaching lessons and two integrated reviews in official Sections 1–12 order. Lesson numbers are content units, not fixed-duration promises. Every page is designed both for direct classroom explanation and independent study.

Official qualification page: <https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-international-as-and-a-level-computer-science-9618/>

## Active course design

- Target: AS Level only.
- The 93 numbered routes cover 91 teaching lessons and two integrated reviews.
- Sequence: Cambridge syllabus Sections 1-12.
- Follow the section contents for the teaching order. Open individual lessons and exercises by their stable links.
- Materials: each teaching unit explains one coherent concept. Visuals, methods and worked examples are used where they clarify that concept; unrelated syllabus terms must not be bundled into the same core explanation.
- Practice: select questions for distinct learning purposes and map each to its relevant objectives. There is no minimum question count per lesson and no requirement to turn every objective into a separate written question. Questions show command words and marks; answers start collapsed.
- Assessment Bank: 12 cumulative section checks and two original 75-mark paper mocks.
- Coverage: the [teaching and assessment index](docs/knowledge-coverage.tsv) maps 431 teaching objectives to 121 groups of AS syllabus requirements.
- Exam language: Cambridge pseudocode is the standard; Java is supporting material only.
- Official content: public course pages display the complete selected Cambridge question parts and corresponding official mark schemes, including required context and diagrams. Verified source extracts remain unchanged; teacher answers and interpretations are separately labelled. Source links supplement the displayed content.

`web/index.html` is the student gateway. It links to the 93-lesson course, Assessment Bank and Resources. The `web/lesson-*` compatibility entries preserve older incoming links without defining current lesson content. The older `web/course-v3/section-2/unit-*` entries open the corresponding topics in the approved Communication presentation.

The [classroom visual review](docs/classroom-visual-review.md) links to a worked example in each section, including hardware layouts, input and output traces, and comparisons on a common scale.

## Teaching a lesson

Open **Contents** in any of the eight Paper 1 presentations and select **Independent checks**. The 68 English questions cover Lessons 001–047. Students can print a worksheet or revisit the linked teaching screen after writing an answer. Keep the [teacher guide](teacher/index.html), [review](teacher/REVIEW.md) and [retirement list](teacher/deletion-review.tsv) private. None belongs in the public web tree.

[Section 6 · Security, privacy and data integrity](web/course-v3/section-6/index.html) opens the 81-slide presentation. The Contents menu links directly to 23 summaries and to the five supplementary reading lessons. Arrow keys and the Next button advance the current demonstration. For independent questions, **Reveal marking points** opens the marking guidance before **Show sample answer**.

The Section 6 image viewer includes the ClamTk screenshot and an original simulated scan report. Read the figure labels before comparing a control with the evidence it provides.

Use the two preset sign-ins to distinguish authentication from access rights. In the signature demonstration, follow the same dock instruction through signing and verification.

The Contents menu opens the [20-mark security checkpoint](web/course-v3/section-6/checkpoints.html#security) and [17-mark integrity checkpoint](web/course-v3/section-6/checkpoints.html#integrity). Each question has its original extracts and two separate teacher reveals. Print the selected checkpoint for a blank student copy. The two-mark security exit ticket is scored separately.

Build the chapter-only offline package with `python3 scripts/build-course-release.py --section6`. Extract `dist/AS9618-CS-2027-2029-section-6.zip` and open its `index.html`. The first link opens the approved presentation with topic summaries, experiments and 17 exam selections. The second opens the script-free reading and print edition of Lessons 033–037. The matching `.zip.sha256` verifies the download. The archive contains the reviewed QP/MS extracts, their source register and the earlier lesson bookmark routes.

For the Paper 1 integrated review, use **Teach one unit** to show one explanation at a time, then switch to its related practice or exam questions. **Show whole lesson** restores the complete page. Answers close when switching units or stages. Use the two print buttons to print Practice and past-paper questions either without answers or with the teacher explanations and official schemes; closing the print dialog restores the previous answer states. The full lesson remains available when JavaScript is disabled.

The optional dependency-based route in [Practical labs](web/resources/practical-labs/index.html#learning-route) introduces variables, conditions and loops before array algorithms while retaining official syllabus order in the main course. Five Java 17 labs provide downloadable, complete starter programs and separate solutions, prediction/run/amend tasks, expected outputs and deliberate fault investigations. Each lab states the difference between supporting Java syntax and Cambridge pseudocode.

Start with the lesson objectives, then teach each knowledge unit in order. Comparisons use tables, processes use numbered steps, and programming topics use complete code and traces. Students then answer questions whose Cambridge command word and marks are explicit before checking separate marking points. S2 includes classroom checkpoints, model-selection and subnetting examples, and collapsed answers for both Practice and past-paper tasks. In S3, each press of Next advances one step of the Hardware presentation.

[Section 1 · Information representation](web/course-v3/section-1/index.html) opens the approved 110-slide classroom presentation. Use the arrow keys or Next to work through explanations and predictions. Contents → Summaries only opens the exam summaries. The bitmap and sound experiments show what changes when one setting changes. On a practice screen, the teacher can reveal marking points and then a sample answer.

The presentation lives in `web/course-v3/section-1/`. Its six lesson entry points (001–006) and bookmarks lead into the relevant teaching or paper screen. The [teacher review](docs/section-1-classroom-review.md) maps the syllabus to the slides and identifies the sources for the 18 paper groups. The [authoring guide](CHAPTER_AUTHORING_GUIDE.md) describes how to prepare further chapters for review.

[Section 4 · Processor Fundamentals](web/course-v3/section-4/index.html) opens the approved 109-slide presentation. Lessons 021–027 and earlier bookmarks open the corresponding topics. Use Next or the arrow keys to follow each instruction, bus transfer or clock cycle. Scalar and vector operations share one display. Contents → Summaries only lists the 13 answer-writing summaries. Teachers reveal marking points and sample answers separately for 32 past-paper groups (85 marks) and 10 classroom tasks. See the [teacher review](docs/section-4-classroom-review.md) and [question sources](docs/section-4-source-review.md).

[Section 5 · System Software](web/course-v3/section-5/index.html) opens the approved 74-slide presentation for Lessons 028–032. The step-by-step demonstrations include a side-by-side disk read, a shared DLL update and a debugger with variable, watch and console views. Contents → Summaries only opens 12 summaries, including the five operating system management tasks. Teachers reveal marking points and then a sample answer for 14 past-paper groups (47 marks) and 11 original tasks. See the [classroom review](docs/section-5-classroom-review.md) and [question sources](docs/section-5-source-review.md).

Section 6 includes 17 past-paper groups (55 marks) and 11 teacher-written tasks. Use [Type check](web/course-v3/section-6/index.html#type-check) to contrast type, format and range, then ask the [transfer question](web/course-v3/section-6/index.html#type-transfer). The signed-message, firewall, parity and checksum demonstrations keep comparable inputs and results visible. Lessons 033–037 open at their chapter topics. [Reading and print](web/course-v3/section-6/reading.html) includes the worked steps, original questions and additional written practice. See the [classroom review](docs/section-6-classroom-review.md) and [source review](docs/section-6-source-review.md).

[Section 7 · Ethics and ownership](web/course-v3/section-7/index.html) opens the 78-slide presentation. Lessons 038–041 start with professional ethics, a patient-record error, copyright and AI. Use **Contents → Summaries only** for 15 summaries. In the 17 past-paper groups (55 marks) and nine teacher-written tasks (33 marks), reveal the marking points before showing the sample answer. The nine [optional readings](web/course-v3/section-7/reading/index.html) open separately. The [supplementary lessons](web/course-v3/section-7/lessons/lesson-038/index.html?view=reading) retain the first topic’s Chinese reading help, the original classroom exercises and printing. See the [classroom review](docs/section-7-classroom-review.md) and [source audit](docs/section-7-source-review.md).

[Section 8 · Databases](web/course-v3/section-8/index.html) opens the approved 149-slide course. Lessons 042–047 start at their respective slides. Follow the library’s five related tables from flat-file repetition through keys, relationships, the DBMS and SQL. Compare the same shop order before and after each normalisation step. **Contents → Summaries only** opens 18 summaries. Three checkpoints cover 16 past-paper parts worth 51 marks, followed by four optional parts worth 17 marks. The deck also includes 13 teacher-written tasks. Reveal the marking points before the sample answer.

Copy the whole `web/course-v3/section-8/` directory and open `index.html` in Chrome. The six reading lessons, eight experiments, question extracts and [Library DBMS](web/course-v3/section-8/workbench/index.html) all run offline. The workbench executes SQL in PostgreSQL via the bundled PGlite engine. The published chapter uses a separate browser workspace from the preview and earlier lessons. Backups stay in that workspace. If storage is unavailable, the workbench reports temporary mode. User switching is a classroom demonstration. The reading lessons also support printing and reading without JavaScript.

Paper 2 covers [algorithm design](web/course-v3/section-9/index.html), [data structures](web/course-v3/section-10/index.html), [programming](web/course-v3/section-11/index.html), [software development](web/course-v3/section-12/index.html) and [integrated review 093](web/course-v3/lesson-093/index.html). Use **C** for Contents, the arrow keys to step through a worked solution and **Extras** for follow-up practice. Use **Full reading** for continuous study. A section follows prerequisite order, so a topic can appear before one with an earlier lesson number.

For a first demonstration, open [Abstraction](web/course-v3/section-9/index.html#s9-u01). Apply the filter, justify the two retained fields, then use the next screen for E067. For a programming task, [Bubble sort](web/course-v3/section-10/index.html#booking-bubble-pass) connects adjacent comparisons to a paired swap and the independent exam task. Open the [Chinese teaching guide](teacher/paper2/index.html) separately for the board plan, marking criteria and printable notes. Keep the complete course directory together when working offline. E086 uses one set of images shared between Sections 9 and 11.
[Section 2 · Communication](web/course-v3/section-2/index.html) is the approved 121-slide presentation. Its seven teaching units include 19 answer-writing summaries, seven experiments, 26 past-paper screens and 13 teacher-written tasks. Step through a switch learning a MAC address, compare dial-up and dedicated lines, or read a receiver’s buffer as the arrival rate changes. Teachers reveal marking points and sample answers separately.

The formal chapter includes its scripts, styles, photographs and original QP/MS extracts for offline presentation. Lessons 007–014 and the earlier unit addresses open their topics in this chapter. The [classroom review](docs/section-2-classroom-review.md) maps the syllabus to teaching and practice, and records the question sources and browser checks.

[Section 3 · Hardware](web/course-v3/section-3/index.html) opens the approved 101-slide presentation. Its six teaching units include 17 answer-writing summaries, 21 past-paper groups (72 marks) and 15 teacher-written tasks. Students can trace a flash write and readback, compare two buffer capacities, follow the feedback that holds an SRAM bit, and trace logic gates into a truth table. Questions open with their answers hidden. Teachers reveal marking points and sample answers separately.

Lessons 015–020 and their earlier bookmarks open the corresponding topics in the chapter. The presentation, diagrams and question extracts are stored together for offline use. The [Section 3 classroom review](docs/section-3-classroom-review.md) maps syllabus objectives to teaching steps and records the sources of the selected questions.

Shared navigation and presentation resources are in `scripts/shared/`. Paper 2 uses the player in `paper2/player/`.

See the [media register](teacher/media.md) for the sources, classroom use and limitations of the current images and sound clips.

## Repository structure

- `course-v3-map.md`: official-order allocation and the complete 93-lesson sequence.
- `web/course-v3/`: active visual course, section indexes and lesson navigation.
- `scripts/active-course.mjs` reads the English presentations in `web/course-v3/section-1/` through `section-8/`. The independent objectives, sources, redirects, worksheet prompts and review inputs are in `scripts/curriculum/`.
- `paper2/course.mjs` registers Lessons 049–093 and generates the decks, worksheets, compatibility routes and Chinese Paper 2 guide. See the [authoring notes](paper2/README.md).
- `scripts/course-v3-section2-deck-contract.mjs` maps the formal Communication slides to course objectives. The Section 2 redirect module maintains the earlier lesson and unit links.
- `scripts/course-v3-section4-deck-contract.mjs` maps the Processor Fundamentals slides to the course objectives. The Section 4 redirect and paper modules maintain the original bookmarks and verified extracts.
- `scripts/course-v3-section3-deck-contract.mjs` maps the Hardware presentation, including gate-level evidence in E028.
- `scripts/course-v3-section5-deck-contract.mjs` maps the System Software slides and practice to the course objectives. The Section 5 redirect and paper modules preserve earlier lesson bookmarks and record the verified extracts.
- `scripts/course-v3-section6-deck-contract.mjs` registers the current slides and local assets. The supplementary reading uses the chapter image captions and `scripts/curriculum/written-practice.json`.
- `scripts/course-v3-section7-deck-contract.mjs` maps the approved slides, questions and assets to course objectives. `course-v3-section7-redirects.mjs` resolves earlier lesson and topic bookmarks. `scripts/active-reading7.mjs` builds printable reading pages from the approved examples.
- `scripts/course-v3-section8-deck-contract.mjs` maps the approved database slides, workbook tasks and question extracts. `scripts/course-v3-section8-redirects.mjs` resolves bookmarks. The separate Paper 1 review in Lesson 048 uses `scripts/curriculum/review-48.json`.
- `scripts/course-v3-contract.json`: generated objective/material/practice ownership contract.
- `scripts/course-v3-section-anchor-assets.json`: section-anchor asset and SHA-256 manifest.
- `scripts/assessment-bank-contract.json`: Assessment Bank source for sets without a dedicated authoring module; Section 4 uses `active-assessment4.mjs`. The renderer also refreshes the authored S1–S7 sections and their selected Paper 1 questions in `assessments/assessment-bank.md` from this source.
- `scripts/question-bank-contract.json`: original question metadata and semantic fingerprints.
- `scripts/past-paper-frequency-contract.json`: frequency metadata for 36 papers and 36 mark schemes.
- `docs/practice-past-paper-review-20260915/selection-registry.json` and the ten insert PDFs in that directory: verified selection identities and original insert inputs required for past-paper generation.
- `scripts/course-v2-migration.json`: compatibility-route mapping.
- `dist/`: reproducible ZIP and SHA-256 outputs; ignored by Git.

## Syllabus and marking evidence

The review uses the [2027–2029 syllabus, Version 3, pp. 14–31](https://www.cambridgeinternational.org/Images/721397-2027-2029-syllabus.pdf#page=14), its [October 2026 update](https://www.cambridgeinternational.org/Images/747147-2027-2029-syllabus-update.pdf) and the [pseudocode guide](https://www.cambridgeinternational.org/Images/721401-2027-2029-pseudocode-guide.pdf). The AS subject content matches the same pages of the local Version 2 after whitespace normalisation. The IDs below are local teaching identifiers.

- [Coverage checklist](scripts/curriculum/coverage-review.tsv) records the page, objective count and terms to find during teaching. A comma separates checks and a vertical bar separates accepted alternatives. The checks include named syllabus content and selected alternatives accepted by mark schemes.
- [Teaching and assessment index](docs/knowledge-coverage.tsv) gives each objective's first lesson and screen, associated practice, selected classroom papers and assessment questions. A full render refreshes the index. A blank paper cell means no classroom extract is mapped to this objective.
- [Question review](scripts/curriculum/past-paper-review.tsv) locates 531 Paper 1 and 384 Paper 2 parts in 36 question papers and 36 mark schemes from May/June (S) and October/November (W), 2023–2025. The question page is where its mark total appears. The first tag counts towards frequency once. Later tags identify overlapping skills. The 2022 extract used in Section 5 remains outside these totals.
- [Mark scheme review](scripts/curriculum/mark-scheme-review.tsv) maps each of those 915 parts plus the 2022 classroom extract to the scoring criteria and teaching anchors. The [offline teacher lookup](teacher/index.html#marking) lets you search by question or skill and open each explanation. Each row groups related cells, steps and alternatives. The number of groups is independent of the mark cap. Run `node --test scripts/active-syllabus.test.mjs` to check the register and the order of instruction for the 260 selected parts. After editing this table, refresh the lookup with `node teacher/tools/index.mjs`.
- Six groups have no separate tag in this sample. The course checks internet vs WWW (S2.13), assembly vs machine code (S4.09), protecting both systems and data (S6.02), the roles of SQL, DDL and DML (S8.07), algorithms as defined steps (S9.03) and the definition of an ADT (S10.08) independently.

For example, syllabus 6.2 lists seven validation methods. The mark schemes for 9618/13 May/June 2023 Q4(d)(i) and 9618/12 May/June 2023 Q2(c)(i) also accept a field-specific type check. The [Section 6 review](docs/section-6-classroom-review.md) links the examples to teaching and practice. Each chapter has a corresponding review in `docs/section-N-classroom-review.md`.

After changing teaching or assessment material, run `node scripts/render-course-v3.mjs` and `node --test scripts/active-syllabus.test.mjs scripts/active-pedagogy.test.mjs`. Set `AS9618_PLAYWRIGHT_MODULE` for the offline check of visible explanations before questions. Term checks can flag gaps but cannot judge whether an explanation would earn a mark. Check changes against the original question, marking guidance and chapter examples.

## Practice and past-paper content sources

Paper 2 draws on 45 question groups across 46 classroom uses, including the integrated review. The four sections share the same assessed objectives and source records with the teacher guide.

- Paper 1 uses `scripts/curriculum/paper1.json`, live decks and the separate Review 048 register. Paper 2 uses `paper2/data/s{9,10,11,12,93}.json` and the teaching order in `paper2/author/`.
- `scripts/past-paper-extracts.json`: exact selected PDF crop bounds and necessary insert regions.
- `tools/render_past_paper_extracts.py` checks historical crops and writes its images and review manifest under `dist/past-paper-extracts/`. It leaves the published crops and source register intact.
- `scripts/past-paper-source-manifest.json`: source identities, page numbers, region bounds and image hashes.
- `scripts/past-paper-teaching/review-1.mjs` supplies the Paper 1 review notes. `paper2/data/` and `paper2/author/` contain the Paper 2 evidence, questions and worked solutions.
- `scripts/course-v3-release-sources.mjs` verifies active paper registrations against crop identities and hashes.
- `scripts/course-v3-past-paper-render.mjs`, `past-paper-teaching-diagrams.mjs`, `course-v3-past-paper.css` and `course-v3-past-paper.js`: public display, teacher SVGs, local scrolling and printing.

Regenerate extracts only when a source region changes, using an environment with `pdfplumber`:

```bash
python3 tools/render_past_paper_extracts.py --source-dir "/Users/kw/Documents/Teaching/AS CS 9618/past-papers"
# Visually review changed extracts and record their current crop-spec hash before rendering pages.
node scripts/render-course-v3.mjs
```

Changing a crop invalidates its prior crop review; inspect the changed original and rendered region before recording the new review. Full source verification and teaching review remain separate from generation. Frequency and selection rationale belong in working documents, not student pages.

## Local web version

Run from the repository root:

```bash
python3 -m http.server 8769 --directory web
```

Then open:

- Student gateway: <http://127.0.0.1:8769/>
- Visual course: <http://127.0.0.1:8769/course-v3/>
- Assessment Bank: <http://127.0.0.1:8769/assessments/>
- Resource centre: <http://127.0.0.1:8769/resources/>
- Example lesson: <http://127.0.0.1:8769/course-v3/lesson-006/>

At 390px mobile width, wide technical visuals and tables keep their readable canvas inside a local horizontal scroller; the page itself does not overflow horizontally.

## Regeneration

Regenerate the active HTML, resource pages, content manifest and compatibility entries:

```bash
node scripts/render-course-v3.mjs
```

To refresh the frequency contract from teacher-owned PDFs outside the repository:

This optional extraction step requires `pdfplumber` in the Python environment running the command. Install it in your virtual environment with `python -m pip install pdfplumber`. `--help` works without the PDF dependency. The extractor checks the 72 source hashes and matches question numbers and marks to the reviewed tags. Command words and question types are still inferred. The historical syllabus contract supplies the list of IDs only. Active lesson allocations come from the Paper 1 allocation and the four section files under `paper2/data/`.

```bash
python3 tools/extract_past_paper_frequency.py \
  --source-dir "/Users/kw/Documents/Teaching/AS CS 9618/past-papers" \
  --syllabus-contract scripts/syllabus-coverage-contract.json \
  --output scripts/past-paper-frequency-contract.json
```

This frequency-extraction command writes metadata only; it does not create or verify the displayed question extracts.

## Offline release build

Build the current offline release:

```bash
node scripts/render-course-v3.mjs
python3 scripts/build-course-release.py
```

For scoped refreshes use `node scripts/render-course-v3.mjs --section4`, substituting the section number. Edit Paper 1 in its formal directories and Paper 2 in `paper2/`. Section 12 also refreshes Review 093. Run the full generator to update the teacher guide before packaging.

### Verification and retirement

```sh
node --test scripts/active-pedagogy.test.mjs
python3 -B scripts/audit-teacher-retirement.py
python3 -B scripts/test-course-cleanup.py
```

The rehearsal excludes both registers (`scripts/retired-course-files.json` and `scripts/retired-paper2-files.tsv`) from two disposable copies. It reconstructs Paper 2 from source in one copy, exercises all twelve scoped builds in the other, checks the full, Section 6 and teacher archives byte for byte and runs the active tests. Use `--tests-only` for isolated tests or `--list` for registered paths still present.

For browser tests set `AS9618_PLAYWRIGHT_MODULE` to the installed Playwright module and use local Chrome. `AS9618_PAST_PAPER_ROOT` selects the local PDF archive. `AS9618_PAST_PAPER_PUBLIC_ROOT` supplies the matching public 2022 Oct/Nov Paper 12 question paper and mark scheme. Inspect any skipped checks.

The [teacher review](teacher/REVIEW.md) describes snapshot refresh and packaging. The [retirement report](teacher/retirement.md) distinguishes technical isolation from file removal. No build command deletes original material.

The archive includes all numbered lessons, the Assessment Bank, resources and referenced visual assets.
It also includes the resource accessibility script and the eight older Section 2 bookmark routes.
After extracting the archive, open `web/index.html` in a browser. The builder expands directory links, classroom navigation targets and redirects to explicit `index.html` paths inside the archive. The release manifest records the hashes of the packaged files. The packaged `scripts/past-paper-source-manifest.json` combines the original source register and reviewed chapter selections for the current course, with each question and mark-scheme extract verified before packaging.

```text
dist/AS9618-CS-2027-2029-course.zip
dist/AS9618-CS-2027-2029-course.zip.sha256
```

No remote publication is performed by the generator or release builder.

### Paper 2 and the combined teacher edition

Run the full generator and build the student archive first. If the course register changes, refresh the teacher snapshot as described in [the guide](teacher/REVIEW.md).

```bash
node teacher/tools/index.mjs --check
python3 -B teacher/tools/package.py
node paper2/browser.mjs --formal
node teacher/tools/verify.mjs
python3 -B scripts/paper2-retirement.py --check
```

The retirement command checks the frozen source list, original files, backup and approval reports. Run it without `--check` to refresh the reports under `dist/retirement/paper2/`. Neither command deletes files. Distribute only the student ZIP to students.
### Section 1 classroom rebuild

```bash
node scripts/render-course-v3.mjs --section1
node --test scripts/active-section1*.test.* scripts/course-v3-section1-presentation.test.mjs
```

The scoped build maintains the lesson redirects, shared model and Section 1 course records. Edit the presentation in its formal directory. Set `AS9618_PLAYWRIGHT_MODULE` to the installed Playwright module to run the Chrome tests for both navigation controls, answer reveals and media experiments. The chapter opens directly from disk or at `/course-v3/section-1/` on the course server.
