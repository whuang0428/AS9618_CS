import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { readSection6Deck } from './course-v3-section6-deck-contract.mjs';
// Pre-migration bookmark IDs. These expectations are independent of the lesson renderer.
const fixture = JSON.parse(readFileSync(new URL('./active-bookmark-fixtures.json', import.meta.url), 'utf8'));
import {
  renderSection6LegacyRedirect, renderSection6LessonRedirect, renderSection6PresentationRedirect, section6LessonStart,
} from './course-v3-section6-redirects.mjs';

const web = new URL('../web/', import.meta.url);
const chapter = new URL('course-v3/section-6/index.html', web);
const reading = new URL('reading.html', chapter);
const checkpoints = new URL('checkpoints.html', chapter);
const mainIds = new Set(['opening', ...readSection6Deck().map(slide => slide.id)]);
const pad = n => String(n).padStart(3, '0');
const v3 = n => new URL('course-v3/lesson-' + pad(n) + '/index.html', web);
const v2 = n => new URL('lesson-' + pad(n) + '/index.html', web);
const deck = new URL('presentation.html', chapter);
const html = file => readFileSync(file, 'utf8');
const ids = file => [...html(file).matchAll(/\s(?:id|data-topic-id)="([^"]+)"/g)].map(match => match[1]);

function resolve(source, suffix) {
  let target;
  const location = { href: source.href + suffix, replace: href => { target = new URL(href); } };
  runInNewContext(html(source).match(/<script>([\s\S]+?)<\/script>/)[1], { URL, location });
  assert.equal(target.protocol, 'file:');
  return target;
}
function reaches(source, suffix, destination, hash) {
  const target = resolve(source, suffix);
  assert.equal(target.pathname, destination.pathname, source.pathname + suffix);
  assert.equal(decodeURIComponent(target.hash.slice(1)), hash, source.pathname + suffix);
  return target;
}

test('all ten published files match their generators, with explicitly named local fallbacks', () => {
  const entries = [[deck, renderSection6PresentationRedirect(), 'opening']];
  for (let n = 33; n <= 37; n++) entries.push([v3(n), renderSection6LessonRedirect(n), section6LessonStart(n)]);
  for (const [old, lesson] of [[31, 33], [32, 35], [33, 34], [34, 37]]) {
    entries.push([v2(old), renderSection6LegacyRedirect(old), section6LessonStart(lesson)]);
  }
  for (const [file, rendering, start] of entries) {
    assert.equal(html(file), rendering);
    assert.equal(new URL(rendering.match(/<a href="([^"]+)"/)[1], file).href, chapter.href + '#' + start);
    reaches(file, '', chapter, start);
    for (const hash of ['#lesson-menu', '#lesson-contents']) {
      const target = reaches(file, '?from=course&view=old' + hash, chapter, start);
      assert.equal(target.searchParams.get('contents'), '1');
      assert.equal(target.searchParams.get('from'), 'course');
      assert.equal(target.searchParams.has('view'), false);
    }
    for (const hash of ['#not-a-real-tab', '#constructor', '#%E1']) reaches(file, hash, chapter, start);
  }
  assert.equal(resolve(v2(33), '').searchParams.get('contents'), '1');
  assert.throws(() => renderSection6LegacyRedirect(35));
  assert.throws(() => renderSection6LessonRedirect(38));
});

test('all lesson materials, numbered aliases and both checkpoints resolve to live topic resources', () => {
  const destinationIds = new Map([[chapter.pathname,mainIds], [reading.pathname,new Set(ids(reading))],
    [checkpoints.pathname,new Set(ids(checkpoints))]]);
  for (let n=33; n<=37; n++) {
    for (const group of fixture.lessons[n].groups) {
      for (const [i,material] of (group.materials ?? []).entries()) {
        const target = resolve(v3(n), '#' + material.id);
        assert.equal(target.pathname,chapter.pathname,material.id);
        assert.ok(mainIds.has(target.hash.slice(1)),material.id);
        for (const prefix of [group.id,group.number]) assert.equal(resolve(v3(n),'#'+prefix+'--'+(i+1)).href,target.href);
      }
      for (const [i,id] of (group.papers ?? []).entries()) {
        const target=resolve(v3(n),'#'+group.id+'--'+(i+1));
        assert.equal(target.pathname,checkpoints.pathname);
        assert.ok(destinationIds.get(target.pathname).has(target.hash.slice(1)));
        assert.ok(target.hash.endsWith('-'+id.toLowerCase()));
      }
    }
    assert.ok(ids(reading).includes(resolve(v3(n),'?view=print').hash.slice(1)));
    assert.ok(mainIds.has(resolve(v3(n),'#last-material').hash.slice(1)));
  }
  reaches(v3(36),'#s6-security-checkpoint',checkpoints,'security');
  reaches(v3(37),'#s6-integrity-checkpoint',checkpoints,'integrity');
  reaches(v3(36),'#s6-security-exit-ticket-question',checkpoints,'exit-ticket');
  reaches(v3(37),'#S6-L05-Q10',reading,'s6-l05-q10');
  reaches(v3(34),'?view=print#s6-biometrics',reading,'biometric-match');
});

test('bookmarked examples and experiments use the corresponding new lecture or activity', () => {
  for (const [bookmark,slide,activity] of [
    ['s6-checksum--2','checksum-summary','checksum'], ['s6-signature-contrast','signature-summary','signature-map'],
    ['s6-firewall-process','firewall-rules','firewall'], ['s6-byte-parity--3','parity-summary','parity'],
    ['s6-key-pair-basics','public-key-pair','key-pair']]) {
    const target=reaches(deck,'?from=bookmark#'+bookmark+'%7Estep%3D2',chapter,slide);
    assert.equal(target.searchParams.get('activity'),activity);
    assert.equal(target.searchParams.get('from'),'bookmark');
  }
  const ex=reaches(deck,'#s6-biometrics~step=2',chapter,'biometric-match');
  assert.equal(ex.searchParams.get('frame'),'2');
  reaches(deck,'#attempt-e6s03',checkpoints,'security-e6s03');
  reaches(deck,'#E049',chapter,'paper-e049');
});

test('the four V2 lessons route both topic and practice bookmarks, including both successors of lesson 033', () => {
  const topics = [
    [31,'01','personal-record'], [31,'02','system-and-data'], [32,'04','virus-and-spyware'],
    [32,'05','risk-reduction-summary'], [33,'03','account-rights'], [33,'06','data-methods-summary'],
    [34,'07','validation-verification'], [34,'08','entry-verification'],
  ];
  for (const [n, unit, expected] of topics) {
    for (const bookmark of ['S6.' + unit, 'knowledge-s6-' + unit, 'materials-' + pad(n) + '-s6-' + unit]) {
      reaches(v2(n), '#' + bookmark, chapter, expected);
    }
  }
  for (const [n, options] of [
    [31,['properties-summary','protection-targets-summary','rescue-register']],
    [32,['threat-controls-summary','hackers-access','data-methods-summary']],
    [33,['firewall-rules','account-rights','two-volunteers']],
    [34,['integrity-purpose-summary','validation-methods-summary','entry-verification']],
  ]) options.forEach((expected, i) => reaches(v2(n), '#Q-L' + pad(n) + '-0' + (i + 1), chapter, expected));
});

test('offline Chrome follows old entries, resumes a step and opens the signature, checkpoint and reading view', {
  skip: !process.env.AS9618_PLAYWRIGHT_MODULE && 'Set AS9618_PLAYWRIGHT_MODULE to run desktop Chrome.',
}, async () => {
  const { chromium } = createRequire(import.meta.url)(process.env.AS9618_PLAYWRIGHT_MODULE);
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const context = await browser.newContext({ offline: true });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const open = (file, hash) => page.goto(file.href + hash, { waitUntil: 'commit' });
    await open(v2(33), '#materials-033-s6-06');
    await page.waitForURL(chapter.href + '#data-methods-summary');
    await page.locator('#stage h1, #stage h2').first().waitFor();
    await open(v3(37), '#lesson-menu');
    await page.locator('#outline[open]').waitFor();
    assert.equal(new URL(page.url()).pathname, chapter.pathname);
    await open(v3(33), '#E045');
    await page.waitForURL(chapter.href + '#paper-e045');
    await page.locator('#stage').getByText('Two properties of data', { exact: true }).waitFor();
    await open(deck, '#s6-biometrics~step=2');
    await page.locator('#stage[data-slide="biometric-match"][data-frame="2"]').waitFor();
    await open(v3(34), '#s6-signature-contrast');
    await page.locator('#activity-viewer[open][data-activity="signature-map"]').waitFor();
    await page.keyboard.press('Escape');
    await open(v3(36),'#s6-security-checkpoint');
    await page.waitForURL(checkpoints.href+'#security');
    await open(v3(37),'?view=print#s6-checksum');
    await page.waitForURL(reading.href+'#checksum');
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
