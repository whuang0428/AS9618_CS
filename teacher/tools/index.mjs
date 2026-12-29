// Build the searchable local inventory and the spreadsheet from the same model as the site.
import {readFileSync, writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {reports} from './reports.mjs';

const path=name=>new URL('../'+name,import.meta.url);
const require=createRequire(import.meta.url);
global.window=global;
global.teacherSegments=[];
global.teacherFindings=[];
global.teacherNotes={};
const noteSections=[1,2,3,4,5,6,7,8,48];
const html=readFileSync(path('index.html'),'utf8');
const noteFiles=[...html.split('src="model.js"')[0].matchAll(/src="(notes-\d+)\.js"/g)].map(m=>m[1]);
assert.deepEqual(noteFiles,noteSections.map(s=>'notes-'+s));
for (const file of ['course-data','lessons-1-3','lessons-4-5','lessons-6-8','lesson-48','checks',...noteFiles,'model']) require('../'+file+'.js');
const {pages,goals,segments,bySlide,findings,lessons,review}=global.guide;
const {hash}=global.teacherCourse;
assert.equal(createHash('sha256').update(readFileSync(path('../scripts/course-v3-contract.json'))).digest('hex'),hash);
assert.equal(bySlide.size,823);
assert.equal(lessons.length,49);
assert.equal(segments.length,129);
assert.equal(findings.length,pages.flatMap(p=>p.findings).length);
assert.equal(new Set(goals.map(g=>g.id.split('.A')[0])).size,84);
assert.equal(goals.length,328);
assert.equal(goals.filter(g=>g.check).length,45);
assert.equal(pages.filter(p=>p.summary).length,130);
assert.equal(pages.filter(p=>p.question).length,255);
assert.equal(pages.reduce((n,p)=>n+p.steps.length+(p.question?2:0),0),2524);
assert.equal(pages.filter(p=>p.s===8).reduce((n,p)=>n+p.steps.length,0),409);
assert.equal(review.length,36);
// Validate handwritten notes against the original teaching pages, independently of the UI.
const bodies=new Set();
const reviewPage=readFileSync(path('../'+lessons[48].entry),'utf8');
const reviewHeadings=[...reviewPage.split('id="summary"')[1].matchAll(/<article><h3>([^<]+)<\/h3>/g)].map(m=>m[1]);
assert.deepEqual(reviewHeadings,lessons[48].segments.map(seg=>seg.notes[1].page.title));
for(const s of noteSections){
  const isReview=s===48;
  const ids=isReview?['unit-','summary-'].flatMap(prefix=>lessons[48].segments.map(seg=>prefix+seg.part)):
    pages.filter(p=>p.s===s&&p.n!==1&&!p.question).map(p=>p.id);
  const file=readFileSync(path('notes-'+s+'.js'),'utf8');
  const keys=[...file.matchAll(/^\s*['"]([\w-]+)['"]\s*:/gm)].map(m=>m[1]);
  assert.deepEqual(keys,ids,'Missing, duplicate or misplaced page in notes-'+s);
  assert.deepEqual(Object.keys(teacherNotes[s]),ids);
  const entries=segments.filter(seg=>isReview?seg.l===48:seg.s===s).flatMap(seg=>seg.notes);
  assert.deepEqual(entries.map(e=>e.page.id).sort(),[...ids].sort());
  for(const {page,note} of entries){
    const key=s+'/'+page.id;
    if(isReview)assert.ok(reviewPage.includes('id="'+page.href.split('#')[1]+'"'),key);
    assert.ok(Array.isArray(note)&&note.length===4&&note.every(v=>typeof v==='string'&&/\p{Script=Han}/u.test(v)),key);
    const body=note.slice(1).join('\n');
    assert.ok(!bodies.has(body),'Repeated teaching notes at '+key);
    bodies.add(body);
  }
}
console.log('Paper 1 verified',bodies.size,'Chinese notes including 8 review units and 8 summaries.');
assert.equal(goals.filter(g=>g.tasks.length).length,285);
const checks=JSON.parse(readFileSync(path('../scripts/curriculum/independent-checks.json')));
assert.equal(checks.length,68);
for(const {lesson,after,prompt,objective} of checks){
  const lessonGuide=lessons[lesson];
  const slide=bySlide.get(lessonGuide.s+'/'+after);
  assert.equal(slide.l,lesson);
  const pair=objective ? window.teacherChecks[objective].slice(2) : [slide.seg.test,slide.seg.answer];
  assert.ok(pair[0]===prompt && pair[1],lesson+'/'+after);
}
assert.deepEqual(goals.filter(g=>!g.tasks.length).map(g=>g.id).sort(),checks.map(c=>c.objective).filter(Boolean).sort());
assert.equal(segments.flatMap(seg=>seg.questions).length,255+36);
for(const g of goals) {
  assert.ok(g.teaching.length,g.id);
  if(g.check){
    assert.ok(g.check.length===4 && g.check[2] && g.check[3],g.id);
    if(g.check[0])assert.ok(g.related,g.id);
  }
  if(g.tasks.length)assert.ok(g.teaching[0].n<g.tasks[0].n,g.id);
}
for(const l of lessons.slice(1))assert.ok(l.segments.length,l.l);
for(const seg of segments){
  for(const k of ['title','goal','prep','lead','steps','ask','expect','follow','trap','test','answer','stop','work'])assert.ok(seg[k]?.trim(),seg.id+' '+k);
  if(seg.l!==48)assert.ok(seg.pages.some(p=>p.id===seg.id),seg.id);
  for(const m of (seg.steps+' '+seg.work).matchAll(/#([a-z0-9-]*[a-z][a-z0-9-]*)/g))assert.ok(bySlide.has(seg.s+'/'+m[1]),m[1]);
}
for(const p of pages){
  assert.ok(p.seg,p.id);
  if(p.findings.length || p.flags.length)assert.ok(p.change,p.s+'/'+p.id);
  assert.ok(p.goals.every(id=>goals.some(g=>id===g.id)),p.id);
}
const inventory=readFileSync(path('retirement.tsv'),'utf8').trimEnd().split(/\r?\n/).slice(1).map(line=>line.split('\t'));
assert.ok(inventory.every(row=>row.length===3));
assert.equal(new Set(inventory.map(row=>row[1])).size,inventory.length);
const deletion=readFileSync(path('deletion-review.tsv'),'utf8').trimEnd().split(/\r?\n/).slice(1).map(line=>line.split('\t'));
assert.ok(deletion.every(row=>row.length===4 && /^[0-9a-f]{64}$/.test(row[2])));
assert.deepEqual(deletion.map(([group,file,,why])=>[group,file,why]),inventory.filter(r=>r[0].endsWith('删除')));
const register=JSON.parse(readFileSync(path('../scripts/retired-course-files.json')));
const frozen={...register.initial,...register.additional};
assert.deepEqual(deletion.map(row=>row[1]).sort(),Object.keys(frozen).sort());
for (const [,file,digest] of deletion) assert.equal(frozen[file],digest,file);
for (const [category,file] of inventory) assert.equal(Object.hasOwn(frozen,file),category.endsWith('删除'),file);
const header=['章','页','课号','标题','类型','英文课件','审查入口','教案入口','细分目标','默认状态数','媒体标签','最大分词','最小SVG字高(px)','投屏纵向超出(px)','窄屏纵向超出(px)','原优先级','改版前证据','教学影响','具体改法','验收方式','本轮处理','自动信号','课堂复核方法','本段目标','停课判据','题号','分值','命令词','建议媒介或作答形式','课堂核对（按内容类型）'];
const rows=pages.map(p=>{
  const findingsAt=i=>p.findings.map(f=>f[i]).join(' / ');
  const q=p.question;
  return [p.s,p.n,p.l,p.title,p.type,p.href,'index.html#audit/'+p.s+'/'+p.id,'index.html#lesson/'+p.l+'/'+p.seg.part,
    p.goals.join(' '),p.steps.length+(q?2:0),p.media.join('、'),p.words,p.small||'',p.scroll,p.mobileScroll,
    ...[2,3,4,5,6].map(findingsAt),p.change,p.flags.join('、'),p.reviewTips.map(t=>t[2]+t[3]).join(' '),
    p.seg.goal,p.seg.stop,q?.code,q?.marks,q?.command,...p.guidance];
});
const cell=value=>String(value??'').replace(/\s+/g,' ').replace(/^([=+@-])/,"'$1");
const tsv='\uFEFF'+[header,...rows].map(row=>row.map(cell).join('\t')).join('\r\n')+'\r\n';
const files={'inventory.js':'// From retirement.tsv via teacher/tools/index.mjs\nwindow.teacherInventory = '+JSON.stringify(inventory)+';\n','pages.tsv':tsv};
files['reports.js']='// From the three Markdown reports via teacher/tools/index.mjs\nwindow.teacherReports = '+JSON.stringify(reports)+';\n';
// Ship the lookup as local data so the teacher can search it under file://.
const teaching={}, selected=new Set();
const course=JSON.parse(readFileSync(path('../scripts/course-v3-contract.json')));
const paper2=JSON.parse(readFileSync(path('paper2/data.js'),'utf8').split('window.paper2Teacher=')[1].trim().slice(0,-1));
assert.equal(paper2.courseRoot,'../../web/course-v3/');
assert.equal(paper2.segments.length,68);
assert.equal(Object.keys(paper2.objectives).length,103);
assert.equal(Object.keys(paper2.lessons).length,45);
for(const lesson of course.lessons){
  if(lesson.sequenceIndex>48){
    const plan=paper2.lessons[lesson.sequenceIndex],parts=paper2.segments.filter(s=>s.lesson===lesson.sequenceIndex);
    const folder=paper2.sections.find(c=>c.n===plan.n).folder;
    assert.equal(lesson.presentation,'web/course-v3/'+folder+'/index.html#'+parts[0].id);
    assert.deepEqual(lesson.practice.map(q=>q.id),plan.practice);
    assert.deepEqual(lesson.optionalPractice.map(q=>q.id),plan.optional);
    assert.deepEqual(lesson.pastPaperQuestions.map(q=>q.id),parts.flatMap(s=>s.exams.map(q=>q.id)));
    if(lesson.kind==='teaching')assert.deepEqual(lesson.knowledgeUnits.map(u=>u.id),parts.flatMap(s=>s.units.map(u=>u.id)));
  }
  if(lesson.kind==='teaching'){
    const route=(lesson.presentation||lesson.route).split('#')[0];
    for(const {id,heading} of lesson.knowledgeUnits){
      assert.ok(!Object.hasOwn(teaching,id),id);
      teaching[id]={lesson:lesson.sequenceIndex,title:heading,href:'../'+route+'#'+id};
    }
  }
  for(const q of lesson.pastPaperQuestions) for(const {part} of q.parts)
    selected.add(`9618/${q.component}/${q.series==='May/June'?'S':'W'}/${String(q.year).slice(-2)} Q${part}`);
}
const marking=readFileSync(path('../scripts/curriculum/mark-scheme-review.tsv'),'utf8').trimEnd().split(/\r?\n/).slice(1)
  .map(line=>{
    const [ref,marks,ms,ids,criteria]=line.split('\t');
    const anchors=ids.split(' ');
    for(const id of anchors) assert.ok(teaching[id]?.title,ref+' '+id);
    if(ref.startsWith('9618/2')){
      const evidence=paper2.evidence[ref];
      assert.deepEqual([evidence.marks,evidence.ms,evidence.anchors,evidence.credits.join(' | ')],[marks,ms,anchors,criteria],ref);
    }
    return {ref,marks,ms,anchors,criteria,selected:selected.has(ref)};
  });
assert.equal(marking.filter(m=>m.selected).length,selected.size);
files['reports.js']+='window.teacherMarking = '+JSON.stringify({teaching,marking})+';\n';
for(const [name,text] of Object.entries(files)){
  if(process.argv.includes('--check'))assert.ok(readFileSync(path(name),'utf8')===text,name+' is stale');
  else writeFileSync(path(name),text);
}
console.log('Paper 1 verified 48 lessons, 129 segments, 823 pages, 328 objectives, '+findings.length+' findings and '+inventory.length+' file records.');
console.log('Paper 2 verified 45 lessons, 68 segments, 103 objectives and '+Object.keys(paper2.evidence).length+' marking records.');

