(() => {
  'use strict';

  const slides = [];
  const add = (unit, id, title, content) => slides.push({ unit, id, title, ...content });
  const step = (html, note) => ({ html, note });
  const summary = (unit, id, title, visual, ...lines) =>
    add(unit, id + '-summary', title, { kicker: 'Answer writing', visual, lines });
  const table = (headings, rows, selected = -1) =>
    '<table class="lg-table"><thead><tr>' + headings.map(h => '<th scope="col">' + h + '</th>').join('') +
    '</tr></thead><tbody>' + rows.map((r, i) => '<tr' + (i === selected ? ' class="lg-selected"' : '') + '>' +
      r.map(c => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
  const panel = (heading, content) => '<div class="lg-panel"><h2>' + heading + '</h2>' + content + '</div>';
  const formula = s => '<p class="lg-formula">' + s + '</p>';
  const split = (a, b) => '<div class="lg-split">' + a + b + '</div>';
  const bits = (n, length) => n.toString(2).padStart(length, '0').split('').map(Number);
  const gates = {
    NOT:  { run: a => 1 - a, rule: 'Reverse the input bit.' },
    AND:  { run: (a, b) => a & b, rule: 'Output 1 only when both inputs are 1.' },
    OR:   { run: (a, b) => a | b, rule: 'Output 1 when at least one input is 1, including both.' },
    NAND: { run: (a, b) => 1 - (a & b), rule: 'Output 0 only when both inputs are 1.' },
    NOR:  { run: (a, b) => 1 - (a | b), rule: 'Output 1 only when both inputs are 0.' },
    XOR:  { run: (a, b) => a ^ b, rule: 'Output 1 only when the two inputs differ.' }
  };
  const svg = (w, h, title, body, cls = '') => '<svg class="lg-svg ' + cls + '" viewBox="0 0 ' +
    w + ' ' + h + '" role="img" aria-label="' + title + '"><title>' + title + '</title>' + body + '</svg>';
  const label = (x, y, text, cls = '') => '<text class="' + cls + '" x="' + x + '" y="' + y + '">' + text + '</text>';
  function wire(d, bit) {
    const cls = bit === undefined ? '' : bit === null ? ' lg-pending' : ' lg-bit-' + bit;
    return '<path class="lg-wire' + cls + '" d="' + d + '"/>';
  }
  // At y=±12 the quadratic input edge is 6.75 units inside an OR-shaped gate.
  const inlet = (name, x) => x + (['OR', 'NOR', 'XOR'].includes(name) ? 6.75 : 0);
  function gate(name, x, y) {
    let shape;
    if (name === 'NOT') {
      shape = '<path d="M0 -22 L46 0 L0 22 Z"/>';
    } else if (name === 'AND' || name === 'NAND') {
      shape = '<path d="M0 -23 H26 A23 23 0 0 1 26 23 H0 Z"/>';
    } else {
      shape = '<path d="M0 -24 Q36 -24 56 0 Q36 24 0 24 Q18 0 0 -24 Z"/>';
      if (name === 'XOR') shape += '<path class="lg-xor-curve" d="M-8 -24 Q10 0 -8 24"/>';
    }
    if (name === 'NAND' || name === 'NOR' || name === 'NOT') {
      const cx = { NAND: 54, NOR: 61, NOT: 51 }[name];
      shape += '<circle cx="' + cx + '" cy="0" r="5"/>';
    }
    return '<g class="lg-gate" data-gate="' + name + '" transform="translate(' + x + ' ' + y + ')">' + shape + '</g>';
  }
  const outlet = { NOT: 56, AND: 49, OR: 56, NAND: 59, NOR: 66, XOR: 56 };
  function singleGate(name, a, b, output) {
    const g = 97, y = 62, unary = name === 'NOT';
    const outputBit = output === null ? '?' : output;
    const signals = unary ? [[a, y, 'A']] : [[a, y - 12, 'A'], [b, y + 12, 'B']];
    let drawing = signals.map(([value, port, text], i) => {
      const sy = unary ? port : i === 0 ? port - 13 : port + 13;
      return label(5, sy + 5, text + ' ' + value) + wire('M45 ' + sy + ' H68 V' + port + ' H' + inlet(name, g), value);
    }).join('');
    drawing += wire('M' + (g + outlet[name]) + ' ' + y + ' H199', output) + gate(name, g, y) +
      label(205, y + 5, 'Q ' + outputBit);
    return svg(249, 121, name + ' gate, input ' + a + (unary ? '' : ' and ' + b) + ', output ' + outputBit, drawing);
  }
  const gatePanel = (name, a, b, shown = true) => panel(name + (name === 'XOR' ? ' (EOR)' : ''),
    singleGate(name, a, b, shown ? gates[name].run(a, b) : null));

  add(5, 'not-gate', 'NOT gate', {
    visual: '<p>A switch sends a bit. Call it A. A = 1 means pressed. An indicator Q lights while the switch is released.</p>',
    frames: [
      step(gatePanel('NOT', 0, 0, false), 'A is 0. Should the indicator light? Write the output bit before advancing.'),
      step(gatePanel('NOT', 0, 0), 'The switch is released, so Q must be 1. The triangle and its small output circle make a NOT gate.'),
      step(gatePanel('NOT', 1, 0, false), 'Press the switch. Its wire now carries 1. Predict the bit after the gate.'),
      step(split(gatePanel('NOT', 1, 0), table(['Input A', 'Output Q'], [[0,1],[1,0]])), 'Q is now 0. These two rows list every possible input and its output. This is a truth table.')
    ],
    lines: ['A logic gate applies one fixed rule to binary signals. Read inputs on the left and the output on the right. Here 1 means true and 0 means false.']
  });
  add(5, 'and-or-gates', 'AND and OR gates', {
    visual: '<p>Two buttons A and B control an indicator. Compare a circuit that requires both buttons with one that accepts either button.</p>',
    frames: [
      step(split(gatePanel('AND', 0, 1, false), gatePanel('OR', 0, 1, false)), 'Only B is pressed. Which indicator will light?'),
      step(split(gatePanel('AND', 0, 1), gatePanel('OR', 0, 1)), 'AND still needs A. OR already has one pressed button.'),
      step(split(gatePanel('AND', 1, 1, false), gatePanel('OR', 1, 1, false)), 'Press A as well. Predict each output before reading it.'),
      step(split(gatePanel('AND', 1, 1), gatePanel('OR', 1, 1)), 'AND now has both. OR includes the both-pressed case.')
    ],
    lines: ['AND has a flat input edge. OR has a curved input edge and a pointed output. Both have two input wires.']
  });
  add(5, 'nand-nor-gates', 'NAND and NOR gates', {
    visual: '<p>The small circle on an output reverses the value just produced by that gate. First work out the AND or OR result, then flip it.</p>',
    frames: [
      step(split(gatePanel('NAND', 0, 0, false), gatePanel('NOR', 0, 0, false)), 'For 00, AND gives 0 and OR gives 0. What does each circle do?'),
      step(split(gatePanel('NAND', 0, 0), gatePanel('NOR', 0, 0)), 'Both circles turn 0 into 1. Now change only B.'),
      step(split(gatePanel('NAND', 0, 1, false), gatePanel('NOR', 0, 1, false)), 'For 01, predict AND and OR first, then predict the displayed outputs.'),
      step(split(gatePanel('NAND', 0, 1), gatePanel('NOR', 0, 1)), 'AND gives 0, so NAND gives 1. OR gives 1, so NOR gives 0.')
    ]
  });
  add(5, 'xor-gate', 'XOR (EOR) and OR gates', {
    visual: '<p>One indicator lights when at least one button is pressed. A second lights when exactly one is pressed. Find an input pair that separates the two rules.</p>',
    frames: [
      step(split(gatePanel('OR', 1, 0), gatePanel('XOR', 1, 0)), 'With 10, both rules give 1. Point to the extra curved line on the input side of XOR.'),
      step(split(gatePanel('OR', 1, 1, false), gatePanel('XOR', 1, 1, false)), 'Keep A pressed and press B. Should each indicator stay on?'),
      step(split(gatePanel('OR', 1, 1), gatePanel('XOR', 1, 1)), 'XOR means exclusive OR. Equal inputs give 0. Different inputs give 1.')
    ]
  });

  // The static shell survives frame changes. Each switch keeps its keyboard focus.
  const controls = names => '<div class="lg-controls">' + names.map(n =>
    '<button type="button" data-lg-switch="' + n + '"></button>').join('') +
    '<button type="button" data-lg-restore>Restore inputs</button></div>';
  function experiment(names, initial, draw, useGatePicker = false) {
    const visual = '<div class="lg-lab" data-values="' + initial.join('') + '">' +
      (useGatePicker ? '<label class="lg-picker">Gate <select data-lg-gate>' +
        Object.keys(gates).map(g => '<option' + (g === 'AND' ? ' selected' : '') + '>' + g + '</option>').join('') + '</select></label>' : '') +
      controls(names) + '<div class="lg-readings" aria-live="polite"></div></div>';
    function paint(el, index) {
      const lab = el.querySelector('.lg-lab');
      const values = lab.dataset.values.split('').map(Number);
      const name = lab.querySelector('select')?.value;
      lab.dataset.frame = index;
      lab.querySelectorAll('[data-lg-switch]').forEach((btn, i) => {
        btn.textContent = names[i] + ' = ' + values[i];
        btn.setAttribute('aria-pressed', String(Boolean(values[i])));
        btn.hidden = name === 'NOT' && i === 1;
      });
      lab.querySelector('.lg-readings').innerHTML = draw(values, index, name);
    }
    function mount(el) {
      const lab = el.querySelector('.lg-lab');
      function update(e) {
        const button = e.target.closest('button');
        if (e.type === 'change' && !e.target.matches('[data-lg-gate]')) return;
        if (e.type === 'click') {
          if (!button) return;
          if (button.matches('[data-lg-restore]')) {
            lab.dataset.values = initial.join('');
          } else if (button.matches('[data-lg-switch]')) {
            const values = lab.dataset.values.split('').map(Number);
            const i = names.indexOf(button.dataset.lgSwitch);
            values[i] = 1 - values[i];
            lab.dataset.values = values.join('');
          } else return;
        }
        paint(el, Number(lab.dataset.frame || 0));
      }
      el.addEventListener('click', update);
      el.addEventListener('change', update);
      paint(el, Number(lab.dataset.frame || 0));
    }
    return { visual, mount, onFrame: paint };
  }
  const gateBench = experiment(['A', 'B'], [0,1], ([a,b], index, name) => {
    const unary = name === 'NOT';
    const row = unary ? a : a * 2 + b;
    const rows = Array.from({ length: unary ? 2 : 4 }, (_,i) => {
      const input = bits(i, unary ? 1 : 2);
      return [...input, index === 2 || (index === 1 && i === row) ? gates[name].run(...input) : '?'];
    });
    return split(gatePanel(name, a, b, index > 0), table(unary ? ['A','Q'] : ['A','B','Q'], rows, row));
  }, true);
  add(5,'gate-truth-tables','Truth tables for individual gates', {
    ...gateBench,
    frames: [
      step('', 'Choose a gate and toggle one input. The shaded row has those inputs. Write its missing Q before advancing.'),
      step('', 'Read Q on the output wire and in your chosen row. Fill the remaining rows on paper.'),
      step('', 'Check all rows. Press Reset to return to step 1, then choose another gate. Write its Q column before advancing.')
    ],
    lines: ['One binary input gives two rows. Two independent inputs give four pairs in order: 00, 01, 10, 11. Include a row even when its output is 0.']
  });
  summary(5, 'gates', 'Logic gates: symbols, functions and truth tables',
    '<div class="lg-rules">' + Object.keys(gates).map(n => {
      const unary = n === 'NOT';
      const shape = wire(unary ? 'M0 29 H31' : 'M0 17 H' + inlet(n,31) + ' M0 41 H' + inlet(n,31)) +
        wire('M' + (31 + outlet[n]) + ' 29 H117') + gate(n,31,29);
      return '<div>' + svg(118,58,n+' symbol',shape) + '<section><h2>' + n + '</h2><p>' + gates[n].rule + '</p></section></div>';
    }).join('') + '</div>',
    'Describe the complete rule. For example: “XOR outputs 1 when exactly one input is 1. Otherwise it outputs 0.”',
    'Construct a table by listing every input combination and applying the rule to each row. An output circle inverts the entire gate result.');
  add(5, 'unknown-gate', 'A two-input component', { task: {
    marks: 2,
    prompt: 'A component is either NAND or XOR. At A = 0, B = 1 its output is 1. Give an input pair that will distinguish the gates and state the predicted output for each.',
    points: ['Choose A = 0 and B = 0.', 'State both predicted outputs for that pair.'],
    sample: 'Set both inputs to 0. NAND gives 1 because AND gives 0. XOR gives 0 because the inputs are equal.'
  } });

  // A first construction from a two-condition statement.
  function releaseDrawing(stage) {
    const src = label(4,35,'R') + label(4,112,'L');
    const lower = stage >= 1 ? wire('M30 106 H85') + gate('NOT',85,106) +
      wire('M141 106 H169') + label(145,92,'N') : '';
    const final = stage >= 2 ? wire('M30 29 H194 V53 H222 M169 106 H202 V77 H222') +
      gate('AND',222,65) + wire('M271 65 H309') + label(315,70,'P') : '';
    return svg(343,142,'Release request, lock and print-enable circuit',src+lower+final);
  }
  function feedConditions(stage) {
    return '<div class="lg-feed">'+table(['Signal','Meaning of 1','Feed test'],[
      ['R','Request pressed',stage ? 'R = 1' : '?'],
      ['L','Lock on',stage ? 'L = 0, so <span>NOT L = 1</span>' : '?'],
      ['P','Feed a sheet',stage === 2 ? 'P = R AND <span>(NOT L)</span>' : '?']
    ], stage === 2 ? 2 : -1)+'</div>';
  }
  add(6, 'statement-expression', 'Logic expressions from problem statements', {
    visual: '<p>A label printer feeds a sheet exactly when its request button is pressed and its transport lock is off.</p>',
    frames: [
      step(feedConditions(0), 'Which input must be 1 and which must be 0 for the printer to feed a sheet?'),
      step(feedConditions(1), 'The lock must be off. NOT L gives 1 when L is 0. Which operation requires both tests to be true?'),
      step(feedConditions(2), 'Only L is inverted. Check the rule with R = 0 and L = 0. The lock is off but there is no request, so P = 0.')
    ]
  });
  add(6, 'statement-circuit', 'Logic circuits from problem statements', {
    visual: '<p>Draw a printer that feeds a sheet when a request is present and the transport lock is off. Start with two labelled inputs.</p>',
    frames: [
      step(releaseDrawing(0), 'R is a request and L is an active lock. On paper, draw the symbol that tests “lock off”.'),
      step(releaseDrawing(1), 'L enters NOT. Label its output N. Where must N go if both the request and the unlocked state are required?'),
      step(releaseDrawing(2), 'Connect R and N to the two input pins of AND. Label its output P. For R = 1 and L = 1, trace P on your drawing.')
    ]
  });
  add(6, 'statement-table', 'Truth tables from problem statements', {
    visual: '<p>A sheet feeds exactly when the request is present and the lock is off. Use the words to decide P for each possible state.</p>',
    frames: [
      step(table(['R','L','Situation','P'], [[0,0,'No request · unlocked','?'],[0,1,'No request · locked','?'],[1,0,'Request · unlocked','?'],[1,1,'Request · locked','?']]), 'Mark every row that meets both conditions. Which rows are ruled out by the missing request alone?'),
      step(table(['R','L','Situation','P'], [[0,0,'No request · unlocked',0],[0,1,'No request · locked',0],[1,0,'Request · unlocked',1],[1,1,'Request · locked',0]]), '10 is the only row that feeds a sheet. Try P = NOT (R AND L) on row 00. It wrongly gives 1.'),
    ]
  });
  add(6,'statement-groups','Logic expressions: grouping alternative conditions', {
    visual: '<p>An audio guide can play a recording when its headphones are connected and at least one track button is pressed. H, A and B are 1 when connected, pressed and pressed respectively.</p>',
    frames:[
      step(panel('Group the track buttons',formula('T = A OR B')),'A single pressed track button is enough; pressing both also counts. Which condition must hold for every choice of track?'),
      step(panel('Keep the shared condition outside the group',formula('P = H AND (A OR B)')),'Try H = 0, A = 0, B = 1. A recording must stay off because the headphones are disconnected.'),
      step(split(panel('Grouped',formula('0 AND (0 OR 1) = 0')),panel('Wrong grouping',formula('(0 AND 0) OR 1 = 1'))),
        'Add a third button C. For any button, T = (A OR B) OR C. To require all three, T = (A AND B) AND C. Both rules still need headphones, so P = H AND T.')
    ]
  });
  summary(6,'statement','Problem statements: expressing a device rule',
    table(['Action','Worked response for the printer'],[
      ['Write an expression','“Lock on” is L, so “lock off” is NOT L. Both conditions together give P = R AND (NOT L).'],
      ['Draw a circuit','Route L into NOT. Draw a two-input AND receiving R and the NOT output. Label its output P.'],
      ['Construct a truth table','In RL order 00, 01, 10, 11 the outputs are 0, 0, 1, 0. Only a request with the lock off feeds a sheet.']
    ]),
    'Define each 1 state. Use AND for both, OR for at least one, XOR for exactly one of two. For three inputs ABC start 000, 001, 010, 011. Switch C every row, B every two and A every four. Finish the eight rows.');

  add(6,'tray-rule','A tray indicator', {task:{
    marks: 4,
    prompt: 'An indicator lights if the tray is empty or if both service buttons are pressed. T = 1 means the tray contains paper. S = 1 and R = 1 mean the respective buttons are pressed. Write an expression for L, draw its circuit and give the complete output column in SRT order 000 to 111.',
    points: ['Use NOT T for the empty tray and AND for both service buttons.', 'Join these two conditions using OR.', 'Draw a connected NOT, AND and OR circuit with the specified inputs and output.', 'Give all eight outputs in the stated order.'],
    sampleDiagram: expressionDrawing(3,['S','R','T'],'OR','L',['J','K']),
    sample: 'L = (S AND R) OR (NOT T).\nL in SRT order 000 to 111: 1, 0, 1, 0, 1, 0, 1, 1.'
  }});

  // Two parallel branches converge. Intermediate and final wire labels remain
  // fixed while values appear, so a step back hides only the later result.
  function branchValues([a,b,c]) {
    const x = gates.XOR.run(a,b), y = gates.NOT.run(c);
    return [x,y,gates.AND.run(x,y)];
  }
  function branchDrawing(values, stage) {
    const [a,b,c] = values, known = branchValues(values).map((v,i) => stage > i ? v : null);
    const [x,y,q] = known, shown = v => v === null ? '?' : v;
    const drawing =
      label(2,28,'A '+a) + label(2,92,'B '+b) + label(2,164,'C '+c) +
      wire('M47 22 H78 V45 H'+inlet('XOR',97),a) + wire('M47 86 H78 V69 H'+inlet('XOR',97),b) + wire('M47 158 H97',c) +
      wire('M153 57 H249 V85 H284',x) + wire('M153 158 H254 V109 H284',y) + wire('M333 97 H360',q) +
      gate('XOR',97,57) + gate('NOT',97,158) + gate('AND',284,97) +
      label(168,47,'X '+shown(x)) + label(168,147,'Y '+shown(y)) + label(365,102,'Q '+shown(q));
    return svg(409,193,'Logic circuit with values A '+a+', B '+b+', C '+c+', X '+shown(x)+', Y '+shown(y)+', Q '+shown(q),drawing);
  }
  const trace = experiment(['A','B','C'],[0,1,0],(values,index) => {
    const [x,y,q] = branchValues(values);
    const read = table(['A','B','C','X','Y','Q'],[[...values, index >= 1 ? x : '?', index >= 2 ? y : '?', index >= 3 ? q : '?']]);
    return split(branchDrawing(values,index),panel('Current truth-table row',read));
  });
  add(6,'trace-circuit','Logic circuits: trace each gate', {
    ...trace,
    frames: [
      step('', 'Change one input if you wish. The circuit stays wired the same way. Follow A and B to the first symbol. What bit should appear at X?'),
      step('', 'Read X at the XOR output. Now follow C through the triangle and its circle. Predict Y.'),
      step('', 'X and Y both reach the final gate. What must be true for its output Q to be 1?'),
      step('', 'Read the final wire and the completed row. Go back one step, change just C and predict Q again.')
    ],
    lines: ['The question marks stand for values you have yet to work out. Each wire carries the same bit from its source to its destination.']
  });
  add(6,'circuit-expression','Logic expressions from a circuit', {
    frames: [
      step(branchDrawing([1,0,1],0), 'Name each intermediate wire. Read the symbols before X and Y. The input values are one test case; use the input letters to write a general rule.'),
      step(split(branchDrawing([1,0,1],2),panel('Two intermediate expressions',formula('X = A XOR B')+formula('Y = NOT C'))), 'Trace the input pins of the final gate. Which two signals do they actually receive?'),
      step(split(branchDrawing([1,0,1],3),panel('Substitute whole branches',formula('Q = X AND Y')+formula('Q = (A XOR B) AND (NOT C)'))), 'When the question requests expressions for labelled intermediate outputs as well, give each on its own line.')
    ]
  });
  add(6,'circuit-table','Truth tables from a circuit', {
    frames: [0,1,2].map(i => {
      const rows = Array.from({length:8},(_,r) => {
        const v = bits(r,3), result = branchValues(v);
        return [...v, ...result.map((n,k) => i === 2 || (i === 1 && k < 2) ? n : '?')];
      });
      return step(split(branchDrawing([0,1,0],i===2 ? 3:i===1 ? 2:0),
        table(['A','B','C','X','Y','Q'],rows,2)), [
        'Eight combinations. Toggle C each row, B every two, A every four. Start at 010.',
        'Find X and Y first. Which rows give two 1s to AND?',
        'Only 010 and 100 give two 1s. At 011, Y falls to 0.'
      ][i]);
    })
  });
  function expressionDrawing(stage, inputs = ['D','E','F'], finalName = 'NOR', outputName = 'Z', labels=['T','U']) {
    const src = label(2,29,inputs[0])+label(2,74,inputs[1])+label(2,147,inputs[2]);
    const top = stage >= 1 ? wire('M25 24 H75 V35 H110 M25 69 H75 V59 H110')+
      gate('AND',110,47)+wire('M159 47 H191')+label(164,33,labels[0]) : '';
    const low = stage >= 2 ? wire('M25 142 H110')+gate('NOT',110,142)+wire('M166 142 H191')+label(170,128,labels[1]) : '';
    const pin = inlet(finalName,259);
    const end = stage >= 3 ? wire('M191 47 H232 V76 H'+pin+' M191 142 H236 V100 H'+pin)+
      gate(finalName,259,88)+wire('M'+(259+outlet[finalName])+' 88 H357')+label(363,93,outputName) : '';
    return svg(392,176,'Two branches join at the final '+finalName+' gate to give '+outputName,src+top+low+end);
  }
  add(6,'expression-circuit','Logic circuits from an expression', {
    visual: formula('Z = (D AND E) NOR (NOT F)'),
    frames: [
      step(expressionDrawing(0),'Draw D, E and F on the left. Mark the two bracketed groups on paper. Which gate belongs to each?'),
      step(expressionDrawing(1),'Build the first group. D and E enter AND. Label its output T.'),
      step(expressionDrawing(2),'Build the second group. Only F enters NOT. Label that wire U. Now point to the operation outside both brackets.'),
      step(expressionDrawing(3),'Take T and U to NOR. Its circle is on the final output. For DEF = 001, the two branches are 0 and 0, so Z = 1.')
    ]
  });
  add(6,'expression-table','Truth tables from an expression', {
    frames: [0,1,2].map(i => {
      const rows = Array.from({length:8},(_,r) => {
        const [d,e,f] = bits(r,3), t = d&e, u = 1-f;
        return [d,e,f,i > 0 ? t:'?',i > 0 ? u:'?',i > 1 ? gates.NOR.run(t,u):'?'];
      });
      return step(split(panel('Z = (D AND E) NOR (NOT F)',formula('T = D AND E')+formula('U = NOT F')+formula('Z = T NOR U')),table(['D','E','F','T','U','Z'],rows,5)),[
        'Start at 101. Find T and U.',
        'At 101 both are 0. Where else?',
        'NOR gives 1 for 001, 011 and 101.'
      ][i]);
    })
  });
  add(6,'check-table','Truth tables: locate incorrect outputs', {
    visual: formula('H = (NOT A) OR B'),
    frames: [0,1].map(i => step(table(['Row','A','B','Printed H','Your H'],[[1,0,0,0,i ? 1:'?'],[2,0,1,1,i ? 1:'?'],[3,1,0,1,i ? 0:'?'],[4,1,1,1,i ? 1:'?']]),
      i ? 'Rows 1 and 3 disagree. Report their numbers. To match several tables to expressions, eliminate each candidate at its first mismatch. Check every row of the remaining match.' :
      'Cover the printed output. Compute your own column first. Compare it with the printed values and write only the row numbers with a mismatch.'))
  });
  function sharedWire(reveal) {
    const norPin = inlet('NOR',125), xorPin = inlet('XOR',242);
    const drawing = label(2,95,'A') + label(2,146,'B') +
      wire('M30 90 H88 V97 H'+norPin+' M30 141 H87 V121 H'+norPin+' M62 90 V39 H228 V73 H'+xorPin) +
      '<circle class="lg-junction" cx="62" cy="90" r="4"/>' +
      gate('NOR',125,109) + wire('M191 109 H220 V97 H'+xorPin) + gate('XOR',242,85) +
      label(197,99,'J') + wire('M298 85 H336') + label(342,90,'Q');
    return split(svg(376,166,'A wire branches at a dot, supplying both NOR and XOR; B enters NOR',drawing),
      reveal ? panel('Trace both ends of A',formula('J = A NOR B')+formula('Q = A XOR (A NOR B)')) :
        panel('One junction, two destinations','<p>Trace A along both paths from the filled dot. Which gates use that same input?</p>'));
  }
  add(6,'shared-input','Logic circuits: a branched input wire', {
    frames:[step(sharedWire(false),'The filled dot joins the wires. An unmarked crossing does not join two signals in these diagrams.'),
      step(sharedWire(true),'A feeds NOR and also goes straight to XOR. A second path does not add an independent input to the truth table.')]
  });
  summary(6,'circuit','Logic circuits, expressions and truth tables: exam answers',
    table(['Command','What to put on paper'],[
      ['Draw','Take each inner operation to a gate and wire its output into the next operation. Label all specified inputs and outputs.'],
      ['Write the expression','Name intermediate signals, then substitute them into the final gate. Keep brackets. For “do not simplify”, preserve each gate in the given circuit.'],
      ['Complete or check the table','Keep the supplied input order. Make a working column per gate and copy the final bit into the output column. For an error check, report the row numbers requested.']
    ]),'At ABC = 101, (A XOR B) AND (NOT C) gives 1 AND 0 = 0. Watch the brackets. For A = 0, B = 1, NOT A OR B means (NOT A) OR B = 1. Reversing the whole result, NOT (A OR B), gives 0.');

  // Build exactly one term per accepted row. Repeating the named input
  // terminals keeps each signal unambiguous without crossing long wires.
  function rowBranch(values, top, number, join, names) {
    let g = '';
    values.forEach((v,i) => {
      // Leave space for adjacent full-size NOT gates without distorting the bubbles.
      const yy = top + 14 + 50*i;
      g += label(3,yy+5,names[i]);
      if (!v) g += wire('M24 '+yy+' H43') + gate('NOT',43,yy);
      const origin = v ? 24 : 43 + outlet.NOT;
      if (i !== 2) {
        const pinY = top + (i ? 50 : 26);
        g += wire('M'+origin+' '+yy+' H119 V'+pinY+' H141');
      } else g += wire('M'+origin+' '+yy+' H213 V'+(top+78)+' H244');
    });
    g += gate('AND',141,top+38) + wire('M190 '+(top+38)+' H213 V'+(top+54)+' H244') +
      gate('AND',244,top+66) + wire('M293 '+(top+66)+' H316') + label(296,top+55,'T'+number);
    if (join) {
      const targetY = number === 1 ? 128 : 152;
      g += wire('M316 '+(top+66)+' H338 V'+targetY+' H'+inlet('OR',356));
    }
    return g;
  }
  function rowCircuit(rows, stage, names=['A','B','C'], out='Q') {
    let g = rowBranch(rows[0],12,1,stage===3,names);
    if (stage>=2) g += rowBranch(rows[1],162,2,stage===3,names);
    if (stage===3) g += gate('OR',356,140)+wire('M412 140 H437')+label(442,145,out);
    return '<div class="lg-drawing"><div class="lg-wide" tabindex="0" aria-label="Logic drawing. Scroll horizontally when needed.">' +
      svg(470,304,'Circuit made from accepted rows '+rows[0].join('')+' and '+rows[1].join(''),g,'lg-dense') +
      '</div><p class="lg-pan-hint">Scroll the drawing sideways to follow the wires.</p></div>';
  }
  const accepted = [[0,0,0],[1,0,1]];
  const flag = r => Number(accepted.some(v => v.join('') === r.join('')));
  const sourceRows = Array.from({length:8},(_,r) => {
    const v = bits(r,3);
    return [...v,flag(v)];
  });
  add(6,'table-expression','Logic expressions from a truth table', {
    frames:[0,1,2,3].map(i => {
      const build = [
        panel('Find the accepted rows','<p>Circle each row where Q = 1. How many distinct input combinations need to turn Q on?</p>'),
        panel('First accepted row · 000',formula('T1 = ((NOT A) AND (NOT B)) AND (NOT C)')+'<p>A zero in the input needs NOT so that its condition is true in this row.</p>'),
        panel('Second accepted row · 101',formula('T2 = (A AND (NOT B)) AND C')+'<p>Keep a variable unchanged where its bit is 1. AND makes all three tests compulsory.</p>'),
        panel('Either accepted row can turn Q on',formula('Q = T1 OR T2')+'<p>Replace T1 and T2 with their expressions when the answer must use only A, B and C.</p>')
      ];
      return step(split(table(['A','B','C','Q'],sourceRows,i===1 ? 0:i===2 ? 5:-1),build[i]),[
        'First compare output with each input. If every output is opposite to C, NOT C suffices. Does that work here? Otherwise list every output-1 pattern.',
        'Check row 001. The last condition is false, so the first term cannot accidentally accept that row.',
        'Read row 101 against T2, one input at a time. Change just B to 1 and test T2 again.',
        'A full answer is Q = (((NOT A) AND (NOT B)) AND (NOT C)) OR ((A AND (NOT B)) AND C).'
      ][i]);
    })
  });
  add(6,'table-circuit','Logic circuits from a truth table', {
    frames:[1,2,3].map(i => step(split(rowCircuit(accepted,i),panel('Source truth table',table(['A','B','C','Q'],sourceRows,i===1 ? 0 : i===2 ? 5:-1))),[
      'Draw the branch for 000. Reverse each input first, then combine three conditions with two successive two-input AND gates.',
      'Draw the branch for 101 below it. Only B passes through NOT. Repeated letters are the same input terminals.',
      'Join T1 and T2 with OR. Trace 000 and 101, then the rejected row 100. Each branch must fail for 100.'
    ][i-1]))
  });
  summary(6,'table-design','Truth tables: constructing expressions and circuits',
    table(['On paper','For accepted row ABC = 101'],[
      ['Read the input values','A must be 1, B must be 0 and C must be 1.'],
      ['Build the term','Write (A AND (NOT B)) AND C. One inverted input and two AND gates select this complete row.'],
      ['Combine and check','Build a term for every other output-1 row. Join the terms with OR and test at least one rejected row as well.']
    ]),
    'If there are three conditions in one term, connect the first two to an AND gate. Feed that result and the third condition to another two-input AND.');
  const transferRows = [[0,1,0],[1,1,1]];
  add(6,'pattern-reader','A pattern reader', {task:{
    marks: 4,
    prompt: 'A reader has inputs D, E and F. In DEF order 000, 001, 010, 011, 100, 101, 110, 111 its output W is 0, 0, 1, 0, 0, 0, 0, 1. Construct an expression and draw a logic circuit for this table. Check your circuit on input 110.',
    points: ['Identify both accepted combinations, 010 and 111.', 'Write a rule that accepts exactly those rows.', 'Connect a valid circuit using standard symbols and two inputs per gate except NOT.', 'Show why 110 is rejected.'],
    sampleDiagram: rowCircuit(transferRows,3,['D','E','F'],'W'),
    sample: 'W = (((NOT D) AND E) AND (NOT F)) OR ((D AND E) AND F).\nAt 110, NOT D is 0 in the first term and F is 0 in the second. W = 0.'
  }});
  window.LogicSlides = slides;

  // In a focused wide drawing on a phone, arrow keys pan the drawing itself.
  // Move focus out of it to resume the presentation's normal arrow controls.
  document.addEventListener('keydown', event => {
    const box = event.target.closest?.('.lg-wide');
    if (!box || box.scrollWidth <= box.clientWidth || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    box.scrollBy({left: event.key === 'ArrowRight' ? 90 : -90});
  }, true);
})();
