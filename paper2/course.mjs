// Build both the public register and the decks from the same reviewed pages.
import {posix} from 'node:path';
import {buildChapter,load,prepareChapter,folder} from './build.mjs';
import {writeRoutes} from './routes.mjs';
import {buildTeacher} from './teacher/build.mjs';
import {publishedPaperAsset} from '../scripts/course-v3-published-paper-asset.mjs';

const chapters=await Promise.all([9,10,11,12,93].map(load));
const base=n=>'/course-v3/'+folder(n);
const prepared=new Map();
const extracts=q=>[...q.qp.extracts,...q.ms.extracts,...(q.inserts??[])];
const descriptions=new Map(chapters.flatMap(c=>c.lessons.flatMap(l=>l.objectives)));
const syllabus=id=>id.split('.').slice(0,2).join('.');
const practice=({id,commandWord,marks,objectiveIds,previousLesson,afterLesson})=>
  ({id,commandWord,marks,objectiveIds,previousLesson,afterLesson});
const paper=({id,sourceRef,commandWord,marks,objectiveIds,syllabusCode,year,series,component,parts,qp,ms,inserts,sourceType,extractReview})=>
  ({id,sourceRef,commandWord,marks,objectiveIds,syllabusCode,year,series,component,parts,qp,ms,inserts,sourceType,extractReview});

function register(c,l,index){
  const {sequenceIndex:n}=l;
  const gs=c.groups.filter(g=>g.lesson===n);
  const ids=new Set([...l.objectives.map(([id])=>id),...gs.flatMap(g=>g.objectiveIds)]);
  const objectives=Array.from(ids,id=>{
    if(!descriptions.has(id)) throw Error('Unknown learning objective '+id);
    return [id,descriptions.get(id)];
  });
  const pastPaperQuestions=structuredClone(l.pastPaperQuestions);
  for(const q of pastPaperQuestions)for(const e of extracts(q)){
    const item=c.files[e.asset];
    const target=publishedPaperAsset(c.n,q.id,e.asset);
    if(!item||posix.join(base(c.n),item.file)!==target||item.sha256!==e.sha256)
      throw Error('Unregistered Paper 2 extract '+e.asset);
    e.asset=target;
  }
  const route='lesson-'+String(n).padStart(3,'0');
  const common={sequenceIndex:n,kind:n===93?'review':'teaching',section:n===93?'Review':c.n,
    lessonKey:n===93?'REV-P2':'S'+c.n+'-L'+String(index+1).padStart(2,'0'),
    syllabusIds:[...new Set(l.objectives.map(([id])=>syllabus(id)))],
    presentation:'web'+base(c.n)+'/index.html#'+gs[0].entry};
  const knowledgeUnits=gs.map(g=>{
    const page=c.pages.findIndex(p=>p.id===g.entry);
    if(page<0)throw Error('Missing teaching page '+g.entry);
    return {id:g.id,syllabusId:syllabus(g.objectiveIds[0]),heading:c.pages[page].title,
      objectiveIds:g.objectiveIds,segment:g.segment,entry:g.entry,page:page+1,papers:g.papers};
  });
  const contract={...common,route:'web/course-v3/'+route+'/index.html',knowledgeUnits,
    objectives:objectives.map(([id,description])=>{
      const units=gs.filter(g=>g.objectiveIds.includes(id));
      return {id,description,explanationUnits:units.map(g=>g.title),materialTitles:units.map(g=>g.lab||g.title),
        questionIds:[...l.practice,...l.optionalPractice].filter(q=>q.objectiveIds.includes(id)).map(q=>q.id),
        pastPaperAnalysis:pastPaperQuestions.filter(q=>q.objectiveIds.includes(id)).map(q=>q.sourceRef)};
    }),
    practice:l.practice.map(practice),optionalPractice:l.optionalPractice.map(practice),
    pastPaperQuestions:pastPaperQuestions.map(paper)};
  return {...l,...common,paper:2,route,guidingQuestion:gs[0].question,units:knowledgeUnits,
    objectives,pastPaperQuestions,contract};
}

for(const c of chapters){
  // E086 is used in two sections. Publish a single verified copy at its owning lesson.
  for(const l of c.lessons)for(const q of l.pastPaperQuestions)for(const e of extracts(q)){
    const target=publishedPaperAsset(c.n,q.id,e.asset);
    const item=c.files[e.asset];
    const owner=chapters.find(other=>target.startsWith(base(other.n)+'/'));
    if(owner!==c){
      if(owner?.files[e.asset]?.sha256!==item.sha256)throw Error('Shared extract differs '+target);
      item.file=posix.relative(base(c.n),target);
    }
  }
  const content=prepareChapter(c);
  const assets=Object.values(c.files).filter(({file})=>!file.startsWith('../') &&
    (content.html.includes(file)||content.checks.includes(file)));
  prepared.set(c,{content,assets});
}
export const paper2Assets=chapters.flatMap(c=>prepared.get(c).assets.map(f=>posix.join(base(c.n),f.file)));
export const paper2Lessons=chapters.flatMap(c=>c.lessons.map((l,i)=>register(c,l,i)));

export async function publishPaper2(root,out,section){
  for(const c of chapters){
    if(section&&section!==c.n&&!(section===12&&c.n===93))continue;
    const {content,assets}=prepared.get(c);
    await buildChapter(c,out,content,assets);
  }
  await writeRoutes(out,chapters,{formal:true,section});
  if(!section)await buildTeacher({root,out,chapters,formal:true});
}
