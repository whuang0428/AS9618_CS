import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { readSection3Deck } from './course-v3-section3-deck-contract.mjs';
import { courseV3Lessons } from './active-course.mjs';
// Pre-migration bookmark IDs. These expectations are independent of the lesson renderer.
const fixture = JSON.parse(readFileSync(new URL('./active-bookmark-fixtures.json', import.meta.url), 'utf8'));
import { renderSection3LegacyRedirect, renderSection3LessonRedirect, section3LessonStart } from './course-v3-section3-redirects.mjs';

const chapter = new URL('../web/course-v3/section-3/', import.meta.url);
const read = url => readFileSync(url, 'utf8');
const published = new Set(readSection3Deck().map(slide => slide.id));
const routeName = id => 'lesson-' + String(id).padStart(3,'0') + '/index.html';

function follow(html, url) {
  let destination;
  const location = { href: url, replace(href) { destination = new URL(href); } };
  runInNewContext(html.match(/<script>([\s\S]*?)<\/script>/)[1], { URL, location });
  assert.ok(published.has(destination.hash.slice(1)), destination.href);
  return destination;
}

test('the six published Hardware lesson routes keep every former concept, unit and official question', () => {
  for (const lesson of courseV3Lessons.filter(l => l.section === 3)) {
    const n = lesson.sequenceIndex;
    const route = new URL('../' + routeName(n), chapter);
    const html = read(route);
    assert.equal(html,renderSection3LessonRedirect(n));
    const aliases = JSON.parse(html.match(/const aliases = (.+);\n/)[1]);
    for (const slide of Object.values(aliases)) assert.ok(published.has(slide),slide);
    const navigate = suffix => follow(html, route.href + suffix);
    assert.equal(navigate('').href, new URL('index.html#' + section3LessonStart(n),chapter).href);
    for (const group of fixture.lessons[n].groups) {
      assert.ok(Object.hasOwn(aliases,group.id),group.id);
      for (const id of group.papers) assert.equal(navigate('#'+id).hash, '#paper-'+id.toLowerCase());
    }
    for (const id of fixture.lessons[n].questions) {
      assert.ok(Object.hasOwn(aliases,id.toLowerCase()),id);
      assert.equal(navigate('#' + id).hash, '#' + aliases[id.toLowerCase()]);
    }
    for (let i=1; i<=fixture.lessons[n].unitCount; i++) assert.ok(Object.hasOwn(aliases,'unit-'+i));
    assert.equal(navigate('#lesson-contents').searchParams.get('contents'),'1');
  }
  const html = renderSection3LessonRedirect(17);
  const url = 'https://school.example/as/course-v3/lesson-017/';
  assert.equal(follow(html,url+'?view=reading&from=plan#%73ram-and-dram').href,
    'https://school.example/as/course-v3/section-3/index.html?from=plan#sram-dram-cells');
  assert.equal(follow(html,url+'#unit-2').hash,'#ram-rom');
  assert.equal(follow(html,url+'#%xx').hash,'#buffer');
});

test('the six pre-V3 Hardware entries preserve syllabus and material fragments from disk', () => {
  for (const lesson of courseV3Lessons.filter(l => l.section === 3)) {
    const n = lesson.sequenceIndex - 2;
    const route = new URL('../../' + routeName(n),chapter);
    const html = read(route);
    assert.equal(html,renderSection3LegacyRedirect(n));
    const aliases = JSON.parse(html.match(/const aliases = (.+);\n/)[1]);
    for (const id of lesson.syllabusIds) {
      const key = id.toLowerCase().replace('.', '-');
      const point = 'knowledge-'+key;
      const material = 'materials-'+String(n).padStart(3,'0')+'-'+key;
      assert.ok(Object.hasOwn(aliases,point),point);
      assert.equal(follow(html,route.href+'#'+material).href, new URL('index.html#'+aliases[point],chapter).href);
    }
    assert.equal(follow(html,route.href+'?view=reader#lesson-menu').search,'?contents=1');
  }
  assert.equal(follow(renderSection3LegacyRedirect(15), 'file:///course/lesson-015/index.html#materials-015-s3-06').hash,'#sram-dram-cells');
  assert.throws(() => section3LessonStart(21), RangeError);
});
