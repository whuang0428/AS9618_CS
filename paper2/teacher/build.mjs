import {scoring} from '../author/construction.mjs';
import section9 from '../player/section9/lesson.js';
import section10 from '../player/section10/lesson.js';
import section11 from '../player/section11/lesson.js';
import section12 from '../player/section12/lesson.js';
// The classroom and the teacher site share stable slide ids. Nothing here is
// requested at runtime by a student page, including the Chinese answer keys.
import {readFile, writeFile, mkdir, copyFile} from 'node:fs/promises';
import {join, relative} from 'node:path';

const here = name => new URL(name, import.meta.url);
const players = {9:section9,10:section10,11:section11,12:section12};
const lines = async file => (await readFile(file, 'utf8')).trim().split(/\r?\n/);
const titles = {9:'算法设计与问题解决',10:'数据类型与结构',11:'编程',12:'软件开发',93:'Paper 2 综合复习'};
function requireRow(ok, message) {
  if (!ok) throw Error('教师教案数据不一致 · '+message);
}
async function notes() {
  const lessons={}, topics={};
  let lesson;
  for(const row of await lines(here('segments.txt'))){
    const [key,...items]=row.split('|');
    const header=key.startsWith('@');
    requireRow(items.length===(header?2:6)&&items.every(Boolean),row);
    if(header){
      lesson=Number(key.slice(1));
      const [title,home]=items;
      requireRow(!lessons[lesson],key);
      lessons[lesson]={title,home};
    }else{
      const [intro,teach,board,error,prompt,expected]=items;
      requireRow(!topics[key],key);
      topics[key]={lesson,intro,teach,board:board.replaceAll('\\n','\n'),error,prompt,expected};
    }
  }
  return {lessons,topics};
}
// The page links start a demonstration. A stop in the teaching script opens
// the stated step with the default inputs, just like the classroom selector.
function teachingStops(c,s,teach){
  const links={};
  const seen=new Set();
  for(const [label,p,k] of teach.matchAll(/第 (\d+) 页第 (\d+) 步/g)){
    const slide=s.slides[Number(p)-s.page],page=c.pages[Number(p)-1];
    requireRow(page?.kind==='walk'&&slide?.id===page.id&&Number(k)>1&&Number(k)<=page.steps,s.id+' · '+label);
    links[label]=players[c.n].stepId(page.id,Number(k));
    seen.add(page.id);
  }
  requireRow(s.slides.every(p=>p.kind!=='walk'||seen.has(p.id)),s.id+' · 演示暂停点');
  return links;
}
export async function buildTeacher({root,out,chapters,formal=false}) {
  const {lessons,topics}=await notes();
  const coaching = Object.fromEntries((await lines(here('coaching.txt'))).map(x=>x.split('|')));
  const curriculum=name=>join(root,'scripts','curriculum',name+'-review.tsv');
  const source=new Map((await lines(curriculum('past-paper'))).slice(1).map(row=>{
    const [ref,marks,qp,ms,req]=row.split('\t');
    return [ref,{marks,qp,ms,req}];
  }));
  const evidence={};
  for(const row of await lines(curriculum('mark-scheme'))){
    if(!row.startsWith('9618/2'))continue;
    const [ref,marks,ms,anchors,credits]=row.split('\t');
    const record=source.get(ref);
    requireRow(record?.marks===marks&&record.ms===ms,ref);
    evidence[ref]={...record,anchors:anchors.split(' '),credits:credits.split(' | ')};
  }
  const sections=[],segments=[],objectives={};
  for(const c of chapters){
    const n=c.n, folder=n===93?'lesson-093':'section-'+n;
    sections.push({n,folder,title:titles[n],en:c.title});
    const papers=new Map();
    for(const l of c.lessons){
      const lesson=lessons[l.sequenceIndex];
      requireRow(lesson&&!lesson.n,l.sequenceIndex);
      Object.assign(lesson,{n,en:l.title,practice:l.practice.map(q=>q.id),optional:l.optionalPractice.map(q=>q.id)});
      for(const q of l.pastPaperQuestions){
        const {id,sourceRef,marks,commandWord,marking,solution,mistakes}=q;
        const refs=q.parts.map(part=>{
          const ref='9618/'+q.component+'/'+(q.series.startsWith('May')?'S':'W')+'/'+String(q.year).slice(-2)+' Q'+part.part;
          requireRow(Number(evidence[ref]?.marks)===part.marks,ref);
          return ref;
        });
        requireRow(coaching[id]&&solution.length,id);
        papers.set(id,{id,sourceRef,marks,commandWord,marking,solution,mistakes,refs,coach:coaching[id],lines:scoring[id]});
      }
      if(n!==93)Object.assign(objectives,Object.fromEntries(l.objectives));
    }
    const sources=c.segments.flatMap(s=>s.groups.map(g=>g.id));
    requireRow(sources.length===c.groups.length&&sources.every((id,i)=>c.groups[i].id===id),'section '+n);
    for(const s of c.segments){
      const {lesson,id,page,endPage,title,groups}=s;
      const note=topics[id];
      const slides=s.slides.map(({id,title,kind})=>{
        // Some original bookmarks open the full lab. The page link starts its walk.
        const entry=kind==='walk'?players[n].stepId(id,1):id;
        return entry===id?{id,title,kind}:{id,title,kind,entry};
      });
      requireRow(note?.lesson===lesson&&page>0&&endPage===page+slides.length-1&&slides[0]?.id===id,id);
      const exams=s.papers.map(key=>papers.get(key));
      requireRow(exams.every(Boolean)&&groups.every(g=>g.lesson===lesson&&g.summary?.title),id);
      if(players[n])note.stops=teachingStops(c,s,note.teach);
      const units=groups.map(g=>({id:g.id,title:g.summary.title,extras:[...g.extras]}));
      // A demonstration can precede its home unit (e.g. BYVAL on page 56).
      // Attach the lab to the lesson that uses it without moving the unit bookmark.
      for(const slide of slides.filter(p=>p.kind==='walk'&&p.id.endsWith('--experiment'))){
        const lab=c.support.find(p=>p.kind==='experiment'&&p.from===slide.id);
        requireRow(lab?.id===slide.id+'--lab',slide.id+' · 完整实验');
        const unit=units.find(g=>g.id+'--experiment'===slide.id);
        if(unit)unit.extras.push('experiment--lab');
        else (note.relatedLabs??=[]).push({id:lab.id,title:lab.title});
      }
      const goals=[...new Set(groups.flatMap(g=>g.objectiveIds||[]))];
      segments.push({...note,id,n,page,endPage,title,slides,units,exams,goals});
    }
  }
  const seen=new Set(segments.flatMap(s=>s.units.map(g=>g.id)));
  requireRow(seen.size===134&&segments.length===Object.keys(topics).length,'134 个原始书签与新版教学段');
  requireRow(Object.keys(objectives).every(k=>segments.some(s=>s.goals.includes(k))),'目标映射');
  requireRow(Object.keys(lessons).length===45&&Object.values(lessons).every(l=>l.n),'45 课');
  requireRow(Object.keys(evidence).length===384,'384 条评分登记');
  requireRow(segments.flatMap(g=>g.exams).length===46,'46 组课堂选题');
  requireRow(Object.keys(objectives).length===103,'103 个目标');
  // In the published course only the teacher package may contain these files.
  const dir=formal?join(root,'teacher','paper2'):join(out,'teacher');
  await mkdir(dir,{recursive:true});
  const model={sections,lessons,segments,evidence,objectives};
  let index=await readFile(here('index.html'),'utf8');
  if(formal){
    model.courseRoot=relative(dir,out).replaceAll('\\','/')+'/';
    index=index.replace('href="teacher.css"','href="../teacher.css"')
      .replace('</nav>','<a class="paper-link" href="../index.html">Paper 1 教案</a></nav>')
      .replace('href="../review.html">审阅总览 ↗',`href="${model.courseRoot}index.html" target="_blank" rel="noopener">英文课件 ↗`);
  }else{
    await copyFile(join(root,'teacher','teacher.css'),join(dir,'teacher.css'));
  }
  await Promise.all([
    writeFile(join(dir,'index.html'),index),
    ...['p2.css','app.js'].map(f=>copyFile(here(f),join(dir,f))),
    writeFile(join(dir,'data.js'),'window.paper2Teacher='+JSON.stringify(model)+';\n'),
  ]);
}
