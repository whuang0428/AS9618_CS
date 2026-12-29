import {writeFile,readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {esc,head} from './render.mjs';
import {folder} from './routes.mjs';
import {evidence,reviewNotes} from './author/evidence.mjs';
const zh={9:'算法设计与问题解决',10:'数据类型与结构',11:'编程',12:'软件开发',93:'Paper 2 综合复习'};
const tag=n=>n===93?'093':String(n).padStart(2,'0');
const brief={
  9:'Pick out the data a task needs. Design a decision, trace a loop and turn a specification into pseudocode.',
  10:'Choose a data structure. Search and sort records, process a file and trace each pointer update.',
  11:'Build a program from a brief. Choose the loop, process strings and track what changes across a call.',
  12:'Read a structure chart, trace a state change and test your code against the original requirements.',
  93:'Practise design, data structures, subroutines and testing. Finish with two combined exam tasks.'
};
const starters={
  9:['Check a condition','SeatsLeft ← 8\nQuantity ← 0\nFits ← Quantity <= SeatsLeft','Does this test reject zero?'],
  10:['Trace an ascending sort','Index      1  2  3  4\nReading    6  2  6  1\nSensor     A  B  C  D','Which two rows swap first?'],
  11:['Trace a call','PROCEDURE Add(BYREF X:INTEGER)\n    X ← X + 3\nENDPROCEDURE\nDECLARE N : INTEGER\nN ← 5\nCALL Add(N)','What is the value of N now?'],
  12:['Test a rule','Allowed     1 to 6 inclusive\nCondition   N >= 1 AND N < 6\nTest data   0, 3, 6, 7','Which input exposes the fault?'],
  93:['Design a search','Index      1  2  3  4  5\nValue      8  3  5  3  1\nTarget     3','How can you keep the first match?']
};
const notes={
  9:'从订票信息中筛出决定是否有余位的字段。E067 换成邮件任务，逐项检查保留或舍弃的理由。讲评后切换 A、B 两场，分别测试总余位模型与分场模型，再独立绘制设备可租状态表。之后从条件、循环和流程图进入分解与细化。',
  10:'先检查能否读懂二维下标，再做 E077。查找要保留首次命中，排序时数值和编号要一起移动。E079B 要求独立写出带提前停止和缩界的排序过程。',
  11:'从声明、表达式和控制结构开始，再完成设计转换。E086 沿用第 053 课真题。编程时重点检查字符串位置、引用参数的写回与函数返回的位置。',
  12:'第 084 课先试订 7 张，询问经理后确定 1 至 6 的规则。跟着界面、程序和测试结果走完五阶段，再按周计划比较三种开发模型。结构图查模块和参数方向，状态图查事件、输出与下一个状态。先选测试数据并独立预测，再填测试计划。程序修改后用旧数据和新边界复测。',
  93:'按四类能力组织复习。E108 两问分别在第 089 课 E104 和第 064 课 E079B 出现过。E109 只评 (a)、(c)，保留 (b) 作为给定接口及原始插页。'
};
const probes={
  9:'第 049 课先限定为余位判断，3 张票、8 个余位时可接受。把任务改成计算总价，单价才成为必要字段。进入复合条件后再检查数量为 0 的情况。',
  10:'将 6、2、6、1 与标识 A、B、C、D 配对。按升序比较，首轮后数值为 2、6、1、6。相等值不交换，最终标识顺序 D、B、A、C。',
  11:'初值 5、增加 3。引用传参写回 8，值传参的调用者仍是 5。检查函数返回时并未直接显示结果。',
  12:'第 084 课测试 0、1、6、7，仅 6 失败。修正后四项均通过。上线改为 8 后，7 和 8 改为接受，9 仍拒绝。后续桩测试输入 0、3、6、7。恒真桩均接受，正式规则依次拒绝、接受、接受、拒绝。再把上限改成 8，检查原先 7 的测试预期也需要同步更新。',
  93:'质量为 1.9、2、5、5.1 时累计合格件数为 0、1、2、2。停车时长输入 2、1、0，费用先为 6，最后为 9。首个输入为 0 时应输出 0。'
};
const style=`
.hub{max-width:1220px;padding:32px var(--pad) 80px;margin:auto;line-height:1.55}
.hub header{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;border-bottom:1px solid var(--line);padding-bottom:22px}
.hub h1{font-size:clamp(34px,4.7vw,65px);max-width:19em;margin:32px 0 16px}
.hub h2{margin:1.3em 0 .7em;font-size:clamp(24px,2.5vw,35px)}
.hub p{font-size:18px;max-width:48em;margin:.6em 0 1em}
.hub nav{display:flex;flex-wrap:wrap;gap:1em}
.hub .row{display:grid;grid-template-columns:minmax(0,1.32fr) minmax(0,1fr);align-items:start;gap:4vw;border-top:1px solid var(--line);padding:28px 0}
.hub .row h2{margin:0 0 .4em}
.hub .starter{background:var(--ink);color:var(--paper);padding:1.25em;border-radius:10px}
.hub .starter figcaption{font-size:16px;color:var(--lime);font-weight:650}
.hub .starter pre{overflow:auto;font:clamp(14px,1.4vw,18px)/1.55 ui-monospace,Menlo,monospace}
.hub .starter p{margin:0;padding-top:.6em;border-top:1px solid #638078}
.hub .sections{margin:1.1em 0 2em;gap:.25em .9em}
.hub .sections a{padding:.5em 0}
.row .lead{font:600 15px ui-monospace,Menlo,monospace;text-transform:uppercase;margin-bottom:.7em;color:#476459}
.hub .go{display:inline-block;border-radius:7px;padding:9px 15px;background:var(--pine);color:white;text-decoration:none;font-weight:600}
.hub nav{align-items:center}
.hub .topics{list-style:none;padding:0;margin:1.2em 0}
.hub .topics li{border-top:1px solid var(--line);padding:.85em 0;display:grid;grid-template-columns:3em 1fr;gap:5px}
.hub details{margin:1em 0}
.hub summary{font-weight:650}
.hub .scroll{font-size:17px;margin:1em 0}
.hub .grid{min-width:750px}
.hub .grid td{overflow-wrap:anywhere}
.hub .grid a{display:inline-block;margin:0 6px 3px 0}
.hub .figures{display:flex;gap:1em 2em;flex-wrap:wrap}
.hub .figures b{font-size:1.5em;display:block}
.hub section,.hub details{scroll-margin-top:20px}
.hub .audit{border-left:4px solid var(--pine);padding:.3em 1em;background:#edf1e7}
.hub .audit p{font-size:16px}
.hub .choices{display:flex;flex-wrap:wrap;align-items:center;gap:.7em;margin:1em 0}
.hub .choices input,.hub .choices select{padding:.5em;border:1px solid var(--line);border-radius:5px;background:white;max-width:100%}
#supplements td:nth-child(3){min-width:16em;width:40%}
#supplements td:nth-child(2){white-space:nowrap}
#supplements .scroll{max-height:65vh}
#supplements thead{position:sticky;top:0;z-index:1}
@media(max-width:880px){.hub .row{grid-template-columns:minmax(0,1fr);gap:10px}.hub p{font-size:17px}.hub .starter{padding:.9em}}
@media print{.hub{padding:0}.hub .scroll,.hub .starter pre{overflow:visible}.hub .grid{min-width:0;font-size:8pt}.hub tr,.hub .starter{break-inside:avoid}.hub .starter,.hub .starter figcaption,.hub .grid th{color:black;background:white}}
`;
const shell=(title,lang,body)=>head(title,`<style>${style}</style>`).replace('lang="en"','lang="'+lang+'"')+`<body class="hub">${body}</body></html>`;
const jump=(to,title)=>`<a href="${esc(to)}">${esc(title)}</a>`;
const file=c=>folder(c.n)+'/index.html';
const pad=n=>String(n).padStart(3,'0');
function student(chapters){
  const rows=chapters.map(c=>{
    const [prompt,listing,question]=starters[c.n];
    const label=c.n===93?'Lesson 093':'Section '+tag(c.n)+' · Lessons '+pad(c.lessons[0].sequenceIndex)+'–'+pad(c.lessons.at(-1).sequenceIndex);
    return `<section id="s${c.n}" class="row">
      <div><div class="lead">${label}</div><h2>${esc(c.title)}</h2><p>${brief[c.n]}</p><nav><a class="go" href="${file(c)}">Open classroom</a>
      ${jump(folder(c.n)+'/checks.html','Written practice')}</nav>
      <details><summary>Choose a topic</summary><ul class="topics">${c.segments.map(s=>`<li><b>${pad(s.lesson)}</b>${jump(file(c)+'#'+s.slides[0].id,s.title)}</li>`).join('')}</ul></details></div>
      <figure class="starter"><figcaption>${esc(prompt)}</figcaption><pre tabindex="0">${esc(listing)}</pre><p>${esc(question)}</p></figure></section>`;
  }).join('');
  return shell('Paper 2','en',`<header><strong>AS Computer Science · 9618</strong><span>2027–2029 &nbsp; / &nbsp; Paper 2</span></header>
    <h1>Problem-solving and programming</h1>
    <p>Read the task and write your answer before opening the marking points. Use the arrow keys to step through a lesson and press C to choose a topic.</p>
    <nav class="sections">${chapters.map(c=>jump('#s'+c.n,c.n===93?'Lesson 093':'Section '+tag(c.n))).join('')}</nav>${rows}`);
}
function grid(headings,rows){
  return `<div class="scroll" tabindex="0"><table class="grid"><thead><tr>${headings.map(h=>'<th scope="col">'+h+'</th>').join('')}</tr></thead><tbody>${rows.map(r=>'<tr>'+r.map(s=>'<td>'+s+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`;
}
const span=(a,b)=>a===b?String(a):a+'–'+b;
const teacher=id=>'teacher/index.html#segment/'+id;
const phase=p=>({
  'walk':'分步演示','sequence':'分步示范','focus abstraction':'抽象模型','focus':'任务讲解','construction':'从题干写代码','experiment':'互动实验',
  'exam':'真题作答与讲评','independent':'独立检查'
}[p.kind]||p.phase);
const selected=c=>c.lessons.flatMap(l=>l.pastPaperQuestions);
const refs=q=>q.parts.map(p=>'9618/'+q.component+'/'+(q.series==='May/June'?'S':'W')+'/'+String(q.year).slice(-2)+' Q'+p.part);
const countLab=pages=>pages.filter(p=>p.kind==='experiment').length;
const total=(chapters,fn)=>chapters.reduce((sum,c)=>sum+fn(c),0);
const panel=(title,headers,rows)=>rows.length?
  `<details><summary>${title} · ${rows.length}</summary>${grid(headers,rows)}</details>`:'';

function scoreRows(n,parts){
  return Object.entries(evidence).filter(([id])=>id.startsWith('S'+n+'.')).flatMap(([id,points])=>{
    const count=[...parts.values()].filter(row=>row[4].split(' ').includes(id)).length;
    return points.map(({ref,en,zh})=>{
      const source=parts.get(ref);
      const key=jump('teacher/index.html#marking/'+encodeURIComponent(ref),ref);
      const cite=source?`${key}<br>${source[1]} 分 · MS p${source[3]}<br>${source[4].includes(' ')?'综合问':'单项标签'}`:'依据考纲编写';
      return [id+'<br>题库关联 '+count+' 问','<span lang="en">'+esc(en)+'</span>',esc(zh),cite];
    });
  });
}
function detail(c,requirements,parts){
  const {n,lessons,segments}=c;
  const questions=selected(c);
  const tasks=lessons.flatMap(l=>[...l.practice,...l.optionalPractice]);
  const links=(id,t)=>jump(file(c)+'#'+id,t);
  const goals=new Map(lessons.flatMap(l=>l.objectives));
  const rows=n===93?[]:[...goals].map(([id,body])=>{
    const req=id.split('.A')[0], units=segments.filter(s=>s.groups.some(g=>g.objectiveIds.includes(id)));
    const checks=tasks.filter(t=>t.objectiveIds.includes(id)), direct=questions.filter(q=>q.objectiveIds.includes(id));
    const practice=checks.map(q=>jump(folder(n)+'/checks.html#'+q.id,q.id)).join(' ');
    const paper=direct.map(q=>links(q.id.toLowerCase(),q.id)).join(' ')||'自拟任务核查';
    return [jump('teacher/index.html#goals/'+encodeURIComponent(id),id)+'<br>考纲 p'+requirements.get(req)[1],
      esc(body),units.map(s=>links(s.id,'p'+s.page+' '+s.title)).join(' '),practice,paper];
  });
  const lessonsTable=segments.map(s=>[
    links(s.id,pad(s.lesson)+' · '+span(s.page,s.endPage)),esc(s.title),
    s.slides.map((p,i)=>links(p.id,'p'+(s.page+i)+' '+(p.kind==='exam'?p.id.toUpperCase():phase(p)))).join(' '),
    jump(teacher(s.id),'教案')]);
  const papers=questions.map(q=>{
    const s=segments.find(s=>s.papers.includes(q.id));
    const pp=key=>[...new Set(q[key].extracts.map(e=>e.page))].join(', ');
    return [links(q.id.toLowerCase(),q.id)+'<br>'+esc(q.sourceRef),q.marks+' 分<br>'+esc(q.commandWord),
      'QP '+pp('qp')+'<br>MS '+pp('ms')+(q.inserts.length?'<br>Insert '+q.inserts.map(e=>e.page).join(', '):''),
      links(s.id,s.title)+'<br>'+esc(q.coverageNote||q.marking.join(' ')),jump(teacher(s.id),'讲评')];
  });
  const labs=c.groups.filter(g=>g.lab).map(g=>{
    const id=g.id+'--experiment',s=segments.find(s=>s.id===g.segment);
    const page=c.pages.findIndex(p=>p.id===id);
    const complete=c.support.find(p=>p.from===id);
    return [links(complete?.id||id,g.summary.title),page<0?'按需选用':(complete?'分步演示 p':'主线 p')+(page+1),links(s.id,s.title),jump(teacher(s.id),'教案')];
  });
  return `<section id="s${n}"><h2>${tag(n)} · ${zh[n]}</h2>
   <p>${notes[n]}</p><nav><a class="go" href="${file(c)}">英文预览</a>${jump('teacher/index.html#section/'+n,'中文教案')}${jump(folder(n)+'/checks.html','练习卷')}${jump('#top','回到总览')}</nav>
   <p><strong>课堂复算</strong>　${probes[n]}</p>
   ${panel('教学顺序与页码',['课号 · 主线页','教学段','学生入口','教师入口'],lessonsTable)}
   ${panel('考纲与细分目标',['目标','学生需要做到','关联教学段','配套练习','课堂真题关联'],rows)}
   ${panel('互动实验去向',['打开实验','位置','所在教学段','教师入口'],labs)}
   ${panel('课堂真题与讲评',['试卷','分值与命令词','印刷页码','关联教学段与考查范围','教师入口'],papers)}
   ${panel('答题提示与评分依据',['考纲要求','英文答题提示','中文讲评','评分登记'],scoreRows(n,parts))}
   </section>`;
}

// Pair the original projected page number with its stable bookmark, even after insertions.
async function readAudit(c){
  const source=await readFile(new URL('./author/audit'+c.n+'.tsv',import.meta.url),'utf8');
  const seen=new Set();
  return source.trimEnd().split(/\r?\n/).slice(1).map((row,i)=>{
    const [old,id,action,reason,extra]=row.split('\t');
    const idx=c.pages.findIndex(p=>p.id===id);
    if(idx<0||seen.has(id)||+old!==i+1||!['保留','精修','展开'].includes(action)||!reason||extra!==undefined)
      throw Error('Invalid classroom review '+c.n+' p'+old+' '+id);
    seen.add(id);
    const page=c.pages[idx];
    return {old,id,action,reason,current:idx+1,page,unit:c.segments.find(s=>s.id===page.group)};
  });
}
function classroomAudit(chapters){
  const audited=chapters.filter(c=>c.classroom),rows=audited.flatMap(c=>c.classroom);
  const count=action=>rows.filter(r=>r.action===action).length;
  const detail=audited.map(c=>{
    const entries=c.classroom.map(({old,id,action,reason,current,page,unit})=>[
      pad(page.lesson)+' · '+old,esc(action),esc(reason),
      jump(file(c)+'#'+id,'第 '+current+' 页 · '+page.title),
      jump(file(c)+'#'+unit.id,'第 '+span(unit.page,unit.endPage)+' 页')+' '+jump(teacher(page.group),'教案')
    ]);
    return panel('第 '+c.n+' 章 · 原 '+entries.length+' 页，现 '+c.pages.length+' 页',
      ['课号 · 原页','处理','判断依据与课堂检查','原书签对应页','完整教学段'],entries);
  }).join('');
  return `<section id="beginners"><h2>初学者逐页审查</h2>
  <p>第 9–12 章上轮审查了 ${rows.length} 页主线，保留 ${count('保留')} 页，精修 ${count('精修')} 页，展开 ${count('展开')} 页。新增的讲解和实验可从每行的完整教学段打开。第 093 课单独保留。</p>
  <nav>${jump('beginners.tsv','下载逐页审查表')}${jump('pages.tsv','查看全部新页码')}</nav>${detail}</section>`;
}
function extraAudit(chapters){
  const sections=chapters.filter(c=>c.n!==93);
  const rows=sections.flatMap(c=>c.supplements);
  const count=key=>rows.filter(r=>r.action===key).length;
  const details=sections.map(c=>{
    const items=c.supplements.map(r=>[
      pad(r.lesson)+' · '+r.old+'<br>'+esc(r.phase)+'<br>'+esc(r.title),r.action,esc(r.reason),
      jump(file(c)+'#'+r.target,r.current?'主线第 '+r.current+' 页':'打开补充页')+' '+jump(teacher(r.segment),'对应教案')
    ]);
    return panel('第 '+c.n+' 章 · '+zh[c.n]+' · 原补充页', ['课号 · 原序号及内容','处理','依据与课堂检查','整改后入口'],items);
  }).join('');
  return `<section id="supplements"><h2>补充材料逐页审查</h2>
    <p>逐页核对第 9–12 章原补充材料 ${rows.length} 页。主线吸收 ${count('主线')} 项，合并重复内容 ${count('合并')} 项，精修 ${count('精修')} 项，保留 ${count('保留')} 项。同一主线页可以承接多个要点。原序号按各章补充材料单独计数。第 093 课另行保留。</p>
    <nav>${jump('supplements.tsv','下载全部补充页去向')}${jump('pages.tsv','新版主线索引')}${jump('#top','回到总览')}</nav>
    <nav>${jump('section-9/index.html#s9-u02','分场余票')}${jump('section-10/index.html#booking-one-dimensional-choice--lookup','数组查表')}${jump('section-11/index.html#program-loop-equivalence','两种循环并排追踪')}${jump('section-12/index.html#develop-error-types--watch','单步调试')}</nav>
    <div class="choices" hidden><input type="search" aria-label="查找补充材料" placeholder="课号、英文术语或中文要点">
      <select aria-label="处理方式"><option value="">全部处理方式</option><option>主线</option><option>合并</option><option>精修</option><option>保留</option></select>
      <output aria-live="polite"></output></div>
    ${details}
    <script>
      (()=>{
        const root=document.querySelector('#supplements'),input=root.querySelector('input'),choice=root.querySelector('select');
        root.querySelector('.choices').hidden=false;
        const sections=Array.from(root.querySelectorAll('details'),el=>[el,Array.from(el.querySelectorAll('tbody tr'),row=>[row,row.cells[1].textContent,row.textContent.toLowerCase()])]);
        function filter(){
          const q=input.value.trim().toLowerCase();
          let count=0;
          for(const [el,rows] of sections){
            let found=0;
            for(const [row,action,body] of rows){
              row.hidden=!!(choice.value&&choice.value!==action)||!body.includes(q);
              if(!row.hidden)found++;
            }
            el.hidden=!found;
            el.open=!!(found&&(q||choice.value));
            count+=found;
          }
          root.querySelector('output').textContent='共 '+count+' 项';
        }
        input.oninput=choice.onchange=filter;
        filter();
      })();
    </script>
  </section>`;
}
function review(chapters,requirements,parts){
  const sum=fn=>total(chapters,fn);
  const original=chapters.flatMap(c=>c.audit);
  const sources=chapters.flatMap(c=>selected(c).flatMap(refs));
  const objectives=new Set(chapters.filter(c=>c.n!==93).flatMap(c=>c.groups.flatMap(g=>g.objectiveIds)));
  const highlights=[
    [sum(c=>c.lessons.length),'课号，含综合复习'],[sum(c=>c.segments.length),'教学段'],[sum(c=>c.pages.length),'主线页'],
    [objectives.size,'细分教学目标'],[sum(c=>countLab(c.pages)),'主线实验']
  ];
  const stats=chapters.map(c=>[
    jump('#s'+c.n,tag(c.n)+' '+zh[c.n]),jump(file(c),'英文课件'),jump('teacher/index.html#section/'+c.n,'中文教案'),
    c.segments.length,c.pages.length,c.support.length,countLab(c.pages)+' / '+countLab(c.support),selected(c).length
  ]);
  const merged=original.filter(p=>p.mode==='合并重写').length;
  const optional=original.filter(p=>p.mode==='按需选用').length;
  return shell('Paper 2 教师审阅','zh-CN',`<header id="top"><strong>AS 9618 · Paper 2</strong><span>初学者修订版　/　四章联合审核</span></header>
    <h1>从题干到程序</h1><div class="figures">${highlights.map(([v,name])=>`<span><b>${v}</b>${name}</span>`).join('')}</div>
    <p>先看第 049 课如何筛选信息，再看第 064 课如何把排序要求写成程序。用左右键推进主线，按 C 选择教学段。课号沿用原书签，课堂按所需的前置知识排序。按 Extras 打开当前段的补讲、变式和额外实验。</p>
    <nav><a class="go" href="#supplements">补充材料逐页审查</a>${jump('#beginners','上轮主线审查')}${jump('teacher/index.html','中文教师教案')}${jump('section-9/index.html#s9-u01','049 · Abstraction')}${jump('section-10/index.html#booking-bubble-pass','064 · Bubble sort')}${jump('index.html','英文学生入口')}${jump('teacher/index.html#marking','评分登记')}${jump('verification.html','验收记录')}</nav>
    <nav>${jump('section-9/index.html#s9-u08--gates','判断顺序')}${jump('section-10/index.html#booking-implementation-guards','链表插入与删除')}${jump('section-11/index.html#program-pair-sums','嵌套循环与总量')}${jump('section-12/index.html#develop-state-events','状态转移')}${jump('section-12/index.html#develop-manual-review--paths','分支覆盖与漏测')}</nav>
    ${grid(['审阅章节','学生入口','教师入口','教学段','主线页','选用页','实验 · 主线 / 选用','真题组'],stats)}
    <p>第一轮的 ${original.length} 页中，${merged} 页合并重写，${optional} 页转为按需选用，${original.length-merged-optional} 页留在主线。新版另含任务讲解和编程示范。新页码按各章主线重新编排。</p>
    <nav>${jump('migration.tsv','第一轮逐页去向 · TSV')}${jump('pages.tsv','新主线逐页索引 · TSV')}</nav>
    ${extraAudit(chapters)}
    ${classroomAudit(chapters)}
    <details class="audit"><summary>题源核对与计数方法</summary>
      <p>课堂真题共展示 ${sources.length} 次小问，按试卷和小问去重后为 ${new Set(sources).size} 问。每章可分别查看课堂原题和答题提示。点击提示中的题号可到教师评分登记查阅给分依据。</p>
      ${reviewNotes.map(note=>`<p>${esc(note)}</p>`).join('')}</details>
    ${chapters.map(c=>detail(c,requirements,parts)).join('')}
    <h2>审核依据</h2><p>按 <a href="https://www.cambridgeinternational.org/Images/721397-2027-2029-syllabus.pdf#page=27">Cambridge 2027–2029 考纲 V3 第 27–31 页</a>和<a href="https://www.cambridgeinternational.org/Images/721401-2027-2029-pseudocode-guide.pdf">官方伪代码规范</a>安排。课件、课堂原题与讲评可离线使用，外部官方文件链接需要联网。联合审核通过后再替换正式课件。</p>`);
}

const tableFile=(headers,rows)=>[headers,...rows].map(row=>row.map(value=>String(value).replace(/[\r\n\t]+/g,' ')).join('\t')).join('\n')+'\n';
export async function writeSite({root,out,chapters}){
  const tsv=async file=>(await readFile(join(root,'scripts/curriculum',file+'-review.tsv'),'utf8')).trim().split(/\r?\n/).slice(1).map(r=>r.split('\t'));
  const requirements=new Map((await tsv('coverage')).map(r=>[r[0],r]));
  const parts=new Map((await tsv('past-paper')).filter(row=>row[0].startsWith('9618/2')).map(r=>[r[0],r]));
  await writeFile(join(out,'deck.css'),await readFile(join(out,'section-9/deck.css')));
  await writeFile(join(out,'index.html'),student(chapters));
  const reviewed=[];
  for(const c of chapters.filter(c=>c.n!==93)){
    c.classroom=await readAudit(c);
    for(const {old,id,action,reason,current,page,unit} of c.classroom)
      reviewed.push([c.n,pad(page.lesson),old,id,action,reason,current,page.title,span(unit.page,unit.endPage),file(c)+'#'+id,teacher(page.group)]);
  }
  await writeFile(join(out,'beginners.tsv'),tableFile(['章','课号','原页','书签','处理','判断依据与课堂检查','现页','标题','完整教学段','课件','教案'],reviewed));
  const extras=chapters.flatMap(c=>c.supplements.map(r=>[c.n,pad(r.lesson),r.old,r.id,r.phase,r.title,r.action,r.reason,
    r.current||'选用',r.target,file(c)+'#'+r.target,teacher(r.segment)]));
  await writeFile(join(out,'supplements.tsv'),tableFile(['章','原课号','原补充页','书签','用途','主题','处理','依据与课堂检查','现主线页','目标书签','课件','教案'],extras));
  await writeFile(join(out,'review.html'),review(chapters,requirements,parts));
  const rows=chapters.flatMap(c=>c.pages.map((p,i)=>[c.n,pad(p.lesson),i+1,p.group,phase(p),p.title,p.steps,file(c)+'#'+p.id,teacher(p.group)]));
  await writeFile(join(out,'pages.tsv'),tableFile(['章节','课号','页码','教学段','用途','标题','默认步骤','课件','教案'],rows));
  const migration=chapters.flatMap(c=>c.audit.map(p=>[c.n,p.page,p.id,p.phase,p.title,p.mode,p.reason,p.segment,p.target,file(c)+'#'+p.target,teacher(p.segment)]));
  await writeFile(join(out,'migration.tsv'),tableFile(['章节','原页码','源 ID','原用途','原题名','处理','依据','新教学段','新 ID','入口','教案'],migration));
  await writeFile(join(out,'verification.html'),shell('验收范围','zh-CN','<h1>验收范围</h1><p>本次构建的自动化验收尚未完成。请参阅构建后的独立核验记录。</p>'));
}
