// V3 unit numbers are local to each of the six lessons. The earlier lesson
// routes use syllabus IDs and number the same lessons 013–018.
const lessons = {
  15: {
    start: 'why-hardware', units: ['why-hardware', 'embedded-system', 'embedded-choices'],
    syllabus: { '01': 'why-hardware', '02': 'embedded-system' },
    concepts: { 'data-journey': 'why-hardware', 'embedded-system': 'embedded-system', 'embedded-choices': 'embedded-choices' },
    questions: { 'S3-L01-APPLY-1': 'field-sketch', 'S3-L01-APPLY-2': 'portable-label-maker',
      'V3-013-S3.01-ROLES': 'hardware-roles-summary', 'V3-013-S3.02-STRUCTURE': 'embedded-system',
      'V3-013-S3.02-TRADEOFFS': 'embedded-choices' },
    papers: ['e021'], practice: 'field-sketch', summary: 'embedded-summary'
  },
  16: {
    start: 'microphone',
    units: ['laser-printer', '3d-printer', 'microphone', 'speakers', 'hdd-anatomy', 'flash-operation', 'optical-disc', 'touchscreen', 'vr-headset'],
    syllabus: { '03': 'microphone' },
    concepts: { 'sound-path': 'microphone', 'magnetic-storage': 'hdd-anatomy', 'flash-storage': 'flash-operation',
      'optical-storage': 'optical-disc', 'laser-printing': 'laser-printer', 'three-dimensional-printing': '3d-printer',
      'touch-input': 'touchscreen', 'virtual-view': 'vr-headset' },
    questions: { 'S3-L02-APPLY-1': 'audio-summary', 'S3-L02-APPLY-2': 'printer-check',
      'S3-L02-APPLY-3': 'flash-check', 'S3-L02-APPLY-4': 'touch-summary', 'S3-L02-APPLY-5': 'storage-summary',
      'V3-014-S3.03-LASER': 'laser-check', 'V3-014-S3.03-3D': '3d-printer', 'V3-014-S3.03-MICROPHONE': 'sound-check',
      'V3-014-S3.03-SPEAKERS': 'speaker-check', 'V3-014-S3.03-HDD': 'hdd-operation', 'V3-014-S3.03-FLASH': 'flash-check',
      'V3-014-S3.03-OPTICAL': 'optical-disc', 'V3-014-S3.03-TOUCHSCREEN': 'touchscreen', 'V3-014-S3.03-VR': 'vr-headset' },
    papers: ['e3d02','e3d01','e023','e022'], practice: 'sound-check', summary: 'storage-mechanisms-summary'
  },
  17: {
    start: 'buffer', units: ['buffer', 'ram-rom', 'sram-dram-cells', 'eprom-window'],
    syllabus: { '04': 'buffer', '05': 'ram-rom', '06': 'sram-dram-cells', '07': 'eprom-window' },
    concepts: { 'buffer-transfer': 'buffer', 'working-and-persistent-memory': 'ram-rom',
      'sram-and-dram': 'sram-dram-cells', 'rom-updates': 'eprom-window', 'memory-system-choices': 'choose-ram' },
    questions: { 'S3-L03-APPLY-1': 'buffer-transfer-task', 'S3-L03-APPLY-2': 'choose-ram', 'S3-L03-Q1': 'buffer-summary',
      'V3-015-S3.05-RAM-ROM': 'ram-rom-summary', 'V3-015-S3.06-COMPARE': 'sram-dram-summary',
      'V3-015-S3.07-ROM-TYPES': 'rom-updates-summary' },
    papers: ['e3d04','e024','e3d03'], practice: 'buffer-transfer-task', summary: 'sram-dram-summary'
  },
  18: {
    start: 'sensors', units: ['monitoring-control', 'sensors', 'actuators', 'feedback-rule'],
    syllabus: { '08': 'monitoring-control', '09': 'sensors' },
    concepts: { 'sensing-and-monitoring': 'sensors', 'control-action': 'actuators', 'feedback-loop': 'monitoring-control' },
    questions: { 'S3-L04-APPLY-1': 'feedback-rule', 'S3-L04-APPLY-2': 'control-check', 'S3-L04-Q5': 'feedback-rule',
      'V3-016-S3.09-SENSORS': 'sensor-check', 'V3-016-S3.09-ACTUATOR': 'actuators',
      'V3-016-S3.08-COMPARE': 'control-summary', 'V3-016-S3.08-FEEDBACK': 'monitoring-control' },
    papers: ['e025','e026'], practice: 'sensor-check', summary: 'control-summary'
  },
  19: {
    start: 'not-gate', units: ['not-gate', 'gate-truth-tables'], syllabus: { '10': 'not-gate' },
    concepts: { 'gate-rules': 'not-gate', 'complete-gate-tables': 'gate-truth-tables' },
    questions: { 'S3-L05-Q1': 'gates-summary', 'S3-L05-Q2': 'gates-summary',
      'S3-L05-Q3': 'gate-truth-tables', 'S3-L05-Q4': 'xor-gate' },
    papers: ['e027'], practice: 'unknown-gate', summary: 'gates-summary'
  },
  20: {
    start: 'statement-expression', units: ['statement-expression', 'trace-circuit', 'table-expression'],
    syllabus: { '10': 'statement-expression' },
    concepts: { 'words-to-circuit': 'statement-circuit', 'read-a-circuit': 'trace-circuit', 'table-to-circuit': 'table-circuit' },
    questions: { 'S3-L06-Q1': 'tray-rule', 'S3-L06-Q2': 'expression-circuit', 'S3-L06-Q3': 'circuit-table',
      'S3-L06-Q4': 'pattern-reader', 'S3-L06-APPLY-1': 'pattern-reader', 'S3-L05-APPLY-1': 'check-table' },
    papers: ['e028'], practice: 'tray-rule', summary: 'circuit-summary'
  }
};

function lessonAt(sequenceIndex) {
  if (!Object.hasOwn(lessons, sequenceIndex)) throw new RangeError(`Unknown Section 3 lesson: ${sequenceIndex}`);
  return lessons[sequenceIndex];
}

export function section3LessonStart(sequenceIndex) {
  return lessonAt(sequenceIndex).start;
}

function redirect(path, sequenceIndex, oldLesson) {
  const lesson = lessonAt(sequenceIndex);
  const firstPaper = 'paper-' + lesson.papers[0];
  const aliases = { ...lesson.concepts, practice: lesson.practice, summary: lesson.summary,
    'visual-and-core': lesson.start, 'past-paper-questions': firstPaper, 'original-exam-style-question': firstPaper };
  lesson.units.forEach((slide, i) => { aliases['unit-' + (i + 1)] = slide; });
  for (const [id, slide] of Object.entries(lesson.questions)) aliases[id.toLowerCase()] = slide;
  for (const id of lesson.papers) aliases[id] = 'paper-' + id;
  if (oldLesson) {
    for (const [point, slide] of Object.entries(lesson.syllabus)) {
      aliases['knowledge-s3-' + point] = slide;
      aliases['materials-' + String(oldLesson).padStart(3,'0') + '-s3-' + point] = slide;
    }
  }
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Hardware · AS Computer Science 9618</title><link rel="icon" href="data:"></head>
<body><main><a href="${path}#${lesson.start}">Open the Section 3 Hardware lesson</a></main>
<script>
  const aliases = ${JSON.stringify(aliases)};
  const current = new URL(location.href);
  const target = new URL('${path}', current);
  target.search = current.search;
  target.searchParams.delete('view');
  let bookmark = current.hash.slice(1);
  try { bookmark = decodeURIComponent(bookmark); } catch { /* Unrecognised bookmark: use the lesson start. */ }
  bookmark = bookmark.toLowerCase();
  if (bookmark === 'lesson-menu' || bookmark === 'lesson-contents') target.searchParams.set('contents', '1');
  target.hash = Object.hasOwn(aliases, bookmark) ? aliases[bookmark] : '${lesson.start}';
  location.replace(target.href);
</script></body></html>\n`;
}

export function renderSection3LessonRedirect(sequenceIndex) {
  return redirect('../section-3/index.html', sequenceIndex);
}

export function renderSection3LegacyRedirect(oldLesson) {
  return redirect('../course-v3/section-3/index.html', oldLesson + 2, oldLesson);
}
