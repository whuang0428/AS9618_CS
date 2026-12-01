import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { courseV3Lessons } from './course-v3-content.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../web/course-v3');

test('Sections 4–8 request the current script and stylesheet bytes, including shared translator models', () => {
  const routes = courseV3Lessons.filter(lesson => lesson.section >= 4 && lesson.section <= 8).map(lesson => lesson.route);
  routes.push(...[4, 5, 6, 7, 8].map(section => `section-${section}`));
  for (const route of routes) {
    const path = resolve(root, route, 'index.html');
    const head = readFileSync(path, 'utf8').split('</head>')[0];
    const assets = [...head.matchAll(/(?:src|href)="([^"?]+\.(?:js|css))\?v=([^"]+)"/g)];
    assert.ok(assets.length, `${route}: missing browser assets`);
    for (const [, href, version] of assets) {
      const bytes = readFileSync(resolve(dirname(path), href));
      const current = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
      assert.equal(version, current, `${route}: ${href} can load stale cached bytes`);
    }
  }
});

test('the DBMS entry versions its local module and worker dependencies without changing their bytes', () => {
  const script = readFileSync(resolve(root, 'section8-dbms.js'), 'utf8');
  for (const name of ['dbms-store.js', 'dbms-worker.js']) {
    const bytes = readFileSync(resolve(root, `section8-${name}`));
    assert.deepEqual(bytes, readFileSync(resolve(root, `../../scripts/course-v3-section8-${name}`)));
    const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
    assert.ok(script.includes(`./section8-${name}?v=${hash}`), `${name}: dependency must request its own current bytes`);
    assert.ok(!script.includes(`./section8-${name}'`), `${name}: no unversioned dependency URL`);
  }
});
