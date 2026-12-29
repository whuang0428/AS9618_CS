(() => {
  'use strict';
  const {sections,lessons,segments,evidence,objectives,courseRoot}=window.paper2Teacher;
  const byId=new Map(segments.flatMap(s=>s.units.map(g=>[g.id,s])));
  const main=document.querySelector('#main'),sheets=document.querySelector('#sheets');
  const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const pad=n=>String(n).padStart(3,'0');
  const chapter=n=>sections.find(c=>c.n===n);
  const url=s=>(courseRoot||'../')+chapter(s.n).folder+'/';
  const tab=(path,label)=>`<a href="${path}" target="_blank" rel="noopener">${esc(label)} ↗</a>`;
  const slide=(s,anchor,label)=>tab(url(s)+'index.html#'+anchor,label);
  const lessonLink=l=>`<a href="#lesson/${l}">${pad(l)} · ${esc(lessons[l].title)}</a>`;
  const sectionLink=(n,number=true)=>`<a href="#section/${n}">${!number||n===93?'':n+' · '}${chapter(n).title}</a>`;
  const link=s=>`<a href="#segment/${s.id}">${pad(s.lesson)} · ${esc(s.intro)}</a>`;
  const fact=(k,v)=>`<dl class="fact"><dt>${k}</dt><dd>${v}</dd></dl>`;
  const bullets=items=>`<ul>${items.map(x=>'<li>'+esc(x)+'</li>').join('')}</ul>`;
  const answer=a=>{
    if(typeof a==='string')return '<p class="answer">'+esc(a)+'</p>';
    if(a.type==='code')return '<pre class="sample">'+esc(a.text)+'</pre>';
    if(a.type==='diagram')return a.html;
    if(a.type==='table')return '<table>'+[a.headers,...a.rows].map((r,i)=>'<tr>'+r.map(v=>i?'<td>'+esc(v)+'</td>':'<th>'+esc(v)+'</th>').join('')+'</tr>').join('')+'</table>';
    return '';
  };
  const search=placeholder=>`<label class="search"><span>查找</span><input type="search" id="query" placeholder="${placeholder}"></label>`;
  const pageRange=s=>s.page===s.endPage?s.page:s.page+'–'+s.endPage;
  const recordLink=key=>`<a href="#marking/${encodeURIComponent(key)}">${esc(key)}</a>`;
  function filter(items,haystack,render,initial='',query=''){
    const input=document.querySelector('#query'),box=document.querySelector('#results');
    const data=items.map(item=>[item,haystack(item).toLowerCase()]);
    function show(){
      const q=input.value.toLowerCase().trim();
      const matches=data.filter(([,text])=>q.split(/\s+/).every(word=>text.includes(word)));
      box.innerHTML=!q&&initial?initial:`<p class="dim">共 ${matches.length} 项</p>`+matches.map(([item])=>render(item)).join('');
    }
    input.value=query;
    input.oninput=show;
    show();
  }
  const indexRow=s=>`<div class="index-row"><b>${pad(s.lesson)}</b><div><a href="#segment/${s.id}">${esc(s.intro)}</a><small>${esc(s.title)} · ${pageRange(s)} 页</small></div>${slide(s,s.id,'投屏')}</div>`;
  function home(){
    main.innerHTML=`<div class="cover"><div><div class="eyebrow">AS 9618 · TEACHER EDITION</div><h1>解题与编程 <em>Paper 2</em></h1><p>${Object.keys(lessons).length} 课 · ${segments.length} 个教学段 · ${Object.keys(evidence).length} 条真题评分记录</p><a class="start" href="#segment/s9-u01">从第 049 课开始 →</a></div>
      <svg class="trace" viewBox="0 0 320 158" aria-hidden="true"><path d="M12 10H308V148H12Z M12 44H308 M12 78H308 M12 112H308 M97 10V148 M221 10V148" fill="none" stroke="#9fd2b8" stroke-width="1.5"/>
      <rect fill="#d8efad" x="222" y="113" width="85" height="34"/><g font-size="17" font-family="monospace" fill="white" text-anchor="middle">${['Index','Quantity','Total',1,2,2,2,3,5,3,1,6].map((x,i)=>`<text x="${[54,159,263][i%3]}" y="${33+34*Math.floor(i/3)}" ${i===11?'fill="#134e42"':''}>${x}</text>`).join('')}</g></svg></div>
      <div class="toolbar"><h2>按章节备课</h2>${search('课号、概念、考纲编号、真题')}</div>
      <p class="dim">按章查看讲解顺序，按课号打开教案。先让学生独立作答，再展开真题评分条件与范答。</p><div id="results"></div>`;
    const cards='<div class="chapters">'+sections.map(c=>`<article class="chapter ${c.n===93?'review':''}"><div class="cap"><span class="no">${c.n===93?'R':c.n}</span><div>${sectionLink(c.n,false)}<small>${esc(c.en)}</small></div></div>
      ${Object.entries(lessons).filter(([,l])=>l.n===c.n).map(([l,x])=>`<a class="lesson-row" href="#lesson/${l}"><b>${pad(l)}</b>${esc(x.title)}<small>${segments.filter(s=>s.lesson===+l).length} 段</small></a>`).join('')}</article>`).join('')+'</div>';
    filter(segments,s=>[pad(s.lesson),s.id,...s.units.map(g=>g.id+' '+g.title),s.title,s.intro,s.teach,s.board,s.prompt,chapter(s.n).title,lessons[s.lesson].title,...s.goals.map(k=>k+' '+(objectives[k]||'')),...s.exams.map(p=>p.id+' '+p.refs.join(' '))].join(' '),indexRow,cards);
  }
  function exam(s,p,print=false){
    return `<div class="marking"><h3>${slide(s,p.id.toLowerCase(),p.id)} · ${esc(p.sourceRef)} · ${p.marks} 分</h3>
      ${fact('命令词',esc(p.commandWord))}<p>${esc(p.coach)}</p>
      ${p.refs.map(ref=>`<h4>${recordLink(ref)} · ${evidence[ref].marks} 分 · MS 第 ${evidence[ref].ms} 页</h4>${bullets(evidence[ref].credits)}`).join('')}
      <h4>给分条件及上限</h4>${bullets(p.marking)}<h4>英文范答 · 教师示例</h4>${p.solution.map(a=>!print&&p.lines&&a.type==='code'?answer({...a,text:a.text.split('\n').map((l,i)=>String(i+1).padStart(2)+'  '+l).join('\n')}):answer(a)).join('')}
      ${p.lines&&!print?'<h4>范答与评分条件对照</h4>'+answer({type:'table',...p.lines}):''}
      <h4>易错检查</h4>${bullets(p.mistakes)}</div>`;
  }
  function body(s,print=false){
    const l=lessons[s.lesson],next=segments[segments.indexOf(s)+1];
    const refs=s.slides.map(({id,entry,title},i)=>slide(s,entry||id,(s.page+i)+' '+title)).join(' ');
    const extra=l.optional[0]||l.practice.at(-1);
    const references=s.id==='s9-u01'?
      '<p class="mini">目的 '+recordLink('9618/23/S/23 Q7(a)(i)')+' · 1 分　优点 '+recordLink('9618/21/S/24 Q7(a)(i)')+' · 1 分</p>':'';
    let script=esc(s.teach);
    if(!print)for(const [label,id] of Object.entries(s.stops||{}))script=script.replace(label,slide(s,id,label));
    const labels={summary:'归纳',check:'检查',transfer:'迁移',experiment:s.stops?'完整实验':'实验','experiment--lab':'完整实验',worked:'例题',prepare:'回顾',explain:'补讲'};
    const labs=(s.relatedLabs||[]).map(lab=>`<p>${esc(lab.title)}</p><div class="pagelinks">${slide(s,lab.id,'完整实验')}</div>`).join('');
    const materials=print?'':`<details class="route"><summary>补充材料与变式</summary>${s.units.filter(g=>g.extras.length).map(g=>`<p>${esc(g.title)}</p><div class="pagelinks">${g.extras.map(k=>slide(s,g.id+'--'+k,labels[k])).join(' ')}</div>`).join('')}${labs}${extra?tab(url(s)+'checks.html#'+extra,(l.optional.length?'选做 ':'练习 ')+extra):''}</details>`;
    return `<article class="segment" id="${print?'sheet':'part'}-${s.id}">
      <div class="segment-top"><span>PAPER 2 · ${pad(s.lesson)} ${esc(l.title)} · 英文第 ${pageRange(s)} 页</span>${print?'':`<button class="btn" data-print="${s.id}">打印本段</button>`}</div>
      <h2>${esc(s.intro)}</h2>
      <p class="eyebrow">${esc(s.title)} · ${s.goals.map(k=>objectives[k]?`<a href="#goals/${encodeURIComponent(k)}">${esc(k)}</a>`:esc(k)).join(' / ')}</p>
      <div class="pagelinks">${refs}</div>
      <p class="script"><strong>讲解顺序</strong>　${script}</p>
      <div class="board"><strong>板书</strong><pre class="sample">${esc(s.board)}</pre></div>
      ${references}
      <div class="alert"><b>纠错</b>　${esc(s.error)}</div>
      ${s.exams.map(p=>`<div class="exam-guide"><b>${slide(s,p.id.toLowerCase(),p.id)} · ${esc(p.commandWord)} · ${p.marks} 分</b><p>${esc(p.coach)}</p></div>${print?'':`<details class="question"><summary><span>${esc(p.sourceRef)}</span><small>评分条件与范答</small></summary>${exam(s,p)}</details>`}`).join('')}
      <div class="talk">${fact('独立作答',esc(s.prompt))}${fact('过关要点',esc(s.expected))}</div>
      ${materials}
      <div class="finish">${fact('课后任务',esc(l.home))}${fact('复习衔接',next?link(next):'按错因回到对应知识点，换一道题独立重做。')}</div>
    </article>`;
  }
  let selected=[];
  function open(mode,id){
    const current=byId.get(id);
    selected=segments.filter(s=>mode==='segment'?s===current:mode==='section'?s.n===+id:s.lesson===+id);
    if(!selected.length)return home();
    const first=selected[0],last=selected.at(-1),n=first.n;
    const prev=segments[segments.indexOf(first)-1],next=segments[segments.indexOf(last)+1];
    const previous=prev?'上一段<br>'+link(prev):courseRoot?'<a href="../index.html#lesson/48">上一课 · 048 Paper 1 综合复习</a>':'';
    const heading=mode==='section'?chapter(n).title:pad(first.lesson)+' · '+lessons[first.lesson].title;
    const papers=selected.flatMap(s=>s.exams);
    const cover={9:'第九章封面',10:'第十章封面',11:'第十一章封面',12:'第十二章封面'}[n];
    main.innerHTML=`<div class="intro"><a href="#home">备课室</a> / ${sectionLink(n)} ${current?' / '+lessonLink(first.lesson):''}<h1>${esc(heading)}</h1></div>
      <div class="actions"><button class="btn solid" data-print="all">A4 打印${mode==='section'?'整章':current?'本段':'本课'}</button>
      ${papers.length?'<label class="answers"><input type="checkbox" id="appendix">加印逐题讲评</label>':''}
      ${slide(first,first.id,'英文课件')}${tab(url(first)+'checks.html#lesson-'+pad(first.lesson),'独立练习')}</div>
      ${cover?`<p>${slide(first,'opening',cover)} 不计入 ${segments.filter(s=>s.n===n).at(-1).endPage} 页。按页序授课，课号会交叉出现。点页名从头演示，点讲解中的步数可用默认值定位。先请学生预测，再按 → 核对。用 Reset 复位，完整实验见「补充材料与变式」。真题先独立作答，再依次展开 Marking points 和 Sample answer。</p>`:''}
      ${mode==='section'?'<p>按课堂先后排列。每行可打开单段教案或直接投屏，整章打印遵循此顺序。</p>'+selected.map(indexRow).join(''):
      `<div class="layout"><aside class="rail"><b>本章课号</b><div class="rail-links">${Object.keys(lessons).filter(k=>lessons[k].n===n).map(lessonLink).join('')}</div><div class="rail-bottom">${sectionLink(n)}<a href="#home">返回备课室</a></div></aside>
      <div class="read">${selected.map(s=>body(s)).join('')}<div class="pager"><div>${previous}</div><div>${next?'下一段<br>'+link(next):''}</div></div></div></div>`}`;
  }
  function registry(marking,query){
    main.innerHTML=`<div class="toolbar"><h2>${marking?'Paper 2 · 384 条评分记录':'Paper 2 · 103 个教学目标'}</h2>${search('英文术语、编号或卷号')}</div>
    <p class="dim">${marking?'2023–2025 年 18 套试卷。S 为 5/6 月，W 为 10/11 月。按小题核对评分要求，条目可能包含替代答法，实际给分以原卷评分方案为准。跨卷前置内容请查 Paper 1。':'项目编号对应官方考纲第 27–31 页。从目标进入教案，可打开板书、真题与独立检查。'}</p><div id="results"></div>`;
    const rows=marking?Object.entries(evidence):Object.entries(objectives).sort(([a],[b])=>a.localeCompare(b,'en',{numeric:true}));
    filter(rows,([key,r])=>key+' '+(marking?[r.req,...r.anchors,...r.credits].join(' '):r),([key,r])=>{
      const anchors=marking?r.anchors:segments.filter(s=>s.goals.includes(key)).map(s=>s.id);
      const routes=[...new Set(anchors.map(id=>{
        if(byId.has(id))return link(byId.get(id));
        const n=/^(range-|validation-|check-digit)/.test(id)?6:5;
        const label=`Paper 1 第 ${n} 章 · ${esc(id)}`;
        return courseRoot?`<a href="../index.html#audit/${n}/${id}">${label}</a>`:label;
      }))];
      return `<details class="record"${key===query?' open':''}><summary><b>${key}</b><span>${marking?esc(r.req)+' · '+r.marks+' 分 · MS 第 '+r.ms+' 页':esc(r)}</span></summary>
        <div class="inside">${marking?bullets(r.credits):''}<div class="pagelinks">${routes.join(' ')}</div></div></details>`;
    },'',query);
  }
  function render(){
    const [mode,id]=location.hash.slice(1).split('/');
    if(mode==='main'&&main.querySelector('h1,h2'))return main.focus();
    const registryPage=['goals','marking'].includes(mode);
    document.querySelectorAll('.mast nav a').forEach(a=>{
      if(a.hash==='#'+(registryPage?mode:'home'))a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    });
    if(registryPage){
      let query=id||'';
      try{query=decodeURIComponent(query);}catch{} // An incomplete URL is still usable as a search term.
      registry(mode==='marking',query);
    }
    else if(['section','lesson','segment'].includes(mode))open(mode,id);
    else home();
    main.focus({preventScroll:true});
    scrollTo(0,0);
  }
  main.addEventListener('click',event=>{
    const value=event.target.closest('[data-print]')?.dataset.print;
    if(!value)return;
    const chosen=value==='all'?selected:[byId.get(value)];
    const extra=document.querySelector('#appendix')?.checked;
    sheets.innerHTML=chosen.map(s=>body(s,true)).join('')+(extra?chosen.flatMap(s=>s.exams.map(p=>'<article class="appendix">'+exam(s,p,true)+'</article>')).join(''):'');
    document.body.classList.add('printing');
    window.print();
  });
  addEventListener('afterprint',()=>{document.body.classList.remove('printing');sheets.replaceChildren();});
  addEventListener('hashchange',render);
  render();
})();
