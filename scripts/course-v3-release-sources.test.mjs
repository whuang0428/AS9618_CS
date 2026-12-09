import assert from 'node:assert/strict';
import test from 'node:test';
import { courseReleaseSources } from './course-v3-release-sources.mjs';
import { readReleaseJson } from './course-v3-release-source-validation.mjs';

const contract = readReleaseJson('./course-v3-contract.json');

test('the packaged contract lists assets in one canonical path order', () => {
  const paths = contract.assets.map(asset => asset.path);
  assert.deepEqual(paths, paths.toSorted());
});

test('the whole-course source manifest tracks the active questions and their reviewed geometry', () => {
  const activeIds = new Set(contract.lessons.flatMap(lesson => lesson.pastPaperQuestions.map(question => question.id)));
  const sources = courseReleaseSources(contract).questions;
  assert.deepEqual(new Set(sources.map(source => source.id)), activeIds);
  assert.equal(sources.find(source => source.id === 'E054A').parentId, 'E054');
  assert.equal(sources.find(source => source.id === 'E054A').qp.filename, '9618_w24_qp_12.pdf');
  assert.equal(sources.find(source => source.id === 'E079L').cropSpec.qp[0].length, 5);
  assert.ok(!sources.some(source => source.id === 'E054' || source.id === 'E061'));
});

test('the whole-course manifest rejects missing or altered active sources', () => {
  const missing = structuredClone(contract);
  const lesson = missing.lessons.find(lesson => lesson.pastPaperQuestions.some(question => question.id === 'E6S05'));
  lesson.pastPaperQuestions = lesson.pastPaperQuestions.filter(question => question.id !== 'E6S05');
  assert.throws(() => courseReleaseSources(missing), /Missing: E6S05/);

  const changed = structuredClone(contract);
  const question = changed.lessons.flatMap(lesson => lesson.pastPaperQuestions).find(question => question.id === 'E079L');
  question.qp.extracts[0].bbox[2]++;
  assert.throws(() => courseReleaseSources(changed), /Course contract\/source mismatch: E079L qp/);
});
