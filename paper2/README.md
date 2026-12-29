# AS 9618 Paper 2 正式课件

在仓库根目录运行 `node scripts/render-course-v3.mjs`，从本目录生成[正式学生课件](../web/course-v3/index.html)、[第 093 课](../web/course-v3/lesson-093/index.html)、[中文教案](../teacher/paper2/index.html)和课号映射。生成器直接使用课程源文件，无需预先构建预览。原 049–092 课号保留跳转。第 9 章和第 11 章共用第 11 章目录内的 E086 题图。

## 独立审阅副本

运行 `node paper2/build.mjs` 生成 `dist/paper2-preview/`，可单独复核以下内容。使用支持 JSON import attributes 的 Node.js，已用 Node 24 验证。

| 文件 | 用途 |
|---|---|
| `review.html#supplements` | 按课号、术语和处理方式筛选原补充材料，可直达课件和教案 |
| `review.html#beginners` | 上轮初学者主线审查，按章查看判断依据并跳转到新版课件和教案 |
| `review.html` | 中文审核总览、逐项目标、演示复算和真题依据 |
| `index.html` | 学生课件及练习入口 |
| `teacher/index.html` | 中文教师教案、评分检索和 A4 打印 |
| `beginners.tsv` | 第 9–12 章整改前 166 页主线的处理决定、课堂检查、新页码和直达链接 |
| `supplements.tsv` | 第 9–12 章原 783 页补充材料的处理决定、依据、对应页和教案入口 |
| `pages.tsv` | 当前主线的课号、页码、教学段、分步讲解数和课件入口 |
| `migration.tsv` | 首轮 1,035 页的去向、处理依据和对应教案 |
| `routes.json` | 原课号及其片段、早期版本入口与新课件目标之间的映射 |

按 C 打开目录，用左右方向键逐步前进或返回。课号沿用历史书签，主线按前置知识排序。Extras 只显示当前教学段的补讲、练习和实验。选用材料结束后按 Return 回到课堂。Full reading 连续阅读主线，Esc 返回投屏。真题先独立作答，展开 Marking points 后再看英文范答和对应代码行。

第九章的分步演示由 `author/walks9.mjs` 和 `player/section9/` 共同生成。页序与实验配对见 `author/lessons9.mjs`。主线演示中的 Full lab 打开完整实验，原课号下的实验书签也直接进入完整实验。

联合审核可以先看第 049 课和第 064 课。第 049 课在 Seats 任务中选出两个数量，逐步查看 Check fields 和 Apply model，再前进到 E067。讲评后切换 A、B 两场，比较总余位与分场余位的判断，再独立建立设备租借模型。第 064 课先追踪配对交换，再按题干读代码骨架，停在留空行让学生写完，继续一步对照答案。最后独立完成 E079B。

## 来源与维护

- `segments.mjs` 汇总各章教学段。在 `author/lessons9.mjs` 至 `author/lessons12.mjs` 中安排讲解、实验、编程和独立任务。原题沿用单元登记。生成的 `pages.json` 对应主线，`support.json` 对应选用材料，`segments.json` 记录每段的页码和原始单元。
- `author/audit9.tsv` 至 `author/audit12.tsv` 按原页码记录审查依据。调整教学顺序时保留原书签，构建时按书签匹配新版页码。
- `author/extras9.tsv` 至 `author/extras12.tsv` 按原补充页顺序保存书签、处理、目标书签和理由。主线项须指向实际主线页，合并项须直接指向有效页面。精修与保留项继续在 Extras 中显示。各章的 `refine` 函数补充独立打开所需的题干和图表，`author/supplements.mjs` 同步生成两端目录和书签去向。
- `author/construction.mjs` 保存编程题干、完整程序、追踪、留空行和真题评分对照。留空题从下一步的同一段程序生成。修改代码后复查留空位置和评分行号。
- `author/evidence.mjs` 区分按题号归纳的得分提示和单独依据考纲编写的说明。完整测试会从本地原卷复核题号、分值与页码。

- `data/` 保存按教学顺序整理的章节素材、练习、试题身份、图片授权记录和历史书签。教学案例和可复用实验取自项目原第 9–12 章。对照 `author/` 的新总结、作答示范、迁移题与图示，按教学段 ID 维护。第 093 课的教学活动单列在 `review.mjs`。
- `media/` 包含项目原创图、示意图和原有生成插画。`papers/` 保留已核准的 Cambridge 试题、插页和评分标准原始裁图。出处、页码、原文件及裁图哈希随各章数据保留。
- `labs/` 包含四章的独立实验模型、控制器与样式。`player/` 处理课堂导航、分步讲解和原图查看。`teacher/` 单独生成教师入口，段落数据以稳定 ID 对应英文内容。
- 独立构建只需要本目录、三个共用课程登记 TSV 和教师网站的通用样式。旧课件生成脚本、历史教学正文和参考书籍均不参与构建。

## 核验及打包

在本地设置 `AS9618_PAST_PAPER_ROOT` 指向已核准的原卷目录，插页沿用仓库现有档案。运行 `python3 -B paper2/verify.py` 可完整重建两个隔离副本、检查目标与题源、校验书签并生成压缩包。仅构建网页时无需本地原卷。

完整验证另需本机 Chrome、Playwright 和 PyMuPDF。将 `AS9618_PLAYWRIGHT_MODULE` 设为本机 Playwright 包路径后运行 `python3 -B paper2/verify.py --all`。它还会测试独立教学数据、全部实验、两种尺寸、A4 版面及解压后的离线访问。验收记录在预览的 `verification.html`，测试截图和打印样张位于 `dist/paper2-qa/`。

输出的两种 ZIP 文件及 SHA-256 校验文件位于 `dist/`。学生包入口为 `index.html`，教师审核包入口为 `review.html`。请完整解压后使用。

## 正式站验证

运行 `node paper2/browser.mjs --formal` 直接检查正式课件。全课程构建、教师包和退役演练见[根目录说明](../README.md#verification-and-retirement)。运行 `python3 -B scripts/paper2-retirement.py --list` 查看仍在工作区的旧文件。替换完成后应无输出。
