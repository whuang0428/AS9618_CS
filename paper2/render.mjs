import {applyReview} from './author/supplements.mjs';
import {segments} from './segments.mjs';
import * as nine from './author/walks9.mjs';
import * as ten from './author/walks10.mjs';
import * as eleven from './author/walks11.mjs';
import * as twelve from './author/walks12.mjs';
import {constructions,scoring,writing,draft} from './author/construction.mjs';
import {evidence as criteria} from './author/evidence.mjs';
import {labHTML} from './labs/build.mjs';
import {visual} from './visuals.mjs';
import {transferVisuals,parcelFlow} from './author/illustrations.mjs';

export const walkthroughs={9:nine,10:ten,11:eleven,12:twelve};
function demonstration({api,notes,labs},page,lab=labs?.[page.id]){
  const {id,lesson}=page;
  const d=api.pages.get(id);
  if(!d)throw Error('Missing demonstration '+id);
  const labels=typeof d.labels==='function'?d.labels({}):d.labels;
  const summary=notes[id]||id.split('--')[0];
  const labLink=lab?`<a class="labLink" href="#${lab}">Full lab ↗</a>`:'';
  const body=`<div class="overline">${String(lesson).padStart(3,'0')}<span class="step"></span><div class="quick">${labLink}<a href="#${summary}--summary">Notes</a></div></div>
   <h1>${api.esc(d.title)}</h1><div class="scene">${d.render(labels.length-1,{})}</div>`;
  return {...page,kind:'walk',title:d.title,labels,body};
}

export const esc=(value='')=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const pad=n=>String(n).padStart(3,'0');
const english=s=>esc(s).replaceAll('&lt;-','←');
const text=s=>s?`<p class="copy">${english(s)}</p>`:'';
const list=items=>items?.length?`<ul class="points">${items.map(s=>`<li>${english(s)}</li>`).join('')}</ul>`:'';
function code(s,label='Pseudocode',offset=0,whole=''){
  if(!s)return '';
  const lines=s.split('\n');
  const rendered=lines.map((l,i)=>`<span class="line"><i>${offset+i+1}</i><code>${english(l).replace(/\b(IF|THEN|ENDIF|ELSE|FOR|TO|NEXT|REPEAT|UNTIL|INPUT|OUTPUT|WHILE|DO|ENDWHILE|DECLARE|FUNCTION|PROCEDURE|RETURNS|RETURN|CALL|ENDPROCEDURE|ENDFUNCTION|CASE|OF|ENDCASE|OTHERWISE|OPENFILE|CLOSEFILE|READFILE|WRITEFILE|CONSTANT|ENDTYPE|TYPE|BYREF|BYVAL)\b/g,'<b>$1</b>')}</code></span>`).join('');
  return `<figure class="program ${lines.length>12?'long':''}"><figcaption>${esc(label)}<button class="enlarge" aria-label="Enlarge listing">${whole?'Full listing ':''}⤢</button></figcaption><pre tabindex="0">${rendered}</pre>${whole?'<template>'+code(whole)+'</template>':''}</figure>`;
}
function pre(s){
  if(!s?.includes('\n'))return text(s);
  const parts=[];
  for(const line of s.split('\n')){
    const listing=/^\s*(?:[\w.[\], ]+\s*(?:←|<-)|(?:DECLARE|CONSTANT|IF|ELSE|ENDIF|CASE|OTHERWISE|ENDCASE|FUNCTION|PROCEDURE|RETURN|ENDPROCEDURE|ENDFUNCTION|FOR|WHILE|ENDWHILE|NEXT|REPEAT|UNTIL|OUTPUT|INPUT|OPENFILE|READFILE|WRITEFILE|CLOSEFILE|TYPE|ENDTYPE|CALL)\b|(?:".+"|'.+'|[0-9]+(?: TO [0-9]+)?)\s*:)/.test(line);
    if(parts.at(-1)?.listing!==listing)parts.push({listing,lines:[]});
    parts.at(-1).lines.push(line);
  }
  return parts.map(p=>(p.listing?code:text)(p.lines.join('\n'))).join('');
}
function excerpts(step){
  if(!step.code || step.code.split('\n').length<=12)return [step];
  const lines=step.code.split('\n'),parts=[];
  for(let start=0;start<lines.length;){
    let limit=Math.min(start+11,lines.length);
    if(limit<lines.length){
      for(let j=limit;j>start+4;j--){
        if(!lines[j].trim()||/^(ENDPROCEDURE|ENDFUNCTION|NEXT|ENDWHILE|ENDIF)\b/.test(lines[j-1])){limit=j;break;}
      }
    }
    parts.push({...step,code:lines.slice(start,limit).join('\n'),codeLabel:'Lines '+(start+1)+'–'+limit+' / '+lines.length,whole:step.code,offset:start});
    start=limit;
    while(start<lines.length&&!lines[start].trim())start++;
  }
  return parts;
}
const table=t=>t?`<div class="scroll"><table class="grid ${t.headers.length>=5?'compact':''}">${(t.title||t.caption)?`<caption>${esc(t.title||t.caption)}</caption>`:''}<thead><tr>${t.headers.map(x=>`<th scope="col">${english(x)}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r=>`<tr>${r.map((v,i)=>i?`<td>${english(v)}</td>`:`<th scope="row">${english(v)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`:'';
const image=(pic,c)=>pic?.asset?`<figure class="pic"><a href="${c.files[pic.asset].file}" target="_blank" class="zoom"><img src="${c.files[pic.asset].file}" alt="${esc(pic.alt)}"${[9,12].includes(c.n)?'':' loading="lazy"'}></a>${pic.caption?`<figcaption>${esc(pic.caption)}</figcaption>`:''}</figure>`:'';
const material=(s,c)=>image(s.image,c)+table(s.table)+code(s.code,s.codeLabel||s.label,s.offset,s.whole);
const reference=(g,c)=>`<aside class="specimen"><h3>${esc(g.stimulus.title)}</h3>${material(g.stimulus,c)}${list(g.stimulus.items)}</aside>`;
function answer(a,c) {
  if(typeof a==='string')return pre(a);
  if (a.type==='diagram')return drawing(a.html);
  if (a.type==='list')return text(a.label)+list(a.items);
  if (a.type==='code')return code(a.text);
  if (a.type==='table')return table(a);
  return material(a,c);
}
function reveal(marks,solution,label='Sample answer',heading='Marking points') {
  return `<div class="feedback">${marks?`<details class="mark"><summary>${heading}</summary><div>${marks}</div></details>`:''}<details class="answer"><summary>${esc(label)}</summary><div>${solution}</div></details></div>`;
}
function drawing(svg){
  return `<figure class="drawing">${svg}<button class="enlarge">Enlarge diagram ⤢</button></figure>`;
}
function task(q,c,fig={}) {
  const prompt=fig.question?row(text(q.prompt),drawing(fig.question)):text(q.prompt)+material(q,c);
  const promptColumn=[11,12].includes(c.n)?`<div>${prompt}</div>`:prompt;
  const question=fig.grid!==undefined?`<div class="task-pane">${promptColumn}${fig.grid}</div>`:prompt;
  const check=fig.check?text(fig.check):'';
  const solution=fig.solution?drawing(fig.solution):fig.table?table(fig.table):pre(q.answer);
  return `<div class="question">${question}${reveal(check,solution+text(fig.note)+(q.solutions||[]).map(a=>answer(a,c)).join('')+(fig.extra||''),'Sample answer','Check your reasoning')}</div>`;
}
function evidence(p,c) {
  const render=(a,i,title)=>`<figure class="sheet"><a href="${c.files[a.asset].file}" class="zoom" target="_blank"><img loading="lazy" width="${a.width}" height="${a.height}" src="${c.files[a.asset].file}" alt="${esc(p.sourceRef)} · ${title} p${a.page}"></a><figcaption>${title} · p${a.page} · Enlarge ↗</figcaption></figure>`;
  const sheets=(a,t)=>`<div class="sheets">${a.map((f,i)=>render(f,i,t)).join('')}</div>`;
  const revision=c.n===11&&p.id==='E086'||p.id==='E108';
  const notice=p.id==='E071'?'Guided reconstruction · Draw both loops before checking the solution.':revision?'Revisited · retrieval practice':p.id==='E109'?'Answer (a) and (c) only. Use (b) as the supplied interface.':'Answer on paper. Open each extract for a larger view.';
  const grid=scoring[p.id], paired=grid&&p.solution.some(a=>a.type==='code');
  const marks=text(p.commandWord)+(grid&&!paired?table(grid):list(p.marking))+sheets(p.ms.extracts,'Official MS');
  const solution=p.solution.map(a=>paired&&a.type==='code'
    ?`<div class="annotated">${answer(a,c)}${table(grid)}</div>`:answer(a,c)).join('')+list(p.mistakes);
  return `<div class="examBody"><div>${sheets(p.qp.extracts,'Question paper')}${p.inserts.length?sheets(p.inserts,'Insert'):''}</div><aside><strong>${p.marks} marks</strong>${text(p.context||notice)}
    ${reveal(marks,solution,paired?'Sample answer & marks by line':'Sample answer')}
    </aside></div>`;
}
const viewer='<dialog id="viewer" aria-label="Enlarged material"><header><button id="bigger">Enlarge</button><button class="close">Return ×</button></header><div></div></dialog>';
const logo='<span class="logo" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';
export const head=(title,links='')=>`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} · AS Computer Science 9618</title><link rel="icon" href="data:,"><link rel="stylesheet" href="deck.css">${links}</head>`;
function paperTask(t,c){
  const pic=(path,alt)=>path?image({asset:path,alt},c):'';
  return `<article class="homework" id="${t.id}"><h3>${esc(t.id)} · ${t.marks} marks</h3>${text(t.prompt)}${table(t.table)}${pic(t.diagram,t.diagramAlt)}${code(t.code,t.codeLabel)}${text(t.codeCaption)}
  <details><summary>Check your work</summary>${list(t.answerPoints)}${table(t.answerTable)}${pic(t.answerDiagram,t.answerDiagramAlt)}${code(t.answerCode,t.answerCodeLabel)}${text(t.commonError)}</details></article>`;
}
export function worksheet(c) {
  return head('Independent practice')+`<body class="printbook"><nav><a href="index.html">← Classroom</a><button onclick="window.print()">Print</button></nav><h1>${esc(c.title)}</h1><p>Teacher-written · Answer on paper. Check each solution after your attempt.</p>
  <div class="jump">${c.lessons.map(l=>`<a href="#lesson-${pad(l.sequenceIndex)}">${pad(l.sequenceIndex)}</a>`).join('')}</div>
  ${c.lessons.map(l=>`<section id="lesson-${pad(l.sequenceIndex)}"><h2>${pad(l.sequenceIndex)} · ${esc(l.title)}</h2>${l.practice.map(q=>paperTask(q,c)).join('')}${l.optionalPractice.length?'<h2>Further practice</h2>'+l.optionalPractice.map(q=>paperTask(q,c)).join(''):''}${c.groups.filter(g=>g.lesson===l.sequenceIndex&&g.challenge).map(g=>`<article class="extension"><h3>${esc(g.challenge.title)}</h3>${text(g.challenge.prompt)}<details><summary>Check your work</summary>${pre(g.challenge.answer)}${g.challenge.answerFlow?`<div style="max-width:28em">${g.challenge.answerFlow}</div>`:''}</details></article>`).join('')}</section>`).join('')}${walkthroughs[c.n]?viewer+'<script src="viewer.js"></script>':''}</body></html>`;
}
const row=(a,b)=>`<div class="split"><div>${a}</div><div>${b}</div></div>`;
function library(c) {
  const pages=[],papers=new Map(c.lessons.flatMap(l=>l.pastPaperQuestions).map(p=>[p.id,p]));
  for(const [index,g] of c.groups.entries()) {
    const concept=g.summary;
    const add=(suffix,phase,title,body,kind='',frames=[])=>{
      const id=g.id+(suffix?'--'+suffix:'');
      pages.push({id,group:g.id,lesson:g.lesson,phase,title,body,kind,frames});
    };
    const evidencePanel=visual(g)||reference(g,c);


    add('','Observe',g.question,'','opening');
    const recall=g.prerequisite;
    add('prepare','Recall',recall.title,row(text(recall.body)+material(recall,c),reference(g,c)),'recall');
    const explain=(s,i,worked=false)=>{
      const proof=material(s,c)|| (worked?image(g.worked.image,c):'');
      const setup=s.setup??g.worked.setup;
      const context=worked?`<aside class="brief"><strong>Given</strong>${text(setup)}</aside>`:evidencePanel;
      return `<div class="frame" data-step="${i+1}"><h1>${esc(s.title)}</h1>${row(text(s.body)+(worked&&proof?`<small>${english(setup)}</small>`:''),proof||context)}</div>`;
    };
    const frames=(items,isWorked)=>items.flatMap((s,i)=>excerpts(s).map(part=>explain(part,i,isWorked)));
    add('explain','Explore',g.title,'','sequence',frames(g.steps,false));
    const worked=frames(g.worked.steps,true);
    const conclusion=g.worked.conclusionDiagram
      ?row(text(g.worked.setup)+text(g.worked.conclusion),drawing(g.worked.conclusionDiagram))
      :row(text(g.worked.setup),`<aside class="brief"><strong>What the result shows</strong>${text(g.worked.conclusion)}</aside>`);
    worked.push(`<div class="frame"><h1>${esc(g.worked.title)}</h1>${conclusion}</div>`);
    add('worked','Worked example',g.worked.title,'','sequence',worked);
    if(g.lab)add('experiment','Try it',concept.title,`<div class="lab-prompt">${english(g.experimentPrompt)}</div>${labHTML(c.n,g)}`,'experiment');
    const tips=g.examTips??[...new Set(g.objectiveIds.map(o=>o.split('.').slice(0,2).join('.')))].flatMap(k=>criteria[k]||[]);
    const points=tips.length?'<details class="examTips"><summary>Exam technique</summary>'+tips.map(t=>text(t.en)+'<small>'+esc(t.ref||'Syllabus application')+'</small>').join('')+'</details>':'';
    const facts=walkthroughs[c.n]?.summary?.(g)??table({headers:['Key idea','What to write'],rows:concept.rows})+'<aside>';
    add('summary','Summary',concept.title,`<div class="summaryBody">${facts}<strong>Model response</strong>${pre(concept.model)}${points}</aside></div>`,'summary');
    const [taskTitle='Your turn',check,grid]=walkthroughs[c.n]?.checkpoints[g.id+'--check']||[];
    if(g.id==='s9-u14'){
      const prompts=g.check.prompt.split('\n\n').slice(1);
      const tests=prompts.map((prompt,i)=>{
        const exhibit=i===1?image(g.check.image,c):i===3?code(g.check.code,g.check.codeLabel):'';
        const question=exhibit?row(text(prompt),exhibit):text(prompt);
        const [hint,example]=nine.conversions[i];
        const feedback=reveal(text(hint),answer(g.check.solutions[i],c)+text(example),
          'Sample answer · '+'ABCD'[i],'Check your reasoning');
        return `<div class="frame"><h1>Representation ${i+1} of 4</h1>${question}${feedback}</div>`;
      });
      add('check','Teacher-written · Independent check','Four representations','','independent',tests);
    }else if(g.id==='s9-u20'){
      const identifiers=table({headers:['Identifier','Type','Purpose'],rows:[
        ['Index','INTEGER','Position in the input stream'],['Mass','REAL','Current mass in kg'],
        ['AcceptedCount','INTEGER','Number of qualifying parcels'],['TotalMass','REAL','Sum of accepted masses in kg'],
        ['MeanMass','REAL','Mean in kg when the count is positive']
      ]});
      const trace=table({headers:['Mass','Accept?','AcceptedCount','TotalMass'],rows:[
        ['1.9','No',0,0],[2,'Yes',1,2],[3.5,'Yes',2,5.5],[5,'Yes',3,10.5],[5.1,'No',3,10.5]
      ]});
      const note='Only after the fifth input are both totals final. When no parcel qualifies, the divisor is zero, so take the message branch without calculating a mean.';
      add('check','Teacher-written · Independent check',taskTitle,task(g.check,c,{
        check,extra:table(nine.responsibilities)+text(note)+identifiers+drawing(parcelFlow)+trace
      }),'independent');
    }else add('check',g.id==='s9-u15'?'Teacher-written · Guided trace':'Teacher-written · Independent check',taskTitle,task(g.check,c,{check,grid}),'independent');
    for (const id of g.papers) {
      const p=papers.get(id);
      pages.push({id:id.toLowerCase(),group:g.id,lesson:g.lesson,phase:'Cambridge · '+p.id,title:p.sourceRef,body:evidence(p,c),kind:'exam',frames:[]});
    }
    const [title='Apply it independently',hint,sheet]=walkthroughs[c.n]?.checkpoints[g.id+'--transfer']||[];
    add('transfer','Teacher-written · New context',title,task({prompt:concept.transfer,answer:concept.answer},c,
      {...transferVisuals[g.id],check:hint,grid:sheet}),'independent');
  }
  return pages;
}

function exampleView(c,e){
  if(!e)return '';
  if(e.file)return image({asset:'/assets/course-v3/section-'+c.n+'/'+e.file,alt:e.alt},c);
  if(e.position){const g=c.groups[e.position-1];return visual(g)||reference(g,c);}
  if(e.special==='modules')return drawing(`<svg viewBox="0 0 600 285" role="img" aria-label="Book tickets calls Read request, Check seats and Issue tickets"><g stroke="#154c3e" fill="none" stroke-width="3"><path d="M300 76V125H100V178 M300 125H500V178 M300 125V178"/></g><g text-anchor="middle" font-size="21"><rect x="194" width="212" y="10" height="66" fill="#154c3e"/><text x="300" y="51" fill="white">Book tickets</text>${[['Read request','Get quantity'],['Check seats','Decide if it fits'],['Issue tickets','Record sale']].map(([a,b],i)=>`<g transform="translate(${i*200},0)"><rect x="6" y="178" width="188" height="58" fill="#e5efc8" stroke="#154c3e"/><text x="100" y="214">${a}</text><text x="100" y="268" font-size="18">${b}</text></g>`).join('')}</g></svg>`);
  return table(e);
}
function buildSteps(key){
  const w=constructions[key];
  const frames=w.steps.flatMap((s,i)=>{
    const brief=`<div class="spec">${english(s.brief??w.brief)}</div>`;
    const program=s.listing??w.listing;
    const gap=draft(key,i+1),complete=i+1>=Math.max(w.listingFrom??1,writing[key].at(-1).step);
    const prompt=brief+text(s.body);
    const listing=code(s.code,'Pseudocode',0,complete?program:'');
    const full=complete?`<figure class="listing"><button class="enlarge">Full listing ⤢</button><template>${code(program)}</template></figure>`:'';
    const result=`<div class="frame" data-step="${i+1}"><h1>${esc(s.title)}</h1>${s.code?row(prompt+table(s.table),listing):row(prompt+full,table(s.table))}</div>`;
    if(!gap)return [result];
    const pause=`<div class="frame draft" data-step="${i+1}"><h1>Complete the code on paper</h1>${row(brief+text(gap.prompt),code(gap.code,'Your turn'))}</div>`;
    return [pause,result];
  });
  return {phase:'From brief to code · '+w.title,title:w.title,kind:'construction',frames};
}
function lessonPage(c,s,item,i){
  const id=item.id||(i?s.id+'--'+(item.suffix||item.write||'part'+(i+1)):s.id);
  const page={id,group:s.id,lesson:s.lesson,title:item.title||s.title,phase:'Paper 2 · '+(c.n===93?'Review':'Section '+c.n),kind:'focus',frames:[]};
  if(item.panels){
    const frames=item.panels.map((panel,j)=>{
      const body=panel.html??lessonPage(c,s,panel,i).body;
      return `<div class="frame" data-step="${j+1}"><h1>${esc(panel.title||page.title)}</h1>${body}</div>`;
    });
    return {...page,frames};
  }
  if(item.html)return {...page,body:item.html};
  if(item.paperTask){
    const [title,check,grid=c.n===10?'':undefined]=walkthroughs[c.n]?.checkpoints[id]||[page.title];
    return {...page,title,kind:'independent',phase:'Teacher-written · Trace',body:task(item.paperTask,c,{check,grid})};
  }
  if(item.write)return {...page,...buildSteps(item.write)};
  if(item.walk)return demonstration(walkthroughs[c.n],page);
  if(item.review){
    const g=s.groups[0];
    return {...page,body:row(text(g.observe)+text(g.question),reference(g,c))+reveal('',pre(g.summary.model)+table(g.reviewTable))};
  }
  const demo=exampleView(c,item.example);
  const prompt=text(item.body);
  const body=item.code?row(prompt+demo,code(item.code)):item.example?.headers?prompt+demo:row(prompt,demo);
  return {...page,body};
}
function route(c){
  const source=library(c);
  const available=new Map(source.filter(p=>p.kind!=='opening').map(p=>[p.id,p]));
  const pages=[], fullLabs=[], segmentOf=new Map();
  c.segments=segments(c);
  for(const s of c.segments){
    s.page=pages.length+1;
    const take=(id,prompt)=>{
      const p=available.get(id);
      if(!p)throw Error('Missing or reused slide '+id);
      if(prompt)p.body=p.body.replace(/<div class="lab-prompt">.*?<\/div>/s,`<div class="lab-prompt">${english(prompt)}</div>`);
      available.delete(id);
      const slide={...p,group:s.id};
      if(walkthroughs[c.n]&&p.kind==='experiment'){
        const lab=id+'--lab';
        fullLabs.push({...slide,id:lab,from:id});
        pages.push(demonstration(walkthroughs[c.n],slide,lab));
      }else if(walkthroughs[c.n]?.api.pages.has(id)){
        pages.push(demonstration(walkthroughs[c.n],slide));
      }else pages.push(slide);
    };
    const place=(item,i)=>{
      if(item.lab)take(c.groups[item.lab-1].id+'--experiment',item.prompt);
      else if(item.variant)take(c.groups[item.position-1].id+'--'+item.variant);
      else pages.push(lessonPage(c,s,item,i));
    };
    s.items.forEach((item,i)=>{if(!item.afterPaper)place(item,i);});
    for(const id of s.papers)take(id.toLowerCase());
    s.items.forEach((item,i)=>{if(item.afterPaper)place(item,i);});
    s.endPage=pages.length;
    s.slides=pages.slice(s.page-1).map(({id,title,kind})=>({id,title,kind}));
    for(const g of s.groups){
      segmentOf.set(g.id,s);
      Object.assign(g,{segment:s.id,entry:s.slides.some(p=>p.id===g.id)?g.id:s.id,page:s.page,endPage:s.endPage});
    }
  }
  const support=applyReview(c,source,available,pages,segmentOf);
  const chapter=walkthroughs[c.n];
  if(chapter?.summary){
    const topics=new Map(c.groups.map(g=>[g.id,g.summary.title]));
    for(const [i,page] of support.entries()){
      // Keep the original frame numbers for the archived lesson redirects.
      if(chapter.api.pages.has(page.id))support[i]=demonstration(chapter,page);
      else if(page.kind==='independent'){
        page.menuTitle=(page.id.endsWith('--check')?'Check · ':'Apply · ')+topics.get(page.id.split('--')[0]);
      }
    }
  }
  support.push(...fullLabs);
  return {pages,support};
}
export function presentation(c) {
  const {pages,support}=route(c);
  const interactive=walkthroughs[c.n];
  const styles=interactive?interactive.styles.map(f=>`<link rel="stylesheet" href="${f}">`).join(''):'';
  const scripts=interactive?interactive.scripts.map(f=>`<script src="${f}"></script>`).join(''):'';
  const renderBody=p=>p.kind==='walk'?p.body:`<div class="overline">${pad(p.lesson)} <span>${esc(p.phase)}</span>${p.frames.length?'<b class="step"></b>':''}</div>
   ${p.frames.length?p.frames.join(''):`<h1>${esc(p.title)}</h1>${p.body}`}`;
  const label=c.n===93?'Review':'Section '+c.n;
  const labels={summary:'Summary',experiment:'Lab',worked:'Example',check:'Check',transfer:'Transfer',prepare:'Recall',explain:'Steps'};
  const links=interactive?'':c.segments.map(s=>`<li data-lesson="${pad(s.lesson)}"><a class="topic" href="#${s.id}"><b>${pad(s.lesson)}</b> ${esc(s.title)}</a>
    <span>${s.slides.slice(1).map(p=>`<a href="#${p.id}">${esc(p.kind==='experiment'?'Lab':p.kind==='construction'?'Write code':p.kind==='exam'?p.id.toUpperCase():p.title)}</a>`).join('')}</span>
    <details class="extras"><summary>Extra practice &amp; notes</summary>${s.groups.filter(g=>g.extras.length).map(g=>`<div><b>${esc(g.summary.title)}</b><span>${g.extras.map(k=>`<a${k==='summary'?' class="summaryLink"':''} href="#${g.id}--${k}">${labels[k]}</a>`).join('')}</span></div>`).join('')}</details></li>`).join('');
  const alias=new Map(c.segments.map(s=>[s.id,s.groups.map(g=>`<i data-unit="${g.id}" ${g.id===g.entry?'':`id="${g.id}"`}></i>`).join('')]));
  for(const [id,target] of c.redirects)alias.set(target,(alias.get(target)||'')+`<i id="${id}" data-redirect hidden></i>`);
  const slides=[...pages,...support].map((p,i)=>`<section class="slide ${p.kind}${i||interactive?'':' active'}${i>=pages.length?' support':''}" id="${p.id}" data-lesson="${pad(p.lesson)}" data-group="${p.group}" data-title="${esc(p.menuTitle||p.title)}">
   <div class="canvas">${alias.get(p.id)||''}${renderBody(p)}</div></section>`).join('\n');

  const html=head(c.title,'<link rel="stylesheet" href="labs.css">'+styles)+`<body class="deck">
  <header class="mast"><a class="brand" href="../index.html">${logo}<span>Computer Science <b>9618</b></span></a><a href="#${interactive?'opening':pages[0].id}" class="chapter">${label}<span> · ${esc(c.title)}</span></a>
    <nav>${interactive?'<button id="resume" hidden>Resume</button>':''}<button id="extras">Extras</button><button id="contents" aria-haspopup="dialog">☰ Contents</button><button id="full" aria-label="Full screen" title="Full screen">⛶</button></nav></header>
  <noscript><style>.slide,.frame{display:block!important;overflow:visible!important}.deck{height:auto!important;display:block!important;overflow:visible!important}.mast nav,.controls,.p2-lab{display:none!important}</style><a href="checks.html">Independent practice</a></noscript>
  <main tabindex="-1" id="stage">${interactive?interactive.opening:''}${slides}</main>
  <footer class="controls"><span id="counter" aria-live="polite"></span><span id="unit"></span><progress max="${pages.length}" value="1"></progress>
    <nav>${interactive?'<button id="return" hidden>Return</button><button id="reset">Reset</button>':''}<button id="prev" aria-label="Previous">←</button><button class="primary" id="next">Next →</button></nav></footer>
  <dialog id="outline" aria-label="Contents"><header><h2>${esc(c.title)}</h2><button class="close" aria-label="Close">×</button></header><div class="filters"><input type="search" id="find" aria-label="Search topics" placeholder="${interactive?'Page, topic':'Topic'}, lesson or paper"><label><input type="checkbox" id="summaries"> Summaries only</label><button id="read">Full reading</button><a href="checks.html">Practice</a></div>${interactive?'<p id="found" role="status"></p>':''}<ol>${links}</ol></dialog>
  ${viewer}
  <script src="labs.js"></script>${scripts}<script src="deck.js"></script></body></html>`;
  const meta=slides=>slides.map(({body,frames,menuTitle,...p})=>({...p,title:menuTitle||p.title,steps:p.labels?.length||frames.length||1,
    originalSteps:frames.map(f=>Number(f.match(/data-step="(\d+)"/)?.[1]||1))}));
  return {html,pages:meta(pages),support:meta(support)};
}
