# 第四章真题核验与题前教学

本地 2023–2025 年 5/6 月和 10/11 月六个考季，逐卷筛查 AS 组件 11、12、13、21、22、23 的 36 对 QP/MS（72 份 PDF）。先检索题干、指令、寄存器和操作词，再读相关小问的完整题面、表格及对应 MS。Paper 2 中出现的 USB 场景不要求解释 CPU、执行汇编或操作设备位。独立题均来自 Paper 1。

保留旧六个检查点的 18 组选段、2 组 F-E 回顾及 1 组旧移位题，新加 11 组。上屏合计 **32 组、85 分**，来自 15 对不同试卷。41 张 QP 裁图和 32 张 MS 裁图随章离线提供。原图保留命令词、题设、选项、指令表、灰色评分分组；投屏用较短英文重排数据，英文范答为教师自写。点击题面或评分阶段对应的原图按钮可核对。[文件名、页码、裁切坐标、原卷和 PNG 的 SHA-256](../web/course-v3/section-4/papers/sources.json)

## 逐题核对

下表的页码使用 PDF 原卷印刷页。第一列打开独立作答页。末列的“题前”书签通往该组的答题总结。同卷多小问分开统计。

| 独立题 | 年·季/组件·小问 | QP / MS 页 | 命令词·分值 | 题前教学与当场要做的判断 |
|---|---|---|---|---|
| [E4P01](../web/course-v3/section-4/index.html#paper-e4p01) | 2023 ON/11 · 5(b) | 9 / 7 | Describe · 2 | [题前](../web/course-v3/section-4/index.html#architecture-summary)　在共享主存图上区分当前指令、数据与存放位置；IAS 保存正在使用的指令和数据、易失、读取快，任选二。 |
| [E029](../web/course-v3/section-4/index.html#paper-e029) | 2024 ON/12 · 3(a) | 4 / 4 | Complete / Describe · 4 | [题前](../web/course-v3/section-4/index.html#register-summary)　跟随取指、访存和下标读数；PC、MAR、MDR、IX 各准确描述其内容得 1 分。 |
| [E4C02](../web/course-v3/section-4/index.html#paper-e4c02) | 2023 ON/13 · 9(a)(ii) | 13 / 9 | Identify · 2 | [题前](../web/course-v3/section-4/index.html#register-summary)　从通用临时工作与固定职责比较，再比较可使用它们的指令；每种区别须同时涉及两类寄存器。 |
| [E4P02](../web/course-v3/section-4/index.html#paper-e4p02) | 2024 ON/11 · 8(a) | 14 / 9 | Describe · 2 | [题前](../web/course-v3/section-4/index.html#register-summary)　在比较后读零标志，再判断能否改取指顺序；SR 保存标志、运算置清、检查标志或改变指令顺序，最多 2 分。 |
| [E4P03](../web/course-v3/section-4/index.html#paper-e4p03) | 2023 MJ/12 · 5(a) | 10 / 7 | Identify · 2 | [题前](../web/course-v3/section-4/index.html#architecture-summary)　区分控制线上的信号与数据线上的字节；读、写、时序、中断等任选二。 |
| [E4P09](../web/course-v3/section-4/index.html#paper-e4p09) | 2025 MJ/13 · 2(a)(i) | 4 / 5 | Explain · 2 | [题前](../web/course-v3/section-4/index.html#architecture-summary)　指出时钟脉冲与 CU 发出的命令；结合处理器动作的同步及按节拍发送控制信号。原 MS 限每组最多 1 分。 |
| [E4C01](../web/course-v3/section-4/index.html#paper-e4c01) | 2025 MJ/12 · 1(a) | 2 / 4 | Complete · 3 | [题前](../web/course-v3/section-4/index.html#architecture-summary)　先区分地址/内容、控制/数据，现场从六句中挑错。每个号码与对应订正同时正确才得 1 分。 |
| [E4P11](../web/course-v3/section-4/index.html#paper-e4p11) | 2023 ON/12 · 8(c)(ii) | 13 / 10 | Describe · 3 | [题前](../web/course-v3/section-4/index.html#architecture-summary)　在打印机例中找到 RAM 源地址 40、数据 65 和缓冲中等候的字节；迁移到写光盘，地址总线、数据总线、缓冲的具体角色各 1 分。 |
| [E031](../web/course-v3/section-4/index.html#paper-e031) | 2025 ON/12 · 3(c) | 5 / 5 | Explain · 4 | [题前](../web/course-v3/section-4/index.html#performance-summary)　从时钟改变和缓存命中各推导一次等待；考题两机同为双核。时钟、缓存各最多 2 分，不可互补。 |
| [E4C03](../web/course-v3/section-4/index.html#paper-e4c03) | 2023 ON/11 · 5(c)(ii) | 10 / 8 | Explain · 5 | [题前](../web/course-v3/section-4/index.html#performance-summary)　改可并行部分并比较共享内存/核间开销；在两颗相同频率核心的题设下组织至多 5 点。 |
| [E4C04](../web/course-v3/section-4/index.html#paper-e4c04) | 2025 MJ/11 · 6(a)(iii) | 10、11 / 10 | Explain · 2 | [题前](../web/course-v3/section-4/index.html#performance-summary)　按同一工作量比较数据总线传输次数；另可由地址宽度推出可直接定址范围，最多 2 分。 |
| [E4C05](../web/course-v3/section-4/index.html#paper-e4c05) | 2024 ON/11 · 3(b)(ii) | 7 / 6 | Identify / Explain · 3 | [题前](../web/course-v3/section-4/index.html#ports-summary)　沿 USB 接入流程找到主机检测电压变化、设备标识、OS 选驱动。识别端口 1 分；解释另有 2 分。 |
| [E4C06](../web/course-v3/section-4/index.html#paper-e4c06) | 2025 MJ/13 · 2(c) | 4 / 5 | Explain · 2 | [题前](../web/course-v3/section-4/index.html#ports-summary)　结合接口实物和连接两端，说明同线复用影音、以数字流传送等，最多 2 分。 |
| [E030](../web/course-v3/section-4/index.html#paper-e030) | 2024 ON/12 · 3(b) | 5 / 4 | Explain · 4 | [题前](../web/course-v3/section-4/index.html#ports-summary)　在同维度对照表读出接口、信号、音频条件。独立从 2560 × 1600 与扬声器推出显示与声音后果，最多 4 分。 |
| [E032](../web/course-v3/section-4/index.html#paper-e032) | 2023 MJ/13 · 7(c) | 13 / 11 | Complete · 2 | [题前](../web/course-v3/section-4/index.html#fetch-summary)　沿线由 PC 到 MAR、RAM 到 MDR，分清单层和双层括号；两条描述各写一式。 |
| [E033](../web/course-v3/section-4/index.html#paper-e033) | 2025 ON/13 · 6(b) | 11 / 10 | Describe · 4 | [题前](../web/course-v3/section-4/index.html#fetch-summary)　从取指关键帧指出 MAR 内容与来源、MDR 内容与去处；每项 1 分。 |
| [E4P10](../web/course-v3/section-4/index.html#paper-e4p10) | 2025 MJ/13 · 2(a)(ii) | 4 / 5 | Write · 4 | [题前](../web/course-v3/section-4/index.html#fetch-summary)　从结构图和 RTN 混合练习中恢复顺序；首两条合为一个给分点，MDR、CIR 各一点，正确顺序一点。题干说 F-E，该题 MS 的四条均为取指阶段。 |
| [E4C07](../web/course-v3/section-4/index.html#paper-e4c07) | 2023 ON/13 · 9(c) | 14 / 10 | State · 1 | [题前](../web/course-v3/section-4/index.html#interrupt-summary)　区分设备请求与程序产生的事件；原 MS 接受除零、程序请求输入等任一例。 |
| [E4C08](../web/course-v3/section-4/index.html#paper-e4c08) | 2023 ON/13 · 9(d) | 15 / 10 | Write · 3 | [题前](../web/course-v3/section-4/index.html#interrupt-summary)　沿正执行指令、优先级检查、装入 ISR 入口和恢复路径定位三处空缺。2/4/6 空分别判分。 |
| [E034](../web/course-v3/section-4/index.html#paper-e034) | 2025 MJ/12 · 1(c) | 3 / 4 | Explain · 4 | [题前](../web/course-v3/section-4/index.html#interrupt-summary)　在指令边界检查、保存现场、服务及返回；MS 接受描述为当前 F-E 末或下一周期初，最多 4 分。 |
| [E035](../web/course-v3/section-4/index.html#paper-e035) | 2023 MJ/12 · 3(a) | 8 / 6 | Draw · 3 | [题前](../web/course-v3/section-4/index.html#two-pass-summary)　亲自建立符号表、在第二遍替换标号，随后判断各动作属于哪一遍。读源码必须连两遍，去空白和加标号两项合为 1 分；共 3 分。 |
| [E4P04](../web/course-v3/section-4/index.html#paper-e4p04) | 2025 ON/12 · 3(a)(i) | 3 / 5 | State · 1 | [题前](../web/course-v3/section-4/index.html#addressing-summary)　将操作数作为偏移，与题设基准相加得到读取数据的地址。原 MS 没有限定所有相对寻址都用 PC；数值应用另在自拟题检查。 |
| [E4D01](../web/course-v3/section-4/index.html#paper-e4d01) | 2025 ON/12 · 3(b) | 4 / 5 | Write · 3 | [题前](../web/course-v3/section-4/index.html#addressing-summary)　定址实验中分开读立即数、指针与 base+IX。新题独立给出三个 ACC 值，各 1 分。 |
| [E4P08](../web/course-v3/section-4/index.html#paper-e4p08) | 2023 ON/11 · 8(b)(i) | 13 / 10 | Give · 3 | [题前](../web/course-v3/section-4/index.html#instruction-groups-summary)　从已给的指令集合中挑选，必须附合适的操作数；数据移动、算术、条件三类各 1 分。 |
| [E036](../web/course-v3/section-4/index.html#paper-e036) | 2023 ON/12 · 9(b) | 14、15 / 11 | Trace · 4 | [题前](../web/course-v3/section-4/index.html#trace-summary)　先用新代码练字符输入、写回、更新 IX、跳转及输出。真题用新的数据和控制路线；16 行按四组灰区计分，输入字符“1”是 49。原题第 14 页有指令集，第 15 页有完整内存与空表。 |
| [E4D02](../web/course-v3/section-4/index.html#paper-e4d02) | 2024 ON/13 · 8(c) | 15 / 8 | Describe · 2 | [题前](../web/course-v3/section-4/index.html#shift-summary)　对同一负字节比较两种右移，分别说出移入位的来源，各 1 分。 |
| [E4D03](../web/course-v3/section-4/index.html#paper-e4d03) | 2025 ON/11 · 4(a) | 8 / 7 | Write · 1 | [题前](../web/course-v3/section-4/index.html#shift-summary)　从输出字节反推逻辑移位方向和位数，写带立即数的完整指令。 |
| [E4P05](../web/course-v3/section-4/index.html#paper-e4p05) | 2025 ON/13 · 2(c) | 3 / 5 | Show · 1 | [题前](../web/course-v3/section-4/index.html#shift-summary)　给一个新负数，连续三次复制符号位；最终八位全部正确得 1 分。 |
| [E037](../web/course-v3/section-4/index.html#paper-e037) | 2024 MJ/12 · 5(b) | 12 / 8 | Complete · 3 | [题前](../web/course-v3/section-4/index.html#mask-summary)　每次重装 ACC，再区分内存操作数、立即 denary 和 binary 掩码，三次结果各 1 分。 |
| [E038](../web/course-v3/section-4/index.html#paper-e038) | 2024 ON/12 · 8(b)(ii) | 14、15 / 9 | Explain / Write · 3 | [题前](../web/course-v3/section-4/index.html#mask-summary)　在其他位的掩码上练保留目标位并解释读数，再以位权推理奇偶。解释最多 2，正确的立即数 AND 另 1 分。 |
| [E4P06](../web/course-v3/section-4/index.html#paper-e4p06) | 2025 MJ/11 · 8(b)(i) | 16、17 / 12 | Write · 1 | [题前](../web/course-v3/section-4/index.html#mask-summary)　将指定位置 1，同时保留其他旧位。只需一条立即数 OR；不同初始字节都要成立。 |
| [E4P07](../web/course-v3/section-4/index.html#paper-e4p07) | 2025 MJ/13 · 5(b) | 13 / 9 | Write · 2 | [题前](../web/course-v3/section-4/index.html#mask-summary)　目标是最终仅最高位为 1。原 MS 两点分别为清除全部位、置最高位。与上一题比较哪几个旧位必须保留。 |

## 六个考季的交叉核查

| 考季 | 11 | 12 | 13 |
|---|---|---|---|
| 2023 MJ | 右逻辑移位、键盘触发中断 | 两遍汇编、寻址、移位、控制信号、升级和连接器 | CU 与时钟配合、写 RTN |
| 2023 ON | IAS、核数与性能、指令类别、寻址及位运算 | 光盘写入涉及总线和缓冲、字符输入的索引循环 | 部件、寄存器类别、取指表及中断排序 |
| 2024 MJ | 查看内存后执行 load、位操作 | 三种 load 的结果及三次独立位运算 | 对照指令和内存图计算 ACC 与掩码 |
| 2024 ON | 核数、USB 自动连接、SR 标志 | 寄存器用途、显示器接口的理由、汇编和奇偶掩码 | 寻址、寄存器清零、逻辑与算术右移 |
| 2025 MJ | 比较系统规格、追踪、置位保留其余位 | 改错、取指寄存器、中断、跟踪和位指令 | CU/clock、RTN、HDMI、程序追踪、仅保留一位为 1 |
| 2025 ON | 从输入输出写 shift 指令、操作数、ACC/CIR、多核局限 | 相对寻址、指针与索引读数、时钟与缓存 | 负数算术移位、混合 ACC 运算、F-E 中 MAR 和 MDR |

**直接证据边界。** 同一份真题不能替代所有考纲动作。例如 E035 评匹配装配阶段；当地三年卷未找到要求考生把一份新程序逐遍生成完整符号表与机器字的题，用两遍汇编的教师自拟题补查。E4P04 直接评相对寻址的定义，带基准值的实际定址另用新地址检查。逻辑和算术移位有原题；在上述范围内未找到单独要求执行循环移位，或把设备状态测试、分支、保留其他位和写回串成同一道操作题。教学后分别用不同字节、泵控制器的自拟题检验。多核题直接支持可分工/共享资源的判断，CPU/GPU 并行适用条件另以给定工作量检验。

**旧章补充依据。** 2022 年 ON/11 Q5(a) 支持“指令和数据共享主存”的英文要点；2022 年 MJ/11 Q6(a)(ii) 用于中断检测的周期边界。它们是往年教学依据，未计入本地三年题量。2025 年 MJ/12 Q1(c) 的本地原卷也明确接受周期开始或结束的表述。[2022 ON/11 MS 第 6 页](https://pastpapers.papacambridge.com/directories/CAIE/CAIE-pastpapers/upload/9618_w22_ms_11.pdf#page=6) · [2022 MJ/11 MS 第 8 页](https://www.cambridgeinternational.org/Images/673620-june-2022-mark-scheme-paper-11.pdf#page=8)
