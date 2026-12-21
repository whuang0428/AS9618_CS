import { readFileSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import section1Models from '../web/course-v3/section-1/models.js';

// The retained course objective IDs predate the continuous deck. These are the
// actual teaching and practice bookmarks for those objectives in the approved deck.
const objectiveSlides = {
  'S1.01.A01': 'two-lamps count-patterns minimum-width size-units storage-units-summary',
  'S1.01.A02': 'size-units compare-file-labels storage-units-summary capacity-check',
  'S1.02.A01': 'binary-weights build-numeral integer-representations-summary',
  'S1.02.A02': 'build-numeral hex-weights',
  'S1.02.A03': 'hex-places hex-digits hex-address hex-weights',
  'S1.02.A04': 'bcd-pairs bcd-validity bcd-application integer-representations-summary device-choice-transfer',
  'S1.02.A05': 'ones-complement signed-ranges integer-representations-summary signed-range-transfer',
  'S1.02.A06': 'twos-wrap twos-same-adder twos-build-rule twos-weight signed-ranges signed-range-transfer',
  'S1.03.A01': 'binary-weights build-numeral digits-transfer',
  'S1.03.A02': 'hex-address hex-zero-check',
  'S1.03.A03': 'hex-weights hex-zero-check',
  'S1.03.A04': 'bcd-pairs bcd-validity digits-transfer bcd-counter-test device-choice-transfer',
  'S1.03.A05': 'ones-complement signed-ranges signed-range-transfer',
  'S1.03.A06': 'twos-build-rule twos-weight signed-range-transfer',
  'S1.06.A01': 'bcd-counter bcd-counter-test bcd-money bcd-application number-applications-summary device-choice-transfer',
  'S1.06.A02': 'hex-places hex-address hex-colour-values number-applications-summary',
  'S1.04.A01': 'binary-add binary-borrow three-readings binary-arithmetic-summary',
  'S1.04.A02': 'signed-operation subtract-transfer binary-arithmetic-summary',
  'S1.05.A01': 'overflow-ranges signed-limit three-readings binary-arithmetic-summary',
  'S1.07.A01': 'characters-in-order character-code-conversions read-a-code-point character-sets-summary',
  'S1.07.A02': 'characters-in-order character-sets-summary transfer-character-exchange',
  'S1.07.A03': 'character-set-width character-field character-sets-summary transfer-character-exchange',
  'S1.07.A04': 'unicode-code-points read-a-code-point character-field character-sets-summary transfer-character-exchange',
  'S1.08.A01': 'unpack-an-icon bitmap-header bitmap-file-estimate bitmap-vector-summary',
  'S1.08.A02': 'screen-versus-image bitmap-settings-summary',
  'S1.08.A03': 'pixel-count-and-depth bitmap-lab bitmap-settings-summary scan-mode-transfer',
  'S1.08.A04': 'pixel-count-and-depth capture-grid bitmap-storage bitmap-file-estimate frames-on-a-strip scan-mode-transfer',
  'S1.08.A05': 'capture-grid bitmap-lab bitmap-settings-summary scan-mode-transfer',
  'S1.08.A06': 'pixel-count-and-depth bitmap-lab bitmap-settings-summary scan-mode-transfer',
  'S1.09.A01': 'vector-drawing-list edit-vector-object bitmap-vector-summary',
  'S1.09.A02': 'enlarge-an-icon bitmap-vector-summary',
  'S1.09.A03': 'image-source-choice bitmap-vector-summary transfer-image-choice',
  'S1.10.A01': 'sample-a-voltage sound-sampler',
  'S1.10.A02': 'sample-a-voltage sample-level-accuracy sound-lab',
  'S1.10.A03': 'sample-time-gaps sound-payload field-recorder-budget sound-settings-summary',
  'S1.10.A04': 'sample-level-accuracy sound-lab sound-payload sound-settings-summary',
  'S1.11.A01': 'why-compress-data compression-benefits-summary compression-exam-answer-summary local-display-link',
  'S1.11.A02': 'test-the-decoder lossy-lossless-summary transfer-exact-or-lossy',
  'S1.11.A03': 'run-length-code run-cost-test bitmap-rle',
  'S1.11.A04': 'dictionary-message run-length-code compression-methods-summary',
  'S1.11.A05': 'photo-preview bitmap-rle lossy-lossless-summary compression-methods-summary',
  'S1.11.A06': 'compression-by-medium compression-methods-summary',
  'S1.11.A07': 'fewer-audio-samples stream-on-a-budget restore-sample-run compression-methods-summary transfer-exact-or-lossy',
  'S1.11.A08': 'local-display-link lossy-lossless-summary stream-on-a-budget run-cost-test transfer-exact-or-lossy',
};

const taskCommands = {
  'digits-transfer': 'Write / Explain',
  'device-choice-transfer': 'Choose / Justify',
  'signed-range-transfer': 'Choose / Justify / Encode / Explain',
  'subtract-transfer': 'Subtract / Show',
  'transfer-character-exchange': 'Choose / Explain',
  'scan-mode-transfer': 'Choose / Justify / Show',
  'transfer-image-choice': 'Choose / Justify',
  'transfer-exact-or-lossy': 'Choose / Justify',
};

export function readSection1Deck() {
  const window = { Section1Models: section1Models };
  const context = createContext({ window, atob });
  for (const filename of ['extra-papers.js', 'numbers.js', 'bitmap-lab.js', 'sound-lab.js', 'media.js']) {
    const source = new URL('../web/course-v3/section-1/' + filename, import.meta.url);
    runInContext(readFileSync(source, 'utf8'), context, { filename: source.pathname });
  }
  const slides = [];
  for (const slide of [...window.s1NumberSlides, ...window.s1MediaSlides]) {
    slides.push(slide);
    for (const [id, paper] of Object.entries(window.s1ExtraPapers)) {
      if (paper.after === slide.id || paper.after === slide.paper) {
        slides.push({ id: 'paper-' + id.toLowerCase(), title: paper.title, unit: paper.unit, paper: id });
      }
    }
  }
  const byId = new Map(slides.map(slide => [slide.id, slide]));
  for (const [objective, anchors] of Object.entries(objectiveSlides)) {
    for (const anchor of anchors.split(' ')) {
      if (!byId.has(anchor)) throw new Error(`Unknown Section 1 teaching bookmark ${anchor} for ${objective}`);
      const slide = byId.get(anchor);
      (slide.objectiveIds ??= []).push(objective);
    }
  }
  return slides;
}

export function section1LessonContract(lesson, deck, papers) {
  // The sixth legacy entry covers both sound (unit 6) and compression (unit 7).
  const slides = deck.filter(slide => Math.min(slide.unit, 6) === lesson.sequenceIndex);
  const teaching = slides.filter(slide => !slide.paper && !slide.task && slide.kicker !== 'Chapter recap');
  const paperSlides = slides.filter(slide => slide.paper);
  const orderedPapers = paperSlides.map(slide => {
    const paper = papers.find(paper => paper.id === slide.paper);
    if (!paper) throw new Error(`Missing source record for Section 1 slide ${slide.id}`);
    return paper;
  });
  if (papers.length !== new Set(orderedPapers.map(paper => paper.id)).size) throw new Error(`Unexpected or repeated paper in ${lesson.lessonKey}`);
  const practice = slides.filter(slide => slide.task).map(slide => ({
    id: slide.id, commandWord: taskCommands[slide.id], marks: slide.task.marks, objectiveIds: slide.objectiveIds,
  }));
  const route = 'web/course-v3/section-1/index.html';
  return {
    sequenceIndex: lesson.sequenceIndex, lessonKey: lesson.lessonKey, kind: lesson.kind,
    route: `web/course-v3/${lesson.route}/index.html`, section: 1, syllabusIds: lesson.syllabusIds,
    presentation: route + '#' + slides[0].id,
    objectives: lesson.objectives.map(([id, description]) => {
      const anchors = teaching.filter(slide => slide.objectiveIds?.includes(id));
      if (!anchors.length) throw new Error(`Section 1 objective ${id} has no teaching page`);
      return {
        id, description, explanationUnits: anchors.map(slide => slide.title), materialTitles: anchors.map(slide => slide.title),
        questionIds: practice.filter(task => task.objectiveIds.includes(id)).map(task => task.id),
        pastPaperAnalysis: papers.filter(paper => paper.objectiveIds.includes(id)).map(paper => paper.sourceRef),
      };
    }),
    knowledgeUnits: teaching.map(slide => {
      if (!slide.objectiveIds?.length) throw new Error(`Missing objective for Section 1 slide ${slide.id}`);
      const explanation = [...(slide.lines ?? []), ...(slide.frames ?? []).map(frame => frame.note).filter(Boolean)];
      if (!explanation.length && slide.visual) explanation.push(slide.visual.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
      return {
        id: slide.id, heading: slide.title, syllabusId: slide.objectiveIds[0].split('.A')[0], objectiveIds: slide.objectiveIds,
        leadVisual: { type: slide.mount ? 'interactive-model' : 'teaching-slide', title: slide.title },
        coreExplanation: explanation,
      };
    }),
    practice, optionalPractice: [],
    pastPaperQuestions: orderedPapers.map(({ id, sourceRef, commandWord, marks, objectiveIds, syllabusCode, year, series, component, parts, qp, ms, inserts, sourceType, extractReview }) =>
      ({ id, sourceRef, commandWord, marks, objectiveIds, syllabusCode, year, series, component, parts, qp, ms, inserts, sourceType, extractReview })),
  };
}
