import test from 'node:test';
import assert from 'node:assert/strict';
import { courseV3Lessons } from './course-v3-content.mjs';
import { section7PapersForLesson } from './course-v3-section7-classroom.mjs';
import { renderPastPaperQuestion } from './course-v3-past-paper-render.mjs';
import { findElements, inspectEvidenceHtml } from './course-v3-pedagogy-audit.mjs';

const lessons = courseV3Lessons.filter(lesson => lesson.section === 7);
const pool = lessons.flatMap(lesson => lesson.pastPaperQuestions);
const papers = lessons.flatMap(lesson => section7PapersForLesson(lesson, pool));
const role = (html, name) => findElements(html, node => node.attrs['data-exam-role'] === name);
const text = html => inspectEvidenceHtml(html).text;
const render = paper => renderPastPaperQuestion(paper, 0, { separateExamGuidance: true, collapsibleQuestion: true });

test('Section 7 supplies a text equivalent of every selected question independently of the answers', () => {
  assert.equal(papers.length, 10);
  assert.equal(papers.reduce((marks, paper) => marks + paper.marks, 0), 33);
  for (const paper of papers) {
    const html = render(paper);
    const [question] = role(html, 'original-question');
    const [transcript, duplicate] = role(question.html, 'question-text');
    assert.ok(transcript, paper.id);
    assert.equal(duplicate, undefined, paper.id);
    assert.equal(transcript.tag, 'details', paper.id);
    assert.match(transcript.html, /<summary>Text version of the question<\/summary>/, paper.id);
    const marks = [...text(transcript.html).matchAll(/\[(\d+) marks?\]/g)].map(match => Number(match[1]));
    assert.deepEqual(marks, paper.parts.map(part => part.marks), paper.id);
    const images = imageUrls(question.html);
    assert.deepEqual(images, paper.qp.extracts.map(extract => '../..' + extract.asset), paper.id);
    const [scheme] = role(html, 'mark-scheme');
    assert.deepEqual(imageUrls(scheme.html), paper.ms.extracts.map(extract => '../..' + extract.asset), paper.id);
    for (const panel of [scheme, ...role(html, 'solution')]) {
      assert.ok(question.end <= panel.start, paper.id);
      assert.ok(!Object.hasOwn(panel.attrs, 'open'), paper.id);
    }
  }
});

function imageUrls(html) {
  return findElements(html, node => node.tag === 'img').map(node => node.attrs.src);
}

test('transcribed questions retain the required common contexts and distinct response fields', () => {
  const prompt = id => text(role(render(papers.find(paper => paper.id === id)), 'question-text')[0].html);
  for (const id of ['E054A', 'E054B']) {
    assert.match(prompt(id), /The source code of the program can be modified by the business\. The business pays the programmer for the maintenance and security updates\./);
  }
  assert.match(prompt('E053'), /Colleagues.*The public/);
  assert.match(prompt('E054A'), /Type of software licence.*Reasons for choice/);
  assert.match(prompt('E7D03B'), /risk of spreading malware on the network.*Give three other ethical considerations/);
});

test('the two corrected titles match the original task and optional guidance does not give a benefit', () => {
  const code = papers.find(paper => paper.id === 'E052');
  const licences = papers.find(paper => paper.id === 'E7D01');
  assert.equal(code.commandWord, 'Describe');
  assert.match(code.title, /^Describe\b/);
  assert.equal(licences.commandWord, 'Give');
  assert.doesNotMatch(licences.title, /^Explain\b/);
  const [guidance] = role(render(licences), 'reading');
  assert.match(text(guidance.html), /Give two distinct benefits for each licence/);
  assert.doesNotMatch(text(guidance.html), /who benefits|suits their needs|try.*purchase/i);
  const [solution] = role(render(licences), 'solution');
  assert.match(text(solution.html), /try the program before purchase/);
});
