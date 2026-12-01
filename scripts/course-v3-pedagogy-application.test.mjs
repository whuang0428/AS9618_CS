import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { findElements, inspectEvidenceHtml, normalizeEvidenceText } from './course-v3-pedagogy-audit.mjs';

const root = new URL('../', import.meta.url);
const fingerprint = (application, html, disclosures) => createHash('sha256')
  .update(JSON.stringify({ lesson: application.lesson, anchor: application.anchor, html, disclosures })).digest('hex');

function checkApplication(application, html) {
  assert.ok(application, 'An audit-only probe cannot replace a published application check.');
  assert.ok(['teaching-check', 'original-question'].includes(application.kind));
  assert.ok(Number.isInteger(application.lesson) && application.lesson >= 21 && application.lesson <= 47);
  assert.ok(application.quote?.trim() && application.conceptUse?.trim());
  const anchors = findElements(html, node => node.attrs.id === application.anchor);
  assert.equal(anchors.length, 1, 'The published application anchor must exist exactly once.');
  // Some existing question bookmarks are empty spans before the actual article.
  const questions = findElements(html, node => node.attrs['data-question-id'] ===
    (application.questionId ?? application.paperId ?? application.anchor));
  assert.ok(questions.length <= 1, 'The question identity must be unambiguous.');
  const element = questions[0] ?? anchors[0];
  const stream = inspectEvidenceHtml(element.html, { disclosure: application.disclosure });
  assert.ok(stream.visibleText.includes(normalizeEvidenceText(application.quote)),
    'The question must be visible at its cited location, without opening its answer.');
  const ancestors = findElements(html, node => node.tag === 'details' && node.start < element.start &&
    node.end > element.end && !Object.hasOwn(node.attrs, 'open'));
  const disclosures = ancestors.map(node => {
    const summary = findElements(node.html, child => child.tag === 'summary')[0];
    return inspectEvidenceHtml(summary.html).text;
  });
  assert.deepEqual(application.disclosures, disclosures, 'Record any optional/practice disclosure instead of treating it as the core route.');
  assert.equal(application.contentHash, fingerprint(application, element.html, disclosures),
    'The published check or its disclosure path changed; review its application mapping again.');
}

test('every audited concept cites a current, reachable student application check', () => {
  const ledger = JSON.parse(readFileSync(new URL('scripts/course-v3-pedagogy-audit.json', root), 'utf8'));
  const pages = new Map();
  for (const concept of ledger.concepts) {
    const lesson = concept.application?.lesson;
    if (!pages.has(lesson)) pages.set(lesson, readFileSync(new URL(`web/course-v3/lesson-${String(lesson).padStart(3, '0')}/index.html`, root), 'utf8'));
    try { checkApplication(concept.application, pages.get(lesson)); }
    catch (error) { throw new Error(`${concept.id}: ${error.message}`, { cause: error }); }
  }
  assert.equal(ledger.concepts.length, 243);
});

const question = '<p>Predict the result for a new input.</p><details><summary>Answer</summary><p>The result is 7.</p></details>';
const page = `<details><summary>Additional practice</summary><article id="q">${question}</article></details>`;
const valid = { kind: 'teaching-check', lesson: 21, anchor: 'q', quote: 'Predict the result for a new input.',
  conceptUse: 'Predict a changed input independently.', disclosures: ['Additional practice'] };
valid.contentHash = fingerprint(valid, question, valid.disclosures);

test('an additional-practice application stays explicitly separate from core teaching', () => {
  checkApplication(valid, page);
  assert.throws(() => checkApplication({ ...valid, disclosures: [] }, page), /optional\/practice disclosure/);
});

test('an answer, missing anchor or stale application cannot count as a student task', () => {
  assert.throws(() => checkApplication(undefined, page), /audit-only probe/);
  assert.throws(() => checkApplication({ ...valid, quote: 'The result is 7.' }, page), /without opening its answer/);
  assert.throws(() => checkApplication({ ...valid, anchor: 'removed' }, page), /anchor/);
  assert.throws(() => checkApplication(valid, page.replace('The result is 7.', 'The result is 8.')), /changed/);
});
