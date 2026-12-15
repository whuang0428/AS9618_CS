import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import { renderSection1LessonRedirect } from './course-v3-section1-redirects.mjs';

function redirect(lesson, fragment, directory = 'https://example.org/course-v3/', query = '') {
  const page = new URL(`lesson-${String(lesson).padStart(3, '0')}/index.html${query}${fragment}`, directory);
  const html = renderSection1LessonRedirect(lesson);
  let result;
  runInNewContext(html.match(/<script>([\s\S]*?)<\/script>/)[1], {
    URL, location: { href: page.href, search: page.search, hash: page.hash, replace(href) { result = new URL(href); } }
  });
  assert.equal(result.pathname, new URL('section-1/index.html', directory).pathname);
  return result;
}

test('each retired lesson and unit opens its corresponding published topic', () => {
  const groups = [
    ['two-lamps'],
    ['binary-weights', 'hex-places', 'bcd-pairs', 'ones-complement', 'twos-wrap', 'build-numeral'],
    ['binary-add', 'signed-operation', 'overflow-ranges'],
    ['characters-in-order', 'characters-in-order', 'character-set-width', 'unicode-code-points'],
    ['unpack-an-icon', 'pixel-count-and-depth', 'screen-versus-image', 'bitmap-storage', 'vector-drawing-list', 'enlarge-an-icon'],
    ['sample-a-voltage', 'sample-time-gaps', 'sample-level-accuracy', 'why-compress-data', 'test-the-decoder', 'run-length-code', 'dictionary-message', 'photo-preview']
  ];
  const ids = new Set(['numbers.js', 'media.js'].flatMap(file => {
    const source = readFileSync(new URL('../web/course-v3/section-1/' + file, import.meta.url), 'utf8');
    return [...source.matchAll(/\bid: '([^']+)'/g)].map(match => match[1]);
  }));
  groups.forEach((units, index) => {
    const lesson = index + 1;
    assert.equal(redirect(lesson, '').hash, '#' + units[0]);
    units.forEach((slide, unit) => {
      assert.ok(ids.has(slide), slide);
      assert.equal(redirect(lesson, '#unit-' + (unit + 1)).hash, '#' + slide);
    });
  });
});

test('old exam bookmarks, detailed teaching steps and contents retain their destinations', () => {
  const papers = [
    [1, 'prefixes-and-capacity', 'capacity-paper'], [2, 'ones-complement', 'mixed-base-paper'],
    [2, 'twos-complement', 'signed-paper'], [3, 'signed-arithmetic', 'subtract-paper'],
    [3, 'overflow', 'addition-paper'], [4, 'unicode', 'paper-character-data'],
    [5, 'bitmap-size', 'paper-bitmap-size'], [5, 'vector-list', 'paper-image-encoding'],
    [6, 'sampling-resolution', 'paper-sound-accuracy'], [6, 'run-length-encoding', 'paper-run-length']
  ];
  papers.forEach(([lesson, concept, slide], i) => {
    assert.equal(redirect(lesson, '#E' + String(i + 1).padStart(3, '0')).hash, '#' + slide);
    assert.equal(redirect(lesson, '#' + concept + '--papers').hash, '#' + slide);
  });
  assert.equal(redirect(2, '#hexadecimal--worked-2').hash, '#hex-weights');
  assert.equal(redirect(6, '#sampling-resolution--experiment').hash, '#sound-lab');
  assert.equal(redirect(5, '#%63olour-depth--explain-4').hash, '#pixel-count-and-depth');
  assert.equal(redirect(3, '#original-exam-style-question').hash, '#subtract-paper');
  assert.equal(redirect(4, '#summary').hash, '#character-sets-summary');
  assert.equal(redirect(6, '#%ZZ').hash, '#sample-a-voltage');
  assert.equal(redirect(4, '#constructor').hash, '#characters-in-order');
  const menu = redirect(5, '#lesson-contents', 'file:///local/course-v3/', '?view=reading&source=notes');
  assert.equal(menu.href, 'file:///local/course-v3/section-1/index.html?source=notes&contents=1#unpack-an-icon');
});
