# 第 1–8 章教学图片与音频审查

**正式包已换用自制模拟扫描报告。** 旧截图已从工作区移除，保留在独立归档中。第 3 章在目录提供 Photo credits，明确 EPROM 原许可。第 7 章合成语音库和独立再分发许可仍须核实。第 5 章 IntelliJ 图为教学插画，第 8 章操作图是工作台实截。

第 1–8 章 `web/course-v3/section-N/media/` 和 `photos/` 中有 **69 张图与 4 段音频**。共 40 PNG、17 WebP、8 JPG、4 SVG、4 WAV。另有一个波形数据脚本，目录合计 74 个文件。下表文件名默认位于对应章的 media 目录。题图、内嵌图形与工作台程序不计入本表。

证据仅来自仓库。已对照登记文件的 SHA-256、图像内容和课件用法，逐项查阅缩略图、试听音频并复算波峰。来源与许可列只转述现有记录，不表示已从权利人取得新授权。下文“课程插画”均指项目登记的 ImageGen 教学图，登记未另列对外开放许可。清理旧目录前，应保留原始署名、来源、许可、改动说明与哈希，尤其是只在旧审核说明中出现的记录。

## 1　数据表示 · 1 项

[登记](../scripts/active-section1-images.json)与[封面](../web/course-v3/section-1/index.html)一致。`information-sources.png` 是课程插画。字母 A、叶片、麦克风与音叉可辨。先请学生分出文字、图像和声音，再演示编码。麦克风是采集设备，不能从静态画面读出音量或采样率。

## 2　通信 · 12 项

[六张照片的原图链接、署名及改动](../web/course-v3/section-2/hardware-photos.js)随章保留。原图来自 Wikimedia Commons，页面用编号叠加标注。路由器裁切后面板，其他五张按比例缩放。

| 文件 | 署名与仓库许可记录 | 用途和课堂处理 |
|---|---|---|
| `nic-hardware.webp` | Nixdorf · CC BY-SA 3.0 | 有线网卡。放大矩形网口，区分圆形端子与主板金手指。 |
| `wnic-hardware.webp` | Appaloosa · CC BY-SA 3.0 | 无线网卡。天线和插槽触点清晰，不从旧型号推断速率。 |
| `wap-hardware.webp` | Pelzi · 公有领域 | 接入点。先圈右侧主体，再找上联线，左侧分离器不计作第二个接入点。 |
| `bridge-hardware.webp` | Redeemer · CC BY-SA 2.5 | 电力线网桥。单张只见一个适配器，补两端连接图解释跨介质桥接。 |
| `repeater-hardware.webp` | Zac67 · CC BY-SA 4.0 | 以集线器说明多端口中继。端口形状不足以判断转发机制，配信号再生演示。 |
| `router-hardware.webp` | Paowee · CC BY-SA 4.0 | 蓝色 WAN、黄色 LAN 仅对照片中型号成立。让学生结合标记和功能辨认。 |

教室登记 (归档 `scripts/course-v3-section2-classroom-images.json`)和网络插画登记 (归档 `scripts/course-v3-section2-imagegen-assets.json`)覆盖其余六张课程插画的原图。两个 PNG 与登记哈希一致，三张 WebP 为转码图。封面按原图重绘，正式版哈希见[课程资源清单](../scripts/course-v3-contract.json)。

| 文件 | 可观察对象和局限 |
|---|---|
| `school-network.jpg` | 台式机和笔记本上可见同一主题的出游通知。让学生找出共享打印机、机柜和天花板上的无线接入点，不能据图推断布线。 |
| `network-purpose-lan-wan-analogy.png` | 从教室到远方站点的范围示意。用实际管理边界和链路解释 LAN、WAN，避开按楼数分类。 |
| `public-private-cloud-analogy.png` | 两组机房大小差异容易误导。补服务对象及资源是否专用的对照，不能按机柜大小分类。 |
| `transmission-media-analogy.webp` | 上下留白已裁。金属、光纤、天线三者清楚。左侧画面呈同轴结构，讲双绞线时另配实物剖面。 |
| `microwaves-diagram.webp` | 山顶天线间的直线提示视距。可加山体遮挡对照，说明亮线是示意。 |
| `satellites-diagram.webp` | 地面站、船和卫星位置可辨。分两次指出上、下行。图中距离与波束宽度不按比例。 |

## 3　硬件 · 7 项

五张实物照片的署名及转码说明见第 3 章图源记录 (归档 `previews/section-3/TEACHING_REVIEW.md`)。正式文件为缩放 WebP，编号在页面中叠加。目录与本站均已保留 EPROM 署名、来源和许可。

| 文件 | 来源及署名 | 可辨认性与建议 |
|---|---|---|
| `uno.webp` | [HonCode](https://commons.wikimedia.org/wiki/File:Arduino_Uno_Rev3_with_Atmega328P.jpg) · CC0 | 板上长黑色芯片清晰，先框整板再指微控制器，区分两者。 |
| `eprom.webp` | [Anonimski](https://commons.wikimedia.org/wiki/File:EPROM_AM27C256DC.jpg) · [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | 色调偏暗。放大圆窗并说明紫外擦除，不能把圆窗当成所有 ROM 的特征。 |
| `photos/hdd.webp` | [Zzubnik](https://commons.wikimedia.org/wiki/File:Open_hard-drive.jpg) · 公有领域 | 盘片与磁头臂可辨。磁头很小，放大臂尖，磁道和扇区另用结构图。 |
| `photos/flash.webp` | [Ravenperch](https://commons.wikimedia.org/wiki/File:USB_3.0_Flash_Drive_PCB.jpg) · CC0 | 同一 USB 闪存板多视角，先认接口和封装，再用单元模型讲存储原理。 |
| `photos/nozzle.webp` | [David Elliott](https://commons.wikimedia.org/wiki/File:3D_printer_nozzle_extruding_plastic_%2815425525988%29.jpg) · [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/) | 喷嘴微距，细丝对比度较低。可局部放大，另用逐层模型表示成形过程。 |
| `photos/speaker-cutaway.webp` | 课程插画，剖面登记 (归档 `scripts/course-v3-section3-classroom-images.json`) | 可分锥盆、线圈和磁体。示意图不提供精确气隙尺寸，配极性实验判断位移。 |
| `photos/vr-room.webp` | 课程插画，双视角登记 (归档 `scripts/course-v3-section3-imagegen-assets.json`) | 以门和立方体作参照看转头前后。两幅视图用于定性比较，不据此量角度。 |

## 4　处理器 · 6 项

照片来自[章内放大图署名](../web/course-v3/section-4/deck.js#L23)。接口识别只考查图中可见特征，性能和传输内容由课文给出。

| 文件 | 来源与处理 | 可辨认性与建议 |
|---|---|---|
| `eniac-national-archives-594262.jpg` | 美国国家档案馆 594262，约 1946 年。仓库列出处，未列单图许可 | 照片显示配线和面板。用作历史情境，不用来指认现代处理器部件。 |
| `usb-standard-a-type-c-receptacles.jpg` | Wikideas1 · CC0 1.0，同一照片两处裁切 | 矩形与圆角接口清楚，色彩不能说明 USB 版本。 |
| `hdmi-type-a-plug-front-d-kuru.jpg`、`hdmi-type-a-socket-front-d-kuru.jpg` | D-Kuru / Wikimedia Commons · [CC BY-SA 3.0 AT](https://creativecommons.org/licenses/by-sa/3.0/at/)，均缩放 | 保留正视图并排，按外壳和触点位置区分插头与插座。 |
| `vga-socket-duncan-lithgow.jpg` | Duncan Lithgow · 公有领域 | 三排孔和两侧固定位置可见，先数孔再辨认，不能只看蓝色。 |
| `assembly-two-pass.svg` | 项目汇编图源 (归档 `scripts/course-v3-section4-instruction-lessons.mjs`)，未见独立许可 | 按现有分段演示读符号表，再核对起点从 0 改到 10 后 FIRST 从 4 到 14、内容仍为 18。整张框箭图只供回顾。 |

## 5　系统软件 · 4 项

四张均为课程插画 (归档 `scripts/course-v3-section5-classroom-images.json`)。封面按原图重绘，其余三张的哈希与登记一致。[放大图](../web/course-v3/section-5/deck.js#L36)还列有 JetBrains 技术参考。

| 文件 | 可观察对象和局限 |
|---|---|
| `classroom-workstation.png` | 逐行核对屏幕上的周一课表和打印件。让学生指出应用程序提出的请求，不推断真实接口或布线。 |
| `os-purpose.png` | 四格同时讲界面、平台、驱动和资源，缩小时小字偏密。分区放大，驱动部分回到真实打印队列演示。 |
| `backup-devices.png` | 同一彩色文档和独立外置盘便于定位副本。补备份时间和恢复后的记录数，连线不代表已经备份成功。 |
| `intellij-debug-controls.png` | 简化的 IntelliJ IDEA 插画。先读第 5 行前的 3 与 4，预测单步后 cost 为 12。避免称为软件截图或混用旁边伪代码的行号。 |

## 6　安全、隐私与数据完整性 · 12 项

九项外部素材和一幅自绘报告与[教学图登记](../scripts/active-section6-images.json)的 SHA-256 一致。[章内图注](../web/course-v3/section-6/photos.js)列有原页、署名和条款入口。课堂只辨读现有静态材料。

| 文件 | 来源与仓库许可记录 | 可辨认性与使用边界 |
|---|---|---|
| `simulated-scan-report.svg` | 本项目自绘教学示意，报告内容虚构 | 第 30 页让学生先读文件状态。对照记录说明后果，单张报告不能证明传播过程。原 `windows-defender-sality.jpg` 公开再分发依据未核实，已排除。 |
| `microsoft-defender-protection-history.png` | Microsoft · Used with permission from Microsoft. 仓库记录要求完整显示、仅等比缩放 | 画面只有历史页和恢复建议，没有已检测威胁。保留整图与声明，另用模型解释处理结果。 |
| `nist-biometric-fingerprints.jpg` | N. Hanacek/NIST · NIST 图片复用政策 | 六幅彩色指纹，适合定位纹理。颜色和 80 分门槛都不能当成通用指标。 |
| `gufw-firewall.png` | hacktolive.org，SF007 上传至 Commons · GPL 2 或更高版本 | 历史软件界面，默认选项可见，自定义规则表为空。放大后观察，课上假设的规则另列。 |
| `fortigate-6501f.png` | Premeditated / Wikimedia Commons · CC BY-SA 4.0，原图等比缩小未裁 | 可指认硬件设备及端口。面板本身不能说明当前规则，需配教学示意。 |
| `clamtk-eicar.webp` | VulcanSphere 截图，Cisco Talos 与 dave_m 软件 · GPL 2 或更高版本、Artistic License 1.0 | 放大深色报告，指出检测的是 EICAR 测试文件。操作按钮不证明已经执行了对应动作。 |
| `keylogger-example-log.jpg` | FlippyFlink / Wikimedia Commons · 图片要求署名，软件截图 GPL 2 或更高版本 | 演示日志极密，只指认时间和窗口标题。区分本地记录与对外披露。 |
| `zenmap-network-scan.png` | Gordon Lyon / Nmap project · GPL 2 或更高版本 | 历史服务清单。不能据此断定有人成功进入系统，建议搭配虚构授权记录作证据判断。 |
| `phishing-apple-email.png` | Chris Lappas / Wikimedia Commons · CC BY-SA 4.0，原图未改 | 高窄邮件须放大，只辨认冒用身份和紧急请求。图中品牌未背书。 |
| `dns-hijack-record.png` | CCPSupporter / Wikimedia Commons · CC BY-SA 4.0，原图未改 | 终端截图展示异常查询结果，未显示假网站。先给域名与地址的简短对照再看原图。 |
| `records-office.png` | 按[原课程插画](../scripts/course-v3-section-anchor-assets.json#L50)重绘 | 访客向职员递交证件，内部人员取放档案。适合提问谁能进入，场景不能证明数字权限已经配置。 |
| `signature-complete.svg` | 项目签名图源 (归档 `scripts/course-v3-section6-materials.mjs`)，未见独立许可 | 高密度教学流程图。主讲先沿用码头通知对照，第二轮再分区看成绩单案例，强调考试简化模型。 |

## 7　伦理和所有权 · 6 项

- [阅读助手](../web/course-v3/section-7/media/reading-assistant-scene.png)由 ImageGen 根据原课程插画重绘。Leo 戴耳机听朗读，教师在旁观察，Omar 核对纸质材料。平板上高亮的通知说明考试从周一开始。下一页对照应用的朗读结果，讨论测试报告应写明哪些信息。
- [预约柜台](../web/course-v3/section-7/media/reception.svg)是为教学绘制的虚构场景。先请学生对照 Dev 手里的 42 号票和屏幕上的 24 号 Lee，再问谁能看到这条记录、谁的隐私受到影响。
- [考试通知](../web/course-v3/section-7/media/notice.wav)约 3.07 秒。纸面写 Monday，合成朗读说 Tuesday，考场号均为 12。可展开 Read transcript 逐字核对。[朗读播放器](../web/course-v3/section-7/ethics.js#L19)单独使用 72 段等时长的峰值显示录音。
- `command.wav` 约 0.88 秒，读出“Show map”。`exit.wav` 约 0.73 秒，读出“Exit”。`type.wav` 约 0.54 秒，读出“Type”。三段均可辨，适合对照语音输入和文字转语音。保留文字替代，音量调大不能纠正 OCR 的漏字。
- 归档的教学记录 `previews/section-7/TEACHING_REVIEW.md` 将车站的三段录音记为本机英语合成样本。四段录音的具体音色、版本及独立再分发许可仍缺完整记录。
- 四段 WAV 均为 22050 Hz 单声道。`waves.js` 仅存车站三段录音的波峰。按每 120 个样本取绝对峰值重算，与脚本中 command、exit、type 的 162、135、100 个点分别吻合。[车站波形组件](../web/course-v3/section-7/ai.js#L116)共用 0–0.88 秒横轴，提醒学生区分短音频后的留白和录得的静音。

## 8　数据库 · 25 项

`library-desk.png` 按原课程插画重绘 (原图登记归档于 `scripts/course-v3-section8-classroom-images.json`)。会员出示借书证和《Atlas》，馆员在登记簿上记录借阅，不能据图判断主外键。其余 24 张为工作台截图，可按[教师端第 044 课](index.html#lesson/44)和[DBMS 课堂入口](../web/course-v3/section-8/index.html#dbms-tour)核对。点截图可查看原图。高亮标记只帮助定位，试改数据时请看纸面推演的结果。仓库未单列截图作者或独立许可。所有截图代表某一时刻的示例，无法反映当前浏览器保存的状态。

| 文件 | 教学用途与验收 |
|---|---|
| `dbms-members.png`、`dbms-loans.png`、`dbms-request.png` | 切换 Asha 和 Ben，先查 201、202 共同指向的 1，再用 203 定位会员 2 和费用 6。前两张是节选，Ben 的 205 在完整表中。 |
| `dbms-member-design.png`、`dbms-fields.png`、`dbms-metadata-heading.png`、`dbms-metadata.png` | 对照改姓名与调长度。再用 41 个字符测试姓名和邮箱，核对上限 40、80。桌面表头与数据分图存放，窄屏用精简结果。 |
| `dbms-reference.png`、`dbms-primary.png`、`dbms-foreign.png` | 指出 LoanID 主键和两条外键，点开原图核对，再给 203 提议会员号 1 和 99。通过引用检查仍可能记错人。 |
| `designer.png`、`designer-mobile.png`、`dbms-new-field.png`、`dbms-nulls.png` | 对照新增 Note 前后。窄屏使用竖排设计器，逐行核对 4 个 NULL 与字典长度 80，避免把字段与输入值混淆。 |
| `dbms-user.png`、`dbms-groups.png`、`dbms-grant.png`、`dbms-grant-mobile.png` | 沿组成员关系查授权矩阵。第 72 页纸面切换 Subject，看影响一人还是整组。手机使用竖版授权图。切换示例不会提交授权。 |
| `dbms-allowed.png`、`dbms-denied.png` | 对照权限拒绝和成功更新 1 行。成功图只展示 Returned 的变化，勿混用同时把费用清零的另一组演示。 |
| `editor.png`、`editor-mobile.png`、`dbms-error.png`、`dbms-correct.png` | 先找运行键和结果，再对比拼错字段与四条姓名。单列姓名图对应独立查询，切勿当作第 125 页四列查询的正确输出。 |

**课堂复核**　实物投影和学生试教尚未完成。让后排学生独立指出 EPROM 圆窗、截图中的隔离选项、站牌漏字及表头所指列。需要教师代读时，先做原图放大和分步定位，再决定是否重画。
