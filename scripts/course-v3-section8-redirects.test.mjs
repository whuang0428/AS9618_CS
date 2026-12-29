import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';
import { Script } from 'node:vm';
import { prepareSection8Lesson, readSection8Deck } from './course-v3-section8-deck-contract.mjs';
import {
  renderSection8LegacyRedirect, renderSection8LessonRedirect,
  section8ChapterBookmarks, section8LessonStart,
} from './course-v3-section8-redirects.mjs';

const web = new URL('../web/',import.meta.url);
const chapter = new URL('course-v3/section-8/index.html',web);
const workbench = new URL('workbench/index.html',chapter);
const reading = n => new URL('reading/lesson-0' + n + '/index.html',chapter);
const lesson = n => new URL('course-v3/lesson-0' + n + '/index.html',web);
const legacy = n => new URL('lesson-0' + n + '/index.html',web);
const numbers = [42,43,44,45,46,47];
const old = [39,40,41,42,43,44];
const oldStarts = [42,43,44,45,47,46];
const html = file => readFileSync(file,'utf8');
const ids = file => new Set([...html(file).matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
const slides = new Map(readSection8Deck().map(slide => [slide.id,slide]));
const destinations = new Map([[chapter.pathname,slides], [workbench.pathname,ids(workbench)],
  ...numbers.map(n => [reading(n).pathname,ids(reading(n))])]);

// Execute the actual redirect code with a file URL, without following the
// navigation. Only the published chapter and its own reading copy are needed.
const scripts = new Map();
function resolve(source,suffix) {
  if (!scripts.has(source.pathname)) {
    const code = html(source).match(/<script>([\s\S]*?)<\/script>/)?.[1];
    assert.ok(code, source.pathname);
    scripts.set(source.pathname,new Script(code));
  }
  let target;
  const location = {href:source.href + suffix, replace:href => { target = new URL(href); }};
  scripts.get(source.pathname).runInNewContext({URL,location});
  const label = location.href + ' → ' + target?.href;
  assert.equal(target.protocol,'file:',label);
  assert.ok(destinations.has(target.pathname),label);
  if (target.hash) assert.ok(destinations.get(target.pathname).has(target.hash.slice(1)),label);
  return target;
}
function reaches(source,suffix,destination,hash = '') {
  const target = resolve(source,suffix);
  assert.equal(target.pathname,destination.pathname,source.pathname + suffix);
  assert.equal(target.hash,hash ? '#' + hash : '',source.pathname + suffix);
  return target;
}

test('twelve published entries match the renderer and have working no-script lesson and practice links', () => {
  for (const n of numbers) {
    const start = section8LessonStart(n);
    assert.equal(start,[...slides.values()].find(slide => slide.lesson === n).id);
    const former = old[oldStarts.indexOf(n)];
    for (const [file,expected] of [[lesson(n),renderSection8LessonRedirect(n)], [legacy(former),renderSection8LegacyRedirect(former)]]) {
      assert.equal(html(file) === expected,true,'Regenerate ' + file.pathname);
      const links = [...expected.matchAll(/<a href="([^"]+)"/g)].map(match => new URL(match[1],file));
      assert.equal(links[0].href,chapter.href + '#' + start);
      assert.equal(links[1].href,reading(n).href + '?view=reading');
      assert.equal(links[2].href,reading(n).href + '#practice');
      for (const link of links) assert.ok(destinations.has(link.pathname));
      for (const hash of ['', '#bad-bookmark', '#constructor', '#__proto__', '#%E1']) reaches(file,hash,chapter,start);
      for (const key of ['lesson-menu','lesson-contents']) {
        const target = reaches(file,'?view=print&from=course#' + key,chapter,start);
        assert.equal(target.searchParams.get('contents'),'1');
        assert.equal(target.searchParams.get('from'),'course');
        assert.ok(!target.searchParams.has('view'));
      }
      for (const view of ['reading','print']) {
        assert.equal(reaches(file,'?view=' + view,reading(n)).searchParams.get('view'),view);
      }
    }
  }
  assert.throws(() => renderSection8LessonRedirect(41));
  assert.throws(() => renderSection8LegacyRedirect(45));
});

test('all current reading anchors, 65 teaching cards and 45 homework IDs lead to existing destinations', () => {
  let cards = 0, questions = 0;
  for (const n of numbers) {
    const source = lesson(n);
    for (const id of ids(reading(n))) {
      if (id === 'lesson-contents') continue;
      const target = resolve(source,'?view=print#' + id);
      assert.equal(target.searchParams.get('view'),'print',id);
      assert.ok(target.hash,id);
      if (/^S8-L\d+-Q\d+$/.test(id)) {
        reaches(source,'#' + id.toLowerCase(),reading(n),id);
        questions++;
      }
    }
    for (const match of html(reading(n)).matchAll(/data-s8-topic id="(s8-\d-\d+)"([\s\S]*?)<\/article>/g)) {
      const [,key,content] = match;
      const number = key.slice(1).replaceAll('-','.');
      const start = section8ChapterBookmarks[key];
      for (const name of [key,number]) reaches(source,'#' + name,chapter,start);
      let index = 0;
      for (const [,id] of content.matchAll(/id="([^"]+)" data-s8-card/g)) {
        cards++;
        index++;
        const dest = resolve(source,'#' + id);
        assert.equal(slides.get(dest.hash.slice(1))?.lesson,n,id);
        reaches(source,'?view=reading#' + id,reading(n),id);
        for (const name of [key,number]) {
          assert.equal(resolve(source,'#' + name + '--' + index).href,dest.href);
        }
      }
    }
    assert.ok(resolve(source,'#summary').hash.endsWith('-summary'));
    assert.ok(resolve(source,'#last-material').hash);
    reaches(source,'#practice',reading(n),'practice');
  }
  assert.equal(cards,65);
  assert.equal(questions,45);
  reaches(lesson(46),'#s8-l05-q1',reading(47),'S8-L05-Q1');
  reaches(lesson(43),'?view=reading#library-er-design',reading(42),'s8-library-er');
  reaches(lesson(46),'?view=reading#library-read-sql',reading(45),'s8-read-sql');
});

test('objectives and old unit numbers follow the teaching subject, including moved units', () => {
  const objectives = new Set();
  for (const n of numbers) {
    for (const [id] of prepareSection8Lesson({sequenceIndex:n}).objectives) {
      objectives.add(id);
      const target = resolve(lesson(n),'#' + id);
      assert.ok(slides.get(target.hash.slice(1)).objectiveIds.includes(id),id);
    }
  }
  assert.equal(objectives.size,40);
  const unitKeys = [
    '01-FILES 02-TERMS 02-KEYS 02-RELATIONSHIPS 02-REFERENTIAL 02-INDEX',
    '03-ER 04-1NF 04-2NF 04-3NF 04-DESIGN',
    '05-DICTIONARY 05-MODELLING 05-SCHEMA 05-INTEGRITY 05-SECURITY 05-BACKUP 06-DEVELOPER 06-PROCESSOR',
    '07-DDL 07-DML 07-SQL',
    '08-READ 09-DATABASE 09-TYPES 09-PRIMARY 09-FOREIGN 09-ALTER',
    '10-SELECT 10-WHERE 10-ORDER 10-AGGREGATES 10-GROUP 10-JOIN 11-INSERT 11-DELETE 11-UPDATE',
  ];
  for (const n of numbers) {
    unitKeys[n-42].split(' ').forEach((name,i) => {
      const target = resolve(lesson(n),'#unit-' + (i+1));
      assert.equal(resolve(lesson(n),'#S8.'+name).href,target.href);
      const topic = 'S8.' + name.slice(0,2) + '.';
      assert.ok(slides.get(target.hash.slice(1)).objectiveIds.some(key => key.startsWith(topic)),name);
    });
  }
  reaches(lesson(43),'#unit-1',chapter,'library-er');
  reaches(lesson(46),'#unit-1',chapter,'interpret');
  reaches(lesson(47),'#unit-8',chapter,'delete');
  reaches(lesson(47),'#unit-9',chapter,'update');
  const target = reaches(lesson(42),'?from=review#library-index-lookups--stage%7Estep%3D2',chapter,'index');
  assert.equal(target.searchParams.get('frame'),'2');
  assert.equal(target.searchParams.get('from'),'review');
});

test('checkpoints, extensions, former split questions and workbench panels retain their destinations', () => {
  for (const slide of slides.values()) {
    if (!slide.paper) continue;
    for (const key of [slide.id,slide.paper,'attempt-' + slide.paper]) reaches(lesson(slide.lesson),'#' + key,chapter,slide.id);
  }
  for (const [stage,numbers,first,extra] of [
    ['concepts',[42,43],'e056','e057'], ['dbms',[44],'e8n02','e8n02'], ['sql',[45,46,47],'e061b','e065b'],
  ]) {
    for (const n of numbers) {
      for (const key of ['past-paper-questions','original-exam-style-question','s8-checkpoint-' + stage,'s8-checkpoint-' + stage + '-start']) {
        reaches(lesson(n),'#' + key,chapter,'paper-' + first);
      }
      reaches(lesson(n),'#additional-papers',chapter,'paper-' + extra);
    }
  }
  reaches(lesson(46),'#E061',chapter,'paper-e061b');
  reaches(lesson(43),'#E065A-solution-0-svg',chapter,'paper-e065a');
  reaches(lesson(42),'#E8D02',chapter,'paper-e8d02');
  for (const panel of ['data','schema','dictionary','integrity','users','backup','sql']) {
    for (const type of ['panel','tab']) {
      const target = reaches(lesson(44),'#s8-dbms-' + type + '-' + panel,workbench);
      assert.equal(target.searchParams.get('panel'),panel);
    }
  }
  const query = reaches(lesson(47),'?example=join#s8-dbms-tab-sql',workbench);
  assert.equal(query.searchParams.get('example'),'join');
  reaches(lesson(44),'#s8-dbms-title',workbench);
});

test('V2 syllabus, materials and question numbers distinguish the two former SQL lessons', () => {
  for (const [n,topics,questions] of [
    [39,['01','02'],['files-summary','join-query','foreign']],
    [40,['03','04'],['library-er','association','er-answer']],
    [41,['05','06'],['dbms-tour','rights','security-summary']],
    [42,['07'],['language-summary','languages','languages']],
    [43,['08','10'],['types','interpret','join-summary']],
    [44,['09','11'],['references','sequence','maintenance-summary']],
  ]) {
    for (const number of topics) {
      const expected = resolve(legacy(n),'#S8.' + number);
      for (const key of ['knowledge-s8-' + number, 'materials-0' + n + '-s8-' + number]) {
        assert.equal(resolve(legacy(n),'#' + key).href,expected.href);
      }
    }
    questions.forEach((slide,i) => reaches(legacy(n),'#Q-L0' + n + '-0' + (i + 1),chapter,slide));
  }
  reaches(legacy(43),'#S8.08',chapter,'interpret');
  reaches(legacy(43),'#S8.10',chapter,'select');
  reaches(legacy(44),'#S8.09',chapter,'create-database');
  reaches(legacy(44),'#S8.11',chapter,'insert');
});

test('offline Chrome opens chapter, lesson, question, SQL and no-script links from an isolated copy', {
  skip: !process.env.AS9618_PLAYWRIGHT_MODULE && 'Set AS9618_PLAYWRIGHT_MODULE to run Chrome.',
}, async t => {
  const { chromium } = createRequire(import.meta.url)(process.env.AS9618_PLAYWRIGHT_MODULE);
  const root = pathToFileURL(mkdtempSync(join(tmpdir(),'section8-links-')) + '/');
  t.after(() => rmSync(root, {recursive:true, force:true}));
  const copy = source => new URL(source.href.slice(web.href.length),root);
  for (const file of [chapter,...numbers.map(lesson),...old.map(legacy)]) {
    cpSync(new URL('./',file),new URL('./',copy(file)),{recursive:true});
  }
  const browser = await chromium.launch({channel:'chrome',headless:true,chromiumSandbox:true});
  try {
    const errors = [];
    const context = await browser.newContext({offline:true, viewport:{width:1280,height:720}});
    const page = await context.newPage();
    page.on('pageerror',error => errors.push(error.message));
    page.on('request',request => {
      if (/^https?:/.test(request.url())) errors.push(request.url());
    });
    page.setDefaultTimeout(6000);
    const open = (source,suffix = '') => page.goto(copy(source).href + suffix,{waitUntil:'commit'});
    const stage = (id,frame = 0) => page.locator('#stage[data-slide="' + id + '"][data-frame="' + frame + '"]').waitFor();
    for (const [key,id] of Object.entries(section8ChapterBookmarks)) {
      await open(chapter,'#' + key);
      await stage(id);
      await page.waitForURL(copy(chapter).href + '#' + id);
    }
    for (const n of numbers) {
      await open(lesson(n));
      await stage(section8LessonStart(n));
    }
    await open(lesson(42),'#library-index-lookups~step=2');
    await stage('index',2);
    await page.locator('#prev').click();
    await stage('index',1);
    await page.locator('#next').click();
    await stage('index',2);
    assert.match(await page.locator('#stage').innerText(), /ID 3 is Chen/);
    await page.locator('#reset').click();
    await stage('index');
    assert.doesNotMatch(await page.locator('#stage').innerText(), /ID 3 is Chen/);
    await open(chapter,'#judge-3nf~step=6');
    await stage('judge-3nf',6);
    assert.doesNotMatch(await page.locator('#stage').innerText(), /Passes all three/);
    await page.keyboard.press('ArrowRight');
    await stage('judge-3nf',7);
    assert.match(await page.locator('#stage').innerText(), /Passes all three/);
    await open(lesson(43),'#s8-checkpoint-concepts--3~step=2');
    await page.locator('[data-exam=paper-e065a][data-phase-current="0"]').waitFor();
    await open(lesson(44),'#lesson-contents');
    await page.locator('#outline[open]').waitFor();
    await page.keyboard.press('Escape');
    await open(lesson(44),'?example=join#s8-dbms-panel-sql');
    await page.locator('[data-dbms-panel=sql][aria-selected=true]').waitFor();
    await page.locator('main[aria-busy=false]').waitFor({timeout:48000});
    assert.match(await page.locator('[data-dbms-field=editor]').inputValue(),/INNER JOIN/i);
    assert.equal(await page.locator('[data-dbms-field=results] table').count(),0);
    await page.setViewportSize({width:390,height:844});
    await open(legacy(43),'#materials-043-s8-10');
    await stage('select');
    await open(legacy(44),'#Q-L044-02');
    await stage('sequence');
    await open(lesson(46),'?view=reading#S8.08.A02');
    await page.locator('[data-mode=reading] #s8-read-sql').waitFor();
    await open(lesson(43),'?view=print#library-er-design');
    await page.locator('[data-mode=reading] #s8-library-er').waitFor();
    await open(lesson(46),'#s8-l05-q1');
    await page.locator('#practice[open] [data-question-id="S8-L05-Q1"]').waitFor();
    assert.equal(await page.locator('.practice-question details[open]').count(),0);

    const plain = await browser.newPage({offline:true,javaScriptEnabled:false,viewport:{width:390,height:844}});
    for (const file of [lesson(42),legacy(44)]) {
      await plain.goto(copy(file).href);
      await plain.locator('a').filter({hasText:'Read or print'}).click();
      await plain.locator('[data-mode=reading] [data-s8-card]').first().waitFor();
      await plain.locator('#practice summary').first().click();
      assert.ok(await plain.locator('.practice-question').first().isVisible());
    }
    assert.deepEqual(errors,[]);
  } finally {
    await browser.close();
  }
});
