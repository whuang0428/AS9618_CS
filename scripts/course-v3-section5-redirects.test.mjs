import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { courseV3Lessons } from './active-course.mjs';
import { readSection5Deck } from './course-v3-section5-deck-contract.mjs';
// Pre-migration bookmark IDs. These expectations are independent of the lesson renderer.
const fixture = JSON.parse(readFileSync(new URL('./active-bookmark-fixtures.json', import.meta.url), 'utf8'));
import { renderSection5LegacyRedirect, renderSection5LessonRedirect, section5LessonStart } from './course-v3-section5-redirects.mjs';

const chapter = new URL('../web/course-v3/section-5/index.html', import.meta.url);
const published = new Set(readSection5Deck().map(({ id }) => id));
const lessons = courseV3Lessons.filter(lesson => lesson.section === 5);

function entry(number, legacy = false) {
  const lessonId = String(number).padStart(3, '0');
  const url = new URL((legacy ? '../../' : '../') + 'lesson-' + lessonId + '/index.html', chapter);
  const page = readFileSync(url, 'utf8');
  assert.equal(page, legacy ? renderSection5LegacyRedirect(number) : renderSection5LessonRedirect(number));
  const start = section5LessonStart(legacy ? number + 2 : number);
  const expected = new URL('#' + start, chapter);
  assert.equal(new URL(page.match(/<a href="([^"]+)"/)[1], url).href, expected.href);
  const script = page.match(/<script>([\s\S]*?)<\/script>/)[1];
  const aliases = JSON.parse(script.match(/const aliases = (.+);\n/)[1]);
  const navigate = (suffix = '') => {
    let destination;
    const location = { href: url.href + suffix, replace(href) { destination = new URL(href); } };
    runInNewContext(script, { URL, location });
    assert.equal(destination.protocol, 'file:');
    assert.equal(destination.pathname, chapter.pathname);
    assert.ok(published.has(destination.hash.slice(1)), destination.hash);
    return destination;
  };
  assert.equal(navigate().href, expected.href);
  return { aliases, navigate };
}

test('every historical V3 topic, card, unit, paper, moved link and practice question reaches the chapter', () => {
  for (const lesson of lessons) {
    const n = lesson.sequenceIndex;
    const { aliases, navigate } = entry(n);
    const assertBookmark = id => {
      assert.ok(Object.hasOwn(aliases, id.toLowerCase()), n + ' #' + id);
      assert.equal(navigate('#' + id).hash, '#' + aliases[id.toLowerCase()]);
    };
    for (const id of ['visual-and-core', 'summary', 'practice', 'past-paper-questions', 'original-exam-style-question', 'additional-papers', 'last-material']) assertBookmark(id);
    for (const group of fixture.lessons[n].groups) {
      assertBookmark(group.id);
      for (const [i, material] of (group.materials ?? []).entries()) {
        for (const id of [material.id, ...material.aliases, group.id + '--' + (i + 1), group.number + '--' + (i + 1)]) assertBookmark(id);
      }
      for (const paper of group.papers ?? []) {
        assertBookmark(paper);
        if (!group.materials) assertBookmark('attempt-' + paper);
        for (const [old, ref] of Object.entries(fixture.oldPaperStages)) if (ref === paper.toLowerCase()) assertBookmark(old);
      }
    }
    for (const id of fixture.lessons[n].moved) assertBookmark(id);
    for (const id of fixture.lessons[n].questions) assertBookmark(id);
    for (const slide of Object.values(aliases)) assert.ok(published.has(slide), slide);
  }
  assert.equal(entry(28).navigate('#process-turns--papers').hash, '#paper-e039');
  assert.equal(entry(29).navigate('#s5-1-checkpoint--3').hash, '#paper-e040');
  assert.equal(entry(30).navigate('#ASSEMBLER').hash, '#assembler-mapping');
  assert.equal(entry(32).navigate('#debug-with-evidence--worked-3').hash, '#debugger-workbench');
  for (const [n, old, target] of [[29, 'e5d02', 'utility-backup'], [29, 'e041', 'utility-choice-summary'], [30, 'e042', 'translator-choice-summary']]) {
    assert.equal(entry(n).navigate('#' + old).hash, '#' + target);
  }
});

test('legacy lessons 026–030 retain V2 knowledge and material bookmarks', () => {
  for (const lesson of lessons) {
    const old = lesson.sequenceIndex - 2;
    const { aliases, navigate } = entry(old, true);
    for (const id of lesson.syllabusIds) {
      const key = id.toLowerCase().replace('.', '-');
      const knowledge = 'knowledge-' + key;
      assert.ok(Object.hasOwn(aliases, knowledge), knowledge);
      assert.equal(navigate('#materials-0' + old + '-' + key).hash, '#' + aliases[knowledge]);
    }
  }
});

test('contents, encoded fragments and fallback URLs work on local files', () => {
  const { navigate } = entry(28);
  for (const id of ['lesson-menu', 'lesson-contents']) {
    assert.equal(navigate('?view=reading&source=home#' + id).href,
      new URL('?source=home&contents=1#os-need', chapter).href);
  }
  assert.equal(navigate('#%75nit-3').hash, '#os-process');
  for (const hash of ['#unknown', '#__proto__', '#%']) assert.equal(navigate(hash).hash, '#os-need');
});
