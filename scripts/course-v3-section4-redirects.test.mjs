import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { courseV3Lessons } from './active-course.mjs';
import { readSection4Deck } from './course-v3-section4-deck-contract.mjs';
// Pre-migration bookmark IDs. These expectations are independent of the lesson renderer.
const fixture = JSON.parse(readFileSync(new URL('./active-bookmark-fixtures.json', import.meta.url), 'utf8'));
import { renderSection4LegacyRedirect, renderSection4LessonRedirect, section4LessonStart } from './course-v3-section4-redirects.mjs';

const chapter = new URL('../web/course-v3/section-4/index.html', import.meta.url);
const published = new Set(readSection4Deck().map(slide => slide.id));
const lessons = courseV3Lessons.filter(lesson => lesson.section === 4);

function follow(html, url) {
  let destination;
  const location = { href: url, replace(href) { destination = new URL(href); } };
  runInNewContext(html.match(/<script>([\s\S]*?)<\/script>/)[1], { URL, location });
  assert.ok(published.has(destination.hash.slice(1)), destination.href);
  return destination;
}

function entry(n, legacy = false) {
  const route = new URL((legacy ? '../../' : '../') + 'lesson-0' + n + '/index.html', chapter);
  const html = readFileSync(route, 'utf8');
  assert.equal(html, legacy ? renderSection4LegacyRedirect(n) : renderSection4LessonRedirect(n));
  const aliases = JSON.parse(html.match(/const aliases = (.+);\n/)[1]);
  for (const id of Object.values(aliases)) assert.ok(published.has(id), id);
  const navigate = suffix => follow(html, route.href + suffix);
  assert.equal(navigate('').href, new URL('#' + section4LessonStart(legacy ? n + 2 : n), chapter).href);
  return { aliases, navigate };
}

test('the seven V3 processor routes keep subsection, individual card, checkpoint and paper links', () => {
  for (const lesson of lessons) {
    const n = lesson.sequenceIndex;
    const { aliases, navigate } = entry(n);
    const check = id => {
      assert.ok(Object.hasOwn(aliases, id.toLowerCase()), n + ' #' + id);
      assert.equal(navigate('#' + id).hash, '#' + aliases[id.toLowerCase()]);
    };
    for (const item of fixture.lessons[n].groups) {
      check(item.id);
      for (const id of item.aliases ?? []) check(id);
      for (let i=1; i<=item.count; i++) check(item.id + '--' + i);
      const offset = item.kind === 'review' ? 2 : 1;
      if (item.kind === 'review') check(item.id + '--1');
      item.papers?.forEach((id, i) => {
        const target = '#paper-' + id.toLowerCase();
        assert.equal(navigate('#' + id).hash, target);
        assert.equal(navigate('#' + item.id + '--' + (i+offset)).hash, target);
        if (fixture.section4LegacyPaperGroups[id]) assert.equal(navigate('#' + fixture.section4LegacyPaperGroups[id] + '--papers').hash, target);
      });
    }
    for (const id of fixture.lessons[n].moved) check(id);
    for (const id of fixture.lessons[n].questions) check(id);
    for (let i=1; i<=fixture.lessons[n].unitCount; i++) check('unit-' + i);
    for (const id of ['practice', 'summary', 'past-paper-questions', 'original-exam-style-question', 'visual-and-core', 's4-last']) check(id);
    assert.equal(navigate('#lesson-contents').search, '?contents=1');
  }
  assert.equal(entry(22).navigate('#unit-1').hash, '#system-buses');
  assert.equal(entry(25).navigate('#two-assembler-passes--papers').hash, '#paper-e035');
  assert.equal(entry(27).navigate('#E4D03').hash, '#paper-e4d03');
});

test('legacy lessons 019–025 keep their syllabus and material bookmarks offline', () => {
  for (const lesson of lessons) {
    const n = lesson.sequenceIndex - 2;
    const { aliases, navigate } = entry(n, true);
    for (const id of lesson.syllabusIds) {
      const key = id.toLowerCase().replace('.', '-');
      const point = 'knowledge-' + key;
      assert.ok(Object.hasOwn(aliases, point), point);
      const target = new URL('#' + aliases[point], chapter).href;
      assert.equal(navigate('#' + point).href, target);
      assert.equal(navigate('#materials-0' + n + '-' + key).href, target);
    }
    assert.equal(navigate('?view=reading#lesson-menu').search,'?contents=1');
  }
  assert.equal(entry(23, true).navigate('#knowledge-s4-15').hash, '#assembly-labels');
  assert.equal(entry(25, true).navigate('#knowledge-s4-15').hash, '#logical-shifts');
});

test('hosted lesson links keep unrelated parameters and handle older and invalid bookmarks', () => {
  const html = renderSection4LessonRedirect(22);
  const href = 'https://school.example/as/course-v3/lesson-022/';
  assert.equal(follow(html,href+'?view=reading&from=plan#4.1.6--%33').href,
    'https://school.example/as/course-v3/section-4/index.html?from=plan#processor-cores');
  assert.equal(follow(html,href+'#cache-reuse--explain-2').hash, '#cache-memory');
  assert.equal(follow(html,href+'#%xx').hash, '#processor-type');
  assert.equal(follow(html,href+'#__proto__').hash, '#processor-type');
  assert.throws(() => section4LessonStart(28), RangeError);
});
