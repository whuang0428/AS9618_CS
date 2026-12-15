# 课堂图示核验 · 2026-12-14

本次核查覆盖正式课程第 1–12 章、两节综合复习、Assessment Bank 和 Resources，也检查了前五章的审核入口。检查对象包括普通教学页、逐步演示、可展开的材料和独立 SVG。第六章另核查了新版预览的 75 页主线和随包阅读版的 83 屏，逐页记录在仓库的 `previews/section-6/TEACHING_REVIEW.md`。

| 章 | 可直接打开的代表页 | 学生可从画面上核对什么 |
| --- | --- | --- |
| 1 | [BCD](../web/course-v3/section-1/index.html#bcd-counter) | 把每个十进制数位与它占用的四位逐列对应。 |
| 2 | [接收缓冲区](../web/course-v3/section-2/index.html#buffer-balance) | 同一秒读入多少、播放消耗多少、还剩多少 Mbit。 |
| 3 | [水箱的监测与控制](../web/course-v3/section-3/index.html#monitoring-control) | 对齐同一时刻的水温、传感器上次读数和控制输出，比较正常加热、加热故障和只报警三种情况。 |
| 4 | [CPU 部件](../web/course-v3/section-4/index.html#cpu-components) · [控制输出灯](../web/course-v3/section-4/index.html#device-lights) | 在结构图上定位控制器、ALU、寄存器和存储器；逐步核对累加器、输出端口与接线灯，判断修改位值后哪一步灯才会亮。 |
| 5 | [打印服务](../web/course-v3/section-5/index.html#os-need) · [文件块](../web/course-v3/section-5/index.html#os-files) · [打印中断](../web/course-v3/section-5/index.html#os-hardware) · [编译与运行](../web/course-v3/section-5/index.html#why-translators) · [Java 两台主机](../web/course-v3/section-5/index.html#java-summary) · [IDE 工作区](../web/course-v3/section-5/index.html#ide-workspace) | 改名后目录仍指向哪一块、哪份作业在队列/缓冲/打印机上；哪条命令产生输出 6；相同的 class 文件用哪个 JVM 执行；构建成功后，哪条源语句把 Cost 算成 6。 |
| 6 | [同一个成绩文件](../web/course-v3/lesson-033/index.html#s6-security-example) | 读出成绩文件何时被删除，分别指出限制删除权限和从备份恢复解决哪一步。 |
| 7 | [读出法语路牌](../web/course-v3/lesson-041/index.html#s7-ai-reading-pipeline) | 同一块路牌在识别、翻译、合成语音时，各阶段实际处理什么。 |
| 8 | [INNER JOIN](../web/course-v3/section-8/index.html#join) | 沿 MemberID 核对五条借阅，204 对应 Chen，Dara 没有匹配记录。下一页可打开本章工作台，在断网 Chrome 中直接运行 SQL。 |
| 9 | [重试逻辑](../web/course-v3/lesson-053/index.html#s9-u13) | 按尝试次序核对输入、判定和是否继续。 |
| 10 | [保存和重新读取](../web/course-v3/lesson-065/index.html#booking-file-round-trip--explain-1) | 对照内存与文件内容，指出尚未保存或已经恢复的值。 |
| 11 | [子程序接口](../web/course-v3/lesson-083/index.html#program-booking-complete-interfaces) | 对照调用处的实参和共享的存储位置，确定调用后哪个值改变。 |
| 12 | [状态转换](../web/course-v3/lesson-086/index.html#develop-state-events) | 查当前状态、事件与下一状态，指出何时取消、何时留在原状态。 |

## 建议暂停的位置

| 演示 | 请学生先预测，再核对 |
| --- | --- |
| [麦克风采样](../web/course-v3/section-3/index.html#microphone) · [光盘读写](../web/course-v3/section-3/index.html#optical-disc) | 第 4 步从波形读出四个采样码 01、11、10、00。光盘选 Write，读回时逐段核对探测器信号高、低、低、高、低。 |
| [双阈值](../web/course-v3/section-3/index.html#feedback-rule) · [送纸条件](../web/course-v3/section-3/index.html#statement-expression) | 两次测到 19 °C，为什么一次保持 ON，另一次保持 OFF？送纸条件中只有锁定信号 L 需要取反，检查 R 和 L 同为 0 时是否送纸。 |
| [索引装载](../web/course-v3/section-4/index.html#indexed-register-flow) · [外设传输](../web/course-v3/section-4/index.html#peripheral-transfer) | 第 7 步查 MAR 中的 6，第 8、9 步依次看 MDR、ACC 得到 42。外设页对照 RAM 地址 40 与打印机接口地址 80，两次传送的数据都是 65。 |
| [磁盘格式化](../web/course-v3/section-5/index.html#utility-format) | 对照目录和分配记录，找出文件的两部分分别位于第 2、5 块。 |
| [结霜预警](../web/course-v3/lesson-054/index.html#s9-u07--check) · [表示法转换](../web/course-v3/lesson-054/index.html#s9-u14--check) | 先画图再展开答案。用 −1 和 0 走两条分支。求和题输入 4 和 −1，第三次判断时 I = 3，沿 No 出口输出 3。 |
| [循环队列](../web/course-v3/lesson-068/index.html#booking-queue-circular-array--experiment) · [链表](../web/course-v3/lesson-069/index.html#booking-linked-middle-operations--experiment) | A 至 E 入队，取走 A 后加入 F，按出队顺序读槽位 1、2、3、4、0。链表插入后依次访问 2、1、0、4，删除后访问 2、0、4。 |

第五章旧模板 29 张教学卡和第八章 65 张教学卡另做两种尺寸复查，共检查 106 个折叠区。第八章两个未排入课序的选做实验单独装载验证，正式授课顺序不变。

**保留的连线。** 算法流程图的判断出口、链表结点的下一地址、电路的导线、网络拓扑的端口和实体关系图的基数都提供可核对的信息。原题与官方评分裁图按来源保留。早期图片库中的 187 张历史素材经现行课程、预览、资源页及发布清单交叉核对，没有学生入口引用。

**浏览器核验。** 用断网 Chrome 检查 1280×720 投屏和 390×844 手机视图。第五章沿正常翻页路径核查 74 页、202 个显示状态；打印服务、编译、Java 和 IDE 四页在两种尺寸都能读全，源码窗口里的 C 程序实际编译输出 6。第六至八章另逐一打开 52 个课时锚点，检查课时、演示和原图放大。第九至十二章核查 44 个课时和两次综合复习中的读数、状态转换、回退及复位。这里记录浏览器读数与版面，实际课堂学习成效仍需试教。
