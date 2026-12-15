// The old unit numbers are local to each lesson. Keys with -- name a position
// in the retired step-by-step reader and point at the matching teaching material.
const bookmarks = {
  1: {
    start: 'two-lamps', units: ['two-lamps'], paper: 'capacity-paper',
    practice: 'capacity-check', summary: 'storage-units-summary',
    aliases: {
      'two-states': 'two-lamps', 'count-patterns': 'count-patterns',
      'count-patterns--worked': 'minimum-width', 'count-patterns--check': 'minimum-width',
      'prefixes-and-capacity': 'size-units', 'prefixes-and-capacity--worked': 'compare-file-labels',
      'prefixes-and-capacity--check': 'capacity-check', 'prefixes-and-capacity--papers': 'capacity-paper',
      e001: 'capacity-paper'
    }
  },
  2: {
    start: 'binary-weights',
    units: ['binary-weights', 'hex-places', 'bcd-pairs', 'ones-complement', 'twos-wrap', 'build-numeral'],
    paper: 'mixed-base-paper', practice: 'device-choice-transfer', summary: 'integer-representations-summary',
    aliases: {
      'place-value': 'binary-weights', 'binary-conversion': 'build-numeral',
      hexadecimal: 'hex-places', 'hexadecimal--worked': 'hex-weights', 'hexadecimal--check': 'hex-zero-check',
      'bcd-digits': 'bcd-pairs', 'bcd-digits--check': 'bcd-validity', 'bcd-digits--experiment': 'bcd-counter-test',
      'ones-complement': 'ones-complement', 'ones-complement--papers': 'mixed-base-paper',
      'twos-complement': 'twos-wrap', 'twos-complement--explain': 'twos-weight',
      'twos-complement--worked': 'twos-build-rule', 'twos-complement--papers': 'signed-paper',
      'choose-representation': 'integer-representations-summary', 'choose-representation--check': 'device-choice-transfer',
      e002: 'mixed-base-paper', e003: 'signed-paper'
    }
  },
  3: {
    start: 'binary-add', units: ['binary-add', 'signed-operation', 'overflow-ranges'],
    paper: 'subtract-paper', practice: 'subtract-transfer', summary: 'binary-arithmetic-summary',
    aliases: {
      'binary-addition': 'binary-add', 'binary-subtraction': 'binary-borrow', 'signed-arithmetic': 'signed-operation',
      'signed-arithmetic--papers': 'subtract-paper', overflow: 'overflow-ranges', 'overflow--worked': 'signed-limit',
      'overflow--papers': 'addition-paper', e004: 'subtract-paper', e005: 'addition-paper'
    }
  },
  4: {
    start: 'characters-in-order', units: ['characters-in-order', 'characters-in-order', 'character-set-width', 'unicode-code-points'],
    paper: 'paper-character-data', practice: 'transfer-character-exchange', summary: 'character-sets-summary',
    aliases: {
      'character-mapping': 'characters-in-order', 'standard-ascii': 'characters-in-order',
      'standard-ascii--worked': 'character-code-conversions', 'extended-ascii': 'character-set-width',
      unicode: 'unicode-code-points', 'unicode--worked': 'read-a-code-point', 'unicode--papers': 'paper-character-data',
      e006: 'paper-character-data'
    }
  },
  5: {
    start: 'unpack-an-icon',
    units: ['unpack-an-icon', 'pixel-count-and-depth', 'screen-versus-image', 'bitmap-storage', 'vector-drawing-list', 'enlarge-an-icon'],
    paper: 'paper-bitmap-size', practice: 'transfer-image-choice', summary: 'bitmap-vector-summary',
    aliases: {
      'bitmap-structure': 'unpack-an-icon', 'colour-depth': 'pixel-count-and-depth', 'colour-depth--experiment': 'bitmap-lab',
      'image-screen-resolution': 'screen-versus-image', 'image-screen-resolution--experiment': 'bitmap-lab',
      'bitmap-size': 'bitmap-storage', 'bitmap-size--worked': 'bitmap-file-estimate', 'bitmap-size--papers': 'paper-bitmap-size',
      'vector-list': 'vector-drawing-list', 'vector-list--experiment': 'edit-vector-object', 'vector-list--papers': 'paper-image-encoding',
      'bitmap-vector-scaling': 'enlarge-an-icon', 'bitmap-vector-scaling--check': 'transfer-image-choice',
      e007: 'paper-bitmap-size', e008: 'paper-image-encoding'
    }
  },
  6: {
    start: 'sample-a-voltage',
    units: ['sample-a-voltage', 'sample-time-gaps', 'sample-level-accuracy', 'why-compress-data', 'test-the-decoder',
      'run-length-code', 'dictionary-message', 'photo-preview'],
    paper: 'paper-sound-accuracy', practice: 'transfer-exact-or-lossy', summary: 'sound-settings-summary',
    aliases: {
      'sample-quantise-encode': 'sample-a-voltage', 'sample-quantise-encode--experiment': 'sound-sampler',
      'sampling-rate': 'sample-time-gaps', 'sampling-rate--experiment': 'sound-lab',
      'sampling-resolution': 'sample-level-accuracy', 'sampling-resolution--experiment': 'sound-lab',
      'sampling-resolution--papers': 'paper-sound-accuracy', 'sound-size': 'sound-payload', 'why-compress': 'why-compress-data',
      'why-compress--recap': 'compression-benefits-summary', 'lossless-or-lossy': 'test-the-decoder',
      'lossless-or-lossy--recap': 'lossy-lossless-summary', 'run-length-encoding': 'run-length-code',
      'run-length-encoding--worked': 'bitmap-rle', 'run-length-encoding--papers': 'paper-run-length',
      'lossless-media': 'dictionary-message', 'lossless-media--worked': 'restore-sample-run',
      'lossless-media--check': 'compression-by-medium', 'lossy-media-choice': 'photo-preview',
      'lossy-media-choice--check': 'transfer-exact-or-lossy', 'lossy-media-choice--recap': 'compression-methods-summary',
      e009: 'paper-sound-accuracy', e010: 'paper-run-length'
    }
  }
};

export function renderSection1LessonRedirect(sequenceIndex) {
  const lesson = bookmarks[sequenceIndex];
  if (!lesson) throw new RangeError(`Unknown Section 1 lesson: ${sequenceIndex}`);
  const aliases = {
    ...lesson.aliases,
    ...Object.fromEntries(lesson.units.map((slide, index) => [`unit-${index + 1}`, slide])),
    'past-paper-questions': lesson.paper, 'original-exam-style-question': lesson.paper,
    practice: lesson.practice, summary: lesson.summary
  };
  const path = '../section-1/index.html';
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Section 1 · Information representation</title></head>
<body><main><a href="${path}#${lesson.start}">Open the Section 1 lesson</a></main>
<script>
  const slides = ${JSON.stringify(aliases)};
  const target = new URL('${path}', location.href);
  target.search = location.search;
  target.searchParams.delete('view');
  let bookmark = location.hash.slice(1);
  try { bookmark = decodeURIComponent(bookmark); } catch { /* Use the lesson opening for malformed bookmarks. */ }
  bookmark = bookmark.toLowerCase();
  if (bookmark === 'lesson-contents' || bookmark === 'lesson-menu') target.searchParams.set('contents', '1');
  // Some old bookmarks include a numbered worked example or explanation.
  const phase = bookmark.includes('--') ? bookmark.replace(/-\\d+$/, '') : bookmark;
  const concept = phase.split('--')[0];
  const key = [bookmark, phase, concept].find(key => Object.prototype.hasOwnProperty.call(slides, key));
  target.hash = key ? slides[key] : '${lesson.start}';
  location.replace(target.href);
</script></body></html>\n`;
}
