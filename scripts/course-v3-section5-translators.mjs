import models from './course-v3-section5-translator-models.js';
import ui from './course-v3-section5-translators.js';

const readingSource = models.program(models.create('compiler').config).map((line, index) => `${index + 1}  ${line.text}`).join('\n');
export const translatorReadingMaterial = {
  id: 'read-translator-program', title: 'Read the small program before translating it',
  html: '<p>A <strong>variable</strong> is a named place for a value that may change. The next two experiments use these two integer variables.</p>' +
    `<figure class="s5-visual s5-dev-figure"><div class="s5-dev-grid"><section class="s5-editor"><h4 class="s5-editor-tab">Source used by both translators</h4><pre tabindex="0"><code>${ui.escape(readingSource)}</code></pre>` +
    '<dl class="s5-reading-variables"><div><dt>Count</dt><dd>Completed repetitions</dd></div><div><dt>Total</dt><dd>Running sum</dd></div></dl><p class="s5-reading-start"><strong>Lines 1–2</strong> Store 0 in each variable.</p></section>' +
    '<div class="s5-reading-guide"><section class="s5-reading-block"><h4><span class="s5-reading-line">Line 4</span> Read an assignment</h4><p><code>Total ← Total + 2</code></p>' +
    '<ol class="s5-reading-steps"><li><strong>1 · Read</strong><span>Old Total</span><code>0</code></li><li><strong>2 · Add</strong><span>Add 2 to it</span><code>0 + 2 = 2</code></li><li><strong>3 · Store</strong><span>Replace Total</span><code>Total is now 2</code></li></ol>' +
    '<p class="s5-reading-note">Read the right side first; <code>←</code> stores the result on the left. It means assignment, not equality.</p></section>' +
    '<section class="s5-reading-block"><h4><span class="s5-reading-line">Line 3</span> Test before each repetition</h4><p><code>WHILE Count &lt; 3</code></p>' +
    '<div class="s5-reading-branches"><section class="s5-reading-branch"><strong>True → run the body</strong><p><span class="s5-reading-line">Lines 4–5</span> Add 2 to Total; add 1 to Count.</p><p><span class="s5-reading-line">Line 6</span> <code>ENDWHILE</code> → return to the test at line 3.</p></section>' +
    '<section class="s5-reading-branch"><strong>False → leave the loop</strong><p>Skip lines 4–6.</p><p><span class="s5-reading-line">Line 7</span> <code>OUTPUT Total</code> displays the current Total.</p></section></div></section></div></div>' +
    '<figcaption>First repetition: 0 &lt; 3 is true. Total changes 0 → 2 and Count changes 0 → 1. Test again using the new Count.</figcaption></figure>' +
    '<div class="s5-comparison s5-table-scroll" role="region" aria-label="Trace the repeated addition" tabindex="0"><table><caption>Trace the default program</caption><thead><tr><th scope="col">Point reached</th><th scope="col">Count</th><th scope="col">Total</th><th scope="col">Next condition</th></tr></thead><tbody>' +
    [['After initial assignments', 0, 0, '0 < 3: true'], ['After repetition 1', 1, 2, '1 < 3: true'], ['After repetition 2', 2, 4, '2 < 3: true'], ['After repetition 3', 3, 6, '3 < 3: false; output 6']].map(([point, count, total, next]) => `<tr><th scope="row">${point}</th><td><span aria-hidden="true">Count</span>${count}</td><td><span aria-hidden="true">Total</span>${total}</td><td><span aria-hidden="true">Next condition</span>${ui.escape(next)}</td></tr>`).join('') +
    '</tbody></table></div><details class="s5-choice s5-dev-choice"><summary>Predict: if the loop limit is 0, what is displayed?</summary><p>The initial test is 0 &lt; 0, which is false. Neither line in the loop body runs, so Count and Total stay 0 and OUTPUT displays 0. Try this limit in either experiment.</p></details>',
};

const examples = [
  {
    id: 'assembler',
    title: 'Assembler · from assembly language to machine code',
    orientation: '<section class="s5t-orientation"><h4>Why do we need translation software?</h4><p>The CPU executes machine-code instructions for its instruction set. Programmers write <strong>source code</strong> in a language they can read. A <strong>language translator</strong> is software that translates that source into a form the computer can execute.</p><p><strong>Assembly language</strong> uses mnemonics and labels for a processor’s instructions. A <strong>high-level language</strong>, such as Python or Java, expresses algorithms without requiring the programmer to write each processor instruction. An assembler handles assembly source; compilers and interpreters handle high-level source.</p></section>',
    identity: 'An assembler is a translator program that converts assembly-language source into machine code for a particular processor. It lets programmers use readable instruction names and labels instead of entering binary encodings themselves.',
    roles: [['Input', 'Assembly source, such as LDD FIRST.'], ['Translation result', 'Machine-code instructions with resolved addresses. The CPU executes those instructions later.']],
    recall: '<p class="s5t-hint">Recall <a href="../lesson-025/#4.2.1--3">Section 4: assembly language and machine code</a>. The assembler translates the program; it does not execute that program to calculate its final output.</p>',
    introduction: 'LDD FIRST names an operation and a labelled memory location. Follow the two assembly passes, then try a different start address.',
    check: ['After assembly finishes, which software produced the machine code, and what executes it to calculate a result?', 'The assembler produced the machine code. The CPU later executes those instructions; the generated code is not the program’s displayed result.'],
    instructions: [
      ['Record addresses', 'Select Finish pass to complete pass 1. Find FIRST in the symbol table.'],
      ['Produce machine code', 'Select Next line to begin pass 2, or Finish pass to complete it. Match the first instruction’s operand to FIRST’s address.'],
      ['Try relocation', 'Set Start address to 10. This restarts assembly. Repeat both passes and predict which byte changes.'],
    ],
    reading: 'At start address 0, pass 1 assigns FIRST to address 4. In pass 2 the teaching CPU’s LDD opcode is 00000001 and address 4 is 00000100. The assembler translates LDD FIRST into the machine-code instruction 00000001 00000100. At start address 10, FIRST moves to 14, so the second byte becomes 00001110. The binary encodings belong to this model CPU. The assembler produces machine-code instructions and stores the declared data values; the processor executes the instructions later.',
  },
  {
    id: 'compiler',
    title: 'Compiler · translate the whole program, then run its executable',
    identity: 'A compiler is translator software that translates a whole high-level source program before it is run. In the route taught here, a successful build produces a machine-code executable that can be run repeatedly without translating the source again.',
    roles: [['Input', 'The high-level source program. The editable pseudocode below stands in for that source in this teaching model.'], ['Build result', 'A saved executable containing machine instructions. Building the file does not run the calculation.'], ['Execution', 'The CPU runs the saved instructions. Program output is the value displayed when those instructions execute.']],
    recall: '<p class="s5t-hint"><strong>Syntax</strong> means the rules for forming valid statements. A syntax error, such as a missing operand after <code>+</code>, prevents a successful build here. A <strong>runtime error</strong> occurs during execution, such as attempting division by zero. A valid statement can still calculate the wrong result: translation does not prove the algorithm correct.</p>',
    introduction: 'Keep the editable source separate from the saved executable. The teaching CPU runs only a successfully built version.',
    check: ['Is the executable file produced by Compile whole program the same thing as the number 6 shown in Output?', 'No. The executable contains the translated instructions. Running those instructions produces the number 6. Editing source changes neither the saved executable nor a previous output until the relevant build/run action occurs.'],
    instructions: [
      ['Build and run', 'Reset to the initial inputs. Select Compile whole program, then Run executable. Check that Output is 6.'],
      ['Edit the source', 'Change Amount to add to 4. Run executable again: the saved version still outputs 6.'],
      ['Rebuild and compare', 'Select Compile whole program again, then Run executable. The new version outputs 12.'],
      ['Check error feedback', 'Choose Two syntax errors and compile. Find both reported lines; a failed build does not replace the saved executable.'],
    ],
    reading: 'The compiler checks all seven source lines before producing machine code. With Two syntax errors, it reports missing operands on lines 4 and 5 together. The build produces no new executable and runs none of the source. With valid source, the compiler produces a loop test, body instructions, a jump back to the test, OUT and HALT. Running that executable adds 2 three times and outputs 6. Editing the source to add 4 leaves the old executable available. A successful rebuild makes the next run output 12.',
  },
  {
    id: 'interpreter',
    title: 'Interpreter · follow one source statement at a time',
    identity: 'An interpreter is translator software that translates and executes a high-level program one statement at a time as each statement is reached. This allows the programmer to try source changes without first building a separate executable.',
    roles: [['Input', 'The current high-level source program, represented by the same editable pseudocode.'], ['Translation and execution', 'For each reached statement, the interpreter arranges its execution using the CPU’s machine instructions. The changing variable values and program output are effects of execution.'], ['Saved result', 'There is no separate machine-code executable to distribute in this model; running again requires the source and an interpreter.']],
    introduction: 'This teaching model translates and executes each statement as it is reached. It creates no separate executable.',
    check: ['After changing Amount to add from 2 to 4, do you need to build an executable before trying the interpreter again?', 'No. Restart and interpret the edited source. With three repetitions it outputs 12. A compatible interpreter is still needed to run the source.'],
    instructions: [
      ['Follow one statement', 'Select Interpret one statement. Match the highlighted source line to its machine code and the changed Count or Total.'],
      ['Finish or repeat', 'Use Run to end to finish. Restart program keeps the selected inputs; Reset restores the original inputs.'],
      ['Check error feedback', 'Choose Two syntax errors with Loop limit 3, then Run to end. Identify the first error reached and compare it with the compiler report.'],
    ],
    reading: 'Line 1 (Count ← 0) translates to SET Count, 0, encoded as 10 00 00 00 in hex on this model CPU. Executing it sets Count to 0. The interpreter then translates and executes line 2. With valid source and a loop limit of 3, it revisits lines 3–6 and OUTPUT displays 6. A limit of 0 skips the loop body and outputs 0. With Two syntax errors and a limit of 3, the interpreter executes lines 1–3, reports the syntax error at line 4 and stops before reaching line 5 or OUTPUT. A division by zero also stops execution if the faulty instruction runs.',
  },
];

export const translatorMaterials = examples.map(({ id, title, orientation = '', identity, roles, recall = '', introduction, instructions, reading, check }) => {
  const initial = models.create(id);
  const html = `<section class="s5-translator" data-s5-translator="${id}" aria-label="${ui.escape(title)}">
${orientation}
    <section class="s5t-orientation"><h4>What this translator does</h4><p>${ui.escape(identity)}</p>
      <dl class="s5t-roles">${roles.map(([role, explanation]) => `<div><dt>${ui.escape(role)}</dt><dd>${ui.escape(explanation)}</dd></div>`).join('')}</dl>${recall}</section>
    <h4 class="s5t-experiment-heading">Try the translation route</h4>
    <p class="s5t-intro">${ui.escape(introduction)}</p>
    <ol class="s5t-instructions">${instructions.map(([label, detail]) => `<li><strong>${ui.escape(label)}</strong><span>${ui.escape(detail)}</span></li>`).join('')}</ol>
    ${ui.controls(id)}
    <p class="s5t-notice" data-s5t-notice role="status" aria-live="polite">${ui.escape(ui.notice(initial))}</p>
    <div data-s5t-panels>${ui.panels(initial)}</div>
    <details class="s5-choice s5-dev-choice"><summary>${ui.escape(check[0])}</summary><p>${ui.escape(check[1])}</p></details>
    <noscript><p class="s5t-fallback">${ui.escape(reading)}</p></noscript>
  </section>`;
  return { id, title, html };
});
