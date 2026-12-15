import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { courseV3Lessons } from './active-course.mjs';
import { section1DeckPapers, section1FullBboxIds } from './course-v3-section1-deck-papers.mjs';
import { section2DeckPapers, section2FullBboxIds } from './course-v3-section2-deck-papers.mjs';
import { section3DeckPapers, section3FullBboxIds } from './course-v3-section3-deck-papers.mjs';
import { section4DeckPapers, section4FullBboxIds } from './course-v3-section4-deck-papers.mjs';
import { section5DeckPapers, section5FullBboxIds } from './course-v3-section5-deck-papers.mjs';
import { section6DeckPapers } from './course-v3-section6-deck-contract.mjs';
import { section7DeckPapers, section7FullBboxIds } from './course-v3-section7-deck-contract.mjs';
import { section8DeckPapers } from './course-v3-section8-deck-contract.mjs';
import { section10ExtraPapers } from './course-v3-section10-extra-papers.mjs';
import { readReleaseJson, verifiedReleaseQuestions } from './course-v3-release-source-validation.mjs';

export function courseReleaseSources(contract = readReleaseJson('./course-v3-contract.json')) {
  const base = courseV3Lessons.filter(lesson => ![1, 2, 3, 4, 5, 6, 7, 8].includes(lesson.section))
    .flatMap(lesson => lesson.pastPaperQuestions);
  const sources = [
    ...base, ...section1DeckPapers, ...section2DeckPapers, ...section3DeckPapers,
    ...section4DeckPapers, ...section5DeckPapers, ...section6DeckPapers, ...section7DeckPapers,
    ...section8DeckPapers, ...section10ExtraPapers,
  ];
  const questions = verifiedReleaseQuestions(contract.lessons, sources, {
    scope: 'Course',
    missingSelection: 'Course and source manifest disagree on the selected past-paper questions.',
    legacySpecs: readReleaseJson('./past-paper-extracts.json'),
    fullBboxIds: new Set([...section1FullBboxIds, ...section2FullBboxIds, ...section3FullBboxIds,
      ...section4FullBboxIds, ...section5FullBboxIds, 'P2DATE', 'P2CHECK', ...section7FullBboxIds,
      ...section10ExtraPapers.map(question => question.id)]),
  });
  return { schemaVersion: 1, questions };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) process.stdout.write(JSON.stringify(courseReleaseSources()));
