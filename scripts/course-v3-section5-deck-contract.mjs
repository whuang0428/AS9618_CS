import { readFileSync, readdirSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import { section5LessonStart } from './course-v3-section5-redirects.mjs';
import { section5DeckPapers } from './course-v3-section5-deck-papers.mjs';

const directory = new URL('../web/course-v3/section-5/', import.meta.url);
const chapter = 'web/course-v3/section-5/index.html';

const objectiveSlides = {
  'S5.01.A01': 'os-need os-purpose-summary os-file-transfer',
  'S5.01.A02': 'os-memory os-resource-summary os-management-summary',
  'S5.01.A03': 'os-files os-management-summary os-file-transfer',
  'S5.01.A04': 'os-security os-management-summary os-lab-transfer',
  'S5.01.A05': 'os-hardware os-management-summary os-file-transfer',
  'S5.01.A06': 'os-process os-resource-summary os-management-summary os-lab-transfer',
  'S5.02.A01': 'utility-need utility-format utility-disk-summary utility-choice-summary',
  'S5.02.A02': 'utility-virus utility-choice-summary',
  'S5.02.A03': 'utility-defragment utility-hdd-read utility-disk-summary utility-choice-summary utility-archive-transfer',
  'S5.02.A04': 'utility-need utility-analysis utility-disk-summary utility-choice-summary utility-field-transfer',
  'S5.02.A05': 'utility-compress utility-compression-use utility-choice-summary utility-archive-transfer',
  'S5.02.A06': 'utility-backup utility-choice-summary utility-field-transfer software-review museum-kiosk',
  'S5.03.A01': 'program-libraries libraries-summary',
  'S5.03.A02': 'program-libraries library-call library-selection libraries-summary maps-transfer',
  'S5.03.A03': 'library-reuse library-selection dll-sharing dll-update dll-interface libraries-summary maps-transfer',
  'S5.04.A01': 'why-translators translator-families assembler-mapping translator-types-summary transfer-encoded-instruction',
  'S5.04.A02': 'why-translators translator-families compiler-executable translator-errors translator-types-summary',
  'S5.04.A03': 'why-translators translator-families compiler-executable assignment-reading reading-a-loop interpreter-loop translator-errors translator-types-summary',
  'S5.05.A01': 'compiler-executable translator-errors translator-choice-summary transfer-translation',
  'S5.05.A02': 'translator-choice-summary transfer-translation',
  'S5.06.A01': 'java-console java-summary transfer-java software-review museum-kiosk',
  'S5.07.A01': 'ide-workspace ide-prompts ide-editor-summary',
  'S5.07.A02': 'ide-workspace ide-prompts ide-editor-summary',
  'S5.07.A03': 'ide-prettyprint ide-editor-summary transfer-editor-view',
  'S5.07.A04': 'ide-folding ide-editor-summary',
  'S5.07.A05': 'debugger-workbench debugger-summary transfer-debugging',
  'S5.07.A06': 'debugger-workbench debugger-summary',
  'S5.07.A07': 'debugger-workbench debugger-summary transfer-debugging',
  'S5.07.A08': 'debugger-workbench debugger-summary',
};

const taskCommands = {
  'os-lab-transfer': 'Explain', 'os-file-transfer': 'Predict / Explain',
  'utility-field-transfer': 'Identify / Explain / State', 'utility-archive-transfer': 'Choose / Explain',
  'maps-transfer': 'Explain / State / Predict', 'transfer-encoded-instruction': 'Name / Give',
  'transfer-translation': 'Choose / Explain', 'transfer-java': 'Identify / Explain',
  'transfer-editor-view': 'Name / Describe / State', 'transfer-debugging': 'State / Give',
  'museum-kiosk': 'Predict / Explain',
};

// These models render their readings only after mounting on the projected page.
const experimentExplanations = {
  'os-memory': 'The OS allocates separate RAM regions to active programs, checks ownership on a write and releases a region when its owner exits.',
  'utility-virus': 'After updating the signature database, scan the file and compare its pattern with the known signatures. A match can trigger quarantine.',
  'utility-hdd-read': 'Read the same three blocks on a magnetic disk. Contiguous placement reduces head travel while preserving file size and contents.',
  'utility-backup': 'Each schedule saves a copy of the data at its own backup time. After disk failure, restoring that copy recovers only the changes it contains.',
  'library-call': 'A program supplies an argument to a library routine. The returned value must be stored or used by the caller to affect the displayed result.',
  'assembler-mapping': 'The assembler encodes the ADD mnemonic and its literal operand. The accumulator changes only after the CPU executes the resulting machine instruction.',
  'compiler-executable': 'Both routes use the same saved source. After an edit the interpreter uses the new value, while the old executable continues to print the old value until rebuilt.',
  'interpreter-loop': 'The interpreter follows the next statement selected by each loop test. A true condition leads to the loop body and a false condition skips it.',
  'ide-folding': 'Collapsing a block hides its lines in the editor. Running the program still executes the branch selected by its input.',
  'debugger-workbench': 'Pause before the suspect assignment. Compare Cost after one step with the watched expression Qty × Price, correct the operand, then rerun and read the console.',
};

function entryFiles() {
  const html = readFileSync(new URL('index.html', directory), 'utf8');
  return [...html.matchAll(/<(?:script\b[^>]*\bsrc|link\b[^>]*\bhref)="([\w.-]+\.(?:js|css))"/g)].map(match => match[1]);
}

export function readSection5Deck() {
  const window = {};
  const context = createContext({ window });
  for (const filename of entryFiles().filter(file => file.endsWith('.js') && file !== 'deck.js')) {
    const file = new URL(filename, directory);
    runInContext(readFileSync(file, 'utf8'), context, { filename: file.pathname });
  }
  const slides = Array.from(window.SoftwareChapter.slides);
  const byId = new Map(slides.map(slide => [slide.id, slide]));
  if (byId.size !== slides.length) throw new Error('Repeated Section 5 slide bookmark');
  const starts = new Map([28, 29, 30, 31, 32].map(lesson => [section5LessonStart(lesson), lesson]));
  let lesson;
  for (const slide of slides) {
    if (starts.has(slide.id)) lesson = starts.get(slide.id);
    if (slide.unit) slide.lesson = lesson;
    if (slide.paper) slide.material = window.SoftwarePapers[slide.paper];
  }
  for (const [objective, anchors] of Object.entries(objectiveSlides)) {
    for (const id of anchors.split(' ')) {
      const slide = byId.get(id);
      if (!slide) throw new Error('Unknown Section 5 slide: ' + id);
      (slide.objectiveIds ??= []).push(objective);
    }
  }
  for (const slide of slides.filter(slide => slide.unit && !slide.paper)) {
    if (!slide.objectiveIds?.length) throw new Error('Missing objective for Section 5 slide ' + slide.id);
  }
  return slides;
}

export function section5DeckAssets() {
  const files = entryFiles();
  for (const folder of ['media', 'papers']) {
    for (const name of readdirSync(new URL(folder + '/', directory))) {
      if (/\.(?:svg|png|webp|jpe?g)$/i.test(name)) files.push(folder + '/' + name);
    }
  }
  return files.map(name => '/course-v3/section-5/' + name);
}

function coreExplanation(slide) {
  if (experimentExplanations[slide.id]) return [experimentExplanations[slide.id]];
  const plain = html => html.replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
  const text = [slide.visual, ...(slide.frames ?? []).map(frame => frame.html)].filter(Boolean).map(plain).filter(Boolean);
  if (!text.length) throw new Error('Missing Section 5 teaching explanation: ' + slide.id);
  return text;
}

export function section5LessonContract(lesson, deck) {
  const slides = deck.filter(slide => slide.lesson === lesson.sequenceIndex);
  const teaching = slides.filter(slide => !slide.task && !slide.paper);
  const practice = slides.filter(slide => slide.task).map(slide => {
    if (!taskCommands[slide.id]) throw new Error('Missing Section 5 task command: ' + slide.id);
    return { id: slide.id, commandWord: taskCommands[slide.id], marks: slide.task.marks, objectiveIds: slide.objectiveIds };
  });
  const paperSlides = slides.filter(slide => slide.paper);
  const papers = lesson.pastPaperQuestions;
  if (papers.length !== paperSlides.length) throw new Error('Section 5 paper count differs on ' + lesson.lessonKey);
  const paperRecords = paperSlides.map(slide => {
    const source = papers.find(paper => paper.id === slide.paper);
    if (!source || source.marks !== slide.material.marks) throw new Error('Incorrect Section 5 paper record: ' + slide.paper);
    for (const kind of ['qp', 'ms']) {
      const assets = source[kind].extracts.map(extract => extract.asset);
      const shown = Array.from(slide.material[kind], file => '/course-v3/section-5/' + file);
      if (assets.length !== shown.length || assets.some((asset, i) => asset !== shown[i])) throw new Error('Section 5 source does not match displayed ' + kind + ': ' + slide.paper);
    }
    const { id, sourceRef, commandWord, marks, objectiveIds, syllabusCode, year, series, component, parts, qp, ms, inserts, sourceType, extractReview } = source;
    return { id, sourceRef, commandWord, marks, objectiveIds, syllabusCode, year, series, component, parts, qp, ms, inserts, sourceType, extractReview };
  });
  return {
    sequenceIndex: lesson.sequenceIndex, lessonKey: lesson.lessonKey, kind: lesson.kind,
    route: `web/course-v3/${lesson.route}/index.html`, section: 5, syllabusIds: lesson.syllabusIds,
    presentation: chapter + '#' + section5LessonStart(lesson.sequenceIndex),
    objectives: lesson.objectives.map(([id, description]) => {
      // The comparison in 031 builds on the translation walkthrough in 030.
      const linked = deck.filter(slide => slide.lesson <= lesson.sequenceIndex && slide.objectiveIds?.includes(id));
      const titles = linked.filter(slide => !slide.task).map(slide => slide.title);
      if (!titles.length) throw new Error('No Section 5 teaching page for ' + id);
      return { id, description, explanationUnits: titles, materialTitles: titles,
        questionIds: linked.filter(slide => slide.task).map(slide => slide.id),
        pastPaperAnalysis: section5DeckPapers.filter(paper => paper.objectiveIds.includes(id)).map(paper => paper.sourceRef) };
    }),
    knowledgeUnits: teaching.map(slide => ({
      id: slide.id, heading: slide.title, syllabusId: slide.objectiveIds[0].split('.A')[0], objectiveIds: slide.objectiveIds,
      leadVisual: { type: slide.mount ? 'interactive-model' : 'teaching-slide', title: slide.title },
      coreExplanation: coreExplanation(slide),
    })),
    practice, optionalPractice: [], pastPaperQuestions: paperRecords,
    pastPaperSlides: paperSlides.map(slide => ({ id: slide.id, sourceId: slide.paper })),
  };
}
