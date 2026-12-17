import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { courseV3Lessons } from './active-course.mjs';
import { section1DeckPapers, section1FullBboxIds } from './course-v3-section1-deck-papers.mjs';
import { section2DeckPapers, section2FullBboxIds } from './course-v3-section2-deck-papers.mjs';
import { section3DeckPapers, section3FullBboxIds } from './course-v3-section3-deck-papers.mjs';
import { section4DeckPapers, section4FullBboxIds } from './course-v3-section4-deck-papers.mjs';
import { section5DeckPapers, section5FullBboxIds } from './course-v3-section5-deck-papers.mjs';
import { section6DeckPapers } from './course-v3-section6-deck-contract.mjs';
import { section7DeckPapers, section7FullBboxIds } from './course-v3-section7-deck-contract.mjs';
import { section8DeckPapers } from './course-v3-section8-deck-contract.mjs';
import { readReleaseJson, verifiedReleaseQuestions } from './course-v3-release-source-validation.mjs';

export function courseReleaseSources(contract = readReleaseJson('./course-v3-contract.json')) {
  const lessons = courseV3Lessons.filter(lesson => lesson.sequenceIndex >= 48);
  const placements = new Map();
  for (const { sequenceIndex, pastPaperQuestions } of lessons) {
    const selected = contract.lessons.find(lesson => lesson.sequenceIndex === sequenceIndex);
    const ids = pastPaperQuestions.map(q => q.id);
    if (!isDeepStrictEqual(ids, selected?.pastPaperQuestions.map(q => q.id))) {
      throw new Error(`Course contract/source mismatch: lesson ${sequenceIndex} question selection`);
    }
    for (const id of ids) {
      if (!placements.has(id)) placements.set(id, []);
      placements.get(id).push(sequenceIndex);
    }
  }
  // Lesson 053 reuses 072's E086. Validate both placements against one reviewed source.
  const base = lessons.flatMap(lesson => lesson.pastPaperQuestions.filter(question =>
    lesson.sequenceIndex !== 53 || question.id !== 'E086'));
  const sources = [
    ...base, ...section1DeckPapers, ...section2DeckPapers, ...section3DeckPapers,
    ...section4DeckPapers, ...section5DeckPapers, ...section6DeckPapers, ...section7DeckPapers,
    ...section8DeckPapers,
  ];
  const questions = verifiedReleaseQuestions(contract.lessons, sources, {
    scope: 'Course',
    missingSelection: 'Course and source manifest disagree on the selected past-paper questions.',
    legacySpecs: readReleaseJson('./past-paper-extracts.json'),
    fullBboxIds: new Set([...section1FullBboxIds, ...section2FullBboxIds, ...section3FullBboxIds,
      ...section4FullBboxIds, ...section5FullBboxIds, 'P2DATE', 'P2CHECK', ...section7FullBboxIds,
      'E079L', 'E079B']),
  });
  // Source lesson numbers remain useful for existing bookmarks after a question moves.
  for (const question of questions) {
    const uses = placements.get(question.id);
    if (!uses) continue;
    if (uses.length > 1) question.lessonPlacements = uses;
    if (!uses.includes(question.lesson)) {
      question.originalLesson = question.lesson;
      question.lesson = uses[0];
    }
  }
  return { schemaVersion: 1, questions };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) process.stdout.write(JSON.stringify(courseReleaseSources()));
