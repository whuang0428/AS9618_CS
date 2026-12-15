# 第五章 System Software 正式课件

## 2026-12-15 题前教学复核

逐卷对照 [9618 考纲 2027–2029 V3 第 23 页](https://www.cambridgeinternational.org/Images/721397-2027-2029-syllabus.pdf#page=23) 与 2023–2025 年 5/6 月和 10/11 月 11、12、13 卷共 18 套题干和评分标准，含跨章小问。以下列出本轮修订依据，后文保留此前验收记录。

- 9618/11 M/J 2023 Q3(b)（MS 第 5 页）接受错误检查与恢复。在 [操作系统服务](../web/course-v3/section-5/index.html#os-purpose-summary) 中用打印机缺纸说明暂停任务、提示用户和恢复打印。9618/11 O/N 2025 Q5(a)(ii)（MS 第 8 页）还涉及安全更新、恢复和审计，见 [安全管理](../web/course-v3/section-5/index.html#os-security)。
- 同卷 Q5(b)(i–ii) 要把优缺点与影响配对。[跨语言复用](../web/course-v3/section-5/index.html#library-reuse) 需要兼容的调用接口。[库更新的风险](../web/course-v3/section-5/index.html#libraries-summary) 区分找不到旧例程和调用成功但计算结果改变。
- 9618/12 M/J 2024 Q8(b)（MS 第 11 页）和 9618/11 O/N 2024 Q4(d)(i)（MS 第 8 页）按用途区分自动纠错、上下文提示、缩进和着色。[演示](../web/course-v3/section-5/index.html#ide-prompts) 把 OUPTUT 改为 OUTPUT，[总结](../web/course-v3/section-5/index.html#ide-editor-summary) 后用 [ESLE 案例](../web/course-v3/section-5/index.html#transfer-editor-view) 检查迁移。9618/13 O/N 2025 Q8(a)（MS 第 12 页）的连带报错见 [翻译程序选择](../web/course-v3/section-5/index.html#translator-choice-summary)。
- 补充题核对 9618/12 O/N 2022 Q1(a)、9618/23 O/N 2023 Q1(c)、9618/22 O/N 2024 Q1(b)、9618/23 O/N 2025 Q1(a)。本版共 74 页、12 张总结、14 组真题、11 道自拟题。

2026-12-14 通过审核。全章 74 页，覆盖 Lessons 028–032，含 22 个逐步演示、14 组真题（47 分）及 11 道自拟纸笔题。把整个 `web/course-v3/section-5/` 目录复制到本机，双击 `index.html` 即可离线授课。[打开正式课件](../web/course-v3/section-5/index.html) · [考纲与题前教学对照](../teacher/index.html#goals/5) · [逐题核验](section-5-source-review.md)

## 十二张英文总结

打开 **Contents → Summaries only** 可按名称跳转。五类 OS 管理在第 10 页同屏比较，第 6 页另用多任务情境串起 RAM 与 CPU。每组知识都有自己的总结入口。

| 课时 | 知识总结 |
| --- | --- |
| 028 操作系统 | 第 3 页[操作系统与用户界面](../web/course-v3/section-5/index.html#os-purpose-summary)，第 6 页[多任务中的内存与进程](../web/course-v3/section-5/index.html#os-resource-summary)，第 10 页[五类管理的对象、动作与结果](../web/course-v3/section-5/index.html#os-management-summary) |
| 029 实用程序与程序库 | 第 21 页[磁盘工具](../web/course-v3/section-5/index.html#utility-disk-summary)，第 25 页[按需求选择工具](../web/course-v3/section-5/index.html#utility-choice-summary)，第 38 页[程序库与 DLL](../web/course-v3/section-5/index.html#libraries-summary) |
| 030 翻译器 | 第 51 页[汇编器、编译器与解释器](../web/course-v3/section-5/index.html#translator-types-summary) |
| 031 翻译方式与 Java | 第 54 页[编译器与解释器的选择理由](../web/course-v3/section-5/index.html#translator-choice-summary)，第 58 页[部分编译与部分解释](../web/course-v3/section-5/index.html#java-summary) |
| 032 IDE | 第 65 页[编辑与初期错误检测](../web/course-v3/section-5/index.html#ide-editor-summary)，第 69 页[断点、单步与报告窗口](../web/course-v3/section-5/index.html#debugger-summary) |
| 整章 | 第 73 页[从题干选择解释角度](../web/course-v3/section-5/index.html#software-review) |

## 可以当堂复算的两步

- 在 [HDD 读数演示](../web/course-v3/section-5/index.html#utility-hdd-read)保持 A2 在位置 4，先请学生预测整理前后各需几步读完三个块。推进 5 次，一路读到 2/3，另一路已读完 3/3。继续到第 8 次，先完成的一路仍显示 5 次操作。
- 在[调试工作台](../web/course-v3/section-5/index.html#debugger-workbench)选 Quantity = 5。停在第 2 行前，Cost 为 0。执行该行，Cost 变为 10，监视表达式为 20，控制台仍无输出。让学生写下首次出现错误值的位置，再执行修正。

方向键和屏幕下方的按钮都能逐步前进、后退。演示内的 **Reset** 恢复初态及默认输入。独立题先让学生在纸上作答，教师点 **Reveal marking points** 揭晓评分条件，再点 **Show sample answer** 显示英文范答。原题图和已揭晓的官方评分图均可放大。[翻译器选择真题](../web/course-v3/section-5/index.html#paper-e043) · [整章迁移题](../web/course-v3/section-5/index.html#museum-kiosk)

## 旧课时书签

课程 v3 的 028–032 和早期网站的 026–030 均可从原链接进入相应主题。旧题 E041、E042、E5D02 在新版用作备课证据。原书签分别进入[实用程序选择](../web/course-v3/section-5/index.html#utility-choice-summary)、[翻译器选择](../web/course-v3/section-5/index.html#translator-choice-summary)和[备份演示](../web/course-v3/section-5/index.html#utility-backup)。课堂所用的 14 组真题在[逐题核验表](../web/course-v3/section-5/papers/sources.json)列出。
