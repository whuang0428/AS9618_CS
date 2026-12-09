import test from 'node:test';
import assert from 'node:assert/strict';
import { courseV3Lessons } from './course-v3-content.mjs';
import { section6PapersForLesson } from './course-v3-section6-classroom.mjs';
import { renderPastPaperQuestion } from './course-v3-past-paper-render.mjs';
import { findElements, inspectEvidenceHtml } from './course-v3-pedagogy-audit.mjs';

const lessons = courseV3Lessons.filter(lesson => lesson.section === 6);
const pool = lessons.flatMap(lesson => lesson.pastPaperQuestions);
const papers = lessons.flatMap(lesson => section6PapersForLesson(lesson, pool));
const render = paper => renderPastPaperQuestion(paper, 0, { separateExamGuidance: true });
const role = (html, name) => findElements(html, node => node.attrs['data-exam-role'] === name);
const text = html => inspectEvidenceHtml(html).text;

test('every Section 6 paper includes a separate text question alongside its original scans', () => {
  assert.equal(papers.length, 15);
  for (const paper of papers) {
    const html = render(paper);
    const [question] = role(html, 'original-question');
    const transcripts = role(question.html, 'question-text');
    assert.equal(transcripts.length, 1, paper.id);
    const [transcript] = transcripts;
    assert.equal(transcript.tag, 'details', paper.id);
    assert.match(transcript.html, /<summary>Text version of the question<\/summary>/, paper.id);
    const marks = [...text(transcript.html).matchAll(/\[(\d+) marks?\]/g)].map(match => Number(match[1]));
    assert.deepEqual(marks, paper.parts.map(part => part.marks), paper.id);
    assert.equal(findElements(question.html, node => node.tag === 'img').length, paper.qp.extracts.length, paper.id);
    assert.equal(findElements(transcript.html, node => node.tag === 'img' || node.attrs['data-exam-role']).length, 0, paper.id);
    assert.ok(!Object.hasOwn(role(html, 'solution')[0].attrs, 'open'), paper.id);
  }
});

test('the block parity transcript preserves the exam bits and leaves the answer blank', () => {
  const [transcript] = role(render(papers.find(paper => paper.id === 'E6I03')), 'question-text');
  const tables = findElements(transcript.html, node => node.tag === 'table');
  assert.equal(tables.length, 2);
  for (const table of tables) {
    const columns = findElements(table.html, node => node.tag === 'th' && node.attrs.scope === 'col');
    assert.equal(columns.length, 9);
    assert.equal(text(columns.at(-1).html), 'Column 8 (parity bit)');
  }
  const rows = tables.map(table => findElements(table.html, node => node.tag === 'tr' && node.children.some(cell => cell.attrs?.scope === 'row')));
  const bits = row => findElements(row.html, node => node.tag === 'td').map(cell => text(cell.html)).join('');
  assert.deepEqual(rows.map(table => table.map(bits)), [
    ['0101110Blank'],
    ['10110111', '01110000', '00011011', '01110100', '10100000'],
  ]);
  assert.match(text(rows[1].at(-1).html), /^Parity byte\b/);
});

test('matching choices stay unpaired and construction gaps stay empty', () => {
  const [matching] = role(render(papers.find(paper => paper.id === 'E049')), 'question-text');
  const optionLists = findElements(matching.html, node => node.tag === 'ul');
  const options = list => findElements(list.html, node => node.tag === 'li').map(item => text(item.html));
  assert.deepEqual(optionLists.map(options), [
    ['Parity byte check', 'Checksum', 'Visual check', 'Parity block check'], ['Data transfer', 'Data entry'],
  ]);

  const [completion] = role(render(papers.find(paper => paper.id === 'E6I02')), 'question-text');
  assert.deepEqual(text(completion.html).match(/\[blank \d\]/g), ['[blank 1]', '[blank 2]', '[blank 3]', '[blank 4]', '[blank 5]']);
});
