# Section 4 · Processor Fundamentals 正式课件

## 2026-12-15 考纲及真题复核

核对[9618 2027–2029 V3 第 19–22 页](https://www.cambridgeinternational.org/Images/721397-2027-2029-syllabus.pdf#page=19)两栏、指令表及脚注，与本地 V2 逐页分词后文本一致。逐份查阅本地 2023–2025 年 M/J、O/N 的 11、12、13 卷，共 18 套 QP 和对应 MS。括号内按题页/评分页及分值记录。教师第 21–27 课保留原有独立检查。

**补充核对（不计入 36 套统计）**　[9618/11 O/N 2021 Q4(d) 题卷与评分标准](https://ciebuddy.com/mark-schemes/9618/w21-11)。[S4.09 的汇编语言与机器码](../web/course-v3/section-4/index.html#assembly-machine)可和第 5 章翻译程序连讲。让学生分别说出汇编器的输入和输出，再用一条指令区分人读的助记符与处理器执行的编码。该题四个空还考查编译与解释。

| 题源 | 题前教学与小结 | 换情境核验 |
|---|---|---|
| 2023 O/N 11 Q5(a–b)（9/7，4+2 分），考纲第 19、21–22 页 | [寄存器分类](../web/course-v3/section-4/index.html#register-roles)与 `#register-summary` 明确 4.1 把 ACC 列为专用寄存器，4.2、4.3 例机可用的唯一通用寄存器是 ACC。真实处理器可有多个通用寄存器。`#architecture-summary` 补 IAS 的快速存取和易失性。 | 原题已给 MDR、IX、ACC，另举 PC 和 CIR 并分别说明用途。执行 LDD 5 时保留当前指令的是 CIR。 |
| 2023 O/N 11 Q5(c)(ii)（10/8，5 分），2025 O/N 11 Q6(b)（11/10，2 分），2023 M/J 12 Q5(b)（10/7，4 分） | [处理器性能](../web/course-v3/section-4/index.html#performance-summary)比较通信、共享内存等待、串行任务闲置与散热。增加 RAM 能减少与磁盘之间的数据调入调出，增大缓存能减少对 RAM 的访问。 | 两任务都等对方先产出结果时发生死锁，提高时钟频率也无法解除。 |
| 2023 M/J 12 Q5(c)(i–ii)（11/7，各 1 分），2024 O/N 11 Q3(b)(ii)（7/6，3 分） | [USB 接入](../web/course-v3/section-4/index.html#usb-connection)从串行传输到电压变化、设备 ID 和驱动。区分 USB 2.0 半双工与 [SuperSpeed 收发通路](https://www.usb.org/sites/default/files/USB%20Type-C%20Spec%20R2.0%20-%20August%202019.pdf#page=138)。 | 从插头外形能判断能否插入，不能仅据外形推出速率。显示器接口题也接受 [DisplayPort](https://www.displayport.org/faq/)，需两端兼容。 |
| 2024 O/N 12 Q3(b)（5/4，4 分），2025 M/J 13 Q2(c)（4/5，2 分） | `#hdmi-connection`、[接口小结](../web/course-v3/section-4/index.html#ports-summary)对照 HDMI 一线数字音视频与 VGA 模拟视频。传统 HDMI 可用 [TMDS](https://www.hdmi.org/spec/hdmi2) 传输未压缩视频，高带宽可支持更多图像数据。 | 播放器与电视共用接口只有 HDMI、VGA，要以一根线同时传影片画面和声音，选 HDMI。 |
| 2025 M/J 12 Q1(b–c)（3/4，2+4 分），2023 M/J 11 Q6（13/9，5 分） | [中断优先级](../web/course-v3/section-4/index.html#interrupt-priority)和 `#interrupt-summary` 补 interrupt register 的挂起标志、指令边界检查与清除已处理请求。 | 同时有磁盘与报警请求时先服务符合条件的高优先级项，保留未处理请求。 |
| 2023 M/J 12 Q3(a–b)（8/6，各 3 分），2025 M/J 12 Q7(a)(ii)（14–15/12，1 分） | `#assembly-labels`、`#two-pass-summary`、`#data-instructions` 说明绝对地址、符号地址及两遍处理。`#arithmetic-io-instructions` 和 `#bit-operands` 区分 #、B、& 与无前缀地址。 | [追踪小结](../web/course-v3/section-4/index.html#trace-summary)中，地址 20 的值是 3。换成 LDM #20 后 ACC 为 20，每次比较失败，JPN 无限循环。 |
| 2024 O/N 13 Q8(c)（15/8，2 分），2024 O/N 12 Q8(b)(ii)（15/9，3 分），2024 O/N 13 Q7(b)（14/7，3 分），2025 M/J 13 Q5(b)（13/9，2 分），2025 M/J 11 Q8(b)(i)（17/12，1 分） | `#shift-summary` 明示 LSR #n 与 LSL #n 的丢弃端和补零端。[掩码小结](../web/course-v3/section-4/index.html#mask-summary)区分 AND #1 后 CMP #1 判奇、OR #1 置位保留其余位、AND #0 后 CMP #0 检查清空。 | 仅保留位 6 为 1，先 AND #0，再 OR #64。若要求保留其他位，只执行 OR #64。 |

## 既有课堂材料与逐题记录

2026 年 12 月 14 日审核通过。[打开正式课件](../web/course-v3/section-4/index.html) · [逐题核验表](section-4-source-review.md) · [原卷、页码、裁切坐标和哈希](../web/course-v3/section-4/papers/sources.json)

7 个教学单元，109 页。目录中的 **Summaries only** 可单看 13 页英文答题总结。32 组真题共 85 分，另有 10 道教师自拟纸笔题。打开问题时先独立作答，**Reveal marking points** 显示评分条件，**Show sample answer** 再显示教师自写的英文答案。原卷及对应官方评分图可分别放大。把整个 `section-4` 文件夹复制到另一处，用 Chrome 打开 `index.html` 即可离线使用。

## 建议先试的演示

先打开第 22 页[标量和向量加法](../web/course-v3/section-4/index.html#processor-type)。两行从同一批数开始，每推进一次，各执行一条尚需执行的加法指令。看右列的 **Adds**，下方 **Step** 还包含起始画面。这里没有假设两种指令的耗时相同。

| 已推进次数 | Scalar | Vector | 累计加法指令数（标量 / 向量） |
|---|---|---|---|
| 0 | 10 20 30 40 | 10 20 30 40 | 0 / 0 |
| 1 | 15 20 30 40 | 15 25 35 45 | 1 / 1 |
| 2 | 15 25 30 40 | 15 25 35 45 | 2 / 1 |
| 3 | 15 25 35 40 | 15 25 35 45 | 3 / 1 |
| 4 | 15 25 35 45 | 15 25 35 45 | 4 / 1 |

| 入口 | 在图上暂停、预测、复算 |
|---|---|
| [外设传输](../web/course-v3/section-4/index.html#peripheral-transfer) | 先指出 RAM 地址 40 和打印机接口地址 80。在第 4 步与第 7 步对照地址、读写信号和数据方向。两次传送的字节都是 65，什么时候才出现在打印机缓冲区？ |
| [同一主存](../web/course-v3/section-4/index.html#stored-program) → [取指](../web/course-v3/section-4/index.html#fetch-cycle) → [执行](../web/course-v3/section-4/index.html#execute-cycle) | 并排看 ADD 与 SUB，ACC 从 18 得到 42 或 −6。取指页选地址 1，PC 增至 2，MAR 仍是 1。执行页默认第 21 步 MDR 已为 42，地址 6 仍是 0，第 22 步才写入 42。 |
| [数据总线](../web/course-v3/section-4/index.html#bus-width) → [地址总线](../web/course-v3/section-4/index.html#address-bus-width) → [时钟](../web/course-v3/section-4/index.html#clock-speed) | 第四次传送后，32 位总线已传 128 位，64 位总线传完 256 位。第八次两路都完成。8 条和 9 条地址线最多能选 256 和 512 个位置。时钟每次走一个周期，六个周期分别用 6 ns 和 3 ns。 |
| [两个核](../web/course-v3/section-4/index.html#processor-cores) → [缓存](../web/course-v3/section-4/index.html#cache-memory) | 单核需 100 个时间单位。两核处理独立页需 20 + 40 + 4 = 64，页间有依赖则需 100。缓存输入 A、A、B、A，第三次请求后两路都访问主存两次，最后一槽累计三次、两槽两次。换 A、B、C、D，两路都读四次。 |
| [中断现场](../web/course-v3/section-4/index.html#interrupt-context) | 磁盘在 ADD 期间请求服务，先预测在哪一帧可接受。区分 CPU 当前值和栈中保存值。进入例程时 PC 为 200，处理期间 ACC 可变为 0；恢复 PC = 2、ACC = 42 后再把 42 写入主存。 |
| [两遍汇编](../web/course-v3/section-4/index.html#two-pass-assembler) → [原有例图](../web/course-v3/section-4/index.html#assembler-worked-figure) | 第一遍圈出 FIRST 第一次被引用、第一次被定义的位置。原点改为 10，FIRST 的地址为 14，内容仍为 18。第二遍核对首字 `00000001 00001110`，分别说明操作码和操作数。 |
| [间接比较与跳转](../web/course-v3/section-4/index.html#indirect-compare) → [索引装载与比较](../web/course-v3/section-4/index.html#indexed-register-flow) | CMI 第一次读 340 得地址 341，第二次读 341 得 65，随后才比较。按键 A 与 B 两路执行 JPN 后，下一地址分别是 183、186。索引装载第 7 步，沿连线读出 ALU 计算 4 + 2，MAR 得 6。第 8 步 MDR 收到 42，第 9 步 ACC 才得到 42，第 15 步比较后 Z 变为 1。 |
| [索引搜索](../web/course-v3/section-4/index.html#indexed-search) → [汇编跟踪真题](../web/course-v3/section-4/index.html#paper-e036) | 输入 K 时，先在 70 读到 73，再由 IX = 1 选中 71、读到 75，输出 K。改为 I，首次比较即匹配。真题改用另一段含字符输入、读写和跳转的程序，学生自己决定何时重复某一行。 |
| [算术移位](../web/course-v3/section-4/index.html#arithmetic-shifts) → [六种移位同屏](../web/course-v3/section-4/index.html#shift-comparison) | 对 10010111 算术右移两次，−105 → −53 → −27。再看对照页的 10010110，逻辑与循环右移第一次都得 01001011，第二次分别得 00100101 和 10100101。 |
| [灯的接口](../web/course-v3/section-4/index.html#device-lights) → [带盖加热器](../web/course-v3/section-4/index.html#interlock) | 灯页选 Toggle twice。第一次 XOR 后 ACC 为 00000011，端口仍为 00000001，桌灯仍灭。执行 STO 时沿第 1 位的线看桌灯亮起，第二次写回后熄灭。加热器的开盖读数 00011001 经测试、重读、清位、写回成为 00010001。合盖一路先结束，00001001 保留。 |

## 考纲两栏和题前教学

已对照本地 2027–2029 version 2 印刷页 19–22。第 19 页给出架构中 ACC 的指定用途，第 21–22 页的例机将 ACC 作为唯一可用的通用工作寄存器。课件在这两个语境分别说明。两遍汇编的二进制操作码和字段宽度属于页面给定的教学机器。相对寻址按题设给定的参考地址和有符号位移计算。[Cambridge 官方考纲](https://www.cambridgeinternational.org/Images/721397-2027-2029-syllabus.pdf#page=19)

| 考纲要求 | 学生在题前做什么 | 答题总结与独立检查 |
|---|---|---|
| 4.1 Von Neumann、存储程序 | 在[同一主存](../web/course-v3/section-4/index.html#stored-program)找指令和数据，比较只差一条指令的两次运行，对照[原始 ENIAC](../web/course-v3/section-4/index.html#eniac)的开关和接线。 | [架构总结](../web/course-v3/section-4/index.html#architecture-summary)；[计分器](../web/course-v3/section-4/index.html#lab-scores)。 |
| 通用／专用寄存器；PC、MDR、MAR、ACC、IX、CIR、SR | 从[地址、字、结果](../web/course-v3/section-4/index.html#address-and-contents)到[IX 和状态标志](../web/course-v3/section-4/index.html#index-status)，沿一次传送判读每个寄存器的内容。 | [寄存器用途答法](../web/course-v3/section-4/index.html#register-summary)；[四寄存器](../web/course-v3/section-4/index.html#paper-e029)、[状态寄存器](../web/course-v3/section-4/index.html#paper-e4p02)。 |
| ALU、CU、clock、IAS；地址、数据、控制总线 | [辨认四部件](../web/course-v3/section-4/index.html#cpu-components)，在[读／写事务](../web/course-v3/section-4/index.html#system-buses)指出源、方向与数值；在[外设传输](../web/course-v3/section-4/index.html#peripheral-transfer)找出暂存位置。 | [架构答题](../web/course-v3/section-4/index.html#architecture-summary)；[更正三项陈述](../web/course-v3/section-4/index.html#paper-e4c01)、[光盘综合题](../web/course-v3/section-4/index.html#paper-e4p11)。 |
| 处理器类型、核数、位宽、时钟、缓存对性能的影响 | [处理器类型](../web/course-v3/section-4/index.html#processor-type)比较同一批数的操作，沿公共时间轴看两核有无依赖。分别对照[数据线](../web/course-v3/section-4/index.html#bus-width)、[地址线](../web/course-v3/section-4/index.html#address-bus-width)、[时钟](../web/course-v3/section-4/index.html#clock-speed)、[缓存槽数](../web/course-v3/section-4/index.html#cache-memory)，说出各自改变的量。 | [带条件解释性能](../web/course-v3/section-4/index.html#performance-summary)；[同频双核](../web/course-v3/section-4/index.html#paper-e4c03)、[升级选择](../web/course-v3/section-4/index.html#lab-perf)。 |
| USB、HDMI、VGA 连接外设 | 在[USB](../web/course-v3/section-4/index.html#usb-connection)、[HDMI](../web/course-v3/section-4/index.html#hdmi-connection)、[VGA](../web/course-v3/section-4/index.html#vga-connection)实拍图辨认接口，追踪热插入识别、视频与声音各自的去向。 | [按设备需要选择接口](../web/course-v3/section-4/index.html#ports-summary)；[带扬声器的显示器](../web/course-v3/section-4/index.html#paper-e030)、[档案放映](../web/course-v3/section-4/index.html#lab-ports)。 |
| Fetch–execute 和寄存器传送记法 | [读单双层方括号](../web/course-v3/section-4/index.html#rtn-notation)；逐帧取指、译码，再在[执行页](../web/course-v3/section-4/index.html#execute-cycle)预测操作数读取、ALU 结果和写回地址。 | [按顺序写 RTN](../web/course-v3/section-4/index.html#fetch-summary)；[写四次传送](../web/course-v3/section-4/index.html#paper-e4p10)、[更换程序地址](../web/course-v3/section-4/index.html#lab-cycle)。 |
| 中断目的、来源、应用、检测时点、ISR 和恢复 | 在[磁盘、计时器、设备接入](../web/course-v3/section-4/index.html#interrupt-events)中区分事件和所需服务；用[优先级与屏蔽](../web/course-v3/section-4/index.html#interrupt-priority)决定谁可获准，追踪现场保存、恢复。 | [请求到恢复](../web/course-v3/section-4/index.html#interrupt-summary)；[设备请求](../web/course-v3/section-4/index.html#paper-e034)、[温度记录器](../web/course-v3/section-4/index.html#lab-interrupt)。 |
| 4.2 汇编与机器码；解释并应用两遍汇编 | [区分指令字段与标签](../web/course-v3/section-4/index.html#assembly-machine)，在[两遍汇编](../web/course-v3/section-4/index.html#two-pass-assembler)逐行建符号表，重定位后发出对象码。 | [两遍答法](../web/course-v3/section-4/index.html#two-pass-summary)；[按遍分类](../web/course-v3/section-4/index.html#paper-e035)、[从地址 30 开始的记录器](../web/course-v3/section-4/index.html#assembly-relocate-task)。 |
| 跟踪简单程序；数据移动、I/O、算术、比较、条件与无条件转移 | [改变比较结果](../web/course-v3/section-4/index.html#compare-branch)，跟踪[倒计时回路](../web/course-v3/section-4/index.html#assembly-loop)、[字符 I/O](../web/course-v3/section-4/index.html#character-io)、[间接比较](../web/course-v3/section-4/index.html#indirect-compare)。[数据移动](../web/course-v3/section-4/index.html#data-instructions)、[算术及 I/O](../web/course-v3/section-4/index.html#arithmetic-io-instructions)、[比较与跳转](../web/course-v3/section-4/index.html#branch-instructions)覆盖示例指令集及操作数。 | [按组给有效指令](../web/course-v3/section-4/index.html#instruction-groups-summary)、[填写跟踪表](../web/course-v3/section-4/index.html#trace-summary)；[按给定子集举例](../web/course-v3/section-4/index.html#paper-e4p08)、[包裹标签](../web/course-v3/section-4/index.html#parcel-trace)。 |
| 立即、直接、间接、索引、相对寻址 | 从[立即与直接](../web/course-v3/section-4/index.html#immediate-direct)分开数值与位置；对[指针](../web/course-v3/section-4/index.html#indirect-address)两次读取，对[连续分数](../web/course-v3/section-4/index.html#score-index)改变 IX，对[相对位移](../web/course-v3/section-4/index.html#relative-address)先定参考地址，再决定读数或跳转。 | [五种寻址对照](../web/course-v3/section-4/index.html#addressing-summary)；[三种装载](../web/course-v3/section-4/index.html#paper-e4d01)、[档案位置](../web/course-v3/section-4/index.html#archive-records)。 |
| 4.3 逻辑、算术、循环的左移与右移 | [逻辑](../web/course-v3/section-4/index.html#logical-shifts)、[算术](../web/course-v3/section-4/index.html#arithmetic-shifts)、[循环](../web/course-v3/section-4/index.html#cyclic-shifts)使用等宽位格和真实连线；追出界位、填入位和符号位，分两步处理移动两位。 | [边界规则与写法](../web/course-v3/section-4/index.html#shift-summary)；[从结果反推移位](../web/course-v3/section-4/index.html#paper-e4d03)、[同一字节三种结果](../web/course-v3/section-4/index.html#radio-byte)。 |
| 用位掩码测试、设置；AND、OR、XOR 的立即与地址形式；LSL、LSR；监测和控制设备 | [按目标构造掩码](../web/course-v3/section-4/index.html#build-mask)，在[操作数页](../web/course-v3/section-4/index.html#bit-operands)对比 15 和 #15；在设备模型分开测试、改 ACC、写回。 | [掩码答法](../web/course-v3/section-4/index.html#mask-summary)、[设备读写答法](../web/course-v3/section-4/index.html#device-mask-summary)；[设置一位](../web/course-v3/section-4/index.html#paper-e4p06)、[指定最终字节](../web/course-v3/section-4/index.html#paper-e4p07)、[水泵控制](../web/course-v3/section-4/index.html#pump-status)。 |

## 题源与图材

本地核查 2023–2025 年 5/6 月、10/11 月六个考季的 36 对 AS QP/MS。选用的 32 组题来自 15 对不同原卷，随预览附 41 张 QP 和 32 张 MS 裁图。逐题所需的题前步骤、卷号、小问、分值、页码和评分限制见[核验表](section-4-source-review.md)。完整符号表与迁移后对象码、成对的设备测试及写回等操作，另用自拟题检验。

ENIAC 照片来自美国国家档案馆；USB 照片由 Wikideas1 发布为 CC0。HDMI 插座和插头两张照片均署名 D-Kuru/Wikimedia Commons，沿用仓库缩放版和 CC BY-SA 3.0 AT 许可；VGA 照片由 Duncan Lithgow 发布为公有领域。两遍汇编旧图完整随包，手机可打开原图放大。[ENIAC](https://docsteach.org/document/eniac-women-programmers/) · [USB](https://commons.wikimedia.org/wiki/File:USB-A_receptacle.webp) · [HDMI 插座](https://commons.wikimedia.org/wiki/File:HDMI_connector-female_PNr%C2%B00057.jpg) · [HDMI 插头](https://commons.wikimedia.org/wiki/File:HDMI_connector-male-ar_16to9-fs_PNr%C2%B00271.jpg) · [HDMI 许可](https://creativecommons.org/licenses/by-sa/3.0/at/) · [VGA](https://commons.wikimedia.org/wiki/File:SVGA_port.jpg)

## 实测记录

2026 年 12 月 14 日将运行文件复制到仓库外，在断网 Google Chrome 以 `file://` 打开。1280×720 分别用主屏按钮和方向键走完 109 页、默认设置下的 338 个主屏位置。390×844 也用按钮走完整章。两种尺寸均检查 42 道题初次隐藏答案、教师两次揭晓、全部 QP/MS 原图打开。投屏正文和讲评按钮均在底栏上方，手机长页可纵向滚动。未出现页面横向溢出、外部请求、资源加载或脚本错误。

逐页检查 43 个分步演示。每种尺寸遍历 142 组设置、723 个画面状态，核对逐步前进、后退、复位和主要对照区域可见性。另按预期数值核对标量与向量、总线、时钟、缓存、寄存器、中断、寻址、移位和设备写回。下拉框保留给实验输入和单次跟踪条件，例如起始地址、键盘输入和移位位数。跨页回退保留实验状态，回到题目后重新收起答案。

## 正式入口与维护

[课时 021](../web/course-v3/lesson-021/index.html) 至 [027](../web/course-v3/lesson-027/index.html) 和旧版 019–025 均保留为兼容入口。原课的 275 个书签已分别在两套路径核验，旧目录链接仍打开目录。旧卡片按概念定位到新课件，原题书签直接打开对应题面。七个单元覆盖 61 项独立学习目标。总线读写在 021 先讲，022 再计算传送次数。027 的数据标签目标可回看 025 的[标签页](../web/course-v3/section-4/index.html#assembly-labels)。

直接维护 `web/course-v3/section-4/`。执行 `node scripts/render-course-v3.mjs --section4` 刷新旧课时入口和课程清单，保留正式课件。执行 `node --test scripts/course-v3-section4-*.test.*` 复查映射、模型与课堂操作。设置 `AS9618_PLAYWRIGHT_MODULE` 指向本机 Playwright 后可运行[离线 Chrome 测试](../scripts/course-v3-section4-presentation.test.mjs)。
