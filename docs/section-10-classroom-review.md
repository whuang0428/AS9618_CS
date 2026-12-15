# Section 10 beginner classroom redesign

## 2026-12-15 考纲与真题复核

核对 [2027–2029 考纲 v2](https://www.cambridgeinternational.org/Images/721397-2027-2029-syllabus.pdf) 第 28–29 页 10.1–10.4 两栏，并回查 2023–2025 年两季 21–23 共 18 套 QP/MS。S、W 分别表示 5/6 月及 10/11 月，页码为 QP / MS。以下为代表性备课证据，含综合题和替代方法。42 个教学组补入题前 Key points，新增 17 道折叠变式。

**补充核对（不计入 36 套统计）**　[9618/22 O/N 2022 Q3(a) 题卷与评分标准](https://ciebuddy.com/mark-schemes/9618/w22-22)。[S10.08 的抽象数据类型](../web/course-v3/lesson-066/index.html#booking-adt-contract)先区分存储什么数据、允许哪些操作，再举出栈以外的例子。原题可选[队列](../web/course-v3/lesson-068/index.html#booking-queue-behaviour)或[链表](../web/course-v3/lesson-069/index.html#booking-linked-nodes)，还要说明两项特征。这里考的是 ADT 实例，定义另行检查。

| 代表题与分值 | 教学入口 | 检查学生能否完成的动作 |
|---|---|---|
| 22/S/23 Q2(a–c) 9 分，3 / 3–4；23/S/25 Q7(b)(ii) 4 分，18 / 14 | [058 · DATE](../web/course-v3/lesson-058/index.html#booking-calendar-date)、[083 · 日期转换](../web/course-v3/lesson-083/index.html#program-booking-complete-design) | 按给定接口拆、组日期，区分日号和星期索引，给出跨年结果。 |
| 21/S/23 Q6 6 分，10–11 / 7；21/W/23 Q4(b) 3 分，7 / 6 | [062 · 选行与均值](../web/course-v3/lesson-062/index.html#booking-grid-totals-and-conditions) | 只对有效值同时更新总数和计数，逐列重置，处理分母为零。比较复合条件、嵌套 IF 和隔行遍历。 |
| 23/W/24 Q4(b)(i–ii) 8 分，8–9 / 7–9；22/W/25 Q4(c) 4 分，7 / 9 | [061 · 查表](../web/course-v3/lesson-061/index.html#booking-one-dimensional-choice) | 先初始化再标记区间，避免后续不匹配覆盖已命中的结果。越界值不得访问数组。 |
| 22/S/25 Q7(a) 8 分，14–15 / 16–19 | [063 · 查找条件](../web/course-v3/lesson-063/index.html#booking-linear-search-method)、[备选路径](../web/course-v3/lesson-063/index.html#booking-linear-search-code) | 先检查键范围。比较条件循环、FOR 内提前返回、连续编号映射、按有序区间二分。通过有空洞和乱序的反例说明适用条件。AS 10.2 要求线性查找，二分只作此类开放题的选讲。 |
| 23/W/23 Q2(a) 5 分，4 / 5；21/S/25 Q4(b) 6 分，8–9 / 9 | [061 · 极值](../web/course-v3/lesson-061/index.html#booking-find-extremes)、[064 · 中间写入](../web/course-v3/lesson-064/index.html#booking-bubble-pass) | 同步记录极值和位置，解释并列规则。读给定移位算法时保留临时重复值，不追加为须默写的排序算法。 |
| 22/S/23 Q8(b) 7 分，18–19 / 12–13；21/W/24 Q3(c) 4 分，7 / 6 | [065 · 文件复制](../web/course-v3/lesson-065/index.html#booking-file-round-trip)、[连续读取](../web/course-v3/lesson-065/index.html#booking-file-read-eof) | 只插入一次，覆盖空文件及末尾插入。比较顺序复制与小范围键数组，三行滑动与跳至指定行。 |
| 21/S/25 Q7(b)(i–ii) 12 分，16–18 / 13–14；22/S/25 Q5(b) 8 分，10–11 / 12–13 | [065 · 模式](../web/course-v3/lesson-065/index.html#booking-file-write-and-append)、[分组](../web/course-v3/lesson-065/index.html#booking-file-transform) | 区分空文件和不存在，检查关闭后切换模式。比较有序分组和按类别累计，验证末组、交错记录和非零输出。 |
| 22/W/24 Q8(b–d) 11 分，20–21 / 12；23/W/25 Q8(c)(i–iii) 5 分，21 / 17 | [065 · 持久化](../web/course-v3/lesson-065/index.html#booking-file-persistence)、[071 · 记录数组](../web/course-v3/lesson-071/index.html#booking-combine-indexed) | 将数值及布尔字段编码为文本，选择分隔、长度或逐字段换行方案，构造不同文件名。解释混合类型需要记录或编码。 |
| 22/W/24 Q3 7 分，6 / 6；23/S/23 Q3(b)(ii) 5 分，7 / 4；22/W/23 Q8(c) 4 分，20 / 14 | [067 · 栈指针](../web/course-v3/lesson-067/index.html#booking-stack-array)、[068 · 排队](../web/course-v3/lesson-068/index.html#booking-queue-behaviour) | 分清指向栈顶和指向下一空位。用出栈或下标读取保存，说明消息次序、容量、单元长度和空队列问题。 |
| 21/S/24 Q3(a–b) 8 分，6–7 / 6；23/W/24 Q3(b–c) 8 分，5–6 / 6–7 | [070 · 空闲链](../web/course-v3/lesson-070/index.html#booking-linked-free-list) | 构造完整空闲链和表尾空指针。用平行数组或记录数组追踪实际顺序。AS 10.4 按操作和状态验收，不额外要求默写 ADT 实现。 |

## Teaching decisions

Students have met variables, assignment, conditions and loops but need short reminders when those ideas are used. The continuing example is a school event booking desk. One booking introduces types and record fields; multiple bookings introduce arrays, processing and saved text; waiting requests and undo actions motivate queues and stacks. Linked-list operations use explicit node diagrams and storage tables.

English explanations develop each example before asking for a general rule. Cambridge terminology is retained, while the official mark scheme remains separate from teacher explanations. The route uses concrete material, local prerequisite recall, small explanation steps, a worked example, prediction or experiment, a short authored check, and a relevant original question. Existing lesson routes 058–071 are retained. Classroom and full-reading modes use the same content.

The presentation is intended primarily for a MacBook Air connected by HDMI to a classroom display. Students answer the original questions on paper. Hint, teacher reasoning and official MS are separately hidden until opened. The page has no student accounts, online submissions or persistent answer store.

## Official scope

Checked on 29 September 2026 against the [9618 2027–2029 syllabus, Version 2](https://www.cambridgeinternational.org/Images/721397-2027-2029-syllabus.pdf), printed pages 28–29, and the [corresponding pseudocode guide](https://www.cambridgeinternational.org/Images/721401-2027-2029-pseudocode-guide.pdf).

The 25 project objective IDs split the official requirements for coverage checks. They are not additional Cambridge requirements. The ADT requirement includes adding, editing and deleting data and explaining array implementations. The syllabus does not require candidates to write pseudocode for stacks, queues or linked lists; the core teaching uses visible state changes and descriptions of the operations.

| Official area | Teaching and project objectives | Practice evidence |
|---|---|---|
| 10.1 Types | Select types, distinguish literals from values, declare and initialise; S10.01.A01–A06 | E075 directly tests INTEGER, STRING and BOOLEAN. Authored checks cover REAL, CHAR, DATE and storage choices. |
| 10.1 Records | Group mixed fields, define a type, create a variable and read/update fields; S10.02.A01–A03 | E076 defines the record type. Field input, update and output are checked separately. |
| 10.2 Array terms and selection | Index versus value, inclusive bounds, one versus two indices; S10.03.A01–A02, S10.04.A01 | E077 after the complete 2D declaration lesson; authored decisions cover when an array is needed. |
| 10.2 Array processing | Initialisation, traversal, count versus sum, extremes, nested loops; S10.05.A01 | E078 reverse traversal and flowchart; E079 selected 2D condition. Neither alone assesses all processing methods. |
| 10.2 Linear search | Bounded first match, absent value, duplicate targets, early stopping; S10.06.A01 | New E079L explains the supplied algorithm and a suitable conditional loop. Independent writing is an authored check. |
| 10.2 Bubble sort | Complete swaps, passes, shrinking boundary, no-swap exit, paired rows; S10.06.A02 | New E079B requires an efficient paired-row bubble sort after an explicit transfer bridge. |
| 10.3 Files | Persistence, READ/WRITE/APPEND, EOF, blank lines, closing and conversion; S10.07.A01–A02 | E080 converts three lines per record into one. Persistence and mode-choice reasons also have authored checks. |
| 10.4 ADT meaning | Data and operations versus representation; S10.08.A01 | Authored comparisons and justifications; the selected papers do not independently ask for the full definition. |
| 10.4 Stack and queue | LIFO/FIFO, suitable uses, operations, bounds and circular reuse; S10.09.A01–A02, S10.10.A01–A02/A04 | E081 checked push, E082 wrap and active count, E085 two-phase transfer. Pop, underflow, edits and use-case choices also have authored checks. |
| 10.4 Linked list | Logical order, nodes, links, head/null, edits, deletion and free storage; S10.09.A03, S10.10.A03–A04 | E084 array representation, then E083 insertion preserving the free list. Deletion and storage reuse are checked separately. |

## Suggested 45-minute sessions

The route contains **42 concepts in eight connected modules and 32 suggested sessions**. A session is a planning unit, not a time limit: repeat or extend it when students cannot explain the check independently. Reverse traversal and free-list tasks deliberately recur in a second session for paper practice.

A useful starting allocation is 5 minutes of recall, 12 minutes of explanation, 10 minutes of guided tracing, 10 minutes of independent work, 5 minutes of feedback and 3 minutes to connect the next idea. Where no original question is scheduled, use the authored check and consolidation. Shift that allocation to match the class.

| Session | Focus | Stable lesson route |
|---|---|---|
| 1 | Choose quantities and text | 58 |
| 2 | Represent state and a calendar day | 58 |
| 3 | Trace one booking’s values | 58 |
| 4 | Define a booking record | 59 |
| 5 | Read and update record fields | 59 |
| 6 | Read array positions and bounds | 60 |
| 7 | Retain values and traverse forward | 61 |
| 8 | Traverse backward and draw the control flow | 61 |
| 9 | Count matches and find extremes | 61 |
| 10 | Declare and locate a two-dimensional element | 62 |
| 11 | Trace nested loops | 62 |
| 12 | Build totals and combined row conditions | 62 |
| 13 | Search by hand | 63 |
| 14 | Write and test a guarded search | 63 |
| 15 | Complete one bubble-sort pass | 64 |
| 16 | Complete and improve the sort | 64 |
| 17 | Sort complete paired rows | 64 |
| 18 | Save a new file or add to an old one | 65 |
| 19 | Read safely and verify a round trip | 65 |
| 20 | Transform text records | 65 |
| 21 | Specify data and operations | 66 |
| 22 | Choose a stack for latest-first access | 67 |
| 23 | Describe an array-backed stack | 67 |
| 24 | Choose FIFO and trace circular storage | 68 |
| 25 | Count and edit the active queue | 68 |
| 26 | Follow nodes and insert between them | 69 |
| 27 | Handle empty and boundary states | 69, 70 |
| 28 | Allocate and release free nodes | 70 |
| 29 | Apply linked-list representations | 70 |
| 30 | Combine fields and dimensions | 71 |
| 31 | Transfer data between ADTs | 71 |
| 32 | Verify a complete booking outcome | 71 |

## Original question audit

| ID | Original source and selected parts | Marks | Placement and precise role |
|---|---|---:|---|
| E075 | 9618/23 Oct/Nov 2024, 1(b) | 3 | Identify INTEGER, STRING and BOOLEAN from supplied literals. A quoted date-shaped value is STRING. |
| E076 | 9618/22 May/June 2024, 3(a)(i) | 4 | Define Component with the specified fields. Does not ask for a record variable or field operations. |
| E077 | 9618/22 May/June 2025, 1(d)(i)–(iii) | 4 | Two dimensions, inclusive capacity and complete declaration. Moved from 060 to 062 so 2D syntax is taught first. |
| E078 | 9618/22 May/June 2025, 4 | 6 | Complete the two-phase flowchart: retain 100 inputs, then output in reverse. A flowchart reminder precedes the question. |
| E079 | 9618/21 Oct/Nov 2023, 4(b) | 3 | Combine an even-row MOD test with an OR group inside AND. Does not require a full search function. |
| E079L | 9618/21 Oct/Nov 2025, 5(a)(i)–(iii), 5(b)(i)–(ii) | 6 | Explain the sentinel, equality test and first-match guard; improve the stopping rule. The given FUNCTION/RETURN wrapper is explained beforehand. |
| E079B | 9618/21 May/June 2025, 6(b) | 8 | Ascending bubble sort of Reading[1:2000,1:2], retaining speed/ID pairs, no-swap flag and shrinking boundary. The procedure wrapper is taught before this task. Part 6(a), about test data, is excluded. |
| E080 | 9618/22 Oct/Nov 2025, 3(a)–(b) | 7 | File conversion using three valid lines per record and a separator absent from the data. Assumptions and EOF handling are explained. |
| E081 | 9618/21 Oct/Nov 2023, 3(a)–(b) | 8 | Stack representation and checked push; top points to the last occupied element. |
| E082 | 9618/22 May/June 2023, 3(a)(i)–(ii) | 5 | Circular queue addition and active count. End points to the last added item; unused remnants are not active queue members. |
| E083 | 9618/22 Oct/Nov 2023, 3(b) | 4 | Linked-list insertion plus free-list update. Moved from 069 to 070 after free-list teaching. |
| E084 | 9618/22 Oct/Nov 2023, 3(a) | 5 | Translate active and free chains into indexed arrays. Does not test stack/queue implementation or a deletion operation. |
| E085 | 9618/21 May/June 2025, 5 | 7 | Transfer an unknown number of items from stack to queue and back. Rear denotes the next insertion position in this question. |

Total: **13 question groups, 22 selected parts, 70 marks**. Marks are capped according to the official scheme rather than the number of listed marking points. Teacher-written checks and retained consolidation questions are labelled separately.

The eleven existing groups retain their original QP/MS images. Their 16 unique source PDFs and 28 extract hashes were checked against `scripts/past-paper-source-manifest.json`; all matched. The additional groups are self-contained in `scripts/course-v3-section10-extra-papers.json`: seven unaltered PDF-region images, recorded crop bounds, source identities, image dimensions and SHA-256 hashes. All seven new extracts were visually inspected after rendering; glyph-boundary checks passed. The combined selection uses 18 unique original PDFs and 35 extract images.

New sources were selected after inspecting the available 2023–2025 Paper 2 archive. The existing E096 loan-record task needs function parameters and array-of-record details beyond the immediate search lesson. The existing E108 group combines sorting with a separate test-plan task. E079L avoids that extra design burden, while E079B isolates only the sorting part with all necessary context. The original E096 and E108 pages and source registrations are unchanged.

## Materials and interaction

- The generated classroom scene uses a restrained academic photographic style. Numeric labels, arrays, code and pointers remain editable HTML/SVG rather than generated-image lettering.
- Guided experiments expose input, state and a reason for each change. Previous and reset controls support prediction and repeated explanation.
- Array and algorithm activities distinguish index from value, first match from later duplicates, comparison from swap, and a pass from a full sort.
- File activities distinguish saved contents from working variables and blank lines from EOF. Stack/queue activities distinguish stored cells from active data. Linked-list teaching keeps the active and free chains separate.
- The static reading content includes complete examples without JavaScript. Interactive models do not claim to execute arbitrary student pseudocode.

## Verification

Relevant checks:

```sh
node --test scripts/course-v3-section10-classroom.test.mjs scripts/course-v3-section10-models.test.cjs
node scripts/render-course-v3.mjs --section10
```

The classroom suite checks syllabus coverage, original unit and question bookmarks, learning dependencies, paper placement and exact mappings, complete reading content, separate hidden answers, model-backed activity hooks and all published source-image identities. The local original-PDF check reports a skip explicitly if the teaching archive is unavailable.

Results on 29 September 2026:

- All **41 automated tests passed**, with no failures or skipped source checks. All 18 original PDF identities and 35 image identities match their registered hashes; all seven new crops were checked visually.
- JavaScript syntax checks passed for the main renderer, S10 classroom controller and lab controller. A local-link audit checked 1,163 references across the overview and fourteen lessons, with no missing files or anchors.
- A repeated scoped generation produced byte-identical output across 1,147 existing web files. Contract entries for lessons outside S10 remained unchanged.
- In the actual browser, all fourteen lessons loaded in classroom and reading modes. The full 42-concept forward route completed without a skipped or repeated concept; the final button correctly showed Section complete. Cross-page return, both moved-question bookmarks and saved classroom position passed.
- All eleven experiment types were exercised, including both linked-list instances. Checks covered assignment types, out-of-range access, editable examples, complete search/sort/traversal traces, file modes and EOF, ADT empty/full states, circular wrap-around, free-node reuse, booking promotion and undo, previous/replay, and reset.
- Hint, teacher answer and official MS opened independently. Hide answers and stage changes closed them. Experiment setup stayed open while editing inputs.
- The fourteen full-reading pages were checked at **390 × 844, 1440 × 900 and 1920 × 1080**: 42 layout checks, no page-level horizontal overflow or failed content images. Opening material and live experiments were also inspected visually. The final browser session reported no console errors or warnings.

The final pass corrected empty-hash navigation, returning from reading to the saved classroom cursor, a repeated first-element comparison in the maximum trace, and the explanation connecting scalar row totals to saved total arrays. The sticky Teach from this point control still starts teaching from the current reading position.

The classroom scene was produced with built-in ImageGen; its complete prompt, reviewed use and checksum are in `scripts/course-v3-section10-classroom-images.json`. [Classroom preview](section-10-classroom-preview.png).

The physical MacBook Air–HDMI–classroom-display chain has not been tested here. The browser checks establish layout and interaction behaviour at the stated resolutions. Longer examples and some activities use vertical scrolling while the teaching controls remain available. No complete offline release archive was rebuilt in this scoped change.

No reset, cleanup, commit, push or deployment is part of this change. Existing unrelated work is preserved.
