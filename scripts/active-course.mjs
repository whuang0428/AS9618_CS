// Independent course inputs. Paper 1 lessons are projections of the live English decks.
// The two reviews own their practice and teaching material, separately from chapter sources.
import checks from './curriculum/independent-checks.json' with {type:'json'};
import illustrations from './curriculum/illustrations.json' with {type:'json'};
import {mechanismVisual} from './course-v3-mechanism-diagrams.mjs';
import paper1 from './curriculum/paper1.json' with {type:'json'};
import paper2 from './curriculum/paper2.json' with {type:'json'};
import firstReview from './curriculum/review-48.json' with {type:'json'};
import lastReview from './curriculum/review-93.json' with {type:'json'};
import papers from './curriculum/review-and-paper2-sources.json' with {type:'json'};
import writtenPractice from './curriculum/written-practice.json' with {type:'json'};
import { officialAsMapping } from './syllabus-official-as-mapping.mjs';
import { authorSection9Lesson } from './course-v3-section9-content.mjs';
import { authorSection10Lesson } from './course-v3-section10-content.mjs';
import { authorSection11Lesson } from './course-v3-section11-content.mjs';
import { authorSection12Lesson } from './course-v3-section12-content.mjs';
import s9 from './past-paper-teaching/section-9.mjs';
import s10 from './past-paper-teaching/section-10.mjs';
import s11 from './past-paper-teaching/section-11.mjs';
import s12 from './past-paper-teaching/section-12.mjs';
import r1 from './past-paper-teaching/review-1.mjs';
import r2 from './past-paper-teaching/review-2.mjs';

export {writtenPractice};
export const sectionMeta = Object.freeze(paper1.sections);
const answers = {...s9,...s10,...s11,...s12,...r1,...r2};
const authors = {9:authorSection9Lesson,10:authorSection10Lesson,11:authorSection11Lesson,12:authorSection12Lesson};
const route = n => 'lesson-'+String(n).padStart(3,'0');

function withPapers(lesson) {
  const pastPaperQuestions = papers.filter(q=>q.lesson===lesson.sequenceIndex).map(source=>{
    const notes = answers[source.id];
    if (!notes || !['reading','solution','marking','mistakes'].every(k=>notes[k]?.length))
      throw Error('Missing teaching for '+source.id);
    return {...source,...notes};
  });
  return {...lesson,route:route(lesson.sequenceIndex),pastPaperQuestions};
}

function paper2Lesson(meta) {
  const lesson=authors[meta.section](structuredClone(meta));
  const questions=new Map(lesson.practice.map(q=>[q.id,q]));
  function allocate(spec) {
    const task=questions.get(spec.id);
    if (!task || task.marks!==spec.marks) throw Error('Practice allocation changed: '+spec.id);
    return {...task,...spec};
  }
  const units=lesson.units.map(unit=>{
    const [first,workedExample,...supportingMaterials]=unit.materials;
    const leadVisual=illustrations[unit.unitKey]?mechanismVisual(illustrations[unit.unitKey].slice(0,-4)):first;
    return {...unit,leadVisual,workedExample,supportingMaterials,coreExplanation:unit.explanation};
  });
  if(meta.sequenceIndex===62){
    const intro=units[0];
    intro.teachingBlocks=[...(intro.teachingBlocks??[]),{type:'paragraph',title:'Remainder: the MOD operator',
      text:'For integer operands, MOD gives the remainder after division. For example, 17 MOD 5 is 2 because 17 = 3 × 5 + 2. This operator is available when checking a condition on an array index. It returns the remainder, not the whole-number quotient. Lesson 074 develops arithmetic operators further.'}];
  }
  return withPapers({...lesson,units,practice:meta.practice.map(allocate),optionalPractice:meta.optionalPractice.map(allocate)});
}

export function unitMaterials(unit) {
  return [unit.leadVisual, unit.method, unit.workedExample, ...(unit.supportingMaterials ?? [])].filter(Boolean);
}

async function chapter(n) {
  const adapter=await import(`./course-v3-section${n}-deck-contract.mjs`);
  const evidence=n<=5 ? await import(`./course-v3-section${n}-deck-papers.mjs`) : adapter;
  const deck=adapter[`readSection${n}Deck`]();
  return paper1.lessons.filter(l=>l.section===n).map(meta=>{
    const pastPaperQuestions=evidence[`section${n}DeckPapers`].filter(paper=>paper.lesson===meta.sequenceIndex);
    const base={...meta,kind:'teaching',paper:1,route:route(meta.sequenceIndex),pastPaperQuestions};
    const contract=adapter[`section${n}LessonContract`](base,deck,pastPaperQuestions);
    contract.independentChecks=checks.filter(q=>q.lesson===meta.sequenceIndex).map(({lesson,...task})=>task);
    const units=contract.knowledgeUnits.map(unit=>({...unit,unitKey:unit.id}));
    return {...base,contract,units,presentation:contract.presentation,practice:contract.practice,optionalPractice:contract.optionalPractice};
  });
}

const chapters=await Promise.all(Array.from({length:8},(_,i)=>chapter(i+1)));
export const courseV3Lessons = [...chapters.flat(),withPapers(firstReview),...paper2.map(paper2Lesson),withPapers(lastReview)];
if (courseV3Lessons.some((l,i)=>l.sequenceIndex!==i+1)) throw Error('Lesson sequences are not continuous.');
export const courseV3Meta = Object.freeze({
  schemaVersion:6,
  syllabus:'Cambridge International AS Level Computer Science 9618 · 2027–2029',
  lessonCount:courseV3Lessons.length,
  teachingLessonCount:courseV3Lessons.filter(l=>l.kind==='teaching').length,
  reviewLessonCount:courseV3Lessons.filter(l=>l.kind==='review').length,
  officialRequirementCount:Object.keys(officialAsMapping).length,
  pastPaperQuestionCount:courseV3Lessons.flatMap(l=>l.pastPaperQuestions).length,
  practiceQuestionCount:courseV3Lessons.flatMap(l=>l.practice).length,
  optionalPracticeQuestionCount:courseV3Lessons.flatMap(l=>l.optionalPractice).length,
});
