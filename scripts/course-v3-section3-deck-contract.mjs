import { readFileSync, readdirSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import { section3LessonStart } from './course-v3-section3-redirects.mjs';
import { section3DeckPapers } from './course-v3-section3-deck-papers.mjs';

const directory = new URL('../web/course-v3/section-3/', import.meta.url);
const chapter = 'web/course-v3/section-3/index.html';

// These are the original lesson objectives. A single shared summary or transfer
// exercise can address several of them.
const objectiveSlides = {
  'S3.01.A01': 'why-hardware hardware-roles-summary',
  'S3.01.A02': 'why-hardware hardware-roles-summary',
  'S3.01.A03': 'why-hardware hardware-roles-summary field-sketch',
  'S3.01.A04': 'why-hardware hardware-roles-summary field-sketch',
  'S3.01.A05': 'why-hardware hardware-roles-summary field-sketch',
  'S3.02.A01': 'embedded-board embedded-system embedded-summary',
  'S3.02.A02': 'embedded-choices embedded-summary portable-label-maker',
  'S3.02.A03': 'embedded-choices embedded-summary portable-label-maker',
  'S3.03.A01': 'laser-printer printers-summary laser-check',
  'S3.03.A02': '3d-nozzle 3d-printer printers-summary printer-check',
  'S3.03.A03': 'microphone audio-summary sound-check',
  'S3.03.A04': 'speakers speaker-polarity audio-summary speaker-check',
  'S3.03.A05': 'hdd-anatomy hdd-operation storage-mechanisms-summary storage-summary',
  'S3.03.A06': 'flash-hardware flash-operation storage-mechanisms-summary storage-summary flash-check',
  'S3.03.A07': 'optical-disc storage-mechanisms-summary storage-summary storage-check',
  'S3.03.A08': 'touchscreen touch-summary',
  'S3.03.A09': 'vr-headset vr-summary',
  'S3.04.A01': 'buffer buffer-capacity buffer-summary buffer-transfer-task',
  'S3.05.A01': 'ram-rom ram-rom-summary',
  'S3.05.A02': 'ram-rom ram-rom-summary startup-instructions',
  'S3.06.A01': 'sram-dram-cells sram-dram-refresh sram-dram-summary',
  'S3.06.A02': 'sram-dram-cells sram-dram-refresh sram-dram-summary',
  'S3.06.A03': 'choose-ram sram-dram-summary',
  'S3.06.A04': 'choose-ram sram-dram-summary',
  'S3.07.A01': 'eprom-window rom-updates-summary',
  'S3.07.A02': 'eprom-window rom-updates-summary lab-timer-service',
  'S3.07.A03': 'eprom-window rom-updates-summary',
  'S3.08.A01': 'monitoring-control feedback-rule control-summary control-check',
  'S3.08.A02': 'monitoring-control control-summary',
  'S3.08.A03': 'monitoring-control feedback-rule control-summary control-check',
  'S3.09.A01': 'sensors sensor-check monitoring-control',
  'S3.09.A02': 'actuators monitoring-control control-summary control-check',
  'S3.10.A01': 'not-gate gate-truth-tables gates-summary',
  'S3.10.A02': 'and-or-gates gate-truth-tables gates-summary',
  'S3.10.A03': 'and-or-gates gate-truth-tables gates-summary',
  'S3.10.A04': 'nand-nor-gates gate-truth-tables gates-summary unknown-gate',
  'S3.10.A05': 'nand-nor-gates gate-truth-tables gates-summary',
  'S3.10.A06': 'xor-gate gate-truth-tables gates-summary unknown-gate',
  'S3.10.A07': 'gate-truth-tables gates-summary',
  'S3.10.A08': 'statement-circuit statement-summary tray-rule expression-circuit shared-input circuit-summary table-circuit table-design-summary pattern-reader',
  'S3.10.A09': 'statement-table statement-summary tray-rule trace-circuit circuit-table expression-table check-table circuit-summary',
  'S3.10.A10': 'statement-expression statement-groups statement-summary tray-rule circuit-expression circuit-summary table-expression table-design-summary pattern-reader',
};

const taskCommands = {
  'field-sketch': 'Explain', 'portable-label-maker': 'Explain', 'sound-check': 'Explain',
  'speaker-check': 'Predict / Explain', 'laser-check': 'Identify / Explain', 'printer-check': 'Predict / Explain',
  'flash-check': 'Write / Explain', 'storage-check': 'Identify / Explain', 'buffer-transfer-task': 'Calculate / Explain',
  'lab-timer-service': 'Explain / Predict', 'sensor-check': 'Choose / Explain', 'control-check': 'Explain',
  'unknown-gate': 'Give / State', 'tray-rule': 'Write / Draw / Complete', 'pattern-reader': 'Construct / Draw / Check',
};

// These experiments generate their teaching explanations during a browser
// interaction. Record their mechanisms alongside the searchable static slides.
const experimentExplanations = {
  'flash-operation': 'Program a page, remove power and read the charge states at the same test voltage. Block erase returns every page in the selected block to the erased state.',
  'buffer': 'A buffer holds data temporarily while a slower writer works. After handing over the burst, the sender can continue with other work.',
  'buffer-capacity': 'Compare two and four waiting slots at the same write rate. Extra slots can release the sender sooner while both writers finish together.',
  'ram-rom': 'ROM supplies retained startup instructions. Working image data in RAM is lost on power-off. A saved image can be opened from the card after restart.',
  'sram-dram-cells': 'Once the write input is released, feedback keeps the two sides of a powered latch at opposite logic levels. Either stored state can persist without periodic refresh.',
  'sram-dram-refresh': 'A powered SRAM cell maintains its state through two cross-coupled inverters. DRAM capacitor charge leaks and must be restored while the bit is still readable.',
};

function entryFiles() {
  const html = readFileSync(new URL('index.html', directory), 'utf8');
  return [...html.matchAll(/<(?:script\b[^>]*\bsrc|link\b[^>]*\bhref)="([\w.-]+\.(?:js|css))"/g)].map(match => match[1]);
}

export function readSection3Deck() {
  const window = {};
  const context = createContext({ window, document: { addEventListener() {} } });
  for (const filename of entryFiles().filter(file => file.endsWith('.js') && file !== 'deck.js')) {
    const file = new URL(filename, directory);
    runInContext(readFileSync(file, 'utf8'), context, { filename: file.pathname });
  }
  const slides = Array.from(window.HardwareChapter.slides);
  const byId = new Map(slides.map(slide => [slide.id, slide]));
  if (byId.size !== slides.length) throw new Error('Repeated Hardware slide bookmark');
  for (const slide of slides) {
    if (slide.unit) slide.lesson = 14 + slide.unit;
    if (slide.paper) slide.material = window.HardwarePapers[slide.paper];
  }
  for (const [objective, anchors] of Object.entries(objectiveSlides)) {
    for (const id of anchors.split(' ')) {
      const slide = byId.get(id);
      if (!slide) throw new Error('Unknown Hardware slide: ' + id);
      (slide.objectiveIds ??= []).push(objective);
    }
  }
  for (const slide of slides.filter(slide => slide.unit && !slide.paper)) {
    if (!slide.objectiveIds?.length) throw new Error('Missing objective for Hardware slide ' + slide.id);
  }
  return slides;
}

export function section3DeckAssets() {
  const files = entryFiles();
  for (const folder of ['media', 'photos', 'papers']) {
    for (const name of readdirSync(new URL(folder + '/', directory))) {
      if (/\.(?:png|webp|jpe?g)$/i.test(name)) files.push(folder + '/' + name);
    }
  }
  return files.map(name => '/course-v3/section-3/' + name);
}

function coreExplanation(slide) {
  if (experimentExplanations[slide.id]) return [experimentExplanations[slide.id]];
  const notes = (slide.frames ?? []).map(frame => frame.note).filter(Boolean);
  if (notes.length) return notes;
  const plain = html => html.replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return [slide.visual, ...(slide.frames ?? []).map(frame => frame.html)].filter(Boolean).map(plain).filter(Boolean);
}

export function section3LessonContract(lesson, deck) {
  const slides = deck.filter(slide => slide.lesson === lesson.sequenceIndex);
  const teaching = slides.filter(slide => !slide.task && !slide.paper);
  const practice = slides.filter(slide => slide.task).map(slide => {
    if (!taskCommands[slide.id]) throw new Error('Missing Hardware task command: ' + slide.id);
    return { id: slide.id, commandWord: taskCommands[slide.id], marks: slide.task.marks, objectiveIds: slide.objectiveIds };
  });
  const paperSlides = slides.filter(slide => slide.paper);
  const papers = lesson.pastPaperQuestions;
  if (papers.length !== paperSlides.length) throw new Error('Hardware paper count differs on ' + lesson.lessonKey);
  const paperRecords = paperSlides.map(slide => {
    const source = papers.find(paper => paper.id === slide.paper);
    if (!source || source.marks !== slide.material.marks) throw new Error('Incorrect Hardware paper record: ' + slide.paper);
    for (const kind of ['qp', 'ms']) {
      const assets = source[kind].extracts.map(extract => extract.asset);
      const shown = Array.from(slide.material[kind], file => '/course-v3/section-3/' + file);
      if (assets.length !== shown.length || assets.some((asset, i) => asset !== shown[i])) throw new Error('Hardware source does not match displayed ' + kind + ': ' + slide.paper);
    }
    const figureHtml = [slide.material.questionHtml, slide.material.sampleDiagram].filter(Boolean).join('');
    const shownFigures = [...figureHtml.matchAll(/<img\b[^>]*src="(papers\/[^"]+)"/g)].map(match => '/course-v3/section-3/' + match[1]);
    const registered = (source.figures ?? []).map(figure => figure.asset);
    if (shownFigures.length !== registered.length || shownFigures.some(asset => !registered.includes(asset))) {
      throw new Error('Hardware circuit figure differs from source record: ' + slide.paper);
    }
    const { id, sourceRef, commandWord, marks, objectiveIds, syllabusCode, year, series, component, parts, qp, ms, inserts, figures, sourceType, extractReview } = source;
    return { id, sourceRef, commandWord, marks, objectiveIds, syllabusCode, year, series, component, parts, qp, ms, inserts, ...(figures && { figures }), sourceType, extractReview };
  });
  return {
    sequenceIndex: lesson.sequenceIndex, lessonKey: lesson.lessonKey, kind: lesson.kind,
    route: `web/course-v3/${lesson.route}/index.html`, section: 3, syllabusIds: lesson.syllabusIds,
    presentation: chapter + '#' + section3LessonStart(lesson.sequenceIndex),
    objectives: lesson.objectives.map(([id, description]) => {
      const titles = teaching.filter(slide => slide.objectiveIds.includes(id)).map(slide => slide.title);
      if (!titles.length) throw new Error('No Hardware teaching page for ' + id);
      return { id, description, explanationUnits: titles, materialTitles: titles,
        questionIds: practice.filter(task => task.objectiveIds.includes(id)).map(task => task.id),
        // A later combined question can also assess an earlier lesson, as when
        // writing an optical disc is examined together with buffering.
        pastPaperAnalysis: section3DeckPapers.filter(paper => paper.objectiveIds.includes(id)).map(paper => paper.sourceRef) };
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
