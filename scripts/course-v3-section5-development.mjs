import translatorModels from './course-v3-section5-translator-models.js';

const figure = (label, body, caption) => `<figure class="s5-visual s5-dev-figure" aria-label="${label}">${body}<figcaption>${caption}</figcaption></figure>`;
const code = text => `<pre tabindex="0"><code>${text}</code></pre>`;
const choice = (prompt, answer) => `<details class="s5-choice s5-dev-choice"><summary>${prompt}</summary><p>${answer}</p></details>`;
const errorExample = translatorModels.program({ ...translatorModels.create('compiler').config, fault: 'syntax' });
const errorLines = errorExample.flatMap((line, index) => line.kind === 'invalid' ? [`<code>${index + 1} ${line.text.trim()}</code>`] : []);
const comparison = [
  ['Translation', 'Translate the whole high-level source program into machine code before execution. A successful build produces an executable file.', 'In this model, translate one high-level statement at a time into machine instructions and execute them immediately as each statement is reached. There is no separate executable file.'],
  ['Error feedback', 'Check the whole source before execution and report the translation errors detected in that build together. Runtime errors can still occur when the executable runs.', 'Stop at the first error reached, before any later statement can run. Earlier statements may already have executed and produced output.'],
  [`Two syntax errors<br>${errorLines.join('<br>')}`, '<strong>Checks lines 1–7</strong><br>Reports the missing operand on lines 4 and 5 together. This source produces no executable and does not run.', '<strong>Runs lines 1–3, then reaches line 4</strong><br>Reports the missing operand on line 4 and stops. Line 5 and OUTPUT are never reached.'],
  ['After an edit', 'Rebuild to include the change. An old executable still runs the old version.', 'Run the edited source immediately to try a correction.'],
  ['Execution speed', 'Repeated runs use the existing machine code, avoiding repeated translation.', 'Translation during execution adds overhead. Actual speed depends on the implementation and the program.'],
  ['Distribution', 'Supply a build for the target platform and its required libraries. The user needs neither source nor compiler.', 'Supply the source and a compatible interpreter. The same source can run on several supported platforms.'],
  ['Typical use', 'Release a finished application for repeated use on a known platform.', 'Try small changes, debug a calculation or run a short script.'],
];
const compareTable = `<div class="s5-comparison s5-table-scroll" role="region" aria-label="Compiler and interpreter comparison" tabindex="0"><table role="table"><caption>Compiler and interpreter</caption>
  <thead><tr><th scope="col">Consider</th><th scope="col">Compiler</th><th scope="col">Interpreter</th></tr></thead>
  <tbody>${comparison.map(([factor, compiled, interpreted]) => `<tr><th scope="row">${factor}</th><td><span aria-hidden="true">Compiler</span>${compiled}</td><td><span aria-hidden="true">Interpreter</span>${interpreted}</td></tr>`).join('')}</tbody></table></div>`;
export const comparisonMaterials = [{
  id: 'translator-comparison', title: 'Choosing a translation route',
  html: compareTable
    + choice('A developer edits a calculation after each trial. Which route fits?', 'An interpreter lets the developer run each revision immediately and inspect the first error reached.')
    + choice('A school distributes a finished application to 200 identical PCs. Which route fits?', 'Build once for those PCs and distribute the executable with its dependencies. Each machine can run it repeatedly.'),
}];

const javaHost = (name, cpu) => `<section class="s5-java-host"><h4>${name}</h4><p>Same bytecode → JVM for ${cpu} → operations executed by the ${cpu} CPU.</p><p>This host’s JVM interprets the bytecode using machine instructions for its own processor.</p>
  <div class="s5-java-console"><code>java Hello</code><samp>Hello!</samp></div></section>`;
export const javaMaterials = [{
  id: 'java-portability', title: 'Compile once, run the bytecode on two hosts',
  html: '<p><strong>Java</strong> is a high-level programming language. In this combined translation route, its compiler first produces <strong>bytecode</strong>: an intermediate instruction format for a <strong>Java Virtual Machine (JVM)</strong>. A JVM is software for a particular platform that runs this bytecode; it is not a physical processor.</p>' +
    '<ol><li><strong>Compile:</strong> <code>javac Hello.java</code> translates the source file into <code>Hello.class</code>.</li><li><strong>Run in console mode:</strong> <code>java Hello</code> starts the JVM to run that class. In the route shown, the JVM interprets its bytecode using machine instructions for the host CPU.</li><li><strong>Observe:</strong> <code>Hello!</code> is text printed by the running program, not the contents of the bytecode file.</li></ol>' + figure('Java console program from source to two host runtimes',
    `<div class="s5-java-flow">
    <section class="s5-java-source"><h4>Hello.java</h4>${code('class Hello {\n  public static void main(\n      String[] args) {\n    System.out.println("Hello!");\n  }\n}')}
    <div class="s5-java-compile"><strong>Compile</strong><code>javac Hello.java</code></div></section>
    <section class="s5-java-class"><h4>Hello.class</h4><p>Bytecode for a Java Virtual Machine</p><p>Copy this same file to both hosts.</p></section>
    <div class="s5-java-hosts">${javaHost('Windows PC', 'x86-64')}${javaHost('Linux computer', 'Arm64')}</div></div>`,
    'Compiling to a shared intermediate format makes the class file portable. Bytecode describes operations for the JVM; it is not a universal physical-CPU instruction set. Each host needs its own compatible JVM. The same instruction to display “Hello!” reaches different processors through their JVMs and produces the same output.')
    + choice('Why does copying Hello.class to another computer still require a compatible JVM there?', 'The class file contains bytecode for a JVM, not machine instructions for every physical CPU. Each computer needs its own compatible JVM to run that bytecode using its processor.')
    + choice('Extension: how does just-in-time compilation fit?', 'A JVM can compile frequently executed bytecode to machine code for its own processor, speeding up subsequent executions. JIT is supporting explanation, not a named Section 5 syllabus requirement.'),
}];

const editor = (label, body) => `<section class="s5-editor"><h4 class="s5-editor-tab">${label}</h4>${body}</section>`;
const grid = (...panels) => `<div class="s5-dev-grid">${panels.join('')}</div>`;
// Each IDE picture uses three items at 4 each, plus a delivery fee of 2.
const inputs = 'Quantity ← 3\nUnitPrice ← 4\nDelivery ← 2';
const cost = 'Cost ← Quantity * UnitPrice';
const watchRows = [
  ['Quantity', '3', '3'], ['UnitPrice', '4', '4'], ['Delivery', '2', '2'], ['Cost', 'Unset', '<strong>6</strong>'],
  ['Quantity * UnitPrice', '12', '12'],
];
const ideDebugAsset = '/assets/course-v3/section-5/intellij-debug-controls.png';
const ideDebugAlt = 'Simplified IntelliJ IDEA layout. The breakpoint is a red dot in the editor gutter beside line 5, which is about to calculate cost. Step Over (F8) is in the Debug toolbar below the editor. The Variables panel shows quantity = 3 and unitPrice = 4.';
export const ideMaterials = [
  {id: 'coding-prompts', title: 'Coding · context-sensitive prompts', html: '<p>An <strong>Integrated Development Environment (IDE)</strong> brings an editor and development tools into one working application. Write the source in its editor, use its build/run controls to call a compiler or interpreter, then use its debugger to pause and inspect execution. The IDE brings these tools together; the selected translator still determines how the program is translated.</p>' + figure('Completing an expression in the price program',
    `<div class="s5-code-completion">${editor('Price calculation', code(inputs + '\nCost ← Quantity * <span class="s5-caret" aria-label="cursor"></span>'))}
    <section class="s5-suggestions"><h4>Identifiers in scope</h4><ul><li><strong>UnitPrice</strong><span>INTEGER · 4</span></li><li>Delivery<span>INTEGER · 2</span></li></ul>
    <p>Accept UnitPrice → <code>3 * 4 = 12</code></p></section></div>`,
    'The cursor follows the multiplication sign, so the IDE suggests identifiers valid in that position. Both names fit the syntax. The developer chooses the one that represents the item price.')},
  {id: 'dynamic-syntax', title: 'Initial error detection · dynamic syntax checks', html: figure('Live syntax feedback before and after completing line four',
    grid(editor('While typing', code('Cost ← Quantity <mark class="s5-error-token">*</mark>') + '<p class="s5-diagnostic"><strong>Line 4</strong>Expected an operand after *</p>'),
      editor('After correction', code(cost) + '<p class="s5-success"><strong>Line 4</strong>Syntax check passed.</p>')),
    'The diagnostic appears while the programmer types. Adding UnitPrice completes the expression. Using Delivery would also pass this syntax check, even though it gives the wrong price.')},
  {id: 'prettyprint-and-fold', title: 'Presentation · prettyprint, expand and collapse code blocks', html: figure('Three editor views of the same conditional block',
    grid(editor('Before prettyprint', code('IF Quantity > 0 THEN\nCost←Quantity*UnitPrice\nELSE\nCost←0\nENDIF\nOUTPUT Cost')),
      editor('Prettyprinted', code('IF Quantity > 0 THEN\n    Cost ← Quantity * UnitPrice\nELSE\n    Cost ← 0\nENDIF\nOUTPUT Cost')),
      editor('Try expanding and collapsing', '<details class="s5-code-fold"><summary><code>IF Quantity &gt; 0 THEN …</code></summary>' + code('IF Quantity > 0 THEN\n    Cost ← Quantity * UnitPrice\nELSE\n    Cost ← 0\nENDIF') + '</details>' + code('OUTPUT Cost') + '<p class="s5-fold-note">Select the IF summary to show or hide its block. OUTPUT stays visible.</p>')),
    'Prettyprint makes the two branches easier to read. Use the third view to expand or collapse the same code. Only its presentation changes: with Quantity = 3 and UnitPrice = 4, the program still outputs 12.')
    + choice('Set Quantity to 0. Predict the output before and after prettyprinting or collapsing the IF block. Explain why.', 'All three views output 0. The ELSE branch still runs. Prettyprint changes layout, and collapsing hides editor text; neither removes instructions from the program.')},
  {id: 'debugging-price', title: 'Debugging · breakpoints, single stepping and report window', asset: ideDebugAsset, alt: ideDebugAlt,
    html: '<p>A <strong>debugger</strong> helps find errors by controlling execution and inspecting the running program. The example has a logic error: a valid expression uses Delivery where UnitPrice is needed.</p>' +
    '<ul><li><strong>Breakpoint:</strong> a marked position where execution pauses before the selected instruction.</li><li><strong>Single stepping:</strong> execute one instruction, then pause to inspect its effect.</li><li><strong>Variable and expression watch:</strong> inspect current values and evaluate an expression while paused.</li><li><strong>Report window:</strong> display variable values and how they change as each line runs. This is separate from the program’s printed output.</li></ul>' + figure('IntelliJ IDEA debugger controls and a worked example of a logic error',
    `<figure class="s5-debug-reference">
      <div class="s5-illustration-scroll" role="region" aria-label="IntelliJ IDEA debugger illustration" tabindex="0"><img src="../..${ideDebugAsset}" width="1672" alt="${ideDebugAlt}"></div>
      <figcaption>In the IntelliJ IDEA example, the red dot marks the breakpoint. Selecting <strong>Step Over</strong> runs line 5, sets <code>cost</code> to 12 and pauses at line 6. The pseudocode below applies the same debugging steps to a faulty calculation.</figcaption>
    </figure>
    <div class="s5-debug-workbench">
      ${editor('Source · paused before line 4', code('1  Quantity ← 3\n2  UnitPrice ← 4\n3  Delivery ← 2\n<span class="s5-break-line"><span aria-hidden="true">●</span>4  Cost ← Quantity * Delivery</span>\n5  OUTPUT Cost'))}
      <section class="s5-debug-watch"><h4>Variables and expression watch</h4><table><thead><tr><th scope="col">Inspect</th><th scope="col">At break</th><th scope="col">After step</th></tr></thead>
      <tbody>${watchRows.map(([item, before, after]) => `<tr><th scope="row">${item === 'Quantity * UnitPrice' ? '<small>Watched expression</small>' : ''}<code>${item}</code></th><td>${before}</td><td>${after}</td></tr>`).join('')}</tbody></table></section>
      <section class="s5-debug-report"><h4>Report window</h4><ol><li>Before line 4: Quantity = 3, UnitPrice = 4, Delivery = 2; Cost is unset.</li><li>After single stepping line 4: Cost = 6. The other values are unchanged.</li></ol></section>
      <section class="s5-debug-output"><h4>Program output</h4><p><span>Step over line 5</span><samp>6</samp></p><p><span>Replace Delivery with UnitPrice, then rerun</span><samp>12</samp></p></section></div>`,
    'The breakpoint pauses before the assignment. One step sets Cost to 6. The watched expression still reads 12 and reveals the wrong operand. The report window shows variable values and how they change as each line runs. The separate output pane shows what the program prints.')
    + choice('Try Quantity = 5, UnitPrice = 4 and Delivery = 2. At a breakpoint before line 4, predict the values after one step and explain how you would diagnose the error.', 'Single stepping line 4 stores 10 in Cost. The watched expression Quantity * UnitPrice is 20, showing that the assignment used the wrong operand. The report window records the change in Cost; OUTPUT has not run yet. A context-sensitive prompt or syntax check can accept Delivery because it is a valid name, so neither guarantees the intended calculation. Replace Delivery with UnitPrice and rerun to obtain 20.')},
];
