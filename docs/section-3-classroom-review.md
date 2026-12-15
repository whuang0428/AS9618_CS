# Section 3 · Hardware 正式课件

## 按评分动作补查

复核 86 个以第 3 章为首标签的小题，包含电路图、分组给分的真值表和同题可接受的不同论证。

- 2023 M/J 11 Q4(a)(i) 接受启动固件、设备固件和适用系统的部分操作系统代码。`#startup-instructions` 给出区分。2023 O/N 13 Q7(a) 印刷 MS 第 7 页最后一条只写到 “Static RAM has lower”，没有比较对象。仅据完整判据讲授 SRAM 的快速访问、无需定期刷新、适合作缓存，不补写残缺评分句。
- 2023 O/N 11 Q7(a–b) 与 2025 O/N 11 Q10(a) 对照 `#3d-printer` 和 `#printers-summary`。沿 x、y 逐层成形，按 z 轴升高，温度传感器检查材料是否过热或温度不足。DLP 按较新 MS 讲投影光选择性固化液态树脂。工艺差异不替代数字建模和逐层制造的通用步骤。
- 2024 M/J 11 Q2(b) 的 MS 接受两种有依据的判断。`#control-summary` 换成野生动物摄像机。若分析动物移动，录像没有改变动物移动这一输入，属于监测。若分析录制开关，感测结果可以直接启动录制，这一动作是自动控制。给出实际因果关系后，再判断是否有反馈闭环。
- 2024 M/J 13 Q7(a) 与 2025 M/J 11 Q4(b) 涉及压力、近距红外及声音。`#sensors` 和 `#actuators` 逐项区分按压、遮光、反射、声音输入、程序判断与机械动作。2024 M/J 12 Q2(b–c) 补查 `#buffer-summary` 的满与空通知、`#rom-updates-summary` 的用户更新及生产环节成本条件。
- 2023 M/J 13 Q1(a) 的输出恰为一个输入的反相。`#table-expression` 先逐行寻找该关系，再对一般情形构造输出为 1 的各项。2024 M/J 13 Q6 的三个图形连线分别给分，`#check-table` 演示用首个不符行排除选项，再核对保留选项的所有行。

## 2026-12-15 考纲及真题复核

按 9618 2027–2029 V3 第 17–18 页 3.1、3.2 两栏逐项核对。与本地 V2 逐页分词后文本一致。审读本地 2023–2025 年 M/J、O/N 的 11、12、13 卷，共 18 套 QP 和对应 MS。括号内为题页/评分页及分值。下表区分考纲举例和真题中可用的其他方法。教师第 15–20 课保留原有独立检查。

| 题源 | 题前教学与小结 | 换情境核验 |
|---|---|---|
| 2024 O/N 11 Q5(a)（11/8，三项全对共 1 分） | [传感器](../web/course-v3/section-3/index.html#sensors)第 1 步保留考纲列举的温度、压力、红外、声音四个实景。第 2 步补 **light sensor** 及可见光强度与阈值的关系。原题测外界日光，红外对射属于另一个任务。 | 画廊测日光用光传感器，访客遮断红外线时计数一次。持续遮挡不能按每次采样累加。 |
| 2024 O/N 12 Q2(a)（3/3，3 分），2025 O/N 12 Q8(b)(i)（13/10，4 分） | `#embedded-choices`、`#embedded-summary` 补密封设备的固件更新、维修与电子废物。触屏题定位和菜单选择各最多 2 分。[触屏小结](../web/course-v3/section-3/index.html#touch-summary)第 2 步补红外断束、光学成像、声波吸收。 | 售票机坐标 (5,2) 落在列 4–6、行 1–3。要说明应用程序如何把坐标配到按钮。 |
| 2025 O/N 11 Q10(a)（15/15，3 分），2023 O/N 11 Q7(a)（12/9，3 分） | [打印机小结](../web/course-v3/section-3/index.html#printers-summary)先讲数字模型及逐层成形，再比较 FDM 挤丝、SLA 激光固化树脂、DLP 投影固化、SLS 烧结粉末。2025 题工艺特有细节最多 1 分。 | 在粉床上烧结轮子，按切片选择需粘结的区域。轮心处不烧结，最终清除余粉。 |
| 2024 M/J 11 Q2(c)(ii–iii)（4/4，4+2 分） | [存储机制](../web/course-v3/section-3/index.html#storage-mechanisms-summary)第 2 步区分 NAND/NOR 组织、浮栅留电荷与控制栅试读。该题接受每单元两个晶体管，对应[存储与选择分开的设计](https://patents.google.com/patent/US6177703B1/en)，其他设计可共享选择电路。 | 相机卡拔出后由浮栅保存电荷。相机缓冲最近几帧支持短时回放，容量满时覆盖最旧帧。 |
| 2024 M/J 12 Q2(a–b)（3/4，4+3 分），2023 O/N 13 Q7(c)（10/7，4 分） | `#vr-summary` 补扬声器与头部朝向。[缓冲区小结](../web/course-v3/section-3/index.html#buffer-summary)用打印机缓冲耗尽引出请求下一批数据的中断。 | 头显在缓冲将空时请求补帧。若平均到达率持续低于播放率，增加缓冲仍会耗尽。 |
| 2023 M/J 11 Q4(a)(i)（10/7，2 分），2025 M/J 11 Q6(a)(ii)（10/10，3 分） | `#startup-instructions` 区分主机 BIOS 启动与独立外设固件。`#sram-dram-summary` 说明主存不足时调入调出数据的代价。 | 图片编辑器使用更多 RAM 能让更多当前图片驻留主存，减少对慢速辅存的访问。 |
| 2025 O/N 11 Q3(b)（7/7，2 分） | 3.2 原有 [由表写式](../web/course-v3/section-3/index.html#table-expression)、`#table-circuit` 与 `#table-design-summary` 已覆盖取输出为 1 的各行、逐项取反、连接并验算。 | 沿用 `#pattern-reader` 的新表，逐行验证并用二输入门连线。 |

三张小结各增加第 2 步，保持原有 101 页和真题分值。投影及手机浏览器检查见 `scripts/active-section3.test.mjs`。

## 既有课堂材料与逐题记录

2026 年 12 月 11 日审核通过。[打开正式英文课件](../web/course-v3/section-3/index.html) · 6 个教学单元，101 页，17 页答题总结，21 组真题（72 分），15 道教师自拟纸笔题。整个 `section-3` 文件夹可复制离线使用。**Contents → Summaries only** 可单看答题页。先让学生在纸上作答，再点 **Reveal marking points**、**Show sample answer**。原题和官方 MS 各自可放大。

## 重点演示直达

|打开演示|暂停后让学生指图回答|
|---|---|
|[SRAM 怎样记住一位](../web/course-v3/section-3/index.html#sram-dram-cells) → [与 DRAM 刷新对照](../web/course-v3/section-3/index.html#sram-dram-refresh)|写入 1 再松手，两开关均为 0。沿反馈线从灯的输出 Q=1 出发，读出左门 X=0、右门 Q=1。写入 0 再松手，输入完全相同，为什么灯会保持熄灭？下一页等到 DRAM 电荷降至 61%，再推进一帧。开启刷新时，电荷恢复到 100%；若从一开始禁用刷新，同一时刻是 33%，已低于示例阈值 50%。两次 SRAM 都保持 1。|
|[SSD 闪存编程、断电、读取与擦除](../web/course-v3/section-3/index.html#flash-operation)|默认向 B0/P0 写 `01`。先指出应俘获电荷的单元。断电后找出仍有电荷的浮栅；再上电，用相同测试电压比较 A、B，核对读回值。擦除 B0 前点选预测受影响的页：B0/P0、B0/P1 应变为 `11`，B1/P1 仍为 `10`。点 **Reset**，改写 `10` 再试。|
|[为什么需要缓冲区](../web/course-v3/section-3/index.html#buffer) → [大小缓冲区同屏](../web/course-v3/section-3/index.html#buffer-capacity)|第一屏固定每秒 1 块，问哪个发送端先腾出手：直接交付要等到第 5 秒，经过 4 槽缓冲区只需等到第 1 秒。第二屏固定每秒 1 块，在第 1 秒暂停：两路均写完 A、正在写 B。2 槽排 C、D，E、F 还在发送端；4 槽排 C–F，发送端已交完。2 槽发送端在第 3 秒交完；第 6 秒两路均写完。|
|[相机中的 RAM、ROM 和存储卡](../web/course-v3/section-3/index.html#ram-rom)|卡上已有山景 A。拍船只 B 后指出缩略图在哪个部件。分别走「先保存再断电」和「直接断电」，在重启前预测图库。沿 ROM 到处理器的启动路径解释两次为何都能开机。|
|[鸟类计数器](../web/course-v3/section-3/index.html#why-hardware) · [嵌入式计时器](../web/course-v3/section-3/index.html#embedded-system)|计数器保存 12 再加一，沿数据路径分别指出屏幕的 13 和文件里的 12，预测拔出的卡带走哪个数。计时器按下按钮时追输入脉冲，倒数归零前先预测输出灯的状态。|

### 其他重点演示

|直达|停在哪里，让学生做什么|
|---|---|
|[麦克风与采样](../web/course-v3/section-3/index.html#microphone) · [光盘写入与读回](../web/course-v3/section-3/index.html#optical-disc)|麦克风第 4 步沿横轴找四个采样点，逐个读出 01、11、10、00。光盘选 Write，末步把五段轨道和探测器的高、低、低、高、低逐段对齐。高低表示反射信号强弱。|
|[双阈值控制](../web/course-v3/section-3/index.html#feedback-rule) · [送纸条件](../web/course-v3/section-3/index.html#statement-expression)|两次测到 19 °C 时先遮住输出列，查上一次状态，分别应保持 ON 和 OFF。送纸页让学生在条件表中指出哪项需要取反，再用 R = 0、L = 0 检验结果。|
|[硬盘实物](../web/course-v3/section-3/index.html#hdd-anatomy) → [寻道和旋转](../web/course-v3/section-3/index.html#hdd-operation)|先在照片上指出盘片、主轴、磁头和臂，再切换内外目标轨；先问磁头是否已到目标轨，再问目标扇区是否已转到磁头下。|
|[监测、控制与反馈](../web/course-v3/section-3/index.html#monitoring-control) → [分类与理由](../web/course-v3/section-3/index.html#control-summary)|起点 19 °C，目标 20 °C。先遮住解释，看控制器发出 ON 后实际水温与传感器上次读数是否一致。换成故障加热器或只报警，再预测下一次读数和输出。|
|[逐门追踪](../web/course-v3/section-3/index.html#trace-circuit) → [按真值表画图](../web/course-v3/section-3/index.html#table-circuit)|输入 010，先走 XOR 得 X=1，再走 NOT 得 Y=1，最后 AND 得 Q=1。回退一步，仅把 C 改为 1，学生先在纸上改表，再揭晓 Q=0。另一页只给表，按两个被接受的输入行接出两条支路。|

## 考纲两栏与题前教学

Cambridge 9618 **2027–2029 Version 3**，2026 年 10 月发布。已按印刷页 17–18 左栏能力、右栏所有列举项及门输入数限制核对；与本地 Version 2 对应两页的提取文本逐页一致。旧章的掉电、分层、寻道、缓冲、反馈、逐门与反向构造例均有对应教学。第 3.2 节的多项条件使用串接的二输入门。[官方两栏原页](https://www.cambridgeinternational.org/Images/721397-2027-2029-syllabus.pdf#page=17)

|要求|题前学生所做的动作及英文答题页|独立检查|
|---|---|---|
|3.1 输入、输出、主存、辅存与可移动存储的需要|[追踪鸟数](../web/course-v3/section-3/index.html#why-hardware)：输入 12、保存、加一、把已存文件复制到卡、断电；逐处读数。[按用途作答](../web/course-v3/section-3/index.html#hardware-roles-summary)。|[野外草图](../web/course-v3/section-3/index.html#field-sketch)，解释如何保住新版并带往离线电脑。|
|嵌入式系统的特征、收益、局限|[控制板实物](../web/course-v3/section-3/index.html#embedded-board)；在[洗手计时器](../web/course-v3/section-3/index.html#embedded-system)内描出输入、专用程序和灯；再改变功能要求。[性质接后果](../web/course-v3/section-3/index.html#embedded-summary)。|[工厂机器](../web/course-v3/section-3/index.html#paper-e021)练回忆；[便携标签机](../web/course-v3/section-3/index.html#portable-label-maker)论证收益及扩展限制。|
|麦克风、扬声器|[录音](../web/course-v3/section-3/index.html#microphone)从声压、膜片、线圈推到电压及 ADC；[播放](../web/course-v3/section-3/index.html#speakers)沿 DAC、电流、磁力、锥盆走回空气；[切换脉冲极性](../web/course-v3/section-3/index.html#speaker-polarity)预测位移方向。[双向对照](../web/course-v3/section-3/index.html#audio-summary)。|[新录音缺失](../web/course-v3/section-3/index.html#sound-check)用正常播放的旧文件区分故障方向；[换接引线](../web/course-v3/section-3/index.html#speaker-check)预测初始位移并说明能否发声。|
|触屏、VR 头显|[改变触点](../web/course-v3/section-3/index.html#touchscreen)，用坐标判是否落在按钮内；[比较电容、电阻和三种其他定位方法](../web/course-v3/section-3/index.html#touch-summary)。[改变头部朝向](../web/course-v3/section-3/index.html#vr-headset)，按[输入与输出](../web/course-v3/section-3/index.html#vr-summary)区分头动、眼动和画面。|[餐厅菜单](../web/course-v3/section-3/index.html#paper-e023)解释检测和选单两段；[游戏头显](../web/course-v3/section-3/index.html#paper-e022)为知识回忆。|
|激光打印、3D 打印|在[鼓和纸](../web/course-v3/section-3/index.html#laser-printer)上分别定位电荷图、碳粉转印与定影；[喷头实物](../web/course-v3/section-3/index.html#3d-nozzle)、[改变层厚](../web/course-v3/section-3/index.html#3d-printer)，固定 1.50 mm 高，分别算出 3 层或 6 层。[按动作顺序作答](../web/course-v3/section-3/index.html#printers-summary)。|[模型打印](../web/course-v3/section-3/index.html#paper-e3d01)、[转印故障](../web/course-v3/section-3/index.html#laser-check)、[变截面垫片](../web/course-v3/section-3/index.html#printer-check)。|
|磁盘、固态闪存、光盘读写器及应用|[磁头对准扇区](../web/course-v3/section-3/index.html#hdd-operation)、[给一页编程、断电、读取并整块擦除](../web/course-v3/section-3/index.html#flash-operation)、[切换光盘读写功率与光路](../web/course-v3/section-3/index.html#optical-disc)；[对齐选址、读、写](../web/course-v3/section-3/index.html#storage-mechanisms-summary)，再用[容量、写入负荷和机械冲击](../web/course-v3/section-3/index.html#storage-summary)论证选择。|[HDD 部件](../web/course-v3/section-3/index.html#paper-e3d02)、[录像存储理由](../web/course-v3/section-3/index.html#paper-e3p02)、[断电后的两个比特](../web/course-v3/section-3/index.html#flash-check)、[展览光盘](../web/course-v3/section-3/index.html#storage-check)。|
|缓冲区用途|[直接交付与缓冲交付](../web/course-v3/section-3/index.html#buffer)先找发送端何时可以离开，再在[容量对照](../web/course-v3/section-3/index.html#buffer-capacity)里区分等待、在写与写完的块；[速率与暂存答题页](../web/course-v3/section-3/index.html#buffer-summary)。|[光盘及缓冲](../web/course-v3/section-3/index.html#paper-e3d03)在两项学完后出现；[显示器突发接收](../web/course-v3/section-3/index.html#buffer-transfer-task)重新计算余量。|
|RAM 与 ROM，包括多类设备|[相机两次重启](../web/course-v3/section-3/index.html#ram-rom)比较已保存与未保存的照片，沿启动路径找到固件；[相机与路由器对照](../web/course-v3/section-3/index.html#ram-rom-summary)、[主机与外设各自的启动指令](../web/course-v3/section-3/index.html#startup-instructions)。|[中央计算机](../web/course-v3/section-3/index.html#paper-e3p01)写明 ROM 内容，并给出选择 DRAM 的不同优势。|
|SRAM 与 DRAM 的机制、使用及选择理由|[双 NOR 锁存器](../web/course-v3/section-3/index.html#sram-dram-cells)分别写 1 和 0，松开后用两个输出解释保持。再在[存储单元对照](../web/course-v3/section-3/index.html#sram-dram-refresh)上找出典型 SRAM 的反相器反馈和 DRAM 的电容，关闭刷新，再断电。[按延迟和预算选型](../web/course-v3/section-3/index.html#choose-ram)后用[英文答题页](../web/course-v3/section-3/index.html#sram-dram-summary)组织理由。|[RAM 与缓冲综合题](../web/course-v3/section-3/index.html#paper-e024)、[中央计算机](../web/course-v3/section-3/index.html#paper-e3p01)与[笔记本](../web/course-v3/section-3/index.html#paper-e3p09)分别为两种选择找理由。|
|PROM、EPROM、EEPROM|[从 EPROM 实物窗口推断擦除方式](../web/course-v3/section-3/index.html#eprom-window)，[同维度比较](../web/course-v3/section-3/index.html#rom-updates-summary)断电、再次编程及在机更新。|[辨认三类 ROM](../web/course-v3/section-3/index.html#paper-e3d04)、[头显更新](../web/course-v3/section-3/index.html#paper-e3p03)、[维护实验室计时器](../web/course-v3/section-3/index.html#lab-timer-service)。|
|监测与控制的区别，温度、压力、红外、声音传感器，执行器，反馈的重要性|[四个感测实景和日光强度例](../web/course-v3/section-3/index.html#sensors)、[执行器方向](../web/course-v3/section-3/index.html#actuators)；[换故障或只报警](../web/course-v3/section-3/index.html#monitoring-control)，[同温度不同历史](../web/course-v3/section-3/index.html#feedback-rule)，用[比较页](../web/course-v3/section-3/index.html#control-summary)说明动作如何影响下一次采样。|[桥梁警示](../web/course-v3/section-3/index.html#paper-e025)、[自动门](../web/course-v3/section-3/index.html#paper-e026)均需理由；[运输箱](../web/course-v3/section-3/index.html#sensor-check)选温度及声音传感器，[排气扇](../web/course-v3/section-3/index.html#control-check)设计反馈。|
|3.2 六门的符号、完整功能、各自真值表|[NOT](../web/course-v3/section-3/index.html#not-gate)、[AND / OR](../web/course-v3/section-3/index.html#and-or-gates)、[NAND / NOR](../web/course-v3/section-3/index.html#nand-nor-gates)、[XOR / EOR](../web/course-v3/section-3/index.html#xor-gate)；[切换门与输入](../web/course-v3/section-3/index.html#gate-truth-tables)，先预测当前行再补其余行。[完整条件写法](../web/course-v3/section-3/index.html#gates-summary)。|[四种门](../web/course-v3/section-3/index.html#paper-e027)为回忆；[未知元件](../web/course-v3/section-3/index.html#unknown-gate)根据不同行的证据识别。|
|从文字构造表达式、电路、真值表|将[文字条件](../web/course-v3/section-3/index.html#statement-expression)分别[接线](../web/course-v3/section-3/index.html#statement-circuit)、[列全表](../web/course-v3/section-3/index.html#statement-table)；[对不同分支都生效的条件](../web/course-v3/section-3/index.html#statement-groups)用括号保留。[答题页](../web/course-v3/section-3/index.html#statement-summary)。|[双输出设备](../web/course-v3/section-3/index.html#paper-e3p08)、[托盘指示灯](../web/course-v3/section-3/index.html#tray-rule)独立写式、画图、列表。|
|从电路构造式或表；从式构造图或表|[命名中间线](../web/course-v3/section-3/index.html#circuit-expression)、[逐行列表](../web/course-v3/section-3/index.html#circuit-table)；[从括号搭电路](../web/course-v3/section-3/index.html#expression-circuit)、[从式列表](../web/course-v3/section-3/index.html#expression-table)；[查错行](../web/course-v3/section-3/index.html#check-table)、[追分支接点](../web/course-v3/section-3/index.html#shared-input)。[答题页](../web/course-v3/section-3/index.html#circuit-summary)。|[两式分别画图与列表](../web/course-v3/section-3/index.html#paper-e028)、[图→表](../web/course-v3/section-3/index.html#paper-e3p07)、[保留原门写式](../web/course-v3/section-3/index.html#paper-e3p04)、[查错行](../web/course-v3/section-3/index.html#paper-e3p05)。|
|从表构造表达式或电路|[挑输出 1 的行](../web/course-v3/section-3/index.html#table-expression)，为每一行写出完整条件，[逐个用二输入门接线](../web/course-v3/section-3/index.html#table-circuit)，用拒绝行反查。[构造总结](../web/course-v3/section-3/index.html#table-design-summary)。|[原表写式](../web/course-v3/section-3/index.html#paper-e3p06)、[新图案阅读器](../web/course-v3/section-3/index.html#pattern-reader)自行写式、画图并验算。|

## 核验题源与缺口

本地三年六个考季各有 11、12、13、21、22、23 六个 AS 组件，共 36 对 QP/MS、72 份 PDF。逐卷查 Paper 1 的题干、公共材料、小问和 MS；另筛查 Paper 2 的编程情境。未缺卷。沿用旧章 12 组 49 分，增加 9 组 23 分。同一 CCTV 系统的不同小问、同一 VR 游戏的不同小问分到各自的先修教学之后；复用背景，保留新小问。评分点采用教师归纳，每题均可查看官方原图。

正式替换时复核了 21 组题引用的 26 份不同原始 PDF。按记录从原卷重新裁出 9 组新增题的 21 张 QP/MS 图和 3 张电路附图，24 张 PNG 均与审核版逐字节一致。[新增题与附图裁切记录](../scripts/course-v3-section3-deck-extra-paper-sources.json)

<details>
<summary>21 组上屏真题：卷号、题号、分值、QP/MS 印刷页和给分限制</summary>

|题组|系列、组件、小问|QP / MS|命令词和分值|判分关键|
|---|---|---|---|---|
|[E021](../web/course-v3/section-3/index.html#paper-e021)|2023 ON/12 1(c)(i–ii)|2 / 3|Identify 2+1|两种独立特征，另给一个限制；无需举机器例。|
|[E022](../web/course-v3/section-3/index.html#paper-e022)|2024 MJ/12 2(a)|3 / 4|Complete 4|每空1分；显示部件、运动传感器、方向或速度、眼动相机四个角色。|
|[E023](../web/course-v3/section-3/index.html#paper-e023)|2025 ON/12 8(b)(i)|13 / 10|Explain 4|不同检测方法合计最多2；确定坐标、匹配菜单并加入订单最多2。|
|[E024](../web/course-v3/section-3/index.html#paper-e024)|2024 ON/13 2(a,b)|3 / 3|Identify 2 + Explain 4|RAM成对差异每个1；暂存、不同速率、写入、取出及主机可继续工作最多4。|
|[E025](../web/course-v3/section-3/index.html#paper-e025)|2024 ON/12 9(a,b)|16 / 10|Identify and describe 2 + Explain 2|IR测高、压力测重；分类名称0分，预警与输入量不受输出改变等理由给分。|
|[E026](../web/course-v3/section-3/index.html#paper-e026)|2025 ON/12 Q11|16 / 11|Identify and justify 3|分类名称0分；执行器、门开影响后续感测、自动响应各1。|
|[E027](../web/course-v3/section-3/index.html#paper-e027)|2024 MJ/12 1(a)|2 / 3|Describe 4|NAND、NOR、XOR、OR各描述完整输出条件1分。|
|[E028](../web/course-v3/section-3/index.html#paper-e028)|2023 MJ/12 6(a,b)|12 / 8|Draw 2 + Complete 2|XOR及最终AND及其输入一组；NOT和NOR及输入另一组。不同表达式制表，两组各四行全对才各得1。|
|[E3D01](../web/course-v3/section-3/index.html#paper-e3d01)|2025 ON/11 10(a)|15 / 15|Explain 3|CAD文件、逐层、重复等通用点；工艺特有细节合计至多1。|
|[E3D02](../web/course-v3/section-3/index.html#paper-e3d02)|2025 MJ/11 6(a)(i)|10 / 10|Complete 4|按位置填 platter、spindle、read/write head、magnetic field。|
|[E3D03](../web/course-v3/section-3/index.html#paper-e3d03)|2024 ON/11 3(d)(i,ii)|8 / 6|Describe 4 + Explain 3|读写器转盘、激光定位、螺旋轨及反射等最多4；缓冲依速率差和暂存最多3。原 MS 采用激光烧坑的简化表述；可记录介质类型决定记录层物理变化。|
|[E3D04](../web/course-v3/section-3/index.html#paper-e3d04)|2025 ON/13 4(c)|5 / 7|Complete 3|按擦除、在机更新和一次编程条件逐项判 EEPROM、EPROM、PROM。|
|[E3P01](../web/course-v3/section-3/index.html#paper-e3p01)|2023 MJ/11 4(a)(i–ii)|10 / 7|Describe 2 + Identify 2|主机引导程序和 CCTV 自身启动固件可各得1；DRAM成本、密度、较简结构任选二。|
|[E3P02](../web/course-v3/section-3/index.html#paper-e3p02)|2023 MJ/11 4(b)|10 / 7|Describe 4|每个理由1＋在录像工作负载下的解释1；价格/GB→大量大视频，持续读写→方案寿命。|
|[E3P03](../web/course-v3/section-3/index.html#paper-e3p03)|2024 MJ/12 2(c)|3 / 4|Explain 3|重复擦写、支持新功能、无须整片擦除或拆芯片等，最多3。|
|[E3P04](../web/course-v3/section-3/index.html#paper-e3p04)|2025 ON/12 9(a)|14 / 10|Write, do not simplify 2|保留反相XOR支路，最终NAND连另一条OR支路。|
|[E3P05](../web/course-v3/section-3/index.html#paper-e3p05)|2025 ON/12 9(b)|14 / 11|Identify 2|错行2、4、7；指出一或两行1，三行正确2。|
|[E3P06](../web/course-v3/section-3/index.html#paper-e3p06)|2025 ON/11 3(b)|7 / 7|Write 2|从001、110各构建乘积项，首项1，另一项及OR合计1。|
|[E3P07](../web/course-v3/section-3/index.html#paper-e3p07)|2023 MJ/13 1(b)|2 / 3|Complete 2|原电路逐门追踪成表，两组各四行全对才各得1。|
|[E3P08](../web/course-v3/section-3/index.html#paper-e3p08)|2024 ON/11 5(b)|11（公共题干）、12 / 8|Write 2|从5输入说明分开写两输出，每式1；警报必须使能且任一触发。|
|[E3P09](../web/course-v3/section-3/index.html#paper-e3p09)|2023 ON/13 7(a)|10 / 7|Explain 2|更短访问时间、不用定期刷新、用于高速缓存，每点1最多2。原版 MS 第四项静态内存“has lower”句子缺宾语，保留原图，讲评不补猜。|

</details>

<details>
<summary>三年六季逐卷索引：每格是一份 Paper 1 的相关小问</summary>

|系列|11|12|13|
|---|---|---|---|
|2023 MJ|4(a,b) 引导/DRAM/录像盘；5(a,b) 画电路与门功能|6(a,b) 式→图、式→表|1(a,b) 表→式、图→表；3(a) 两种触屏|
|2023 ON|4(a,b) 表和图；7(a–c) 3D、温度、DRAM；9(a,b) 反馈与实际嵌入式例|1(a–c) 传送带传感器/执行器、嵌入式；4(a,b) 图→式、式→表；8(c)(ii) 总线和缓冲协作|4(a,b) 同式制表和画图；7(a–c) SRAM选择、EEPROM、激光打印缓冲|
|2024 MJ|1(a,b) 选式和画图；2(a–c) 门铃专用、分类论证、主存内容、flash和缓冲|1(a,b) 门定义/画图；2(a–c) VR、缓冲、EEPROM|6 表达式配表；7(a,c,d) 机器人导航传感器、反馈和触屏|
|2024 ON|3(c,d) DRAM代价、光盘/缓冲；5(a–c) 安防选传感器、条件写式和系统分类|1(a,b) 式→表/图；2(a–c) 嵌入式限制、DRAM、EPROM/EEPROM；9(a,b) 监测及传感器|1(a–c) XOR、图式互转；2(a,b) RAM/缓冲；3 自动刹车反馈；9(c) 串流缓冲|
|2025 MJ|1(a,b) 双输出电路及制表；2(a) 串流中的缓冲；4(b) 货架传感器和用途；6(a) HDD与RAM容量的影响|4(a,b) 图→式、式→表|4(a,b) 双输出图→式、式→表|
|2025 ON|3(a,b) 画图、从表写式；6(c) 两类RAM；9 监控对比；10(a,b) 3D、缓冲|8(b)(i) 触点映射菜单；9(a,b) 非化简式、查错行；11 门反馈|3(a,b) 式→表/图；4(c) 三种可编程ROM；7(d) 视频服务器硬盘两对理由|

</details>

**直接题证据的边界。** 激光打印机的缓冲题不考鼓、转印与定影，录音或 VR 情境也不等于考查麦克风或扬声器换能；机理用自拟题及预测步骤检查。2024 M/J 11 Q2(c)(ii) 直接考 flash，原 MS 有特定历史模型的措辞；课件采用标明约定的单比特浮栅模型。温度有 2023 O/N 11 Q7(b) 直接题；声音是 2024 M/J 13 Q7(a) 导航传感器的一种可选路线。上述卷中未找到明确要求从文字直接画电路、从文字直接列全表、或从给定真值表直接画电路的小问，分别用托盘和图案阅读器检查。嵌入式收益和可移动副本也用新情境检查。[Micron NAND 技术说明，第 2、12–14 页](https://opencourses.uoc.gr/courses/pluginfile.php/13870/course/section/4917/Micron%20Technical%20Note.pdf)

**SRAM 图示。** 第一页借助两个 NOR 门和写入开关展示双稳态反馈。第二页画出典型 SRAM 单元的两个交叉连接的反相器，断开写入通路后仍能靠供电维持电平。2023 O/N 13 Q7(a) 接受“无须刷新”作为 SRAM 的一个优势；这两页让学生能解释原因。[MIT 6.004 存储单元讲义](https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c14/c14s1/)

**图片。** 实物已缩放并转为 WebP，标注叠加在照片上。Arduino Uno 由 HonCode 拍摄（CC0），EPROM 由 Anonimski 拍摄（CC BY-SA 3.0，图像沿用同许可）。[Uno 原图](https://commons.wikimedia.org/wiki/File:Arduino_Uno_Rev3_with_Atmega328P.jpg) · [EPROM 原图](https://commons.wikimedia.org/wiki/File:EPROM_AM27C256DC.jpg) · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)

硬盘由 Zzubnik 拍摄（公有领域），USB 闪存板由 Ravenperch 拍摄（CC0），喷头由 David Elliott 拍摄（CC BY 2.0）。扬声器剖面、VR 视图沿用旧章教学示意图。[硬盘原图](https://commons.wikimedia.org/wiki/File:Open_hard-drive.jpg) · [闪存板原图](https://commons.wikimedia.org/wiki/File:USB_3.0_Flash_Drive_PCB.jpg) · [喷头原图](https://commons.wikimedia.org/wiki/File:3D_printer_nozzle_extruding_plastic_(15425525988).jpg) · [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)

## 验收

- 将整章文件夹复制到仓库外，Chrome 158 断网后从 `file://` 打开。1280×720 下分别用主屏按钮和方向键走完 **101 页、216 个主屏步骤**。图、题目、揭晓页及操作按钮均在底栏上方。390×844 下走完整章，无页面横向溢出；长页可上下滚动。所有课件资源均从独立副本加载。
- 在这两种尺寸分别验证 SRAM 在两次松开输入后保持 1 或 0，以及关闭 DRAM 刷新后的同一时刻读数。另走完两种 SSD 写入图案、断电读回、圈错页再擦除、两种缓冲容量与写速、相机两条保存路径、计数器拔卡与计时器归零。核对图上读数、后退与复位，也检查了完成实验、翻过一页再返回时的读数。
- **36 道纸笔题**初次只显示题目。教师分两次揭晓评分点和范答；21 组真题均能打开本地 QP、MS 原图。核对 50 张试题、评分和电路裁图。修订前的 100 个书签按原顺序保留，目录可筛出 17 页总结。
- 正式入口的[离线 Chrome 测试](../scripts/course-v3-section3-presentation.test.mjs)覆盖整章、闪存、缓冲区、设备剖面、存储单元和逻辑电路。设置 `AS9618_PLAYWRIGHT_MODULE` 后运行 `node --test scripts/course-v3-section3-presentation.test.mjs`。
- 正式课时 015–020 和早期课时 013–018 的链接指向相应教学页、题目或目录。[兼容书签](../scripts/course-v3-section3-redirects.mjs) · [课程目标映射](../scripts/course-v3-section3-deck-contract.mjs)
