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

  function pixels(rows, cellSize, label) {
    const cells = rows.join('').split('').map(value =>
      `<span style="background:${value === '1' ? '#15675a' : '#f4f7f2'};border:1px solid #c2ccc7;box-sizing:border-box;aspect-ratio:1"></span>`
    ).join('');
    return `<div role="img" aria-label="${label}" style="display:grid;grid-template-columns:repeat(${rows[0].length},1fr);width:min(100%,${cellSize * rows[0].length}px);margin:.3rem auto">${cells}</div>`;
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
  const controlsStyle = 'display:flex;align-items:center;justify-content:center;gap:.65rem;flex-wrap:wrap;margin:.5rem 0';
  const chartLegend = '<span><b style="color:#15675a">━</b> Analogue signal</span><span><b style="color:#9e411e">●</b> Stored sample</span>';
  const wavePanel = `
    <div style="${controlsStyle}"><label>Rate <select data-rate><option value="4">4 Hz</option><option value="8">8 Hz</option><option value="16">16 Hz</option></select></label>
    <label>Resolution <select data-depth><option value="2">2 bits</option><option value="3">3 bits</option></select></label>
    ${button('wave-reset', 'Reset')}</div>
    <canvas data-wave width="820" height="200" style="display:block;width:100%;max-width:46rem;height:auto;margin:auto" aria-label="One second of a model sound signal and its stored amplitude levels" role="img"></canvas>
    <div style="${controlsStyle}">${chartLegend}</div>
    <div style="text-align:center;font-variant-numeric:tabular-nums" data-wave-summary aria-live="polite"></div>`;

  function mountWave(root) {
    const rate = root.querySelector('[data-rate]');
    const depth = root.querySelector('[data-depth]');
    const canvas = root.querySelector('[data-wave]');
    const summary = root.querySelector('[data-wave-summary]');
    const pen = canvas.getContext('2d');
    const x = time => 34 + time * 749;
    const y = amplitude => 159 - amplitude * 135;
    const reference = models.samplingModel(64, 8).samples;
    function draw() {
      const signal = models.samplingModel(Number(rate.value), Number(depth.value));
      pen.clearRect(0, 0, canvas.width, canvas.height);
      pen.lineWidth = 1;
      pen.strokeStyle = '#b6c6be';
      for (let level = 0; level < signal.levels; level++) {
        const row = y(level / (signal.levels - 1));
        pen.beginPath(); pen.moveTo(x(0), row); pen.lineTo(x(1), row); pen.stroke();
      }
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
        pen.strokeStyle = '#ca8c6c';
        pen.lineWidth = 2;
        pen.beginPath(); pen.moveTo(x(sample.time), y(sample.amplitude)); pen.lineTo(x(sample.time), y(sample.quantized)); pen.stroke();
        pen.fillStyle = '#9e411e';
        pen.beginPath(); pen.arc(x(sample.time), y(sample.quantized), 5, 0, Math.PI * 2); pen.fill();
      });
      pen.font = '15px system-ui, sans-serif';
      pen.fillStyle = '#385448';
      pen.textAlign = 'left';
      pen.fillText('Amplitude', x(0), 16);
      pen.fillText('1', 8, y(1) + 5);
      pen.fillText('0', 8, y(0) + 5);
      pen.fillText('0 s', x(0), 183);
      pen.textAlign = 'right';
      pen.fillText('1 s', x(1), 183);
      pen.textAlign = 'center';
      pen.fillText('Time', x(0.5), 184);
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
  }

  const rle = models.rleEncode('WWWWWWKKKWW', 3);
  const pairs = log => log.runs.map(run => `(${run.count}, ${run.symbol})`).join(' ');
  const separated = models.rleEncode('AACA');
  const repeated = models.rleEncode('AAAA');
  function logComparison(reveal) {
    const size = log => `${log.runs.length} × ${log.countBits + log.symbolBits} = ${log.encodedBits} bits`;
    return grid(['Log', 'A A C A', 'A A A A'], [
      ['Original', `${separated.originalBits} bits`, `${repeated.originalBits} bits`],
      ['Runs', pairs(separated), reveal ? pairs(repeated) : '?'],
      ['RLE size', size(separated), reveal ? size(repeated) : '?'],
    ]);
  }
  const codeStrip = text => codeRow([...text]);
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

  function badgeDrawing(circleX, label) {
    return `<div role="img" aria-label="${label}" style="position:relative;width:min(80%,13rem);aspect-ratio:100/60;margin:.3rem auto;background:#f4f7f2">
      <span style="position:absolute;left:10%;top:16.6667%;width:80%;height:66.6667%;background:#15675a"></span>
      <span style="position:absolute;left:${circleX - 15}%;top:25%;width:30%;height:50%;border-radius:50%;background:#c96d35"></span></div>`;
  }

  const imageSlides = [
    {
      id: 'unpack-an-icon', unit: 5, title: 'Bitmap pixels and colour codes',
      lines: ['A pixel is the smallest element in a bitmap. Each pixel has one colour.', 'In this file, 1 means green and 0 means cream. Rows run from left to right, starting at the top.'],
      visual: grid(['File header', 'Pixel data'], [['4 × 3 pixels · 1 bit per pixel', '011010010110']]),
      frames: [
        {html: codeRow(['0110', '1001', '0110']), note: 'Use the width to group the bits. Draw the three rows in order.'},
        {html: pixels(['0110', '1001', '0110'], 31, 'A four-by-three icon decoded from the bit stream.'), note: 'Read the picture back to a partner. Give one colour code for each pixel in turn.'},
        {html: pixels(['011', '010', '010', '110'], 26, 'The same stream decoded as three pixels across and four down.'), note: 'With a width of 3 and a height of 4, the same codes form a different picture. Explain why.'}
      ]
    },
    {
      id: 'bitmap-header', unit: 5, title: 'Bitmap file headers',
      lines: ['The header stores metadata, which can include a file type identifying a bitmap. The reader uses these fields to interpret the pixels.'],
      frames: [
        {html: grid(['Field in this example', 'Value'], [['Dimensions', '4 × 3 pixels'], ['Colour depth', '1 bit per pixel'], ['Compression', 'None'], ['Start of pixel data', 'Byte 32']]), note: 'If the reader started at byte 0, what might appear as colours?'},
        {html: grid(['Byte offset', 'Part of this file', 'What the reader finds'], [['0–31', 'Header', 'Dimensions, colour depth, compression and the data offset'], ['32 onwards', 'Pixel data', 'The first pixel code starts here']]), note: 'The offset tells the reader where the first pixel code begins. The compression field tells it whether it must unpack these data.'},
        {html: grid(['Change to the header', 'What the reader does'], [['Offset becomes 48 bytes', 'Skips 48 bytes before reading pixels'], ['Width becomes 6 pixels', 'Starts a new row after six pixel codes']]), note: 'Identify one field that changes the layout and one that changes where reading starts.'}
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
      lines: ['Lower the colour depth. Which shades merge in the leaf?',
        'Reset, then lower the image resolution. Which veins can you still distinguish? Compare the bytes used.'],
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
      visual: pixels(['001100','011110','110011','110011','011110','001100'], 18, 'Six by six pixel icon.'),
      frames: [
        {html: formula('6 × 6 image → 12 × 12 display area'), note: 'How many display pixels must reuse each stored colour?'},
        {html: formula('2 × 2 = 4 display pixels per original pixel'), note: 'The image still contains 36 pixels. Each stored colour is copied to four display pixels, so the file size stays the same.'},
        {html: formula('1,200 display pixels ÷ 10 inches = 120 pixels per inch'), note: 'Now measure the whole screen. It is 10 inches wide with 1,200 columns of pixels. The enlarged icon occupies just 12 of those columns. The file size is unchanged.'}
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
      lines: ['A drawing object is a mathematically defined shape. A drawing list stores commands for every object and its properties, such as fill and position. A circle needs a centre and radius.'],
      visual: grid(['Object', 'Position from top-left', 'Size and fill'],[
        ['Rectangle', 'Top-left (10, 10)', '80 × 40, green'],
        ['Circle', 'Centre (70, 30)', 'Radius 15, orange']
      ]),
      frames: [
        {html: formula('1. Rectangle &nbsp; 2. Circle'), note: 'Mark (0, 0) at the top left. In (x, y), count x to the right and y down. Mark the rectangle corner and circle centre. Sketch the shapes. What if you reversed the order?'},
        {html: badgeDrawing(70, 'An orange circle covers the right side of a green rectangle.'), note: 'The circle is drawn last. Reversing the order hides it behind the rectangle.'}
      ]
    },
    {
      id: 'edit-vector-object', unit: 5, title: 'Editing vector object properties',
      lines: ['A designer wants the orange disc on the left of the badge. The background must keep its position and size.'],
      frames: [
        {html: badgeDrawing(70, 'The orange disc is on the right.') + formula('Circle · centre (70, 30) · radius 15'), note: 'Which one property would you edit to move the disc to the left?'},
        {html: badgeDrawing(30, 'The same orange disc is now on the left of the unchanged badge.') + formula('Circle · centre (30, 30) · radius 15'), note: 'The list stores the circle as a separate drawing object. Editing its centre moves only that object.'},
        {html: grid(['Design change', 'Property to edit'], [['Make the disc larger in place', 'Circle radius'], ['Change the badge background', 'Rectangle fill']]), note: 'Explain why an editable vector master suits a badge that needs several versions.'}
      ]
    },
    {
      id: 'enlarge-an-icon', unit: 5, title: 'Scaling bitmap and vector graphics',
      lines: ['A theatre uses the same circular symbol on tickets and on a large entrance sign. The curved edge should stay smooth at both sizes.'],
      visual: '<div class="comparison"><div class="tile"><strong>Pixel grid</strong>' +
        pixels(['001100','011110','111111','111111','011110','001100'], 15, 'Enlarged grid circle with a stepped edge.') +
        '</div><div class="tile"><strong>Drawing object</strong><div role="img" aria-label="A smooth circle redrawn from its radius" style="width:90px;height:90px;border-radius:50%;background:#15675a;margin:.3rem auto"></div></div></div>',
      frames: [
        {html: formula('Radius 15 → radius 30'), note: 'How can a vector renderer double the circle’s size?'},
        {html: formula('Redraw the curve at the new radius.'), note: 'The vector renderer calculates the edge from the circle’s geometry at each size. This keeps the curve smooth on the large sign.'}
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
  const samplingSteps = [
    'Start at 0 ms. Which available level is closest to 0.62?',
    'Rounding to an available level is quantisation. Which code represents ⅔?',
    'The first two bits are 10. Encode the next two readings on paper.',
    'At 1 ms, 0.91 is closer to 1 than to ⅔. Look up its code.',
    'The next two bits are 11. Which level is closest to 0.08?',
    'At 2 ms, 0.08 is closer to 0 than to ⅓. What are the last two bits?',
    'Read the codes in time order. Which other input amplitudes would also give the first code?',
  ];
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
      lines: ['Each horizontal line marks an available amplitude. At 4 Hz all four readings are 0.5. Halfway between levels, this recorder rounds up.', 'Rate sets samples per second. Resolution sets bits per sample. Which control changes the time gaps? Which adds more heights?'],
      visual: wavePanel, mount: mountWave
    },
    {
      id: 'sample-time-gaps', unit: 6, title: 'Sampling rate and waveform detail',
      lines: ['A test signal rises and falls twice per second. Both settings on our recorder use the same four amplitude levels.', 'Keep the bits per sample fixed. Predict the effect of taking readings twice as often.'],
      frames: [
        {html: grid(['Sample time', '0 s', '¼ s', '½ s', '¾ s'], [['At 4 Hz', '10', '10', '10', '10']]), note: 'Each 0.5 rounds up to ⅔, code 10. The codes look constant. What could have happened between samples?'},
        {html: grid(['Time', '0 s', '⅛ s', '¼ s', '⅜ s'], [['At 8 Hz', '10', '11', '10', '00']]), note: 'The extra readings catch a peak and a trough. The waveform follows the original more closely in time. The two-bit amplitude steps stay the same.'}
      ]
    },
    {
      id: 'sample-level-accuracy', unit: 6, title: 'Sampling resolution and quantisation error',
      lines: ['Freeze the recorder at one instant. A normalised amplitude of 0.86 falls between available levels.', 'Both settings sample at the same time. Only the number of bits per reading changes.'],
      frames: [
        {html: grid(['Available codes', 'Available amplitudes'], [['2 bits · 4 levels', '0, 1/3, 2/3, 1'], ['3 bits · 8 levels', '0, 1/7, 2/7, 3/7, 4/7, 5/7, 6/7, 1']]), note: 'Choose the nearest level in each row. Which would give a smaller rounding error?'},
        {html: grid(['Reading 0.86', 'Restored level', 'Distance from reading'], [['2 bits', '1', '0.14'], ['3 bits', '6/7 ≈ 0.857', '≈ 0.003']]), note: 'Eight levels give a finer spacing. Now test an amplitude of exactly 1. Does this particular reading improve?'},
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
      lines: ['These four values are original greyscale samples. One format stores exact repeats; the other rounds each value to the nearest ten.', 'Try to reconstruct the original from each stored description.'],
      visual: formula('31 · 31 · 32 · 32'),
      frames: [
        {html: grid(['Exact repeats', 'Rounded values'],[['2 copies of 31, then 2 of 32', '4 copies of 30']]), note: 'Which description could also have come from a different original?'},
        {html: grid(['Lossless reconstruction', 'Lossy reconstruction'],[['31 · 31 · 32 · 32', '30 · 30 · 30 · 30']]), note: 'Lossless decoding restores the original data exactly. Lossy decoding cannot recover discarded distinctions.'}
      ]
    },
    {
      id: 'dictionary-message', unit: 7, title: 'Dictionary encoding for text',
      lines: ['A route display stores common words once in a dictionary. Its decoder reads one two-bit reference at a time.', 'It must reproduce every space and letter so that the message and place names survive exactly.'],
      visual: grid(['Reference', '00', '01', '10'], [['Entry', 'WEST', 'GATE', 'one space']]),
      frames: [
        {html: codeRow(['00', '10', '01']), note: 'Expand each reference in order. How would you send GATE WEST instead?'},
        {html: grid(['Reference sequence', 'First entry', 'Second', 'Third entry'], [['00 10 01', 'WEST', 'space', 'GATE'], ['01 10 00', 'GATE', 'space', 'WEST']]), note: 'Short references can replace repeated words throughout the timetable. Count the dictionary itself when deciding whether the file gets smaller.'}
      ]
    },
    {
      id: 'compression-by-medium', unit: 7, title: 'Lossless compression of vector graphics',
      lines: ['Each seat is a blue circle of radius 4. All seats must remain individually editable.'],
      frames: [
        {html: grid(['Seat', 'A', 'B', 'C'], [['Centre', '(8, 6)', '(20, 6)', '(32, 6)']]), note: 'Store one shape S. What else must the file keep to recover all three seats?'},
        {html: '<svg viewBox="0 0 360 86" role="img" aria-label="The seat plan reuses one blue circle of radius 4 at three centres on y = 6." style="display:block;max-width:510px;margin:auto"><g transform="translate(16 2) scale(8)"><path d="M0 6H40" fill="none" stroke="#83999c" stroke-width=".15"/><defs><circle id="reused-seat" r="4" fill="#4484a4" stroke="#254f67" stroke-width=".2"/></defs><use href="#reused-seat" x="8" y="6"/><use href="#reused-seat" x="20" y="6"/><use href="#reused-seat" x="32" y="6"/></g><g text-anchor="middle" font-family="system-ui" font-size="12" fill="white"><text x="80" y="54">S</text><text x="176" y="54">S</text><text x="272" y="54">S</text></g></svg>' + grid(['Seat centre', 'First instance', 'Second', 'Third'], [['(x, y)', '(8, 6)', '(20, 6)', '(32, 6)']]), note: 'Keep an ordered list of references to S with their positions. Each seat remains editable.'},
        {html: '<svg viewBox="0 0 360 100" role="img" aria-label="Three identical trees on a map beside a winding path" style="display:block;max-width:520px;margin:auto"><path d="M5 70Q100 25 170 60T355 46" fill="none" stroke="#dbc395" stroke-width="10"/><defs><g id="map-tree"><path d="M0 15V26" stroke="#785433" stroke-width="6"/><path d="M0 -18L16 5H10L20 17H-20L-10 5H-16Z" fill="#30654d"/></g></defs><use href="#map-tree" x="42" y="24"/><use href="#map-tree" x="147" y="73"/><use href="#map-tree" x="276" y="31"/></svg>',
          note: 'On paper, describe a lossless way to store 80 identical tree symbols on a map. Show how to move just one tree.'},
        {html: grid(['Shared definition', 'For each tree', 'Move one tree'], [['Shape and colours', 'Reference and coordinates', 'Edit only its coordinates']]),
          note: 'The decoder restores every tree at its own position. The shared shape stays unchanged.'}
      ]
    },
    {
      id: 'photo-preview', unit: 7, title: 'Compression choices for photographs',
      lines: ['The preview uses 16 levels per RGB channel. All insets show the same 24 × 16 pixels. The right image multiplies each colour difference by 30 to make it visible.'],
      visual: window.s1BitmapLab.preview, mount: window.s1BitmapLab.mountPreview,
      frames: [
        {html: grid(['Separate grey example', 'Left', 'Middle', 'Right'], [['Original', '101', '102', '103'], ['Rounded', '102', '102', '102']]),
          note: 'Each grey value rounds to the nearest allowed level. The nearby choices are 85, 102 and 119. Could a decoder tell which end was darker? Would this suit an archive?'},
        {html: grid(['Example files', 'Size', 'Purpose'], [['Lossless master', '900 kB', 'Compare exact colours'], ['Lossy thumbnail', '110 kB', 'Browse a catalogue']]),
          note: 'These sizes are illustrative. The leaf shows measured pixel changes, not file sizes.'}
      ]
    },
    {
      id: 'fewer-audio-samples', unit: 7, title: 'Lossy compression of sound',
      lines: ['The master must keep all four readings. Compare two ways of reducing the data for a listening copy.'],
      frames: [
        {html: grid(['Sample time', '1', '2', '3', '4'], [['Original', '2', '7', '2', '1'], ['Keep alternate samples', '2', '—', '2', '—']]), note: 'This halves the sampling rate. Can the decoder work out the two missing readings from the remaining pair?'},
        {html: grid(['Clip', '1 · kept', '2 · discarded', '3 · kept', '4 · discarded'], [['A', '2', '7', '2', '1'], ['B', '2', '0', '2', '6']]), note: 'Both clips produce the same pair. Fewer samples per second take fewer bits, but the missing values cannot be reconstructed exactly.'},
        {html: grid(['Another trial', 'Codes for 2, 7, 2, 1'], [['Original · 3 bits each', '010 · 111 · 010 · 001'], ['Keep only the top bit', '0 · 1 · 0 · 0']]), note: 'Fewer bits make different amplitudes share a code. Both trials lose data. A third method selects frequencies. A speech recording may also contain an inaudible high tone. Removing that tone saves bits but changes the recording.'}
      ]
    },
    {
      id: 'lossy-lossless-summary', unit: 7, title: 'Lossy and lossless compression compared',
      lines: ['Video calls need a steady flow of data. Lossy encoding can shrink video more than lossless. A lower picture resolution can keep callers on slow links in sync. Which details must remain clear?'],
      visual: grid(['Compare', 'Lossless', 'Lossy'], [
        ['Method', 'Encodes the same information using fewer bits.', 'Permanently removes some detail to reduce the number of bits.'],
        ['After decoding', 'The original data can be reconstructed exactly.', 'Once detail has been discarded, the original data cannot be reconstructed exactly.'],
        ['When to choose', 'Use it when every value must be exact, as in a text file.', 'Use it when a smaller file matters and the remaining quality is sufficient, as in a thumbnail.']
      ])
    },
    {
      id: 'stream-on-a-budget', unit: 7, title: 'Audio compression for live streaming',
      lines: ['A ferry receives live speech at up to 96 kbit/s. Its buffer holds audio ready to play.', 'The smaller copy drops sounds masked by louder speech. Every word is still clear.'],
      visual: grid(['Trial', 'Bits needed for 1 s of speech'], [['Exact digital samples (lossless)', '120 kbit'], ['Listening copy (lossy)', '72 kbit']]),
      frames: [
        {html: formula('Playback needs 120 kbit. The link delivers 96 kbit.'), note: 'How many bits does the exact stream lose from its buffer in one second? Which trial could keep playing?'},
        {html: formula('120 − 96 = 24 kbit short each second'), note: 'The exact stream eventually runs out of buffered sound and pauses. The 72 kbit stream fits the link with enough detail for the passengers.'},
        {html: formula('A 150 kbit/s link can carry either trial.'), note: 'For exact analysis choose lossless when the link can carry it. A low-resolution video might already fit too. What if the audience only needs a small preview?'}
      ]
    },
    {
      id: 'run-length-code', unit: 7, title: 'Run-length encoding (RLE)',
      lines: ['A sensor log stores one character per reading, in time order. Run-length encoding (RLE) stores consecutive repeats as a count and one copy of the character.', 'Each count uses 3 bits and each letter 8 bits. All runs here fit the count field.'],
      visual: codeStrip(rle.text),
      frames: [
        {html: formula('Where does each run end?'), note: 'Write the pairs before revealing them.'},
        {html: formula(pairs(rle)), note: 'The final W begins a new run because K readings separate the two W runs.'},
        {html: formula(`${rle.originalBits} bits → ${rle.encodedBits} bits`), note: 'Three pairs use 3 × (3 + 8) bits. Repeat each letter by its count to recover every reading.'}
      ]
    },
    {
      id: 'run-cost-test', unit: 7, title: 'Run lengths and encoded size',
      lines: ['A log stores four eight-bit status letters. Its RLE format spends three additional bits on each run count.', 'Decode a different packet first. Then compare two four-letter logs using the same format.'],
      frames: [
        {html: formula(pairs(separated)), note: 'Expand the runs in order. Could the two A runs be joined?'},
        {html: logComparison(false), note: 'Each run costs 3 + 8 = 11 bits. Three counts cost more than the one letter saved. Predict the cost of the second log.'},
        {html: logComparison(true), note: 'The same number of readings can cost 33 bits or 11 bits in this format. Which feature of the input made the difference?'}
      ]
    },
    {
      id: 'bitmap-rle', unit: 7, title: 'Run-length encoding of bitmap pixels',
      lines: ['An indicator strip stores one colour byte per pixel, from left to right. Each encoded pair uses two bytes: a pixel count and a colour code.'],
      visual: pixels(['11110011'], 35, 'One row of eight pixels: four green, two white, then two green.'),
      frames: [
        {html: formula('4 green · 2 white · ?'), note: 'Complete the last run. Why must the final green pixels start a new pair?'},
        {html: formula('(4, green) · (2, white) · (2, green)'), note: 'Read each pair back into pixels. All eight colours return in order. Three pairs use 6 bytes instead of 8.'}
      ]
    },
    {
      id: 'paper-run-length', unit: 7, paper: 'E010', title: 'Knowledge recall · Bitmap compression',
      points: ['Identify consecutive pixels of the same colour. [1]', 'Record the colour or pattern and the number of times it occurs in that run. [1]'],
      sample: 'Find consecutive pixels of the same colour in the stored order. For each run, store the colour code once with the number of consecutive pixels of that colour.'
    },
    {
      id: 'restore-sample-run', unit: 7, title: 'Lossless compression of sound',
      lines: ['A digital recording has a quiet stretch. Six consecutive eight-bit readings all have the value 12.', 'In this format a count takes one byte and a sample value takes one byte.'],
      frames: [
        {html: formula('12 · 12 · 12 · 12 · 12 · 12'), note: 'Pack the readings into one pair. How many bytes could you save?'},
        {html: formula('(6, 12) → 12 · 12 · 12 · 12 · 12 · 12'), note: 'The pair uses 2 bytes instead of 6. The restored digital samples match exactly. Lossless decoding preserves what the recorder actually stored.'}
      ]
    },
    {
      id: 'compression-methods-summary', unit: 7, title: 'Compression methods by file type',
      lines: ['Short runs can cost more in counts than they save. Try RLE on BBBBAAB. Researchers measure calls above human hearing. Would you remove those frequencies from a bat research archive? Why?'],
      visual: grid(['Data', 'One way to compress it'], [
        ['Text', 'Use short dictionary references for repeated words. For consecutive identical characters, RLE stores one character and a count per run.'],
        ['Bitmap', 'For each run of consecutive pixels of the same colour, store the colour once and the number of pixels.'],
        ['Vector', 'Store a repeated shape once. Keep a reference and position for each copy so the drawing can be reconstructed.'],
        ['Sound', 'Reduce the sample rate, use fewer bits per sample or omit inaudible frequencies. Each discards information permanently.']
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
