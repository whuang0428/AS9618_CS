import models from './course-v3-section5-translator-models.js';
import ui from './course-v3-section5-translators.js';

const examples = [
  {
    id: 'assembler',
    title: 'Assembler · from assembly language to machine code',
    introduction: 'LDD FIRST names an operation and a labelled memory location. Assemble the listing in two passes, then move the program to start address 10. Which byte of the first instruction changes?',
    reading: 'At start address 0, pass 1 assigns FIRST to address 4. In pass 2 the teaching CPU’s LDD opcode is 00000001 and address 4 is 00000100. The assembler translates LDD FIRST into the machine-code instruction 00000001 00000100. At start address 10, FIRST moves to 14, so the second byte becomes 00001110. The binary encodings belong to this model CPU. The assembler produces machine-code instructions and stores the declared data values; the processor executes the instructions later.',
  },
  {
    id: 'compiler',
    title: 'Compiler · translate the whole program, then run its executable',
    introduction: 'Compile the whole high-level program, then run its executable for the teaching CPU. Select Two syntax errors to see which lines the compiler reports together. With Add to Total, change the amount to 4 after a successful build and compare the saved executable with a rebuilt one.',
    reading: 'The compiler checks all seven source lines before producing machine code. With Two syntax errors, it reports missing operands on lines 4 and 5 together. The build produces no new executable and runs none of the source. With valid source, the compiler produces a loop test, body instructions, a jump back to the test, OUT and HALT. Running that executable adds 2 three times and outputs 6. Editing the source to add 4 leaves the old executable available. A successful rebuild makes the next run output 12.',
  },
  {
    id: 'interpreter',
    title: 'Interpreter · follow one source statement at a time',
    introduction: 'Interpret one statement to see its machine-code bytes and their effect on the program state. This teaching model translates and executes each statement as it is reached and creates no separate executable. Select Two syntax errors with a loop limit of 3 and compare the first error with the compiler report.',
    reading: 'Line 1 (Count ← 0) translates to SET Count, 0, encoded as 10 00 00 00 in hex on this model CPU. Executing it sets Count to 0. The interpreter then translates and executes line 2. With valid source and a loop limit of 3, it revisits lines 3–6 and OUTPUT displays 6. A limit of 0 skips the loop body and outputs 0. With Two syntax errors and a limit of 3, the interpreter executes lines 1–3, reports the syntax error at line 4 and stops before reaching line 5 or OUTPUT. A division by zero also stops execution if the faulty instruction runs.',
  },
];

export const translatorMaterials = examples.map(({ id, title, introduction, reading }) => {
  const initial = models.create(id);
  const html = `<section class="s5-translator" data-s5-translator="${id}" aria-label="${ui.escape(title)}">
    <p class="s5t-intro">${ui.escape(introduction)}</p>
    ${ui.controls(id)}
    <p class="s5t-notice" data-s5t-notice role="status" aria-live="polite">${ui.escape(ui.notice(initial))}</p>
    <div data-s5t-panels>${ui.panels(initial)}</div>
    <noscript><p class="s5t-fallback">${ui.escape(reading)}</p></noscript>
  </section>`;
  return { id, title, html };
});
