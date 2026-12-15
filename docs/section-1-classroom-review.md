# Section 1 · 教师审核说明

## 按评分动作补查

本轮从 108 个以第 1 章为首标签的小题反查题前讲解。选项多于满分时逐项检查，教师可用下列追问区分容易混淆的概念。

- 2023 M/J 11 Q1(b)(i) 与 2023 O/N 11 Q1(a) 涉及可替代的文件头字段和向量对象定义。用 `#bitmap-header` 区分格式标识、偏移、压缩、尺寸与位深。在 `#vector-drawing-list` 说明数学定义、单项属性与完整绘制清单分别代表什么。
- 2023 M/J 13 Q3(c)(ii) 的 MS 在采样率一栏也列出量化误差变小。用 `#sample-time-gaps` 的同一两位刻度检查这一条件。只加密时间采样不会缩小相邻幅度等级的间距。稳妥的解释是测量更频繁，可以追随更快的波形变化。再用 `#sample-level-accuracy` 说明提高位深如何减小最大舍入误差。
- 2023 O/N 12 Q6(a) 两种压缩选择都可以论证。用 `#stream-on-a-budget` 对照传输能力和保真要求。2025 M/J 11 Q2(b) 则用 `#lossy-lossless-summary` 追问，若与会者必须同步交流，降低图像分辨率有什么收益、哪些细节仍须可辨。
- 2025 O/N 12 Q7(b) 接受多种字符存储宽度。`#unicode-code-points` 按具体编码、码点和字节数作答。一个可见符号可能由多个码点组成。2025 O/N 13 Q2(a) 同时用到第 2 章的 `#ip-format-summary`，复习时应在学完 IP 地址后再做整题。

## 2026-12-15 考纲及真题复核

逐项核对 9618 2027–2029 V3 第 14–15 页两栏及本地 V2 对应页，逐页分词后文本一致。审读本地 2023–2025 年 M/J、O/N 的 11、12、13 卷，共 18 套 QP 和对应 MS。下表列出易漏项及修订依据，括号内依次为题页、评分页、分值。锚点均在[正式英文课件](../web/course-v3/section-1/index.html)。课堂追问见教师第 1、2、5、6 课。

| 题源 | 题前教学与小结 | 换情境核验 |
|---|---|---|
| 2023 M/J 12 Q4(a)（9/6，1 分） | [模式计数](../web/course-v3/section-1/index.html#count-patterns)与 `#storage-units-summary` 区分 2ⁿ 种模式与最大无符号数 2ⁿ−1。E002 该问得 65,536，另两问考换算。保留原题合组及二进制位权独立检查。 | 10 位传感器有 1,024 种模式，最大读数 1,023。 |
| 2025 M/J 12 Q2(c)（4/5，2 分），2023 O/N 12 Q3(c)（6/5，2 分） | [BCD 应用](../web/course-v3/section-1/index.html#bcd-application)与 `#number-applications-summary` 补时钟供 BIOS 读取、条码系统读数逐位保存。举例后须说明与十进制数字的对应关系。 | 包裹号 042 编成 0000 0100 0010。第一组保留编号首位的零。 |
| 2024 O/N 13 Q8(b)（15/8，3 分），2025 O/N 11 Q1(a)(iii)（2/4，2 分） | [补码位权](../web/course-v3/section-1/index.html#twos-weight)第 3 步并列负位权求和、取反加一得绝对值后补负号。保留推导过程。 | 用两法验算 11111001 均得 −7。 |
| 2025 M/J 11 Q3(a)（6/6，3 分），2023 O/N 12 Q6(b)（9/7，3 分） | `#screen-versus-image`、`#bitmap-settings-summary` 分开屏幕密度与图片像素宽高。[量化误差](../web/course-v3/section-1/index.html#sample-level-accuracy)与 `#sound-settings-summary` 分开时间和幅度准确度，说明文件大小的变化。 | 同一张图片换屏后，文件大小不变。同一秒的 8 kHz × 16 位与 16 kHz × 8 位单声道占用相同，时间间隔与量化间距不同。 |
| 2024 O/N 11 Q4(b)(ii)（9/7，3 分），2024 O/N 13 Q6(c)(ii)（11/7，2 分） | `#run-length-code`、`#fewer-audio-samples`、[按文件类型选方法](../web/course-v3/section-1/index.html#compression-methods-summary)区分文本字典与连续重复字符的 RLE，该文本题的 MS 给出 RLE。声音有损压缩还可舍弃人耳听域外的频率成分。 | BBBBAAB 形成 (4,B)、(2,A)、(1,B) 三段。蝙蝠研究要保留超声信号，不能只按人耳听域舍弃。 |

## 既有课堂材料与逐题记录

课堂材料集中在[正式英文课件](../web/course-v3/section-1/index.html)。[数制单元从二进制位权开始](../web/course-v3/section-1/index.html#binary-weights)。本页记录考纲、题源、题前教学依据和实测结果，含评分信息。

本章现用 `models.js` 和 18 组真题的 47 张 QP/MS 图均在正式章目录内。复制该目录并断网即可打开全部题图；E001–E010 的 25 张裁图继续按原几何、尺寸和 SHA-256 核验。

## 覆盖了什么

Cambridge 官方名称是 Section 1 *Information representation*。本章覆盖 **1.1 Data representation、1.2 Multimedia、1.3 Compression**。已对照 2027–2029 **Version 3** 第 14–15 页与本地 Version 2 相同章节。1.1 要求学生能运用表示法、转换、带符号运算、解释溢出并说明编码的实际用途；1.2 要求能解释、计算、预测参数变化并选择合适表示；1.3 要求能按保真和数据特点选择并解释压缩方法。[官方考纲](https://www.cambridgeinternational.org/Images/721397-2027-2029-syllabus.pdf#page=14)

以下按考纲两栏逐项核对 17 条要求。每行列出可以打开的教学材料和学生要做的事。E、X 编号对应下文的正式真题；课堂短检查与自拟迁移题另行注明。

### 1.1 Data representation · 7 项

| 考纲要求及指导要点 | 英文主屏的教学依据 | 检查与题源 |
|---|---|---|
| 1. 区分和使用二进制、十进制前缀 | [单位对照](../web/course-v3/section-1/index.html#size-units)逐对列出 kibi/kilo、mebi/mega、gibi/giga、tebi/tera；[换算](../web/course-v3/section-1/index.html#compare-file-labels)先统一成字节。 | E001 比较容量，X01 换算并补前缀，四组可查[单位小结](../web/course-v3/section-1/index.html#storage-units-summary)。 |
| 2. 理解二进制、十进制、十六进制、BCD、反码和补码各怎样表示数值 | [十六进制计数](../web/course-v3/section-1/index.html#hex-digits)、[双读数器](../web/course-v3/section-1/index.html#bcd-pairs)、[反码](../web/course-v3/section-1/index.html#ones-complement)和[补码加法器](../web/course-v3/section-1/index.html#twos-wrap)分开建立规则。 | [新字节](../web/course-v3/section-1/index.html#digits-transfer)分别按 BCD 和无符号读；[五位传感器](../web/course-v3/section-1/index.html#signed-range-transfer)检验符号与范围。参见[表示法对照](../web/course-v3/section-1/index.html#integer-representations-summary)。 |
| 3. 将同一整数从一种进制或表示转换为另一种 | [二进制位权](../web/course-v3/section-1/index.html#binary-weights)、[十六进制分组](../web/course-v3/section-1/index.html#hex-address)与[位权](../web/course-v3/section-1/index.html#hex-weights)示范双向换算；[补码负位权](../web/course-v3/section-1/index.html#twos-weight)读出有符号值。 | E002 编反码并解十六进制，E003 解释补码转换；[短检查](../web/course-v3/section-1/index.html#hex-zero-check)要求处理含中间零的新数。 |
| 4. 对正、负二进制整数做加减 | [逐列进位](../web/course-v3/section-1/index.html#binary-add)、[借位](../web/course-v3/section-1/index.html#binary-borrow)、[加负数](../web/course-v3/section-1/index.html#twos-same-adder)及[补码减法](../web/course-v3/section-1/index.html#signed-operation)展示运算过程。 | E004 减，E005 加；[温度修正](../web/course-v3/section-1/index.html#subtract-transfer)要求减去负数。 |
| 5. 解释何时溢出 | [同一码的两种范围](../web/course-v3/section-1/index.html#overflow-ranges)对照真实结果、位宽和进位；[运算小结](../web/course-v3/section-1/index.html#binary-arithmetic-summary)归纳判断条件。 | E005、X03 写出错误与原因；[温度边界](../web/course-v3/section-1/index.html#signed-limit)比较两次都有进位的结果。 |
| 6. 描述 BCD 和十六进制的实际应用 | [计数器](../web/course-v3/section-1/index.html#bcd-counter)、[金额](../web/course-v3/section-1/index.html#bcd-money)、[内存地址](../web/course-v3/section-1/index.html#hex-places)、[RGB 通道](../web/course-v3/section-1/index.html#hex-colour-values)分别将场景需要连到表示法的性质。 | X02 提取 BCD 用途和理由；[设备约束](../web/course-v3/section-1/index.html#device-choice-transfer)检验选择。[应用小结](../web/course-v3/section-1/index.html#number-applications-summary)检查地址和颜色理由，这两项未选到直接考理由的真题。 |
| 7. 按字符集把字符表示为内部二进制 | [ASCII 按序编解码](../web/course-v3/section-1/index.html#characters-in-order)、[Extended ASCII](../web/course-v3/section-1/index.html#character-set-width)和[Unicode](../web/course-v3/section-1/index.html#unicode-code-points)均给码表。[三者对照](../web/course-v3/section-1/index.html#character-sets-summary)区分字符范围与存储编码。 | E006 解释顺序和范围，X04 用给定表换算，无须背字符码；[标签迁移](../web/course-v3/section-1/index.html#transfer-character-exchange)补查字符集兼容与字节限制。 |

### 1.2 Multimedia · 7 项

| 考纲要求及指导要点 | 英文主屏的教学依据 | 检查与题源 |
|---|---|---|
| 1. 解释位图编码，并能使用 pixel、file header、image resolution、screen resolution、colour depth/bit depth | [像素与颜色码](../web/course-v3/section-1/index.html#unpack-an-icon)按顺序还原图案；[文件头](../web/course-v3/section-1/index.html#bitmap-header)说明如何解释像素数据；[屏幕与图像分辨率](../web/course-v3/section-1/index.html#screen-versus-image)区分图像、显示网格和像素密度。 | E008(i) 描述完整编码；2024 O/N 12 Q7(a) 查位深和文件头，2025 M/J 11 Q3(a) 查屏幕术语。 |
| 2. 估算位图文件大小 | [像素数据量](../web/course-v3/section-1/index.html#bitmap-storage)把宽、高及位深换成字节，[含文件头的估算](../web/course-v3/section-1/index.html#bitmap-file-estimate)区分额外数据。 | E007 给 MiB，X05 将每帧字节数用于多帧录像；2025 O/N 11 Q7(d)(ii) 查实际文件为何更大。 |
| 3. 分别解释图像分辨率和色深对画质、文件大小的影响 | [位图实验](../web/course-v3/section-1/index.html#bitmap-lab)固定另一参数，观察边缘、色阶和字节数；[参数对照](../web/course-v3/section-1/index.html#bitmap-settings-summary)也说明单改屏幕的影响。 | [扫描模式选型](../web/course-v3/section-1/index.html#scan-mode-transfer)在相同位预算下判断优先保细线还是色阶；2025 M/J 13 Q1(a)(ii) 分问色深对图像与文件的影响。 |
| 4. 解释向量编码，并能使用 drawing object、property、drawing list | [绘图列表](../web/course-v3/section-1/index.html#vector-drawing-list)按顺序画重叠图形；[编辑对象](../web/course-v3/section-1/index.html#edit-vector-object)只改圆心，保留其余属性。 | E008(ii) 描述绘制所需数据；2024 O/N 12 Q7(b) 分别定义 property 与 drawing list。 |
| 5. 根据任务论证位图或向量图的选择 | [放大徽章](../web/course-v3/section-1/index.html#enlarge-an-icon)、[逐点记录色差](../web/course-v3/section-1/index.html#image-source-choice)将缩放、独立编辑和局部颜色连到用户需要。 | [两幅新作品](../web/course-v3/section-1/index.html#transfer-image-choice)分别要求保留方形像素与移动单个对象；[复习对照](../web/course-v3/section-1/index.html#bitmap-vector-summary)。补查 2022 O/N 12 Q8。 |
| 6. 解释声音怎样从 analogue data 采样、编码成 digital data | [声音数字化](../web/course-v3/section-1/index.html#sample-a-voltage)示范按时测幅、量化并顺序保存二进制码；[波形采样](../web/course-v3/section-1/index.html#sound-sampler)可比较样点和幅度。 | 课堂根据时刻和幅度预测一组读数；2023 M/J 13 Q3(c)(i) 检查取样、编码、顺序，2023 O/N 13 Q1(a–b) 查模拟量与术语。 |
| 7. 分别解释 sampling rate、sampling resolution 对准确度与文件大小的影响 | [声音实验](../web/course-v3/section-1/index.html#sound-lab)分别调 Hz 和 bits/sample 看样点间隔与量化误差；[数据量计算](../web/course-v3/section-1/index.html#sound-payload)和[两项设置的比较](../web/course-v3/section-1/index.html#sound-settings-summary)连接到字节数。 | E009 解释幅度精度，X06 将采样率变化用于门铃存储和传输；课堂还比较相同数据量时哪台记录器采得更密。 |

### 1.3 Compression · 3 项

| 考纲要求及指导要点 | 英文主屏的教学依据 | 检查与题源 |
|---|---|---|
| 1. 解释为什么需要压缩并举出用途 | [存储和发送实例](../web/course-v3/section-1/index.html#why-compress-data)计算同一容量可存几份、同一速率传多久；[英文理由小结](../web/course-v3/section-1/index.html#compression-benefits-summary)归纳存储、传输时间、实时带宽及配额。 | [专线反例](../web/course-v3/section-1/index.html#local-display-link)判断原数据已能及时传到且无须保存时是否需要压缩；X08(i) 将理由用于实时会议。 |
| 2. 理解有损与无损压缩并为具体情境选型 | [解码比较](../web/course-v3/section-1/index.html#test-the-decoder)还原两套灰度记录，[两类对照](../web/course-v3/section-1/index.html#lossy-lossless-summary)连接精确还原、允许的损失与使用目的。 | X08(ii) 为会议选型；[船上录音](../web/course-v3/section-1/index.html#transfer-exact-or-lossy)按每次发送上限、精确采样值和可懂度给两位使用者选择版本。 |
| 3. 解释文本、位图、向量、声音各怎样压缩，含 RLE | [文本字典](../web/course-v3/section-1/index.html#dictionary-message)或[字符游程](../web/course-v3/section-1/index.html#run-length-code)；[位图游程](../web/course-v3/section-1/index.html#bitmap-rle)；[共享向量形状](../web/course-v3/section-1/index.html#compression-by-medium)；声音演示[丢弃信息](../web/course-v3/section-1/index.html#fewer-audio-samples)与[精确还原](../web/course-v3/section-1/index.html#restore-sample-run)。 | E010 提取像素 RLE，X07 构造例子解释何时会增大。[四类文件小结](../web/course-v3/section-1/index.html#compression-methods-summary)检查解码结果。向量压缩与声音精确还原用课堂短检查，精选题中无直接对应小问。 |

## 真题检索范围

本地逐卷检查 2023–2025 年 5/6 月和 10/11 月的 Paper 1 变式 11、12、13。18 份 QP 与 18 份 MS 全部可读，文件指纹与[本地题频索引](../scripts/past-paper-frequency-contract.json)一致。下表给出本章备课的题位，包含跨主题题中的有关小问。索引按主考点自动归类，不能直接当作全部考点或准确出题概率。汇编指令表中的十六进制记号和位移题依然按其主考纲归属处理。

| 考季 | 9618/11 | 9618/12 | 9618/13 |
|---|---|---|---|
| 2023 M/J | 1(a–c) 图像、容量与 RLE；3(d)(i–v) 前缀、编码、范围和加法 | 4(a–c) 模式数、反码、十六进制 | 3(c)(i–ii) 声音表示及准确度；7(a) 有符号与无符号范围 |
| 2023 O/N | 1(a–c) 绘图术语、位深、压缩 | 3(a–c) 前缀、数制与 BCD 应用；6(a–c) 压缩选择、声音与位图 | 1(a–b) 模拟量与采样；2(a–b) 图像分辨率和 KiB；5(b)(i) 软件分发中的压缩 |
| 2024 M/J | 2(d) 门铃采样率；7 三个操作数相加 | 2(d)(i–iii) 位图、向量和压缩需求；7(a–c) 容量与换算、减法 | 1(a–d) 单位、十六进制、溢出、字符集；2(a–c) 图像大小、质量、压缩 |
| 2024 O/N | 1(a–d) 单位、表示法、减法与溢出；4(b)(i–ii) 文本文件压缩 | 7(a–b) 像素、分辨率、无损压缩、对象与属性 | 6(a–c) 字符、图像与声音的表示和压缩；8(a–b) 十六进制和补码 |
| 2025 M/J | 2(b)(i–ii) 视频传输压缩；3(a–b) 位图与 Unicode 编码 | 2(a–c) 不同进制、补码范围、BCD 应用 | 1(a–c) 图像计算、声音术语、字符编码；7(b–c) 加减计算 |
| 2025 O/N | 1(a–b) 转换、加法、溢出；7(d)(i–iii) 位图估算、额外数据和 RLE | 6(a,b,d) 降采样、查表与图像容量；7(a–c) 加法、字符表与编码 | 1(a–c) 声音与字符集；2(a,b,d) 最小位数、补码和十六进制；7(b) 多帧容量 |

补查窗口外的 **2022 O/N 9618/12 Q8**。该题明确区分屏幕分辨率与图像文件大小，接受向量放大和对象独立编辑的优点，并要求完成 RLE 编解码及解释文本为何应无损。教师可用作课后追加题。按对象编辑与重绘、位深、显示分辨率和 RLE 解码都应实际教到。此补查只针对证据缺口，未系统统计其他年份。[QP 第 15–16 页](https://pastpapers.papacambridge.com/directories/CAIE/CAIE-pastpapers/upload/9618_w22_qp_12.pdf#page=15) · [MS 第 9–10 页](https://pastpapers.papacambridge.com/directories/CAIE/CAIE-pastpapers/upload/9618_w22_ms_12.pdf#page=9)

在本章精选题中，十六进制应用理由、不同扩展码表的兼容性、向量压缩与精确保留采样值由课堂例子或自拟任务检查。窗口内 2024 O/N 11 Q4(b)(ii) 的 MS 只列文本 RLE；2024 O/N 13 Q6(c)(ii) 和 2025 O/N 12 Q6(a) 直接考声音有损压缩。

### 压缩收益小结的评分依据

[Benefits of file compression](../web/course-v3/section-1/index.html#compression-benefits-summary) 用英文归纳存储、传输时间、实时带宽与配额。紧接的[答题示范](../web/course-v3/section-1/index.html#compression-exam-answer-summary)用博物馆地图演示如何把“文件变小”写成“传输位数减少 → 同一速率下下载时间缩短 → 游客等待更短”。三步帮助组织一句解释，具体给分依当题 MS。

- **2023 O/N 9618/13 Q5(b)(i)，MS 第 6 页。** 分发软件可说明上传或下载耗时缩短，以及服务器或用户设备占用空间减少。两类理由各 1 分，最多 2 分。
- **2024 O/N 9618/11 Q4(b)(i)，MS 第 7 页。** 每个认可点 1 分，最多 3 分。教师可存更多作业、等待更短、其他传输较少受影响，分别展开存储、时间、带宽的理由；另一可接受点是节省邮件系统的数据配额。单个附件的大小限制另见 2023 O/N 11 Q1(c)。
- **2025 M/J 9618/11 Q2(b)(i)，MS 第 5 页。** 最多 4 分。可从视频数据量大推到需减少数据量、降低带宽需求、减少缓冲停顿，再联系参会者跟上交谈或低带宽者也能加入。前两题未把 *smaller file* 单列为得分点，本题将缩小文件连到用途，亦未明订单写该短语得零分。[X08 官方 MS](../web/course-v3/section-1/papers/x08-ms-1.png)

## 独立题、迁移与给分

原有 E001–E010 共 31 分，补选 X01–X08 共 27 分。下表记录题目的课堂用途，页码按 PDF 从 1 开始计。学生可在另一节课接着完成后续迁移题。自拟题单独标明 *Teacher-written*。[原有真题来源与页码清单](../scripts/past-paper-source-manifest.json) · [补选原卷摘图](../web/course-v3/section-1/papers/)

| 考法 | 选用题（分；QP/MS 页） | 用途及讲评要点 |
|---|---|---|
| 比较容量、换算单位 | E001 · 2024 M/J 12 7(a)（1；14/10） | X01 · 2024 M/J 13 1(a)（4；2/3）。从辨认最大容量转到补数值与前缀；四空各 1 分。 |
| BCD 编解码及用途 | X02 · 2025 M/J 12 2(c)（2；4/5） | 开放题要求举出一项应用并给出对应理由，各 1 分。学生可以调用已学计数器例子，故标为 *Knowledge recall*。另用有设备约束的自拟题检验选择与论证。 |
| 模式数、反码与十六进制 | E002 · 2023 M/J 12 4(a–c)（5；9/6–7） | 在学生学会模式计数、十六进制位权和反码后给出原题。模式数占 1 分，其余两问分别给换算过程和答案分。 |
| 解释补码读法 | E003 · 2024 O/N 13 8(b)（3；15/8） | 原题允许按负位权或取反加一。学生解释一种转换方法，随后用五位传感器的边界题检验能否比较两种带符号表示。 |
| 二进制减法 | E004 · 2024 M/J 12 7(b)（3；14/10） | 转换操作数、减法过程及答案各占 1 分；MS 接受借位法和加负数法。自拟迁移要求在四位补码温度记录中减去一个负修正量。 |
| 加法及溢出 | E005 · 2024 M/J 11 7（3；15/8） | 须展示进位、保留的结果、溢出标记。X03 · 2025 O/N 11 1(b)(i–ii)（3；3/4）用新操作数计算，分别写错误名称及可表示范围的条件。 |
| 字符表示 | E006 · 2025 O/N 13 1(b–c)（4；2/4） | 标作知识提取。MS 分别看唯一编码与字符顺序。X04 · 2025 M/J 13 1(c)(ii)（3；3/4）在给定表中换算三个新值；仪表标签题另查编码选型。 |
| 由像素估算文件大小 | E007 · 2023 O/N 12 6(c)（2；9/7） | X05 · 2025 O/N 13 7(b)（2；12/11）改为帧率和十进制 GB。两题都给方法分与结果分。 |
| 描述两种图像的内部表示 | E008 · 2024 M/J 12 2(d)(i–ii)（5；3–4/4） | 位图需连接单色像素、编码和存储顺序，向量要说明对象、绘制描述或其属性。自拟迁移改用需要放大像素方块的游戏图和需要单独移座的座位图。 |
| 分别改变幅度精度和取样频率 | E009 · 2023 O/N 12 6(b)（3；9/7） | 可选择增加或降低采样分辨率解释。X06 · 2024 M/J 11 2(d)（3；3、5/4）改问门铃采样率，MS 看传输、存储及其因果关系。 |
| 位图游程与开销 | E010 · 2024 M/J 13 2(b)(ii)（2；3/4） | [像素 RLE](../web/course-v3/section-1/index.html#bitmap-rle)已示范，E010 标作 *Knowledge recall*。X07 · 2023 M/J 11 1(c)(ii)（3；3/3）才检验迁移，学生需自行举出 RLE 未缩小位图的例子。解释最多 2 分，图像例子另占 1 分。 |
| 视频会议中的压缩与选型 | X08 · 2025 M/J 11 2(b)(i–ii)（4+3；4–5/5） | 第一问连接视频数据量、可用带宽和参会者实际体验。第二问只写 lossy 得 0 分，三个得分点来自理由。保留分题评分上限。[公共题干](../web/course-v3/section-1/papers/x08-qp-1.png) · [两问评分方案](../web/course-v3/section-1/papers/x08-ms-1.png) |

讲评时先看当题的限制词。E005 要求进位过程和明确的溢出标记；X02 的两分要求用途和与之相符的理由；X07 只给解释最多两分。官方粗体里的 **max**、**1 mark** 用于分配分数。英文范答是教师示例，仍以该小题官方 MS 的接受条件为准。

## 题源核验

本地 36 份 Paper 1 QP/MS 和既有 E001–E010 的 25 张裁图已核验 SHA-256。X01–X08 共 22 张原卷与评分裁图，已对照题号、分页、分值及所需材料。字符题保留原表，门铃题保留公共题干与插图。X08 保留会议情境、两道完整小问和两行官方 MS，收在教师揭晓阶段的仅是 MS。

## 数制单元的题前教学依据

对照了旧章数制材料 (归档 `scripts/course-v3-section1-journey.mjs`)中地址缩写、按位权换算、逐位显示、符号位权和范围的例子。新版保留这些能力，把含零地址、两位计数器及四位加法做成投屏演示。学生在[含中间零的地址](../web/course-v3/section-1/index.html#hex-zero-check)、[新设备选型](../web/course-v3/section-1/index.html#device-choice-transfer)和[五位传感器](../web/course-v3/section-1/index.html#signed-range-transfer)处可以分别检验三个教学段的学习结果。

| 独立作答 | 遮住范答后，可用哪些已教知识 | 学生仍须做的判断 |
|---|---|---|
| BCD 记录的两种读法 | [二进制位权](../web/course-v3/section-1/index.html#binary-weights)可切换各位并读出加权和。[两台读数器](../web/course-v3/section-1/index.html#bcd-pairs)第 2–3 步把同一字节按两种规则读取，再逐个编码十进制数字。 | 用一条新记录独立算出两个不同结果并解释原因。 |
| X02 · BCD 应用与理由 | [计数器进位](../web/course-v3/section-1/index.html#bcd-counter)第 1–2 步显示 09 变 10 时两个解码器各自收到的输入。[BCD 应用](../web/course-v3/section-1/index.html#bcd-application)第 2 步把逐位编码的性质写成设备选型理由。 | 组织两分英文回答，属于已学应用的提取。 |
| 两台新设备的表示法 | [位权页](../web/course-v3/section-1/index.html#binary-weights)给出一个无符号字节的容量，可点亮八位核对上限。[BCD 编码](../web/course-v3/section-1/index.html#bcd-pairs)第 3 步演示每个数字占四位，[显示实验](../web/course-v3/section-1/index.html#bcd-counter-test)展示十位和个位分别接收一组编码。 | 根据存储上限和接口要求为两台设备分别选型，计算位数并给出实际输入。 |
| E002 · 模式数、反码、十六进制 | [位权页](../web/course-v3/section-1/index.html#binary-weights)回顾 n 位模式数。[反码](../web/course-v3/section-1/index.html#ones-complement)第 1–4 步从四位扩展到八位。[十六进制位权](../web/course-v3/section-1/index.html#hex-weights)第 1–3 步双向换算，再用中间零检查每个数字的位置。 | 在同一真题的三个小问中自行选择规则，写出要求的过程。 |
| E003 · 从补码读出负值 | [四位计数器回零](../web/course-v3/section-1/index.html#twos-wrap)第 3–4 步找出抵消 +3 的编码。[同一加法器](../web/course-v3/section-1/index.html#twos-same-adder)用 +5 验证。再从[取反加一](../web/course-v3/section-1/index.html#twos-build-rule)和[负位权](../web/course-v3/section-1/index.html#twos-weight)得到两种读法，负位权页第 3 步扩展到八位。 | 选一种方法，解释并完成原题给出的新字节转换。 |
| 五位传感器的表示范围 | [两种符号表示](../web/course-v3/section-1/index.html#signed-ranges)第 1–2 步用相同四位比较两个零和最小值，第 3 步提示怎样随位宽推导端点。 | 自行推出五位端点，选能容纳所需范围的表示，并用另一规则解释同一码。 |

## 其余单元的题前教学依据

审核时先遮住讲评，只沿主线读例子、做预测，再核对独立题需要学生自己决定什么。

| 题目或应用考法 | 题前可以从哪一步推出理由 | 留给学生的判断 |
|---|---|---|
| E001、X01 · 容量与前缀 | [比较下载量](../web/course-v3/section-1/index.html#compare-file-labels)先把两个 1500 换成字节，再反向把 KiB 换成 MiB。[最小位宽](../web/course-v3/section-1/index.html#minimum-width)另用 32 个标签和 0–32 的端点解释为什么会差一位。 | 在多个新数值中找最大容量，再分别处理二进制与十进制前缀。 |
| E004、减负修正量 | [借位](../web/course-v3/section-1/index.html#binary-borrow)逐列显示借位；[减去一个数](../web/course-v3/section-1/index.html#signed-operation)把减法变成加相反数。 | 真题自行编码两个十进制操作数并展示过程；温度题需另判断减去负修正量要加上什么。 |
| E005、X03 · 进位和溢出 | [三个读数相加](../web/course-v3/section-1/index.html#three-readings)逐列留下进位记录。[温度计](../web/course-v3/section-1/index.html#signed-limit)的两次运算都有进位，只有一次越过下界。 | 在八位新数据上给出进位、保留值和溢出标记；再解释错误发生的条件。 |
| E006、X04、字符选型 | [车载显示](../web/course-v3/section-1/index.html#characters-in-order)交换字符顺序再反向解码；[票价机](../web/course-v3/section-1/index.html#character-set-width)让同一字节在两个表中显示不同符号。[手册补表](../web/course-v3/section-1/index.html#character-code-conversions)示范同一字符的三种数值写法；[行李牌](../web/course-v3/section-1/index.html#character-field)实算字节。 | E006 组织四分回答，X04 处理未见字符。仪表要求同时匹配字符范围和字段容量，并提出能传完整标签的最小修改。 |
| E007、X05 · 图像与多帧容量 | [估算实际文件](../web/course-v3/section-1/index.html#bitmap-file-estimate)把像素和文件头分开；[一段录像](../web/course-v3/section-1/index.html#frames-on-a-strip)用秒数与帧率得到帧数，再从每帧字节数推出总量。 | 分别按题意给 MiB、十进制 GB。新视频给的是每像素位数，学生须决定何时除以八。 |
| E008、图像选型及参数变化 | [解码图标](../web/course-v3/section-1/index.html#unpack-an-icon)用同一码流改变图宽；[渐变色带](../web/course-v3/section-1/index.html#pixel-count-and-depth)和[细线扫描](../web/course-v3/section-1/index.html#capture-grid)分别改变位深与采样位置。[编辑徽章](../web/course-v3/section-1/index.html#edit-vector-object)只改圆心，[表面扫描](../web/course-v3/section-1/index.html#image-source-choice)要求保留逐点色差。 | 解释两种内部表示。另给同等位预算的扫描模式进行选型，还要判断哪些设计必须保留方形像素、哪些必须单独编辑对象。 |
| E009、X06 · 声音准确度与设备性能 | [量化实验](../web/course-v3/section-1/index.html#sample-level-accuracy)在同一时刻比较幅度误差；[野外记录器](../web/course-v3/section-1/index.html#field-recorder-budget)在采样率减半时推算每段字节、可存条数及能否在链路关闭前发完。 | E009 自选变化方向解释准确度。X06 改为采样率翻倍，并要求联系手机接收时间和门铃写满后覆写的后果。 |
| X08、船上录音 · 压缩选型 | [本地显示屏](../web/course-v3/section-1/index.html#local-display-link)比较足够与不足的链路；[渡轮公告](../web/course-v3/section-1/index.html#stream-on-a-budget)推算每秒短缺的位数及缓冲何时会耗尽；[缩略图](../web/course-v3/section-1/index.html#photo-preview)说明谁能容许丢失哪种细节。 | 真题第一次引入多人会议，需解释连续播放和低带宽参与者的需要，并给视频质量取舍的理由。船上录音另要求在 48 kB 窗口内为两位使用者选择版本。 |
| E010、X07 · RLE 的压缩条件 | [两种日志](../web/course-v3/section-1/index.html#run-cost-test)先解码，再在相同原始位数下算出 33 位和 11 位；[八个像素](../web/course-v3/section-1/index.html#bitmap-rle)按色分游程，编码后由 8 字节减至 6 字节。 | E010 提取刚学的像素游程规则；X07 自行构造一组相邻像素，解释怎样出现收益不足以抵消计数字段的情况。 |

另有几项在备课原卷中出现，未另设正式练习页。2023 M/J 11 Q1(b)(i)、2025 O/N 11 Q7(d)(ii) 的文件头与额外数据可由[文件头](../web/course-v3/section-1/index.html#bitmap-header)解释。2024 O/N 11 Q4(b)(ii) 的 MS 接受文本 RLE，要求将连续相同字符编码为该字符与次数，见[字符日志](../web/course-v3/section-1/index.html#run-length-code)。2025 O/N 12 Q6(a,b) 分别考[降采样](../web/course-v3/section-1/index.html#fewer-audio-samples)与按给定表复原词序；[文本字典](../web/course-v3/section-1/index.html#dictionary-message)可练习后一个动作。2024 M/J 12 Q2(d)(iii) 用[本地显示屏](../web/course-v3/section-1/index.html#local-display-link)准备专线容量和无须保存两个理由。

## 两个课堂实验

- [位图色深与图像分辨率](../web/course-v3/section-1/index.html#bitmap-lab)放在扫描模式选型题前。两侧显示同一幅叶片，左侧作参考，右侧按选定的像素网格和位深生成。在 96 × 64 像素下，从 4 位降到 1 位，可用颜色从 16 种降到 2 种，像素数据从 3,072 B 降到 768 B。保持 1 位，再改成 24 × 16，数据降到 48 B。学生可以分别指出哪一步合并了色阶、哪一步丢了叶脉细节。读数只计未压缩像素数据。
- [声音采样率与采样分辨率](../web/course-v3/section-1/index.html#sound-lab)放在声音准确度与门铃题前。学生用同一段两秒单声道钟声试听参考版和采样版，屏幕显示两版在同一时段的波形与采样点。固定 4 位，将 8 kHz 降至 4 kHz，采样数从 16,000 减到 8,000；再固定 4 kHz，将 4 位降至 2 位，幅度级数从 16 降到 4，数据从 4,000 B 降到 2,000 B。播放由使用者触发，可停止、复位，切页会停止播放。
- 比较 8 位与 16 位时，默认从 8,000 Hz、8 位开始。波形中圈出 41.5 ms 的采样点。该速率下，舍入前的归一化幅度约为 0.35694214，两档实际存为 0.35937500 和 0.35693359。对照面板用同一条 0–0.004 幅度刻度表示绝对误差，切换后可以看见误差条缩短。误差取自该采样率下的测量值与实际存储值。

## 正式课件验收

- 全章 110 页，含 18 组真题和 8 道独立自拟题。目录的 *Summaries only* 可直接进入 12 张答题总结及章末回顾。两个媒体实验分别在第 64、84 页。Chrome 用右方向键和主按钮分别从封面走到末页目录，覆盖 129 次页内推进。26 个作答页进入时保留题干、必要材料及分值，评分与英文范答由教师分两次揭示。
- 逐页检查了 1366×768、1280×720、1024×768 和 390×844 下的教学帧、题干、评分及范答，核查目录书签、返回试题后重新收起、原卷与评分裁图加载，并实际改变和复位位权、采样率及位深。
- 正式入口的导航、媒体实验、旧书签及题源均有回归测试。[整章翻页](../scripts/course-v3-section1-presentation.test.mjs)与[媒体实验](../scripts/active-section1-media.test.mjs)可在 `AS9618_PLAYWRIGHT_MODULE` 指向已有 Playwright 时用 `node --test scripts/course-v3-section1-presentation.test.mjs scripts/course-v3-section1-media.test.mjs` 运行。媒体实验检查实际像素、送入播放的采样数据、复位和离页停声。教室扬声器的听感和学生的纸笔作答留待试教。
