# Section 11 classroom review

## 2026-12-15 考纲与真题复核

核对 [2027–2029 考纲 v2](https://www.cambridgeinternational.org/Images/721397-2027-2029-syllabus.pdf) 第 29–30 页 11.1–11.3 两栏和[伪代码指南](https://www.cambridgeinternational.org/Images/721401-2027-2029-pseudocode-guide.pdf)。查阅 2023–2025 年两季 21–23 共 18 套 QP/MS，核对现有 10 份 insert 的接口名称。S、W 分别表示 5/6 月、10/11 月，页码为 QP / MS。历史题的转换、日期、大小写等接口依各卷说明使用，不把所有旧函数名列为默写要求。40 个教学组补入题前 Key points，新增 21 道折叠变式。下表记录代表性题源。

| 代表题与分值 | 教学入口 | 新增或强化的得分动作与变式 |
|---|---|---|
| 23/W/24 Q2(a) 5 分，3 / 5；22/S/24 Q2(b) 5 分，6 / 6 | [072 · 文字转伪代码](../web/course-v3/lesson-072/index.html#program-booking-structured-english)、[流程图转伪代码](../web/course-v3/lesson-072/index.html#program-booking-flowchart) | 在正文讲清一次性操作、循环体、分支汇合和回边。用新输入检查累计、计数和终止。 |
| 21/S/24 Q6(b) 2 分，14 / 9；21/S/23 Q1(c) 3 分，3 / 3 | [074 · 精度](../web/course-v3/lesson-074/index.html#program-booking-arithmetic)、[等价逻辑](../web/course-v3/lesson-074/index.html#program-booking-logic) | 舍入及容差均需满足题意。检查恒真条件、否定等号边界和输入次序。 |
| 22/S/25 Q3 8 分，6 / 9；22/W/24 Q6(a–b) 9 分，12–14 / 9 | [075 · 随机数](../web/course-v3/lesson-075/index.html#program-booking-numeric-routines) | 推出含负数的闭区间，保留已接受值，比较拒绝重抽、查禁配表和预列可行组合。 |
| 23/S/25 Q1(b) 5 分，2 / 6；23/W/25 Q4 6 分，8 / 8–10 | [075 · 转换与字符码](../web/course-v3/lesson-075/index.html#program-booking-supplied-interface)、[字段](../web/course-v3/lesson-075/index.html#program-booking-string-positions) | 判断 IS_NUM、STR_TO_NUM、NUM_TO_STR、ASC、CHR 的参数及返回值。比较定长跳读、预计算字段数和逐字符分隔，检查最后一项及数组上限。 |
| 22/W/24 Q2(a) 6 分，4 / 5–6；22/S/23 Q6 6 分，10–12 / 7–8 | [075 · 拼接](../web/course-v3/lesson-075/index.html#program-booking-string-join) | 比较循环造串和预制掩码截取。逐行构造或按有限尺寸选择行，测试宽度 1、2 和中间行。 |
| 23/W/25 Q5(b) 3 分，12 / 11；22/W/24 Q4 6 分，8–9 / 7 | [076 · CASE](../web/course-v3/lesson-076/index.html#program-booking-case)、[078 · 时间条件](../web/course-v3/lesson-078/index.html#program-booking-loop-polarity) | 用选择变量合并重复分支。单循环加标志或两次等待都需按时且只提醒一次。 |
| 23/S/25 Q1(a) 5 分，2 / 6；21/W/23 Q6 9 分，10–11 / 7–8 | [080 · 作用域与生存期](../web/course-v3/lesson-080/index.html#program-booking-procedure) | 解释局部变量可重用名称、隔离修改及释放存储的原因。比较多次调用时重置本地缓冲区和保留调用者状态的结果。 |
| 21/W/24 Q4(c) 6 分，9 / 8；23/S/25 Q5 8 分，10–11 / 10 | [081 · 记录返回值](../web/course-v3/lesson-081/index.html#program-booking-function-return)、[遍历](../web/course-v3/lesson-081/index.html#program-booking-function-interface) | 首先验证类型和除数，使用状态与数值字段区分合法零和错误。遍历替换字符、计算奇偶位及检查前后缀。 |
| 21/W/25 Q6(a–b) 9 分，10–11 / 12–14；23/W/25 Q6(b) 7 分，15 / 12–13 | [082 · 校验位](../web/course-v3/lesson-082/index.html#program-booking-shared-traversal) | 对指定的各位和模 10 规则，分别用 DIV/MOD 和串遍历实现生成及核验。用 3913、3193、3903 检查换位漏检和错误拒绝。 |
| 23/W/24 Q6 7 分，11 / 10–11；21/W/24 Q6(b) 7 分，13 / 10 | [083 · 日期算法](../web/course-v3/lesson-083/index.html#program-booking-complete-design) | 按指定格式拆日月年，按原月天数进位。用循环数星期或按首日偏移求指定星期，跨年复算。 |

093 中 V3-Q-L090-02 现按题意关联过程与函数的 S11.06.R 和 S11.07.R，并替换通用误区。复习课的必做、选做和原卷小组均检查目标编号是否存在。

## Scope and teaching decisions

Section 11 continues the school booking system introduced in Section 10. Learners have studied Sections 9 and 10, but every concept recalls the foundation needed at that point. Student-facing content is English, with complete explanations for independent reading. Cambridge terminology and mark schemes guide precision; teacher explanations retain the intermediate reasoning.

The recommended route follows learning prerequisites across the twelve stable Lessons 072–083. Declarations, assignment and expressions precede selection and iteration; translating a complete design follows those constructs. Each concept begins with concrete material, explains the idea, works through an example, offers a short teacher-written check and places original paper questions after their prerequisites. Classroom and Full reading use the same authored content.

This change is local. It does not include a commit, push or deployment. The working directory already contained extensive uncommitted work when the task began. A file-hash baseline was saved before implementation, and generation uses the Section 11 scope.

## Official sources and terminology

Checked on 30 September 2026 against the [Cambridge 9618 subject page](https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-international-as-and-a-level-computer-science-9618/), the [2027–2029 syllabus, Version 2](https://www.cambridgeinternational.org/Images/721397-2027-2029-syllabus.pdf), printed pages 29–30, and the [2027–2029 pseudocode guide](https://www.cambridgeinternational.org/Images/721401-2027-2029-pseudocode-guide.pdf).

Official Section 11 contains 11.1 Programming Basics, 11.2 Constructs and 11.3 Structured Programming. The project's nine S11.01–S11.09 identifiers split these into 29 checkable objectives; they are not additional official subsection numbers.

The teaching uses assignment rather than mathematical equality; explicit initialisation; literal constant declarations; complete Boolean expressions; inclusive FOR bounds and integer STEP; WHILE without DO; REPEAT ending on TRUE; CASE clauses checked in order; CALL for procedures; and a function's returned value replacing its call in an expression. Functions use value parameters. Supplied string interfaces are stated explicitly, including differences between historical examination inserts and a classroom example. Numerical random examples distinguish a possible draw from a guaranteed result.

## Original paper verification

All twelve existing paper groups E086–E097 are retained: 17 selected parts, 61 marks. Their 16 unique QP/MS PDFs were found in the local teaching archive and matched their registered SHA-256 identities. All 39 published QP, MS and insert images matched their registered hashes. Necessary insert PDFs were read from the existing project review folder. Every selected question and marking extract was read; complex flowchart, nested-loop and loan-record images were also visually inspected.

The original crops and source registrations are unchanged. Question, hint, teacher reasoning and official MS remain separate. Self-authored checks and consolidation are labelled teacher-written. Coverage notes distinguish the specific skill assessed from related skills taught elsewhere.

| Group | Original source | Selected parts | Marks | Placement requirement |
| --- | --- | --- | ---: | --- |
| E086 | 9618/23, Oct/Nov 2024 | 2(a) | 5 | Positive conditional accumulation and complete design translation; reused from S9 as consolidation. |
| E087 | 9618/22, May/June 2023 | 1(a)(i–ii) | 4 | Named constants and their maintenance benefits; explain the supplied conditional code before the attempt. |
| E088 | 9618/21, May/June 2023 | 1(c)(i–ii) | 3 | MOD, Boolean operators and general equivalence. |
| E089 | 9618/21, May/June 2024 | 1(b) | 4 | Supplied string functions, concatenation and expressions; follow the original TO_LOWER interface. |
| E090 | 9618/21, Oct/Nov 2023 | 1(b–c) | 4 | Ordered CASE selection and complete coverage of the possible values. |
| E091 | 9618/22, Oct/Nov 2025 | 4(a–b) | 9 | FOR STEP and nested loops, with a Boolean-array refresher. |
| E092 | 9618/22, Oct/Nov 2025 | 2 | 5 | Sentinel plus capacity termination, array indexing and flowchart paths. |
| E093 | 9618/22, Oct/Nov 2023 | 2(b) | 2 | Loop selection justified from an unknown input count and a stopping value. |
| E094 | 9618/22, May/June 2023 | 5(a–b) | 4 | Reference passing, effects on the caller and valid syntax versus incorrect design. |
| E095 | 9618/22, May/June 2023 | 4 | 6 | Function definition, supplied string interfaces, traversal and return after counting. |
| E096 | 9618/22, Oct/Nov 2025 | 8(b) | 7 | Record-array refresher, Boolean return paths and efficient early termination. |
| E097 | 9618/21, May/June 2025 | 3 | 8 | Complete program using a bounded random integer, conditional iteration and feedback. |

E092 asks for a flowchart, so it supports control reasoning and representation; it is not direct evidence that a learner can write a WHILE statement. E096 explicitly asks for efficient pseudocode, and its MS awards early termination; it provides direct evidence for that efficiency technique. E094 includes one mark for explaining why syntactically valid code can still be wrong. Not every isolated objective has a separate original paper part: local checks cover the remaining details without inventing provenance.

## Image and experiment provenance

The opening image, `web/assets/course-v3/section-11/booking-program-scene.png`, was generated with the built-in ImageGen tool. The exact prompt, generation date, inspection note, dimensions and SHA-256 are stored in `scripts/course-v3-section11-classroom-images.json`. It illustrates request cards, a laptop, seat tokens and a confirmation printer. All exact data, code and labels remain accessible HTML rather than image-generated text.

Experiments are local, deterministic teaching models for the displayed programs. They calculate traces from supported inputs; they are not a general pseudocode compiler. Code, active statements, variables, output and explanatory feedback are connected. Preparation makes a new trace; previous/next and reset make the state inspectable. Model input limits prevent unbounded execution and invalid access.

## Build and preview

```bash
node scripts/render-course-v3.mjs --section11
node --test scripts/course-v3-section11-classroom.test.mjs scripts/course-v3-section11-models.test.cjs
python3 -m http.server 8769 --directory web
```

Open `/course-v3/section-11/`. The scoped rebuild updates only Lessons 072–083, the Section 11 overview, local Section 11 assets and Section 11 entries in the course contract. Shared classroom infrastructure is reused without changing other sections.

The active sources are `course-v3-section11-journey.mjs`, the Section 11 classroom renderer/controller/styles and the models/labs modules in `scripts/`. Retained base units, complete programs and source questions remain available in the existing Section 11 source modules.

## Delivered learning route

The rebuilt chapter has 40 concept groups, 14 working experiments and 26 suggested 45-minute sessions. All 31 original unit keys and 29 internal learning objectives remain mapped. The overview contains the complete session plan and links to every concept; the order deliberately differs from numerical lesson order.

| Learning module | Concepts | Suggested sessions |
| --- | ---: | --- |
| Start with one booking | 4 | 1–2 |
| Calculate and decide | 7 | 3–6 |
| Repeat known and unknown work | 10 | 7–13 |
| Implement the supplied design | 2 | 14–15 |
| Use supplied numeric and string routines | 4 | 16–17 |
| Define actions and returned results | 7 | 18–22 |
| Improve and complete the program | 6 | 23–26 |

The 14 experiments cover assignment, arithmetic, Boolean rules, selection, FOR, WHILE, REPEAT, nested loops, supplied string routines, procedures, parameter passing, returned values, invariant calculations and the complete booking program. Their setup controls are bounded teaching inputs. Arrays and records needed by existing papers receive short Section 10 refreshers before the attempt.

The final booking program combines `ValidSeats` with a `RecordBooking` procedure whose reference parameters update seat totals and group-booking counts. For attempts `0, 3, 7, 2, 4`, the two invalid values do not advance the accepted-booking loop or change its totals. Its final output is `9, 2`.

## Verification results

- Scoped generation completes successfully. The two Section 11 test files pass all 47 checks: 12 classroom/content tests, 16 original-PDF identity subtests and 19 execution-model tests.
- Browser review covers all twelve lesson pages in Classroom and Full reading at 1440×900, 1366×768, 1920×1080 and 390×844. There is no remaining whole-page horizontal overflow; wide code and source tables use local scrolling and enlargement. The 390px opening-material overflow and Full reading memory-table overflow found during review were corrected.
- Every experiment was exercised through its browser controls. Checks include forward/back/reset, changed-input preparation, invalid input feedback, zero-first sentinel termination, BYREF output 8 versus BYVAL output 5, RETURN before caller assignment and output, complete booking output `9, 2`, and unchanged receipt outputs with multiplication counts 3 versus 1.
- Classroom → Full reading → Classroom preserves the teaching cursor and execution progress. Returning through the header button and teaching from the current reading position have distinct, documented behaviour.
- Original paper answers start folded. The moved E092 bookmark leads to its new taught position, official MS can be revealed separately, Hide answers folds it again, and the paper extract enlarges. Code enlargement preserves the underlying execution state and stops arrow keys navigating the lesson behind it.
- Cross-page Previous/Next follows the prerequisite route. Mobile stage buttons remain at least 44px high and the active stage is brought into the horizontal navigation strip.
- At 1920×1080, the experiment step controls and current explanation remain pinned below the teaching toolbar while the code and working memory are viewed. A pointer click on the pinned Next button advanced the trace without moving the page.
- Source syntax checks passed for all 15 Section 11/generator JavaScript files; all five generated browser assets match their source bytes, and the scoped Git whitespace check passed.
- Console inspection found no warning/error entries during the reviewed flows. Shared classroom scripts and other chapters were not changed.
- All 1,396 pre-existing files recorded in the task baseline are still present. The only changed pre-existing files are README, the generator, the course contract, twelve Section 11 lesson pages and the Section 11 overview. Added files are confined to this chapter's sources, generated browser assets, illustration provenance and this review.

Physical HDMI output, the classroom display's browser and touch hardware were not available for testing. Browser viewport checks confirm layout and control behaviour; actual room-distance readability remains a classroom check. No remote publication was performed.
