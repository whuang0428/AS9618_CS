import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext, Script } from 'node:vm';
// Pre-migration bookmark IDs. These expectations are independent of the lesson renderer.
const fixture = JSON.parse(readFileSync(new URL('./active-bookmark-fixtures.json', import.meta.url), 'utf8'));
import {
  renderSection2LessonRedirect, renderSection2UnitRedirect, renderSection2LegacyRedirect, section2LessonStart
} from './course-v3-section2-redirects.mjs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const deckRoot = '../web/course-v3/section-2/';
const deck = {window: {}};
for (const [, src] of read(deckRoot + 'index.html').matchAll(/defer src="([^"]+)"/g)) {
  if (src === 'deck.js') break;
  runInNewContext(read(deckRoot + src), deck);
}
const { NetworkSlides, TransportSlides, InternetSlides } = deck.window;
const published = new Set([...NetworkSlides, ...TransportSlides, ...InternetSlides].map(slide => slide.id));

function open(html, url) {
  const current = new URL(url, 'https://course.example/materials/');
  const choices = [];
  const anchors = [...html.matchAll(/<li><a href="([^"]+)"/g)].map(([,href]) => ({href}));
  let target;
  new Script(html.match(/<script>([\s\S]*?)<\/script>/)[1]).runInNewContext({
    URL, location: { href: current.href, replace(href) { target = new URL(href); } },
    document: { querySelectorAll() { return anchors; } }
  });
  for (const link of anchors) choices.push(new URL(link.href, current));
  return {target, choices};
}

const lesson = (seq, fragment) => open(renderSection2LessonRedirect(seq),
  'course-v3/lesson-' + String(seq).padStart(3,'0') + '/index.html' + fragment).target;
const legacy = (seq, fragment) => open(renderSection2LegacyRedirect(seq),
  'lesson-' + String(seq).padStart(3,'0') + '/index.html' + fragment);

test('all lesson and unit entry points reach live slides over HTTP and from disk', () => {
  for (let n = 7; n <= 14; n++) {
    const opening = section2LessonStart(n);
    assert.equal(lesson(n, '').hash, '#' + opening);
    assert.ok(published.has(opening));
    const {target} = open(renderSection2UnitRedirect(n - 6), 'file:///course/course-v3/section-2/unit-0' + (n - 6) + '/index.html');
    assert.equal(target.href, 'file:///course/course-v3/section-2/index.html#' + opening);
    assert.equal(lesson(n, '#lesson-contents').searchParams.get('contents'), '1');
    assert.equal(lesson(n, '#constructor').hash, '#' + opening);
    assert.equal(lesson(n, '#%zz').hash, '#' + opening);
    assert.equal(lesson(n, '#https://other.example/').hostname, 'course.example');
  }
  assert.throws(() => renderSection2LessonRedirect(6), RangeError);
  assert.throws(() => renderSection2UnitRedirect(9), RangeError);
  assert.equal(lesson(11, '?view=reading&source=notes#unit-3').href,
    'https://course.example/materials/course-v3/section-2/index.html?source=notes#repeater-hardware');
  assert.equal(lesson(13, '#dedicated-links--worked-2').hash, '#dedicated-line-capacity');
  assert.equal(lesson(8, '#topology-paths--explain-4').hash, '#hybrid-path');
  assert.equal(lesson(11, '#%6can-interfaces--explain-3').hash, '#wireless-access-point');
});

test('legacy concept, phase, paper and unit aliases resolve to published bookmarks', () => {
  const expectedPapers = new Map([...NetworkSlides,...TransportSlides,...InternetSlides]
    .filter(slide => slide.paper).map(slide => [slide.paper, slide.id]));
  expectedPapers.set('E020', 'server-address-paper');
  for (const [seq, {groups}] of Object.entries(fixture.lessons).filter(([n]) => +n >= 7 && +n <= 14)) {
    const html = renderSection2LessonRedirect(Number(seq));
    const [{aliases}] = JSON.parse(html.match(/const choices = (.+);\n/)[1]);
    for (const target of Object.values(aliases)) assert.ok(published.has(target), target);
    assert.equal(Object.keys(aliases).filter(key => /^unit-\d+$/.test(key)).length,
      new Set(groups.flatMap(group => group.unitKeys)).size);
    for (const group of groups) {
      assert.ok(Object.hasOwn(aliases, group.id), group.id);
      assert.equal(lesson(Number(seq), '#' + group.id + '--observe').hash, '#' + aliases[group.id]);
      for (const paper of group.papers ?? []) {
        assert.equal(lesson(Number(seq), '#' + paper).hash, '#' + expectedPapers.get(paper));
      }
    }
  }
});

test('pre-V3 syllabus bookmarks select the right successor and split lessons retain both choices', () => {
  assert.equal(legacy(7, '#knowledge-s2-03').target.hash, '#client-processing');
  assert.equal(legacy(8, '#materials-008-s2-04').target.hash, '#network-topology');
  assert.equal(legacy(9, '?source=guide#knowledge-s2-07').target.href,
    'https://course.example/materials/course-v3/section-2/index.html?source=guide#wired-wireless-choice');
  assert.equal(legacy(10, '#materials-010-s2-10').target.hash, '#router-hardware');
  assert.equal(legacy(11, '#E019').target.hash, '#telephone-paper');
  assert.equal(legacy(12, '#knowledge-s2-16').target.hash, '#url-parts');
  const split = legacy(11, '?source=school#summary');
  assert.equal(split.target, undefined);
  assert.deepEqual(split.choices.map(url => [url.hash, url.search]), [
    ['#stream-rates-summary','?source=school'], ['#fixed-access-summary','?source=school']
  ]);
  assert.deepEqual(legacy(9, '').choices.map(url => url.hash), ['#cloud-resources','#signal-carriers']);
});
