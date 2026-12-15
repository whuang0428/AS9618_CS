import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { section6DeckPapers } from './course-v3-section6-deck-contract.mjs';
import { readReleaseJson, verifiedReleaseQuestions } from './course-v3-release-source-validation.mjs';

export function section6ReleaseSources(contract = readReleaseJson('./course-v3-contract.json')) {
  const lessons = contract.lessons.filter(lesson => lesson.section === 6);
  if (lessons.length !== 5 || ![33, 34, 35, 36, 37].every(page => lessons.some(lesson => lesson.sequenceIndex === page))) {
    throw new Error('The S6 release requires all five stable lessons.');
  }
  const questions = verifiedReleaseQuestions(lessons, section6DeckPapers, {
    scope: 'S6',
    missingSelection: 'The S6 release must preserve all current base and additional questions.',
    legacySpecs: readReleaseJson('./past-paper-extracts.json'),
    fullBboxIds: new Set(['P2DATE', 'P2CHECK']),
  });
  return { schemaVersion: 1, scope: 'Section 6 only', lessons: lessons.map(lesson => ({ sequenceIndex: lesson.sequenceIndex, route: lesson.route })), questions };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) process.stdout.write(JSON.stringify(section6ReleaseSources()));
