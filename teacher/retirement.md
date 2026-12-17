# 第 1–8 章旧文件退役核查

**本页记录 Paper 1 当时的审批与执行情况。** 下列分类、数量、依赖关系及 ZIP 指纹均对应当时的版本。第 9–12 章、第 093 课和当时的共用渲染器在旧表中列为保留，仅表示它们不属于 Paper 1 的删除范围。Paper 2 正式替换后的候选文件、保留范围及哈希分别见项目中的 `dist/retirement/paper2/manifest.tsv`、`retained.tsv` 和 `manifest.tsv.sha256`。两次审批相互独立。

2026-12-14 · 已按批准清单删除 1,666 个旧文件，重建后原路径残留 0 项。删除前后逐项比对，1,273 个正式文件和 207 个兼容入口均完整。

**技术结论，置信度高。** 删除前，工作区原件、批准清单、冻结登记和备份内容逐项相符。删除后，完整课程与第 6 章学生包的 SHA-256 与删除前相同。 两份临时副本都在复制时排除了 1,666 个旧文件。全量重建与依次重建第 1–8 章再全量生成，产出的两种 ZIP 均逐字节一致。原有 588 项清单是这 1,666 项的子集。

## 已执行范围

[下载已执行清单](deletion-review.tsv) · [Paper 1 历史分类与保留依据](retirement.tsv) · [当时未跟踪网页与整课包对照](release-check.tsv)

每行对应一个相对仓库根目录的精确路径。已执行表含分类、路径、SHA-256 和依据。主清单对 web、scripts、previews、docs、assessments、resources、tools 及列明的根目录说明文件和发布流程分类，不包括 dist、教师私有站点、Git 元数据、依赖目录或本机试卷库。

| 原始分类 | 件数 | 当时的处理范围 |
|---|---:|---|
| 可直接删除 | 347 | 292 张同字节题图、已被章内实现替代的 53 个顶层脚本与样式、迁入公共目录的 2 个同字节文件。已备份并删除。 |
| 迁移后删除 | 1,319 | 功能迁移与本地归档已完成。含旧版教学源码、独有裁切、课堂原图、预览、历史许可及测试。已从工作区删除，原件保留在独立归档中。 |
| 正式保留 | 1,273 | 教学源码、题源、公共资源、发布和验证所需文件。 |
| 兼容入口 | 207 | 151 个原课程入口、47 个新版课号入口、第 2 章 8 个单元地址及第 6 章演示入口。 |

**只移除了清单逐一列出的文件。** 第 7 章四个旧网址下已有新版阅读正文，归为正式保留。旧编号迁移表只记录地址映射。原卷裁切登记、许可、Assessment Bank、第 048 课与 E064–E066、第 9–12 章、第 093 课、数据库工作台及 LICENSE 均在保护范围。名称中含旧版编号不代表文件可以删除。

## Paper 1 退役时的迁移对照

| 原依赖 | 当时的替代来源 | 核验 |
|---|---|---|
| 第 2 章公共 CSS、JS | `scripts/shared/course.css`、`course.js` | 与旧源同字节。移除旧目录中的两份后生成。 |
| 旧章教学正文和 V2 内容 | `scripts/active-course.mjs`、`scripts/curriculum/`、八章实时课件及章节适配器 | 契约与运行中的课件对照，检查教材、练习和考点顺序。 |
| 第 5 章渲染器被后四章调用 | `scripts/shared/guided-render.mjs` | 后四章独立渲染与交互回归。 |
| 第 7 章旧正文、脚本与阅读页 | `scripts/active-reading7.mjs`、新章的 reading 样式与书签表 | 教学例、31 道补充题及出口检查在原网址打开，支持打印。 |
| 历史题源、旧题库程序与复习 | 章内图源、独立题目登记、`active-assessment4.mjs` 与 `review-48.json` | 核对原卷、评分图、题号、课号和 Assessment Bank。 |
| 旧预览与历史测试 | `scripts/active-tests/`、`active-*.test.*` 及正式课件回归 | 只测试真实发布入口。旧版专属行为与审查记录另存原件。 |

## 删除后的核验记录

| 项目 | SHA-256 |
|---|---|
| 已批准的删除清单 | `0a6967ba7c1853443bfbf89c20557c665b6e922561d87aeb3efeac0cb48eac36` |
| 原件备份 ZIP | `f26dfee0f0d34d3e0db1d65ea018e7a76f514f5e2ef759b06f159a99f2a39a1c` |
| 学生整课 ZIP | `0204e3a1262a20f1421e7db55e2a5d80a0ead05889fdb99b23a0f92ef78faddd` |
| 第 6 章 ZIP | `1a654b72d2c5fa78a0e133e94061f2122485ae08817bd34ca4e9c85ea77c27de` |

两份 TSV 保存原始核查记录。表内“待归档”“可直接删除”等文字反映审批时的状态，相关文件现已归档并移除。

## 重新核验

运行 `python3 -B scripts/audit-teacher-retirement.py --check` 可核对 Paper 1 历史分类表、已执行清单、正式资源哈希及保留路径。另行登记的 Paper 2 候选项由 `python3 -B scripts/paper2-retirement.py --check` 独立核验。如需另存当前目录分类，运行 `python3 -B scripts/audit-teacher-retirement.py --write`，结果写入 `dist/retirement/paper1-current.tsv`，历史表保持不变。

## 当时的隔离与发布记录

1. 运行 `python3 -B scripts/audit-teacher-retirement.py`，按当时的路径、正式资源哈希及冻结的退役指纹检查两张清单。
2. 运行 `python3 -B scripts/test-course-cleanup.py`。两份新副本均不包含旧文件。逐次核对旧件没有再生成。验证目录、93 个课号、151 个兼容书签、HTML 本地依赖、工作台、阅读入口和两个发布包。使用已有 Chrome、Playwright 及本机试卷库的设置见 README。
3. 将两份副本的整课包和第 6 章包分别与当前构建的 SHA-256 对照。整课 ZIP 共 1,177 项，第 6 章 ZIP 共 98 项，均无已退役文件或教师教案。文件清单与哈希随 ZIP 保存。
4. `python3 -B scripts/audit-teacher-retirement.py --release-status` 核对 Git 工作区。现用 web 文件中有 646 个未被跟踪，其中 640 个在八章正式目录。646 个均收入整课包，含第 4、5 章的两份题源登记。仅有本地 ZIP 无法保证远程部署完整。源码、正式网页和必要授权需随项目交付，未修改 Git 索引或部署配置。

## 原件备份和回退

`dist/retirement/originals-0a6967ba7c18.zip` 保存全部 1,666 个原件及批准时的清单。运行 `python3 -B teacher/tools/backup.py` 会读取现有归档，核对每个文件和 ZIP 的 SHA-256。无需恢复原件。归档独立于课程构建、测试和发布。

备份仅保存在本机。请保留 ZIP 及其 .sha256，并在清理 dist 前另存一份。若需要回退，先在独立目录中解压，核对哈希后只恢复缺失项目，避免覆盖后续编辑。
