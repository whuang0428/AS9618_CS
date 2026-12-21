/* Slides for the first three units. The shared Section 1 models supply the bit and arithmetic states. */
(() => {
  'use strict';

  const models = window.Section1Models;

  function table(headers, rows) {
    return '<table><thead><tr>' + headers.map(label => '<th scope="col">' + label + '</th>').join('') +
      '</tr></thead><tbody>' + rows.map(row => '<tr>' + row.map(cell => '<td>' + cell + '</td>').join('') + '</tr>').join('') +
      '</tbody></table>';
  }

  function formula(content) {
    return '<div class="formula">' + content + '</div>';
  }

  function rgbPair(green, showBits = false) {
    return '<figure><div style="background:#24' + green + '6F"></div><figcaption>#24' + green + '6F</figcaption>' +
      table(['Red', 'Green', 'Blue'], [['24', '<mark>' + green + '</mark>', '6F'],
        ...(showBits ? [['0010 0100', '1010 0000', '0110 1111']] : [])]) + '</figure>';
  }

  function card(label, content) {
    return '<div class="tile"><small>' + label + '</small><strong>' + content + '</strong></div>';
  }

  function flow(...cards) {
    return '<div class="flow">' + cards.join('') + '</div>';
  }

  function counterDisplay(reading) {
    const code = models.bcdTrace(reading).at(-1);
    return '<div class="bcd-display">' + code.digits.map((digit, i) =>
      '<div class="bcd-channel"><span>' + (i === 0 ? 'Tens input' : 'Ones input') + '</span><code>' +
      code.groups[i] + '</code><span class="bcd-decoder">Digit decoder ↓</span><strong>' + digit +
      '</strong></div>').join('') + '</div>';
  }

  function mountCounter(root) {
    let value = 38;
    function show() {
      root.querySelector('[data-counter-display]').innerHTML = counterDisplay(String(value).padStart(2, '0'));
    }
    root.querySelector('[data-count-up]').onclick = () => { value = (value + 1) % 100; show(); };
    root.querySelector('[data-count-reset]').onclick = () => { value = 38; show(); };
    show();
  }

  function fourBitDial(caption) {
    const stops = Array.from({ length: 16 }, (_, value) => {
      const angle = value * Math.PI / 8;
      const x = 110 + 86 * Math.sin(angle);
      const y = 110 - 86 * Math.cos(angle);
      const point = '<circle cx="' + x + '" cy="' + y + '" r="10.5" />';
      const label = '<text x="' + x + '" y="' + y + '">' + value + '</text>';
      return '<g class="' + (value === 0 || value === 3 ? 'endpoint' : 'stop') + '">' + point + label + '</g>';
    });
    return '<div class="counter-cycle"><svg viewBox="0 0 220 220" role="img" aria-label="Four-bit dial. Count clockwise from 3 through 15, then back to 0.">' +
      '<circle class="rim" cx="110" cy="110" r="86"/>' + stops.join('') +
      '<text class="direction" x="110" y="110">Clockwise ↻</text></svg>' + formula(caption) + '</div>';
  }

  function bitPanel(width) {
    return '<div data-bit-panel><div class="bit-row" style="display:grid;grid-template-columns:repeat(' +
      width + ',minmax(0,1fr));gap:clamp(2px,0.7vw,8px)">' +
      Array.from({ length: width }, (_, i) => '<button type="button" class="bit" data-bit="' + i +
        '" style="min-width:0;padding:0.45em 0.15em;text-align:center"><small data-weight style="display:block;font-size:.62em"></small>' +
        '<strong data-state style="display:block"></strong></button>').join('') +
      '</div><p class="formula" aria-live="polite" data-bit-reading></p>' +
      '<button type="button" data-bit-reset>Reset</button></div>';
  }

  function wireBits(root, width, initial, meanings) {
    const panel = root.querySelector('[data-bit-panel]');
    if (!panel) return;
    const buttons = Array.from(panel.querySelectorAll('[data-bit]'));
    let value = initial;

    function paint() {
      const state = models.bitsModel(width, value);
      buttons.forEach((button, index) => {
        const { weight, bit } = state.places[index];
        const label = meanings ? (index === 0 ? 'Left' : 'Right') : String(weight);
        button.querySelector('[data-weight]').textContent = label;
        button.querySelector('[data-state]').textContent = String(bit);
        button.classList.toggle('active', bit === 1);
        button.setAttribute('aria-pressed', String(bit === 1));
        button.setAttribute('aria-label', meanings ? label + ' lamp' : 'Weight ' + weight);
      });
      const weights = state.places.filter(place => place.bit).map(place => place.weight);
      panel.querySelector('[data-bit-reading]').textContent = meanings
        ? state.pattern + ' → ' + meanings[value]
        : (weights.length ? weights.join(' + ') : '0') + ' = ' + value;
    }

    buttons.forEach((button, index) => button.addEventListener('click', () => {
      value ^= 1 << (width - 1 - index);
      paint();
    }));
    panel.querySelector('[data-bit-reset]').addEventListener('click', () => { value = initial; paint(); });
    paint();
  }

  function negativeFrames(magnitude, check) {
    const [, positive, inverted, negative] = models.twosTrace(-magnitude, 4);
    const rows = [['Write +' + magnitude, positive], ['Invert all bits', inverted], ['Add 0001', negative]];
    const notes = [
      'Keep four bits. What will each bit become when you invert it?',
      'Every 0 became 1 and every 1 became 0. Add one in the rightmost column.',
      check,
    ];
    return notes.map((note, step) => ({
      html: table(['Make −' + magnitude, 'Bit 3', 'Bit 2', 'Bit 1', 'Bit 0'], rows.map(([action, state], i) =>
        [i === step ? '<strong>' + action + '</strong>' : action, ...(i <= step ? state.pattern : '····')])),
      note,
    }));
  }

  // The four-bit example fits on a projector. Each step highlights the current column.
  function columnFrames(a, b, operation, third = null) {
    const width = 4;
    const trace = models.arithmeticTrace(a, b, width, operation, false, third);
    const operands = third === null ? [a, b] : [a, b, third];
    return trace.map((state, index) => {
      const labels = ['8', '4', '2', '1'];
      const cells = pattern => Array.from(pattern, (digit, i) =>
        i === state.focus ? '<strong style="text-decoration:underline">' + digit + '</strong>' : digit);
      const rows = operands.map((value, i) =>
        [(i === 0 ? '' : operation === '+' ? '+ ' : '− ') + value, ...cells(state.patterns[i])]);
      const working = labels.map((_, place) => {
        const step = width - place;
        if (step > index) return '·';
        return operation === '+' ? trace[step].carry : trace[step].borrow;
      });
      rows.push([operation === '+' ? 'Carry out' : 'Borrow out', ...working], ['Result', ...cells(state.partial)]);
      let note;
      if (index === 0) {
        note = 'Start in the units column on the right. Predict its result bit.';
      } else if (index === trace.length - 1) {
        note = operands.join(operation === '+' ? ' + ' : ' − ') + ' = ' + state.exact +
          '. Read the completed result from left to right.';
      } else {
        const focus = state.focus;
        const first = Number(state.patterns[0][focus]), second = Number(state.patterns[1][focus]);
        const result = state.partial[focus];
        if (operation === '+') {
          const incoming = trace[index - 1].carry || 0;
          const digits = state.patterns.map(pattern => Number(pattern[focus]));
          const total = digits.reduce((sum, digit) => sum + digit, incoming);
          note = labels[focus] + 's column: ' + digits.join(' + ') + ' + carry ' + incoming +
            ' = ' + total + '. Write ' + result + ' and carry ' + state.carry + '.';
        } else {
          const incoming = trace[index - 1].borrow || 0;
          const available = first + 2 * state.borrow;
          const borrowing = state.borrow ? 'Borrow from the ' + labels[focus - 1] + 's column. This gives ' + first + ' + 2 = ' + available + '. ' : '';
          const repayment = incoming ? 'The column on the right borrowed 1 here. ' : '';
          note = labels[focus] + 's column: ' + borrowing + repayment +
            available + ' − ' + second + ' − previous borrow ' + incoming + ' = ' + result + '.';
        }
      }
      return { html: table(['Place', ...labels], rows), note };
    });
  }

  const slides = [
    {
      id: 'two-lamps', unit: 1, title: 'Bits and binary states',
      lines: ['A building alarm uses two lamps to send four agreed messages to the caretaker. Each lamp gives one bit, 0 for off or 1 for on.',
        'Tap either lamp. Which pair tells the caretaker to check the door?'],
      visual: bitPanel(2),
      mount(root) { wireBits(root, 2, 0, ['All clear', 'Door open', 'Leak detected', 'Power fault']); },
    },
    {
      id: 'count-patterns', unit: 1, title: 'Counting binary patterns',
      lines: ['Put 0 or 1 in front of each old pattern. Every old pattern now has two versions.',
        'If counting starts at zero, the largest unsigned value is one less than the number of patterns.'],
      frames: [
        { html: formula('0 &nbsp; 1'), note: 'One bit gives two possible patterns.' },
        { html: flow(card('Start with 0', '00 · 01'), card('Start with 1', '10 · 11')), note: 'Now use the patterns for unsigned numbers (zero and positive integers). 00 → 0, 01 → 1, 10 → 2, 11 → 3. Four patterns, largest value 3.' },
        { html: table(['Width', 'Patterns', 'Unsigned range'], [
          ['4 bits · one nibble', '2⁴ = 16', '0 to 15'],
          ['8 bits · one byte', '2⁸ = 256', '0 to 255'],
          ['n bits', '2ⁿ', '0 to 2ⁿ − 1'],
        ]), note: 'A byte holds one of 256 patterns at a time. A sensor sends 10 bits. How many patterns can it send? What is its largest unsigned reading?' },
      ],
    },
    {
      id: 'minimum-width', unit: 1, title: 'Minimum bit width',
      lines: ['Each locker needs its own code. Choose the smallest width that meets the requirement.'],
      frames: [
        { html: table(['Locker', '0', '1', '2', '3'], [['Two-bit code', '00', '01', '10', '11']]),
          note: 'Four codes cover four lockers. Five bits give 32 codes. Are they enough for lockers numbered 0 to 32?' },
        { html: table(['Numbers', 'Labels needed', 'Minimum width'], [
          ['0 to 31', '32', '5 bits (32 codes)'], ['0 to 32', '33', '6 bits (64 codes)']
        ]), note: 'Count zero too. The last locker needs one more code.' },
        { html: formula('A sensor reports one of 17 states.'), note: 'Choose the smallest width. Show why one fewer bit would fail.' },
        { html: formula('2⁴ = 16 < 17 ≤ 32 = 2⁵'), note: 'Four bits leave one state without a code. Five bits provide a different pattern for every state.' },
      ],
    },
    {
      id: 'size-units', unit: 1, title: 'Binary and decimal storage units',
      lines: ['A lower-case b means bit. A capital B means byte: 1 B = 8 b.',
        'Use the prefix to convert each size to the same unit before comparing.'],
      visual: table(['Decimal · steps of 1000', 'Binary · steps of 1024'], [
        ['kilo · 1 kB = 10³ B', 'kibi · 1 KiB = 2¹⁰ B'],
        ['mega · 1 MB = 10⁶ B', 'mebi · 1 MiB = 2²⁰ B'],
        ['giga · 1 GB = 10⁹ B', 'gibi · 1 GiB = 2³⁰ B'],
        ['tera · 1 TB = 10¹² B', 'tebi · 1 TiB = 2⁴⁰ B'],
      ]),
    },
    {
      id: 'compare-file-labels', unit: 1, title: 'Converting and comparing file sizes',
      lines: ['A logger has 1.5 MB left. A download is labelled 1500 KiB. Compare the sizes in bytes.'],
      frames: [
        { html: flow(card('Allowance', '1.5 × 1000 kB'), card('Download', '1500 × 1024 B')), note: 'The labels both lead to 1500. Are those 1500 units the same size?' },
        { html: flow(card('Allowance', '1,500,000 B'), card('Download', '1,536,000 B')), note: 'The download exceeds the allowance by 36,000 B. The prefix determines the multiplier.' },
        { html: formula('A different download is 2,560 KiB. How many MiB is that?'), note: 'Predict whether the number on the label will increase or decrease.' },
        { html: formula('2,560 KiB ÷ 1,024 = 2.5 MiB'), note: 'A MiB is a larger unit. The same download needs fewer of those units.' },
      ],
    },
    {
      id: 'storage-units-summary', unit: 1, title: 'Storage units: bits, bytes and prefixes',
      lines: ['Convert both quantities to the same unit before comparing them. For example, 8 kB = 8000 B and 8 KiB = 8192 B.'],
      visual: table(['Quantity', 'Rule'], [
        ['Bit patterns', 'n bits give 2ⁿ patterns. For N different labels, choose the smallest n with 2ⁿ ≥ N.'],
        ['Bits and bytes', '1 B = 8 bits. Multiply bytes by 8 to get bits. Divide bits by 8 to get bytes.'],
      ]) + table(['One step', 'Decimal prefixes', 'Binary prefixes'], [
        ['Small to large', 'B, kB, MB, GB, TB', 'B, KiB, MiB, GiB, TiB'],
        ['To a larger unit', '÷ 1000', '÷ 1024'],
        ['To a smaller unit', '× 1000', '× 1024'],
      ]),
    },
    {
      id: 'capacity-check', unit: 1, title: 'Calculating storage capacity',
      lines: ['A recorder has 2 KiB free. Each record takes 680 B. Ignore other storage costs.'],
      frames: [
        { html: flow(card('Free space', '2 KiB'), card('To store', '3 × 680 B')), note: 'Predict yes or no. Which quantity needs converting?' },
        { html: flow(card('Available', '2048 B'), card('Required', '2040 B')), note: '2 × 1024 = 2048 bytes. Three records require 2040 bytes.' },
        { html: formula('2048 B − 2040 B = 8 B'), note: 'All three fit, with eight bytes to spare.' },
      ],
    },
    {
      id: 'capacity-paper', unit: 1, title: 'Paper practice · File sizes', paper: 'E001',
      points: ['Tick only 3300 kibibytes. [1]'],
      sample: 'Tick 3300 kibibytes.',
    },
    {
      id: 'binary-weights', unit: 2, title: 'Binary place values',
      lines: ['Denary uses powers of ten. In binary, each place moving left is worth twice the place on its right.',
        'Start with 37. Predict the new value if you switch on the 16s bit, then test it.',
        'Two choices per bit give 2ⁿ patterns for n bits. Switch all eight on to check the largest unsigned byte: 255.'],
      visual: bitPanel(8), mount(root) { wireBits(root, 8, 37); },
    },
    {
      id: 'build-numeral', unit: 2, title: 'Denary to binary conversion',
      lines: ['Start with the largest weight that fits. Subtract it and repeat with the remainder.'],
      frames: [
        { html: table(['128', '64', '32', '16', '8', '4', '2', '1'], [['0', '1', '·', '·', '·', '·', '·', '·']]), note: '74 − 64 = 10. Which weights can make 10?' },
        { html: table(['128', '64', '32', '16', '8', '4', '2', '1'], [['0', '1', '0', '0', '1', '0', '1', '0']]), note: '10 = 8 + 2. Use zero for every unused weight.' },
        { html: formula('01001010₂ = 64 + 8 + 2 = 74₁₀'), note: 'The small subscripts label the base. Read the same value in binary (base 2) and denary (base 10).' },
      ],
    },
    {
      id: 'hex-places', unit: 2, title: 'Hexadecimal memory addresses',
      lines: ['A memory address identifies a location. An engineer needs to copy its bits accurately.'],
      frames: [
        { html: formula('1101011000100111'), note: 'Copy this address. How could you make the groups easier to check?' },
        { html: flow(card('Group 1', '1101'), card('Group 2', '0110'), card('Group 3', '0010'), card('Group 4', '0111')), note: 'Four bits have 16 possible patterns. With one symbol for each pattern, this address could take just four symbols.' },
      ],
    },
    {
      id: 'hex-digits', unit: 2, title: 'Counting in hexadecimal',
      lines: ['Hexadecimal (hex) uses sixteen digits. The first ten are 0 to 9.'],
      frames: [
        { html: flow(card('9 in binary', '1001'), card('Next pattern', '1010')), note: 'The next pattern is worth 8 + 2 = 10. Which single digit could name that value?' },
        { html: table(['Denary', '10', '11', '12', '13', '14', '15'], [['Hex', 'A', 'B', 'C', 'D', 'E', 'F']]), note: 'A to F are six single digits. Each names one of the six values left after 9.' },
        { html: flow(card('Last one-digit value', 'F₁₆ = 15'), card('One more', '10₁₆ = 16')), note: 'After F, write 0 in the units place and carry 1 into the sixteens place: one sixteen and zero units.' },
      ],
    },
    {
      id: 'hex-address', unit: 2, title: 'Binary and hexadecimal conversion',
      lines: ['Working from the right, split the binary address into groups of four. Keep all four positions when expanding each hex digit back into bits.'],
      frames: [
        { html: formula('1101 · 0110 · 0010 · 0111'), note: 'Use the 8, 4, 2, 1 weights in each group. The first group is worth 13. Which hex digit is that?' },
        { html: table(['Binary', '1101', '0110', '0010', '0111'], [['Denary', '13', '6', '2', '7'], ['Hex', 'D', '6', '2', '7']]), note: 'The engineer writes D627. Four hex digits preserve all sixteen bits and are quicker to copy.' },
        { html: formula('3C₁₆ → 0011 1100₂'), note: 'Check the reverse direction. 3 needs 0011 and C means 12, giving 1100. Leading zeroes keep the two groups aligned.' },
      ],
    },
    {
      id: 'hex-weights', unit: 2, title: 'Hexadecimal and denary conversion',
      lines: ['In denary, place weights grow by ten. In hexadecimal they grow by sixteen: 1, 16, 256, … from right to left.'],
      frames: [
        { html: table(['256s', '16s', '1s'], [['2', 'D', '3']]), note: 'Read 2D3₁₆. What does the D contribute in this position?' },
        { html: formula('2 × 256 + 13 × 16 + 3 = 723'), note: 'D contributes 208. The same value is 723 in denary.' },
        { html: table(['Divide by 16', 'Quotient', 'Remainder'], [['723 ÷ 16', '45', '3'], ['45 ÷ 16', '2', '13 = D'], ['2 ÷ 16', '0', '2']]), note: '723 = 45 × 16 + 3, so 3 goes in the units place. Now 45 = 2 × 16 + 13, so D goes in the sixteens place. Read the remainders from bottom to top to get 2D3.' },
      ],
    },
    {
      id: 'hex-zero-check', unit: 2, title: 'Zeros in hexadecimal addresses',
      lines: ['A technician copies 40B₁₆ as 4B₁₆. Decide on paper whether the middle zero can be left out.'],
      frames: [
        { html: flow(card('Original', '40B₁₆'), card('Copied', '4B₁₆')), note: 'Write each label in binary and denary. Explain what happens to the weight of the 4.' },
        { html: table(['Label', 'Binary groups', 'Denary address'], [['40B₁₆', '0100 0000 1011', '4 × 256 + 11 = 1035'], ['4B₁₆', '0100 1011', '4 × 16 + 11 = 75']]), note: 'The zero holds the sixteens place. Removing it moves 4 from the 256s place to the 16s place and selects a different location.' },
      ],
    },
    {
      id: 'hex-colour-values', unit: 2, title: 'Hexadecimal RGB colour values',
      lines: ['A colour editor shows three bytes as six hex digits. Each pair gives the intensity of one channel: red, green or blue.'],
      frames: [
        { html: '<div class="rgb-pair">' + rgbPair('A0', true) + '</div>',
          note: 'Which byte must change to switch off green? Predict its new value.' },
        { html: '<div class="rgb-pair">' + rgbPair('A0') + rgbPair('00') + '</div>',
          note: 'Only the middle byte changes. A0 becomes 00. Red and blue stay the same.' },
      ],
    },
    {
      id: 'bcd-pairs', unit: 2, title: 'Binary coded decimal (BCD)',
      lines: ['Binary Coded Decimal (BCD) stores each decimal digit in its own four-bit group. Decide which reading rule the device uses.'],
      frames: [
        { html: formula('0010 0101'), note: 'One reader expects an unsigned number written in hex. Another expects two BCD digits. Which whole number will each reader report?' },
        { html: table(['Reader', 'Meaning of the two groups', 'Denary value'], [['Hex display', '25₁₆ = 2 sixteens + 5 units', '37'], ['BCD display', '2 tens + 5 units', '25']]), note: 'The bits stayed the same. The first group has a different place value under each reading rule.' },
        { html: flow(card('Encode digit 3', '0011'), card('Encode digit 2', '0010')), note: 'Encode the decimal reading 32 by encoding its digits separately: 0011 0010. To decode, translate each group back into one digit, in order.' },
      ],
    },
    {
      id: 'bcd-validity', unit: 2, title: 'Valid and invalid BCD digits',
      lines: ['Every basic BCD group represents one decimal digit from 0 to 9.'],
      frames: [
        { html: formula('0001 1010'), note: 'Try reading it as hex, then as BCD. Which reader must report an invalid digit?' },
        { html: table(['Reader', 'Groups', 'Result'], [['Hex', '1 and A', '1A₁₆ = 26'], ['BCD', '1 and a group worth ten', 'Invalid digit']]), note: '1010 has no single decimal digit. Basic BCD leaves all six groups from 1010 to 1111 unused.' },
      ],
    },
    {
      id: 'digits-transfer', unit: 2, title: 'Transfer task · Reading a byte',
      task: { prompt: 'A record contains 0101 0001. Its specification says BCD. Write the two digits stored. A technician reads the same bits as one unsigned binary number. Give that value and explain the difference.', marks: 3,
        points: ['Decode the BCD groups separately to give 51.', 'The unsigned binary value is 81.', 'BCD groups encode decimal digits, while unsigned place values apply across the whole byte.'],
        sample: 'The record stores 51: 0101 is 5 and 0001 is 1. As one unsigned byte it is 64 + 16 + 1 = 81. Only the BCD rule restarts the digit weights at the second group.' },
    },
    {
      id: 'bcd-counter', unit: 2, title: 'BCD display digits and decoders',
      lines: ['This counter has two decimal display positions. Each position has a decoder that turns its four-bit BCD group into a visible digit.'],
      frames: [
        { html: counterDisplay('09'), note: 'The counter reads 09. When one more item passes, predict the new code at each position.' },
        { html: counterDisplay('10'), note: 'At 10, the tens group changes from 0000 to 0001 and the ones group changes from 1001 to 0000. Each decoder receives the code for its own digit.' },
      ],
    },
    {
      id: 'bcd-counter-test', unit: 2, title: 'BCD counter',
      lines: ['Predict which four-bit group will change from 38 to 39. Press Count +1 and check the two groups.',
        'Before counting again, predict what will happen at 40.'],
      visual: '<div aria-live="polite" data-counter-display></div><div class="frame-tools">' +
        '<button type="button" data-count-up>Count +1</button><button type="button" data-count-reset>Reset to 38</button></div>',
      mount: mountCounter,
    },
    {
      id: 'bcd-money', unit: 2, title: 'BCD for decimal currency amounts',
      lines: ['A till stores prices in decimal digits with two places for cents. A discount is $0.10.'],
      frames: [
        { html: table(['Dollars', 'Tenths of a dollar', 'Hundredths of a dollar'], [['0 → 0000', '1 → 0001', '0 → 0000']]), note: 'The till knows where the decimal point goes. If it applies the discount three times, what decimal digits should appear?' },
        { html: formula('3 × $0.10 = $0.30 → 0000 &nbsp; 0011 &nbsp; 0000') +
            '<p>Binary places after the point mean ½, ¼, ⅛ and so on. Double the fraction. Write the whole part as a bit. Double only the remaining fraction next.</p>' +
            table(['Fraction', '0.1', '0.2', '0.4', '0.8', '0.6'], [
              ['× 2', '0.2', '0.4', '0.8', '1.6', '1.2'],
              ['Bit', '0', '0', '0', '1', '1']
            ]),
          note: 'The fraction 0.2 returns, so 0011 repeats. One tenth is 0.000110011…₂. Fixed binary places require rounding. BCD digits or whole cents store $0.10 exactly.' },
      ],
    },
    {
      id: 'bcd-application', unit: 2, title: 'BCD in displays, clocks and barcode systems',
      lines: ['A counter sends one digit to each display. Some computer clocks also store time as BCD. Startup software (BIOS) can read 0010 0011 as hour 23 by decoding the two groups.'],
      frames: [
        { html: table(['Count', 'Tens input', 'Ones input'], [['38', '0011', '1000'], ['39', '0011', '1001']]), note: 'At 38 → 39, one group stays the same. What can the controller send to each decoder?' },
        { html: counterDisplay('39'), note: 'The controller sends one group to each decoder. A barcode reader can also store the decimal digits it reads as BCD. How would it keep both digits of item 07?' },
      ],
    },
    {
      id: 'number-applications-summary', unit: 2, title: 'Uses of hexadecimal and BCD',
      visual: table(['Application', 'Why the representation suits it'], [
        ['Memory address in hex', 'One hex digit represents four bits, so a long address is shorter to read and copy.'],
        ['RGB colour in hex', 'Each pair of hex digits represents one colour channel, so a designer can edit one channel independently.'],
        ['Display or clock in BCD', 'One four-bit group per digit lets a controller read the tens and units of a count or time separately.'],
        ['Barcode data in BCD', 'Store 07 as 0000 0111. Converting each group back to a digit preserves the leading zero.'],
        ['Currency amount in BCD', 'A till stores decimal digits exactly, avoiding rounding $0.10 to a nearby binary fraction.'],
      ]),
      lines: ['A parcel reader sends three decimal digits, 042. Write the BCD groups. Why keep the first group?'],
    },
    {
      id: 'device-choice-transfer', unit: 2, title: 'Transfer task · Sensor and printer data',
      task: { prompt: 'Each device has one byte per reading. A particle sensor must store any whole count from 0 to 186. A label printer accepts two separate four-bit decimal digit inputs and must print 46. Choose unsigned binary or basic BCD for each. Prove the sensor can fit its largest count and give the groups for the printer.', marks: 4,
        points: ['Choose unsigned binary for the sensor.', 'One unsigned byte holds 0 to 255, including 186. Three BCD digits for 186 would need 12 bits.', 'Choose BCD for the printer so each input receives the code for its own decimal digit.', 'For 46, send 0100 to the tens input and 0110 to the ones input.'],
        sample: 'Use unsigned binary for the sensor: one byte can store 186, while BCD would need three four-bit groups. Use BCD for the printer because it accepts one group per digit. Send 0100 for 4 and 0110 for 6.' },
    },
    {
      id: 'ones-complement', unit: 2, title: 'One’s complement',
      lines: ['Unsigned values 0 to 15 use all sixteen patterns. To store negative temperatures in four bits, the receiver needs a signed reading rule.'],
      frames: [
        { html: flow(card('One’s complement: +6', '0110'), card('One’s complement: −6', '?')), note: 'In one’s complement, a positive value begins with 0. Make its negative by swapping every 0 and 1. Try it on paper.' },
        { html: flow(card('4-bit +6', '0110'), card('Invert every bit', '1001')), note: '1001 represents −6. To decode its magnitude, invert all four bits again. Unsigned, the same 1001 would mean 9.' },
        { html: flow(card('Positive zero', '0000'), card('Negative zero', '1111')), note: 'Inverting zero produces a second code for zero. The remaining fourteen patterns give seven positive and seven negative values.' },
        { html: formula('8-bit +18: 00010010 → −18: 11101101'), note: 'Fix the width before inverting. The extra leading zeroes of +18 become leading ones in its negative.' },
      ],
    },
    {
      id: 'mixed-base-paper', unit: 2, title: 'Paper practice · Number representations', paper: 'E002',
      points: ['(a) Give 2¹⁶ or 65,536 patterns. [1]',
        '(b) Show +120 as 01111000. [1]', '(b) Give 10000111 for −120. [1]',
        '(c) Show hex place values, or convert A04 to 1010 0000 0100 in binary. [1]',
        '(c) Give 2564 in denary. [1]'],
      sample: '(a) 2¹⁶ = 65,536.\n(b) +120 = 01111000. Inverting the eight bits gives 10000111.\n(c) A04₁₆ = 10 × 256 + 0 × 16 + 4 = 2564.',
    },
    {
      id: 'twos-wrap', unit: 2, title: 'Two’s complement and fixed-width addition',
      lines: ['Can an ordinary adder give 3 + (−3) = 0? Find a code that leaves 0000 when added to 0011. Try 15 + 1. Two ones in one column make one unit in the column to its left. Carry that unit and write what remains. Keep four bits.'],
      frames: [
        ...columnFrames(15, 1, '+').slice(0, -1),
        { html: '<div class="register-boundary"><span>Carry out<b>1</b></span><span>Four stored bits<b>0 0 0 0</b></span></div>',
          note: '1111 + 0001 gives 1 0000. The carry lies outside the register. The counter reads zero again.' },
        { html: fourBitDial('Start at 0011 (3). How far to the next 0000?'), note: 'Point to 3. Count each move clockwise until you reach 0. How many more moves complete the turn?' },
        { html: fourBitDial('16 − 3 = 13 → 1101'), note: 'Starting at 3, thirteen more moves bring the counter to 0. Try 1101 as the code for −3.' },
      ],
    },
    {
      id: 'twos-same-adder', unit: 2, title: 'Adding negative numbers in two’s complement',
      lines: ['Use the same four-bit addition in both trials. Keep the four rightmost bits.'],
      frames: [
        { html: formula('0011 + 1101 = 1 0000 → 0000'), note: '3 + 13 = 16. Keeping four bits gives 0, just as +3 plus −3 should. Now start at +5 instead.' },
        { html: formula('0101 + 1101 = ?'), note: 'Predict the result: 5 + 13 = 18. How far past 16 is that?' },
        { html: formula('0101 + 1101 = 1 0010 → 0010'), note: 'Eighteen leaves 2 after one full turn. Reading 1101 as −3 makes this same bit addition give 5 + (−3) = 2.' },
      ],
    },
    {
      id: 'twos-build-rule', unit: 2, title: 'Encoding a negative number in two’s complement',
      lines: ['Two’s complement chooses the code that cancels a positive number in fixed-width addition. At four bits the target is one full turn, 16.'],
      frames: [
        { html: formula('To cancel +3, find 16 − 3.'), note: 'An all-ones pattern is 1111, worth 15. Predict 15 − 3 first.' },
        { html: formula('1111 − 0011 = 1100'), note: 'Subtracting each bit from 1 flips it. This gives 15 − 3 = 12, one short of the code we need.' },
        { html: formula('1100 + 0001 = 1101'), note: 'Adding that last 1 gives 16 − 3 = 13. The rule “invert and add one” constructs the code for −3.' },
        ...negativeFrames(6, 'The code for −6 is 1010. Check the low four bits of 0110 + 1010. Since 6 + 10 = 16, they are all zero.'),
      ],
    },
    {
      id: 'twos-weight', unit: 2, title: 'Two’s complement place values',
      lines: ['In four-bit two’s complement, a leading 1 means the pattern is in the negative half of the cycle. Subtract one turn (16) from its unsigned value.'],
      frames: [
        { html: formula('1101 → 13 − 16 = −3'), note: 'The leading 1 used to contribute +8. Subtracting 16 changes that contribution to −8; the other weights stay positive.' },
        { html: table(['−8', '4', '2', '1'], [['1', '1', '0', '1']]), note: 'Read 1101 directly: −8 + 4 + 1 = −3. Read 1010 the same way and check it against the previous slide.' },
        { html: formula('11110100 → −128 + 64 + 32 + 16 + 4 = −12'), note: 'Alternatively, for a negative pattern, invert all bits and add 1 to find the magnitude. Here 00001011 + 1 = 00001100 gives 12. Restore the minus sign. Check 11111001 both ways.' },
        { html: table(['Same integer', '4 bits', '8 bits', '12 bits'], [['−6', '1010', '1111 1010', '1111 1111 1010'], ['+6', '0110', '0000 0110', '0000 0000 0110']]), note: 'To widen a two’s complement number, copy its sign bit into the new positions. Check the 8-bit negative row: −128 + 64 + 32 + 16 + 8 + 2 = −6. Padding it with zeroes would give +10.' },
      ],
    },
    {
      id: 'signed-paper', unit: 2, title: 'Paper practice · Signed binary conversion', paper: 'E003',
      points: ['Use one method: treat the leading bit as −128, or invert all eight bits and add 1. [1]',
        'Continue your method: add the other set-bit weights, or show how to convert the inverted-and-incremented magnitude to denary. [1]',
        'Give the value −97. [1]'],
      sample: 'The leftmost 1 has weight −128. Add the positive weights of the other 1 bits: −128 + 16 + 8 + 4 + 2 + 1 = −97.',
    },
    {
      id: 'signed-ranges', unit: 2, title: 'One’s and two’s complement ranges',
      lines: ['Use four bits for both rules. Predict how each receiver reads 1111 and 1000.'],
      frames: [
        { html: table(['Pattern', 'One’s complement', 'Two’s complement'], [['1111', 'Invert to 0000: −0', '?'], ['1000', 'Invert to 0111: −7', '?']]), note: 'For two’s complement, use the weights −8, 4, 2 and 1.' },
        { html: table(['Pattern', 'One’s complement', 'Two’s complement'], [['1111', '−0', '−8 + 4 + 2 + 1 = −1'], ['1000', '−7', '−8']]), note: 'Two’s complement gives zero a single pattern, 0000. Its four-bit range is −8 to +7; one’s complement covers −7 to +7.' },
        { html: formula('One extra bit doubles the leading place weight.'), note: 'To find the two’s complement limits at a new width, set only the sign bit for the minimum. For the maximum, clear the sign bit and set every other bit.' },
      ],
    },
    {
      id: 'integer-representations-summary', unit: 2, title: 'Number representations compared',
      lines: ['1001 0010 is unsigned 146, BCD 92 or two’s complement −110.'],
      visual: table(['Representation', 'Conversion rule'], [
        ['Unsigned binary', 'Add the weights of the 1 bits. To encode, select weights that sum to the value.'],
        ['Hexadecimal', 'One hex digit maps to four bits. Place weights from the right are 1, 16, 256, …'],
        ['BCD', 'Encode each decimal digit in four bits, from 0000 to 1001.'],
        ['One’s complement', 'At a fixed width, invert every bit to change the sign.'],
        ['Two’s complement', 'Invert a positive value and add 1 to negate it. To decode, use a negative leftmost weight.'],
      ]),
    },
    {
      id: 'signed-range-transfer', unit: 2, title: 'Transfer task · Sensor range',
      task: { prompt: 'A five-bit sensor must record every integer from −16 to +15. Choose one’s or two’s complement and justify your choice. Encode −16, then explain what the same pattern means in the other representation.', marks: 3,
        points: ['Choose two’s complement: its five-bit range reaches −16, while one’s complement stops at −15.', 'Encode −16 as 10000.', 'In one’s complement, invert 10000 to get 01111. The pattern means −15.'],
        sample: 'Use two’s complement: five bits cover −16 to +15. One’s complement only covers −15 to +15. The code 10000 has weight −16 in two’s complement. In one’s complement, inverting it gives 01111, so it means −15.' },
    },
    {
      id: 'binary-add', unit: 3, title: 'Binary addition and carries',
      lines: ['Work from right to left. Include the incoming carry in the column total.',
        'A total of 2 writes 0 and carries 1. A total of 3 writes 1 and carries 1.'],
      frames: columnFrames(5, 3, '+'),
    },
    {
      id: 'binary-borrow', unit: 3, title: 'Binary subtraction and borrowing',
      lines: ['Subtract right to left. A unit borrowed from the next column is worth two here.',
        'Track the borrow into the next column, even when that column starts at zero.'],
      frames: columnFrames(12, 5, '-'),
    },
    {
      id: 'signed-operation', unit: 3, title: 'Two’s complement subtraction',
      lines: ['Write both operands at the same width. For a − b, negate b by inverting its bits and adding one.',
        'Add the patterns. Decode the retained bits using the stated representation.'],
      frames: [
        { html: flow(card('First value', '3 = 0011'), card('Subtract', '5 = 0101')), note: 'Use four-bit two’s complement. What pattern represents −5?' },
        ...negativeFrames(5, 'The rightmost 0 becomes 1. The result 1011 represents −5. Add it to 0011.'),
        { html: formula('0011 + 1011 = 1110'), note: 'Read 1110 using signed weights: −8 + 4 + 2 = −2. This agrees with 3 − 5.' },
        { html: formula('+2 − (−4) &emsp; 0010 − 1100'), note: 'Now the subtracted value is already negative. Which pattern must you add to 0010 to reverse a decrease of four?' },
        { html: formula('Negate 1100 → 0100 &emsp; 0010 + 0100 = 0110'), note: 'Subtracting −4 adds +4. The retained bits mean +6, which fits the four-bit signed range.' },
      ],
    },
    {
      id: 'subtract-paper', unit: 3, title: 'Paper practice · Binary subtraction', paper: 'E004',
      points: ['Convert both operands: 100 = 01100100 and 10 = 00001010. [1]',
        'Show direct binary subtraction, or form −10 in two’s complement and add it. [1]',
        'Give the result 01011010. [1]'],
      sample: '100 = 01100100 and 10 = 00001010. Invert 00001010 and add 1 to give 11110110. Add 01100100 + 11110110 = 1 01011010. The eight-bit answer is 01011010.',
    },
    {
      id: 'subtract-transfer', unit: 3, title: 'Transfer task · Temperature correction',
      task: { prompt: 'A temperature is −3 °C. Subtract a correction of −7 °C. Use four-bit two’s complement and show the binary addition used for the subtraction. Give the corrected temperature.', marks: 3,
        points: ['Encode −3 as 1101 and −7 as 1001.', 'For subtraction, negate 1001 to obtain 0111 and add it to 1101.', 'Keep 0100, giving +4 °C.'],
        sample: '−3 is 1101 and −7 is 1001. Subtracting −7 means adding 0111. 1101 + 0111 = 1 0100. The retained bits are 0100, so the temperature is +4 °C.' },
    },
    {
      id: 'overflow-ranges', unit: 3, title: 'Unsigned and signed overflow',
      lines: ['Overflow occurs when the exact result is outside the range of the available bits.',
        'Interpret the same four bits using two different rules. Does a carry out always tell the whole story?'],
      frames: [
        { html: flow(card('Four unsigned bits', '0 to 15'), card('Four-bit two’s complement', '−8 to +7')), note: 'Try 0111 + 0001. Predict whether the exact sum fits each interpretation.' },
        { html: formula('0111 + 0001 = 1000'), note: 'Unsigned: 7 + 1 = 8 fits in 0 to 15. In two’s complement, +8 is outside −8 to +7. The bits 1000 mean −8.' },
        { html: formula('1111 + 0001 = 1 0000'), note: 'Unsigned: 15 + 1 overflows. In two’s complement, −1 + 1 = 0 fits despite the carry out.' },
      ],
    },
    {
      id: 'signed-limit', unit: 3, title: 'Overflow in a signed temperature reading',
      lines: ['A thermometer stores a temperature in four-bit two’s complement. It adds a correction of −2 °C to a reading of −7 °C.'],
      frames: [
        { html: formula('1001 + 1110 → keep four bits'), note: 'Predict the true temperature and the temperature the stored bits would display.' },
        { html: flow(card('True temperature', '−9 °C'), card('Stored bits', '1 0111 → 0111'), card('Display', '+7 °C')), note: 'The lowest four-bit reading is −8 °C. The exact sum is too low, so signed overflow gives a misleading positive display.' },
        { html: formula('Try a correction of −1 °C instead.'), note: 'Decide whether the carry or the range best predicts the display.' },
        { html: formula('1001 + 1111 = 1 1000 → −8 °C'), note: 'This time the exact sum fits. Both additions have a carry out, yet only the first overflows.' },
      ],
    },
    {
      id: 'three-readings', unit: 3, title: 'Binary addition with three operands',
      lines: ['Add three unsigned readings in four columns. Write the carry leaving each column under that column and include it in the next total.',
        'A column totalling four leaves a zero in place and sends two units to the next column.'],
      frames: columnFrames(7, 3, '+', 3),
    },
    {
      id: 'binary-arithmetic-summary', unit: 3, title: 'Binary arithmetic and overflow compared',
      lines: ['Overflow occurs when the exact result falls outside the range of the available bits.', 'Four-bit 1111 + 0001 gives a carry. Unsigned 15 + 1 overflows, but −1 + 1 fits in two’s complement. For the next question use unsigned eight-bit addition. Show the carries and check the range.'],
      visual: table(['Task', 'Method or test'], [
        ['Addition', 'Add right to left. Include the incoming carry, write the low bit and carry the rest.'],
        ['Subtraction', 'Borrow from the next column if needed. In two’s complement, subtract B by adding its negation.'],
        ['Unsigned overflow', 'The n-bit range is 0 to 2ⁿ − 1. A carry out in addition means the sum is too large.'],
        ['Signed overflow', 'Check both limits. The n-bit two’s complement range is −2ⁿ⁻¹ to +2ⁿ⁻¹ − 1.'],
      ]),
    },
    {
      id: 'addition-paper', unit: 3, title: 'Paper practice · Binary addition', paper: 'E005',
      points: ['Show the carried values clearly. [1]', 'Give 00011000 as the eight-bit result. [1]',
        'Clearly identify the extra leading 1 as overflow. [1]'],
      sample: 'From right to left, the carry out of each of the eight columns is 1. The full sum is 1 00011000. The retained eight bits are 00011000; the extra leading 1 is an unsigned overflow.',
    },
  ];

  window.s1NumberSlides = slides;
})();
