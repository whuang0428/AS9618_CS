import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { courseV3Lessons } from './active-course.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../web/course-v3');

for (const [section, assetCount, lessonCount] of [[4,11,7], [5,10,5], [6,19,5], [7,14,4], [8,19,6]]) {
  test(`Section ${section} loads its reviewed local assets and each lesson opens a deck bookmark`, () => {
    const contract = JSON.parse(readFileSync(resolve(root, '../../scripts/course-v3-contract.json'), 'utf8'));
    const hashes = new Map(contract.assets.map(item => [item.path, item.sha256]));
    const directory = `section-${section}`;
    const chapter = readFileSync(resolve(root, directory, 'index.html'), 'utf8');
    const assets = [...chapter.matchAll(/(?:src|href)="([^"?]+\.(?:js|css))(?:\?v=[a-f0-9]+)?"/g)].map(match => match[1]);
    assert.equal(assets.length, assetCount);
    if (section === 8) {
      assert.deepEqual(assets.filter(name=>name.endsWith('.css')), [
        'deck.css', 'chapter.css', 'flat-file.css', 'dbms-lesson.css', 'papers.css',
        'classroom.css', 'concepts.css', 'normalisation.css', 'studio.css', 'queries.css',
      ]);
    }
    for (const name of assets) {
      const allowed = section === 8 ? /^[a-z-]+\.(?:js|css)$/ : section === 7 ? /^(?:media\/)?[a-z]+\.(?:js|css)$/ : section === 6 ? /^(?:activities\/)?[a-z0-9-]+\.(?:js|css)$/ : /^[a-z]+\.(?:js|css)$/;
      assert.match(name, allowed);
      const bytes = readFileSync(resolve(root, directory, name));
      assert.equal(createHash('sha256').update(bytes).digest('hex'), hashes.get(`web/course-v3/${directory}/${name}`), name);
    }
    const lessons = courseV3Lessons.filter(item => item.section === section);
    assert.equal(lessons.length, lessonCount);
    for (const lesson of lessons) {
      const html = readFileSync(resolve(root, lesson.route, 'index.html'), 'utf8');
      assert.doesNotMatch(html, /<script[^>]+src=|<link[^>]+stylesheet/);
      assert.ok(html.includes(`../${directory}/index.html#`), lesson.route);
    }
  });
}

test('Section 7 reading lessons retain static content, chapter styles and the local reader bridge', () => {
  const contract = JSON.parse(readFileSync(resolve(root, '../../scripts/course-v3-contract.json'), 'utf8'));
  const hashes = new Map(contract.assets.map(item => [item.path, item.sha256]));
  const lessons = courseV3Lessons.filter(lesson => lesson.section === 7);
  assert.deepEqual(lessons.map(l => l.sequenceIndex), [38, 39, 40, 41]);
  for (const lesson of lessons) {
    const route = 'section-7/lessons/' + lesson.route;
    const path = resolve(root, route, 'index.html');
    const html = readFileSync(path, 'utf8');
    assert.deepEqual(html.match(/<script\b[^>]*>/g), ['<script src="../../book.js">'], route);
    assert.match(html, /<article data-slide="/, route);
    assert.match(html, /id="practice"/, route);
    assert.ok(html.includes('href="../../index.html#' + lesson.presentation.split('#')[1] + '"'), route);
    const assets = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(m => m[1]);
    assert.deepEqual(assets, ['deck','ethics','ownership','recognition','impacts','chapter','reading/lesson'].map(n=>'../../'+n+'.css'));
    assets.push('../../book.js');
    for (const href of assets) {
      const bytes = readFileSync(resolve(dirname(path), href));
      const current = createHash('sha256').update(bytes).digest('hex');
      assert.equal(current, hashes.get('web/course-v3/section-7/' + href.slice(6)), route + '/' + href);
    }
  }
});

test('the standalone database, reading lessons and experiments ship the reviewed chapter-local files', () => {
  const contract = JSON.parse(readFileSync(resolve(root, '../../scripts/course-v3-contract.json'), 'utf8'));
  const files = contract.assets.filter(({path}) => path.startsWith('web/course-v3/section-8/'));
  assert.equal(files.length, 122);
  for (const {path, sha256} of files) {
    const data = readFileSync(resolve(root, '../..', path));
    assert.equal(createHash('sha256').update(data).digest('hex'), sha256, path);
  }
  const html = readFileSync(resolve(root, 'section-8/workbench/index.html'), 'utf8');
  const scripts = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(scripts, ['pglite.js', 'engine.js', 'store.js', 'workbench.js']);
  for (const asset of [...scripts, 'LICENSE']) {
    assert.ok(files.some(({path}) => path === 'web/course-v3/section-8/workbench/' + asset));
  }
  assert.doesNotMatch(JSON.stringify(contract), /assets\/(vendor\/pglite|course-v3\/section-8|past-paper-questions\/s8-)/);
});
