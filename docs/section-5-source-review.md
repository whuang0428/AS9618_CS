# Section 5 source and classroom verification

## Approved presentation, 2026-12-14

The [System Software presentation](../web/course-v3/section-5/index.html) includes 14 past-paper groups worth 47 marks. The [paper-by-paper review](../web/course-v3/section-5/papers/sources.json) identifies the papers examined, question and mark-scheme pages, marking conditions, and which parts are taught, reserved for independent practice or used as background. The [syllabus and prerequisite map](../teacher/index.html#goals/5) connects each requirement to teaching and to a later independent task. The [extract register](../web/course-v3/section-5/papers/sources.json) identifies the original PDFs and the exact images used in the presentation. See the [classroom review](section-5-classroom-review.md) for lesson links and worked demonstration checkpoints.

The dated entries below document the earlier lesson pages.

## Interaction and reading follow-up, 2026-12-01

The program-reading guide now separates Read/Add/Store, True/False branches and source line numbers. Variable meanings sit beside the code. Translator instructions name each action and expected result in ordered steps. The IDE's previously static fold prompt is now a native, keyboard-operable disclosure. All three translators passed their buttons/settings in ordinary, enlarged, returned and Full reading states; 32 materials passed navigation and enlargement, and all five pages passed 390px layout checks. The revised guide was also inspected in GPT's embedded browser. No S5 controller fault was reproduced. The shared cache correction versions current resource bytes; the full integration run passed 600 tests, with zero failures and one optional public-PDF skip. Trial teaching and physical projection remain unverified.

## Follow-up prerequisite connections, 2026-12-01

The active route now places `read-translator-program` after the assembler and before the existing compiler/interpreter experiments. It reads the same model-generated seven-line source, introduces variables and assignment, follows one repetition, traces termination and checks the zero-repetition case. The translator engines and controls are unchanged. This adds one teaching position, bringing the chapter to 32; original translator and unit bookmarks remain attached to their experiments.

The first library card now introduces routine, call, argument and returned result before the DLL example, with input → square-root operation → returned value labels. Java's two host panels connect each compatible JVM to its physical CPU; the portable class file is not described as universal CPU machine code. The IDE introduction locates editor, translator and debugger in one application. Virus signatures are explicitly recognition patterns, distinct from private-key digital signatures. These are reading supports for the existing AS objectives, not additional assessed requirements. Original QP/MS material and licensing content are unchanged.

Source/model verification: `node --test scripts/course-v3-section5-*.test.*` passed 39 tests with no failures and one existing skip for the optional public-original PDF directory. A direct model trace matched all four displayed Count/Total states and output 6; route checks confirm 32 positions, with reading preparation before both high-level translators and unchanged original bookmarks. The scoped pages were then generated. The full repository run passed 596 of 597 tests with the same skip and no failures; final S5/S6/S8 display adjustments passed 144 of 145 checks with the same skip. Chrome checked the four revised S5 positions at desktop and 390px, navigation/answer concealment and no-JavaScript reading. Screenshot review caught missing narrow-layout Count/Total/Next condition labels in the new trace; these now use the existing responsive table convention and were rechecked visually and in the browser. `git diff --check` passed. Student trial teaching and physical projection remain unverified; earlier acceptance records below describe their dated versions.

## Beginner explanation update, 2026-12-01

Lesson 029 now presents formatting in four separate classroom positions: a known-empty volume without a file system, creating its records, saving `photo.jpg` in blocks 2 and 5, and reopening it through the file records. Management information is shown separately from eight illustrative data blocks. The model does not imply that formatting creates physical blocks, that every empty volume is unformatted, or that every file system uses FAT. Predict/explain and tool-selection questions stay beside the relevant steps with answers initially folded.

DLL teaching first compares two incorporated copies of a drawing routine with one separately installed library. A second material follows a compatible correction, then tests an incompatible routine-name change. Optional Quick recap explanations introduce the vocabulary before the later translator lessons. The existing utility/library objectives, unit bookmarks, checkpoint and original QP/MS extracts are retained. Lesson 029 has 16 classroom positions; the chapter has 31.

Verification: the Section 5 scoped render passed. Its 40 Node tests reported 39 passes and one skip (the optional public-original PDF hash check needs `AS9618_PAST_PAPER_PUBLIC_ROOT`). Chrome checks passed at 1366×900 and 390×844 for the four formatting positions, answer opening/closing on navigation, both reading modes, enlargement, the DLL legacy bookmark and continuation. There was no page-level horizontal overflow on the checked narrow layouts or browser script error. All 16 materials remained readable with JavaScript disabled. Desktop and narrow-layout screenshots were inspected. Student trial teaching and physical classroom projection have not been performed.

The 2026-11-11 review covers the 5.1 diagrams and the 15-mark checkpoint. The teacher’s 2023–2025 archive supplies the named local papers. The 2022 and 2026 source links below lead to public copies of Cambridge’s question papers and mark schemes. Page references use one-based PDF pages.

## 5.1 diagram sources

| Diagram | Cambridge question and command | QP / MS pages | Evidence to show |
| --- | --- | --- | --- |
| 5.1.1 OS purpose | 9618/11 M/J 2025 Q6(b), Describe | 11 / 10 | A user request reaches the hardware through an interface. The OS supplies common services for files, peripherals, memory and processes. Without those services, an ordinary application depends on firmware or its own hardware-specific routines. |
| 5.1.2 Memory and processes | 9618/12 M/J 2024 Q6, Explain | 13 / 9 | Keep data from active programs in RAM and prevent overwrites. Show one core switching from a paused process to the next scheduled process. |
| 5.1.2 Files | 9618/11 O/N 2024 Q4(a)(i), Describe | 9 / 7 | A directory entry locates a file. Allocated storage holds its data. The OS supports operations such as creating, renaming, opening and reading files. |
| 5.1.2 Security | 9618/13 M/J 2022 Q4(a), Describe. Also 9618/11 O/N 2025 Q5(a)(ii), State | 9 / 6 and 10 / 8 | Accounts and passwords identify authorised users. Permissions determine whether a particular access request succeeds. |
| 5.1.2 Hardware | 9618/11 M/J 2023 Q3(a), Describe | 8 / 5 | A driver communicates with a peripheral. A buffer handles the speed difference between sender and receiver. An interrupt signals the OS. |
| 5.1.3 Formatter and compression | 9618/13 O/N 2023 Q5(b)(i–ii), Explain / Describe | 8 / 6 | Initialise the disk with a file system and allocation records. Smaller files save storage space and shorten transmission time. |
| 5.1.3 Virus checker | 9618/13 M/J 2023 Q6(b), Identify and describe | 11 / 9 | Compare scanned files with regularly updated virus signatures, then block the download or quarantine an identified threat. The paper asks for two security tools. The diagram uses the antivirus example. |
| 5.1.3 Defragmentation | 9618/11 M/J 2023 Q3(c), Explain | 8 / 6 | Reorder a magnetic disk’s file blocks into contiguous positions. The head travels less when reading the file, reducing access time. |
| 5.1.3 Disk analysis / repair | 9618/12 O/N 2023 Q8(b), Identify / Explain | 13 / 9 | The scheme accepts identification and marking of bad sectors and possible recovery of damaged data. Contents analysis can also show which folders use storage. The capacity diagram draws on the textbook. |
| 5.1.3 Back-up | 9618/11 O/N 2024 Q4(a)(ii), Explain | 9 / 7 | Automatically create regular copies, then restore a surviving copy after loss. |
| 5.1.4 Program libraries and DLLs | 9618/12 M/J 2023 Q7(a)(i–ii), Define / Explain. Also 9618/13 O/N 2025 Q8(b), Explain | 13 / 9 and 15 / 12 | Import and call existing routines, reducing development and testing time. A separate DLL can serve multiple applications. A compatible fix can be delivered without rebuilding the caller. |

The five management categories appear together in [the 2022 Describe question](https://dynamicpapers.com/wp-content/uploads/2015/09/9618_s22_qp_13.pdf#page=9) and its [Cambridge marking table](https://papers.xtremepape.rs/CAIE/AS%20and%20A%20Level/Computer%20Science%20%28for%20first%20examination%20in%202021%29%20%289618%29/9618_s22_ms_13.pdf#page=6).

The memory figure also uses 9618/12 M/J 2026 Q7(a)(ii). The Identify question and its scheme accept dynamic allocation, release on exit and preventing two processes from accessing the same memory. The diagram uses a private cell at address 101: B’s attempted write leaves A’s value intact. [Question, p12](https://pastpapers.papacambridge.com/directories/CAIE/CAIE-pastpapers/upload/9618_s26_qp_12.pdf#page=12) · [Mark scheme, p15](https://pastpapers.papacambridge.com/directories/CAIE/CAIE-pastpapers/upload/9618_s26_ms_12.pdf#page=15).

The local Hodder *AS & A Level Computer Science Complete Book* illustrates protection of private memory (PDF p223), background antivirus scanning (pp227–228) and disk capacity analysis (p230). In the memory example, a competing process attempts to write to another process’s private location. The antivirus diagram shows foreground work continuing during scanning. The scoring point from Q6(b) concerns virus detection and handling. The textbook supplies the background-running detail.

## 5.1 checkpoint

| Order / ID | Assessed task | Cambridge paper | Marks |
| --- | --- | --- | ---: |
| 1 · E5C01 | Match five utility programs to their purposes | 9618/12 O/N 2022 Q1(a), QP p2, MS p3 | 5 |
| 2 · E039 | Explain how memory and process management support multitasking | 9618/12 M/J 2024 Q6, QP p13, MS p9 | 4 |
| 3 · E040 | Define a program library and explain two DLL benefits | 9618/12 M/J 2023 Q7(a)(i–ii), QP p13, MS p9 | 6 |

E5C01 gives one mark for each correct line. The unused purpose describes compression. E039 caps each management category at three of four marks. E040 gives two marks for the definition and two benefit–explanation pairs for the DLL. The checkpoint totals 15 marks.

For E5C01, the published 144 dpi extracts show the complete question with six choices and five official solution lines. Both PDF hashes, crop regions, PNG hashes and dimensions are recorded in `scripts/course-v3-section5-extra-papers.mjs`. The original files were downloaded to a temporary directory, checked against the cuts and kept outside the teacher archive. The matching, crop and source-hash tests passed with `AS9618_PAST_PAPER_PUBLIC_ROOT` pointing at that directory. To repeat the original-byte check, place the linked PDFs in one directory under their original filenames and supply the same variable. [Original question](https://dynamicpapers.com/wp-content/uploads/2015/09/9618_w22_qp_12.pdf#page=2) · [Official mark scheme](https://dynamicpapers.com/wp-content/uploads/2015/09/9618_w22_ms_12.pdf#page=3).

The complete paper pool now contains 13 source groups, 17 selected parts and 49 marks. The three checkpoint questions above are a subset of this pool.

## Classroom verification, 2026-11-11

The active chapter has eight numbered subsections and a separate 15-mark checkpoint. Its five lesson pages contain 27 classroom positions: 15 OS/library visuals, three checkpoint questions, three interactive translators, one comparison table, one Java diagram and four IDE views. Additional past papers and teacher-written practice remain available below each lesson.

- Ran the section-specific build and the course’s 533 Node tests with both the local and public original PDFs available. All passed with zero skips. The assembler produced the relocated operand, the compiler ran its last successful executable after a failed rebuild, and the interpreter skipped the loop body when the limit was zero.
- Compared the scoped build with a default full render in an isolated working copy. The six chapter HTML files, four generated script/style files, five course-contract lessons and all 32 referenced original exam images matched. Previously registered lead images were removed from the active S5 manifest; the historical files are still on disk.
- In Chrome at 1366 × 768 and 390 × 844, followed all nine index links, stepped through all 27 materials in both directions and checked old unit, concept and moved-question bookmarks. Switched between both modes on all five pages. The three checkpoint question sheets, teacher solutions and official schemes could be opened independently. Enlarged materials retained their content and interactive state. No horizontal page overflow, missing resources or browser errors were observed.
- With JavaScript disabled, the five pages remained readable and the native mark-scheme controls still opened their original extracts. The browser checks used a simulated mobile viewport. Physical phone and classroom projector testing was not performed.

## Syllabus and depth

Source: `/Users/kw/Documents/Teaching/AS CS 9618/syllabus/9618-2027-2029-syllabus-v2.pdf`, printed/PDF page 23. SHA-256: `c8a4c6d033c07c6d8025689abed5ef481d581c28bae640986d275303ed6c08bc`.

The source was extracted and visually inspected. Section 5 requires:

- Why an OS is needed, and memory, file, security, hardware and process management.
- The need for disk formatting, virus checking, defragmentation, disk contents analysis/repair, compression and back-up software.
- Program libraries, reuse and developer benefits, including DLL files.
- The need for assemblers, compilers and interpreters; compiler/interpreter benefits, drawbacks and justified choices.
- Awareness of combined partial compilation and interpretation, with Java console mode as the example.
- IDE coding prompts, dynamic syntax checks, prettyprint, expanding/collapsing code, single stepping, breakpoints, variables, expressions and a report window.

Page 35 was also extracted and visually inspected. Named scheduling algorithms, formal process states, virtual memory/paging/segmentation, compiler stages, BNF and RPN are A Level Section 16 material. An AS explanation may use a simple resource-sharing example without making that advanced detail an assessed prerequisite.

## 2026-09-29 source review

The original QP/MS files were read from `/Users/kw/Documents/Teaching/AS CS 9618/past-papers`. All source hashes match the existing manifest. All 15 existing extract image hashes and dimensions match the manifest; all 15 displayed extracts were visually inspected and readable-text crop edges checked. No original source or existing extract was changed.

| ID | Original source | QP / MS pages | Required teaching before assignment |
| --- | --- | --- | --- |
| E039 | 9618/12 May/June 2024, Q6, 4 marks | 13 / 9 | Memory **and** process management |
| E040 | 9618/12 May/June 2023, Q7(a)(i–ii), 6 marks | 13 / 9 | Library definition and DLL benefits |
| E041 | 9618/12 Oct/Nov 2023, Q8(b), 3 marks | 13 / 9 | Non-security maintenance utilities; alternatives in the MS include formatting, repair, compression and defragmentation |
| E042 | 9618/12 Oct/Nov 2025, Q10(a), 4 marks | 15 / 11 | Interpreter/compiler benefits at different development stages |
| E043 | 9618/12 May/June 2023, Q7(b), 3 marks | 13 / 9 | Justifying a translator choice during development |
| E044 | 9618/12 May/June 2023, Q7(c), 4 marks | 13–14 / 10 | Coding prompts, syntax checks, breakpoints and single stepping |

E042 needs the comparison lesson, rather than being assigned immediately after identifying the three translator types. E043 gives no mark for the name alone and accepts a justified compiler choice as well as an interpreter choice. E039 caps either management task at three of the available four marks. These limits remain reflected in the teacher explanations.

### Selections added in September

Six coherent source groups add nine selected parts and 20 marks. Combined with the six existing groups, the sequence has 12 groups, 16 selected parts and 44 marks. These are interleaved teaching opportunities, not a single timed examination.

| ID | Original source | QP / MS pages | Objective mapping | Placement |
| --- | --- | --- | --- | --- |
| E5D01 | 9618/11 Oct/Nov 2025, Q5(a)(i–ii), 4 marks | 10 / 8 | S5.01.A04, A05 | After security and device management |
| E5D02 | 9618/11 Oct/Nov 2024, Q4(a)(i–ii), 4 marks | 9 / 7 | S5.01.A03; S5.02.A06 | After back-up; recalls previously taught file management |
| E5D03 | 9618/13 Oct/Nov 2023, Q5(b)(i–ii), 5 marks | 8 / 6 | S5.02.A01, A05 | After compression and formatting |
| E5D04 | 9618/13 May/June 2025, Q3(a), 4 marks | 6 / 6 | S5.04.A02, A03 | After compiler and interpreter mechanisms |
| E5D05 | 9618/11 Oct/Nov 2023, Q6(b), 1 mark | 11 / 8 | S5.06.A01 | After Java compilation, bytecode and JVM execution |
| E5D06 | 9618/11 Oct/Nov 2024, Q4(d)(i), 2 marks | 9–10 / 8 | S5.07.A04 | After prettyprint and expanding/collapsing code |

The new module records each local relative PDF path, original SHA-256, selected page and bounding box, crop-specification SHA-256, image SHA-256 and image dimensions. Its import validates the extract hashes, geometry, dimensions and mark totals. It does not require the private archive to build the site.

All 15 new extracts were rendered at 144 dpi and visually inspected alongside their corresponding QP/MS extract. The six relevant full QP pages were also inspected. Context, question numbers, marks and necessary parent text are retained. Crop-edge checks found no clipped readable glyphs. Scanner barcode glyphs are not teaching text and are excluded from this check. Source QP/MS text was compared to the teacher solutions and marking explanations. No download, PDF alteration or replacement of existing assets was needed.

### September coverage notes

- E5D03 accepts a file allocation table as an allocation-record example. It should not imply that every file system uses FAT. Error checking applies to a full format; a quick format may omit a surface check.
- E5D04 uses the paper's simplified interpreter model, which permits immediate correction and continuation. The explanation makes clear that the ability to resume depends on the interpreter/environment. Successful compilation does not prove logical correctness; `.exe` is an accepted example, not a universal extension.
- E5D05 provides a genuine question about why partial compilation and interpretation are combined. It does not specifically ask the student to trace Java filenames or individual JVM stages; those remain teaching examples and clearly identified teacher checks.
- E5D06 excludes prettyprint. The selected model answer directly assesses expanding/collapsing code, so its mapping is A04 only. Although the MS also accepts auto-indentation or auto-formatting, this question is not recorded as directly assessing the excluded prettyprint objective A03.
- The additions target missing concepts rather than giving every small teaching step a separate original question. There is no newly selected direct question on the need for an assembler or virus checker. The local assembler questions found concern two-pass translation rather than this introduction. Use identified teacher checks for those concepts and retain honest syllabus coverage independently of past-paper frequency.
- E041 permits disk analysis/repair, but students can instead choose another utility. E044 allows variable inspection within its breakpoint/stepping explanations, but does not separately assess every report-window or expression-watch detail. These are still required teaching and checking points.

### September checks

- Imported `scripts/course-v3-section5-extra-papers.mjs`: six questions, nine parts, 20 marks; crop, PNG hash, dimension and total-mark checks passed.
- Compared the existing selections' local original-PDF hashes and all 15 PNG hashes/dimensions with `scripts/past-paper-source-manifest.json`: passed.
- Extracted original PDF text, checked crop boundaries and visually reviewed all 30 existing/new QP/MS extracts: passed.
- Full-site generation and browser checks are handled by the main Section 5 implementation; they are not claimed by this source review.


## Historical classroom acceptance, 2026-09-29

These results refer to the September classroom version. It used `scripts/course-v3-section5-journey.mjs` across five routes with 19 concept groups, 29 objectives and 23 original teaching-unit identities. Eleven suggested teaching segments provide flexible stopping points, without a fixed total-time limit. Previous interactive bookmarks for processes, libraries, DLLs and debugging are preserved.

| Route | Concept groups | Teaching route |
| --- | ---: | --- |
| lesson-028 | 5 | Common OS services; working memory; files and permissions; devices; process progress |
| lesson-029 | 6 | Formatting/checking; HDD placement; malware and recovery; compression/tool choice; library calls; DLLs |
| lesson-030 | 3 | Assembly translation; building and running; interpreted control flow |
| lesson-031 | 2 | Justified translator choices; Java source, bytecode and runtime |
| lesson-032 | 3 | Editor feedback; presentation; evidence from debugging |

Every group contains three or more explanatory steps, a concrete situation, a short teacher-written understanding check, a takeaway and a connection to the next concept. Preceding knowledge is recalled where needed. Existing authored practice remains available in the optional consolidation area. The same DOM/content serves Classroom and Full reading, so experiments retain state during view changes; “Teach from this point” returns from the reading position. Answers are closed when changing teaching steps. “Hide answers” retains the question itself. Arrow-key navigation does not intercept input controls or scrollable code/table/paper regions.

Thirteen distinct deterministic lab types are used in fifteen concept placements: utilities appear separately for HDD, backup and combined tool selection; the editor demonstration covers feedback and presentation. Resets restore each concept's intended initial scenario. Compiler/Java examples distinguish source, built code and last output; the debugger displays code alongside variable and output evidence on laptop layouts.

### Illustrations

Built-in ImageGen created and visually reviewed:

- `web/assets/course-v3/section-5/classroom-workstation.png`: distinguish application, computer and printer in a familiar task.
- `web/assets/course-v3/section-5/backup-devices.png`: distinguish the working device from a separate recovery copy.

Exact prompts, purpose, review notes and SHA-256 hashes are saved in `scripts/course-v3-section5-classroom-images.json`. No CLI image-generation fallback was used. An additional reproducible `hdd-fragmentation.svg` explains moving-head access and block placement; it explicitly labels its block map as simplified. Illustrations support click-to-enlarge.

### Local acceptance

- `node scripts/render-course-v3.mjs`: passed; rebuilt the 93-page course and source contract. A before/after file-hash inventory confirmed that existing page-content changes were limited to Section 5; shared changes remove the obsolete Section 5 script/style payload in favour of section-specific assets.
- Section 3/4/5 model and classroom/source tests: passed. Section 5 checks include objective coverage, prerequisite order, original-PDF and image integrity, arithmetic consistency, hidden answers and bookmark continuity.
- Chrome traversed all 190 teaching positions at 1440×900, 1920×1080, 1366×768 and 390×844. Page horizontal overflow was zero in all four sizes, and Full reading exposed every group.
- Browser operations passed: illustration zoom/Escape; keyboard advancement; printer and RAM actions; HDD reordering/reset; restoring a surviving backup; library input validation; old versus rebuilt executable; interpreted zero-iteration and skipped-branch paths; Java runtime absence; code folding; debugger breakpoint/step/continue/correction; group reset; answer hiding; deep links; returning from Full reading; JavaScript-disabled reading fallback.
- Touch navigation passed in a touch-enabled Chrome context. Shared-page smoke checks passed for Sections 1, 3, 4, 6 and 12. No browser script errors or missing page images were observed.
- Screenshots of initial teaching pages, explanation stages, HDD diagrams, Java, debugging and official-paper presentation were inspected. The debugger was adjusted so source and changing evidence remain alongside each other at laptop widths.
- JavaScript syntax checks and `git diff --check`: passed.

Actual classroom HDMI projection and the standalone smart-screen browser were not available for testing. No remote publication or Git push was performed. Offline ZIP packaging was outside this local webpage acceptance.

## Terminology review, 2026-11-19

Reviewed the five active lesson routes (27 classroom positions), translator controls and status messages, teacher-written practice and the accompanying teacher answers. The source review used the local 2027–2029 Version 2 syllabus, p23, and the original Cambridge mark-scheme pages below. This pass does not claim to verify a newer syllabus version or prove a phrase absent from every Cambridge publication.

| Source | Wording used in this chapter |
| --- | --- |
| Syllabus p23, Section 5.2; 9618/13 M/J 2025 Q3(a), MS p6 | An assembler translates assembly language into machine code; a compiler translates the whole high-level program and produces an executable file; an interpreter translates and executes one line/statement at a time. |
| Syllabus p23; 9618/11 O/N 2023 Q6(c), MS p8; 9618/11 O/N 2024 Q4(d), MS p8 | Use **prettyprint**, **expand/collapse code blocks**, **breakpoints**, **single stepping** and **report window** as the feature names. A report window shows variable values and how they change as each line runs. |
| 9618/12 M/J 2023 Q7(a–c), MS pp9–10 | Program libraries contain pre-written/pre-compiled/pre-tested subroutines called by other programs. Compiler/interpreter choices need scenario-specific reasons; IDE features need a description of their behaviour. |
| 9618/11 O/N 2023 Q6(b), MS p8 | Partial compilation and interpretation support running on different platforms. Java bytecode/JVM illustrate this route; JIT details are labelled supporting extension. |

Changes replace student-facing “emit” and “machine words” with translation/production of machine code, distinguish declared data from executable instructions, and replace “Compile one line” with “Next compilation step” so the animation does not define compilation as line-by-line execution. The compiler model's custom instruction names/encodings are explicitly labelled as a teaching example. The report-window figure now contains variable values before and after a step, and the related objective and practice answer use the same description. Original QP/MS crops, source identities and executable model behaviour are unchanged.

Validation for this wording pass: `node --test scripts/course-v3-section5-models.test.cjs scripts/course-v3-section5-translators.test.mjs` passed all 27 tests with no skips. The 12 interactive checks also completed: 11 passed and the public-original PDF hash check skipped because `AS9618_PAST_PAPER_PUBLIC_ROOT` was not supplied. `git diff --check` passed for the edited files. Chapter regeneration and cross-chapter checks are performed by the combined Sections 4–7 review.

Combined verification completed on 2026-11-19: scoped pages regenerated; all 39 Section 5 tests passed without skips after the two public 2022 PDFs were downloaded to temporary storage and their hashes verified. Browser spot-check of lesson-032 confirmed the report window displays variable values before and after single stepping.

## First-use teaching audit, 2026-12-01

The active five-lesson route contains 29 teaching materials, covering seven mapped requirements and 29 atomic objectives. All 42 audited concepts now have separate first-mention, first-required-use and teaching references, plus a real published application check. The cross-chapter [ledger](../teacher/pages.tsv) preserves the initial findings, repair decisions and independent review evidence. Review probes are separate from actual student exercises; additional past-paper practice is explicitly disclosed and never used as prerequisite teaching.

| Location | Repair |
| --- | --- |
| L028 · OS overview, files, security and processes | Identify the OS and driver as software; introduce file-system records, authentication/permissions/logs and running-process/scheduler roles before their diagrams. |
| L029 · formatting, virus checker and libraries | Keep required definitions visible before examples; distinguish a volume/file system, detection signatures, routine arguments, compiled executable files and compatible DLL interfaces. |
| L030 · assembler, compiler and interpreter | Explain the translation need and software identities before controls. Separate source, translated instructions/executable, CPU execution and displayed output. Link the assembler back to L025. |
| L030 · shared program | Preserve the structured Read → Add → Store explanation and explicit True/False loop branches; basic pseudocode remains the agreed starting knowledge. |
| L031–032 · Java and debugging | Identify bytecode/JVM and debugger tools before the diagrams. Distinguish a report window from printed program output. |
| L028–032 · application checks | Add five focused transfer questions for OS/interface roles, authentication/logs, returned library values, prettyprint/folding and debugging new values. Reuse existing checks and original questions elsewhere. |

The 16 resolved issues include the application-check gap found during final review. Independent review covered all 29 current materials, including the five added questions. In the debugging transfer, Quantity 5 and Delivery 2 produce Cost 10 after one assignment; the watched intended expression is 20 and OUTPUT has not run. This checks reasoning rather than copying the pictured answer.

The current official [Cambridge 2027–2029 syllabus](https://www.cambridgeinternational.org/Images/721397-2027-2029-syllabus.pdf), Version 3 (October 2026), retains the Section 5 translation requirements on p23; its change note concerns the resource link on p43. Teaching follows Cambridge's assembler-software, compiler/interpreter and Java combined-route terminology. The existing Section 7 Cambridge licence conventions are retained; OSI wording is not substituted for the exam convention.

GPT's in-app browser verified all three translators in ordinary and enlarged views: assembly passes, compilation versus execution, edited source versus an older build, interpretation, resets and the zero-iteration case. The compiler retained output 6 from its old build after changing the increment to 4, then produced 12 after rebuilding. Desktop and 390 px views of the revised explanations were inspected. A student trial and physical classroom projection have not been performed.

Final acceptance: 29/29 materials independently passed, 29 objectives and 42 concepts have evidence, 16 issues are resolved and none remain pending. The final full-suite and isolated browser results are recorded in [README](../README.md); its remaining optional public-PDF skip does not imply that the original PDF bytes were reverified in this pass.
