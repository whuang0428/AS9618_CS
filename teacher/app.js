(() => {
  'use strict';
  const {pages,review,lessons,segments,chapters,goals,findings,bySlide} = window.guide;
  const main=document.getElementById('main');
  const $=q=>document.querySelector(q);
  const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const pad=(n,k=2)=>String(n).padStart(k,'0');
  const num=l=>pad(l,3);
  const sectionName=s=>s===9?'综合复习':'第 '+s+' 章';
  const route=(seg)=>'#lesson/'+seg.l+'/'+seg.part;
  const badge=(label,style='')=>`<span class="badge ${style}">${esc(label)}</span>`;
  const outside=(href,text,css='')=>`<a class="${css}" target="_blank" rel="noopener" href="${esc(href)}">${esc(text)} <span aria-hidden="true">↗</span></a>`;
  const toPage=(p,txt)=>outside(p.href,txt||'p.'+p.n+' '+p.title);
  const reviewLink=q=>'../web/course-v3/lesson-048/index.html#'+q.anchor;
  const options=(labels,selected='')=>labels.map(([key,text])=>`<option value="${esc(key)}" ${String(key)===String(selected)?'selected':''}>${esc(text)}</option>`).join('');
  const chapterOptions=(s,includeReview=false)=>options([['','全部章节'],...chapters.slice(1,includeReview?10:9).map(([name],i)=>[i+1,(i===8?'':pad(i+1)+' ')+name])],s);
  const match=(v,t)=>String(v).toLowerCase().includes(String(t).trim().toLowerCase());
  const printButton=(type,key,title)=>`<button class="btn print" data-print="${type}" data-key="${key}">${title}</button>`;
  const expandPrint=`<label class="answers"><input type="checkbox" id="print-notes"> 加印逐页详解</label>
    <label class="answers"><input type="checkbox" id="print-questions"> 加印逐题讲评</label>`;
  const search=(label,placeholder)=>`<label class="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="M15 15l6 6"/></svg><input type="search" aria-label="${label}" placeholder="${placeholder}" id="query" autocomplete="off"></label>`;
  const intro=(kind,name,text)=>`<header class="intro"><div class="eyebrow">${kind}</div><h1>${name}</h1><p>${text}</p></header>`;
  const empty=`<p class="empty">没有符合条件的记录。请缩短关键词或调整筛选条件。</p>`;
  const types=['讲解','分步演示','知识总结','真题','自拟题','章首页'];
  const indexText=lessons.map(item=>item&&[num(item.l),item.name,sectionName(item.s),'第'+item.s+'章',chapters[item.s].join(' '),
    ...item.segments.flatMap(x=>[x.title,x.goal,x.ask,...x.notes.map(n=>n.note?.[0])]),...item.pages.flatMap(p=>[p.title,p.id,...p.goals,p.question?.code,p.question?.source]),
    ...goals.filter(g=>g.teaching.some(p=>p.l===item.l)).map(g=>g.description),...(item.l===48?review.map(q=>q.id):[])].join(' '));

  // The drawing is inline so a teacher can work without a network or a font service.
  const picture=`<svg class="atlas" viewBox="0 0 384 184" aria-hidden="true">
    <defs><pattern id="dot" width="15" height="15" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="1.2" fill="#d0e7d6" opacity=".28"/></pattern></defs>
    <rect width="384" height="184" fill="url(#dot)"/>
    <g stroke="#a0cfb9" stroke-width="1.5" stroke-linejoin="round" fill="none">
      <path d="M16 132l59-34 101 59 59-34m-77 44 129-74 54 31m-308-5 84 49 33-19M282 99l33 19 43-25"/>
      <path d="M132 55l75-43 83 48-75 43z" fill="#326b59"/><path d="M132 55v25l83 48 75-43V60m-158 7 83 48 75-43m-75 31v25" fill="#1b5045"/>
      <path d="m155 55 52-30 59 34-52 30z" fill="#d0e6a3"/>
      <path d="m185 47 18 10 18-10m-18 10v13m31-18-16 9" stroke="#336958" stroke-width="3"/>
      ${Array.from({length:9},(_,i)=>`<path d="M${138+i*9} ${83.5+i*5.2}l-8 5v7 M${221+i*8} ${124-i*4.6}l8 5v7" stroke="#d0e6a3" stroke-width="3"/>`).join('')}
      <path d="M46 81l32-19 32 19v19l-32 19-32-19z" fill="#276451"/><path d="m46 81 32 19 32-19m-32 19v19"/>
      <path d="M310 43c0-12 44-12 44 0v34c0 12-44 12-44 0z" fill="#2e6b56"/><ellipse cx="332" cy="43" rx="22" ry="8" fill="#b5d9b7"/><path d="M310 54c0 12 44 12 44 0m-44 12c0 12 44 12 44 0"/>
    </g><g fill="#cee79c"><circle cx="16" cy="132" r="4"/><circle cx="341" cy="124" r="4"/><circle cx="358" cy="93" r="4"/></g>
  </svg>`;
  function home() {
    main.innerHTML=`<div class="cover"><div><div class="eyebrow">Cambridge AS · 9618　/　2027–2029</div>
      <h1>Paper 1 <em>理论基础</em></h1><p>48 个课号　·　${segments.length} 个教学段　·　8 章与综合复习</p>
      <a class="start" href="#lesson/1">打开第 001 课　→</a></div>${picture}</div>
      <div class="toolbar"><h2>备课目录</h2><a href="#marking">按真题得分点查课件 · P1 / P2 →</a>${search('搜索教案','搜索课号、知识点、英文术语或题号')}</div>
      <div id="results" aria-live="polite"></div>`;
    const show=()=>{
      const key=$('#query').value.trim();
      $('#results').innerHTML=`<div class="chapters">`+ (chapters.slice(1).map(([name,en],i)=>{
        const s=i+1,ls=lessons.filter(l=>l?.s===s&&match(indexText[l.l],key));
        if(!ls.length)return '';
        return `<section class="chapter${s===9?' review':''}"><div class="cap"><span class="no">${s===9?'R':pad(s)}</span><div><a href="#chapter/${s}">${name}</a><small>${en}</small></div><a class="chapter-open" aria-label="查看${name}全章" href="#chapter/${s}">→</a></div>
          ${ls.map(l=>`<a class="lesson-row" href="#lesson/${l.l}"><b>${num(l.l)}</b><span>${l.name}</span><small>${l.segments.length} 段</small></a>`).join('')}
          </section>`;
      }).join('')||empty)+'</div>';
    };
    $('#query').oninput=show;
    show();
  }

  function chapter(s) {
    const [name,en]=chapters[s];
    const list=lessons.filter(l=>l?.s===s);
    main.innerHTML=`<a class="crumb" href="#home">← 备课目录</a>${intro(sectionName(s)+'　/　'+en,name,
      list.length+' 个课号，'+list.flatMap(l=>l.segments).length+' 个自然停课点。选择教学段查看课堂操作、提问和讲评。')}
      <div class="actions">${printButton('chapter',s,s===9?'打印综合复习':'打印整章')}${expandPrint}
      ${s!==9?`<a href="#audit/${s}">本章逐页审查</a><a href="#goals/${s}">本章目标核对</a>`:''}</div>
      <div class="chapter-list">${list.map(l=>`<article><h2><a href="#lesson/${l.l}">${num(l.l)}　${l.name}</a></h2>
      ${l.segments.map(seg=>`<a href="${route(seg)}"><b>${pad(seg.part)}</b><strong>${esc(seg.title)}</strong><span>${esc(seg.goal)}</span></a>`).join('')}</article>`).join('')}</div>`;
  }
  function linkedText(text,s,print) {
    return esc(text).replace(/#([a-z0-9][a-z0-9-]*)/g,(original,id)=>{
      const page=bySlide.get(s+'/'+id);
      if(!page)return original;
      return print?'第 '+page.n+' 页':toPage(page,'p.'+page.n+' '+page.title);
    });
  }
  function ranges(list) {
    const sets=[];
    for(const p of list) {
      if(sets.at(-1)?.[1]===p.n-1)sets.at(-1)[1]=p.n;
      else sets.push([p.n,p.n]);
    }
    return sets.map(([from,to])=>from===to?from:from+'–'+to).join('、');
  }
  const marking=(p)=>{
    const q=p.question||p;
    const href=p.href||reviewLink(q);
    const name=p.question?(q.images.length?q.source:'教师自拟 · '+p.title):(q.source||((q.optional?'选做':'核心')+' · '+q.id));
    const images=(q.images||[]).flatMap((paths,i)=>paths.map((src,k)=>outside('../web/course-v3/section-'+p.s+'/'+src,(i?'评分图':'原题图')+(k+1))));
    const points=Array.isArray(q.points)?q.points:[q.points].filter(Boolean);
    return `<div class="marking"><div class="question-bar">${outside(href,name)}<b>${esc(q.command)} · ${q.marks} 分</b></div>
      ${!p.question&&!q.source?`<p class="dim">第 048 课 · Practice · ${q.optional?'展开 Optional consolidation 后查找':'核心题'} · ${esc(q.title.slice(0,36))}…</p>`:''}
      <p lang="en">${esc(q.prompt||q.title)}</p>
      ${q.material?`<pre class="sample" lang="en">${esc(q.material)}</pre>`:''}
      ${images.length?`<div class="images">${images.join('')}</div>`:''}
      <p class="hint"><b>英文作答</b>　${esc(window.guide.answerAdvice(q.command))}</p>
      ${points.length?`<h4>讲评要点 · 教师整理</h4><ul>${points.map(text=>`<li lang="en">${esc(text)}</li>`).join('')}</ul>`:''}
      <h4>${p.question||q.source?'英文范答 · 教师编写':'英文核对要点 · 教师编写'}</h4><div lang="en" class="sample">${esc(q.sample)}</div>
      ${q.error?`<p class="hint" lang="en">${esc(q.error)}</p>`:''}
      ${q.diagram?`<p>含图示，请在英文页打开完整范答。${outside(href,'回原页')}</p>`:''}</div>`;
  };
  const definition=(key,value)=>`<div class="fact"><dt>${key}</dt><dd>${esc(value)}</dd></div>`;
  function slideNote({page,note},print=false) {
    const number=page.label||'p.'+page.n;
    const title=`<span class="note-number">${number}</span><span lang="en">${esc(page.title)}</span>`;
    if(!Array.isArray(note))return print?'':`<div class="note-link">${toPage(page,number+' '+page.title)} <small>${esc(note?.skip||'暂无中文详解')}</small></div>`;
    const [topic,concept,walkthrough,coaching]=note;
    const body=`<dl class="note-body">${definition('原理与讲法',concept)}${definition(page.summary?'归纳与辨析':'课堂演示',walkthrough)}${definition('教学提示',coaching)}</dl>`;
    if(print)return `<article class="printed-note" data-note="${esc(page.id)}"><h3>${title}</h3><h4>${esc(topic)}</h4>${body}</article>`;
    const steps=page.steps?.length>1?`<details class="note-steps"><summary>对照英文演示摘录 · ${page.steps.length} 步</summary>
      <ol class="extract">${page.steps.map(step=>`<li lang="en">${esc(step||'本步请对照原图。')}</li>`).join('')}</ol></details>`:'';
    return `<div class="note-row"><details class="slide-note" data-note="${esc(page.id)}">
      <summary><span class="note-heading">${title}</span><span class="note-topic">${esc(topic)}</span></summary>
      ${body}${steps}</details><a class="note-open" href="${esc(page.href)}" target="_blank" rel="noopener"
        aria-label="英文课件 ${number} ${esc(page.title)}">英文课件 <span aria-hidden="true">↗</span></a></div>`;
  }
  function noteAppendix(scope) {
    const summaries=[];
    const html=scope.map(seg=>{
      const items=seg.notes.map(entry=>{
        const item=slideNote(entry,true);
        if(seg.l!==48||!entry.page.summary)return item;
        summaries.push(item);
        return '';
      }).join('');
      return items?`<h2>${num(seg.l)} · ${pad(seg.part)}　${esc(seg.title)}</h2>${items}`:'';
    }).join('');
    const end=summaries.length?'<h2>048 · 全课总结</h2>'+summaries.join(''):'';
    return html?`<section class="appendix note-appendix"><h1>逐页详解 · ${sectionName(scope[0].s)}</h1>${html}${end}</section>`:'';
  }
  function questions(seg,print=false) {
    return seg.questions.map(p=>{
      if(print)return marking(p);
      const q=p.question||p;
      return `<details class="question"><summary><span>${p.n?'p.'+p.n+'　':''}${esc(p.title?.length>75?p.title.slice(0,75)+'…':p.title)}</span><small>${esc(q.code||q.id)} · ${q.marks} 分</small></summary>${marking(p)}</details>`;
    }).join('');
  }
  function plan(seg,print=false) {
    const {l,s,part}=seg, lesson=lessons[l];
    const direct=seg.pages.find(p=>p.id===seg.id);
    const entry=direct?.href||seg.notes[0].page.href;
    const label=direct?'p.'+ranges(seg.pages):'复习单元 '+part;

    const next=segments[seg.index+1];
    const handoff=next?
      `<div class="fact"><dt>下次衔接</dt><dd><a href="${route(next)}">${num(next.l)} · ${esc(next.title)}</a>　${esc(next.lead)}</dd></div>`:
      '<div class="fact"><dt>复习安排</dt><dd>按失分题回到“目标核对”，隔次换数据独立重做。先对照评分要点，再核对英文表达。</dd></div>';
    const extras=goals.filter(g=>g.check&&g.teaching.at(-1).seg===seg);
    const head=`<div class="segment-top"><span>第 ${num(l)} 课　/　${pad(part)}　·　${label}</span>
      ${print?`<span>${lesson.name}</span>`:printButton('part',seg.index,'打印本段')}</div>
      <h2>${esc(seg.title)}</h2>`;
    const paperStart=`<p class="paper-start">${direct?esc(direct.title):'Paper 1 · '+chapters[part][1]}</p>`;
    return `<article class="segment" id="part-${part}">
      <div class="core">${head}${print?paperStart:''}
      <dl>${definition('达成目标',seg.goal)}${definition('课前准备',seg.prep)}</dl>
      <blockquote>${esc(seg.lead)}</blockquote>
      <h3>讲解与演示</h3>
      <p class="script">${linkedText(seg.steps,s,print)}</p>
      ${print?'':`<div class="actions">${outside(entry,direct?'打开 p.'+direct.n+' 英文课件':'打开综合复习','btn solid')}
        ${direct?`<a href="#audit/${s}/${direct.id}">本页审查</a>
          ${outside('../web/course-v3/section-'+s+'/checks.html#lesson-'+num(l),'本课英文检查单')}`:outside('../'+lesson.entry+'#practice','打开复习题')}</div>
        <section class="note-list"><h3>逐页详解 <small>点击标题展开中文讲解</small></h3>
          ${seg.notes.map(entry=>slideNote(entry)).join('')}</section>`}
      <div class="talk"><h3>师生问答</h3><dl>${definition('提问',seg.ask)}${definition('预期回答',seg.expect)}${definition('追问',seg.follow)}</dl></div>
      <dl>${definition('纠正常错',seg.trap)}</dl>
      <div class="test"><h3>独立检查 <small>教师自拟 · 先纸笔作答</small></h3><p lang="en">${esc(seg.test)}</p>
      ${print?`<p class="key"><b>参考答案</b>　${esc(seg.answer)}</p>`:`<details><summary>查看参考答案</summary><p lang="en">${esc(seg.answer)}</p></details>`}</div>
      <dl class="finish">${definition('可以停课',seg.stop)}<div class="fact"><dt>课后安排</dt><dd>${linkedText(seg.work,s,print)}</dd></div>${handoff}</dl>
      ${print&&seg.questions.length?`<p class="refs">对应练习　${seg.questions.map(p=>esc(p.question?.code||p.id)+' ('+(p.question?.marks||p.marks)+')').join(' · ')}</p>`:''}
      ${print?'<div class="notespace">班级 __________　日期 __________　下次从 __________ 继续</div>':''}
      </div>
      ${print?'':`<div class="paperlist"><h3>练习与讲评</h3>
        ${seg.questions.length?questions(seg):'<p class="dim">本段没有单独编排的真题或练习页。先使用上方纸笔题，按课号合并讲评。</p>'}
        ${extras.map(g=>`<details class="question"><summary><span>补充核对 · ${esc(g.description)}</span><small>${g.id}</small></summary>${checkHTML(g)}</details>`).join('')}
        </div>`}
      </article>`;
  }
  function lesson(l,part) {
    const item=lessons[l];
    const s=item.s;
    const neighbor=(n,txt)=>lessons[n]?`<a href="#lesson/${n}">${txt} · ${num(n)} ${lessons[n].name}</a>`:
      n===49?'<a href="paper2/index.html#lesson/49">下一课 · 049 Paper 2</a>':'<span></span>';
    main.innerHTML=`<div class="layout"><aside class="rail"><a class="crumb" href="#chapter/${s}">← ${sectionName(s)} · ${s===9?'Paper 1':chapters[s][0]}</a>
      <div class="rail-links">${item.segments.map(seg=>`<a href="${route(seg)}" data-part="${seg.part}"><span>${pad(seg.part)}</span>${esc(seg.title)}</a>`).join('')}</div>
      <div class="rail-bottom"><a href="#home">查找其他课号</a>${s!==9?`<a href="#goals/${s}">本章目标</a><a href="#audit/${s}">本章审查</a>`:''}</div></aside>
      <div class="read"><div class="eyebrow">Paper 1　/　第 ${num(l)} 课</div><h1>${item.name}</h1>
      <div class="actions">${printButton('lesson',l,'打印本课')}${printButton('chapter',s,'打印整章')}${expandPrint}</div>
      ${l===48?'<p class="dim">按薄弱项选择复习单元。17 道核心题、16 道选做题与 3 组真题分属八个主题。保留 E065 整题，避免把分拆练习重复计分。</p>':''}
      ${item.segments.map(seg=>plan(seg)).join('')}
      <div class="pager">${neighbor(l-1,'上一课')}${neighbor(l+1,'下一课')}</div></div></div>`;
    if(part && $('#part-'+part)) $('#part-'+part).scrollIntoView();
    const update=()=>{
      const visible=[...main.querySelectorAll('.segment')].filter(el=>el.getBoundingClientRect().top<=145).at(-1);
      const n=visible?.id.split('-')[1]||'1';
      main.querySelectorAll('[data-part]').forEach(el=>el.classList.toggle('on',el.dataset.part===n));
    };
    window.onscroll=update;
    update();
  }

  function checkHTML(g) {
    const [code,note,ask,key]=g.check;
    const link=g.related?(g.related.href?toPage(g.related,code):outside(reviewLink(g.related),code)):'';
    return `<div class="check"><p>${link} ${esc(note)}</p><strong>补充提问</strong><p lang="en">${esc(ask)}</p><strong>判定依据</strong><p lang="en">${esc(key)}</p></div>`;
  }
  const filter=(id,label,html)=>`<select id="${id}" aria-label="${label}">${html}</select>`;
  const chapterFilter=s=>filter('chapter','选择章节',chapterOptions(s));
  function listing(source,render,where,initial=0) {
    const size=50;
    let offset=initial;
    const show=()=>{
      const filtered=source.filter(item=>where(item,$('#query').value.trim()));
      const total=filtered.length;
      const controls=`<div class="counts"><b>${total?'显示 '+(offset+1)+'–'+Math.min(total,offset+size)+' / ':''}共 ${total} 项</b>
      ${total>size?`<div><button class="btn" data-move="-1" ${offset?'':'disabled'}>上一页</button> <button class="btn" data-move="1" ${offset+size>=total?'disabled':''}>下一页</button></div>`:''}</div>`;
      $('#results').innerHTML=controls+(total?filtered.slice(offset,offset+size).map(render).join(''):empty)+(total>size?controls:'');
      main.querySelectorAll('[data-move]').forEach(b=>b.onclick=()=>{
        offset+=Number(b.dataset.move)*size;
        show();
        $('#results').scrollIntoView();
        $('#results').focus({preventScroll:true});
      });
    };
    main.querySelectorAll('input,select').forEach(e=>e.oninput=()=>{offset=0;show()});
    show();
  }
  const resultBox='<div id="results" tabindex="-1" aria-live="polite"></div>';
  function markingView(){
    const {teaching,marking}=window.teacherMarking;
    main.innerHTML='<a class="crumb" href="#home">← 备课目录</a>'+
      intro('Paper 1 / Paper 2　·　01–12','按真题得分点查课件',
        '2023–2025 年 36 套卷，另含第 5 章在用的 2022 年小题。S 表示 5/6 月，W 表示 10/11 月。展开题号查看评分要求和讲解页。教学归纳含可选答法，条数不代表分值，给分以原评分标准为准。')+
      `<div class="filters">${filter('paper','试卷',options([['','全部试卷'],['1','Paper 1'],['2','Paper 2']]))}
      ${filter('usage','课堂使用情况',options([['','全部小题'],['yes','已选入课堂'],['no','未选入课堂']]))}
      ${search('搜索评分要求','如 type check、21/S/25 Q1(b) 或课件标题')}</div>
      <div class="actions"><a download href="../scripts/curriculum/mark-scheme-review.tsv">下载逐题对照表 ↓</a></div>`+resultBox;
    const preview=m=>{
      const key=$('#query').value.trim();
      if(key){
        const point=m.criteria.split(' | ').find(p=>match(p,key));
        if(point)return point;
        const id=m.anchors.find(id=>match([id,teaching[id].title],key));
        if(id)return teaching[id].title;
      }
      return teaching[m.anchors[0]].title;
    };
    listing(marking,m=>`<details class="record"><summary><b>${esc(m.ref.slice(5))}</b>
      <span lang="en">${esc(preview(m))}</span>
      ${badge(m.marks+' 分 · MS p.'+m.ms)}</summary><div class="inside">
      <h3>评分要求 · ${esc(m.ref)}</h3><ul lang="en">${m.criteria.split('|').map(p=>'<li>'+esc(p.trim())+'</li>').join('')}</ul>
      <h3>${m.selected?'首次出题前的讲解':'对应讲解 · 未选入课堂'}</h3>
      <div class="pagelinks">${m.anchors.map(id=>{
        const p=teaching[id];
        return outside(p.href,'第 '+num(p.lesson)+' 课 · '+p.title);
      }).join('')}${m.ref.startsWith('9618/2')?`<a href="paper2/index.html#marking/${encodeURIComponent(m.ref)}">Paper 2 教案</a>`:''}</div></div></details>`,
      (m,k)=>(!$('#paper').value||m.ref.startsWith('9618/'+$('#paper').value))&&
        (!$('#usage').value||m.selected===($('#usage').value==='yes'))&&
        match([m.ref,m.criteria,...m.anchors,...m.anchors.map(id=>teaching[id].title)],k));
  }
  function goalView(s) {
    main.innerHTML=intro('Coverage　/　01–08','目标核对','项目将 84 项要求拆成 '+goals.length+' 个目标。'+goals.filter(g=>g.tasks.length).length+' 项关联课内题，'+goals.filter(g=>!g.tasks.length).length+' 项另配独立检查。原有 45 条补充问答保留，其中两条已纳入 E028 的考查范围。')+
      `<div class="filters">${chapterFilter(s)}${filter('kind','核对方式',options([['','全部方式'],['direct','已关联练习'],['check','补充核对 45 项']]))}${search('查找目标','目标编号、英文术语或题号')}</div>`+resultBox;
    listing(goals,g=>`<details class="record"><summary><b>${g.id}</b><span lang="en">${esc(g.description)}</span>${g.check?badge('补充核对','warn'):badge(g.tasks.length+' 页练习')}</summary>
      <div class="inside"><h3>讲解证据</h3><div class="pagelinks">${g.teaching.map(p=>toPage(p)).join('')}</div>
      ${g.check?checkHTML(g):''}${g.tasks.length?`<h3>检查证据</h3><div class="pagelinks">${g.tasks.map(p=>toPage(p,'p.'+p.n+'　'+p.question.code+' · '+p.question.command+' · '+p.question.marks+' 分')).join('')}</div>`:''}
      <a href="${route(g.teaching.at(-1).seg)}">查看相应教学段 →</a></div></details>`,
      (g,k)=>(!$('#chapter').value||g.s===Number($('#chapter').value))&&(!$('#kind').value||($('#kind').value==='check'?g.check:g.tasks.length))&&
        match([g.id,g.description,g.check,...g.tasks.map(p=>p.question.code),...g.teaching.map(p=>p.seg.title)],k));
  }
  const findingHTML=([name,effect,change,criteria],auto=false)=>`<div class="finding ${auto?'auto':''}"><h3>${auto?'自动提示 · ':'改版前 · '}${esc(name)}</h3>
      <dl>${definition('教学影响',effect)}${definition(auto?'核对方法':'整改建议',change)}${definition('验收方式',criteria)}</dl></div>`;
  const auditPath=p=>'#audit/'+p.s+'/'+p.id;
  function auditItem(p,focus) {
    const q=p.question;
    const media=p.media.length?p.media.join('、'):'未检测到独立媒体标签';
    const excerpt=q?[q.prompt,...q.points,q.sample]:p.steps;
    return `<details class="record" ${focus===p?'open id="spot"':''}><summary><b>S${p.s} · p.${p.n}</b><span>${esc(p.title)}<small>${num(p.l)}　${p.type}　${esc(q?q.code:media)}</small></span>
      <span class="badges">${p.findings.map(f=>badge('原 '+f[2]+' · 已改',f[2])).join('')}${p.flags.length?badge('提示 '+p.flags.length,'warn'):!p.findings.length?badge('已采集'):''}</span></summary>
      <div class="inside"><div class="actions">${toPage(p,'英文 p.'+p.n)} <a href="${route(p.seg)}">第 ${num(p.l)} 课 · ${esc(p.seg.title)}</a> <a href="${auditPath(p)}">本条链接</a></div>
      ${p.change?`<p class="hint"><b>本轮处理</b>　${esc(p.change)}</p>`:''}
      ${p.findings.map(f=>findingHTML(f.slice(3))).join('')}
      <p class="dim">页面证据　${esc(media)} · ${p.steps.length+(q?2:0)} 个状态 · 最多 ${p.words} 个空白分词${p.small?' · SVG 小字 '+p.small+' px':''} · 投屏 / 窄屏纵向超出 ${p.scroll} / ${p.mobileScroll} px</p>
      ${p.reviewTips.map(item=>findingHTML(item,true)).join('')}
      <dl>${definition('建议媒介',p.guidance[0])}${definition('课堂核对',p.guidance[1])}${definition('本段任务',p.seg.goal)}${definition('课堂验收',p.seg.stop)}</dl>
      <details class="compact"><summary>${q?'题干、讲评要点与范答':'默认步骤摘录'} · 对照原页复查</summary><ol class="extract">${excerpt.map(t=>`<li lang="en">${esc(t||'本步以图示或控件为主，请打开原页。')}</li>`).join('')}</ol></details>
      </div></details>`;
  }
  function audit(s,id) {
    const focus=bySlide.get(s+'/'+id);
    const levels=['P0','P1','P2'];
    main.innerHTML=intro('Page review　/　01–08','逐页审查',pages.length+' 页均留有课堂证据。人工记录 '+findings.length+' 项具体问题。原问题保留作对照。展开记录查看改版结果和现行课件。自动提示中保留了有教学价值的长追踪与数据表。')+
      `<div class="actions"><a href="pages.tsv" download>下载逐页清单 ↓</a><a href="#report/REVIEW">审查报告</a><a href="#report/media">素材与授权核对</a></div>
      <details class="method"><summary>分章统计与优先事项</summary>
      <div class="matrix"><table><thead><tr><th>章节</th><th>课件页</th><th>练习页</th><th>P0</th><th>P1</th><th>P2</th><th>自动提示页</th></tr></thead>
      <tbody>${chapters.slice(1,9).map(([name],i)=>{
        const group=pages.filter(p=>p.s===i+1);
        const scores=levels.map(v=>group.filter(p=>p.findings.some(f=>f[2]===v)).length);
        return `<tr><th><a href="#audit/${i+1}">${pad(i+1)} · ${name}</a></th>${[group.length,group.filter(p=>p.question).length,...scores,group.filter(p=>p.flags.length).length].map(v=>`<td>${v}</td>`).join('')}</tr>`;
      }).join('')}</tbody></table></div>
      <p>优先复核 ${pages.filter(p=>p.findings.some(f=>f[2]==='P0')).map(p=>`<a href="${auditPath(p)}">S${p.s} p.${p.n}</a>`).join('、')}。打开记录后，从教案链接查看演示步骤。</p></details>
      <details class="method"><summary>如何区分问题与自动提示</summary><p>P0 影响正确性，P1 影响初学理解或材料使用，P2 改善表达与使用体验。人工记录含证据、影响、改法及验收。其余页面只标注已完成的采集或待复核项目。建议媒介与课堂核对按页面类型生成。</p>
      <p>自动提示依据是投屏 SVG 小字低于 12 px、非题目页面空白分词达到 150、默认步骤达到 12、窄屏纵向超出至少 300 px 或投屏超出 6 px。统计含标签和数字，容器可滚动也会触发。摘录每步限 260 个字符。请结合图示和操作判断。</p></details>
      <div class="filters">${chapterFilter(s)}${filter('severity','优先级',options([['','全部记录'],['issues','人工问题'],...levels.map(v=>[v,v+' · '+findings.filter(f=>f[2]===v).length+' 项']),['flag','自动提示']]))}
      ${filter('kind','页面类型',options([['','所有类型'],...types.map(t=>[t,t])]))}${search('搜索页面','页码、标题、题号或问题')}</div>`+resultBox;
    const offset=focus?Math.floor((focus.n-1)/50)*50:0;
    listing(pages,p=>auditItem(p,focus),(p,k)=>{
      const sev=$('#severity').value;
      return (!$('#chapter').value||p.s===Number($('#chapter').value))&&(!$('#kind').value||p.type===$('#kind').value)&&
        (!sev||(sev==='flag'?p.flags.length:p.findings.some(f=>sev==='issues'||f[2]===sev)))&&
        (/^\d+$/.test(k)?p.n===Number(k):match([p.title,p.id,num(p.l),p.question?.code,p.seg.title,p.media,p.goals,p.findings,p.change,p.flags],k));
    },offset);
    $('#spot')?.scrollIntoView();
  }
  function retire() {
    const rows=window.teacherInventory;
    const groups=[...new Set(rows.map(r=>r[0]))];
    const count=name=>rows.filter(r=>r[0]===name).length;
    const label=group=>group.endsWith('删除')?'已退役 · 原分类「'+group+'」':group;
    main.innerHTML=intro('Retirement　/　2026-12-14','第 1–8 章文件退役记录',
      `已按批准清单和 SHA-256 删除 ${(count('可直接删除')+count('迁移后删除')).toLocaleString('en-US')} 个旧文件。当时保留 ${count('正式保留').toLocaleString('en-US')} 个正式文件和 ${count('兼容入口')} 个兼容入口。`)+
      `<div class="actions"><a href="deletion-review.tsv" download>下载已执行清单及 SHA-256 ↓</a><a href="retirement.tsv" download>原始分类与依据 ↓</a><a href="release-check.tsv" download>未跟踪文件与整课包对照 ↓</a><a href="#report/retirement">查看删除后验证</a></div>
      <div class="notice"><b>此处仅展示第 1–8 章退役时的历史清单</b><p>第 9–12 章和第 093 课另有登记。下表保留当时的分类和依据。现行课程无需旧版完整备份，历史审查文档也不随学生课件分发。</p></div>
      <div class="filters">${filter('group','文件分类',options([['','全部分类'],...groups.map(v=>[v,label(v)+' · '+count(v)])]))}${search('查找文件','路径或保留依据')}</div>`+resultBox;
    listing(rows,([group,path,why])=>`<div class="file">${badge(group.endsWith('删除')?'已退役':group)}<div><code>${esc(path)}</code><p>${group.endsWith('删除')?'原分类「'+group+'」 · 原审核依据　':''}${esc(why)}</p></div></div>`,
      (row,k)=>(!$('#group').value||row[0]===$('#group').value)&&match(row,k));
  }


  function render(){
    window.onscroll=null;
    const [page,a,b]=location.hash.slice(1).split('/');
    const n=Number(a),s=chapters[n]&&n<9?n:'';
    if(page==='lesson'&&Number.isInteger(n)&&n>=49&&n<=93)return location.replace('paper2/index.html#lesson/'+n);
    let name='home';
    scrollTo(0,0);
    if(page==='chapter'&&chapters[n]) chapter(n);
    else if(page==='lesson'&&lessons[n]) lesson(n,Number(b));
    else if(page==='audit'){name=page;audit(s,b)}
    else if(page==='goals'){name=page;goalView(s)}
    else if(page==='marking')markingView();
    else if(page==='retire'){name=page;retire()}
    else if(page==='report'&&Object.hasOwn(window.teacherReports,a)){
      name=a==='retirement'?'retire':'audit';
      main.innerHTML=`<article class="report"><div class="actions"><a href="#${name}">← 返回清单</a>
        <a href="#report/REVIEW">总报告</a><a href="#report/media">素材</a><a href="#report/retirement">退役</a>
        <a download href="${a}.md">下载本文 ↓</a></div>${window.teacherReports[a]}</article>`;
    }
    else home();
    document.title=main.querySelector('h1').textContent+' · 9618 教师备课室';
    main.focus({preventScroll:true});
    document.querySelectorAll('nav a').forEach(a=>{
      if(a.hash==='#'+name)a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    });
  }
  function printGuide(type,key) {
    const scope=type==='part'?[segments[key]]:type==='lesson'?lessons[key].segments:segments.filter(seg=>seg.s===key);
    let appendix='';
    if($('#print-questions').checked) {
      appendix=scope.map(seg=>{
        const extras=goals.filter(g=>g.check&&g.teaching.at(-1).seg===seg);
        if(!seg.questions.length&&!extras.length)return '';
        return `<h2>${num(seg.l)} · ${pad(seg.part)}　${esc(seg.title)}</h2>${questions(seg,true)}
          ${extras.map(g=>`<div class="marking"><b>${g.id} · ${esc(g.description)}</b>${checkHTML(g)}</div>`).join('')}`;
      }).join('');
    }
    const notes=$('#print-notes').checked?noteAppendix(scope):'';
    $('#sheets').innerHTML=scope.map(seg=>plan(seg,true)).join('')+notes+(appendix?
      `<section class="appendix"><h1>逐题讲评 · 教师用</h1><p>请配合英文课件中的原题、表格与图示使用。分值依原页标记，教师自拟题单独计分。</p>${appendix}</section>`:'');
    document.body.classList.add('printing');
    window.print();
  }
  $('.skip').onclick=e=>{e.preventDefault();main.focus()};
  main.addEventListener('click',e=>{
    const b=e.target.closest('[data-print]');
    if(b)printGuide(b.dataset.print,Number(b.dataset.key));
    const a=e.target.closest('a[href^="#"]');
    if(a&&a.hash===location.hash&&!e.metaKey&&!e.ctrlKey){e.preventDefault();render()}
  });
  window.addEventListener('afterprint',()=>{
    document.body.classList.remove('printing');
    $('#sheets').replaceChildren();
  });
  window.addEventListener('hashchange',render);
  render();
})();
