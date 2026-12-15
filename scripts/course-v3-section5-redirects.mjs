import links from './curriculum/section5-links.json' with {type:'json'};
const { movedBookmarks, oldPaperStages, section5Checkpoint, section5Journey } = links;

// Old pages exposed bookmarks for individual materials, including their earlier unit names.
const materialSlides = {
  'os-print-comparison': 'os-need',
  'os-memory-protection': 'os-memory',
  'os-file-directory': 'os-files',
  'os-authentication-permissions': 'os-security',
  'os-printer-transfer': 'os-hardware',
  'os-processor-timeline': 'os-process',
  'utility-disk-formatter': 'utility-format',
  'utility-format-create': 'utility-format',
  'utility-format-save': 'os-files',
  'utility-format-open': 'os-files',
  'utility-virus-background': 'utility-virus',
  'utility-defrag-blocks': 'utility-defragment',
  'utility-disk-analysis-repair': 'utility-analysis',
  'utility-file-compression': 'utility-compress',
  'utility-backup-restore': 'utility-backup',
  'library-import-call': 'library-call',
  'library-dll-loading': 'dll-sharing',
  'library-dll-update': 'dll-update',
  'library-developer-benefits': 'library-reuse',
  assembler: 'assembler-mapping',
  'read-translator-program': 'assignment-reading',
  compiler: 'compiler-executable',
  interpreter: 'interpreter-loop',
  'translator-comparison': 'translator-choice-summary',
  'java-portability': 'java-console',
  'coding-prompts': 'ide-prompts',
  'dynamic-syntax': 'ide-prompts',
  'prettyprint-and-fold': 'ide-prettyprint',
  'debugging-price': 'debugger-workbench',
};

const lessons = {
  28: {
    start: 'os-need', practice: 'os-lab-transfer', summary: 'os-management-summary',
    syllabus: { '01': 'os-need' },
    questions: ['os-need', 'os-memory', 'os-files', 'os-security', 'os-hardware', 'os-process', 'os-lab-transfer'],
  },
  29: {
    start: 'utility-need', practice: 'utility-field-transfer', summary: 'libraries-summary',
    syllabus: { '02': 'utility-need', '03': 'program-libraries' },
    questions: ['utility-format', 'utility-virus', 'utility-defragment', 'utility-analysis', 'utility-compress', 'utility-backup', 'library-call', 'dll-interface', 'utility-choice-summary'],
  },
  30: {
    start: 'why-translators', practice: 'transfer-encoded-instruction', summary: 'translator-types-summary',
    syllabus: { '04': 'translator-families' },
    questions: ['assembler-mapping', 'compiler-executable', 'interpreter-loop'],
  },
  31: {
    start: 'translator-choice-summary', practice: 'transfer-translation', summary: 'java-summary',
    syllabus: { '05': 'translator-choice-summary', '06': 'java-console' },
    questions: ['translator-choice-summary', 'transfer-translation', 'java-summary', 'java-console'],
  },
  32: {
    start: 'ide-workspace', practice: 'transfer-debugging', summary: 'debugger-summary',
    syllabus: { '07': 'ide-workspace' },
    questions: ['ide-prompts', 'ide-editor-summary', 'ide-folding', 'debugger-workbench', 'transfer-debugging'],
  },
};

export function section5LessonStart(sequenceIndex) {
  return lessons[sequenceIndex].start;
}

const topicStarts = {
  's5-1-1': 'os-need', 's5-1-2': 'os-memory', 's5-1-3': 'utility-need',
  's5-1-4': 'program-libraries', 's5-2-1': 'why-translators', 's5-2-2': 'translator-choice-summary',
  's5-2-3': 'java-console', 's5-2-4': 'ide-workspace',
};

// Three research-only sources have no question slide in the approved deck.
// Open the matching teaching page when an old bookmark points to one of them.
const retiredPapers = { e041: 'utility-choice-summary', e042: 'translator-choice-summary', e5d02: 'utility-backup' };
const paperSlide = id => retiredPapers[id] ?? 'paper-' + id;

function redirect(path, sequenceIndex, oldLesson) {
  const { start, practice, summary, questions, syllabus } = lessons[sequenceIndex];
  const { groups } = section5Journey[sequenceIndex];
  const paperIds = groups.flatMap(group => group.papers).map(id => id.toLowerCase());
  const firstExtra = paperSlide(paperIds[0]);
  const aliases = { 'visual-and-core': start, practice, summary, 'additional-papers': firstExtra };
  for (const group of groups) {
    aliases[group.id] = aliases[group.number] = topicStarts[group.id];
    group.materials.forEach((material, index) => {
      const slide = materialSlides[material.id];
      if (!slide) throw new Error('Missing Section 5 bookmark for ' + material.id);
      for (const alias of [material.id, ...material.aliases, group.id + '--' + (index + 1), group.number + '--' + (index + 1)]) aliases[alias] = slide;
    });
  }
  let firstPaper = firstExtra;
  aliases['last-material'] = materialSlides[groups.at(-1).materials.at(-1).id];
  if (sequenceIndex === 29) {
    const checkpoint = section5Checkpoint.papers.map(id => id.toLowerCase());
    firstPaper = aliases[section5Checkpoint.id] = paperSlide(checkpoint[0]);
    checkpoint.forEach((id, index) => {
      aliases['attempt-' + id] = aliases[section5Checkpoint.id + '--' + (index + 1)] = paperSlide(id);
    });
    paperIds.push(...checkpoint);
    aliases['last-material'] = paperSlide(checkpoint.at(-1));
  }
  aliases['past-paper-questions'] = aliases['original-exam-style-question'] = firstPaper;
  for (const id of paperIds) aliases[id] = paperSlide(id);
  for (const [alias, id] of Object.entries(oldPaperStages)) if (paperIds.includes(id)) aliases[alias] = paperSlide(id);
  for (const [alias, url] of Object.entries(movedBookmarks[sequenceIndex] ?? {})) aliases[alias] = paperSlide(url.split('#')[1]);
  questions.forEach((slide, index) => { aliases['s5-l0' + (sequenceIndex - 27) + '-q' + (index + 1)] = slide; });
  if (oldLesson) for (const [number, slide] of Object.entries(syllabus)) {
    aliases['knowledge-s5-' + number] = aliases['materials-' + String(oldLesson).padStart(3, '0') + '-s5-' + number] = slide;
  }
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Software · AS Computer Science 9618</title><link rel="icon" href="data:"></head>
<body><main><a href="${path}#${start}">Open the Section 5 Software lesson</a></main>
<script>
  const aliases = ${JSON.stringify(aliases)};
  const current = new URL(location.href);
  const target = new URL('${path}', current);
  target.search = current.search;
  target.searchParams.delete('view');
  let bookmark = current.hash.slice(1);
  try { bookmark = decodeURIComponent(bookmark).toLowerCase(); } catch { bookmark = ''; }
  if (bookmark === 'lesson-menu' || bookmark === 'lesson-contents') target.searchParams.set('contents', '1');
  if (!Object.hasOwn(aliases, bookmark)) bookmark = bookmark.split('--')[0];
  target.hash = Object.hasOwn(aliases, bookmark) ? aliases[bookmark] : '${start}';
  location.replace(target.href);
</script></body></html>\n`;
}

export function renderSection5LessonRedirect(sequenceIndex) {
  return redirect('../section-5/index.html', sequenceIndex);
}

export function renderSection5LegacyRedirect(oldLesson) {
  return redirect('../course-v3/section-5/index.html', oldLesson + 2, oldLesson);
}
