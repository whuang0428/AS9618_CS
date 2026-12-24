/* Classroom slides for character data, multimedia and compression. */
(() => {
  'use strict';

  const models = window.Section1Models;

  function grid(headers, rows) {
    const heading = headers.map(cell => `<th scope="col">${cell}</th>`).join('');
    const body = rows.map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('');
    return `<table><thead><tr>${heading}</tr></thead><tbody>${body}</tbody></table>`;
  }

  function formula(value) {
    return `<div class="formula">${value}</div>`;
  }

  function codeRow(values) {
    return `<div class="bit-row">${values.map(value => `<span class="bit">${value}</span>`).join('')}</div>`;
  }

  function pixels(rows, cellSize, label, { paper = '#f4f7f2', highlight = 0 } = {}) {
    const width = rows[0].length;
    const cells = rows.map((row, y) => [...row].map((value, x) =>
      `<rect x="${x}" y="${y}" width="1" height="1" fill="${value === '1' ? '#15675a' : paper}"/>`
    ).join('')).join('');
    return `<svg class="pixel-grid" role="img" aria-label="${label}" width="${width * cellSize}" viewBox="0 0 ${width} ${rows.length}">
      <g>${cells}</g>
      ${highlight ? `<rect class="pixel-selection" x="${2 * highlight}" y="${highlight}" width="${highlight}" height="${highlight}"/>` : ''}
    </svg>`;
  }

  function swatches(bitsPerPixel) {
    const pixelCount = 8;
    const levels = 2 ** bitsPerPixel;
    const cells = Array.from({ length: pixelCount }, (_, index) => {
      const level = Math.floor(index * levels / pixelCount);
      const grey = Math.round(255 * level / (levels - 1));
      const code = level.toString(2).padStart(bitsPerPixel, '0');
      return `<span><i aria-hidden="true" style="background:rgb(${grey},${grey},${grey})"></i><code>${code}</code></span>`;
    }).join('');
    return `<figure class="grey-strip"><figcaption>${bitsPerPixel} bits per pixel · ${pixelCount} pixels · ${levels} distinct shades shown</figcaption><div class="grey-pixels">${cells}</div></figure>`;
  }

  const button = (key, label) => `<button type="button" data-media-action="${key}">${label}</button>`;
  const chartLegend = '<span><b style="color:#15675a">━</b> Analogue</span><span><b style="color:#15675a">○</b> Reading</span><span><b style="color:#9e411e">━</b> Stored</span>';
  const wavePanel = `
    <div class="wave-settings"><label>Rate <select data-rate><option value="4">4 Hz</option><option value="8">8 Hz</option><option value="16">16 Hz</option></select></label>
    <label>Resolution <select data-depth><option value="2">2 bits</option><option value="3">3 bits</option></select></label>
    ${button('wave-reset', 'Reset')}</div>
    <canvas data-wave aria-label="One second of a model sound signal and its stored amplitude levels" role="img"></canvas>
    <div class="wave-key">${chartLegend}</div>
    <div style="text-align:center;font-variant-numeric:tabular-nums" data-wave-summary aria-live="polite"></div>`;

  function mountWave(root) {
    const rate = root.querySelector('[data-rate]');
    const depth = root.querySelector('[data-depth]');
    const canvas = root.querySelector('[data-wave]');
    const summary = root.querySelector('[data-wave-summary]');
    const pen = canvas.getContext('2d');
    const reference = models.samplingModel(64, 8).samples;
    function draw() {
      const width = canvas.clientWidth, height = canvas.clientHeight;
      if (!width || !height) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      pen.scale(dpr, dpr);
      const x = time => 34 + time * (width - 75);
      const y = amplitude => height - 26 - amplitude * (height - 52);
      const signal = models.samplingModel(Number(rate.value), Number(depth.value));
      const maxLevel = signal.levels - 1;
      pen.font = '13px monospace';
      pen.lineWidth = 1;
      pen.strokeStyle = '#b6c6be';
      for (let level = 0; level <= maxLevel; level++) {
        const row = y(level / maxLevel);
        pen.beginPath(); pen.moveTo(x(0), row); pen.lineTo(x(1), row); pen.stroke();
        pen.textAlign = 'right';
        pen.fillStyle = '#385448';
        pen.fillText(level === maxLevel ? '1' : level ? level + '/' + maxLevel : '0', x(0) - 8, row + 4);
        pen.textAlign = 'center';
        pen.fillStyle = '#813411';
        pen.fillText(models.binary(level, signal.depth), width - 18, row + 4);
      }
      // Each vertical guide denotes one sample. The next second starts at the right edge.
      pen.strokeStyle = '#8ca59b';
      pen.setLineDash([3, 4]);
      pen.beginPath();
      for (const { time } of signal.samples) {
        pen.moveTo(x(time), y(1));
        pen.lineTo(x(time), y(0) + 5);
      }
      pen.stroke();
      pen.setLineDash([]);
      pen.lineWidth = 3;
      pen.strokeStyle = '#15675a';
      pen.beginPath();
      reference.forEach((sample, i) => {
        if (i === 0) pen.moveTo(x(sample.time), y(sample.amplitude));
        else pen.lineTo(x(sample.time), y(sample.amplitude));
      });
      pen.lineTo(x(1), y(reference[0].amplitude));
      pen.stroke();
      signal.samples.forEach(sample => {
        const time = x(sample.time), input = y(sample.amplitude), stored = y(sample.quantized);
        const radius = Math.max(2, Math.min(3.5, Math.abs(input - stored) - 2.5));
        pen.strokeStyle = '#a24514';
        pen.lineWidth = 1.5;
        pen.beginPath(); pen.moveTo(time, input); pen.lineTo(time, stored); pen.stroke();
        pen.fillStyle = 'white';
        pen.strokeStyle = '#15675a';
        pen.beginPath(); pen.arc(time, input, radius, 0, Math.PI * 2); pen.fill(); pen.stroke();
        pen.fillStyle = '#9e411e';
        pen.fillRect(time - 5, stored - 1, 10, 2);
      });
      pen.font = '13px system-ui, sans-serif';
      pen.fillStyle = '#385448';
      pen.textAlign = 'left';
      pen.fillText('Amplitude', 0, 13);
      pen.textAlign = 'right';
      pen.fillText('Code', width - 2, 13);
      pen.textAlign = 'center';
      pen.fillText('Δt = ' + (1000 / signal.rate) + ' ms', x(0.5), 13);
      ['0 s', '¼ s', '½ s', '¾ s', '1 s'].forEach((label, i) => pen.fillText(label, x(i / 4), height - 5));
      summary.textContent = `1 s · ${signal.count} samples · ${signal.levels} amplitude levels · ${signal.bits} bits stored`;
      const captured = signal.samples.map(s => s.bits).join(', ');
      canvas.setAttribute('aria-label', `One second of a two-cycle signal. ${signal.rate} samples at ${signal.depth} bits each: ${captured}.`);
    }
    rate.addEventListener('change', draw);
    depth.addEventListener('change', draw);
    root.querySelector('[data-media-action="wave-reset"]').addEventListener('click', () => {
      rate.value = '4';
      depth.value = '2';
      draw();
    });
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }

  const rle = models.rleEncode('WWWWWWKKKWW', 3);
  const pair = (count, value) => `<span class="rle-pair">(${count}, ${value})</span>`;
  const pairs = log => log.runs.map(run => pair(run.count, run.symbol)).join(' ');

  // The bracket under a run occupies exactly the columns of its source values.
  function runDiagram(values, runs = [], { bitmap = false, hideLast = false } = {}) {
    const colour = symbol => symbol === 'G' ? 'green' : 'white';
    const row = bitmap
      ? pixels([[...values].map(v => v === 'G' ? '1' : '0').join('')], 35,
        'Pixels from left to right: ' + [...values].map(colour).join(', '), { paper: '#fff' })
      : [...values].map(v => `<span class="rle-value">${v}</span>`).join(' ');
    const groups = runs.map(({ count, symbol }, i) => {
      const label = hideLast && i === runs.length - 1 ? '?' : pair(count, bitmap ? colour(symbol) : symbol);
      return `<span class="rle-run" style="grid-column:span ${count}">${label}</span>`;
    }).join(' ');
    return `<div class="rle-diagram" style="--items:${values.length}">${row} ${groups}</div>`;
  }

  const pixelLog = models.rleEncode('GGGGWWGG', 8);
  const sampleRun = { count: 6, symbol: 12 };
  const sampleValues = Array(sampleRun.count).fill(sampleRun.symbol);
  const separated = models.rleEncode('AACA');
  const repeated = models.rleEncode('AAAA');
  function logComparison(reveal) {
    const size = log => `${log.runs.length} × ${log.countBits + log.symbolBits} = ${log.encodedBits} bits`;
    const header = log => [...log.text].join(' ');
    return '<div class="rle-comparison">' + grid(['Log', header(separated), header(repeated)], [
      ['Original', `${separated.originalBits} bits`, `${repeated.originalBits} bits`],
      ['Runs', pairs(separated), reveal ? pairs(repeated) : '?'],
      ['RLE size', size(separated), reveal ? size(repeated) : '?'],
    ]) + '</div>';
  }
  const busText = models.asciiEncode('M 7');
  const bitmap = models.bitmapModel(160, 96, 4);
  const characterSlides = [
    {
      id: 'characters-in-order', unit: 4, title: 'ASCII character encoding and decoding',
      lines: ['A bus controller and its display share a code table called ASCII (American Standard Code for Information Interchange).', 'A font supplies the visible shapes after the display decodes the text.'],
      visual: grid(['Character', 'Denary code', '7-bit ASCII'], busText.map(row => [row.char === ' ' ? 'Space' : row.char, row.decimal, row.bits])),
      frames: [
        {html: formula('M ␣ 7'), note: 'The middle character is a space. Use the table to write the three codes the controller must send.'},
        {html: codeRow(busText.map(row => row.bits)), note: 'Each character has a unique binary code. The controller stores the three codes in the order the characters appear.'},
        {html: codeRow([busText[2].bits, busText[1].bits, busText[0].bits]), note: 'The display now receives these groups. Decode them from left to right.'},
        {html: formula('7 ␣ M'), note: 'Read the same table backwards from code to character. Swapping the first and last groups changes the route label.'}
      ]
    },
    {
      id: 'character-set-width', unit: 4, title: 'Extended ASCII',
      lines: ['A ticket machine must print prices in euros. Its standard ASCII table includes digits and the dollar sign, but has no euro sign.', 'Windows-1252 and code page 437 are two different 8-bit extensions.'],
      frames: [
        {html: grid(['Width', 'Available patterns'], [['7 bits', '2⁷ = 128'], ['8 bits', '2⁸ = ?']]), note: 'How many extra code values are available if the printer keeps the original 128 assignments?'},
        {html: grid(['Byte', 'Windows-1252', 'Code page 437'], [['0100 0001', 'A', 'A'], ['1000 0000', '€', 'Ç']]), note: 'Eight bits give 256 values, including 128 extra ones. Predict what each printer displays for byte 1000 0000.'},
        {html: grid(['Printer setting', 'Received byte', 'Printed symbol'], [['Windows-1252', '1000 0000', '€'], ['Code page 437', '1000 0000', 'Ç']]), note: 'To print the euro price correctly, set the ticket machine and printer to the same extension. Changing the table can change the symbol even when every bit arrives.'}
      ]
    },
    {
      id: 'unicode-code-points', unit: 4, title: 'Unicode and UTF encodings',
      lines: ['A museum label needs Latin and Chinese text together. Its old 8-bit table contains A but has no entry for 水 (water).', 'Unicode assigns code points to characters across writing systems and to symbols such as emoji.'],
      frames: [
        {html: grid(['Character', 'Unicode code point', 'UTF-8 bytes (hex)'], [['A', 'U+0041', '41'], ['水 (water)', 'U+6C34', 'E6 B0 B4']]), note: 'U+ introduces a character number in hex. UTF-8 gives the bytes to store. For 水 the number is 6C34 and the bytes are E6 B0 B4. Count the bytes for A水.'},
        {html: '<table><caption>UTF-8 file · four byte positions</caption><thead><tr><th>Byte offset</th><th>0</th><th>1</th><th>2</th><th>3</th></tr></thead><tbody><tr><th>Hex byte</th><td>41</td><td>E6</td><td>B0</td><td>B4</td></tr><tr><th>Character</th><td>A</td><td colspan="3">水 (water) · three bytes</td></tr></tbody></table>', note: 'A uses one byte and 水 uses three. The encoding determines how a code point is written into a file.'},
        {html: grid(['Same code point', 'UTF-16', 'UTF-32'], [['水 (U+6C34)', '2 bytes (16 bits)', '4 bytes (32 bits)']]), note: 'A UTF-16 unit has 2¹⁶ possible bit patterns. One displayed symbol can use several code points. Its size depends on the encoding and the symbol.'}
      ]
    },
    {
      id: 'paper-character-data', unit: 4, paper: 'E006', title: 'Knowledge recall · Character sets',
      points: ['(b) Each character has a unique code. [1]', '(b) Replace the characters with their codes in the original order. [1]', '(c) Compare width: standard ASCII uses 7 bits (extended ASCII uses 8). Unicode encodings can use more. [1]', '(c) Compare range: Unicode covers more characters, including more writing systems. [1]'],
      sample: '(b) Each character has its own unique ASCII code. Replace the file-name characters with their codes in order. (c) Standard ASCII uses seven bits; a Unicode encoding can use more. Unicode includes many more characters and writing systems.'
    },
    {
      id: 'character-code-conversions', unit: 4, title: 'Converting character codes between number systems',
      lines: ['A display manual gives Q the denary code 81. Use that value to write an eight-bit byte and a hex code.', 'Keep the character fixed as you change how its number is written.'],
      frames: [
        {html: grid(['Character', 'Denary', 'Byte', 'Hex'], [['Q', '81', '?', '?']]), note: 'Choose the binary weights that add to 81. Keep the leading zero so the byte has eight bits.'},
        {html: grid(['Place in the byte', 'High nibble', 'Low nibble'], [['Bits of 81', '0101', '0001'], ['Denary contribution', '64 + 16', '1'], ['Hex digit', '5', '1']]), note: 'Read each four-bit group as one hex digit. In reverse, 5 × 16 + 1 recovers 81.'},
        {html: grid(['Instruction', 'Input', 'Output'], [['Write the code in hex', '81', '51₁₆'], ['Write the code in BCD', 'digits 8 and 1', '?']]), note: 'If the manual requests BCD instead, what must you do with the two denary digits?'},
        {html: grid(['Representation of code 81', 'First four bits', 'Last four bits'], [['Ordinary binary', '0101', '0001'], ['BCD · digits 8 and 1', '1000', '0001']]), note: 'Encode 8 and 1 separately for BCD. The ordinary eight-bit binary representation of value 81 is 0101 0001.'}
      ]
    },
    {
      id: 'read-a-code-point', unit: 4, title: 'Reading Unicode code points',
      lines: ['One manual prints the check mark as U+2713. In a Unicode code point, the digits after U+ are hexadecimal.', 'A second manual identifies the symbol by its denary code. Predict which entry matches.'],
      frames: [
        {html: grid(['Manual', 'Entry'], [['Hex code point', 'U+2713'], ['Denary candidates', '2713 or 10003']]), note: 'The 2 counts groups of 16³. Use all four place values.'},
        {html: formula('2 × 4096 + 7 × 256 + 1 × 16 + 3 = 10,003'), note: 'Both U+2713 and denary 10003 identify the check mark. How would you recognise that value in a binary code table?'},
        {html: formula('0010 0111 0001 0011 → 2713₁₆'), note: 'Regroup the bits into fours to recover the hex code point, then check the denary value.'}
      ]
    },
    {
      id: 'character-field', unit: 4, title: 'Character encodings and byte limits',
      lines: ['A luggage tag can store two bytes for a two-letter name. Its reader and writer support Windows-1252 and UTF-8.', 'Count stored bytes and check that every required character is in the chosen table.'],
      visual: grid(['Character', 'Windows-1252', 'UTF-8'], [['Z', '5A', '5A'], ['é', 'E9', 'C3 A9']]),
      frames: [
        {html: formula('Name: Zé &emsp; Space: 2 bytes'), note: 'Write the byte sequence in each format. Which can the reader recover from the available field?'},
        {html: formula('Windows-1252: 5A E9 &emsp; UTF-8: 5A C3 A9'), note: 'Both formats contain these two letters. Windows-1252 fits in two bytes, while UTF-8 needs three for this name.'}
      ]
    },
    {
      id: 'character-sets-summary', unit: 4, title: 'ASCII, extended ASCII and Unicode compared',
      lines: ['Replace each character, including spaces, with its unique ASCII code. Store the binary codes in the same order as the text.'],
      visual: grid(['Character set', 'Code range and use'], [
        ['Standard ASCII', 'Seven bits give 128 codes for letters, digits, punctuation and controls.'],
        ['Extended ASCII', 'An 8-bit code gives 256 values. Extra symbols vary by extension, so sender and receiver must agree on the table.'],
        ['Unicode', 'Unicode covers more scripts and symbols than ASCII, so one document can include many languages and emoji.'],
        ['Unicode storage', 'The encoding sets the size per code point: UTF-8 uses 1–4 bytes, UTF-16 uses 2 or 4, and UTF-32 uses 4.'],
      ])
    },
    {
      id: 'transfer-character-exchange', unit: 4, title: 'Transfer task · Encoding a meter label',
      task: {
        marks: 3,
        prompt: 'A meter must send the complete unit label kΩ in a two-byte field. Both devices support Windows-1252 and UTF-8.\n\nIn Windows-1252, k is 6B and Ω has no entry. In UTF-8, k is 6B and Ω is CE A9.\n\nDecide whether each encoding can send the label in the current field. Give a reason for each decision. Suggest the smallest change to the field that lets the meter send the label.',
        points: ['Windows-1252 cannot represent the label because its table lacks Ω. [1]', 'UTF-8 needs three bytes for this label, exceeding the two-byte field. [1]', 'Increase the field by one byte and send the UTF-8 sequence. [1]'],
        sample: 'Windows-1252 cannot encode Ω. In UTF-8 the label is 6B CE A9, which takes three bytes. A three-byte field would fit the complete UTF-8 label.'
      }
    }
  ];

  const iconData = '011010010110';
  function decodeIcon(width, showPixels) {
    const rows = [];
    for (let i = 0; i < iconData.length; i += width) rows.push(iconData.slice(i, i + width));
    const size = width + ' × ' + rows.length;
    return grid(['File header', 'Pixel data'], [[size + ' pixels · 1 bit per pixel', iconData]]) +
      (showPixels ? pixels(rows, 28, size + ' bitmap. Rows from the top: ' + rows.join(', ')) : codeRow(rows));
  }

  const screenIcon = ['001100','011110','110011','110011','011110','001100'];
  const displayIcon = screenIcon.flatMap(row => {
    const doubled = [...row].map(bit => bit.repeat(2)).join('');
    return [doubled, doubled];
  });

  function badgeDrawing(cx, showShapes = true) {
    const label = showShapes ? 'Green rectangle, 80 by 40, then orange circle of radius 15.' : 'Plot the two marked points.';
    return `<svg class="vector-badge" role="img" viewBox="-20 -10 135 76"
        aria-label="${label} Top left (10, 10), centre (${cx}, 30). From the origin, x increases right and y down.">
      <path d="M105 0H0V60" stroke="#385448" stroke-width=".7" fill="none"/>
      <path d="M106 0l-4 -1.6v3.2Z M0 61l-1.6 -4h3.2Z" fill="#385448"/>
      <g fill="#24483d" font-size="6.5" text-anchor="middle">
        <text x="-9" y="-3">(0,0)</text><text x="110" y="2">x</text><text x="-5" y="61">y</text>
        <text x="10" y="-3">10</text><text x="${cx}" y="-3">${cx}</text>
        <text x="-6" y="12">10</text><text x="-6" y="32">30</text>
      </g>
      ${showShapes ? `<g class="badge-objects">
        <rect x="10" y="10" width="80" height="40" fill="#15675a"/>
        <circle cx="${cx}" cy="30" r="15" fill="#c96d35"/>
      </g>` : ''}
      <g fill="none" stroke-width=".65" stroke-dasharray="2 1.5">
        <path d="M10 0V10H0 M${cx} 0V10 M0 30H10" stroke="#61766a"/>
        <path d="M${cx} 10V30H10" stroke="${showShapes ? '#fff' : '#61766a'}"/>
      </g>
      <g stroke="#fff" stroke-width=".65" fill="#172e28">
        <circle cx="10" cy="10" r="1.75"/><circle cx="${cx}" cy="30" r="1.75"/>
      </g>
    </svg>`;
  }

  function scaledCircle(scale) {
    const radius = 15 * scale;
    return `<div class="image-pair">
      <figure><figcaption>Bitmap · 6 × 6</figcaption>
        ${pixels(['001100','011110','111111','111111','011110','001100'], 9 * scale, 'Six by six bitmap at ' + scale + '×. The edge follows whole pixels.')}
      </figure>
      <figure><figcaption>Vector · r = ${radius}</figcaption>
        <svg width="108" viewBox="0 0 64 64" role="img" aria-label="Circle redrawn with radius ${radius}">
          <circle cx="32" cy="32" r="${radius}" fill="#15675a"/>
        </svg>
      </figure>
    </div>`;
  }

  const imageSlides = [
    {
      id: 'unpack-an-icon', unit: 5, title: 'Bitmap pixels and colour codes',
      lines: ['A pixel is the smallest element in a bitmap. Each pixel has one colour.', 'In this file, 1 means green and 0 means cream. Rows run from left to right, starting at the top.'],
      frames: [
        {html: decodeIcon(4, false), note: 'Use the width to group the bits. Draw the three rows in order.'},
        {html: decodeIcon(4, true), note: 'Read the picture back to a partner. Give one colour code for each pixel in turn.'},
        {html: decodeIcon(3, true), note: 'Only the header changed. Why do the same twelve bits now form a different picture?'}
      ]
    },
    {
      id: 'bitmap-header', unit: 5, title: 'Bitmap file headers',
      lines: ['The header stores metadata, which can include a file type identifying a bitmap. The reader uses these fields to interpret the pixels.'],
      frames: [
        {html: grid(['Field in this example', 'Value'], [['Dimensions', '4 × 3 pixels'], ['Colour depth', '1 bit per pixel'], ['Compression', 'None'], ['Start of pixel data', 'Byte 32']]), note: 'If the reader started at byte 0, what might appear as colours?'},
        {html: grid(['Byte offset', 'Part of this file', 'What the reader finds'], [['0–31', 'Header', 'Dimensions, colour depth, compression and the data offset'], ['32 onwards', 'Pixel data', 'The first pixel code starts here']]), note: 'The offset tells the reader where the first pixel code begins. The compression field tells it whether it must unpack these data.'},
        {html: grid(['Change to the file', 'What the reader does'], [['Header grows to 48 bytes and pixel data moves to byte 48', 'Uses the new offset to skip 48 bytes'], ['Dimensions become 6 × 2 pixels', 'Reads the same 12 codes in two rows of six']]), note: 'Identify one field that changes the layout and one that changes where reading starts.'}
      ]
    },
    {
      id: 'pixel-count-and-depth', unit: 5, title: 'Bitmap colour depth',
      lines: ['Each box represents one pixel. The binary code below it selects its shade of grey.', 'Colour depth (bit depth) is the number of bits used for each pixel’s colour. With n bits per pixel, a bitmap can use up to 2ⁿ different colours.'],
      frames: [
        {html: swatches(2), note: 'Both black pixels store 00. Each of the four codes appears twice in this strip. How many shades could 3 bits distinguish?'},
        {html: swatches(3), note: 'Capturing the original gradient at 3 bits gives each of the same eight pixels a different code. Finer differences in shade are visible, so the stored gradient resembles the original more closely.'},
        {html: grid(['Colour depth (bit depth)', 'Pixels', 'Distinct shades shown', 'Raw pixel data'], [['2 bits per pixel', '8', '4', '8 × 2 = 16 bits'], ['3 bits per pixel', '8', '8', '8 × 3 = 24 bits']]), note: 'Why does the 3-bit strip show finer shading and need more bits even though its pixel count stays the same?'}
      ]
    },
    {
      id: 'capture-grid', unit: 5, title: 'Image resolution and spatial detail',
      lines: ['Image resolution is the width and height of the stored pixel grid. These two captures span the same label at one bit per pixel.'],
      frames: [
        {html: pixels(['011','011'], 40, 'Three samples across and two down; one broad green stripe.'), note: 'Three samples across record one broad stripe. Could there be a narrow gap inside it?'},
        {html: pixels(['001010','001010','001010','001010'], 20, 'Six samples across and four down; two green vertical stripes separated by a gap.'), note: 'Six samples across resolve the gap. This capture also doubles the number of rows. Predict how many pixel codes it uses.'},
        {html: grid(['Capture', 'Pixels', 'Pixel data'], [['3 × 2', '6', '6 bits'], ['6 × 2', '12', '12 bits'], ['6 × 4', '24', '24 bits']]), note: 'Predict the cost of doubling both dimensions from 3 × 2. Each extra position needs its own colour code.'}
      ]
    },
    {
      id: 'bitmap-lab', unit: 5, kicker: 'Bitmap experiment', title: 'Bitmap colour depth and image resolution',
      lines: ['Lower the colour depth. Which shades merge? Reset, then lower the resolution. Which veins remain visible?',
        'Both views use the same display area. The byte count covers pixel data only, excluding the header and palette.'],
      visual: window.s1BitmapLab.visual, mount: window.s1BitmapLab.mount
    },
    {
      id: 'scan-mode-transfer', unit: 5, title: 'Transfer task · Scanner settings',
      task: {
        prompt: 'A scanner offers two modes for the same area. Mode A stores 64 × 8 pixels at 2 bits per pixel. Mode B stores 32 × 8 pixels at 4 bits per pixel.\nChoose a mode for closely spaced vertical black lines. Choose a mode for a broad patch with nine grey shades. Justify each choice. Show why both modes need the same number of pixel-data bits.',
        marks: 5,
        points: ['Choose A for the lines.', 'Twice as many positions across the width can resolve closer lines.', 'Choose B for the grey patch.', 'Four bits allow 16 shades, while two bits allow only four.', 'Both products are 1,024 bits.'],
        sample: 'Use A for the lines. Its 64 samples across the width can distinguish finer gaps. Use B for the patch because its 16 possible shades can represent all nine. The raw sizes are equal: 64 × 8 × 2 = 32 × 8 × 4 = 1,024 bits.'
      }
    },
    {
      id: 'screen-versus-image', unit: 5, title: 'Screen resolution and image resolution',
      lines: ['A 6 × 6 icon is enlarged onto a 12 × 12 area of a display using nearest-neighbour scaling.', 'Screen resolution describes the display grid. Pixel density tells you how many pixels fit along one inch of the screen.'],
      visual: `<div class="image-pair">
        <figure><figcaption>File · 6 × 6</figcaption>${pixels(screenIcon, 12, 'One source pixel outlined in row 2, column 3.', { highlight: 1 })}</figure>
        <figure><figcaption>Display · 12 × 12</figcaption>${pixels(displayIcon, 12, 'Each source pixel fills a two by two block. The matching block is outlined.', { highlight: 2 })}</figure>
      </div>`,
      frames: [
        {html: formula('6 × 6 image → 12 × 12 display area'), note: 'Find the outlined pixel on the left. How many display pixels copy it on the right?'},
        {html: formula('2 × 2 = 4 display pixels per original pixel'), note: 'Each original pixel fills a block of four display pixels. The file still stores 36 pixels.'},
        {html: formula('1,200 pixels ÷ 10 inches = 120 pixels per inch'), note: 'The whole screen is 10 inches wide. The icon uses 12 of its 1,200 columns. Its file size stays the same.'}
      ]
    },
    {
      id: 'bitmap-settings-summary', unit: 5, title: 'Image resolution, colour depth and screen resolution',
      visual: grid(['Term', 'What changes?'], [
        ['Image resolution', 'Width × height in pixels. At the same depth, capturing more pixels records finer detail and needs more storage.'],
        ['Colour depth (bit depth)', 'Bits per pixel. At the same resolution, more bits allow more shades and increase file size. A depth of n bits allows 2ⁿ colours.'],
        ['Screen resolution', 'The display grid. A question may give its density in dots per inch (dpi). Changing screens leaves the stored image unchanged.']
      ]),
      lines: ['Uncompressed pixel data in bytes = width × height × bits per pixel ÷ 8.',
        'A 100 × 80 stamp at 4 bits per pixel needs 4,000 bytes for its pixels. Add any stated header size to get the file size.']
    },
    {
      id: 'bitmap-storage', unit: 5, title: 'Calculating bitmap pixel data size',
      lines: ['A 160 × 96 image stores 4 bits for every pixel. Count the pixel data only, with no header, padding or compression.', 'Keep the units beside each step.'],
      visual: grid(['Width', 'Height', 'Colour depth'], [['160 pixels','96 pixels','4 bits per pixel']]),
      frames: [
        {html: formula('pixels × bits per pixel'), note: 'Estimate the size in KiB before revealing the working.'},
        {html: formula('160 × 96 × 4 = 61,440 bits'), note: 'The two image dimensions give 15,360 pixels.'},
        {html: formula(`${bitmap.bits.toLocaleString('en-US')} ÷ 8 ÷ 1024 = 7.5 KiB`), note: 'Eight bits make a byte. Here 7,680 bytes make 7.5 KiB.'}
      ]
    },
    {
      id: 'bitmap-file-estimate', unit: 5, title: 'Bitmap file size including the header',
      lines: ['A 64 × 32 icon uses 2 bits per pixel. Its file format adds a 24-byte header. Assume tightly packed pixels and no compression.'],
      frames: [
        {html: formula('64 × 32 × 2 bits'), note: 'Estimate the bytes occupied by the pixel grid. Then predict the file size on disk.'},
        {html: grid(['Pixel data', 'Header', 'Complete file'], [['4,096 bits ÷ 8 = 512 bytes', '24 bytes', '536 bytes']]), note: 'The usual pixel estimate leaves out the header. The saved file also contains metadata for the decoder.'},
        {html: formula('4 bits per pixel → 1,024 + 24 = 1,048 bytes'), note: 'Double the depth while keeping the header fixed. Explain which part doubles.'}
      ]
    },
    {
      id: 'paper-bitmap-size', unit: 5, paper: 'E007', title: 'Paper practice · Bitmap file size',
      points: ['Working: multiply both dimensions by 10 bits per pixel, then divide by 8 and by 1024². [1]', 'Give the result in the requested unit: 2.5 MiB. [1]'],
      sample: 'Pixel data = 2048 × 1024 × 10 bits. Size = (2048 × 1024 × 10) ÷ (8 × 1024 × 1024) = 2.5 MiB.'
    },
    {
      id: 'frames-on-a-strip', unit: 5, title: 'Calculating uncompressed video size',
      lines: ['A camera records a three-second movement at 5 frames per second. Each raw frame is 400 × 200 pixels with one byte per pixel.', 'Count only the image data. Use decimal MB.'],
      frames: [
        {html: formula('400 × 200 × 1 = 80,000 bytes per frame'), note: 'The colour depth is already given in bytes. How many copies of this frame budget will be needed?'},
        {html: formula('3 seconds × 5 frames per second = 15 frames'), note: 'Each frame records another instant in the movement. Predict the number of bytes in the whole clip.'},
        {html: formula('15 × 80,000 bytes = 1.2 MB'), note: 'Try a shorter clip at a higher frame rate. Would 2 seconds at 6 frames per second need more or less space?'},
        {html: formula('12 frames × 80,000 bytes = 0.96 MB'), note: 'Duration and frame rate together determine the frame count. Divide the total bytes by 1,000,000 for MB.'}
      ]
    },
    {
      id: 'vector-drawing-list', unit: 5, title: 'Vector objects and drawing lists',
      lines: ['A drawing object is a mathematically defined shape. A drawing list stores commands and object properties such as position, size and fill.'],
      visual: grid(['Object', 'Position', 'Size and fill'],[
        ['Rectangle', 'Top-left (10,&nbsp;10)', '80 × 40, green'],
        ['Circle', 'Centre (70,&nbsp;30)', 'Radius 15, orange']
      ]),
      frames: [
        {html: badgeDrawing(70, false), note: 'Count x right and y down from (0, 0). Draw the rectangle first, then the circle.'},
        {html: badgeDrawing(70), note: 'The circle is drawn last. Reversing the order hides it behind the rectangle.'}
      ]
    },
    {
      id: 'edit-vector-object', unit: 5, title: 'Editing vector object properties',
      lines: ['A designer wants the orange disc on the left of the badge. The background must keep its position and size.'],
      frames: [
        {html: badgeDrawing(70) + formula('Circle · centre (70, 30) · radius 15'), note: 'Which one property would you edit to move the disc to the left?'},
        {html: badgeDrawing(30) + formula('Circle · centre (30, 30) · radius 15'), note: 'Only the x-coordinate of the centre changes. The radius and rectangle stay the same.'},
        {html: grid(['Design change', 'Property to edit'], [['Make the disc larger in place', 'Circle radius'], ['Change the badge background', 'Rectangle fill']]), note: 'Explain why an editable vector master suits a badge that needs several versions.'}
      ]
    },
    {
      id: 'enlarge-an-icon', unit: 5, title: 'Scaling bitmap and vector graphics',
      lines: ['A theatre uses the same circular symbol on tickets and on a large entrance sign. The curved edge should stay smooth at both sizes.'],
      frames: [
        {html: scaledCircle(1) + formula('Ticket · 1×'), note: 'The vector circle has radius 15. What radius will double its size? Predict how the bitmap edge will look.'},
        {html: scaledCircle(2) + formula('Sign · 2×'), note: 'Enlarging the same 36 pixels makes the steps more visible. The vector renderer redraws a smooth curve at radius 30.'}
      ]
    },
    {
      id: 'image-source-choice', unit: 5, title: 'Choosing an image representation',
      lines: ['A conservator records a painted tile. A tiny change in shade at a particular position may be a mark that needs treatment.'],
      frames: [
        {html: grid(['Pixels along one scan line', '1', '2', '3', '4'], [['Colour code', '42', '43', '41', '47']]), note: 'The outline of the tile is a rectangle. Would a rectangle with one fill preserve this scan line?'},
        {html: formula('One sampled colour at each position'), note: 'A bitmap preserves these measured local variations as pixel values. A single filled rectangle would give all four points the same colour.'},
        {html: grid(['Required output', 'Information to keep'], [['Condition record', 'Colour readings across the surface'], ['Cutting template for the tile', 'Rectangle dimensions and corner positions']]), note: 'For the cutting template, explain why keeping the geometry would meet the new requirement.'}
      ]
    },
    {
      id: 'paper-image-encoding', unit: 5, paper: 'E008', title: 'Paper practice · Bitmap and vector encoding',
      points: ['(i) Each pixel has one colour. [1]', '(i) Each colour has a unique binary code. [1]', '(i) Store the colour codes in pixel order. [1]', '(ii) Any two: the objects in the drawing; the instructions or equations for drawing them; their properties, such as fill colour. [2 max]'],
      sample: '(i) A bitmap is made of pixels, each with one colour. Each colour has a unique binary code. Store the colour code for each pixel in sequence. (ii) The drawing list identifies the objects and describes how to draw each one, including properties such as its position and fill colour.'
    },
    {
      id: 'bitmap-vector-summary', unit: 5, title: 'Bitmap and vector graphics',
      visual: grid(['Feature', 'Bitmap', 'Vector'], [
        ['Encoding', 'Each pixel has one colour. Each colour has a unique binary code. The codes are stored in pixel order.', 'A drawing list stores commands to draw objects and their properties, such as position and fill.'],
        ['Enlargement', 'Enlarging the same grid can make edges look pixelated.', 'Shapes are redrawn at the new scale, so curves stay smooth.'],
        ['Choice for a map', 'A bitmap preserves local colour differences in the satellite photograph.', 'Each bus stop can be a separate object. Editing its position moves it independently.']
      ]),
      lines: ['A bitmap file header stores metadata, such as the image dimensions and colour depth, so the pixel codes can be decoded.']
    },
    {
      id: 'transfer-image-choice', unit: 5, title: 'Transfer task · Game artwork and seating plans',
      task: {prompt: 'A game artist draws a creature on a 16 × 16 grid. Each coloured square is deliberately placed and must remain visible when magnified. A designer also needs a master seating plan so that one seat can be moved without moving the others. Choose a representation for each master and justify both choices.', marks: 4,
        points: ['Choose a bitmap for the creature.', 'Connect individually stored pixel colours to the deliberately placed squares.', 'Choose a vector graphic for the seating plan.', 'Connect a separate seat object and its position property to the required edit.'],
        sample: 'Keep the creature as a bitmap. Each pixel stores the exact colour chosen for that square, and the squares can be enlarged by repeating the pixels. Keep the plan as a vector drawing. Each seat can be a separate object, so editing one position moves only that seat.'}
    }
  ];

  const levels = ['0', '⅓', '⅔', '1'];
  const readings = [0.62, 0.91, 0.08];
  function samplingTimes(rates) {
    const rows = rates.map(rate => {
      const { samples } = models.samplingModel(rate, 2);
      const codes = Array(8).fill('—');
      for (const { time, bits } of samples) codes[time * 8] = bits;
      return [rate + ' Hz', ...codes];
    });
    return '<div class="sample-times">' + grid(['Time (s)', '0', '⅛', '¼', '⅜', '½', '⅝', '¾', '⅞'], rows) + '</div>';
  }
  const samplingSteps = [
    'Start at 0 ms. Which available level is closest to 0.62?',
    'Rounding to an available level is quantisation. Which code represents ⅔?',
    'The first two bits are 10. Encode the next two readings on paper.',
    'At 1 ms, 0.91 is closer to 1 than to ⅔. Look up its code.',
    'The next two bits are 11. Which level is closest to 0.08?',
    'At 2 ms, 0.08 is closer to 0 than to ⅓. What are the last two bits?',
    'Read the codes in time order. Which other input amplitudes would also give the first code?',
  ];
  const routeDictionary = [
    { code: '00', entry: 'WEST' },
    { code: '01', entry: 'GATE' },
    { code: '10', entry: ' ' }
  ];
  // Show a visible space in the lookup only. The message contains the original character.
  const dictionaryToken = value => value === ' ' ? '<span role="img" aria-label="one space">␣</span>' : value;

  function dictionaryLookup(action, input, reveal) {
    const decoding = action === 'Decode';
    const from = decoding ? 'code' : 'entry';
    const to = decoding ? 'entry' : 'code';
    const output = input.map(value => routeDictionary.find(item => item[from] === value)[to]);
    const slots = input.map((value, i) => `<div class="dictionary-slot">
      <code>${dictionaryToken(value)}</code><span aria-hidden="true">↓</span>
      <code>${reveal ? dictionaryToken(output[i]) : '?'}</code>
    </div>`).join('');
    return `<figure>
      <figcaption>${action} <code>${input.join('')}</code></figcaption>
      <div class="dictionary-slots">${slots}</div>
      <div class="dictionary-result">${decoding ? 'Text' : 'Bits'} <samp>${reveal ? output.join('') : '?'}</samp></div>
    </figure>`;
  }

  function routeMessages(reveal) {
    return `<div class="dictionary-messages">
      ${dictionaryLookup('Decode', ['00', '10', '01'], reveal)}
      ${dictionaryLookup('Encode', ['GATE', ' ', 'WEST'], reveal)}
    </div>`;
  }

  function decoderComparison(reveal) {
    const original = [31, 31, 32, 32];
    const row = (label, values) => `<tr><th scope="row">${label}</th>${values.map(value => `<td>${value}</td>`).join('')}</tr>`;
    function method(label, runs) {
      const stored = runs.map(([count, value]) => `<td colspan="${count}">${pair(count, value)}</td>`).join('');
      const decoded = runs.flatMap(([count, value]) => Array(count).fill(value));
      return `<tbody><tr><th scope="row">${label}</th>${stored}</tr>
        ${row('Decoded', decoded.map(value => reveal ? value : '?'))}
        ${row('Abs. error', decoded.map((value, i) => reveal ? Math.abs(value - original[i]) : '?'))}</tbody>`;
    }
    return `<table class="sample-comparison">
      <thead><tr><th scope="col">Sample</th>${original.map((_, i) => `<th scope="col">${i + 1}</th>`).join('')}</tr></thead>
      <tbody>${row('Original', original)}</tbody>
      ${method('Lossless', [[2, 31], [2, 32]])}
      ${method('Lossy', [[4, 30]])}
    </table>`;
  }

  const clipA = [2, 7, 2, 1];
  const alternate = clipA.map((value, i) => i % 2 ? '—' : value);
  const clipCodes = clipA.map(value => models.binary(value, 3));
  function soundTrial(rows, size) {
    const table = grid(['Sample', '1', '2', '3', '4'], rows);
    return `<div class="sound-trial">${table}${size ? formula(size) : ''}</div>`;
  }

  const seatCentres = [8, 20, 32];
  const soundSlides = [
    {
      id: 'sample-a-voltage', unit: 6, title: 'Analogue-to-digital sound conversion',
      lines: ['A microphone turns sound into a varying voltage, shown on a scale from 0 to 1. An analogue-to-digital converter (ADC) samples every millisecond (1 ms = 0.001 s) and encodes the nearest level.'],
      visual: grid(['Level', ...levels], [
        ['Code', ...levels.map((_, i) => models.binary(i, 2))]
      ]),
      frames: samplingSteps.map((note, step) => ({
        html: grid(['Time', 'Input amplitude', 'Level', 'Code'], readings.map((reading, i) => {
          const level = Math.round(reading * (levels.length - 1));
          const reveal = 2 * i + 1;
          const cell = (value, at) => step < at ? '·' : step === at ? `<strong>${value}</strong>` : value;
          return [`${i} ms`, reading, cell(levels[level], reveal), cell(models.binary(level, 2), reveal + 1)];
        })),
        note
      }))
    },
    {
      id: 'sound-sampler', unit: 6, title: 'Sound sampling on a waveform',
      lines: ['Vertical guides mark the sampling times. Δt is the gap between readings. Follow each orange mark to its code.', 'At 4 Hz all four readings are 0.5. Halfway between levels, this recorder rounds up. Which setting changes Δt? Which adds levels?'],
      visual: wavePanel, mount: mountWave
    },
    {
      id: 'sample-time-gaps', unit: 6, title: 'Sampling rate and waveform detail',
      lines: ['The signal completes two cycles in one second. Each reading uses 2 bits. A dash means no reading at that time.', 'Keep the bits per sample fixed. Predict the effect of taking readings twice as often.'],
      frames: [
        {html: samplingTimes([4]), note: 'Each 0.5 rounds up to ⅔, code 10. The codes look constant. What could have happened between samples?'},
        {html: samplingTimes([4, 8]), note: 'The extra readings catch both peaks and troughs. The samples follow the signal more closely in time. The two-bit amplitude steps stay the same.'}
      ]
    },
    {
      id: 'sample-level-accuracy', unit: 6, title: 'Sampling resolution and quantisation error',
      lines: ['Freeze the recorder at one instant. A normalised amplitude of 0.86 falls between available levels.', 'Both settings sample at the same time. Only the number of bits per reading changes.'],
      frames: [
        {html: grid(['Resolution', 'Available amplitudes'], [['2 bits · 4 levels', '0, 1/3, 2/3, 1'], ['3 bits · 8 levels', '0, 1/7, 2/7, 3/7, 4/7, 5/7, 6/7, 1']]), note: 'Choose the nearest level in each row. Which would give a smaller rounding error?'},
        {html: grid(['Bits', 'Nearest level', 'Code', 'Absolute error'], [['2', '1', '11', '0.14'], ['3', '6/7 ≈ 0.857', '110', '≈ 0.003']]), note: 'Eight levels give a finer spacing. Now test an amplitude of exactly 1. Does this particular reading improve?'},
        {html: formula('1.00 → 1.00 on both scales'), note: 'Closer levels improve sampling accuracy by reducing the maximum rounding error. A reading already on a level can have zero error.'}
      ]
    },
    {
      id: 'sound-lab', unit: 6, kicker: 'Sound experiment', title: 'Sound sampling rate and resolution',
      lines: ['Signed levels at 2 bits are −1, −0.5, 0 and 0.5. At 8 bits the spacing is 1/128. At 8 kHz compare 8-bit and 16-bit errors.',
        'At 16 bits, listen at 48 then 4 kHz. At 4 kHz high tones are filtered out.'],
      visual: window.s1SoundLab.visual, mount: window.s1SoundLab.mount
    },
    {
      id: 'sound-payload', unit: 6, title: 'Calculating uncompressed sound file size',
      lines: ['A 3-second mono clip uses 8,000 samples per second and 8 bits per sample. The file has no header or compression.', 'For stereo, store a sample for each of two channels at every measurement time.'],
      visual: grid(['Rate', 'Duration', 'Resolution', 'Channels'],[['8,000 Hz', '3 s', '8 bits', '1']]),
      frames: [
        {html: formula('8,000 × 3 = 24,000 samples'), note: 'How many bytes does each sample need?'},
        {html: formula('24,000 × 8 ÷ 8 = 24,000 B'), note: 'Mono needs 24 kB. Stereo at the same settings needs twice as many bytes.'},
        {html: formula('6 s of mono → 48 kB'), note: 'Doubling the duration captures more time. It does not improve the precision or spacing of the original three seconds.'}
      ]
    },
    {
      id: 'field-recorder-budget', unit: 6, title: 'Sampling rate, storage and upload time',
      lines: ['A field recorder has 96 kB free. Each three-second mono clip uses 8 bits per sample.', 'A whole clip must upload in one 3-second connection at 12 kB/s. When the recorder fills up, each new clip replaces the oldest.'],
      frames: [
        {html: grid(['Rate', 'One clip', 'Clips that fit', 'Upload time'], [['16 kHz', '48 kB', '2', '4 s'], ['8 kHz', '?', '?', '?']]), note: 'Calculate the second row. At which rate can a whole clip upload before the connection closes?'},
        {html: grid(['Rate', 'One clip', 'Clips that fit', 'Upload time'], [['16 kHz', '48 kB', '2', '4 s'], ['8 kHz', '24 kB', '4', '2 s']]), note: 'The lower rate halves the readings per clip. Four clips now fit, and one can be sent before the link closes. At each rate, which clip first overwrites an older clip?'}
      ]
    },
    {
      id: 'paper-sound-accuracy', unit: 6, paper: 'E009', title: 'Paper practice · Sound recording accuracy',
      points: ['For increased resolution: more bits per sample; a wider choice of amplitude levels.', 'A stored level can be closer to the measured amplitude, reducing quantisation error and making the digital wave closer to the original.', 'Award up to 3 distinct points. The reverse effects of decreasing resolution also earn credit.'],
      sample: 'Increasing sampling resolution uses more bits per sample. More amplitude levels are available, so rounding to the nearest level generally introduces less quantisation error. The stored amplitudes can follow the original signal more closely.'
    },
    {
      id: 'sound-settings-summary', unit: 6, title: 'Sampling rate and sampling resolution',
      visual: grid(['Term', 'What to explain'], [
        ['Sampling', 'Measure analogue amplitude at regular intervals. Store the code for the nearest level in binary, in time order.'],
        ['Sampling rate (Hz)', 'More samples per second shorten the gaps. This improves time accuracy for rapid changes and needs more storage.'],
        ['Sampling resolution', 'More bits per sample give more amplitude levels. Smaller quantisation errors improve amplitude accuracy. Each sample needs more storage.']
      ]),
      lines: ['Uncompressed size in bits = samples per second × seconds × bits per sample × channels.',
        '8 kHz at 16 bits and 16 kHz at 8 bits both use 128,000 bits per second in mono. The first has finer levels. The second samples twice as often.']
    },
    {
      id: 'why-compress-data', unit: 7, title: 'Why we need file compression',
      lines: ['A field station has 12 MB free. Today it must save four observation files of 4 MB each. Will they all fit?', 'File compression encodes data using fewer bits. Here each observation compresses to 3 MB.'],
      frames: [
        {html: grid(['One file', 'Files that fit', 'Time to send at 1 MB/s'], [['4 MB', '3', '4 s'], ['3 MB', '?', '?']]), note: 'Predict both results. The drive capacity and the speed of the link stay the same.'},
        {html: grid(['One file', 'Files that fit', 'Time to send at 1 MB/s'], [['4 MB', '3', '4 s'], ['3 MB', '4', '3 s']]), note: 'All four observations now fit. Each file occupies the shared link for one second less, leaving that time for another upload.'},
        {html: grid(['Limit', 'What the 3 MB copy changes'], [['3.5 MB per attachment', 'One observation now fits in a single email.'], ['12 MB daily data allowance', 'Four observations can be sent instead of three.']]), note: 'Fewer bits per file save storage space, shorten transfers at a fixed rate and use less of a data allowance.'}
      ]
    },
    {
      id: 'compression-benefits-summary', unit: 7, title: 'Benefits of file compression',
      lines: ['A school sends files over a shared link. At the same delivery deadline, fewer bits leave capacity for other users. Which limit matters to a teacher with a full mailbox?'],
      visual: grid(['What matters?', 'How to explain the benefit'], [
        ['Storage space', 'Each file requires less storage space, so more files fit on the same device.'],
        ['Transfer time', 'Fewer bits need to be transmitted, so an upload or download takes less time at the same data rate.'],
        ['Streaming bandwidth', 'A player receives data as it plays. If it uses bits faster than they arrive, its reserve runs out and playback pauses. Compression reduces the bits needed per second.'],
        ['Data limits', 'Each transfer uses less of a data allowance. A smaller file may also fit within an attachment size limit.']
      ])
    },
    {
      id: 'compression-exam-answer-summary', unit: 7, title: 'Explaining a benefit of file compression',
      visual: '<p class="worked-prompt"><strong>Teacher-written question</strong> · A museum sends a map to visitors’ phones. Explain one benefit of compressing the map before download.</p>' + grid(['Build the answer', 'What to write'], [
        ['Identify the change', 'The compressed map contains fewer bits.'],
        ['Explain the effect', 'At the same data rate, fewer bits take less time to download.'],
        ['Apply it to the user', 'Visitors spend less time waiting for their map.']
      ]),
      lines: ['Sample answer · Fewer bits are sent at the same data rate, so visitors wait less time for their map to download.']
    },
    {
      id: 'local-display-link', unit: 7, title: 'Compression and link capacity',
      lines: ['The weather station sends a fresh 4 MB image every second to a local display. The display discards each image after showing it.', 'A dedicated cable carries 10 MB per second. A second display shares a slower 2 MB/s link.'],
      frames: [
        {html: grid(['Data each second', 'Dedicated link', 'Slower link'], [['4 MB', '10 MB/s', '2 MB/s']]), note: 'Which link can show a new uncompressed image every second? Does the display need to keep a library of images?'},
        {html: formula('4 ÷ 10 = 0.4 s &nbsp; · &nbsp; 4 ÷ 2 = 2 s'), note: 'This small image already fits the dedicated link, and the display stores no permanent copy. Compressing the image could help the shared link meet the deadline.'}
      ]
    },
    {
      id: 'test-the-decoder', unit: 7, title: 'Lossless and lossy compression',
      lines: ['Each pair stores (count, grey value). The lossy encoder rounds to the nearest ten before counting repeats.'],
      frames: [
        {html: decoderComparison(false), note: 'Expand each pair. Find the absolute difference from each original value. Which encoding could fit another original?'},
        {html: decoderComparison(true), note: 'Lossless decoding restores all four values exactly. Rounding maps both 31 and 32 to 30, so the decoder cannot tell them apart.'}
      ]
    },
    {
      id: 'dictionary-message', unit: 7, title: 'Dictionary encoding for text',
      lines: ['The route display stores each entry once and reuses its two-bit code. Only 10 inserts a space (␣).'],
      visual: '<div class="dictionary-key">' + grid(['Code', ...routeDictionary.map(item => item.code), '11'],
        [['Entry', ...routeDictionary.map(item => dictionaryToken(item.entry)), 'Unused']]) + '</div>',
      frames: [
        {html: routeMessages(false), note: 'Decode the first message from left to right. Then encode GATE WEST.'},
        {html: routeMessages(true), note: 'References take 3 × 2 = 6 bits per message. Add the shared dictionary size once.'}
      ]
    },
    {
      id: 'compression-by-medium', unit: 7, title: 'Lossless compression of vector graphics',
      lines: ['Repeated objects can share one shape definition. The decoder must restore the exact drawing and keep each object editable.'],
      frames: [
        {html: grid(['Seat', 'A', 'B', 'C'], [['Centre', ...seatCentres.map(x => `(${x}, 6)`)]]), note: 'Each seat is a blue circle of radius 4. Store this shape once as S. What else must the file keep to recover all three seats?'},
        {html: `<svg viewBox="0 0 40 15" role="img" aria-label="Three copies of seat S at (8, 6), (20, 6) and (32, 6)."
            style="display:block;max-width:510px;margin:auto" text-anchor="middle" font-size="2.2">
            <defs><circle id="reused-seat" r="4" fill="#326987" stroke="#254f67" stroke-width=".2"/></defs>
            ${seatCentres.map(x => `<use href="#reused-seat" x="${x}" y="6"/>
              <text x="${x}" y="6.8" fill="white">S</text>
              <text x="${x}" y="13.5" fill="#172e28">(${x}, 6)</text>`).join('')}
          </svg>`,
          note: 'Keep one blue circle S of radius 4 and a list of references to S with their positions. Each seat remains editable.'},
        {html: '<svg viewBox="0 0 360 100" role="img" aria-label="Three identical trees on a map beside a winding path" style="display:block;max-width:520px;margin:auto"><path d="M5 70Q100 25 170 60T355 46" fill="none" stroke="#dbc395" stroke-width="10"/><defs><g id="map-tree"><path d="M0 15V26" stroke="#785433" stroke-width="6"/><path d="M0 -18L16 5H10L20 17H-20L-10 5H-16Z" fill="#30654d"/></g></defs><use href="#map-tree" x="42" y="24"/><use href="#map-tree" x="147" y="73"/><use href="#map-tree" x="276" y="31"/></svg>',
          note: 'On paper, describe a lossless way to store 80 identical tree symbols on a map. Show how to move just one tree.'},
        {html: grid(['Shared', 'Per tree', 'Move one tree'], [['Shape and colours', 'Reference and (x, y)', 'Edit only its coordinates']]),
          note: 'The decoder restores every tree at its own position. The shared shape stays unchanged.'}
      ]
    },
    {
      id: 'photo-preview', unit: 7, title: 'Compression choices for photographs',
      lines: ['Lossy preview with 16 levels per RGB channel. Each 24 × 16 inset marks pixel (96, 64). Absolute errors are magnified 30 times.'],
      visual: window.s1BitmapLab.preview, mount: window.s1BitmapLab.mountPreview,
      frames: [
        {html: grid(['Greyscale', 'Left', 'Middle', 'Right'], [['Original', '101', '102', '103'], ['Rounded', '102', '102', '102']]),
          note: 'In this separate example, round to the nearest of 85, 102 and 119. Can the decoder identify the darker end?'},
        {html: grid(['File', 'Size', 'Purpose'], [['Lossless master', '900\u00a0kB', 'Keep exact colours'], ['Lossy thumbnail', '110\u00a0kB', 'Browse a catalogue']]),
          note: 'The sizes are illustrative. The pixel changes are measured.'}
      ]
    },
    {
      id: 'fewer-audio-samples', unit: 7, title: 'Lossy compression of sound',
      lines: ['Start each trial with the same four 3-bit samples. Keep the duration fixed and count only sample data.'],
      frames: [
        {html: soundTrial([['Original', ...clipA], ['Stored', ...alternate]], '12 bits → 2 × 3 = 6 bits'),
          note: 'Keeping alternate samples halves the sampling rate. A dash marks a discarded sample. Can you recover readings 2 and 4?'},
        {html: soundTrial([['Clip A', ...clipA], ['Clip B', 2, 0, 2, 6], ['Stored for both', ...alternate]]),
          note: 'Both clips store 2 followed by 2. The decoder cannot tell whether the second sample was 7 or 0.'},
        {html: soundTrial([['Original', ...clipCodes], ['Top bit', ...clipCodes.map(code => code[0])]], '12 bits → 4 × 1 = 4 bits'),
          note: 'Keeping only the top bit merges different amplitudes. Another lossy encoder can save bits by omitting an inaudible frequency from the stored data.'}
      ]
    },
    {
      id: 'lossy-lossless-summary', unit: 7, title: 'Lossy and lossless compression compared',
      lines: ['Lossy encoding can shrink video more than lossless. A lower picture resolution can keep callers on slow links in sync. Which details must stay clear?'],
      visual: grid(['Compare', 'Lossless', 'Lossy'], [
        ['Method', 'Encodes patterns. File size can grow.', 'Drops detail to save bits.'],
        ['Decoded', 'An exact copy.', 'Lost detail cannot be restored.'],
        ['Example', 'Text must match exactly.', 'A thumbnail can lose fine detail.']
      ])
    },
    {
      id: 'stream-on-a-budget', unit: 7, title: 'Audio compression for live streaming',
      lines: ['A ferry has a steady 96 kbit/s link. A buffer holds speech ready to play. The lossy stream omits sounds masked by louder speech. Every word stays clear.'],
      visual: grid(['Stream', 'Bit rate'], [['Lossless', '120 kbit/s'], ['Lossy', '72 kbit/s']]),
      frames: [
        {html: formula('120 − 96 = ? kbit/s'), note: 'How much data does the lossless stream drain from the buffer each second? Which stream could keep playing?'},
        {html: formula('120 − 96 = 24 kbit/s'), note: 'Lossless playback drains 24 kbit each second and eventually pauses. The 72 kbit/s stream fits the link and passengers can hear every word.'},
        {html: formula('150 kbit/s > 120 kbit/s'), note: 'A faster link can carry either stream. Choose lossless for analysis that needs every original sample.'}
      ]
    },
    {
      id: 'run-length-code', unit: 7, title: 'Run-length encoding (RLE)',
      lines: ['Read the sensor log from left to right. A run is a sequence of identical consecutive readings. Store each run as (count,\u00a0letter), counting the first letter too.',
        'Here a 3-bit count holds 1 to 7 readings. Each letter uses 8 bits. There is no padding.'],
      frames: [
        {html: runDiagram(rle.text), note: 'Where does each run end? Write the pairs in order.'},
        {html: runDiagram(rle.text, rle.runs), note: 'The last two Ws form a new run because three Ks separate them from the first six Ws.'},
        {html: runDiagram(rle.text, rle.runs) + formula(`${rle.originalBits} bits → ${rle.encodedBits} bits`), note: 'Three pairs use 3 × (3 + 8) bits. To decode, repeat each letter by its count in the order shown.'}
      ]
    },
    {
      id: 'run-cost-test', unit: 7, title: 'Run lengths and encoded size',
      lines: ['Each log contains four 8-bit letters. Each (count,\u00a0letter) pair uses 3 bits for the count and 8 for the letter.', 'Decode the first log. Then compare it with the second log.'],
      frames: [
        {html: formula(pairs(separated)), note: 'Expand the runs in order. Could the two A runs be joined?'},
        {html: logComparison(false), note: 'Each run costs 3 + 8 = 11 bits. Three counts cost more than the one letter saved. Predict the cost of the second log.'},
        {html: logComparison(true), note: 'The same number of readings can cost 33 bits or 11 bits in this format. Which feature of the input made the difference?'}
      ]
    },
    {
      id: 'bitmap-rle', unit: 7, title: 'Run-length encoding of bitmap pixels',
      lines: ['Read the pixels from left to right. Each original pixel uses one byte. Each (count,\u00a0colour) pair uses one byte for the count and one for the colour code.'],
      frames: [
        {html: runDiagram(pixelLog.text, pixelLog.runs, { bitmap: true, hideLast: true }), note: 'Complete the last pair. Why must the final green pixels start a new run?'},
        {html: runDiagram(pixelLog.text, pixelLog.runs, { bitmap: true }) + formula(`${pixelLog.originalBits / 8} bytes → ${pixelLog.encodedBits / 8} bytes`),
          note: 'The two white pixels separate the green runs. Decode the three pairs in order to recover all eight pixels.'}
      ]
    },
    {
      id: 'paper-run-length', unit: 7, paper: 'E010', title: 'Knowledge recall · Bitmap compression',
      points: ['Identify consecutive pixels of the same colour. [1]', 'Record the colour or pattern and the number of times it occurs in that run. [1]'],
      sample: 'Find consecutive pixels of the same colour in the stored order. For each run, store the number of pixels followed by one copy of their colour code.'
    },
    {
      id: 'restore-sample-run', unit: 7, title: 'Lossless compression of sound',
      lines: ['Six consecutive samples in a digital recording all have the value 12. Each (count,\u00a0sample\u00a0value) pair uses one byte for each field.'],
      frames: [
        {html: runDiagram(sampleValues), note: 'Each sample uses one byte. Pack these readings into one pair. How many bytes could you save?'},
        {html: runDiagram(sampleValues, [sampleRun]) + formula('6 bytes → 2 bytes'),
          note: 'To decode (6,\u00a012), repeat the value 12 six times. Lossless decoding restores every stored sample exactly.'}
      ]
    },
    {
      id: 'compression-methods-summary', unit: 7, title: 'Compression methods by file type',
      lines: ['Short runs can cost extra bits. Try RLE on BBBBAAB. Researchers measure ultrasonic calls. What must a bat research archive keep?'],
      visual: grid(['Data', 'One way to compress it'], [
        ['Text', `Use dictionary references for repeated words. RLE stores ${pair('count', 'character')} per run.`],
        ['Bitmap', `Store ${pair('count', 'colour code')} per run of adjacent pixels of the same colour.`],
        ['Vector', 'Store a shape once. Keep a reference and position for each copy.'],
        ['Sound', 'Reducing the sample rate or bit depth, or omitting inaudible frequencies, can permanently lose detail.']
      ])
    },
    {
      id: 'transfer-exact-or-lossy', unit: 7, title: 'Transfer task · Sending survey recordings',
      task: {prompt: 'A survey boat can send 48 kB each time its link opens. A file may be sent in parts. A lossless recording is 84 kB. A lossy copy is 40 kB and the speech is still clear.\nAn engineer needs the exact sample values. A reporter needs an intelligible copy during one opening. Considering each request separately, choose a file for each person. Use the link limit and the purpose in your reasons.', marks: 4,
        points: ['Engineer: choose the lossless file because every original digital sample is required.', '84 kB needs two openings, e.g. 48 kB then 36 kB.', 'Reporter: the lossy file fits one opening because 40 kB is at most 48 kB.', 'The loss of some detail is acceptable because the speech remains intelligible.'],
        sample: 'Send the engineer the lossless file in two parts, 48 kB then 36 kB, so every sample can be recovered. Send the reporter the 40 kB lossy file. It fits one opening and the spoken words are still clear.'}
    },
    {
      id: 'one-byte-revisited', unit: 7, kicker: 'Chapter recap', title: 'Interpreting a byte in different representations',
      lines: ['A receiver gets eight bits. The sender must also supply, or agree on, a rule for reading them.'],
      visual: formula('0101 0010'),
      frames: [
        {html: grid(['Reader', 'Rule'], [
          ['Meter', 'One unsigned binary integer'], ['Counter display', 'Two BCD digits'],
          ['Text display', 'ASCII table extract: 81 = Q, 82 = R, 83 = S']
        ]), note: 'Predict the three readings. Which bits would need to change?'},
        {html: grid(['Reader', 'Reading'], [
          ['Meter', '64 + 16 + 2 = 82'], ['Counter display', '0101 is 5 and 0010 is 2: the display reads 52.'],
          ['Text display', 'Code 82 selects R.']
        ]), note: 'The bits stayed the same. Each reader applied a different representation.'}
      ]
    }
  ];

  window.s1MediaSlides = [...characterSlides, ...imageSlides, ...soundSlides];
})();
