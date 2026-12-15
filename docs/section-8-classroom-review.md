# Section 8 · Databases

## 2026-12-15 题前教学复核

逐卷对照 [9618 考纲 2027–2029 V3 第 25–27 页](https://www.cambridgeinternational.org/Images/721397-2027-2029-syllabus.pdf#page=25) 与 2023–2025 年 5/6 月和 10/11 月 11、12、13 卷共 18 套题干和评分标准，含跨章小问。以下列出本轮修订依据，后文保留此前验收记录。

**补充核对（不计入 36 套统计）**　[9618/12 O/N 2021 Q6(c)(i–ii) 题卷与评分标准](https://ciebuddy.com/mark-schemes/9618/w21-12)。[S8.07 的 SQL 分类](../web/course-v3/section-8/index.html#languages)可用同一张交易表做两次判断。合计符合条件的数量用 DML，增加日期字段则改动表结构，用 DDL。原题给出语言类别，评分看具体语句。

- 9618/12 O/N 2023 Q2(b)（QP、MS 第 4 页）和 9618/12 O/N 2024 Q6(a)（QP 第 8 页，MS 第 7 页）涉及并发访问、记录锁和表锁。[两个前台的并发更新](../web/course-v3/section-8/index.html#isolation) 展示两人从 5 各加一次为何可能只得到 6，先锁定、读写、释放后让另一方重读即可得到 7。[总结](../web/course-v3/section-8/index.html#files-summary) 后用 [预约最后一个号](../web/course-v3/section-8/index.html#clinic) 要求学生说明锁和重读的作用。
- 9618/13 M/J 2023 Q4(b)（MS 第 6 页）允许从额外检索键或未选为主键的候选键解释 secondary key。[键的比较](../web/course-v3/section-8/index.html#keys-summary) 将检索用途与唯一性分开。
- 9618/13 M/J 2025 Q6(d)(i)（MS 第 11 页）可用关系、视图、数据类型和有效性规则作答，见 [结构与完整性](../web/course-v3/section-8/index.html#structure-summary)。9618/13 O/N 2025 Q5(d)（MS 第 9 页）与第六章交叉，[安全总结](../web/course-v3/section-8/index.html#security-summary) 说明双因素认证如何限制凭单一密码登录。
- 本版共 149 页、18 张总结、20 组真题、13 道自拟题。离线浏览器在 1280 × 720 和 390 × 844 各检查 280 个常规状态，计入评分点和示例答案后各为 346 个。

Approved and published on 14 December 2026. Open the [presentation](../web/course-v3/section-8/index.html) directly in Chrome. The [five-table PostgreSQL workbench](../web/course-v3/section-8/workbench/index.html), [reading lessons](../web/course-v3/section-8/reading/lesson-042/index.html), [experiments](../web/course-v3/section-8/reading/labs.html) and all 58 paper extracts travel with the chapter.

The [review notes](../teacher/index.html#chapter/8), [syllabus mapping](../teacher/index.html#goals/8) and [source audit](../web/course-v3/section-8/papers/sources.json) record the approval evidence. The course index opens the six lesson bookmarks. The 12 earlier lesson URLs forward to teaching slides, reading material or the appropriate workbench panel.

The released workbench has its own browser storage. No existing library, backup or learning progress is migrated. The active course and release tools read the approved public chapter. Historical audits load the earlier authoring sources separately.

## Release checks

- Rebuilding without the 588 retired web files from Sections 1–8, the Section 8 preview, the former Section 8 authoring modules and their answer register produced identical course and Section 6 ZIPs. The 118 published chapter files also matched their extracted copies byte for byte.
- The standalone course and extracted chapter each passed 31 checks in offline Chrome at 1280 × 720 and 390 × 844. The checks include 149 slides, 334 display states, 354 local destinations and the PostgreSQL workbench. The unpacked student gateway opened all six lesson targets and all 12 compatibility entrances.
- All 469 original anchors resolved in the default, reading and print modes. Lesson 048 still uses the complete E065 question and its five images. Keep those separate from the four subquestions published in the database chapter.

---

# Historical classroom implementation · 1 December 2026

The following notes describe the earlier lesson cards and their HTTP-only workbench.

The chapter uses English explanations for database beginners. Eleven subsections replace the previous 35-concept route while retaining six public lesson URLs, all 40 objective IDs, all 37 original knowledge-unit links and 35 original concept links. Old stage suffixes resolve to the corresponding replacement material. Where teaching has moved to another page, an explicit bookmark link forwards to that page; the no-JavaScript view retains a usable link.

| Page | Subsections | Stage boundary |
| --- | --- | --- |
| Lesson 042 | 8.1.1 flat-file comparison; 8.1.2 relational terms and matching ER model | — |
| Lesson 043 | 8.1.3 three worked normal forms; 8.1.4 four 3NF judgements | Database concepts |
| Lesson 044 | 8.2.1 DBMS features; 8.2.2 developer interface and query processor | DBMS |
| Lesson 045 | 8.3.1 DDL; 8.3.2 DML; 8.3.3 SQL and reading statements | — |
| Lesson 046 | 8.3.4 complete SQL definitions and alterations | — |
| Lesson 047 | 8.3.5 querying and maintaining records | DDL and DML |

There are 65 teaching materials. Classroom presents one material or question at a time; Full reading uses the same complete DOM. Answers close on navigation. Tables, diagrams and original extracts can be enlarged. Printing supports question-only and teacher-answer versions, including folded extension questions, then restores the prior screen state. Subsection numbers are not fixed lesson durations.

The shared fixture contains Member, MemberCard, Book, Copy and Loan. It supplies the reading tables and real SQL database. MemberID and SchoolEmail illustrate candidate keys; TutorGroup illustrates a secondary retrieval key. MemberCard permits at most one current card per member. Loan represents historical Member–Copy associations using a separate LoanID, preserving repeat borrowing. The E-R diagram uses a single line for one and three branches for many, with selectable relationship highlighting. Optional participation is stated in the business rules. Vocabulary controls locate an entity, table, record and field.

Independent shop orders demonstrate removal of repeating groups, partial dependencies and transitive dependencies. Business rules and keys accompany every example. The final relations reconstruct all three original order lines. The 3NF judgement cases include a repeating group, a partial dependency, a transitive dependency and a valid design. An absent M:N relationship alone is not taught as proof of 3NF.

The December comprehension revision starts with Asha's two borrowing events and four fields. A partial email update makes the inconsistency visible before the related-table solution. Selected Member and Loan fields introduce a manual identifier lookup; separate cards then introduce Book/Copy, MemberCard and the remaining Member/Loan data. The complete flat-file comparison remains available as a folded reference. These reading views derive from the existing fixture and do not change the DBMS data or schema.

Before 2NF, students predict what ProductID alone can determine, then use the differing quantities for P1 on orders 501 and 502 to establish why the complete pair is needed. The explanation distinguishes functional dependency from causation and from coincidental sample values. After 3NF, a separate name-change example contrasts inconsistent duplicated names with one updated Customer record and two retrieved results. Quick recap controls support weaker prerequisites; nearby prediction, explanation and transfer questions have independently folded answers. These checks are teaching prompts, not automatically scored evidence of mastery.

The full-chapter follow-up also makes program–data dependency visible through a changed file layout, and data isolation through matching a contact file to a borrowing file. NULL is explained before the key definitions using missing values, zero and empty text. Key minimality, drawing a relationship from business rules and the actual records inspected during an index lookup have short checks. MemberName connects requirements, model, schema, metadata and stored values; the existing table-designer form adds Note before SQL writing is required. The query-processor example retains the real SELECT and results, adds intermediate name checks and value retrieval, and translates common EXPLAIN labels without promising a fixed physical plan.

Two reading-only ExampleMember/ExampleLoan definitions precede the full five-table DDL. They have no run buttons and do not change the shared library. Separate paper examples explain NULL aggregates and secondary sorting; their rows are kept in `section8BridgeExamples`, independently of the library fixture. GROUP BY and JOIN each have a small writing task before the combined query. The three record-maintenance cards explicitly form one continuous INSERT → UPDATE → DELETE sequence: from four members/five loans to five members/four loans, retaining Elena and Chen. Selecting a different example does not reset the database. All student-facing additions remain in English.

## Shared Library DBMS

`course-v3-section8-dbms-data.mjs` defines the shared records, SQL definitions, examples and roles. The workbench modules implement seven panels: Data, Model & schema, Dictionary, Integrity, Users & groups, Backup, and Developer & SQL. The existing vendored PGlite 0.5.8 engine is reused without dependency changes.

- One workbench per page, opened from any teaching card. Choosing a card/example prepares an editor without executing SQL or resetting records.
- Actual PostgreSQL executes definitions, queries, record maintenance, constraints, grants and EXPLAIN. Results preserve duplicate column labels and NULL values.
- The dictionary reads current system metadata, including types, lengths, nullability, constraints, FK targets and indexes. Schema and permissions panels are labelled administrative teaching views. Data and SQL use the selected identity; denied table reads do not leak their records.
- The Student inherits SELECT from library_readers; Librarian inherits record maintenance from library_writers. Individual grants and group grants can be changed by Administrator. These are simulated classroom identities, not online accounts or an authentication boundary.
- CREATE DATABASE creates a real separate database. The student must explicitly Connect before executing its table definitions. The engine maintains one active connection, preserving the cluster when switching databases.
- Guided SQL and an editable mode share the current state. The complete DDL and the five-table insert script remain available statically, together with expected query results.
- A teaching backup preserves the complete cluster, selected database and user. Restore recovers structures, records and grants and removes subsequent changes. A simulated outage demonstrates data unavailability and recovery. The teaching backup and automatic progress save are distinct; neither is represented as an off-device backup.
- IndexedDB stores a versioned gzip snapshot after completed operations. Compare-and-swap revisions reject stale tab writes without automatically rerunning SQL. A conflicting tab restores the winning saved state.
- Errors roll back an unfinished explicit transaction. The 20-second SQL watchdog stops a hung Worker; a subsequent request restores the most recent completed snapshot. Incompatible or unreadable saved work is preserved. Storage failures use an explicitly labelled temporary mode.
- Reset and teaching-backup restore require explicit confirmation because they replace the current workspace state. Page navigation waits for an in-progress operation/save.

The browser renders at most 100 result rows, 50 rows per displayed table and inspects up to 30 public tables. These bounds keep the classroom UI manageable; they are not database capacity claims. HTTP is required for Worker/WASM execution. Without JavaScript the complete authored teaching content remains readable.

## Original question selection

Three checkpoints contain 16 main parts, 51 marks in total. Four extension parts add 17 marks without interrupting the main route.

| Stage | Main selections | Marks |
| --- | --- | --- |
| Database concepts | E056, E8D01, E065A, E058, E8N01 | 14 |
| DBMS | E8N02, E059, E060, E065D | 14 |
| DDL and DML | E061B, E061C, E065C, E062, E063, E8N03, E8N04 | 23 |

Extensions: E057 (design, 6), E8D02 (referential integrity, 3), E065B (CREATE TABLE, 4), E8N05 (INSERT, 4).

| New selection | Original source | Marks |
| --- | --- | --- |
| E8N01 | 2025 O/N 9618/11 Q2(b): explain 3NF | 2 |
| E8N02 | 2023 M/J 9618/12 Q2(a): DBMS terms and descriptions | 4 |
| E8N03 | 2025 O/N 9618/11 Q2(c)(i): DELETE | 2 |
| E8N04 | 2023 M/J 9618/12 Q2(c)(iii): read and correct SQL | 4 |
| E8N05 | 2025 M/J 9618/13 Q6(b): INSERT | 4 |

Five records and 15 unaltered QP/MS crops are maintained in `course-v3-section8-new-papers.json`. Eleven original pages and all final crops were visually inspected. Tests verify PDF and PNG hashes, dimensions, crop review identities, exact re-rendered pixels and that crop boundaries do not intersect text. Required table definitions and original question context remain included. Earlier source records and split-source identities remain intact.

Hints, teacher reasoning and official mark schemes are independently folded. Official answers are unchanged; teacher interpretation distinguishes syllabus notation from executable PostgreSQL syntax where needed. Detailed coverage notes do not claim that these questions assess every taught SQL keyword or DBMS feature.

## Verification

### Comprehension revision · 2026-12-01

Source checks ran with `node --check scripts/course-v3-section8-concept-materials.mjs` and `node --test --test-skip-pattern='generated pages ship' scripts/course-v3-section8-classroom.test.mjs scripts/course-v3-section8-models.test.cjs`: 46 tests passed. Two regression checks cover the staged introduction, dependency counterexample, answer concealment and unchanged shared fixtures. The generated-page comparison was intentionally excluded until the coordinated chapter rebuild; an earlier run including it correctly reported the stale lesson-042 page. Browser layout and student comprehension require separate checks after integration.

The full-chapter follow-up passed syntax checks for the concept, DBMS, SQL and example modules. `node --test --test-skip-pattern='generated pages ship' scripts/course-v3-section8-classroom.test.mjs scripts/course-v3-section8-models.test.cjs scripts/course-v3-section8-sql.test.mjs` passed all 58 selected tests. New checks cover prerequisite placement, the absence of shared-workspace run controls on miniature DDL, real PostgreSQL primary/foreign-key rejection, GROUP BY/JOIN transfer results, NULL versus zero aggregates, tied sorting, misspelled-field errors and the continuous five-member/four-loan result. Miniature and paper examples leave the original library records and Fee NOT NULL rule intact. The generated-page comparison and browser acceptance remain part of the coordinated integration, rather than this source-only check.

### CIE wording and E-R notation revision · 2026-11-19

Teaching headings and explanations now use direct database terminology. Practice questions use explicit command words such as State, Identify, Describe and Explain. Authorial slogans have been removed from the active materials, overview and checkpoints; official question and mark-scheme extracts are unchanged.

The library E-R diagram and the one-to-one / one-to-many / many-to-many comparison use the single-line and three-branch convention visually checked against 2025 O/N 9618/13 Q5(a), MS page 8. The diagrams do not use numerical UML multiplicities, circles, bars or arrowheads to denote relationships. Attribute-list arrows identify foreign-key references; they are not relationship-end symbols. Optional card membership and other minimum participation rules remain explicit in the prose.

Terminology was also checked against 2023 M/J 9618/13 Q4(a–b), MS page 6, and 2024 M/J 9618/11 Q6(b), MS page 7. Flat-file limitations explicitly identify data redundancy, data inconsistency and program–data dependency. Secondary keys are defined by their additional retrieval purpose without categorically excluding unselected candidate keys. The logical schema is described as a DBMS-independent conceptual design, followed by the workbench's PostgreSQL implementation.

Review corrected three question/example inconsistencies: the one-loan-per-member question now specifies a hypothetical sample; the returned-loan aggregate answer gives the actual counts and totals; and ALTER describes unchanged record counts without assuming that a newly created database is populated.

Revision checks: targeted generation succeeded; 72 Section 8 tests passed without skips, including a relationship-symbol regression check. The revised returned-loan answer was executed in PostgreSQL and returned `(1, Asha, 1, 4)` and `(3, Chen, 1, 0)`. Browser checks covered all six pages at 1440px and 390px, both reading modes, keyboard relationship selection, highlighting of all three branches, diagram enlargement, hidden answers, local diagram scrolling, the legacy E-R bookmark, no-JavaScript display and 1920px projection layout. Screenshots of both diagrams and the narrow and projection layouts were visually reviewed. The complete browser backup, permission and persistence scenarios below were not repeated for this wording/diagram revision; their execution code was unchanged.

### Initial implementation acceptance

Executed after integration:

```sh
node scripts/render-course-v3.mjs --section8
node --test scripts/course-v3-section8-*.test.*
git diff --check
```

All 71 tests passed, with zero failures and zero skips. This includes retained model/SQL tests, the new shared DBMS tests, all teaching and bookmark mappings, original-source identities and the new crop checks.

Browser acceptance used the installed Chrome through the bundled Playwright runtime, with a fresh temporary profile and a local HTTP server. The computer-use connector was unavailable; no dependency installation was needed.

- All six pages at 1440px and 390px: no page-level horizontal overflow; local table/diagram scrolling retained.
- Classroom and Full reading, vocabulary and ER highlighting, image/table enlargement, old cross-page bookmarks, extension deep links and no-JavaScript reading passed.
- Question-only and answer print states include extension questions and restore the prior screen state.
- All seven DBMS panels at desktop and 390px; keyboard-accessible tabs and controls; no browser page errors.
- Real group and individual rights, SELECT revocation and denied Data display passed.
- Backup restored schema and records after changes and recovered the simulated outage.
- Lesson 044 to 045 and reload preserved a newly inserted record.
- A failed explicit transaction recovered; EXPLAIN did not execute an UPDATE.
- Concurrent writes from two tabs produced exactly one saved change and one conflict response.
- With IndexedDB unavailable, SQL remained usable and the UI reported temporary mode.
- An actual 25-second SQL request was interrupted by the 20-second watchdog. Recovery preserved the preceding saved insertion and discarded the unfinished update.
- A deliberately incompatible seedVersion remained unchanged, including its revision and saved Blob, while a temporary workspace was used.
- Screenshots at 390px, 1440px and 1920px were reviewed. Fixed pale table-header contrast and active-tab hover contrast. 1920px checks simulate projection resolution; physical classroom projector hardware was not tested.

Scope verification compared existing-file hashes against the pre-task working tree: no unrelated file changed. Existing Section 6/7 edits were preserved. Only Section 8 is regenerated; other entries in the shared course contract remain unchanged. No push, deployment, migration or dependency change was performed.


### Integrated verification · 2026-12-01

After the scoped rebuild, all generated-page comparisons passed in the combined Sections 4–8 run (255 passed, no failures, one optional S5 public-PDF skip). The full repository run passed 590 tests with the same skip. Chrome followed the six staged library-introduction cards, dependency bridge and 3NF name update, checked answer concealment after navigation and both reading modes, and found no page-level overflow in the selected 390px layouts. Screenshots of the two-table explanation, dependency bridge and narrow 3NF example were inspected. The sampled introduction remained readable without JavaScript. A separate deep-frozen-fixture import also confirmed that these materials do not mutate the library or order data. Student comprehension and physical classroom projection still require trial teaching.

### Second-pass integration · 2026-12-01

The expanded 65-material route has been generated. The full repository run passed 596 of 597 tests, with no failures and the existing optional S5 public-PDF skip. Final S5/S6/S8 display refinements passed 144 of 145 checks with the same skip. Chrome checked 17 revised S8 positions at 1366px and 390px within the 33-position cross-chapter acceptance run: no page overflow or script errors, answers close on navigation, and sampled lessons remain readable without JavaScript. Screenshot review led to folding the general query-processor recap and removing a duplicate question, keeping the concrete trace and one prediction visible. Actual PostgreSQL INSERT → UPDATE → DELETE produced five members and four loans; the result persisted from Lesson 047 to 044. A misspelled field produced an error, and the corrected query returned all five names. The original five-table fixture is byte-identical to HEAD. `git diff --check` passed. Student trial teaching and physical classroom projection remain unverified.

### Interaction and reading follow-up · 2026-12-01

Two concrete problems were reproduced and fixed. Enlarging vocabulary/ER visuals previously left their controls outside the modal and lost ancestor-dependent highlighting; the complete demo now moves together. The schema form previously quoted `Note` while the supplied SQL created lowercase `note`; new form attributes now follow the same unquoted-name convention. No existing workspace is migrated or deleted. Query starting-state choices, the continuous data-change exercise and individual/group permissions now use explicit branches or steps.

Chrome checked the seven DBMS panels, three forms, constraint errors, rights and inheritance, backup/outage/recovery, SQL correction/EXPLAIN, connections and cross-page saving. Both new browser regressions passed directly against generated pages, including 390px enlargement. GPT's embedded browser also passed ER switching within the enlarged view and DBMS startup with the saved library. Entry scripts/styles and the DBMS store/worker now request content-versioned resources. The final full run, with browser regression environment variables enabled, passed 600 of 601 tests; no failures, one optional S5 public-PDF skip. The fixture and CIE licence material remain unchanged; trial teaching and physical projection remain unverified.

### First-required concepts and operation wording · 2026-12-01

All 65 active teaching materials were read in route order, including diagram labels, worked results, writing tasks and workbench entry points. The baseline is mastery of the preceding chapters and basic pseudocode. First naming is distinguished from the first task that needs a concept. Existing keys, normal forms, dependency counterexamples, reconstruction, GROUP BY and JOIN transfer tasks were retained after reviewing their complete sequences.

The first Library DBMS entry now identifies the software and distinguishes opening the shared workspace from executing a request. The first integrity exercise opens its supplied request in Developer & SQL and gives prediction → load → Run SQL → inspect steps. Later integrity entries and the workbench repeat the same distinction; the dynamic example note explicitly says that loading has not executed SQL. The obsolete “Load this example” control name is replaced by the actual example buttons and selector. These changes do not alter query execution, constraints or the shared fixture.

The backup material retains its T0–T3 state trace and adds the actual cross-panel click sequence. The first DDL example checks whether Note already exists from the dictionary exercise, explaining an expected duplicate-column rejection. Its first question now asks about definition versus stored value; it no longer requires the DML label before the next card introduces that category.

Source/model validation ran with `node --test --test-skip-pattern='generated pages|first integrity exercise|schema form|vocabulary and ER' scripts/course-v3-section7-classroom.test.mjs scripts/course-v3-section7-models.test.cjs scripts/course-v3-section8-*.test.*`: 120 tests passed, none failed. Syntax and whitespace checks passed. A browser regression was added to verify that the first integrity entry only loads SQL and that the invalid foreign-key operation is attempted only after Run SQL; it awaits the coordinated page rebuild and browser run. No generated files were changed by this source pass. Default-visible evidence does not claim that closed plan-label glossaries or optional numerical activities have already been taught to a core-route reader; independent review and student trial remain separate acceptance steps.

A follow-up review added the five actual workbench controls to the visible DBMS tour: Write SQL, Run SQL, Connect, Select user and Restore starting library. The existing folded execution-plan glossary now ends with an explicitly optional Explain task, after its label definitions; this task is separate from the following core misspelled-field question. Optional evidence cites that exact disclosure, while core prerequisites remain visible without opening it. The follow-up source run passed 78 tests with generated-page checks excluded. The combined S7/S8 ledger passed strict quotation, disclosure and prerequisite-position validation with no structural errors; independent review remains a separate pending field rather than being inferred from those tests.

Final integration regression: `node scripts/render-course-v3.mjs --section8` regenerated the six lessons, including the optional plan task after its glossary. A direct source-to-published-HTML comparison found no stale material among the 102 S7/S8 teaching materials. With the documented local preview and installed Playwright module environment variables, `node --test scripts/course-v3-section8-browser.test.mjs` passed all three Chrome tests, with zero failures or skips. The checks covered vocabulary/E-R controls across enlargement, restoration and 390px layouts; Note creation and duplicate rejection; and loading the first invalid-reference request without executing it until Run SQL, followed by rejection with all five original loans retained. Author-ledger and independent-S5 content hashes matched the current inventory. No new teaching content or runtime behaviour changed during this regression pass; the final whole-repository test result is recorded by the integrating task.

Final ledger acceptance: all 65 materials independently passed; 40 objectives and 58 concepts have evidence, seven issues are resolved and none remain pending. Every concept points to a published application opportunity; closed plan-label explanations are explicitly optional and do not supply core prerequisites. GPT's in-app browser confirmed all seven workbench panels and the first integrity workflow: loading opens SQL without writing data, and Run SQL rejects the invalid member reference. The three isolated Chrome regressions passed again after final integration. Repository totals and preview limitations are recorded in [README](../README.md); no student trial is claimed.
