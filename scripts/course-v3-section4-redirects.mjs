// Numbered subsections once contained several cards. Their --1, --2, ... hashes
// were written to browser history, so map the individual cards as well as the topic.
const lessons = {
  21: {
    start: 'stored-program', practice: 'lab-scores', summary: 'architecture-summary',
    syllabus: { '01': 'stored-program', '02': 'register-roles', '03': 'cpu-components' },
    units: ['stored-program', 'cpu-components', 'register-roles'],
    cards: {
      '4.1.1': ['stored-program', 'eniac'],
      '4.1.2': ['stored-program', 'stored-program'],
      '4.1.3': ['register-roles', 'register-roles'],
      '4.1.4': ['address-and-contents', 'address-and-contents', 'address-and-contents', 'fetch-cycle',
        'register-roles', 'register-summary', 'register-summary'],
      '4.1.5': ['system-buses', 'cpu-components', 'system-buses'],
      'checkpoint-architecture': ['paper-e029', 'paper-e4c01', 'paper-e4c02']
    },
    aliases: {
      'memory-addresses': 'address-and-contents', 'stored-instructions': 'stored-program', 'register-jobs': 'register-summary',
      'cpu-team': 'cpu-components', 'register-jobs--papers': 'paper-e029'
    },
    questions: ['stored-program', 'register-summary', 'cpu-components', 'fetch-cycle', 'execute-cycle']
  },
  22: {
    start: 'processor-type', practice: 'lab-perf', summary: 'performance-summary',
    syllabus: { '04': 'system-buses', '05': 'processor-type', '06': 'usb-connection' },
    units: ['system-buses', 'bus-width', 'cache-memory', 'processor-type', 'usb-connection'],
    cards: {
      '4.1.6': ['processor-type', 'processor-type', 'processor-cores', 'processor-cores'],
      '4.1.7': ['bus-width', 'bus-width', 'address-bus-width'],
      '4.1.8': ['clock-speed', 'clock-speed'],
      '4.1.9': ['cache-memory', 'cache-memory', 'cache-memory'],
      'checkpoint-performance': ['paper-e031', 'paper-e4c03', 'paper-e4c04'],
      '4.1.10': ['usb-connection', 'usb-connection', 'usb-connection'],
      '4.1.11': ['hdmi-connection', 'hdmi-connection', 'hdmi-connection'],
      '4.1.12': ['vga-connection', 'vga-connection', 'vga-connection'],
      '4.1.13': ['ports-summary', 'lab-ports'],
      'checkpoint-ports': ['paper-e030', 'paper-e4c05', 'paper-e4c06']
    },
    aliases: {
      'bus-transactions': 'system-buses', 'performance-conditions': 'processor-type', 'bus-capacity': 'bus-width',
      'cache-reuse': 'cache-memory', 'peripheral-ports': 'ports-summary', 'performance-conditions--papers': 'paper-e031',
      'peripheral-ports--papers': 'paper-e030'
    },
    questions: ['system-buses', 'processor-cores', 'bus-width', 'lab-ports', 'cache-memory', 'address-bus-width']
  },
  23: {
    start: 'rtn-notation', practice: 'lab-cycle', summary: 'fetch-summary',
    syllabus: { '07': 'rtn-notation' }, units: ['fetch-cycle', 'execute-cycle'],
    cards: {
      '4.1.14': ['fetch-cycle', 'rtn-notation', 'execute-cycle', 'execute-cycle'],
      'fde-review': ['fetch-summary', 'paper-e032', 'paper-e033']
    },
    aliases: {
      'fetch-an-instruction': 'fetch-cycle', 'execute-the-calculation': 'execute-cycle',
      'execute-the-calculation--papers': 'paper-e032', 's4-l01-q5': 'execute-cycle'
    },
    questions: ['fetch-summary', 'execute-cycle', 'rtn-notation', 'execute-cycle']
  },
  24: {
    start: 'interrupt-events', practice: 'lab-interrupt', summary: 'interrupt-summary',
    syllabus: { '08': 'interrupt-events' }, units: ['interrupt-events', 'interrupt-context'],
    cards: {
      '4.1.15': ['interrupt-sources'],
      '4.1.16': ['interrupt-events', 'interrupt-events', 'interrupt-events'],
      '4.1.17': ['interrupt-context', 'interrupt-summary', 'interrupt-priority', 'interrupt-priority'],
      'checkpoint-interrupts': ['paper-e4c07', 'paper-e4c08', 'paper-e034']
    },
    aliases: {
      'interrupt-events': 'interrupt-events', 'save-service-return': 'interrupt-context',
      'save-service-return--papers': 'paper-e034'
    },
    questions: ['interrupt-events', 'interrupt-summary', 'interrupt-sources', 'lab-interrupt']
  },
  25: {
    start: 'assembly-machine', practice: 'assembly-relocate-task', summary: 'two-pass-summary',
    syllabus: { '09': 'assembly-machine', '10': 'two-pass-assembler', '15': 'assembly-labels' },
    units: ['assembly-machine', 'assembly-labels', 'two-pass-assembler'],
    cards: {
      '4.2.1': ['assembly-machine', 'assembly-labels', 'assembly-machine'],
      '4.2.2': ['two-pass-assembler', 'two-pass-assembler', 'assembly-labels']
    },
    aliases: {
      'readable-instructions': 'assembly-machine', 'label-addresses': 'assembly-labels',
      'two-assembler-passes': 'two-pass-assembler', 'two-assembler-passes--papers': 'paper-e035', e035: 'paper-e035'
    },
    questions: ['assembly-machine', 'assembly-relocate-task', 'two-pass-assembler', 'assembly-labels']
  },
  26: {
    start: 'immediate-arithmetic', practice: 'parcel-trace', summary: 'trace-summary',
    syllabus: { '11': 'immediate-arithmetic', '12': 'instruction-groups-summary', '13': 'acc-ix', '14': 'immediate-direct' },
    units: ['immediate-direct', 'acc-ix', 'arithmetic-io-instructions', 'compare-branch',
      'trace-summary', 'indexed-search', 'instruction-groups-summary'],
    cards: {
      '4.2.3': ['immediate-arithmetic', 'immediate-arithmetic', 'compare-branch', 'compare-branch', 'compare-branch',
        'assembly-loop', 'assembly-loop', 'acc-ix', 'instruction-groups-summary'],
      '4.2.4': ['immediate-direct', 'immediate-direct', 'indirect-address', 'indexed-address', 'score-index',
        'relative-address', 'indexed-register-flow', 'indexed-register-flow', 'indirect-compare', 'indirect-compare'],
      'checkpoint-assembly': ['paper-e035', 'paper-e4d01', 'paper-e036']
    },
    aliases: {
      'instruction-families': 'instruction-groups-summary', 'arithmetic-characters': 'character-io',
      'compare-and-branch': 'compare-branch', 'immediate-direct': 'immediate-direct',
      'indirect-indexed': 'indirect-address', 'relative-and-movement': 'relative-address',
      'complete-loop-trace': 'indexed-search', 'indirect-indexed--papers': 'paper-e4d01',
      'complete-loop-trace--papers': 'paper-e036'
    },
    questions: ['instruction-groups-summary', 'acc-ix', 'immediate-arithmetic', 'indirect-compare',
      'compare-branch', 'archive-records', 'indirect-compare', 'assembly-loop']
  },
  27: {
    start: 'logical-shifts', practice: 'radio-byte', summary: 'device-mask-summary',
    syllabus: { '15': 'logical-shifts' }, units: ['logical-shifts', 'bit-operands', 'device-lights'],
    cards: {
      '4.3.1': ['logical-shifts', 'logical-shifts'],
      '4.3.2': ['arithmetic-shifts', 'shift-comparison'],
      '4.3.3': ['build-mask', 'bit-operands', 'mask-summary'],
      '4.3.4': ['device-lights', 'device-lights', 'device-lights', 'device-lights', 'device-lights'],
      'checkpoint-bits': ['paper-e4d02', 'paper-e037', 'paper-e038']
    },
    aliases: {
      'logical-shifts': 'logical-shifts', 'signed-cyclic-shifts': 'shift-comparison',
      'bitwise-operands': 'bit-operands', 'test-and-control': 'device-lights',
      'signed-cyclic-shifts--papers': 'paper-e4d02', 'bitwise-operands--papers': 'paper-e037',
      'test-and-control--papers': 'paper-e038', e4d03: 'paper-e4d03'
    },
    questions: ['shift-comparison', 'bit-operands', 'device-lights', 'logical-shifts', 'assembly-labels', 'device-lights']
  }
};

function lessonAt(sequenceIndex) {
  if (!Object.hasOwn(lessons, sequenceIndex)) throw new RangeError('Unknown Section 4 lesson: ' + sequenceIndex);
  return lessons[sequenceIndex];
}

export function section4LessonStart(sequenceIndex) {
  return lessonAt(sequenceIndex).start;
}

function redirect(path, sequenceIndex, oldLesson) {
  const lesson = lessonAt(sequenceIndex);
  const cards = Object.values(lesson.cards).flat();
  const papers = cards.filter(id => id.startsWith('paper-'));
  // Lesson 025 previously sent E035 to the assembly checkpoint in lesson 026.
  const firstPaper = papers[0] ?? lesson.aliases.e035;
  const aliases = { ...lesson.aliases, practice: lesson.practice, summary: lesson.summary,
    'visual-and-core': lesson.start, 's4-last': cards.at(-1),
    'past-paper-questions': firstPaper, 'original-exam-style-question': firstPaper };
  for (const [id, slides] of Object.entries(lesson.cards)) {
    aliases[id] = slides[0];
    slides.forEach((slide, i) => { aliases[id + '--' + (i+1)] = slide; });
  }
  for (const id of papers) aliases[id.slice(6)] = id;
  lesson.units.forEach((slide, i) => { aliases['unit-' + (i+1)] = slide; });
  lesson.questions.forEach((slide, i) => { aliases['s4-l0' + (sequenceIndex-20) + '-q' + (i+1)] = slide; });
  if (oldLesson) {
    for (const [point, slide] of Object.entries(lesson.syllabus)) {
      aliases['knowledge-s4-' + point] = slide;
      aliases['materials-' + String(oldLesson).padStart(3,'0') + '-s4-' + point] = slide;
    }
  }
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Processor fundamentals · AS Computer Science 9618</title><link rel="icon" href="data:"></head>
<body><main><a href="${path}#${lesson.start}">Open the Section 4 Processor Fundamentals lesson</a></main>
<script>
  const aliases = ${JSON.stringify(aliases)};
  const current = new URL(location.href);
  const target = new URL('${path}', current);
  target.search = current.search;
  target.searchParams.delete('view');
  let bookmark = current.hash.slice(1);
  try { bookmark = decodeURIComponent(bookmark); } catch { bookmark = ''; }
  bookmark = bookmark.toLowerCase();
  if (bookmark === 'lesson-menu' || bookmark === 'lesson-contents') target.searchParams.set('contents', '1');
  if (!Object.hasOwn(aliases, bookmark)) bookmark = bookmark.split('--')[0];
  target.hash = Object.hasOwn(aliases, bookmark) ? aliases[bookmark] : '${lesson.start}';
  location.replace(target.href);
</script></body></html>\n`;
}

export function renderSection4LessonRedirect(sequenceIndex) {
  return redirect('../section-4/index.html', sequenceIndex);
}

export function renderSection4LegacyRedirect(oldLesson) {
  return redirect('../course-v3/section-4/index.html', oldLesson + 2, oldLesson);
}
