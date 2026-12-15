# Section 2 · Communication 正式课件

## 按评分动作补查

对 64 个以第 2 章为首标签的小题逐项核查。先从题干限定设备与网络环境，再处理 MS 给出的可选做法。

- 2023 M/J 13 Q2(a–d) 与 2023 O/N 11 Q2(d) 的 LAN/WAN、安全、扩展和故障隔离均有条件。`#lan-wan-sites` 和 `#mesh-path` 说明自主管理链路便于统一实施防护，专用线路减少其他站点看到数据的机会。中继节点仍能接触转发的数据。空闲端口可以支持新增连接，不必断开既有线路。让学生标出真正能隔离的故障。
- 2023 O/N 11 Q2(a) 给出了路由之外的家用网关功能。`#router-hardware` 和 `#router-next-hop` 在真题前区分选路、新链路重新封帧、地址租用、地址转换和防火墙。2025 M/J 12 Q6(d) 的接线也有多解，`#switch-draw` 区分带网口的打印机与主机共享打印机，服务器承担网关工作时须已配置转发。
- 2023 O/N 12 Q7(b)(iii) 可从 `#why-subnet` 解释划分地址段如何便于扩展。已有地址总数不会因为分段而增加。2025 O/N 11 Q7(c) 可用 `#dns-resolution` 和 `#url-dns-summary` 区分缓存的资源内容与缓存的地址，说明哪一步请求可以省略。

## 2026-12-15 考纲及真题复核

按 9618 2027–2029 V3 第 16–17 页 2.1 两栏，逐份检查本地 2023–2025 年 M/J、O/N 的 11、12、13 卷，共 18 套 QP 和对应 MS。对应页与本地 V2 逐页分词后文本一致。下列页码按题页/评分页记录。教师第 7–14 课可从[正式课件](../web/course-v3/section-2/index.html)的同名锚点进入。

**补充核对（不计入 36 套统计）**　[9618/11 M/J 2021 Q4(d) 题卷与评分标准](https://ciebuddy.com/mark-schemes/9618/s21-11)。[S2.13 的网页邮件例子](../web/course-v3/section-2/index.html#internet-and-web)可以追问三个得分点。学生要判断两者都使用，指出 Internet 负责传送数据，再说明浏览器访问的是 WWW 上的网站。换成非网页邮件客户端时，重新判断所用服务。

| 题源 | 题前教学与小结 | 换情境核验 |
|---|---|---|
| 2023 M/J 13 Q2(a)（3/3，2 分），2023 M/J 12 Q1(a)(c)（2/3，各 2 分），2023 O/N 12 Q7(b)(i)（10/7，2 分） | `#network-scope-summary` 补统一备份、运营商虚拟链路。对照 `#star-path` 和[拓扑小结](../web/course-v3/section-2/index.html#topology-paths-summary)，按题给中心与设备表画图。前一题以服务器为中心，后一题以路由器为中心。 | 两台平板各用一条边接到题给无线路由器，标全端点。运营商链路故障只影响依赖该链路的服务。 |
| 2025 O/N 12 Q8(a)(ii)（13/10，2 分），2023 O/N 11 Q2(c)（4/4，2 分） | `#cloud-backup`、[云服务比较](../web/course-v3/section-2/index.html#cloud-comparison-summary)分开本地断网、供应商故障、备份责任、免费额度、迁移兼容性和传输时间。 | 转移 500 个目标服务无法打开的文件，分别说明格式转换与上传所需成本。 |
| 2023 O/N 11 Q2(a)(b)（4/4，各 3 分），2024 M/J 12 Q3(c)(i)（6/6，2 分） | `#bridge-hardware` 强调网桥连接帧格式兼容的网段。补充 `#router-next-hop` 与 `#lan-hardware-summary` 中的路由更新。 | 两个工作室之间按 MAC 地址过滤局部帧。远端链路失效时，路由表更新可能改变下一跳。 |
| 2024 M/J 13 Q5(c)(i–ii)（11/6–7，各 2 分），2025 O/N 12 Q5(d)（9/7，3 分） | `#collision-sequence`、`#collision-lab` 与 [CSMA/CD 小结](../web/course-v3/section-2/index.html#ethernet-summary)从传播时延推导线长限制。连续碰撞扩大退避时间的取值范围，达到上限后停止扩大。繁忙时重试延迟和耗电增加，站点无自动优先权。 | 紧急告警与普通帧竞争，随机退避可降低再次相撞的概率，仍不能保证及时送达。须说明共享、半双工前提。 |
| 2024 M/J 12 Q3(c)(ii)（6/6，2 分），2025 M/J 12 Q6(b)（11/10，4 分），2023 M/J 13 Q2(e)（4/4，3 分） | `#fixed-access-summary` 补全双工收发。`#cell-access-summary` 补塔上天线、低功率无线电与并发。`#subnet-prefix` 和[子网小结](../web/course-v3/section-2/index.html#subnet-summary)明确 network ID 与 host ID。 | 192.168.3.8/24 和 192.168.4.8/24 的前缀不同，可以各自使用主机号 8。 |

## 既有课堂材料与逐题记录

2026 年 12 月 10 日审核通过。[正式投屏入口](../web/course-v3/section-2/index.html)可离线打开。全章 7 个教学单元、121 页，含 19 页答题总结、7 个可改变条件的实验、26 页真题和 13 道教师自拟纸笔题。目录的 **Summaries only** 可直接进入答题总结。学生作答时可查看原题。教师点 **Reveal marking points** 后可对照官方 MS，再点 **Show sample answer** 揭晓范答。

## 教学图示入口

| 打开哪里 | 在哪一步停下，让学生指给老师看 |
|---|---|
| [双校园 LAN/WAN](../web/course-v3/section-2/index.html#lan-wan-sites) | 从 A 沿校内线路走到打印机，再跨城走到另一校区的文件服务器。最后切断运营商链路，哪一项仍能完成？请分别指出完整路径和断点。 |
| [Client–server](../web/course-v3/section-2/index.html#server-requests) · [P2P](../web/course-v3/section-2/index.html#peer-roles) · [thin/thick client](../web/course-v3/section-2/index.html#client-processing) | 订柜后指出哪台设备上的记录从 Free 变为 Held；交换两张照片时分别指出请求者与唯一副本的位置。测距时指出处理器和地图所在设备，再预测断网结果。 |
| [NIC](../web/course-v3/section-2/index.html#network-interfaces) · [WNIC](../web/course-v3/section-2/index.html#wireless-interface) · [WAP](../web/course-v3/section-2/index.html#wireless-access-point) | 对照照片编号，让学生指网卡的插槽触点、网线口或无线天线，再从接入点天线找到通向 LAN 的有线上联。 |
| [Bridge](../web/course-v3/section-2/index.html#bridge-hardware) · [repeater](../web/course-v3/section-2/index.html#repeater-hardware) · [router](../web/course-v3/section-2/index.html#router-hardware) | 网桥用以太网接电力线网络的实例，中继器用多端口以太网集线器，路由器看后面板的 WAN/LAN 插口。结合随后的两段 LAN、再生波形和路由表，分别判断设备按 MAC 过滤、再生信号、按目的 IP 转发的位置。六张实拍随正式课件保存，每张图注列有作者、原图、许可及修改方式。 |
| [交换机与 MAC 表](../web/course-v3/section-2/index.html#switch-learning) | A 接 P1，C 接 P2，B 接 P3。初次 A 发 B 后，学生从图上找出泛洪的两个出口；B 回复后只走 P1。第二次 A 发 B，先按住下一步，让学生用表里的 B → P3 指出唯一出口，再看 P2 是否有帧。 |
| [CSMA/CD 教学](../web/course-v3/section-2/index.html#collision-sequence) · [改变发送时刻与退避](../web/course-v3/section-2/index.html#collision-lab) | 停在 A 开始、信号前沿仍在电缆中途。让学生站在 B 的位置判断此刻听到什么。再让 B 延后侦听，比较两次是否发生碰撞；把首次退避改为相同值，沿同一条线观察重试。 |
| [PSTN 拨号与专线](../web/course-v3/section-2/index.html#dedicated-lines) | 两图沿用同一家庭和 ISP。第 4 步暂停发送，两边的数据标记都消失，两条通道仍保留；请学生预测挂机后哪些连接会释放。第 5 步核对交换局接点、局间通道与专线的预留容量，再判断下次传送是否需要拨号。 |
| [DNS 消息记录](../web/course-v3/section-2/index.html#dns-cache-lab) · [蜂窝切换](../web/course-v3/section-2/index.html#cell-phone-network) · [收播缓冲](../web/course-v3/section-2/index.html#stream-buffer-lab) · [云备份](../web/course-v3/section-2/index.html#cloud-backup) | 有效缓存省去哪一问一答？移动手机后哪条无线链路承载数据？第 4 秒播放结束时缓冲里还剩多少？工作文件更新到 v3 后，故障时能从 14:00 的备份取回哪个版本？ |

## 考纲、教学和题前依据

核对 Cambridge 9618 **2027–2029 Version 3** 印刷页 16–17 的两栏，以及本地 Version 2 对应页。官方章节为 **2 Communication / 2.1 Networks including the internet**。下表按左栏 15 项排列，右栏指定的对象、动作和条件写入对应行。沿用旧章的共享服务、断链、载波、地址和缓冲例，把需要学生预测的步骤放到给答案之前。[官方考纲](https://www.cambridgeinternational.org/Images/721397-2027-2029-syllabus.pdf#page=16) · [旧章与题源对照](section-2-source-review.md)

| 两栏要求 | 题前教到哪一步，怎样答 | 留给学生的判断 |
|---|---|---|
| 1. 联网的目的和收益 | [从八份文件到一份](../web/course-v3/section-2/index.html#why-network)，分别解释共享文件和打印机对更新次数、设备数量的影响。 | 用[答题页](../web/course-v3/section-2/index.html#network-scope-summary)说明一项资源及实际收益。另查 2023 M/J 12 Q1(a)。 |
| 2. LAN 与 WAN 的特征 | [校内到跨城](../web/course-v3/section-2/index.html#lan-wan-sites)，只换一条 Wi-Fi 链路再判范围；[总结](../web/course-v3/section-2/index.html#network-scope-summary)按地理跨度、线路所有权成对比较。 | [配送公司](../web/course-v3/section-2/index.html#paper-e2d01)写两组对照。 |
| 3. Client–server、P2P 的角色、利弊和选型 | [订柜请求与回送](../web/course-v3/section-2/index.html#server-requests)看谁保存并更新共享记录；[互换提供者](../web/course-v3/section-2/index.html#peer-roles)，[断开设备](../web/course-v3/section-2/index.html#service-outage)看哪份文件仍可取。[总结](../web/course-v3/section-2/index.html#service-models-summary)把管理、成本、可用性连回需求。 | [银行](../web/course-v3/section-2/index.html#paper-e011)辨认两端并说明工作，[多人游戏](../web/course-v3/section-2/index.html#multiplayer-game)从行为给理由；[集市](../web/course-v3/section-2/index.html#model-choice-transfer)为图片和库存分别选模型。 |
| 4. Thin 与 thick client | [同一测距任务](../web/course-v3/section-2/index.html#client-processing)追踪输入、运算、结果和断网后果；[总结](../web/course-v3/section-2/index.html#client-types-summary)示范“性质＋在此软件中的用途”。 | [阅卷系统](../web/course-v3/section-2/index.html#paper-e012)写两对；[洞穴测量](../web/course-v3/section-2/index.html#clients-transfer)判断强硬件运行远端应用时的角色。 |
| 5. Bus、star、mesh、hybrid 的布局、包路径、选型 | 从[共享总线](../web/course-v3/section-2/index.html#bus-path)沿线读到接收者，再逐跳画星形、全/部分网状、混合。[断链实验](../web/course-v3/section-2/index.html#topology-fault-lab)区分接入链路与备用路径；[设计](../web/course-v3/section-2/index.html#topology-design)和[总结](../web/course-v3/section-2/index.html#topology-paths-summary)把结构连到成本、扩展和故障影响。 | [设计公司](../web/course-v3/section-2/index.html#paper-e013)追路径，[大学](../web/course-v3/section-2/index.html#paper-e2d02)比较，[新教室](../web/course-v3/section-2/index.html#paper-ps2star)展开一项优势；[洪水监测](../web/course-v3/section-2/index.html#topology-transfer)只可加一条线，学生选线并画图。 |
| 6. 云计算、公有/私有及利弊 | [按需申请资源](../web/course-v3/section-2/index.html#cloud-resources)后按资源是否专属分类，分别[切断外网或服务](../web/course-v3/section-2/index.html#cloud-dependence)、核对[备份时点](../web/course-v3/section-2/index.html#cloud-backup)。[一般利弊](../web/course-v3/section-2/index.html#cloud-comparison-summary)与[部署选择](../web/course-v3/section-2/index.html#cloud-models-summary)分开复习。 | [餐厅](../web/course-v3/section-2/index.html#paper-e014)练习列点；[网课公司](../web/course-v3/section-2/index.html#paper-ps2public)对比本地 LAN 的两项不足并展开，[员工存储](../web/course-v3/section-2/index.html#paper-ps2private)说明私有云优势；[出版社](../web/course-v3/section-2/index.html#cloud-transfer)处理异地托管和口令保护两个干扰条件。 |
| 7. 有线/无线的差异与实际影响，五类介质 | [铜、光纤](../web/course-v3/section-2/index.html#copper-and-fibre)沿载波追信号，[Wi-Fi](../web/course-v3/section-2/index.html#radio-wifi)、定向微波、卫星依次考虑移动、视距、覆盖和时延；[介质总结](../web/course-v3/section-2/index.html#transmission-media-summary)及[接入总结](../web/course-v3/section-2/index.html#wired-wireless-summary)示范从“介质＋机制”写到受益对象。 | [WAN](../web/course-v3/section-2/index.html#paper-e015)给两组介质与传输方式；[大学双接入](../web/course-v3/section-2/index.html#university-connections)解释为何同时提供两种接入；[隔岸医院](../web/course-v3/section-2/index.html#hospital-link-transfer)遇遮挡后须重新选路。 |
| 8. LAN 的 switch、server、NIC、WNIC、WAP、cables、bridge、repeater | [网卡](../web/course-v3/section-2/index.html#network-interfaces)、[无线网卡](../web/course-v3/section-2/index.html#wireless-interface)和[接入点](../web/course-v3/section-2/index.html#wireless-access-point)分别指认实物；[无线接入](../web/course-v3/section-2/index.html#radio-wifi)跟踪平板到有线服务器；[端口学习](../web/course-v3/section-2/index.html#switch-learning)分开读来源与目的 MAC；[网桥与中继器](../web/course-v3/section-2/index.html#bridge-repeater)分开处理帧和物理信号。[答题页](../web/course-v3/section-2/index.html#lan-hardware-summary)按设备动作组织答案。 | [学校设备表](../web/course-v3/section-2/index.html#paper-e2d03)写目的；[办公室](../web/course-v3/section-2/index.html#main-office-wiring)按全新数量和用途作图并描述 switch；[两间工作室](../web/course-v3/section-2/index.html#segment-transfer)选择过滤或再生。 |
| 9. 路由器的角色和工作过程 | [查下一跳](../web/course-v3/section-2/index.html#router-next-hop)改变目标网络，用目的 IP 查路由表，区别本地交换与跨网转发。 | [学校路由器](../web/course-v3/section-2/index.html#paper-e2d03)写检查对象、查表、转发；办公室图辨认互联网出口。 |
| 10. Ethernet 和 CSMA/CD | [帧结构](../web/course-v3/section-2/index.html#ethernet-frame)、共享半双工/交换式全双工先分开。[传播延迟](../web/course-v3/section-2/index.html#collision-sequence)解释两端为何都能听到空闲；[实验](../web/course-v3/section-2/index.html#collision-lab)改变起始时间和退避；[总结](../web/course-v3/section-2/index.html#ethernet-summary)区分 state 与 explain。 | [公司 LAN](../web/course-v3/section-2/index.html#paper-e016)给 Ethernet 特征，[共享信道](../web/course-v3/section-2/index.html#paper-e017)给三项动作；[录音室](../web/course-v3/section-2/index.html#studio-traffic)判断同时重试的后果和另一条链路是否需要 CSMA/CD。 |
| 11. Bit streaming、实时/点播、码率和宽带速度 | [收与播](../web/course-v3/section-2/index.html#bit-streaming)、[两种方法](../web/course-v3/section-2/index.html#streaming-methods-summary)、[媒体服务器](../web/course-v3/section-2/index.html#real-time-chain)先建立路径。随后[带单位算储量](../web/course-v3/section-2/index.html#buffer-balance)，改变到达率、播放率与来源，在[总结](../web/course-v3/section-2/index.html#stream-rates-summary)写出连续播放的条件。 | [门铃](../web/course-v3/section-2/index.html#paper-s24-stream)写定义及两组差异，[会议](../web/course-v3/section-2/index.html#paper-e018)描述完整过程；[直播解说](../web/course-v3/section-2/index.html#commentary-transfer)独立换算 kB/s、求耗尽时间并提出可持续的调整。 |
| 12. Internet 与 WWW | [同一连接上的几项服务](../web/course-v3/section-2/index.html#internet-and-web)，[总结](../web/course-v3/section-2/index.html#internet-web-summary)用邮件应用和网页邮件区分基础设施、服务及协议。 | [博物馆](../web/course-v3/section-2/index.html#service-evidence)用“网页失败但远端文件传输成功”判断能推断什么。 |
| 13. Modems、PSTN、dedicated lines、cell phone network | [调制与解调](../web/course-v3/section-2/index.html#modem-pstn)用波形读出比特；[电话交换](../web/course-v3/section-2/index.html#pstn-circuit)先拨通诊所，再挂机并拨号接入 ISP。让学生区分保留的本地用户线和每次呼叫临时接通的电路；[同图对照](../web/course-v3/section-2/index.html#dedicated-lines)比较专线与拨号电路在拨号、通话、静默及挂机时的状态；[容量算例](../web/course-v3/section-2/index.html#dedicated-line-capacity)比较共享宽带和专线，[固定接入总结](../web/course-v3/section-2/index.html#fixed-access-summary)练习写出容量保留多久；[蜂窝切换](../web/course-v3/section-2/index.html#cell-phone-network)把手机、基站、运营商串起来。[接入选择](../web/course-v3/section-2/index.html#cell-access-summary)把固定容量和移动覆盖连到情境。 | [PSTN](../web/course-v3/section-2/index.html#telephone-paper)、[会议线路](../web/course-v3/section-2/index.html#conference-lines-paper)、[司机](../web/course-v3/section-2/index.html#phone-paper)练正式措辞；[节庆转播](../web/course-v3/section-2/index.html#festival-access)用保证速率和隧道盲区选择两条链路。 |
| 14. IP 传输、地址与接口关联、IPv4/IPv6、子网、公私与安全、动静 | [包的来回](../web/course-v3/section-2/index.html#ip-interface)先分接口、源、最终目的和下一跳。[格式](../web/course-v3/section-2/index.html#ip-format-summary)数位数并处理零组；[子网](../web/course-v3/section-2/index.html#subnet-next-hop)变更地址和前缀，[总结](../web/course-v3/section-2/index.html#subnet-summary)解释性能、管理与边界过滤。[四类地址](../web/course-v3/section-2/index.html#address-types-summary)按路由范围与分配方式分两轴，公网可达性还取决于路由和访问规则。 | [服务器地址](../web/course-v3/section-2/index.html#server-address-paper)、[非法地址](../web/course-v3/section-2/index.html#address-check-paper)、[子网理由](../web/course-v3/section-2/index.html#segments-paper)、[地址表](../web/course-v3/section-2/index.html#address-types-paper)分别作答；[诊所](../web/course-v3/section-2/index.html#clinic-addresses)要选首跳、限制访客并解释两日租得同一值。 |
| 15. URL 定位资源和 DNS 的角色 | [拆 URL](../web/course-v3/section-2/index.html#url-parts)只换 path；[解析](../web/course-v3/section-2/index.html#dns-resolution)按发送方、数据、接收方走到页面显示；[实验](../web/course-v3/section-2/index.html#dns-cache-lab)分别改变缓存、DNS 和网页服务状态。[答题页](../web/course-v3/section-2/index.html#url-dns-summary)区分地址响应与资源响应。 | [浏览器](../web/course-v3/section-2/index.html#browser-paper)写出检索步骤；[第二张地图](../web/course-v3/section-2/index.html#resource-transfer)解释同主机换路径时仍可能收到找不到资源的响应。 |

末题[潮位站](../web/course-v3/section-2/index.html#tide-station)把卫星链路、本机回放、DNS 缓存和直播缓冲放入一个新的断网情境。学生分别解释岸上和站内还能做什么。

## 查卷范围与选题

逐卷核对 2023–2025 年 5/6 月和 10/11 月 **Paper 1 的 11、12、13 全部 18 份 QP 与对应 18 份 MS**。下表给出备课题位（省略 9618），供复核综合题中的小问。

| 考季 | 11 | 12 | 13 |
|---|---|---|---|
| 2023 M/J | 4(d) 监控情境内的地址、子网 | 1(a–e) 联网、LAN、画图、Ethernet、厚客户端 | 2(a–e) WAN、mesh、薄客户端、有线/无线并用、子网 |
| 2023 O/N | 2(a–d) 路由器、硬件、公有云不足、star 优势 | 7(a–d) 寻址、画图及传输、子网、冲突、类型；6(a) 为音乐会压缩交叉 | 3(a)(i–ii) 跨国网课及与本地 LAN 比较 |
| 2024 M/J | 2(e) 门铃串流；5(a) 银行；8(a–b) 拓扑、地址 | 3(b–c) 阅卷、路由器、PSTN；2(d)(iii) 是专线下的压缩交叉 | 5(a–d) 私有云、星形路径、碰撞处理与限制、static/private |
| 2024 O/N | 未见直接小问；4(b) 电邮交作业主考压缩 | 未见直接小问；3(b) 主考显示接口，4(c) 主考加密 | 9(a–d) WAN、非铜介质、会议、路由器地址与子网 |
| 2025 M/J | 2(a–c) 会议、压缩取舍、modem 与专线 | 6(a–e) 多城市配送、蜂窝、地址、办公室作图与交换机 | 3(c) 多人游戏中解释 client-server |
| 2025 O/N | 7(a–c) 地址类型与有效性、网页检索 | 5(a–d) LAN、星形路径、总线冲突；8(a) 餐厅云计算 | 2(a) 位数表中两行是 IPv4/IPv6；4(a–b) 无线利弊 |

另筛查同期 Paper 2 的 21、22、23 全部 18 份 QP。2023 O/N 三个变式的 Q8 都使用网络编程情境，22 用目的 ID 范围与输出端口的路由表；题目按程序或伪代码给分，未并入本章理论真题。

### 课堂真题定位与给分限制

沿用旧版已核验的 **15 组、60 分**，新增 **9 组、34 分**。其中 2023 O/N 12 Q7 的三个地址小问分到三个题前条件不同的教学段。读表时 Q/M 是 QP/MS 的印刷页码。题目按钮保留相应原图，英文讲评和范答为教师撰写。[原 15 组的逐题题号、分值、Q/M 页及覆盖限制](section-2-source-review.md#exact-selected-assessment-scope)

| 新增题（卷、题号） | 分值 · Q/M 页 | 作答要求 |
|---|---|---|
| 2023 M/J 13 2(d) | 4 · 4/4 | **Explain** 同时提供两种连接怎样让学生受益，写出设备、位置或用途的具体影响。 |
| 2023 O/N 11 2(d) | 2 · 5/5 | **Explain** 星形相对总线的一项优势，1 分给优势，1 分给对应展开。 |
| 2023 O/N 13 3(a)(i–ii) | 2+4 · 4/4 | **Explain / Describe** 网课为何用公有云；两项相对 LAN 的不足，每项最多 2 分。 |
| 2024 M/J 13 5(a)(i–ii) | 1+3 · 10/6 | **Define / Describe** 先说明公司专用，再解释控制备份、安全或定制的好处。 |
| 2024 M/J 11 2(e)(i–ii) | 1+2 · 5/4 | **State / Give** 连续有序的比特传输，再给两组实时与点播差异。 |
| 2025 M/J 13 3(c) | 4 · 7/7 | **Explain** 已给模型，理由从游戏中找。浏览器请求、保存/更新玩家状态、回送结果各有具体动作。 |
| 2025 M/J 12 6(d–e) | 4+3 · 12/11 | **Draw / Describe** 按数量和标签画四台电脑、服务器、两台打印机、中心和互联网出口，再描述交换机。MS 接受几种打印机和出口接法。 |
| 2025 M/J 11 2(c) | 2 · 5/5 | **State** 每种硬件 1 分，分别说信号转换、私有直连对传输的作用。 |
| 2025 O/N 11 7(b) | 2 · 12/11 | **Justify** 单圈 Invalid 得 0 分。分别用 IPv4 数值上限、IPv6 格式排除两者。 |

**直接题缺口。** 在这六个考季未找到直接要求按约束在 P2P 与 client-server 之间选型、判断混合拓扑指定断链后的路径、按速率计算缓冲余量、诊断 DNS 缓存与服务分别失效的 Paper 1 小问。上述动作分别由集市、洪水监测、直播解说和第二张地图检查。公共/私有云的应用、有线与无线并用的理由、厚客户端特征均有真题证据。课堂题量只表示选题范围。

## 正式课程入口

[第 2 章](../web/course-v3/section-2/index.html)的 **Contents** 提供章内目录、课程总目录及前后章链接。Lessons 007–014、旧章的八个 unit 地址和六个早期课时地址均有对应入口。含已知知识点、实验或原题书签的链接会定位到相应页面。早期 009 和 011 各包含两个后继主题，从课时首页打开时可选择主题。[旧书签回归](../scripts/course-v3-section2-redirects.test.mjs)

正式目录随附 10 张教学图与 67 张原题、评分方案裁图。九组增补题可在[题源记录](../scripts/course-v3-section2-deck-extra-paper-sources.json)核对卷号、页码、裁图坐标和文件指纹。课程 ZIP 可解压后从 `web/index.html` 进入本章。开卷时先显示题干，教师操作后才显示评分点和范答。

## 验收

- 正式课件从本地文件直接加载。运行 Section 2 课堂与模型测试 **59 项**（含正式课程清单、原卷和旧裁图身份校验），旧链接回归 **3 项**，发布来源检查 **3 项**；[整章 Chrome 验收](../scripts/course-v3-section2-presentation.test.mjs) **7 项**、[交换机、碰撞及缓冲专项](../scripts/active-section2-mechanisms.test.mjs) **1 项**。上述 73 项均通过，无跳过。审核说明中的课件书签及本地文件链接也已核对。
- 1280×720 下分别用底栏主按钮和右方向键走完 **121 页、205 个主屏步骤**。独立题初次进入时只显示题干；可打开原题，教师依次触发评分点和范答，离页返回后答案收起。390×844 下检查全章，较长页面可纵向滚动，无页面横向溢出。
- 在有窗口的桌面 Chrome 实查三处。校园第 4 步只显示断点，第 5 步点亮 A 经 WAP、交换机至打印机的三段链路。交换机第一次泛洪时 P2/P3 同亮，B 回复时只亮 P1，再发给 B 时表中的 B 与 P3 及其出线同步高亮。碰撞实验中，A 的信号前沿尚在途中时 B 可侦听到空闲并开始发送；延迟到信号抵达后，B 等待。两种尺寸均目检了端口、方向、图例与六张实物上的编号。
- 从首页 **Contents** 可找 [Why connect devices to a network?](../web/course-v3/section-2/index.html#why-network)、[Copper cable and fibre-optic cable](../web/course-v3/section-2/index.html#copper-and-fibre) 和 [Internet and WWW compared](../web/course-v3/section-2/index.html#internet-web-summary)；总结筛选可直达全部 19 页。Chrome 全屏进入和退出均通过。
- 复位核验举例：混合网络切断 S1–S2 后走 A → S1 → S3 → S2 → B，切断 A–S1 则无路。缓冲初值 8 Mbit、每秒入 2 出 4，第 4 秒正好播完且余 0，第 5 秒停播缓冲。目的地址 .140 对源 .70 在 /26 下走网关，改 /24 变本地。DNS 失效时，有效缓存仍可让请求到达工作的网页服务。这七个实验均回到初始设置。
- 以上记录来自浏览器验收。学习效果与真实教室后排的可读性留待试教。
