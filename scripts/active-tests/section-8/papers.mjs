// node --test scripts/active-tests/section-8/papers.mjs
// Set AS9618_PLAYWRIGHT_MODULE to an existing Playwright installation if needed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { cpSync, existsSync, mkdtempSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { homedir, tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import vm from 'node:vm';

const root = (process.env.AS9618_SECTION8_TEST_ROOT ? pathToFileURL(join(process.env.AS9618_SECTION8_TEST_ROOT, '/')) : new URL('../../../web/course-v3/section-8/', import.meta.url));
const archive = process.env.AS9618_PAST_PAPER_ROOT || join(homedir(),'Documents/Teaching/AS CS 9618 exercise/past-papers');
const hash = file => createHash('sha256').update(readFileSync(file)).digest('hex');
const sources = JSON.parse(readFileSync(new URL('papers/sources.json', root), 'utf8'));
const data = {};
vm.runInNewContext(readFileSync(new URL('papers.js', root), 'utf8'), { window: data });
const { S8Checkpoints: sets, S8Papers: papers } = data;
const ids = Object.values(sets).flat();

test('three checkpoints and extensions retain exact marks, source identities and original clips', () => {
  assert.equal(new Set(ids).size, 20);
  assert.deepEqual([...Object.values(sets)].map(set => set.reduce((n,id) => n + papers[id].marks, 0)), [14,14,23,17]);
  assert.deepEqual(new Set(ids), new Set(Object.keys(sources)));
  let count = 0;
  for (const id of ids) {
    const q = papers[id];
    assert.ok(q.points.length && q.sample && q.question.includes('[' + q.marks + ']'), id);
    assert.equal(q.extension, sets.extensions.includes(id));
    assert.doesNotMatch(q.title, /\b(?:INSERT|UPDATE|DELETE|SELECT|ALTER|CREATE|JOIN|GROUP BY)\b/i);
    if (q.revisits) {
      assert.ok(ids.indexOf(q.revisits) < ids.indexOf(id) && papers[q.revisits]);
      assert.equal(sources[q.revisits].qp.file, sources[id].qp.file);
      assert.match(q.kind, /Case revisited/);
    }
    for (const type of ['qp','ms']) {
      const {file, clips} = sources[id][type];
      const images = type === 'qp' ? q.images : q.markImages;
      assert.equal(images.length, clips.length);
      const [,season,year,component] = file.match(/^9618_([sw])(\d+)_\w+_(\d+)\.pdf$/);
      assert.ok(q.source.startsWith('9618/' + component + ' · ' + (season === 's' ? 'May/June' : 'Oct/Nov') + ' 20' + year));
      for (const [i, clip] of clips.entries()) {
        assert.equal(images[i].src, 'papers/' + clip.image);
        assert.ok(images[i].alt.includes('page ' + clip.page + ' ·'));
        assert.equal(hash(new URL(images[i].src, root)), clip.sha256);
        count++;
      }
    }
  }
  assert.equal(count,58);
  assert.doesNotMatch(papers.E065A.question, /<path/);
  assert.equal(papers.E065A.sample.match(/<path/g).length,3);
  assert.match(papers.E8N04.sample, /AND Date = #09\/09\/2023#/);
});

test('22 distinct QP and MS files match the local teacher archive', {skip: !existsSync(archive)}, () => {
  const files = new Set();
  for (const {file,sha256} of Object.values(sources).flatMap(Object.values)) {
    const dir = '20' + file.slice(6,8) + (file[5] === 's' ? '-May-June' : '-Oct-Nov');
    assert.equal(hash(join(archive,dir,file)),sha256,file);
    files.add(file);
  }
  assert.equal(files.size,22);
});

test('reading checkpoints keep the same titles, source images and two-stage answers', () => {
  const seen = new Set();
  for (const lesson of ['043','044','047']) {
    const page = readFileSync(new URL('reading/lesson-' + lesson + '/index.html', root), 'utf8');
    for (const [html, id] of page.matchAll(/<article class="exam-question"[^>]*data-question-id="(E\w+)"[\s\S]*?<\/article>/g)) {
      const q = papers[id];
      assert.ok(q && !seen.has(id),id);
      seen.add(id);
      assert.ok(html.includes('. ' + q.title + '</h3>'));
      assert.match(html, /data-exam-role="marking-explanation"><summary>Reveal marking points<\/summary>[\s\S]+data-exam-role="solution"><summary>Sample answer/);
      assert.doesNotMatch(html, /<details class="exam-reveal"[^>]* open/);
      assert.doesNotMatch(html, /<\/summary><\/details>/);
      for (const img of [...q.images,...q.markImages]) assert.ok(html.includes('src="../../' + img.src + '"'));
      if (id === 'E065A') assert.equal(html.match(/<path /g).length,3);
    }
  }
  assert.deepEqual(seen,new Set(ids));
});

test('the eight complete SQL answers run in an isolated in-memory copy of the offline PostgreSQL engine', {skip: !process.env.AS9618_PLAYWRIGHT_MODULE}, async t => {
  const { chromium } = createRequire(import.meta.url)(process.env.AS9618_PLAYWRIGHT_MODULE || 'playwright');
  const copy = mkdtempSync(join(tmpdir(), 's8-answers-'));
  t.after(() => rmSync(copy, {recursive:true, force:true}));
  const files = ['workbench/pglite.js','workbench/engine.js','papers.js'];
  for (const name of files) cpSync(new URL(name,root),join(copy,name));
  const entry = join(copy,'answers.html');
  writeFileSync(entry,files.map(file => '<script src="' + file + '"></script>').join(''));
  const browser = await chromium.launch({ channel:'chrome', headless:true, chromiumSandbox:true });
  try {
    const page = await browser.newPage({ offline:true });
    await page.goto(pathToFileURL(entry).href);
    const evidence = await page.evaluate(async () => {
      const { PGlite } = await loadLibrary(libraryFiles);
      const db = await PGlite.create();
      const answer = id => {
        const holder = document.createElement('div');
        holder.innerHTML = S8Papers[id].sample;
        return holder.querySelector('.paper-sql').textContent;
      };
      const query = async sql => (await db.query(sql,[],{rowMode:'array'})).rows;
      const failure = async sql => {
        try { await db.exec(sql); } catch(e) { return e.code; }
        return 'unexpected success';
      };
      // These fixtures are local test data. Only the selected statements come from the slides.
      try {
        await db.exec(answer('E061B'));
        await db.exec("INSERT INTO EXAM VALUES ('00956124', 'Computer Science', 2, 75); CREATE TABLE EXAM_QUESTION (ExamQuestionID INTEGER PRIMARY KEY, ExamID VARCHAR(8));");
        await db.exec(answer('E061C'));
        await db.exec(answer('E065B'));
        await db.exec("INSERT INTO STAFF VALUES (1,'Ralph','Jura','E',TRUE);");
        await db.exec("CREATE TABLE PRODUCT (ProductID TEXT PRIMARY KEY, ProductName TEXT, QuantityInBox INTEGER, Cost REAL, SupplierID TEXT);");
        await db.exec(answer('E8N05'));
        const product = await query('SELECT * FROM PRODUCT');
        await db.exec("ALTER TABLE PRODUCT ADD Rating INTEGER; CREATE TABLE COMPLAINT (ProductID TEXT, ComplaintDetails TEXT); INSERT INTO PRODUCT(ProductID, ProductName, Rating) VALUES ('a','Atlas',5),('b','Blue',6),('c','Cloud',1); INSERT INTO COMPLAINT VALUES ('c','late'),('b','cracked'),('a','missing');");
        await db.exec("CREATE TABLE SHOW (ShowID TEXT, Title TEXT); CREATE TABLE PERFORMANCE (PerformanceID TEXT, ShowID TEXT); INSERT INTO SHOW VALUES ('MK12','Moon'),('OP3','Orbit'); INSERT INTO PERFORMANCE VALUES ('0001','MK12'),('0002','MK12'),('0003','MK12'),('0004','OP3'),('0005','OP3'),('0006','OP3');");
        await db.exec("CREATE TABLE CHARACTER (CharacterID TEXT, Level INTEGER, Money REAL); INSERT INTO CHARACTER VALUES ('0001',1,2),('0002',1,7);");
        await db.exec(answer('E063'));
        await db.exec("CREATE TABLE PLACEMENT (PlacementID TEXT, Complete BOOLEAN); INSERT INTO PLACEMENT VALUES ('PC001',TRUE),('PC002',FALSE),('PC003',FALSE),('PC004',TRUE);");
        await db.exec(answer('E8N03'));
        return {
          exam: await query('SELECT ExamID FROM EXAM'),
          duplicate: await failure("INSERT INTO EXAM(ExamID) VALUES ('00956124');"),
          orphan: await failure("INSERT INTO EXAM_QUESTION VALUES (1,'99999999');"),
          staff: await query('SELECT StaffID, Department, RemoteWorker FROM STAFF'),
          product, ratings: await query(answer('E065C')),
          shows: (await query(answer('E062'))).sort(),
          characters: await query('SELECT * FROM CHARACTER ORDER BY CharacterID'),
          placements: await query('SELECT PlacementID FROM PLACEMENT ORDER BY PlacementID')
        };
      } finally { await db.close(); }
    });
    assert.deepEqual(evidence, {
      exam:[['00956124']], duplicate:'23505', orphan:'23503', staff:[[1,'E',true]],
      product:[['002323','Blue ball point 2mm',50,5,'SFX223']],
      ratings:[['a','Atlas','missing'],['c','Cloud','late']],
      shows:[['Moon',3],['Orbit',3]], characters:[['0001',1,2],['0002',3,10000]],
      placements:[['PC002'],['PC003']]
    });
  } finally { await browser.close(); }
});
