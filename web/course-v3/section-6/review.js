(() => {
  'use strict';
  const group = 'Chapter review';
  window.S6Review = [{
    id: 'case-evidence', group, title: 'Security and integrity across the life of a record', summary: true,
    visual: '<p class="int-prompt">A cycle library keeps a loan record for member 84. The source slip lists two loans. Follow the evidence as the record is entered, stored and sent.</p>' +
      '<table class="int-table"><thead><tr><th scope="col">Stage</th><th scope="col">Evidence</th><th scope="col">Decision and reason</th></tr></thead><tbody>' +
      '<tr><th scope="row">Collection</th><td>The member permits reminder texts. A sponsor requests the phone number.</td><td>Withhold it. The permission covers reminders.</td></tr>' +
      '<tr><th scope="row">Entry</th><td>Slip: 2. Typed: 3. Allowed: 0–5.</td><td>The range accepts 3. A visual check finds the mismatch. Correct the entry to 2.</td></tr>' +
      '<tr><th scope="row">Storage</th><td>A signed-in volunteer has read-only rights and requests a change.</td><td>Deny the write. The stored loan count stays 2.</td></tr>' +
      '<tr><th scope="row">Transfer</th><td>Bytes 84, 2 have sum 86. Bytes 84, 3 arrive with check value 86.</td><td>The receiver obtains 87. Request another copy. To keep the contents private as well, encrypt the transmission.</td></tr>' +
      '</tbody></table>'
  }, {
    id: 'tide-station', group, title: 'The tide station report',
    task: {
      kind: 'Teacher-written · Transfer', marks: 6,
      question: '<p>A volunteer reads a tide gauge, writes the measurement in the log, then copies the log into a computer.</p>' +
        '<table><thead><tr><th scope="col">Gauge</th><th scope="col">Log</th><th scope="col">Computer entry</th></tr></thead><tbody><tr><td>31 cm</td><td>13 cm</td><td>13 cm</td></tr></tbody></table>' +
        '<p>The entry must be a whole number from 0 to 80. A supervisor compares the computer entry with the log.</p>' +
        '<p>(a) Give the outcome of each check. Explain why the stored measurement is still wrong. [3]</p>' +
        '<p>(b) The supervisor must send the report over a shared network. It includes the volunteer’s home number, although the recipient only needs the tide reading. Give one change to the report to protect the volunteer’s privacy. Describe how to protect the contents if the transmission is intercepted. [3]</p>',
      points: [
        'The range check accepts 13 because it lies between 0 and 80 inclusive.',
        'The visual comparison finds that both the log and the computer entry say 13.',
        'The original log recorded 13 instead of the measured 31. The copy preserves that mistake.',
        'Omit the home number from the report sent to the recipient.',
        'Encrypt the report with a suitable key before transmission.',
        'An interceptor without the decryption key cannot read its contents.'
      ],
      sample: '13 is within the permitted range, so it passes validation. The screen and the log both show 13, so the visual check also passes. The volunteer wrote the measured 31 incorrectly in the original log. Remove the home number before sending the report. Encrypt the report before transmission so anyone intercepting it without the decryption key cannot understand it.'
    }
  }];
})();
