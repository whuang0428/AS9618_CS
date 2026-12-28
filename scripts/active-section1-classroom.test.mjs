import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { homedir } from 'node:os';
import { basename, resolve, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { section1DeckPapers as registered } from './course-v3-section1-deck-papers.mjs';
import { runInNewContext } from 'node:vm';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const json = path => JSON.parse(readFileSync(join(root, path), 'utf8'));
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const directory = join(root, 'web/course-v3/section-1');
const pool = registered.filter(question => /^E\d{3}$/.test(question.id));

test('the formal deck loads locally and its 18 original questions use the registered extracts in the correct order', () => {
  const context = { window: {} };
  const entry = readFileSync(join(directory, 'index.html'), 'utf8');
  for (const script of ['papers.js', 'extra-papers.js']) {
    assert.ok(entry.includes('src="' + script), script);
    runInNewContext(readFileSync(join(directory, script), 'utf8'), context);
  }
  const displayed = { ...context.window.s1Papers, ...context.window.s1ExtraPapers };
  assert.equal(registered.length, 18);
  assert.deepEqual(Object.keys(displayed).sort(), registered.map(source => source.id).sort());
  for (const ref of entry.matchAll(/(?:src|href)="([^"#]+\.(?:js|css))(?:\?[^"]*)?"/g)) {
    assert.ok(!ref[1].includes('..'), 'The teaching script or stylesheet must be chapter-local: ' + ref[1]);
    assert.ok(existsSync(resolve(directory, ref[1])), 'Missing local dependency: ' + ref[1]);
  }
  const hash = json('scripts/course-v3-contract.json').assets.find(a => a.path === 'web/course-v3/section-1/models.js')?.sha256;
  assert.equal(digest(readFileSync(join(directory, 'models.js'))), hash);
  for (const source of registered) {
    const task = displayed[source.id];
    assert.equal(task.marks, source.marks, source.id);
    for (const kind of ['qp', 'ms']) {
      assert.deepEqual(Array.from(task[kind], url => resolve(directory, url)),
        source[kind].extracts.map(extract => join(root, 'web', extract.asset)), source.id + ' ' + kind);
    }
  }
});

test('all 25 published QP and MS extracts retain approved identities, hashes, dimensions and marks', () => {
  const manifest = json('scripts/past-paper-source-manifest.json').questions;
  const approved = json('docs/真题来源/选题登记.json');
  assert.equal(pool.length, 10);
  assert.equal(pool.reduce((total, question) => total + question.qp.extracts.length + question.ms.extracts.length, 0), 25);
  for (const question of pool) {
    const registered = manifest.find(item => item.id === question.id);
    const selection = approved.find(item => item.id === question.id);
    assert.ok(registered && selection, question.id);
    assert.equal(question.extractReview.status, 'verified', question.id);
    assert.equal(question.parts.reduce((sum, part) => sum + part.marks, 0), question.marks, question.id);
    for (const field of ['syllabusCode', 'year', 'series', 'component', 'parts', 'marks']) assert.deepEqual(question[field], selection[field], `${question.id}: changed ${field}`);
    for (const kind of ['qp', 'ms']) {
      const source = registered[kind];
      assert.deepEqual(question[kind], {
        ...source,
        extracts: source.extracts.map(extract => ({
          ...extract, asset: '/course-v3/section-1/papers/' + basename(extract.asset),
        })),
      }, question.id);
      assert.equal(question[kind].filename, selection[kind].filename, question.id);
      assert.equal(question[kind].sha256, selection[kind].sha256, question.id);
      for (const extract of question[kind].extracts) {
        const bytes = readFileSync(join(root, 'web', extract.asset));
        assert.equal(digest(bytes), extract.sha256, extract.asset);
        assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', extract.asset);
        assert.equal(bytes.readUInt32BE(16), extract.width, extract.asset);
        assert.equal(bytes.readUInt32BE(20), extract.height, extract.asset);
        assert.ok(extract.page >= 1 && extract.bbox.length === 4, extract.asset);
      }
    }
  }
});

test('the generated opening illustration retains its provenance and is used in teaching', () => {
  const manifest = json('scripts/active-section1-images.json');
  assert.match(manifest.tool, /ImageGen/i);
  assert.ok(manifest.assets.length);
  for (const asset of manifest.assets) {
    const bytes = readFileSync(join(directory, asset.chapterPath));
    assert.equal(digest(bytes), asset.sha256, asset.path);
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', asset.path);
    assert.ok(asset.prompt?.trim() && asset.review?.trim(), `${asset.path}: missing generation or review record`);
    const markup = readFileSync(join(directory, 'deck.js'), 'utf8');
    assert.ok(markup.includes('src="' + asset.chapterPath + '"'), 'The opening uses the chapter copy.');
    assert.ok(markup.includes('href="' + asset.chapterPath + '"'), 'The full-size link opens the same image.');
    const caption = markup.match(/<figcaption>.*?<\/figcaption>/s)?.[0] ?? '';
    assert.match(caption, /<a class="cover-original"[^>]*>Open full size ↗<\/a>/);
    assert.doesNotMatch(caption, /ImageGen/i);
  }
});

test('local original QP and MS PDFs match the registered source identities for the 18 official questions', async t => {
  const archive = process.env.AS9618_PAST_PAPER_ROOT ?? join(homedir(),'Documents/Teaching/AS CS 9618 exercise/past-papers');
  const candidates = existsSync(archive) ? readdirSync(archive, { recursive: true }).map(name => join(archive, String(name))) : [];
  const sources = new Map();
  for (const question of registered) for (const source of [question.qp, question.ms]) {
    if (sources.has(source.filename)) assert.equal(sources.get(source.filename), source.sha256, source.filename);
    sources.set(source.filename, source.sha256);
  }
  for (const [filename, expectedHash] of sources) await t.test(filename, subtest => {
    const path = candidates.find(candidate => candidate.endsWith('/' + filename));
    if (!path) return subtest.skip(`Local original PDF unavailable: ${filename}; crop hash checks do not verify this missing source.`);
    const bytes = readFileSync(path);
    assert.equal(bytes.subarray(0, 5).toString(), '%PDF-', filename);
    assert.equal(digest(bytes), expectedHash, filename);
  });
});
