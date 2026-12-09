import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { section6ExtraPapers } from './course-v3-section6-extra-papers.mjs';
import { readReleaseJson, verifiedReleaseQuestions } from './course-v3-release-source-validation.mjs';

export function section6ReleaseSources(contract = readReleaseJson('./course-v3-contract.json')) {
  const lessons = contract.lessons.filter(lesson => lesson.section === 6);
  if (lessons.length !== 5 || ![33, 34, 35, 36, 37].every(page => lessons.some(lesson => lesson.sequenceIndex === page))) {
    throw new Error('The S6 release requires all five stable lessons.');
  }
  const base = readReleaseJson('./past-paper-source-manifest.json').questions;
  const baseIds = new Set(['E045', 'E046', 'E047', 'E048', 'E049', 'E050']);
  const originals = base.filter(question => baseIds.has(question.id));
  if (originals.length !== baseIds.size) throw new Error('The S6 release requires the original paper sources.');
  const sources = [...originals, ...section6ExtraPapers];
  const questions = verifiedReleaseQuestions(lessons, sources, {
    scope: 'S6',
    missingSelection: 'The S6 release must preserve all current base and additional questions.',
    legacySpecs: readReleaseJson('./past-paper-extracts.json'),
  });
  return { schemaVersion: 1, scope: 'Section 6 only', lessons: lessons.map(lesson => ({ sequenceIndex: lesson.sequenceIndex, route: lesson.route })), questions };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) process.stdout.write(JSON.stringify(section6ReleaseSources()));
