// Independent course inputs. Paper 1 lessons are projections of the live English decks.
// The two reviews own their practice and teaching material, separately from chapter sources.
import checks from './curriculum/independent-checks.json' with {type:'json'};
import paper1 from './curriculum/paper1.json' with {type:'json'};
import firstReview from './curriculum/review-48.json' with {type:'json'};
import papers from './curriculum/review-48-sources.json' with {type:'json'};
import writtenPractice from './curriculum/written-practice.json' with {type:'json'};
import { officialAsMapping } from './syllabus-official-as-mapping.mjs';
import {paper2Lessons} from '../paper2/course.mjs';
import r1 from './past-paper-teaching/review-1.mjs';

export {writtenPractice};
export const sectionMeta = Object.freeze(paper1.sections);
const route = n => 'lesson-'+String(n).padStart(3,'0');

function withPapers(lesson) {
  const pastPaperQuestions = papers.filter(q=>q.lesson===lesson.sequenceIndex).map(source=>{
    const notes = r1[source.id];
    if (!notes || !['reading','solution','marking','mistakes'].every(k=>notes[k]?.length))
      throw Error('Missing teaching for '+source.id);
    return {...source,...notes};
  });
  return {...lesson,route:route(lesson.sequenceIndex),pastPaperQuestions};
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
export const courseV3Lessons = [...chapters.flat(),withPapers(firstReview),...paper2Lessons];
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
