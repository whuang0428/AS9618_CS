import { readFileSync, readdirSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import { section4LessonStart } from './course-v3-section4-redirects.mjs';
import { section4DeckPapers } from './course-v3-section4-deck-papers.mjs';

const directory = new URL('../web/course-v3/section-4/', import.meta.url);
const chapter = 'web/course-v3/section-4/index.html';

// A shared exercise may draw on an earlier lesson. Keep the original objective
// IDs even when the presentation introduces a concept before its numbered lesson.
const objectiveSlides = {
  'S4.01.A01': 'stored-program eniac architecture-summary',
  'S4.02.A01': 'register-roles register-summary',
  'S4.02.A02': 'register-roles register-summary',
  'S4.02.A03': 'address-and-contents register-summary system-buses peripheral-transfer lab-scores',
  'S4.02.A04': 'address-and-contents register-summary system-buses lab-scores',
  'S4.02.A05': 'stored-program address-and-contents index-status register-summary',
  'S4.02.A06': 'index-status register-summary',
  'S4.02.A07': 'register-roles register-summary',
  'S4.02.A08': 'index-status register-summary control-signals',
  'S4.03.A01': 'cpu-components architecture-summary',
  'S4.04.A01': 'system-buses control-signals peripheral-transfer architecture-summary lab-scores bus-width address-bus-width',
  'S4.05.A01': 'processor-type performance-summary',
  'S4.05.A02': 'processor-cores performance-summary lab-perf',
  'S4.05.A03': 'bus-width performance-summary lab-perf',
  'S4.05.A04': 'clock-speed performance-summary',
  'S4.05.A05': 'cache-memory performance-summary',
  'S4.06.A01': 'usb-connection hdmi-connection vga-connection ports-summary lab-ports',
  'S4.06.A02': 'usb-connection ports-summary lab-ports',
  'S4.06.A03': 'hdmi-connection ports-summary',
  'S4.06.A04': 'vga-connection ports-summary lab-ports',
  'S4.07.A01': 'fetch-cycle execute-cycle fetch-summary lab-cycle',
  'S4.07.A02': 'rtn-notation fetch-cycle execute-cycle fetch-summary',
  'S4.08.A01': 'interrupt-events interrupt-summary',
  'S4.08.A02': 'interrupt-events interrupt-sources',
  'S4.08.A03': 'interrupt-events interrupt-sources',
  'S4.08.A04': 'interrupt-context interrupt-summary lab-interrupt',
  'S4.08.A05': 'interrupt-priority interrupt-context interrupt-summary lab-interrupt',
  'S4.08.A06': 'interrupt-priority interrupt-context interrupt-summary lab-interrupt',
  'S4.09.A01': 'assembly-machine assembly-labels two-pass-assembler assembly-relocate-task',
  'S4.10.A01': 'two-pass-assembler assembler-worked-figure two-pass-summary',
  'S4.10.A02': 'two-pass-assembler assembler-worked-figure two-pass-summary assembly-relocate-task',
  'S4.11.A01': 'compare-branch assembly-loop score-index indirect-compare indexed-search trace-summary parcel-trace',
  'S4.12.A01': 'data-instructions instruction-groups-summary',
  'S4.12.A02': 'character-io arithmetic-io-instructions instruction-groups-summary',
  'S4.12.A03': 'immediate-arithmetic arithmetic-io-instructions instruction-groups-summary',
  'S4.12.A04': 'compare-branch branch-instructions instruction-groups-summary',
  'S4.12.A05': 'compare-branch branch-instructions instruction-groups-summary',
  'S4.13.A01': 'immediate-arithmetic acc-ix immediate-direct indirect-address indexed-address data-instructions indexed-register-flow indexed-search archive-records parcel-trace',
  'S4.13.A02': 'immediate-arithmetic acc-ix assembly-loop arithmetic-io-instructions parcel-trace',
  'S4.13.A03': 'compare-branch assembly-loop indirect-compare indexed-search parcel-trace',
  'S4.13.A04': 'character-io indirect-compare indexed-search parcel-trace',
  'S4.13.A05': 'immediate-direct indirect-address indexed-address score-index addressing-summary indexed-register-flow indirect-compare indexed-search archive-records parcel-trace',
  'S4.13.A06': 'compare-branch assembly-loop indirect-compare indexed-search trace-summary parcel-trace',
  'S4.14.A01': 'immediate-direct indirect-address indexed-address score-index relative-address addressing-summary archive-records',
  'S4.14.A02': 'immediate-direct indirect-address indexed-address score-index relative-address addressing-summary archive-records',
  'S4.15.A01': 'logical-shifts arithmetic-shifts cyclic-shifts shift-comparison shift-summary radio-byte',
  'S4.15.A02': 'device-lights interlock device-mask-summary pump-status',
  'S4.15.A03': 'logical-shifts arithmetic-shifts cyclic-shifts shift-comparison shift-summary radio-byte',
  'S4.15.A04': 'logical-shifts arithmetic-shifts cyclic-shifts shift-comparison shift-summary radio-byte',
  'S4.15.A05': 'build-mask bit-operands mask-summary device-lights interlock pump-status',
  'S4.15.A06': 'build-mask mask-summary device-lights interlock device-mask-summary pump-status',
  'S4.15.A07': 'build-mask bit-operands mask-summary interlock pump-status',
  'S4.15.A08': 'bit-operands',
  'S4.15.A09': 'build-mask bit-operands mask-summary device-lights',
  'S4.15.A10': 'bit-operands',
  'S4.15.A11': 'build-mask bit-operands mask-summary device-lights device-mask-summary pump-status',
  'S4.15.A12': 'bit-operands',
  'S4.15.A13': 'logical-shifts shift-comparison shift-summary',
  'S4.15.A14': 'logical-shifts shift-comparison shift-summary radio-byte',
  'S4.15.A15': 'assembly-labels two-pass-assembler assembler-worked-figure assembly-relocate-task interlock',
  'S4.15.A16': 'assembly-machine assembly-labels two-pass-assembler assembler-worked-figure assembly-relocate-task',
};

const taskCommands = {
  'lab-scores': 'State / Name / Give', 'lab-perf': 'Calculate / Explain', 'lab-ports': 'Describe',
  'lab-cycle': 'Give / Describe', 'lab-interrupt': 'Explain', 'assembly-relocate-task': 'Write / Explain',
  'archive-records': 'Give', 'parcel-trace': 'Trace / Predict', 'radio-byte': 'Give / Explain',
  'pump-status': 'Give / Show',
};

// These models draw their text only after mounting in the browser.
const experimentExplanations = {
  'cpu-components': 'The control unit decodes ADD 5. The immediate access store supplies 24 from address 5. The ALU adds it to 18 in ACC and stores 42 in ACC. Clock pulses time the operations.',
  'stored-program': 'Instructions and data share main memory. The same CPU reads 24 from address 5 and either adds it to 18 or subtracts it, depending on the instruction at address 1.',
  'address-and-contents': 'MAR selects address 5. MDR receives its contents, 24 or 31, and ACC receives a copy.',
  'index-status': 'Adding IX to 40 selects the next item to load. Comparing the item with 17 sets the zero flag on equality.',
  'system-buses': 'The address bus selects a location. The control unit requests READ or WRITE. The data bus carries 24 into MDR on a read or 42 to memory on a write.',
  'peripheral-transfer': 'The CPU reads 65 from RAM location 40 into MDR, selects the printer interface at address 80 and writes 65 into its buffer.',
  'processor-type': 'Four scalar additions or one four-pixel vector addition brighten the same four pixels. Elapsed time also depends on memory access and instruction timing.',
  'processor-cores': 'Independent pages can run on two cores after both receive the key. Combining the results costs time. A chain of dependencies keeps one core waiting.',
  'bus-width': 'A 256-bit block needs eight transfers over a 32-bit bus or four over a 64-bit bus at the same transfer rate.',
  'address-bus-width': 'Eight address lines select 256 locations. A ninth doubles the number of addressable locations to 512.',
  'clock-speed': 'A fixed sequence of six cycles takes 6 ns at 1 GHz and 3 ns at 2 GHz.',
  'cache-memory': 'A cache hit avoids a main-memory read. Two slots keep A available for the final request in A A B A. Extra space gives no hits for A B C D.',
  'usb-connection': 'USB sends serial data. USB 2.0 is half-duplex and SuperSpeed supports full-duplex. The host detects a voltage change, requests device IDs and selects a suitable driver.',
  'fetch-cycle': 'MAR receives the address in PC. PC advances while MAR selects the word for MDR. CIR receives the instruction and the control unit decodes it.',
  'execute-cycle': 'Load the first word into ACC, read the second operand and use the ALU. For a store, copy ACC to MDR before writing the word to the address in MAR.',
  'interrupt-events': 'Disk completion, a timer expiry and a new keyboard connection each require a different service routine. The processor can run other instructions while it waits.',
  'interrupt-priority': 'A request sets a flag in the interrupt register. At an instruction boundary the processor considers enabled pending requests and selects the highest eligible priority.',
  'interrupt-context': 'After the addition finishes the CPU saves its return address, ACC and flags. Restoring them after the handler lets the interrupted program store 42 at address 6.',
  'assembly-machine': 'LDD PRICE translates into an opcode and an operand. Moving PRICE from address 4 to 14 changes only the operand field.',
  'assembly-labels': 'START names the instruction address. The symbolic address FIRST resolves to absolute address 2. LDD 2 loads 18 into ACC.',
  'two-pass-assembler': 'The first pass records label addresses. The second uses the completed symbol table to resolve forward references and emit object words.',
  'immediate-arithmetic': 'LDM #18 copies a literal to ACC. ADD with an immediate operand increases ACC by the value supplied in that instruction.',
  'acc-ix': 'MOV IX copies ACC into IX. INC changes only its named register, so INC IX and INC ACC produce different register states.',
  'compare-branch': 'CMP records equality without changing ACC. JPE jumps on equality, skipping the addition in the run that starts at 18.',
  'assembly-loop': 'Trace each decrement, comparison and conditional jump. JPN repeats the countdown while the comparison is false.',
  'character-io': 'IN places the ASCII code of a character in ACC. After an increment, OUT displays the character with the new code.',
  'immediate-direct': 'An immediate load takes a literal from the instruction. A direct load reads the word at the address in the instruction.',
  'indirect-address': 'The first read obtains a pointer. The second uses the pointer as the address of the data to load.',
  'indexed-address': 'Add the offset in IX to the base address. Read that location and copy its data word to ACC.',
  'score-index': 'Repeated LDX 400 instructions select the same score until INC IX advances the offset to the next item.',
  'relative-address': 'Add a signed offset to the given reference address. A load retrieves the word at the result. A branch updates PC to select the next instruction.',
  'arithmetic-io-instructions': 'With ACC at 30 and memory[10] holding 4, SUB 10 gives 26 and SUB #10 gives 20. ADD and SUB accept denary (#), binary (B) and hexadecimal (&) literals. IN and OUT convert between characters and their ASCII codes.',
  'indexed-register-flow': 'LDX 4 with IX at 2 loads 42 from address 6. The CPU fetches and decodes CMP #42 before that comparison sets the zero flag.',
  'indirect-compare': 'CMI 340 reads 341 at address 340 and then 65 at address 341. The comparison determines whether JPN takes the branch.',
  'indexed-search': 'Store the input code and compare it with each indexed item. Increment IX on a mismatch and jump to OUT when a match is found.',
  'logical-shifts': 'LSL and LSR discard bits at the outgoing edge and fill the other edge with zeros.',
  'arithmetic-shifts': 'A right shift copies the sign bit. A left shift introduces zero and may overflow the signed range.',
  'cyclic-shifts': 'A bit leaving one edge re-enters at the opposite edge, preserving the number of ones.',
  'shift-comparison': 'Start all six shifts from the same byte. Record the first and second moves separately to distinguish zero fill, sign extension and wrapping.',
  'build-mask': 'Use OR to set, AND to clear or test, and XOR to toggle. Choose the other mask bits according to which input bits must be preserved.',
  'bit-operands': 'A bare address selects a mask in memory. A literal mask supplies its own value. Apply AND, OR or XOR to the same input byte in each case.',
  'device-lights': 'Read the interface byte into ACC. A masked test changes the copy. A lamp changes only when the processor writes an updated control byte to the interface.',
};

function entryFiles() {
  const html = readFileSync(new URL('index.html', directory), 'utf8');
  return [...html.matchAll(/<(?:script\b[^>]*\bsrc|link\b[^>]*\bhref)="([\w.-]+\.(?:js|css))"/g)].map(match => match[1]);
}

export function readSection4Deck() {
  const window = {};
  const context = createContext({ window });
  for (const filename of entryFiles().filter(file => file.endsWith('.js') && file !== 'deck.js')) {
    const file = new URL(filename, directory);
    runInContext(readFileSync(file, 'utf8'), context, { filename: file.pathname });
  }
  const slides = Array.from(window.ProcessorChapter.slides);
  const byId = new Map(slides.map(slide => [slide.id, slide]));
  if (byId.size !== slides.length) throw new Error('Repeated Section 4 slide bookmark');
  for (const slide of slides) {
    if (slide.unit) slide.lesson = 20 + slide.unit;
    if (slide.paper) slide.material = window.ProcessorPapers[slide.paper];
  }
  for (const [objective, anchors] of Object.entries(objectiveSlides)) {
    for (const id of anchors.split(' ')) {
      const slide = byId.get(id);
      if (!slide) throw new Error('Unknown Section 4 slide: ' + id);
      (slide.objectiveIds ??= []).push(objective);
    }
  }
  for (const slide of slides.filter(slide => slide.unit && !slide.paper)) {
    if (!slide.objectiveIds?.length) throw new Error('Missing objective for Section 4 slide ' + slide.id);
  }
  return slides;
}

export function section4DeckAssets() {
  const files = entryFiles();
  for (const folder of ['media', 'papers']) {
    for (const name of readdirSync(new URL(folder + '/', directory))) {
      if (/\.(?:svg|png|webp|jpe?g)$/i.test(name)) files.push(folder + '/' + name);
    }
  }
  return files.map(name => '/course-v3/section-4/' + name);
}

function coreExplanation(slide) {
  if (experimentExplanations[slide.id]) return [experimentExplanations[slide.id]];
  const plain = html => html.replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/g, ' ').replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
  const text = [slide.visual, ...(slide.frames ?? []).map(frame => frame.html)].filter(Boolean).map(plain).filter(Boolean);
  if (!text.length) throw new Error('Missing Section 4 teaching explanation: ' + slide.id);
  return text;
}

export function section4LessonContract(lesson, deck) {
  const slides = deck.filter(slide => slide.lesson === lesson.sequenceIndex);
  const teaching = slides.filter(slide => !slide.task && !slide.paper);
  const practice = slides.filter(slide => slide.task).map(slide => {
    if (!taskCommands[slide.id]) throw new Error('Missing Section 4 task command: ' + slide.id);
    return { id: slide.id, commandWord: taskCommands[slide.id], marks: slide.task.marks, objectiveIds: slide.objectiveIds };
  });
  const paperSlides = slides.filter(slide => slide.paper);
  const papers = lesson.pastPaperQuestions;
  if (papers.length !== paperSlides.length) throw new Error('Section 4 paper count differs on ' + lesson.lessonKey);
  const paperRecords = paperSlides.map(slide => {
    const source = papers.find(paper => paper.id === slide.paper);
    if (!source || source.marks !== slide.material.marks) throw new Error('Incorrect Section 4 paper record: ' + slide.paper);
    for (const kind of ['qp', 'ms']) {
      const assets = source[kind].extracts.map(extract => extract.asset);
      const shown = Array.from(slide.material[kind], file => '/course-v3/section-4/' + file);
      if (assets.length !== shown.length || assets.some((asset, i) => asset !== shown[i])) throw new Error('Section 4 source does not match displayed ' + kind + ': ' + slide.paper);
    }
    const { id, sourceRef, commandWord, marks, objectiveIds, syllabusCode, year, series, component, parts, qp, ms, inserts, sourceType, extractReview } = source;
    return { id, sourceRef, commandWord, marks, objectiveIds, syllabusCode, year, series, component, parts, qp, ms, inserts, sourceType, extractReview };
  });
  return {
    sequenceIndex: lesson.sequenceIndex, lessonKey: lesson.lessonKey, kind: lesson.kind,
    route: `web/course-v3/${lesson.route}/index.html`, section: 4, syllabusIds: lesson.syllabusIds,
    presentation: chapter + '#' + section4LessonStart(lesson.sequenceIndex),
    objectives: lesson.objectives.map(([id, description]) => {
      // Bus transfers start in 021 before the performance comparison in 022.
      // Instruction and data labels are taught in 025 and also listed in 027.
      const linked = deck.filter(slide => slide.lesson <= lesson.sequenceIndex && slide.objectiveIds?.includes(id));
      const titles = linked.filter(slide => !slide.task).map(slide => slide.title);
      if (!titles.length) throw new Error('No Section 4 teaching page for ' + id);
      return { id, description, explanationUnits: titles, materialTitles: titles,
        questionIds: linked.filter(slide => slide.task).map(slide => slide.id),
        pastPaperAnalysis: section4DeckPapers.filter(paper => paper.objectiveIds.includes(id)).map(paper => paper.sourceRef) };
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
