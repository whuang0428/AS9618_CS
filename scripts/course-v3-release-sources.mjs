import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { courseV3Lessons } from './course-v3-content.mjs';
import { section2ExtraPapers } from './course-v3-section2-extra-papers.mjs';
import { section3ExtraPapers } from './course-v3-section3-extra-papers.mjs';
import { section4ExtraPapers } from './course-v3-section4-extra-papers.mjs';
import { section5ExtraPapers } from './course-v3-section5-extra-papers.mjs';
import { section6ExtraPapers } from './course-v3-section6-extra-papers.mjs';
import { section7PaperPool } from './course-v3-section7-paper-selections.mjs';
import { section8Checkpoints } from './course-v3-section8-journey.mjs';
import { section8ExtraPapers } from './course-v3-section8-extra-papers.mjs';
import { section8NewPapers } from './course-v3-section8-new-papers.mjs';
import { section10ExtraPapers } from './course-v3-section10-extra-papers.mjs';
import { readReleaseJson, verifiedReleaseQuestions } from './course-v3-release-source-validation.mjs';

export function courseReleaseSources(contract = readReleaseJson('./course-v3-contract.json')) {
  const section8PaperIds = new Set(Object.values(section8Checkpoints).flatMap(checkpoint => [...checkpoint.papers, ...checkpoint.extensionPapers]));
  const base = courseV3Lessons.flatMap(lesson => lesson.section === 8
    ? lesson.pastPaperQuestions.filter(question => section8PaperIds.has(question.id))
    : lesson.pastPaperQuestions);
  // Section 7 splits inherit their official paper identities from the original selections.
  const sources = [
    ...section7PaperPool(base), ...section2ExtraPapers, ...section3ExtraPapers,
    ...section4ExtraPapers, ...section5ExtraPapers, ...section6ExtraPapers,
    ...section8ExtraPapers, ...section8NewPapers, ...section10ExtraPapers,
  ];
  const questions = verifiedReleaseQuestions(contract.lessons, sources, {
    scope: 'Course',
    missingSelection: 'Course and source manifest disagree on the selected past-paper questions.',
    legacySpecs: readReleaseJson('./past-paper-extracts.json'),
    fullBboxIds: new Set(section10ExtraPapers.map(question => question.id)),
  });
  return { schemaVersion: 1, questions };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) process.stdout.write(JSON.stringify(courseReleaseSources()));
