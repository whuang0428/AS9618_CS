# AS9618 Computer Science 2027–2029 — visual teaching course

This repository contains an AS Level-only course for Cambridge International Computer Science 9618, syllabus years 2027–2029.

The active curriculum contains 91 teaching lessons and two integrated reviews in official Sections 1–12 order. Lesson numbers are content units, not fixed-duration promises. Every page is designed both for direct classroom explanation and independent study.

Official qualification page: <https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-international-as-and-a-level-computer-science-9618/>

## Active course design

- Target: AS Level only.
- Structure: 93 numbered pages: 91 teaching lessons and two integrated reviews.
- Sequence: Cambridge syllabus Sections 1-12.
- Lesson flow: lesson title and objectives → concept-specific teaching units in pedagogical order → practice questions → Past-paper questions and exam technique → summary.
- Materials: each teaching unit explains one coherent concept. Visuals, methods and worked examples are used where they clarify that concept; unrelated syllabus terms must not be bundled into the same core explanation.
- Practice: select questions for distinct learning purposes and map each to its relevant objectives. There is no minimum question count per lesson and no requirement to turn every objective into a separate written question. Questions show command words and marks; answers start collapsed.
- Assessment Bank: 12 cumulative section checks and two original 75-mark paper mocks.
- Coverage: all 121 syllabus requirements have mapped teaching content; selected tasks provide application and assessment opportunities.
- Exam language: Cambridge pseudocode is the standard; Java is supporting material only.
- Official content: public course pages display the complete selected Cambridge question parts and corresponding official mark schemes, including required context and diagrams. Verified source extracts remain unchanged; teacher answers and interpretations are separately labelled. Source links supplement the displayed content.

`web/index.html` is the student gateway. It links to the 93-page course, Assessment Bank and Resources. The `web/lesson-*` compatibility entries preserve older incoming links without defining current lesson content. The older `web/course-v3/section-2/unit-*` entries also redirect to the corresponding current S2 lessons.

## Teaching a lesson

For Section 6, **Present chapter** opens [one continuous interactive presentation](web/course-v3/section-6/presentation.html) covering Lessons 033–037. Use Next/Previous or the arrow keys to reveal an explanation and advance between slides; experiment controls remain independent. Contents jumps to a topic, Full reading shows the complete chapter, and Full screen expands the presentation after a click. Figures, notes and original exam questions can be opened in a reading overlay. Each original question in the five lessons has a **Text version of the question** before the scan, including the questions in the presentation. Experiments retain their state during slide, reading-mode and enlargement changes within the page; refreshing restores the linked presentation position but starts experiments again. The original lesson pages and bookmarks remain available. Rebuild with `node scripts/render-course-v3.mjs --section6`; the existing S6 test glob includes presentation checks, with real-browser tests using the preview variables documented below.

The presentation uses 83 screens, including five real-world threat-image screens and a teacher-written exit ticket after the 20-mark Data Security checkpoint. Examples and their definitions share a screen; repeated source wording and exam phrasing are available in closed optional references, including in Full reading. The opening security/privacy/integrity sequence is four screens. All original presentation bookmarks remain valid after merging. Answers on combined teaching screens open in a reading overlay during presentation.

On the password material, **Password flash demo** opens a blank screen. Two separate presses of **Next** show `19880606` and `sdts300HAND`, each for 0.5 seconds before clearing. Next and Replay are locked during each flash; Replay starts again from blank, and Close/Escape returns to the original view. The same control is available inside the enlarged password figure. These teacher-specified examples support a recall discussion; the activity does not score password strength.

The firewall activity has one request selector and three steps: inspect incoming traffic, compare it with the stated rules, then allow or block it. Connection state, placement and ordered rules remain in a closed optional extension. The anti-virus activity similarly uses one quarantine/delete selector and three steps: scan a file, compare its pattern with a known virus signature, then show the chosen response. Regular scans and definition updates remain visible; missed infections are explained in an optional extension. Anti-spyware uses three steps with Next/Back/Reset and no setup controls: scan installed programs, compare with known spyware, then remove the detected program. Prior disclosure and password recovery have a separate optional explanation. **Complete signature diagram** opens the original sender-to-receiver diagram beside the signature activity in both presentation and Full reading; closing it preserves the activity's state.

Build the chapter-only offline package with `python3 scripts/build-course-release.py --section6`. Extract `dist/AS9618-CS-2027-2029-section-6.zip` and open its `index.html`. It includes the presentation, the five original lessons, experiments and reviewed question extracts. Links to chapters outside this package become plain text; external source citations remain available when online.

For the standard lesson pages, use **Teach one unit** to show one explanation at a time, then switch to its related practice or exam questions. **Show whole lesson** restores the complete page. Answers close when switching units or stages. Use the two print buttons to print Practice and past-paper questions either without answers or with the teacher explanations and official schemes; closing the print dialog restores the previous answer states. The full lesson remains available when JavaScript is disabled.

Programming lessons provide **Before this lesson** links to prerequisite concepts. The optional dependency-based route in [Practical labs](web/resources/practical-labs/index.html#learning-route) introduces variables, conditions and loops before array algorithms while retaining official syllabus order in the main course. Five Java 17 labs provide downloadable, complete starter programs and separate solutions, prediction/run/amend tasks, expected outputs and deliberate fault investigations. Each lab states the difference between supporting Java syntax and Cambridge pseudocode.

Start with the lesson objectives, then teach each knowledge unit in order. The lead visual is always shown before the core explanation. Comparisons use tables, processes use numbered steps, and programming topics use complete code and traces. Students then answer questions whose Cambridge command word and marks are explicit before checking separate marking points. S2 includes classroom checkpoints, model-selection and subnetting examples, and collapsed answers for both Practice and past-paper tasks. S3 uses the focused Hardware journey described below, with each concept and teaching stage displayed separately.

S1 starts from no previous computer science and follows the dependencies between bits, number representations, arithmetic, characters, images, sound and compression. The six stable Lessons 001–006 are topic containers; the Section 1 overview provides flexible 45-minute sessions. Each beginner concept starts with concrete material, then explanation steps, a complete worked example, a prediction-led experiment where useful, an independent check and a suitable original paper task. Questions appear after their prerequisites. Classroom shows one step at a time; Full reading retains the same complete explanations and can resume teaching from the reading position.

The active S1 teaching source is `scripts/course-v3-section1-journey.mjs`. The Section 1 classroom renderer, controller and stylesheet reuse the established guided presentation helpers. `course-v3-section1-models.js` and the labs modules provide deterministic local experiments for bit patterns, conversions, signed representation, arithmetic, character codes, pixels, vector scaling, sampling, RLE and information loss. Topic-specific configurations reveal only the controls and quantities taught so far. Original unit and paper bookmarks are retained; hints, teacher reasoning and official MS open separately. Tables, teaching images and original extracts can be enlarged. The ImageGen source-material scene and its exact prompt are recorded in `course-v3-section1-classroom-images.json`; all precise numbers and diagrams remain editable or computed. Base S1 content, examples, questions and exact SVGs remain available. The [Section 1 classroom review](docs/section-1-classroom-review.md) records scope, coverage, source checks and acceptance limits.


S4 teaches processor fundamentals in 25 numbered subsections across Lessons 021–027. Interrupts begin with a completed disk read and distinguish pending, enabled and priority; a short countdown, named-register trace and consecutive-score example bridge the instruction table and independent assembly work. The chapter directory links directly to each subsection, the FDE review and six past-paper checkpoints (18 selected parts, 55 marks). Classroom advances one figure, table, animation or question at a time and continues into the next lesson. Full reading shows the same materials in sequence. Enlarge any teaching figure, table or animation; answers and official schemes open separately. See the [Section 4 classroom review](docs/section-4-classroom-review.md) for the teaching sequence, exam conventions and verification.

S5 teaches eight numbered subsections across Lessons 028–032. The chapter contents link to every subsection and a 15-mark past-paper checkpoint at the end of 5.1. Diagrams show why an OS is needed, five management functions, six utilities and library use. Disk formatting follows one photo through preparing a file system, saving and reopening; DLLs start with two applications sharing one routine before explaining a compatible correction. Optional Quick recap explanations and nearby prediction/application checks support these steps. A program-reading step explains assignment, the loop test and changing values before the editable compiler and interpreter. Three editable translators, a comparison table, a Java execution diagram connecting each JVM to its CPU, and four IDE views complete 5.2. Classroom advances one material or checkpoint question at a time, including across lessons. Full reading shows the same materials in sequence. See the [Section 5 source and classroom review](docs/section-5-source-review.md) for references and verification.

S6 follows nine numbered subsections across the five stable Lessons 033–037. Data Security ends with a 20-mark original-paper checkpoint; Data Integrity ends with a 17-mark checkpoint. Classroom presents one teaching material or question at a time, with cross-lesson navigation; Full reading uses the same content. Three guided key activities introduce key-pair ownership, public-key encryption and digital signatures on one teacher/channel/office scene. Each step presents one operation and one short explanation; learners choose keys, see mistakes and retry without restarting the whole lesson. Back, Reset, enlargement and mode changes preserve the appropriate state. Full explanations start folded with JavaScript and remain available without JavaScript and in print. The other local experiments cover firewall rules, anti-virus, anti-spyware, symmetric encryption, parity and checksums. All 32 objectives, 26 original units and existing question bookmarks remain reachable. See the [Section 6 classroom review](docs/section-6-classroom-review.md) for implementation and acceptance, and the [source review](docs/section-6-source-review.md) for exact QP/MS evidence and limits.

S7 follows five numbered subsections across the four stable Lessons 038–041: professional bodies, ethical actions, copyright, software licensing and AI. Separate BCS and IEEE figures lead into mark-scheme-based explanations; the ethical-actions lesson starts with the patient-record fault before general responsibilities and the related question; four software figures precede one comparison table. AI starts with a concrete recognition task, then covers social, economic and environmental impacts and applications. Nine learning-method materials remain in an optional folded background section; classroom Next skips them, while old bookmarks open the requested explanation. Software licensing follows the features and scenario-specific choices accepted in Cambridge mark schemes, including commercial-licence restrictions and source modification with paid maintenance. Classroom shows one figure, table, explanation or original question at a time and continues across lessons; Full reading retains the same complete content. Each original question offers **Text version of the question** alongside the scan, with answers and mark schemes closed initially. Ten selections preserve the twelve original parts and 33 marks. The chapter ends with two separate teacher-written checks on the economic and environmental impacts of AI. **Hide answers** clears experiment results and keeps the chosen inputs. **Reset demonstration** restores the defaults. See the [Section 7 classroom review](docs/section-7-classroom-review.md) and [source review](docs/section-7-source-review.md) for coverage and assessment limits.


S8 is organised into eleven numbered subsections: Database concepts (8.1.1–8.1.4), DBMS (8.2.1–8.2.2), and DDL/DML (8.3.1–8.3.5). The six stable Lessons 042–047 remain the page containers. A five-table library example connects the flat-file comparison, keys, matching ER diagram and SQL. File-format changes, NULL, a field traced through schema and dictionary, and a concrete query trace supply prerequisite explanations. Small read-only DDL examples precede the full five-table build; SQL variations and explicit starting-state expectations bridge demonstrations and independent tasks. Independent shop-order examples explain each normal form; four additional cases require students to judge 3NF from stated dependencies. Three visible stage checkpoints contain 16 original parts (51 marks), with four additional parts available as folded extensions. Hints, teacher reasoning and official schemes open separately.

The active S8 teaching source is `scripts/course-v3-section8-journey.mjs`, with concept, DBMS and SQL materials in its dedicated modules. `course-v3-section8-classroom.mjs` and its CSS/JS provide Classroom and Full reading, stable bookmark forwarding, enlargement and printing. The shared Library DBMS has Data, Model & schema, Dictionary, Integrity, Users & groups, Backup, and Developer & SQL panels. Its vendored PGlite 0.5.8 engine executes real SQL, constraints, role checks and query plans. A versioned compressed IndexedDB snapshot preserves the same workspace across lessons and reloads; browser storage failures are explicitly labelled temporary mode. Teaching backups are separate snapshots. Use an HTTP server because the Worker/WASM engine does not run from `file://`. Full explanations, SQL and worked results remain readable without JavaScript. See the [Section 8 classroom review](docs/section-8-classroom-review.md) for implementation and acceptance details.

S9 follows a school ticket desk from concrete instructions to independent algorithm design. Twenty suggested 45-minute sessions cover all 15 objectives across the nine stable Lessons 049–057. The section overview and classroom navigation follow learning prerequisites across those routes. Variables, assignment, comparisons and loop execution are explained before use. Each session combines an explicit opening stimulus, complete explanation steps, a worked example, an experiment where useful, checks and nearby past-paper questions. Eight kinds of local activity support input changes, prediction, stepping and reset. Classroom and Full reading share the same content; original unit and question links remain available.

The original eight S9 paper groups are retained. E086 adds a complete pseudocode-writing task after conditional accumulation; it is also used later in S11, so that later use is revision. Exact objective mappings distinguish direct assessment from partial support. Existing practice is retained for consolidation. Teaching, source limits, experiment assumptions and acceptance evidence are recorded in the [Section 9 classroom review](docs/section-9-classroom-review.md).

The active teaching source is `scripts/course-v3-section9-journey.mjs`; the scoped classroom renderer, controller and stylesheet have the `course-v3-section9-classroom` prefix. `course-v3-section9-models.js` and the labs modules supply deterministic demonstrations. Base objectives, questions and static examples remain in `course-v3-section9-content.mjs`, `course-v3-section9-programs.mjs` and `course-v3-section9-diagrams.mjs`. The ImageGen scene has editable page labels; its prompt, review and checksum are recorded in `course-v3-section9-classroom-images.json`.


S10 follows a booking system across the 14 stable Lessons 058–071. Its 42 beginner concept groups cover all 25 objectives; eight modules connect the ideas in prerequisite order, with 32 suggested 45-minute sessions that can be extended. Concrete material leads into prerequisite reminders, explanations, worked examples, experiments where useful, understanding checks and the next concept. Thirteen genuine past-paper groups follow their required teaching. Hints, teacher reasoning and official MS open separately. Classroom mode presents one step at a time; Full reading keeps the complete explanations together and supports resuming from the reading position.

Eleven kinds of local experiment cover records, array access, traversal, two-dimensional totals, linear search, bubble sort, text files, stacks, circular queues, linked lists and booking changes with undo. They support prediction, editable examples, stepping or operation history, and reset. Exact data, pointers and state changes remain editable text and diagrams for projection. ADT operations and array representations are taught descriptively, without requiring students to write implementation pseudocode. Original practice and unit/question bookmarks remain available.

The active S10 teaching source is `scripts/course-v3-section10-journey.mjs`; `course-v3-section10-classroom.mjs`, `.js` and `.css` render and control the learning route, reusing the shared guided controls from S5. `course-v3-section10-labs.mjs`, `.js` and `.css` provide the experiments backed by `course-v3-section10-models.js`. Base objectives, questions and retained examples remain in `course-v3-section10-content.mjs`, `course-v3-section10-teaching.mjs`, `course-v3-section10-programs.mjs` and `course-v3-section10-diagrams.mjs`. `course-v3-section10-extra-papers.mjs` records the additional verified QP/MS selections.


S11 develops a booking program for learners who have studied Sections 9 and 10 but still need concrete recall and careful explanation. The prerequisite-based route starts with declarations and assignment, then expressions, selection and repetition before complete design translation, procedures and functions. Lessons 072–083 and their original unit and paper bookmarks remain available. Each concept begins with concrete material, provides full explanations and a worked example, then offers an independent check and original paper practice when its prerequisites are ready. Classroom and Full reading share the same content; code, tables and paper extracts can be enlarged.

The active teaching source is `scripts/course-v3-section11-journey.mjs`; the Section 11 classroom renderer, controller and styles display it. The models and labs provide local, bounded execution traces with editable inputs, prediction, previous/next steps and reset. The ImageGen opening scene and its exact prompt are recorded in `course-v3-section11-classroom-images.json`. All twelve original paper groups E086–E097 are retained, with question, hint, teacher reasoning and official MS shown separately. The [Section 11 classroom review](docs/section-11-classroom-review.md) records source verification, coverage, the suggested 45-minute sessions and acceptance checks. The base content, programs and source diagrams remain available for consolidation.


S12 follows the booking system from an agreed requirement through design, testing and maintenance across the stable Lessons 084–092 routes. Beginner concept groups provide concrete opening material, just-in-time programming recall, step-by-step explanation, complete worked examples, teacher-controlled experiments and short independent checks. The learning route teaches test data before complete test planning. Suggested 45-minute sessions can be extended or combined. Classroom mode shows one step at a time; Full reading preserves the complete explanations and supports resuming teaching from the current reading position. Precise structure/state diagrams, an ImageGen opening scene and local interactive models support projection and trackpad operation.

The S12 teaching source is `scripts/course-v3-section12-journey.mjs`; its classroom renderer, controller and styles share the established course layout. The models and labs cover development models, module/data flow, state transitions, fault diagnosis, stubs and testing, boundary data, and coordinated maintenance. All ten original paper groups E098–E107 remain, with corrected direct-objective mappings, prerequisite-aware placement and preserved old question bookmarks. Questions, hints, teacher reasoning and official MS remain separate. The [Section 12 classroom review](docs/section-12-classroom-review.md) records official syllabus alignment, exact question scope, source identities and local acceptance. The existing base explanations, programs and cumulative assessments remain available for consolidation.

S2 follows a school sharing resources, connecting devices, opening a course page and streaming a lesson video. Its 35 beginner concept groups cover all 59 objectives and 31 original knowledge units across the stable Lessons 007–014. Seven modules follow prerequisite relationships across those topic pages; 29 suggested 45-minute sessions can be extended or combined. Each concept begins with concrete material and a prediction, develops a complete explanation and worked example, uses an experiment where useful, then offers an independent check and suitable original paper practice. Classroom mode is the default with JavaScript enabled and shows one step at a time; Full reading preserves the complete explanations for independent study.

The active S2 teaching source is `scripts/course-v3-section2-journey.mjs`; `course-v3-section2-classroom.mjs`, `.js` and `.css` render and control its views. Eight local experiment types provide 18 instances covering service models, topology, media selection, Ethernet, streaming, addressing, DNS and cloud dependence. Their state models and controls are in `course-v3-section2-models.js` and the `course-v3-section2-labs.*` modules. The ten retained paper groups and five added groups provide 15 original QP/MS groups worth 60 marks, placed after their prerequisites. Hints, teacher reasoning and official schemes open separately. `course-v3-section2-paper-map.mjs` records precise objective coverage and prerequisites; `course-v3-section2-extra-papers.mjs` records the additional verified sources. The opening ImageGen scene and its provenance are recorded in `course-v3-section2-classroom-images.json`; teaching also reuses exact diagrams with editable labels. See the [Section 2 classroom review](docs/section-2-classroom-review.md) for the teaching map, source evidence and acceptance record.

The S2 base content, teaching, questions and diagram modules remain available with original objective identities, independent practice, review teaching and question stimuli. Existing lesson routes, unit anchors and paper bookmarks are preserved. The assessment contract still owns the cumulative S2 check and Paper 1 mock slot.

S3 retains Lessons 015–020 and reorganises the 25 mapped units into 24 beginner concept groups covering all 42 objectives. The section overview offers 16 suggested 45-minute sessions. Each concept follows Observe → Explain → Explore (where applicable) → Check → Past paper (where available) → Connect. Use **Next** to advance through individual explanation steps, **Choose a concept** to jump, and **Restart concept** to reset a demonstration. Hints, teacher reasoning and official mark schemes open independently and close when the teaching stage changes. The eight click-operated labs cover disk access, buffering, memory, feedback control, gates, circuits, laser printing and 3D printing. They support touchpads and touchscreens without hover or precise dragging.

The active S3 teaching source is `scripts/course-v3-section3-journey.mjs`; `course-v3-section3-classroom.mjs` renders it with scoped `.css` and `.js` companions. `course-v3-section3-models.js` supplies deterministic models and `course-v3-section3-labs.js` their interactive diagrams. Two ImageGen structural illustrations have editable labels; prompts, hashes and review limits are in `course-v3-section3-classroom-images.json`. The original eight question groups and four newly verified groups provide 12 past-paper groups. They do not directly assess every separate device mechanism; authored checks cover remaining gaps. The [Section 3 classroom review](docs/section-3-classroom-review.md) records coverage, sources and validation.

The base S3 content, teaching, questions, examples and diagram modules preserve objective identities, retained practice and assessment data. The assessment contract still owns the cumulative S3 questions. Existing lesson routes and unit anchors remain supported. The new classroom interface is served by the existing static GitHub site and requires no backend service.

Teaching revisions use authored paragraph headings, lists, steps and tables. `scripts/course-v3-core-blocks.mjs` provides the block model and searchable text view. `scripts/course-v3-concept-expansion.mjs` and `scripts/course-v3-core-completion.mjs` hold further revisions keyed by concept; Section 2 now has stable concept keys, explicit teaching blocks and selected visuals. It preserves programs and assessments, and consolidates superseded comparison tables where their content has moved into the explanation.

`scripts/course-v3-mechanism-diagrams.mjs`, `scripts/course-v3-mechanism-extensions.mjs` and `scripts/course-v3-mechanism-completion.mjs` generate 62 concept-keyed SVGs: character encoding, communication paths, feedback, processor transfers, device bits, OS services, backup recovery, Boolean conditions, buffers, records, array/search traces, ADT states, file modes, bounded loops, function results and development/testing relationships. Two-column explanation tables stack on phones; diagrams and wider tables support local keyboard scrolling. Review rendered SVG labels and connections at desktop and 390px widths whenever a diagram changes; numerical checks do not establish visual legibility.

The laser printer illustration now shows exposure reducing negative drum charge, negatively charged toner and positive transfer charge behind the paper. Its revision history and checksum are also recorded in `scripts/course-v3-reference-images.json`.

The USB/HDMI/VGA appearance reference was generated with built-in ImageGen and visually reviewed after correcting the VGA hole count. `scripts/course-v3-reference-images.json` records its prompt, review and checksum. Its editable HTML labels explain purpose and compatibility; the bitmap is an appearance reference, not a pinout.

Teaching figures use precise labels, restrained colour and explicit relationships. The [academic figure review](docs/academic-figure-review.md) records nine editable SVG replacements across Sections 2, 7 and 8. Their source scripts regenerate them with the course; former PNGs remain as historical assets.

## Repository structure

- `course-v3-map.md`: official-order allocation and the complete 93-page sequence.
- `web/course-v3/`: active visual course, section indexes and lesson navigation.
- `scripts/course-v3-content.mjs`: structured teaching source. S1 questions and teaching additions are authored in `scripts/course-v3-section1-content.mjs`; its exact diagrams are generated by `scripts/course-v3-section1-diagrams.mjs`. `scripts/course-v3-section2-content.mjs` retains S2 base objectives and assessment content.
- `scripts/course-v3-section2-journey.mjs`: active S2 beginner concepts, prerequisite route, modules and suggested sessions. `course-v3-section2-classroom.mjs` renders Lessons 007–014 and the section overview with scoped browser assets. `course-v3-section2-models.js` and the labs modules supply deterministic local experiments; `course-v3-section2-paper-map.mjs` and `course-v3-section2-extra-papers.mjs` record exact question coverage and additional original sources.
- `scripts/course-v3-section4-journey.mjs`: active S4 teaching sequence, precise objective/question mappings and session plan. `course-v3-section4-classroom.mjs` renders the sequence with scoped CSS and JavaScript. `course-v3-section4-models.js` and `course-v3-section4-labs.js` supply deterministic experiments; `course-v3-section4-extra-papers.mjs` verifies the three added original extracts. The existing S4 content, teaching, questions, programs, diagrams and assessments modules preserve source objectives, independent practice and cumulative assessment data.
- `scripts/course-v3-section3-journey.mjs`: active S3 beginner teaching sequence and session plan. `course-v3-section3-classroom.mjs` renders Lessons 015–020; its browser assets remain scoped to S3. `course-v3-section3-content.mjs` preserves the base objectives and assessment content. `course-v3-section3-extra-papers.mjs` records the four added original question groups.
- `scripts/course-v3-section5-journey.mjs` maps the eight subsections, original unit links, 29 objectives and paper placements. The OS materials, development materials and translators modules provide the diagrams, table and experiments. `course-v3-section5-classroom.mjs` renders the pages and `course-v3-section5-pages.js` operates their navigation and enlargement. The guided helpers and older controller are also used by other chapters.
- `scripts/course-v3-section6-content.mjs`: base S6 lessons; detailed teaching and Practice revisions are in `course-v3-section6-teaching.mjs` and `course-v3-section6-questions.mjs`. Shared example data lives in `course-v3-section6-examples.mjs`; `course-v3-section6-diagrams.mjs` generates exact SVGs. `course-v3-section6-imagegen-assets.json` records the three existing conceptual images and their prompts.
- `scripts/course-v3-section7-journey.mjs`: the five-subsection S7 route, material ownership and precise paper mappings. `course-v3-section7-materials.mjs` and `course-v3-section7-ai-materials.mjs` supply editable teaching diagrams, comparison tables and MS-based explanations. `course-v3-section7-classroom.mjs`, `.js` and `.css` provide the independent S7 renderer and controls; `course-v3-section7-materials.css` styles its figures. The base objectives and practice remain in `course-v3-section7-content.mjs` and its teaching/questions modules.
- `scripts/course-v3-section7-paper-selections.mjs`: four independently verified subquestion selections, preserving their parent sources and exact crop identities. `course-v3-section7-extra-papers.mjs` retains the three earlier source groups. Previous figure sources and assets remain available for existing references. Optional AI activities reuse `course-v3-section7-labs.mjs`, `.js` and `course-v3-section7-models.js`.
- `scripts/course-v3-teaching-support.mjs`: entry diagnostics, prerequisite lessons and practical links. `course-v3-classroom.js` and `.css` provide the optional classroom controls. `course-v3-practical-labs.mjs` renders lab instructions around the Java files in `web/resources/practical-labs/`; the renderer refreshes both course and resource pages.
- `scripts/course-v3-contract.json`: generated objective/material/practice ownership contract.
- `scripts/course-v3-section-anchor-assets.json`: section-anchor asset and SHA-256 manifest.
- `scripts/course-v3-knowledge-diagrams.mjs`: knowledge-unit visual mapping and alternative text.
- `scripts/assessment-bank-contract.json`: Assessment Bank source for sets without a dedicated authoring module; Section 4 uses `course-v3-section4-assessments.mjs`. The renderer also refreshes the authored S1–S7 sections and their selected Paper 1 questions in `assessments/assessment-bank.md` from this source.
- `scripts/course-v2-content.json`: source material still used by lessons that have not yet moved to dedicated V3 models.
- `scripts/question-bank-contract.json`: original question metadata and semantic fingerprints.
- `scripts/past-paper-frequency-contract.json`: frequency metadata for 36 papers and 36 mark schemes.
- `docs/practice-past-paper-review-20260915/selection-registry.json` and the ten insert PDFs in that directory: verified selection identities and original insert inputs required for past-paper generation.
- `scripts/course-v2-migration.json`: compatibility-route mapping.
- `dist/`: reproducible ZIP and SHA-256 outputs; ignored by Git.

## Practice and past-paper content sources

The September 2026 allocation contained 396 core Practice tasks and 129 optional tasks across 93 lessons. Its exam section contained 109 source groups (151 selected-part placements, 476 marks); one 4-mark part was revisited in Lesson 093, giving 150 unique parts and 472 unique marks. These describe this allocation, not required counts for future lessons. Lessons 045, 052, 063, 064 and 066 provide explicit onward links rather than duplicate exam questions. The two reviews are teaching menus, not timed mock papers.

- `scripts/course-v3-practice-allocation.json` and `course-v3-practice-plan.mjs`: retained/optional task selection, targeted repairs and prerequisite transfers.
- `scripts/past-paper-extracts.json`: exact selected PDF crop bounds and necessary insert regions.
- `tools/render_past_paper_extracts.py`: verifies original hashes and renders unchanged page regions; rejects cuts through printed text.
- `scripts/past-paper-source-manifest.json`: source identities, page numbers, region bounds and image hashes.
- `scripts/past-paper-teaching/`: teacher-written reading guidance, complete solutions, marking explanations and mistake analysis by Section and review.
- `scripts/course-v3-past-paper-content.mjs`: joins approved sources, teacher content and lesson objectives; rejects pending crop reviews, changed identities and altered extract files before page generation.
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

This optional extraction step requires `pdfplumber` in the Python environment running the command. Install it in your virtual environment with `python -m pip install pdfplumber`. `--help` works without the PDF dependency. Question numbers retain their printed part hierarchy; command words and syllabus tags are inferred from the question text and should be checked before using the statistics to plan lessons.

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

For a focused Section 2 rebuild, run `node scripts/render-course-v3.mjs --section2`. Its teaching coverage, prerequisite order, paper placement, original-source hashes, navigation and experiment models have targeted checks: `node --test scripts/course-v3-section2-classroom.test.mjs scripts/course-v3-section2-models.test.cjs`. These verify the 35 concepts, 59 objectives, 31 original units and 15 paper groups as well as the eight experiment types. Review both reading modes, answer controls, touch interaction and projection/narrow layouts in a real browser after changing them; source tests do not establish visual legibility.

Section 3 teaching coverage, question sources and simulation models have targeted tests: `node --test scripts/course-v3-section3-classroom.test.mjs scripts/course-v3-section3-models.test.cjs`. Source-PDF hash checks use `AS9618_PAST_PAPER_ROOT` when set, or the documented local teaching archive; unavailable source files produce explicit skips.

Rebuild only Section 4 with `node scripts/render-course-v3.mjs --section4`. Run `node --test scripts/course-v3-section4-classroom.test.mjs scripts/course-v3-section4-models.test.cjs` to check the teaching sequence, 61 syllabus objectives, official paper sources, animation states and CPU, assembler and bit operations. Original-PDF checks use the same `AS9618_PAST_PAPER_ROOT` override.

Rebuild only Section 5 with `node scripts/render-course-v3.mjs --section5`. Run its tests with `node --test scripts/course-v3-section5-*.test.*`. Use `AS9618_PAST_PAPER_ROOT` for the local Cambridge archive and `AS9618_PAST_PAPER_PUBLIC_ROOT` for a directory containing the two 2022 O/N 12 PDFs to verify their original bytes. Without these sources the matching PDF checks report a skip. The published extracts are verified offline.

Rebuild only Section 6 with `node scripts/render-course-v3.mjs --section6`. Run `node --test scripts/course-v3-section6-*.test.*` to check coverage, checkpoint placement, old bookmarks, original source hashes, security models and the guided key flows. Original PDF checks use `AS9618_PAST_PAPER_ROOT` or the documented local archive. Preview the chapter at `/course-v3/section-6/` over HTTP. Browser acceptance covers both modes, cross-page navigation, hidden answers, enlarged interactive material, reset/input changes, keyboard/touch use and projection/narrow layouts. The conceptual signature and byte-wise XOR demonstrations teach the stages and key roles; they are not production cryptographic implementations. The three key-flow browser tests are opt-in: set `AS9618_BROWSER_BASE_URL` to the local preview origin and `AS9618_PLAYWRIGHT_MODULE` to an existing Playwright module path; no browser dependency is added to the course.

Rebuild Section 7 with `node scripts/render-course-v3.mjs --section7`. This updates its four lesson pages, chapter overview, local browser assets and course-contract entries, plus Lesson 048 and its contract entry because the Paper 1 review reuses Section 7 licensing explanations and questions. Run `node --test scripts/course-v3-section7-classroom.test.mjs scripts/course-v3-section7-models.test.cjs` for the five-subsection route, all 19 objectives and 18 original unit bookmarks, precise paper placement, original PDF/crop hashes and the retained activity models. Original PDF checks use `AS9618_PAST_PAPER_ROOT` or the documented local archive and report explicit skips when unavailable. Preview `/course-v3/section-7/` over HTTP. Browser acceptance includes both modes, cross-page navigation, separate hidden answers, enlarged figures/tables/extracts, optional activities, no-JavaScript reading, and projection/narrow layouts.

Rebuild only Section 8 with `node scripts/render-course-v3.mjs --section8`. Run `node --test scripts/course-v3-section8-*.test.*` for teaching coverage, old bookmarks, original question sources, retained models/SQL examples and the shared DBMS. New question crop verification re-renders original PDFs when the local archive and bundled PDF runtime are available. Source-PDF checks support `AS9618_PAST_PAPER_ROOT`; unavailable prerequisites produce explicit skips. Browser acceptance includes both reading modes, all seven DBMS panels, cross-page/refresh persistence, permissions, backup recovery, syntax errors, multi-tab conflicts, keyboard navigation and 390px/projection layouts. The workbench simulates switching user identities; it is a local classroom interface rather than an authenticated network service.

Sections 4–8 now use content hashes in script and stylesheet URLs; the S8 workbench also versions its local storage module and worker. Regenerate the relevant chapter after changing browser resources, then reload open pages. This prevents new lesson markup from using an older cached controller/model. `node --test scripts/course-v3-browser-assets.test.mjs` checks the published URLs against the actual resource bytes. To run the S8 browser regressions without adding a dependency, set `AS9618_BROWSER_BASE_URL` to the local preview origin and `AS9618_PLAYWRIGHT_MODULE` to an existing Playwright module path, then run `node --test scripts/course-v3-section8-browser.test.mjs`.

The [Sections 4–8 pedagogy ledger](scripts/course-v3-pedagogy-audit.json) records first mention, first necessary understanding, teaching evidence, prerequisites, reading structure and a published application opportunity for 245 concepts across 267 teaching materials (258 core and 9 optional). It covers 27 lessons, 47 mapped syllabus requirements and 181 atomic objectives. The original 273-record estimate included ten S7 original-question cards and omitted one S4 FDE review; assessment cards remain available but are not counted as teaching definitions. The 2026-12-07 S6 update adds three core materials and two concepts covering key pairs and public-key encryption before signatures. Optional disclosures and lesson-end practice have explicit entry paths and cannot supply missing core prerequisites.

```sh
node scripts/course-v3-pedagogy-audit.mjs --details
node --test scripts/course-v3-pedagogy-*.test.mjs
```

After changing materials, order, graphics or browser resources, regenerate the affected chapter and reread the changed learning sequence. The audit rejects stale author/independent-review fingerprints, definitions after use, hidden-only evidence and missing mappings. The application tests also check the published question anchor, visible prompt, disclosure path and content fingerprint. Update an independent review only after that reviewer has checked the new content. These commands check recorded evidence; they do not determine whether an explanation is sufficient or students have understood it. The existing chapter review documents record manual and browser findings. Commercial/open-source wording continues to follow Cambridge syllabus and mark-scheme conventions.

Audit acceptance on 2026-12-01 (teaching-material counts, including separately marked optional material):

| Section | Total | Independently reviewed | Passed | Pending | Objectives | Resolved issues |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 4 | 89 | 89 | 89 | 0 | 61 | 14 |
| 5 | 29 | 29 | 29 | 0 | 29 | 16 |
| 6 | 44 | 44 | 44 | 0 | 32 | 5 |
| 7 | 37 | 37 | 37 | 0 | 19 | 4 |
| 8 | 65 | 65 | 65 | 0 | 40 | 7 |
| Total | 264 | 264 | 264 | 0 | 181 | 46 |

Final verification: the repository suite collected 644 tests, with 640 passed, no failures and four skips. Three opt-in S8 browser tests were then run separately in an isolated Chrome profile and all passed; only the optional S5 public-original-PDF check remains unrun because its archive directory is not configured. An earlier sandboxed browser launch aborted before assertions; the isolated rerun resolved that environment failure. The 39 pedagogy checks and `git diff --check` pass. GPT in-app checks covered the active experiments, ordinary/enlarged views and S8 load/run behaviour; 27 pages were checked at desktop and narrow widths. The final attempt to reconnect for another preview timed out, so it is not recorded as an additional successful inspection. No student trial or physical projection was performed.

The archive includes all numbered lessons, the Assessment Bank, resources and referenced visual assets.
It also includes the resource accessibility script and the eight older Section 2 bookmark routes.
After extracting the archive, open `web/index.html` in a browser. The builder expands directory links, classroom navigation targets and redirects to explicit `index.html` paths inside the archive. The release manifest records the hashes of the packaged files. The packaged `scripts/past-paper-source-manifest.json` combines the original source register and reviewed chapter selections for the current course, with each question and mark-scheme extract verified before packaging.

```text
dist/AS9618-CS-2027-2029-course.zip
dist/AS9618-CS-2027-2029-course.zip.sha256
```

No remote publication is performed by the generator or release builder.

Section 9 can be regenerated independently with `node scripts/render-course-v3.mjs --section9`. This writes only its nine lesson pages, overview, local S9 assets and S9 entries in the course contract. It skips the resource-hub generator. Run `node --test scripts/course-v3-section9-classroom.test.mjs scripts/course-v3-section9-models.test.cjs`, then inspect both views, the full cross-page learning route, old bookmarks, all eight activity types, hidden answers and projection/narrow layouts in a real browser.

Section 10 can be regenerated independently without rebuilding other sections or the resource hub. The scoped command writes its fourteen lesson pages, overview, local S10 assets and S10 entries in the course contract:

```bash
node scripts/render-course-v3.mjs --section10
node --test scripts/course-v3-section10-classroom.test.mjs scripts/course-v3-section10-models.test.cjs
python3 -m http.server 8769 --directory web
```

Preview the [Section 10 overview](http://127.0.0.1:8769/course-v3/section-10/) over HTTP. The tests cover teaching prerequisites, objective and paper mappings, source identities, complete example programs and experiment behaviour. Source-PDF checks use `AS9618_PAST_PAPER_ROOT` or the documented local archive and explicitly skip when that archive is unavailable. After changing S10, inspect both views, cross-page navigation, existing bookmarks, hidden answers, input changes, history, resets and projection/narrow layouts in a real browser; passing automated tests alone does not establish visual readability.


### Section 11 classroom rebuild

```bash
node scripts/render-course-v3.mjs --section11
node --test scripts/course-v3-section11-classroom.test.mjs scripts/course-v3-section11-models.test.cjs
```

The scoped rebuild updates the twelve Section 11 lesson pages, its overview and local assets, and only its course-contract entries. It does not regenerate the resource hub or other chapters. Preview `/course-v3/section-11/` using the local HTTP server above. Browser acceptance covers the full prerequisite route, both views, editable experiments, previous/reset behaviour, separate hidden answers, material enlargement and projection/narrow layouts. Original-PDF checks use `AS9618_PAST_PAPER_ROOT` when provided and explicitly report a skip if the archive is unavailable.


### Section 12 classroom rebuild

```bash
node scripts/render-course-v3.mjs --section12
node --test scripts/course-v3-section12-classroom.test.mjs scripts/course-v3-section12-models.test.cjs
python3 -m http.server 8906 --bind 127.0.0.1 --directory web
```

The scoped rebuild updates only the nine Section 12 lesson pages, its overview, local assets and Section 12 course-contract entries. It skips the resource hub and preserves other chapters. Preview `/course-v3/section-12/`. Browser acceptance covers the complete concept route, both views, editable experiments, previous/reset, hidden answers, old question bookmarks, enlarged material, and laptop/projection/narrow layouts. Source-PDF tests use `AS9618_PAST_PAPER_ROOT` or the documented local archive, and explicitly skip missing archives. The generated scene's exact prompt and image identity are recorded in `scripts/course-v3-section12-classroom-images.json`.

### Section 1 classroom rebuild

```bash
node scripts/render-course-v3.mjs --section1
node --test scripts/course-v3-section1-classroom.test.mjs scripts/course-v3-section1-models.test.cjs
```

The scoped rebuild updates only the six Section 1 lesson pages, its overview, local Section 1 assets and Section 1 course-contract entries. It preserves the resource hub and other chapters. Preview `/course-v3/section-1/` using the local server above. Check all concepts in both modes, cross-page Previous/Next, existing bookmarks, hidden answers, experiment input changes and resets, image/table/paper enlargement, and projection/narrow layouts in a real browser. Source-PDF checks use `AS9618_PAST_PAPER_ROOT` when supplied, otherwise the documented local teaching archive, and explicitly report unavailable sources. Automated tests do not establish actual classroom HDMI readability.
