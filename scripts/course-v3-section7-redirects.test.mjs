import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { courseV3Lessons } from './active-course.mjs';
import { readSection7Deck } from './course-v3-section7-deck-contract.mjs';
// Pre-migration bookmark IDs. These expectations are independent of the lesson renderer.
const fixture = JSON.parse(readFileSync(new URL('./active-bookmark-fixtures.json', import.meta.url), 'utf8'));
import {
  renderSection7LegacyRedirect, renderSection7LessonRedirect, section7ChapterBookmarks, section7LessonStart,
} from './course-v3-section7-redirects.mjs';

const web = new URL('../web/', import.meta.url);
const chapter = new URL('course-v3/section-7/index.html', web);
const appendix = new URL('reading/index.html', chapter);
const v3 = n => new URL('course-v3/lesson-0' + n + '/index.html', web);
const v2 = n => new URL('lesson-0' + n + '/index.html', web);
const reading = n => new URL('lessons/lesson-0' + n + '/index.html', chapter);
const html = file => readFileSync(file, 'utf8');
const ids = file => new Set([...html(file).matchAll(/\sid="([^"]+)"/g)].map(match => match[1]));
const slides = new Map(readSection7Deck().map(item => [item.id, item]));
const lessons = courseV3Lessons.filter(item => item.section === 7);
const destinations = new Map([[chapter.pathname, slides], [appendix.pathname, ids(appendix)],
  ...lessons.map(({ sequenceIndex: n }) => [reading(n).pathname, ids(reading(n))])]);

function resolve(file, suffix) {
  let target;
  const location = { href: file.href + suffix, replace: href => { target = new URL(href); } };
  runInNewContext(html(file).match(/<script>([\s\S]+?)<\/script>/)[1], { URL, location });
  const label = file.pathname + suffix;
  assert.equal(target.protocol, 'file:', label);
  assert.ok(destinations.has(target.pathname), label);
  if (target.hash) assert.ok(destinations.get(target.pathname).has(target.hash.slice(1)), label + ' → ' + target.href);
  return target;
}
function reaches(file, suffix, destination, id = '') {
  const target = resolve(file, suffix);
  assert.equal(target.pathname, destination.pathname, file.pathname + suffix);
  assert.equal(target.hash.slice(1), id, file.pathname + suffix);
  return target;
}

test('all eight published entries match their generators and have offline slide and reading fallbacks', () => {
  for (const { sequenceIndex: n } of lessons) {
    const old = n - 3;
    const start = section7LessonStart(n);
    assert.equal(start, [...slides.values()].find(slide => slide.lesson === n).id);
    for (const [file, expected] of [[v3(n), renderSection7LessonRedirect(n)], [v2(old), renderSection7LegacyRedirect(old)]]) {
      assert.equal(html(file), expected);
      const links = [...expected.matchAll(/<a href="([^"]+)"/g)].map(match => new URL(match[1], file).href);
      assert.deepEqual(links, [chapter.href + '#' + start, reading(n).href + '?view=reading']);
      for (const hash of ['', '#constructor', '#__proto__', '#%E1', '#missing']) reaches(file, hash, chapter, start);
      for (const hash of ['#lesson-menu', '#lesson-contents']) {
        const target = reaches(file, '?view=print&from=course' + hash, chapter, start);
        assert.equal(target.searchParams.get('contents'), '1');
        assert.equal(target.searchParams.get('from'), 'course');
        assert.ok(!target.searchParams.has('view'));
      }
      for (const view of ['reading', 'print']) {
        assert.equal(reaches(file, '?view=' + view, reading(n)).searchParams.get('view'), view);
      }
    }
  }
  assert.throws(() => renderSection7LegacyRedirect(39));
  assert.throws(() => renderSection7LessonRedirect(42));
});

test('all former materials, numbered groups, nine optional readings and past-paper aliases resolve', () => {
  let optional = 0;
  for (const { sequenceIndex: n } of lessons) {
    for (const group of fixture.lessons[n].groups) {
      for (const key of [group.id, group.number]) reaches(v3(n), '#' + key, chapter, section7ChapterBookmarks[key]);
      for (const [index, item] of group.materials.entries()) {
        const target = resolve(v3(n), '#' + item.id);
        assert.equal(target.pathname, item.optional ? appendix.pathname : chapter.pathname);
        if (item.optional) {
          optional++;
          assert.equal(target.hash, '#' + item.id);
        } else assert.equal(slides.get(target.hash.slice(1)).lesson, n);
        for (const key of [group.id, group.number]) {
          assert.equal(resolve(v3(n), '#' + key + '--' + (index + 1)).href, target.href);
        }
        if (item.paperId) {
          assert.equal(target.hash, '#paper-' + item.paperId.toLowerCase());
          assert.equal(resolve(v3(n), '#' + item.paperId).href, target.href);
        }
      }
    }
  }
  assert.equal(optional, 9);
  reaches(v3(40), '#E054', chapter, 'paper-e054a');
  reaches(v3(41), '#E7D03', chapter, 'paper-e7d03c');
  reaches(v3(41), '#s7-ai-background', appendix, 's7-ai-core-terms');
  reaches(v3(41), '#s7-ai-clusters-title', appendix, 's7-ai-unsupervised-learning');
  reaches(v3(41), '#s7-ai-exit-ticket', reading(41), 's7-ai-exit-ticket');
  reaches(v3(40), '#s7-1-4--2', chapter, 'open-source');
  const step = reaches(v3(41), '?from=review#page-to-speech--stage%7Estep%3D2', chapter, 'translation');
  assert.equal(step.searchParams.get('frame'), '2');
  assert.equal(step.searchParams.get('from'), 'review');
});

test('objective and unit destinations teach the right content, while every original practice ID retains its case', () => {
  for (const lesson of lessons) {
    const n = lesson.sequenceIndex;
    for (const [id] of lesson.objectives) {
      const target = resolve(v3(n), '#' + id);
      assert.ok(slides.get(target.hash.slice(1)).objectiveIds.includes(id), id);
      reaches(v3(n), '?view=reading#' + id.toLowerCase(), reading(n), id);
    }
    fixture.lessons[n].units.forEach((unit, i) => {
      const target = resolve(v3(n), '#unit-' + (i + 1));
      assert.equal(target.href, resolve(v3(n), '#' + unit.unitKey).href);
      assert.ok(slides.get(target.hash.slice(1)).objectiveIds.some(id => unit.objectiveIds.includes(id)), unit.unitKey);
    });
    for (const id of fixture.lessons[n].moved) {
      const target = resolve(v3(n), '#' + id + '--stage');
      assert.equal(slides.get(target.hash.slice(1)).lesson, n);
    }
    for (const id of fixture.lessons[n].questions) {
      reaches(v3(n), '#' + id.toLowerCase(), reading(n), id);
    }
    reaches(v3(n), '#practice', reading(n), 'practice');
    assert.ok(resolve(v3(n), '#summary').hash.endsWith('-summary'));
    assert.ok(resolve(v3(n), '#last-material').hash);
    for (const id of ids(reading(n))) {
      if (['lesson-menu', 'lesson-contents'].includes(id)) continue;
      const target = resolve(v3(n), '?view=print#' + id);
      assert.equal(target.pathname, reading(n).pathname);
      assert.ok(target.hash, id);
      assert.equal(target.searchParams.get('view'), 'print');
    }
  }
});

test('V2 topic, material and question links follow the original lesson numbers', () => {
  for (const [n, numbers, questions] of [
    [35, ['01', '02'], ['membership-summary', 'impacts-summary', 'judgement']],
    [36, ['03'], ['consequences-summary', 'ethics-summary', 'record-error']],
    [37, ['04', '05'], ['copyright-summary', 'open-source', 'licences-summary']],
    [38, ['06'], ['impacts-summary', 'appeal', 'economic-summary']],
  ]) {
    for (const num of numbers) {
      const topic = resolve(v2(n), '#S7.' + num);
      assert.equal(slides.get(topic.hash.slice(1)).lesson, n + 3);
      for (const id of ['knowledge-s7-' + num, 'materials-0' + n + '-s7-' + num]) {
        assert.equal(resolve(v2(n), '#' + id).href, topic.href);
      }
    }
    questions.forEach((id, index) => reaches(v2(n), '#Q-L0' + n + '-0' + (index + 1), chapter, id));
  }
});

test('offline Chrome follows chapter and lesson bookmarks, resets steps and keeps answers hidden', {
  skip: !process.env.AS9618_PLAYWRIGHT_MODULE && 'Set AS9618_PLAYWRIGHT_MODULE to run desktop Chrome.',
}, async () => {
  const { chromium } = createRequire(import.meta.url)(process.env.AS9618_PLAYWRIGHT_MODULE);
  const browser = await chromium.launch({ channel: 'chrome', headless: true, chromiumSandbox: true });
  try {
    const context = await browser.newContext({ offline: true, viewport: { width: 1280, height: 720 } });
    const page = await context.newPage();
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const open = (source, suffix) => page.goto(source.href + suffix, { waitUntil: 'commit' });
    const stage = (id, frame = 0) => page.locator('#stage[data-slide="' + id + '"][data-frame="' + frame + '"]').waitFor();
    for (const [key, id] of Object.entries(section7ChapterBookmarks)) {
      await open(chapter, '#' + key);
      await stage(id);
      await page.waitForURL(chapter.href + '#' + id);
    }
    await open(chapter, '?frame=999#s7-1-2');
    await stage('record-error', 3);
    await open(chapter, '#professional-duties~step=8');
    await stage('professional-duties', 8);
    assert.match(await page.locator('#stage').innerText(), /Ethical judgement/i);
    await page.waitForURL(chapter.href + '#professional-duties');
    await open(v3(41), '#page-to-speech~step=2');
    await stage('translation', 2);
    await page.waitForURL(chapter.href + '#translation');
    await page.locator('#prev').click();
    await stage('translation', 1);
    await page.locator('#next').click();
    await stage('translation', 2);
    await page.locator('#reset').click();
    await stage('translation');
    assert.equal(await page.locator('#stage [data-audio], #stage .rc-letters').count(), 0);
    await open(v2(37), '#materials-037-s7-05');
    await stage('source');
    await open(v3(40), '#lesson-menu');
    await page.locator('#outline[open]').waitFor();
    await page.keyboard.press('Escape');
    await open(v3(40), '#E054~step=2');
    await page.locator('[data-exam="paper-e054a"][data-phase-current="0"]').waitFor();
    assert.equal(await page.locator('#stage .sample, #stage [data-phase="2"]').count(), 0);
    await page.setViewportSize({ width: 390, height: 844 });
    await open(v3(41), '#s7-ai-neural-networks');
    await page.locator('details#s7-ai-neural-networks[open]').waitFor();
    await open(v3(41), '#S7-L04-Q10');
    await page.locator('#practice[open]').waitFor();
    await open(v3(38), '?view=print#s7-ieee');
    await page.waitForURL(url => url.pathname.endsWith('/section-7/lessons/lesson-038/index.html') && url.hash==='#s7-ieee');
    const heading=page.locator('[data-s7-classroom][data-mode="reading"] #s7-ieee + h2');
    await heading.waitFor();
    assert.match(await heading.innerText(), /IEEE/);
    assert.ok(await heading.evaluate(el=>el.getBoundingClientRect().top>=0 && el.getBoundingClientRect().bottom<=innerHeight));
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
