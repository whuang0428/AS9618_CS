/* Pair observed screens with their teaching segments. All files load via file://. */
window.guide = (() => {
  const {pages, review, objectives, entries} = window.teacherCourse;
  const chapters = [
    null, ['信息表示','Information representation'], ['通信','Communication'], ['硬件','Hardware'],
    ['处理器基础','Processor fundamentals'], ['系统软件','System software'],
    ['安全、隐私与数据完整性','Security, privacy and data integrity'],
    ['伦理与所有权','Ethics and ownership'], ['数据库','Databases'], ['综合复习','Paper 1 review']
  ];
  const names = [null,
    '位、容量与单位','进制、编码与有符号数','二进制运算与溢出','字符编码','位图与向量图','声音与压缩',
    '网络、服务与客户端','网络拓扑与选路','云计算','传输介质','局域网设备与以太网','流媒体与缓冲','互联网与接入方式','IP 地址、子网与 DNS',
    '系统构成与嵌入式设备','输入、输出与存储设备','缓冲区与主存','监测与控制','逻辑门','逻辑表达式与电路',
    '处理器、寄存器与总线','性能与接口','取指与执行','中断','汇编与符号表','寻址和指令追踪','移位和位掩码',
    '操作系统如何管理资源','实用程序与程序库','汇编、编译与解释','翻译方式与 Java','开发环境和调试',
    '安全、隐私与完整性','身份认证与系统防护','威胁及风险控制','加密与访问权限','输入与传输校验',
    '职业道德与专业组织','伦理决策和后果','版权与软件许可','人工智能的应用与影响',
    '文件、键与关系','规范化到第三范式','数据库管理系统','认识 DDL 与 DML','用 SQL 定义表','SQL 查询与数据维护','Paper 1 跨章诊断'
  ];
  const lessons = names.map((name,l) => {
    if (!l) return null;
    const list=pages.filter(p=>p.l===l);
    return {l,name,s:l===48?9:list[0].s,entry:l===48?'web/course-v3/lesson-048/index.html':entries[l-1],pages:list,segments:[]};
  });
  const segments = window.teacherSegments.map(([l,id,title,goal,prep,lead,steps,ask,expect,follow,trap,test,answer,stop,work],index)=>{
    const seg={l,id,title,goal,prep,lead,steps,ask,expect,follow,trap,test,answer,stop,work,index,pages:[],questions:[]};
    const lesson=lessons[l];
    lesson.segments.push(seg);
    seg.s=lesson.s;
    seg.part=lesson.segments.length;
    if(l===48) seg.questions=review.filter(q=>q.s===seg.part);
    return seg;
  });
  const findings = window.teacherFindings.concat([
    [1,'scan-mode-transfer','P2','第 65 页要求算像素总位数。第 62 页已示范 8 × 2，第 63 页已计算网格大小，正式目标只挂在第 68 页以后。','依照登记顺序会误判题前完全没有计算示例。','把两项先修证据写入教学映射。第 65 页只考位数，字节和文件头仍放到第 68–69 页。','独立算出两种模式各 1024 bit，并能说明细节与灰阶的取舍。'],
    [2,'segments-paper','P2','E020 的三个小题共用了整组目标。第 103 页只考地址格式，第 109 页只问子网用途，第 113 页才考两组地址类型。','审核可能错误地把第 103 页判为提前考试。','教师索引按小题分配目标与命令词，保留原题号和各小题分值。','三处依次显示 2、4、4 分，目标分别对应格式、子网、地址类别。'],
    [6,'virus-and-spyware','P1','Sality 历史截图的来源记录未能确认公开再分发许可。','打包或公开传播时可能缺少可核验的授权依据。','保全原始来源记录。发布前取得授权或使用自制示意记录并清楚标注。','点击图注能核对作者、来源、使用条件和替代文本。']
  ]);

    // Thresholds start a review. They cannot establish a teaching fault.
    const advice={
      '投屏图中小字':['后排可能辨不清局部标注。','投影时先放大关键部分，图例同时用形状和文字区分。','后排能准确读出最小标签并指出对应位置。'],
      '文字或读数密集':['学生可能同时抄录和听讲。','先遮挡解释，按同一比较维度逐项揭示，保留英文术语。','学生能脱离原句解释本页的主要判断。'],
      '长演示':['连续推进容易丢失中间状态。','把过程拆成若干可暂停的观察任务，先预测再推进。','学生能从中间状态接续，并能退回核对。'],
      '窄屏长内容':['手机上条件和结果可能相隔数屏。','在窄屏实机上检查顺序、局部滚动和键盘焦点。','能找到全部控件、读完数据并返回题干。'],
      '投屏局部高度':['局部容器可能需要滚动。','确认滚动提示是否可见，必要时分步呈现内容。','在 1280×720 下可读完整题干、数据和结论。']
    };

  // These are prompts for the teacher, separate from observed defects.
  function answerAdvice(command) {
    if(/Justify|Recommend|Evaluate/.test(command))return '作出选择，引用情境中的约束，用具体后果支持判断。若要求评价，补出限制与取舍。';
    if(/Draw|Construct/.test(command))return '先列必需的对象和连接，再补标签。对照输入、输出或关系基数检查图是否完整。';
    if(/Calculate|Subtract|Estimate/.test(command))return '列明位宽或单位，保留中间步骤，最后核对符号、量级与题目要求。';
    if(/Trace|Predict|Show/.test(command))return '先记录初态，逐行写出条件、变化和最终结果。不要用最终结果倒推过程。';
    if(/Compare/.test(command))return '沿同一个维度成对作答。用同一情境说明两者为何相同或不同。';
    if(/Explain/.test(command))return '把原因与结果连起来。让学生给出题目里使该结果成立的具体条件。';
    if(/Describe/.test(command))return '用完整句说明特征或发生的过程，写清谁执行了什么操作。';
    if(/Define/.test(command))return '说明所属类别和区别特征，再用反例检验定义是否过宽。';
    if(/Normalise/.test(command))return '列出依赖、主键和外键。尝试用拆开的表还原一条记录。';
    if(/Write|Create|Update/.test(command))return '按要求的格式完成产物，再换一组输入或选一条记录检验。';
    if(/Complete|Classify|Tick/.test(command))return '逐格核对题干、行列和单位。用一个反例检查容易混淆的选项。';
    return '按题干要求的数量写出不同要点。先准确写出英文名称，再口头说明理由。';
  }
  function reviewGuide(p) {
    if(p.question)return [p.question.command+' · 先独立作答',answerAdvice(p.question.command)];
    if(p.n===1)return ['导入与先修','让学生从标题或插图提出可验证的问题。在首次使用前，解释最关键的一个英文术语。'];
    if(p.summary)return ['同维度回忆表','遮住结论。让学生先补一个术语或条件，再用反例检查能否区分相近概念。'];
    if(p.media.includes('音频'))return ['试听与波形','先试听，再对照相同时间尺度的波形。要求用读数说明听觉判断的依据。'];
    if(p.s===8&&p.l>=45)return ['语句与数据表','区分演示数据和工作台当前数据。先写预期列名或受影响的行，再读结果。'];
    if(p.s===7&&p.l<41)return ['情境材料与决策','把事实、相关方与可能后果分开。只改变一条条件，让学生重新判断并说明原因。'];
    if(p.steps.length>1||p.media.includes('可调参数'))return ['分步操作与状态对照','标出初始条件。在关键变化前暂停，请学生写下预测。回退核实，只改一个条件再试。'];
    if(p.media.includes('图片'))return ['实物或界面辨认','先隐藏图注。请学生指出与问题有关的部件或操作位置，再说出功能和限制。'];
    if(p.media.includes('代码'))return ['程序与追踪表','圈出一条关键语句，先预测对数据或控制流程的影响，再用具体输入核对。'];
    if(p.media.includes('表格'))return ['表格对照','先读行列的含义与单位，再用同一行的证据支持结论。若讲工作原理，补一次操作示范。'];
    if(p.media.includes('矢量图')||p.media.includes('画布'))return ['结构与关系','让学生指认关键部件，解释一处连接或读数的含义。去掉单纯为串联定义而画的箭头。'];
    return ['实例与概念','先展示一个具体实例，学生说出可观察的特征后再给术语。检查能否识别反例。'];
  }
  // Keep the original evidence for comparison. These notes describe the current lesson.
  const changes = {
    "1/minimum-width": "先配对 0–3 与四种两位模式，再要求判断 33 种状态所需位数。",
    "1/hex-colour-values": "两块样色按 RGB 对齐，标出 A0 与 00。先指出唯一变化的通道再解释色差。",
    "1/twos-wrap": "圆环前增加 1111 + 0001 四列进位，最后把最高位进位与四位寄存器分开显示。",
    "1/paper-x04": "窄屏按字符重排作答栏，保留字段名、三个空格和原卷放大入口。",
    "1/compression-by-medium": "座位示例后换成 80 棵树的地图。先提问，再显示共享形状与单独位置的做法。",
    "1/photo-preview": "同一叶片并排看原图、处理结果、局部及放大 30 倍的像素差。灰度表和容量另作纸笔例子。",
    "1/scan-mode-transfer": "第 62、63 页已有采样与像素教学。两页已写入 S1.08.A04，先检查位数再换字节。",
    "2/client-processing": "第 2 步断开连接并暂停，第 3 步才揭晓处理结果。",
    "2/topology-transfer": "放大范答拓扑，用虚线区分新增 A–Y，先让学生沿原图指路。",
    "2/topology-paths-summary": "四幅拓扑小图配合比较表。指定故障后让学生指出仍连通的端点。",
    "2/cloud-backup": "先看故障时间和备份版本，写出恢复结果后再向前一步。",
    "2/ethernet-frame": "先展示简化帧，分段定位目的地址、源地址、载荷和校验字段。",
    "2/stream-buffer-lab": "按整秒比较缓冲存量与消耗，把本秒播放情况和下秒风险分开判断。",
    "2/segments-paper": "E020 三处按原分题登记命令词、目标和 2、4、4 分，保留同一来源编号。",
    "3/why-hardware": "目录可前往课程总览、通信或处理器。另列出实物照片的作者、来源及改动。",
    "3/touchscreen": "同一触点并列对照电容网格和电阻屏剖面，按检测到的变化解释输入。",
    "3/flash-operation": "从 USB 板上芯片定位开始，再类比 SSD。分 9 步观察页、块、读写与断电。",
    "3/sensors": "四幅现场示意先标被测对象，再与传感器和用途配对。",
    "3/feedback-rule": "逐行揭晓输出。下一行先读上一次状态，再判断是否切换。",
    "3/paper-e028": "NOT 与 AND 的运用登记到 E028。单门真值表另列纸笔题。",
    "4/fetch-cycle": "选地址 1，译码后保留 PC=2、CIR=ADD 5、ACC=18，直接翻页核对。",
    "4/execute-cycle": "地址 1 沿用已译码的 ADD 5。地址 0、重新载入和复位从 LDD 4 开始。可跳至 STO 6 核对写回前后的区别。",
    "4/cpu-components": "先区分存放与计算，再看加载 18，最后归纳各部件怎样合作得到 42。",
    "4/bus-width": "明示一次传输的位数与可寻址位置数。两项计算分别说明单位。",
    "4/interrupt-summary": "沿两个判断框分别追踪无可处理中断和有更高优先级请求的路径。窄屏先看流程图，再对照表格说明何时恢复现场。",
    "4/two-pass-assembler": "第 9 步 Recall 暂停默写符号表。第二遍分栏核对地址与数据。",
    "4/addressing-summary": "逐行找操作数或跳转目标。对照 LDD 300 与 LDI 310，说明两者都读到 18 时各要访问几次数据存储器。",
    "4/indexed-search": "分段定位比较，记录 IX、有效地址和匹配结果，按实际执行顺序追踪。",
    "4/arithmetic-io-instructions": "分四步辨认内存操作数、立即数和字符端口，按执行效果分类。",
    "4/build-mask": "四组运算从同一字节开始。先填高亮位，再补齐其余七位，最后核对置位、清零、翻转和测试的结果。",
    "4/bit-operands": "对照 15 和 #15，先分别写出地址 15 中的字节和立即数，再逐列核对掩码运算。",
    "4/device-lights": "沿 b1 和 b0 找到对应的灯。比较修改 ACC 前后与执行 STO 900 后的灯光状态。",
    "4/interlock": "并排跟踪开盖和合盖两条路径。在 JPE DONE 处预测跳转，再找出哪条路径重新读取端口并写回。",
    "5/os-management-summary": "先读任务列，口答动作和效果后逐行展开。",
    "5/utility-analysis": "容量条呈现 70、25、5 GB，另一图标出故障扇区。让学生说明两种工具的作用对象。",
    "5/program-libraries": "用 81 cm² 正方形引出未知边长，先看返回 9，再看绘制。",
    "5/library-selection": "先给接口与格式要求，比较 SaveDraft 和 WritePNG 后再展开选择。",
    "5/translator-choice-summary": "同一需求下横向比较两条翻译路线，要求各给一个合适场景。",
    "5/ide-workspace": "高亮赋值行与对应的 Cost 值。窄屏也可在同一屏核对 6。",
    "5/debugger-workbench": "可直达第一次和复测的断点。区分执行前 Cost 为 0 与单步后的 6 或 12。",
    "6/password-authentication": "在模拟登录界面比较两次预设记录，先判身份，再判能否修改。",
    "6/biometric-match": "从 NIST 指纹样本定位采样区域，再读简化匹配结果。",
    "6/signature-summary": "以同一份装货通知串联签署、接收、摘要比较与验证。",
    "6/firewall-rules": "先按规则预测收件结果，再查收件计数与局部图。",
    "6/phishing-pharming": "并排对照两次离线浏览记录，区分入口、名称与实际到达的位置。",
    "6/check-digit": "先给四个数据位。到核验阶段再读完整标签，比较相同前缀的两条记录。",
    "6/block-parity-check": "可跳至行、列检查，保留逐位核算和交叉定位。纠正后复算。",
    "6/data-methods-summary": "按保护对象组织表格。先配对对象与措施，再解释效果。",
    "6/virus-and-spyware": "正式课件改用本地自绘的模拟扫描记录。旧截图已归档并移出工作区，两种学生包均未收录。",
    "7/professional-ethics": "在目录打开阅读与打印版。第 038–041 课从新版演示生成，保留练习、中文提示和旧锚点。",
    "7/professional-duties": "先读主管要求并写回应，再逐项核对证据和后果。",
    "7/record-error": "用虚构预约界面对照所选编号和显示记录，说明谁受到影响。",
    "7/free-software": "报价和四项行为先出现。判定自由与价格后再揭晓源代码条件。",
    "7/training": "分开标注训练、带答案的独立测试以及尚无核对结果的输入。",
    "7/translation": "可切换词语局部与完整站牌。核对 OCR 漏字后再试听输出。",
    "7/speech": "语音命令的结果显示车站平面图。区分识别文字、执行命令和显示地图。",
    "7/faces": "同一示意人物先定位再比较特征，允许找不到匹配。简化规则仅用于说明概念。",
    "8/flat-file": "先比较 201、202，再展开八行，切换 Asha 与 Ben 追踪邮箱。带星号的三行不在起始库中。",
    "8/library-er": "按业务规则逐条画线，核对实际主外键和值。画完选 Card，用 MemberID 同时作主键、外键解释两端单线。",
    "8/second-nf": "先移走商品和现价，再移走订单的顾客资料。用两张订单买同一款笔的数量差异检查 Qty 为什么留下。",
    "8/nf-journey": "固定订单 501 逐步核对拆分前后值，可用 Whole journey 回顾全过程。",
    "8/judge-3nf": "每次给一张表和业务规则。先选首个违反的范式或 None，再展开理由。",
    "8/rights-lab": "第 73 页先在纸上预测。用第 75 页已恢复的练习库测试权限，完成后再从同一备份恢复，核对原始授权与借阅 203。",
    "8/build": "对照 librarybuild 的三个阶段，先检查空库，再建五张空表，最后载入并运行初始记录。已有进度时只走纸面。",
    "8/aggregates": "逐行更新和、计数与平均。停在 204 的费用 0，比较金额不变时分母如何从 3 变成 4。",
    "8/null-aggregate": "在单独的 Task 纸表试 NULL 和 0。三行不变，有值记录由两项变三项，均值由 3 变 2。",
    "8/combine-trace": "切换 FALSE、TRUE，分别追到四列输出。选 Equal totals 只改纸面费用，合计相同再按会员号升序。",
    "8/comma": "在配对表逐项核对会员号，再筛选 8A。省略匹配条件后，请学生数出多出的六对错误组合。",
    "8/join-summary": "先核对 ON 和 WHERE 中的会员号，再看借阅清单。Chen 被组别条件排除，Dara 没有配对行。",
    "8/review": "先用起始数据解释 Asha 的未还借阅，再写双表查询。分两步核对记录与 SQL，按课号选练习或回看末尾四组题。",
    "4/indexed-register-flow": "保留逐寄存器传送，在阶段跳转处预测下一个读数。",
    "5/interpreter-loop": "保留两条循环路径，对照三个 Test 跳转点，先填执行次数。",
    "6/block-parity-build": "每次只看一行或一列。跳到列校验前，先算出最后的奇偶校验字节。",
    "8/atomic": "保留分拆前后的字段值。分 4 步对照单个订单的明细行，逐行核对复合键。"
};
  const bySlide = new Map();
  for(const p of pages) {
    bySlide.set(p.s+'/'+p.id,p);
    p.href='../web/course-v3/section-'+p.s+'/index.html#'+p.id;
    p.change=changes[p.s+'/'+p.id];
    p.findings=findings.filter(f=>f[0]===p.s&&f[1]===p.id);
    p.type=p.question?(p.question.images.length?'真题':'自拟题'):p.summary?'知识总结':p.n===1?'章首页':p.steps.length>1?'分步演示':'讲解';
    p.flags=[];
    if(p.small && p.small < 12) p.flags.push('投屏图中小字');
    if(!p.question && p.words>=150) p.flags.push('文字或读数密集');
    if(p.steps.length>=12) p.flags.push('长演示');
    if(p.mobileScroll>=300) p.flags.push('窄屏长内容');
    if(p.scroll>6) p.flags.push('投屏局部高度');
    p.reviewTips=p.flags.map(name=>[name,...advice[name]]);
  }
  for(const p of pages)p.guidance=reviewGuide(p);
  for(const lesson of lessons.slice(1,48)){
    let current=lesson.segments[0];
    for(const p of lesson.pages){
      current=lesson.segments.find(seg=>seg.id===p.id)||current;
      current.pages.push(p);
      if(p.question) current.questions.push(p);
      p.seg=current;
    }
  }
  // Keep the handwritten notes separate from the generated English slide snapshot.
  for (const seg of segments) {
    const {l,s,part}=seg;
    const chapter=window.teacherNotes[l===48?48:s];
    // Lesson 048 is one continuous document with eight units and a shared summary.
    const entries=l===48 ? [
      {id:'unit-'+part, title:chapters[part][1], label:'单元 '+part, type:'复习讲解', href:'../'+lessons[l].entry+'#unit-'+part},
      {id:'summary-'+part, title:chapters[part][1], label:'小结 '+part, type:'全课总结', href:'../'+lessons[l].entry+'#summary', summary:true}
    ] : seg.pages.filter(p=>!p.question && p.n>1);
    seg.notes=entries.map(page=>({page, note:chapter?.[page.id]}));
  }
  // Keep the project's original evidence distinct from supplemental teacher evidence.
  const goals=Object.entries(objectives).map(([id,description])=>{
    const s=Number(id[1]);
    const linked=pages.filter(p=>p.goals.includes(id));
    const teaching=linked.filter(p=>!p.question);
    const tasks=linked.filter(p=>p.question);
    const check=window.teacherChecks[id];
    const related=check?.[0] && (pages.find(p=>p.s===s && p.question?.code===check[0])||review.find(q=>q.id===check[0]));
    return {id,s,description,teaching,tasks,check,related};
  });
  return {pages,review,lessons,segments,chapters,goals,findings,bySlide,answerAdvice};
})();
