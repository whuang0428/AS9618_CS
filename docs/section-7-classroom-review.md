# Section 7 · Ethics and ownership

## 2026-12-15 题前教学复核

逐卷对照 [9618 考纲 2027–2029 V3 第 25 页](https://www.cambridgeinternational.org/Images/721397-2027-2029-syllabus.pdf#page=25) 与 2023–2025 年 5/6 月和 10/11 月 11、12、13 卷共 18 套题干和评分标准，含跨章小问。以下列出本轮修订依据，后文保留此前验收记录。

- **第 40 课** 9618/11 O/N 2024 Q7(a–b)（QP 第 13 页，MS 第 9 页）分别要求写出两项优点。E7D01 已同时关联 S7.05.A03 和 S7.05.A04。[许可方式对照](../web/course-v3/section-7/index.html#benefits-summary) 从使用者和开发者两方比较试用反馈、收入、支持和测试。
- **第 41 课** 9618/11 M/J 2023 Q4(c)（MS 第 7 页）将识别目标、触发录像和依据运动方向选择摄像机作为可得分环节。[连续画面演示](../web/course-v3/section-7/index.html#tracking) 用同一只狐狸的横坐标变化比较向右移动和向左移动。单帧不足以判断方向。[应用总结](../web/course-v3/section-7/index.html#application-summary) 后，[门口摄像机题](../web/course-v3/section-7/index.html#tracking-transfer) 改为判断是否向左靠近入口。
- 交叉核对 9618/11 M/J 2024 Q5(c)(ii)、9618/11 M/J 2025 Q4(a) 的识别过程，9618/11 O/N 2024 Q6 的车牌识别和 9618/13 M/J 2024 Q7(b) 的语音指令。课件共 78 页、15 张总结、17 组真题、9 道自拟题。

## 2026-12-14 正式课件

[打开正式课件](../web/course-v3/section-7/index.html)。从课程目录的 038–041 课可直达[职业伦理](../web/course-v3/section-7/index.html#professional-ethics)、[病历错误](../web/course-v3/section-7/index.html#record-error)、[版权](../web/course-v3/section-7/index.html#copyright)和 [AI](../web/course-v3/section-7/index.html#ai)。共 76 页，**Contents → Summaries only** 列出 15 个总结。17 组真题含 19 小问，共 55 分。另有 8 道教师题，共 30 分。点击 **Reveal marking points** 后才会出现 **Show sample answer**。

[试讲操作](../teacher/index.html#chapter/7) · [19 项教学目标](../teacher/index.html#goals/7) · [QP/MS 核验](../web/course-v3/section-7/papers/sources.json) · [九项机器学习选读](../web/course-v3/section-7/reading/index.html)

旧 V3 课号和 V2 035–038 课书签按内容跳转。V2 自编题转到同主题讲解或迁移题。原 V3 的 31 道练习、7.1.1 中文提示与打印保留在补充页。可直接打开 [038](../web/course-v3/section-7/lessons/lesson-038/index.html?view=reading)、[039](../web/course-v3/section-7/lessons/lesson-039/index.html?view=reading)、[040](../web/course-v3/section-7/lessons/lesson-040/index.html?view=reading)、[041](../web/course-v3/section-7/lessons/lesson-041/index.html?view=reading)。补充页沿用全课共享样式和控制器，复制主线课件时无需这些页面。

运行 `node scripts/render-course-v3.mjs --section7` 只刷新目录、兼容入口、补充页、相关资源、复习课及课程清单。正式入口直接保留。设置 `AS9618_PLAYWRIGHT_MODULE` 后运行 `node scripts/test-course-v3-section7-deck.mjs` 和 `node --test scripts/course-v3-section7-redirects.test.mjs` 可复测正式课件和旧书签。两种视口下断网回归 14 项通过，入口与书签回归 5 项通过。

## 原四课及补充阅读的历史记录

更新日期：2026-11-16。教学源为 journey (archive `scripts/course-v3-section7-journey.mjs`)，题源与评分边界见[来源核验](section-7-source-review.md)。学生页面以英文为主；7.1.1 提供逐段中文悬浮提示。

## 教学结构

采用用户指定的 7.1.1–7.1.5 教学编号。这是本课程的小节组织方式；Cambridge 大纲将这些内容列于 7.1，没有把本课程五小节编号印在大纲中。

| 小节 | 稳定页面 | 内容顺序 | 原题 |
| --- | --- | --- | --- |
| 7.1.1 Professional ethical bodies | L038 | BCS 图、IEEE 图、职业伦理目的、会员价值与行为守则的 MS 讲解 | E051、E052 |
| 7.1.2 Ethical and unethical actions | L039 | 医院记录错误的行为与后果对照、同事／公众责任及原题、学校网络伦理、情境判断 | E053、E7D03B |
| 7.1.3 Copyright legislation | L040 | 版权立法必要性、所有权与许可 | E054B |
| 7.1.4 Software licensing | L040 | 四类软件各一图、统一比较表、情境选型、试用与商业分发益处 | E054A、E7D01 |
| 7.1.5 Artificial intelligence | L041 | AI 含义、构建路线、训练／测试／推断、术语关系与学习方式、影响、应用及判断 | E7D02、E7D03C、E055 |

保留 19 个目标和 18 个原知识单元的映射。课程不再用单一阅读助手项目串联全章，也不把小节数量当成固定课时承诺。阅读／翻译设备仍作为有真实题源支持的 AI 应用案例。

E054 拆为许可与版权两个完整小问；E7D03 拆为网络伦理与 AI 作业影响两个完整小问，以便紧邻对应教学。当前十个题组仍来自原八个选题组，共十二个不同分部、33 分，无重复计分。裁图保留必要共享题干；官方原文与教师解释分开。

## 双模式与材料

课堂 renderer (归档 `scripts/course-v3-section7-classroom.mjs`)、controller (archive `scripts/course-v3-section7-classroom.js`)与样式 (归档 `scripts/course-v3-section7-classroom.css`)仅作用于 S7。运行时不加载 S5 或 S6 的课堂 controller。

- **Classroom** 默认每次显示一份材料，支持上一步／下一步及跨页面衔接。五小节目录在每页都可访问。
- **Full reading** 展示同一份 DOM 的完整内容；切回课堂时按当前阅读区域定位。
- 原题可见，提示、教师答案、官方 MS、评分解释默认各自收起。切换材料或模式时关闭答案并重置实验揭示状态。
- 图、比较表、原题／MS 图片可放大；放大时移动原节点，关闭后归位，避免复制交互状态。
- 无 JavaScript 时保留全文、原题及可展开的解释。导航、放大和实验需 JavaScript。
- 保留练习打印与带答案打印；打印结束恢复此前模式和展开状态。

教学材料由 core materials (archive `scripts/course-v3-section7-materials.mjs`)及 AI materials (archive `scripts/course-v3-section7-ai-materials.mjs`)提供。图解使用可编辑 HTML／SVG；表格在窄屏局部滚动。AI 保留四个可选本地实验：识别／翻译／语音流程、分组准确率、成本、环境比较。它们默认折叠，数据为教学示例，不调用在线 AI。既有伦理与许可模型的源文件仍保留，不强制插入主教学顺序。

## 内容与考核边界

- BCS／IEEE 的机构说明与 MS 提炼分开。团体会员资格不能证明产品安全或保证个人必然遵守伦理。
- Commercial-software teaching follows the Cambridge question context: payment, restricted source access, alteration/sharing and installations, intellectual property protection, and usually support/maintenance. The separate Cambridge source-modification question accepts OSI/FSF with paid maintenance. Free software refers to freedoms; FSF and OSI are organisations, not individual licence documents. Wider licensing explanations supplement these examined features.
- 版权与许可证可以共存。解释未经许可复制的法律后果，不把版权保护讲成普遍必须注册。
- Learning 关系图与监督／无监督／强化学习仅作概念支持；A Level Section 18 的算法要求不加入本章。
- 本地复核范围为 2023–2025 年两考季三个变体的 18 套 Paper 1。未发现经济、环境影响或这些学习方法的直接考问。相应内容仍按 AS 大纲教授，明确标为教师解释与迁移检查，不声称拥有直接对应的 MS。
- Official QP、Official MS、教师讲解与自编检查均有各自标识。详情见来源核验。

## 兼容与构建

四个 lesson 路由、18 个旧概念组、全部 `unit-*`、目标 ID、练习和原题锚点保留。旧 `--phase`／步骤书签由 controller 回退到所属旧概念锚点。

- L040 的 `e054`／`E054` 指向许可部分，并提供版权部分链接。
- L041 的 `e7d03`／`E7D03` 指向 AI 部分，并提供移至 L039 的网络伦理部分链接。
- 各页旧 `past-paper-questions`／`original-exam-style-question` 指向该页第一份原题材料。

独立重建：

```bash
node scripts/render-course-v3.mjs --section7
node --test scripts/course-v3-section7-classroom.test.mjs scripts/course-v3-section7-models.test.cjs
```

源码编辑后只用第七章专用构建刷新四课、章节目录、本章资源及本章 contract 条目。此任务不要求修改、提交或推送其他章节。

## 本轮验证记录

已运行上述两组测试：**39 项通过，0 失败，0 跳过**。检查包括五小节顺序、19 目标／18 原单元、十题组十二分部 33 分、累计前置教学、旧锚点、ID 唯一性、隐藏答案、图表顺序、教学补充标识、全部裁图的身份／尺寸／哈希、14 份原始 PDF 身份和生成页面的本地资源。

源码语法检查已通过：`node --check` 检查 journey、renderer 与 browser controller。

主任务已在真实浏览器检查 1366×768、1920×1080 和 390px 窄屏下的章节目录与四课双模式，共 27 个视图，无页面横向溢出或 JavaScript 错误。材料锚点逐项导航、L038→L039→L038 跨页、E051 的独立 MS 展开与离开折叠、图／表／原图放大、旧书签及无 JavaScript 全文阅读均通过。

四个可选 AI 实验分别在 1366px 桌面和 390px 窄屏完成实操：默认折叠、修改输入后隐藏旧结果、重新揭示、放大、重置、关闭后归位及隐藏答案均通过。键盘切换、触屏放大与下一步、打印结束后恢复原状态均通过，无 JavaScript 错误。最后拆分的职业伦理材料已复查；软件四图、比较表、AI 关系图与各学习方式图均完成目视检查。当前共有 47 份课堂材料。

扩大回归使用本章两组测试及 `course-v3-section6-classroom.test.mjs`、`course-v3-section5-interactive.test.mjs`：**59 项通过，0 失败，1 跳过**。跳过项仅为 S5 的两份 2022 ON 12 公共源 PDF 身份检查，本地未配置 `AS9618_PAST_PAPER_PUBLIC_ROOT`；本章全部源 PDF 检查均通过。

`node scripts/render-course-v3.mjs --section7` 和 `git diff --check` 均通过。与修改前快照比较，1,532 个受保护文件内容未变，非 S7 lesson contract 条目和其余顶层元数据保持原样；已有第六章修改保留。未运行全站重建，避免刷新其他章节的生成文件。


## 全章复审后的顺序补充（2026-12-01）

- L039 先展示已有医院记录错误案例，对比报告与隐瞒的后果，再归纳同事／公众责任并进入 E053。保留所有材料、目标、原题及旧锚点。
- 此次仅调整教学顺序；现有职业团体、AI 应用和影响案例保留，commercial/open source 的 CIE 口径和对应练习不变。
- 已完成定向生成。Chrome 验证案例 → 责任归纳 → E053 的顺序、390px 布局、答案切页收起、无 JavaScript 阅读及原 AI 书签。版权/许可源码段与本轮前逐字节一致。全项目 597 项为 596 通过、0 失败、1 跳过（S5 可选公开 PDF 目录未配置）；`git diff --check` 通过。未进行学生试教或物理投影验收。

### 用户反馈后的交互复核（2026-12-01）

四种已发布实验的参数、揭示、放大、重置、关闭归位、隐藏答案及导航回返均通过；第7—8章十页合计230个放大按钮逐一触发并检查归位，无脚本异常。第7章未发现需另改的点击故障或同类多操作长段，本轮仅随共用构建修复更新资源内容版本。CIE版权/许可段仍逐字节不变。最终全项目601项中600通过、0失败、1项可选公开PDF跳过；未进行学生试教或物理投影。

### 首次依赖与默认可见证据复审（2026-12-01）

本轮逐材料审查 37 份教学材料（28 主线、9 选学）；10 份原题材料单独保留题源和前置检查，不当作概念教学证据。审查区分首次提名、首次任务依赖和首次明确讲解，使用当前 active HTML 的默认可见文字；折叠答案、`noscript` 和选学定义不用于填补主线缺口。学生起点为已掌握前章和基础伪代码。

AI 首卡现在用同一识字例子说明 model 的软件身份、输入与输出，以及训练调整模型和后来使用模型的区别。两行过程表及预测题在主线直接可见，支持后续应用与资源影响说明；不增加 AS 的学习方法要求。选学中已有的术语卡移到建模路径和训练/测试示例之前。九张选学材料、原锚点与主线跳过方式保留。

职业团体、伦理情境、版权与许可材料经逐项核对后保留。许可决定继续采用 [来源记录](section-7-source-review.md) 的 Cambridge 商业许可特征和 source modification / paid maintenance 题意，未用 OSI 的一般定义替代考试口径。

本轮源码/模型验证：S7 两组测试和 S8 定向测试合计 120 项通过、0 失败；此命令明确排除了待统一生成的页面比对和真实浏览器用例。新增 S7 检查验证模型/训练/使用证据在默认可见主线，并检查选学定义先于依赖。六个修改模块的 `node --check` 及 `git diff --check` 通过。页面生成、实际浏览器布局和独立教学复审由整合阶段完成，以上通过不等于学生已理解。

后续复核把制造耗电分摊的目的和 `1,200 × 12 ÷ 60 = 240 kWh` 示例补在已有环境实验的折叠区域内，不塞入主线。该可选概念的证据记录精确 disclosure，核心概念不能依赖它。与 S8 控件说明一起修订后，定向源码测试再通过 78 项。两章共 102 材料、98 概念的最终台账已通过严格的文字位置、折叠可见性和前置顺序校验；独立复审仍单独记录，不能由结构检查自动代替。

最终集成回归：重新生成 S8 后逐一比较两章 102 份 active 材料与已发布 HTML，未发现旧稿。S7/S8 作者台账 102 条和 S5 独立复审 29 条的内容哈希均与当前 inventory 一致；作者台账结构校验零错误。S8 三项 opt-in Chrome 回归全部通过，包括放大后词汇/E-R交互、Note 表单/SQL一致性，以及完整性例题载入与执行分离。该浏览器结果不声称重新实操了 S7 四项可选实验；全站最终测试及独立教学复审由主任务另记。

应用检查补验：将 S7/S8 概念逐一对应到现有可见检查、后续操作、Teacher-written practice 或保留的原题；折叠的附加练习只作应用证据，不倒用作前置定义。发现 AI 家族选学卡没有分类任务，神经网络原有的“不保证正确”题也不能检查层与连接权值，因此在这两张选学卡的定义之后各补一道短题，答案保持折叠。独立复审确认题目与定义一致，主线范围不变。重新生成 S7 后，S7 classroom 和 models 测试合计 43 项通过，无失败、无跳过。

最终总账验收：37/37 教学材料（28 主线、9 选学）独立复审通过，19 个目标、40 个概念具备证据，4 项问题已关闭，待处理为 0。GPT 内嵌浏览器实际完成四个可选实验的计算/步进、放大、重置和归位；许可比较保留 CIE 口径。最新跨章测试、预览连接限制及未进行学生试教的说明见 [README](../README.md)。

## 7.1.1 中文阅读提示（2026-12-08）

仅 L038 的六份教师教学材料加载本地英中对照数据与独立提示控制器。将鼠标移至英文段落、图解节点或表格单元格即可显示中文；Tab 聚焦同样有效，手机轻触可固定，再次轻触或按 Esc 关闭。中文提示可在 Classroom、Full reading 及图表放大窗口内使用，不替换英文或另建内容副本。

原文的 66 个可提示文本块已独立复核。官方试题、评分方案、来源说明和导航控件保持英文。自测题和答案分别翻译，关闭的答案不能触发提示；翻页、切换模式、关闭答案或退出放大时清理旧提示。提示在视口内定位，滚动时跟随原段落，打印不显示中文浮层。

源码：`course-v3-section7-translations.mjs/js/css`。沿用 `node scripts/render-course-v3.mjs --section7` 生成；新资源单独计算浏览器哈希，并只纳入六份材料的教学审查指纹，不改变其他小节的审查依赖。

验证：S7 classroom/model/translation、浏览器资源哈希及 pedagogy audit 共 89 项通过，0 失败、0 跳过。真实 Chrome 在 1366×768、1920×1080、390×844 三个视口的完整提示交互场景均通过；已目视检查截图。修复了自动滚动与迟到 toggle 事件导致提示立即消失的问题；关闭放大窗口后等待原节点恢复，再检查节点身份。全局教学审查为 structurally-complete，无 findings。定向构建和 git diff --check 通过。
