(() => {
  'use strict';

  const slides = [];
  const property = '6.1 · Security, privacy and integrity';
  const identity = '6.1 · Identity and access rights';
  const keys = '6.1 · Encryption and digital signatures';
  const defence = '6.1 · Protecting computer systems';
  const threats = '6.1 · Threats and precautions';
  const choice = '6.1 · Choosing security measures';

  const lead = s => '<p class="sec-lead">' + s + '</p>';
  const ask = s => '<p class="sec-question">' + s + '</p>';
  const example = s => '<p class="sec-example"><b>Worked answer</b> ' + s + '</p>';
  const activity = (id, label) => '<button type="button" class="sec-link activity-entry" data-s6-activity="' + id + '">' + label + '</button>';
  const links = (...items) => '<div class="sec-links">' + items.join('') + '</div>';
  const table = (head, rows, extra = '') => '<table class="sec-table ' + extra + '"><thead><tr>' +
    head.map(s => '<th scope="col">' + s + '</th>').join('') + '</tr></thead><tbody>' +
    rows.map(row => '<tr><th scope="row">' + row[0] + '</th>' + row.slice(1).map(s =>
      '<td>' + s + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
  function screen(group, id, title, visual, summary = false) {
    slides.push({group, id, title, visual, summary});
  }
  function trace(group, id, title, count, draw, options) {
    const slide = {group, id, title, frames: Array.from({length: count}, (_, i) => ({
      html: draw(i, options?.values[0])
    }))};
    if (options) {
      slide.visual = '<label class="sec-setting">' + options.label + ' <select aria-label="' + options.label + '">' +
        options.values.map(v => '<option>' + v + '</option>').join('') + '</select></label>';
      slide.mount = (root, state) => {
        const select = root.querySelector('select');
        state.value ??= options.values[0];
        select.value = state.value;
        select.onchange = () => {
          state.value = select.value;
          root.dispatchEvent(new Event('restart-frames'));
        };
      };
      slide.onFrame = (root, i) => {
        root.querySelector('.frame').innerHTML = draw(i, root.querySelector('select').value);
      };
    }
    slides.push(slide);
  }
  function paper(group, key, title) {
    slides.push({group, id: 'paper-' + key.toLowerCase(), title, paper: key});
  }
  function task(group, id, title, marks, question, points, sample) {
    slides.push({group, id, title, task: {kind:'Teacher-written · Transfer', marks, question, points, sample}});
  }

  function appointmentCopy(label, time, changed = false) {
    return '<section class="id-paper"><div class="id-file-caption">' + label + '</div>' +
      '<dl><dt>Patient</dt><dd>Mira</dd><dt>Visit</dt><dd>V-07</dd><dt>Time</dt><dd class="' +
      (changed ? 'id-edited' : '') + '" data-record-time>' + time + '</dd></dl></section>';
  }

  function biometricReader(i, matches) {
    // Fifty abstract feature positions, permuted so the match count can be read from the map.
    const spots = Array.from({length:50}, (_, n) => {
      const match = ((n * 17 + 11) % 50) < matches;
      const state = i === 0 ? 'empty' : i === 1 ? 'sample' : match ? 'match' : 'miss';
      return '<i class="id-spot id-spot-' + state + '" aria-hidden="true">' +
        (state === 'miss' ? '×' : state === 'match' ? '•' : '') + '</i>';
    }).join('');
    const percent = matches * 2;
    const score = i >= 2 ? percent + ' / 100' : '—';
    const verdict = i === 3 ? (percent >= 80 ? 'ACCEPT' : 'REJECT') : 'Pending';
    return '<figure class="id-reader"><div class="id-reader-map"><span class="id-file-caption">Reader · 50 feature positions</span>' +
      '<div class="id-spots" role="img" aria-label="' + (i < 2 ? 'Feature comparison pending' : matches + ' of 50 positions match') + '">' + spots +
      '</div><small>' + ['Awaiting a fresh capture','Capture ready for comparison','• Match　× Difference','• Match　× Difference'][i] + '</small></div>' +
      '<div class="id-reader-result"><span class="id-file-caption">Match threshold ≥ 80</span><strong data-score>' + score +
      '</strong><div class="id-meter" aria-hidden="true"><span style="width:' + (i >= 2 ? percent : 0) + '%"></span><i></i></div>' +
      '<div class="id-meter-key"><span>0</span><b>80</b><span>100</span></div>' +
      '<p>' + (i >= 2 ? matches + ' matches ÷ 50 × 100 = ' + percent : 'Stored reference · 50 features') +
      '</p><b data-biometric-decision class="' + (i < 3 ? '' : percent >= 80 ? 'id-pass' : 'id-stop') + '">' + verdict + '</b></div></figure>';
  }

  function xorRegister(ch, i) {
    const byte = ch.charCodeAt(0), key = 13, ciphertext = byte ^ key;
    const binary = n => n.toString(2).padStart(8,'0');
    const hex = n => n.toString(16).toUpperCase().padStart(2,'0');
    const row = (label, word, markChanged = false) => '<div class="id-register-row"><b>' + label + '</b>' +
      [...word].map((bit,n) => '<span class="' + (markChanged && binary(key)[n] === '1' ? 'id-flipped' : '') + '">' + bit + '</span>').join('') + '</div>';
    return '<figure class="id-register"><figcaption>Sender’s register · labels in hexadecimal, bits from left to right</figcaption>' +
      row('Plain ' + ch + ' · ' + hex(byte),binary(byte)) + row('Key · 0D',binary(key)) +
      row('Cipher · ' + (i >= 1 ? hex(ciphertext) : '?'),i >= 1 ? binary(ciphertext) : '········',i >= 1) +
      '</figure>';
  }

  function officeKey(kind, inUse = false) {
    return '<span class="id-physical-key ' + (kind === 'private' ? 'id-private-key' : '') + (inUse ? ' id-key-used' : '') +
      '"><svg viewBox="0 0 44 20" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="M16 10h23m-5 0v6m-6-6v4"/></svg>' +
      'O1.' + (kind === 'private' ? 'priv' : 'pub') + '</span>';
  }

  function keyChannel(i) {
    const key = i === 1, cipher = i === 3;
    const transfer = key || cipher;
    const direction = key ? 'Office to teacher' : 'Teacher to office';
    const payload = key ? 'O1.pub' : 'C7';
    const label = transfer ? direction + ' · ' + payload : 'No data sent';
    return '<div class="id-key-channel" role="img" aria-label="Network this step · ' + label + '">' +
      '<strong>Network</strong><samp>' + (transfer ? payload : 'Idle') + '</samp>' +
      '<svg width="100%" height="22" aria-hidden="true">' +
      (transfer ? '<defs><marker id="id-route-tip" markerUnits="userSpaceOnUse" markerWidth="15" markerHeight="16" refX="14" refY="8" orient="auto">' +
        '<path d="M0 0L15 8L0 16Z" fill="#176955"/></marker></defs>' : '') +
      '<line x1="0%" x2="100%" y1="11" y2="11" stroke="#90a49a" stroke-width="2"/>' +
      (transfer ? '<line x1="' + (key ? '100%' : '0%') + '" x2="' + (key ? '3%' : '97%') +
        '" y1="11" y2="11" stroke="#176955" stroke-width="4" marker-end="url(#id-route-tip)"/>' : '') +
      '</svg><small>' + (key ? 'Key copy' : cipher ? 'Ciphertext' : 'No traffic') + '</small></div>';
  }

  trace(property, 'personal-record', 'Security, privacy and integrity of data', 4, i => {
    const record = i === 3 ? '04:50' : '14:50';
    return lead('Mira permits the clinic to use this record to arrange her visit. Compare the two copies, then check who else received one.') +
      '<figure class="id-clinic"><div class="id-files">' + appointmentCopy('Mira’s appointment slip', '14:50') +
      appointmentCopy('Clinic register · authorised', record, i === 3) + '</div>' +
      '<figcaption class="id-file-caption">Disclosure log · outside the permitted audience</figcaption>' +
      table(['Recipient','Event','Copy received'],[
        ['Stranger',i >= 1 ? 'Request denied' : 'No request','None'],
        ['Advertiser',i >= 2 ? 'Clerk forwards a copy' : 'No disclosure',i >= 2 ? 'V-07 · 14:50' : 'None']
      ],'id-log') + '</figure>' +
      ask(['The clinic stores an accurate time. Who is allowed to use it, and for what?',
        'The stranger tried to open the file. Point to the log entry showing whether any data left the clinic.',
        'An authorised clerk sends an accurate copy to an advertiser. Which property is harmed by that disclosure?',
        'Which time changed? Did the advertiser’s earlier copy change too?'][i]);
  });

  screen(property, 'properties-summary', 'Security, privacy and integrity compared',
    table(['Property','What to look for','English answer'], [
      ['Data security','Access, change, loss or damage','Protect data against unauthorised access or alteration, and against loss or damage.'],
      ['Data privacy','Who may receive or use personal information?','Disclose personal information only to authorised recipients. Respect the permitted use.'],
      ['Data integrity','Does the record still represent the original fact?','Keep data accurate, complete, consistent and up to date during storage, processing and transfer.']
    ]) + example('Access controls blocked the stranger. Sending Mira’s correct time to an advertiser without consent breached privacy. Changing 14:50 to 04:50 damaged the register’s integrity.'), true);

  trace(property, 'system-and-data', 'Why protect both data and computer systems?', 3, i =>
    lead('A visitor desk uses RouteDesk to print passes from Routes.csv. Each incident starts from the same working system.') +
    table(['Independent incident','Routes.csv · route R7','RouteDesk · issue a pass'], [
      ['Start','East Gate · staff copy','Pass printed: East Gate'],
      ['Program damaged',i >= 1 ? 'East Gate · intact staff copy' : '—',i >= 1 ? 'Program unavailable · no pass' : '—'],
      ['File disclosed',i >= 2 ? 'East Gate · outsider has a copy' : '—',i >= 2 ? 'Pass printed: East Gate' : '—']
    ]) + ask(['If the disk copy survives but the service stops, can the clerk issue a route?',
      'An intact file still needs a working system. Now consider a running system that sends a file to the wrong person.',
      'Point to one failure that stops the service and another that exposes the file. Each needs a different protection.'][i]));
  screen(property, 'protection-targets-summary', 'Data security and computer system security',
    table(['Protect','What could happen?','What the protection achieves'], [
      ['The system','Malware (harmful software) stops RouteDesk printing passes on the stand-alone PC.','Scan and isolate detected malware so the computer can continue running safely.'],
      ['The data','A readable copy of Routes.csv leaves a network server.','Encrypt the file. This turns readable data into a form that needs the right key to read.'],
      ['Both together','A working machine can disclose data. A protected file can sit on a failed machine.','Protect access to the data and keep the service able to process it.']
    ]) + example('The dispatcher needs both the correct route file and a working route service. A backup can restore a lost file, but the service must also be made usable.'), true);
  paper(property, 'E045', 'Two properties of data');
  task(property, 'rescue-register', 'The rescue register', 3,
    '<p>A rescue centre can still open its register. An assistant sends a complete, accurate list of volunteers’ home addresses to a sports club without permission. Later, a fault stops the centre’s dispatch program. An intact copy of the list remains on another disk.</p><p>(a) Identify one property harmed by the disclosure and explain why. [2]<br>(b) Explain why keeping the copy alone cannot continue dispatch. [1]</p>',
    ['Privacy or data security. Explain one.','Privacy concerns who may receive personal addresses. Data security also failed because the club gained unauthorised access to the list.','Dispatch also needs working software and a functioning system to use the surviving data.'],
    'The volunteers lost privacy because their home addresses went to an unauthorised club. The copy preserves the data, but dispatch also needs a working program to use it.');

  trace(identity, 'account-rights', 'User accounts, passwords and access rights', 4, (i, operation) => {
    const write = operation === 'Change seat count';
    const record = i === 3 && write ? '18' : '16';
    return '<div class="id-request"><b>Hall B · seating file</b><code>' + (write ? 'SET seats = 18' : 'READ seats') +
      '</code><span>Original record: 16 seats</span></div>' +
      lead('Each column is a separate run on this file. Both people enter the correct password for their own account.') +
      table(['Same request','Usher account · read only','Planner account · read and write'],[
        ['Identity check',i >= 1 ? 'Authenticated' : 'Waiting',i >= 1 ? 'Authenticated' : 'Waiting'],
        [operation,i >= 2 ? (write ? 'Denied' : 'Allowed') : 'Waiting',i >= 2 ? 'Allowed' : 'Waiting'],
        ['File after request','16 seats',record + ' seats']
      ],'sec-compare') +
      ask(['Predict whether a correct login is enough to change the file.',
        'Both passwords were accepted. Apply each account’s permissions to the same request.',
        'The permission decisions are known. Predict the file contents for each separate run.',
        'Authentication checks identity. Authorisation checks whether this identity may perform this operation.'][i]);
  }, {label:'Request in both runs',values:['Change seat count','Read seat count']});

  // Fixed examples are rendered as text. No credential input, form or network request.
  function preset(value, secret = false) {
    const icon = secret ? '<rect x="4" y="9" width="14" height="11" rx="2"/><path d="M7 9V6a4 4 0 0 1 8 0v3M11 13v3"/>' :
      '<circle cx="11" cy="6" r="4"/><path d="M3 20a8 7 0 0 1 16 0"/>';
    return '<span class="id-field"><svg aria-hidden="true" viewBox="0 0 22 22">'+icon+'</svg>'+value+'</span>';
  }
  trace(identity, 'password-authentication', 'Passwords authenticate a claimed identity',3,i=>
    lead('Theatre booking desk · Compare the last character in two preset passwords.')+
    table(['Demo','Sign in · A','Sign in · B'],[
      ['Account',preset('usher17'),preset('usher17')],
      ['Example entry',preset('Cedar-8',true),preset('Cedar-3',true)],
      ['Identity check',i?'Match':'Predict',i?'Mismatch':'Predict'],
      ['Session',i===2?'Opened · read only':'Waiting',i===2?'None':'Waiting']
    ],'sec-compare id-signin')+
    ask(['Could both entries match the same password?','Which attempt opens a session?',
      'A can read the seat count. Why is changing it still denied? Choose a long, unique password.'][i])+
    '<button type="button" class="s6-password-flash-entry" data-deck-password>Open password flash demo</button>'+
    '<span class="id-flash-caption">Two manual flashes · recall exercise</span>');
  slides.at(-1).actions = ['Check sign-ins','Show access','Checked'];
  trace(identity, 'biometric-match', 'Biometrics · enrolment and authentication', 4, (i, sample) => {
    const matches = sample === 'New capture A' ? 44 : 31;
    return lead('At enrolment, a fingerprint reader stores a template made from distinctive features. This teaching reader compares a fresh capture at 50 positions.') +
      (i?biometricReader(i, matches):
        '<figure class="ridge-sample"><div><img src="media/nist-biometric-fingerprints.jpg" alt="Six fingerprint images. The marked area highlights ridges on the upper central print."></div>'+
        '<figcaption>N. Hanacek/NIST · Look at the marked ridges. The scores that follow are invented.</figcaption></figure>') +
      ask(['How can the system test the next visitor against this account?',
        'The fresh sample is ready. Compare each position with the enrolled reference.',
        'Read the score on the scale. A score of at least 80 meets this reader’s rule. Predict the login result.',
        matches >= 40 ? 'The reader accepts the identity claim. File permissions still determine which operations are allowed.' :
          'The score falls below the threshold. A genuine user can also be rejected after a poor capture.'][i]);
  }, {label:'Sensor input',values:['New capture A','New capture B']});
  screen(identity, 'biometric-examples', 'Biometrics · face, fingerprint and iris',
    table(['Method','Feature compared'],[
        ['Facial recognition','Train a model on many face images to recognise features. A camera captures a new face. The model extracts its features and compares them with the enrolled template.'],
        ['Fingerprint recognition','Patterns of ridges in a fingertip.'],
        ['Iris recognition','Patterns in the coloured ring around the pupil.']
      ]) + ask('The reader expressed the share of matching features as a score out of 100. A different model estimates a match probability of 0.91 on a 0–1 scale. Its minimum is 0.95. Accept or reject? Could it reject the real owner?'));
  screen(identity, 'identity-summary', 'Accounts, passwords, biometrics and access rights',
    table(['Method','Action','Consequence'],[
      ['User account','Identify a distinct user and bind that identity to permissions.','The system can apply that user’s rights.'],
      ['Password','Check the supplied secret for the claimed account.','Reject login if the secret is wrong.'],
      ['Biometrics','Compare fresh physical features with an enrolled template.','Rejecting the real user is false rejection. Accepting an impostor is false acceptance.'],
      ['Access rights','Check the identified user’s rights for this file or table and operation.','A read-only user may view it. Changing or deleting it requires the relevant permission.']
    ])+example('The assistant can sign in with her fingerprint. Her account has read-only rights, so the system rejects her attempt to change the timetable.'), true);
  task(identity,'two-volunteers','Two volunteers at a shelter',3,
    '<p>Neha and Bo use the same stand-alone computer. Both may view the animal register. Only Neha may delete an entry. Bo signs in correctly, then requests deletion.</p><p>Describe the two decisions the system makes and state the final effect on the register. [3]</p>',
    ['Authentication succeeds when Bo supplies valid evidence for his own account.','The system checks Bo’s delete permission and denies the operation.','The entry stays in the register.'],
    'The system confirms Bo’s identity using his account evidence. Bo can read the register but lacks permission to delete an entry. The system denies deletion and keeps the entry.');

  trace(keys,'encryption-keys','Encryption · plaintext, ciphertext and a key',4,(i, message) => {
    const original = message.charCodeAt(0);
    const encrypted = original ^ 13;
    const hex = n => n.toString(16).toUpperCase().padStart(2,'0');
    return lead('Plaintext is readable data. XOR turns this byte into ciphertext by flipping each bit whose key bit is 1. Read each column vertically.') +
      xorRegister(message, i) +
      table(['Receiver in each run','Received byte','Recovered text'],[
        ['Key 0D · matches',i >= 2 ? hex(encrypted) : '—',i >= 3 ? message + ' · original' : '—'],
        ['Key 0C · differs',i >= 2 ? hex(encrypted) : '—',i >= 3 ? String.fromCharCode(encrypted ^ 12) + ' · wrong text' : '—']
      ],'sec-compare') +
      ask(['Predict what someone without the correct key should be able to read from a securely encrypted message.',
        'The ciphertext exists at the sender. What will cross the channel?',
        'Both copies contain the same ciphertext. Which receiver restores the original byte?',
        'This small XOR example lets us inspect each value. Real confidential data needs a secure encryption algorithm and protected keys.'][i]);
  },{label:'Plaintext character',values:['M','P']});
  trace(keys,'public-key-pair','Public and private keys · who owns the pair?',5,i => {
    return lead('A teacher sends mark 46 privately. C7 will stand for its encrypted form. The office owns the key pair O1.pub and O1.priv.') +
      '<figure class="id-key-route"><section><h2>Teacher</h2><div class="id-held-key">' +
      (i >= 1 ? officeKey('public',i===2) + '<small>Trusted copy</small>' : 'No key yet') +
      '</div><p>Mark <b>46</b>' + (i >= 2 ? '<span>Encrypted <b>C7</b></span>' : '') + '</p></section>' +
      keyChannel(i) +
      '<section><h2>Office</h2><div class="id-held-key">' + officeKey('public') + officeKey('private',i===4) + '</div>' +
      '<p>' + (i >= 3 ? 'Received <b>C7</b>' : 'Waiting') + (i >= 4 ? '<span>Recovered <b>46</b></span>' : '') + '</p></section></figure>' +
      ask(['Which office key can be copied to the teacher while the decryption key stays at the office?',
        'The teacher gets the office public key from a verified school directory. Which private key matches it?',
        'The teacher used the office public key to encrypt a copy of 46. What should cross the network?',
        'Both ends now hold C7. Which local office key can recover the mark?',
        'Only the office needed the private key. The teacher used a trusted public copy. C7 is a classroom ciphertext label.'][i]) +
      links(activity('shared-key','Try shared-key encryption'),activity('key-pair','Choose which key to share'),activity('public-key','Choose the encryption and decryption keys'));
  });
  screen(keys,'encryption-methods-summary','Shared-key and public-key encryption',
    lead('Both methods transform plaintext into ciphertext. The intended recipient uses the appropriate key and algorithm to restore readable data.') +
    table(['Same confidential message','Symmetric encryption','Public-key encryption'],[
      ['Encrypt a copy','Use the shared secret key.','Use the recipient’s trusted public key.'],
      ['Recover the plaintext','Use the same secret key.','Use the recipient’s matching private key.'],
      ['What must stay secret?','Both parties protect the shared key.','The recipient protects the private key.']
    ]) + example('Anyone who copies the encrypted file receives ciphertext. Without the decryption key they cannot understand its contents.'),true);

  screen(keys,'signature-need','Digital signatures · why sign a readable message?',
    lead('The loading bay can be public. Now the ferry crew must check who approved the instruction. They see only the copy on the right.') +
    '<figure class="id-notices"><div class="id-files"><section class="id-paper"><div class="id-file-caption">Dock office · approved original</div>' +
      '<dl><dt>Order</dt><dd>F-12</dd><dt>From</dt><dd>Dock</dd><dt>Load at</dt><dd>Bay 4</dd></dl></section>' +
      '<section class="id-paper"><div class="id-file-caption">Ferry bridge · received copy</div><dl><dt>Order</dt><dd>F-12</dd><dt>From</dt><dd>Dock</dd>' +
      '<dt>Load at</dt><dd class="id-edited">Bay 7</dd></dl></section></div></figure>' +
    ask('A hash gives a short value called a digest. Anyone can hash a changed instruction, so the digest alone cannot identify the sender. The dock signs with its private key. Which key should the crew use to verify the signature?'));
  trace(keys,'digital-signature-trace','Digital signature · check two deliveries',7,(i, key) => {
    const trusted = key === 'Dock public key';
    const signed = i >= 2 ? 'S1' : '—';
    const comparison = changed => (!trusted ? 'Key mismatch' : changed ? 'D7 ≠ D4 · FAIL' : 'D4 = D4 · PASS');
    return lead('Simplified exam model. Both deliveries start with the same signed instruction. D4 and D7 represent different digests.') +
      table(['At this stage','Unchanged route','Changed route'],[
        ['Dock signs Bay 4',i === 0 ? 'Bay 4' : 'D4 / ' + signed,i === 0 ? 'Bay 4' : 'D4 / ' + signed],
        ['Ferry · text + signature',i >= 3 ? 'Bay 4 + S1' : '—',i >= 3 ? 'Bay 7 + S1' : '—'],
        ['Hash received text',i >= 4 ? 'D4' : '—',i >= 4 ? 'D7' : '—'],
        ['Digest from S1',i >= 5 ? (trusted ? 'D4' : 'Unavailable') : '—',i >= 5 ? (trusted ? 'D4' : 'Unavailable') : '—'],
        ['Final check',i >= 6 ? comparison(false) : 'Pending',i >= 6 ? comparison(true) : 'Pending']
      ],'sec-compare') +
      ask(['Hash the dock’s original message. Both copies start at the same point.',
        'The dock has digest D4. Which private key can link a signature to the dock?',
        'The dock encrypted D4 using its private signing key to create S1. Send the readable instruction with S1.',
        'Only one instruction changed during delivery. Independently hash each received text using the same algorithm.',
        'Use the selected public key to decrypt S1 and recover the signed digest in the exam model.',
        'Compare the recovered digest with the fresh digest. Can both checks establish an unchanged instruction?',
        trusted ? 'A match supports origin and unchanged content. An originally incorrect instruction can still pass.' :
          'This key cannot recover the dock’s signed digest. Neither route can establish the dock’s signature with this key.'][i]);
  },{label:'Verification key in both runs',values:['Dock public key','Other public key']});
  screen(keys,'signature-summary','Digital signatures · creation and verification',
    lead('The dock hashes Bay 4 to D4 and signs D4 with its private key. The ferry receives readable text and signature S1.')+
    table(['Ferry check','Unchanged','Changed'],[
      ['Received text','Bay 4','Bay 7'],
      ['Hash of received text','D4','D7'],
      ['Digest recovered with the dock’s trusted public key','D4','D4'],
      ['Result','Match · supports origin and integrity','Mismatch · reject']
    ])+ask('Exam model: encrypt the digest to sign and decrypt it to verify. Why is the message still public?')+
    links(activity('sign-verify','Choose the signing and verification keys'),
      activity('signature-map','Transfer · verify a teacher’s report')),true);
  screen(keys,'encryption-signature-summary','Encryption and digital signatures compared',
    table(['Same dock instruction','Public-key encryption','Digital signature'],[
      ['Need','Hide the content from other readers.','Check the sender and whether the content changed.'],
      ['Sender uses','Recipient’s public key on the message.','Sender’s private key on its digest.'],
      ['Receiver uses','Recipient’s private key to recover plaintext.','Sender’s trusted public key and a fresh digest to check the signature.'],
      ['What another reader sees','Ciphertext if only the encrypted copy is sent.','Readable message if it was sent without encryption.']
    ])+example('The notice is public, so readers may see the text. Signing its digest lets them check that the approved wording arrived unchanged.'),true);
  paper(keys,'E6S03','Data received across the internet');
  task(keys,'public-notice','A public closure notice',3,
    '<p>A port must publish its closure notice for everyone to read. The harbourmaster signs a notice saying Friday, although the correct day is Thursday. A reader receives the unchanged signed notice.</p><p>State the expected signature-check result and explain what it establishes about the wording and the day itself. [3]</p>',
    ['Verification passes with the trusted harbourmaster public key.','The received content agrees with what the harbourmaster signed.','Signing an originally incorrect day leaves that factual error in place.'],
    'The check passes. The signed wording reached the reader unchanged from the holder of the harbourmaster’s private key. Friday can still be factually wrong because it was already wrong when signed.');

  const flag = (value, kind = '') => '<span class="df-flag ' + kind + '">' + value + '</span>';
  const fileToken = (name, kind = '') => '<span class="df-file ' + kind + '">' + name + '</span>';
  const countLine = text => '<small class="df-count">' + text + '</small>';

  trace(defence,'firewall-rules','Firewall · decide from the rule',4,(i, port) => {
    const delivered = serverPort => i < 3 ? 'Pending' : port === serverPort ? 'Delivered' : 'Blocked';
    const destinations = ['443','22'].map(serverPort => {
      const result = delivered(serverPort);
      const count = i < 3 ? '' : port === serverPort ? ' · 1' : ' · 0';
      return flag(result + count, i < 3 ? '' : port === serverPort ? 'pass' : 'stop');
    });
    return lead('An IP address identifies the server. A destination port selects a service, here 443 for web or 22 for remote administration. Compare two firewall policies.') +
      table(['Boundary','Web server','Admin server'],[
        ['Policy','Allow 443 only','Allow 22 only'],
        ['Request', i >= 1 ? 'Port ' + port : 'Waiting', i >= 1 ? 'Port ' + port : 'Waiting'],
        ['Rule hit', i >= 2 ? (port === '443' ? 'Allow 443' : 'Default block') : '—', i >= 2 ? (port === '22' ? 'Allow 22' : 'Default block') : '—'],
        ['Receipt', ...destinations]
      ],'sec-compare df-comparison') +
      ask(['Predict which server can receive this request.',
        'Compare the destination port with each allow rule.',
        'Each rule now has a decision. Predict the number of copies received inside each server.',
        'A firewall can also block outgoing traffic from an unauthorised application. Does allowing a connection prove its files are safe?'][i]) +
      links(activity('firewall','Try the single-server firewall'));
  },{label:'Destination port',values:['443','22']});

  screen(defence,'proxy-server','Proxy server · a request and its reply',
    lead('A museum lets visitors request catalogue pages through a proxy server. Only the proxy can contact the catalogue server directly.') +
    table(['Stage','Request for a public page','Request for a staff page'],[
      ['Visitor','Asks the proxy for a public page.','Asks the proxy for a staff page.'],
      ['Proxy checks the request','Forwards it using its own IP address.','Refuses the request under the access rules.'],
      ['Catalogue server','Receives a request from the proxy and returns a page to it.','Receives no request.'],
      ['Proxy checks the reply','Screens the returned page before passing it to the visitor.','There is no page to return.']
    ]) + ask('Which IP address does the catalogue server see? Why can a visitor not contact it directly?'));
  trace(defence,'antivirus-response','Anti-virus · quarantine and deletion',4,i => {
    const scanned = i >= 1 ? 'Pattern V1 found' : 'Waiting';
    const matched = i >= 2 ? 'V1 matches' : '—';
    const original = fileToken('Score.dat') + countLine('Working folder');
    return lead('Both scanners check Score.dat for the known virus pattern V1. Compare their responses.') +
      table(['File inspection','Quarantine response','Delete response'],[
        ['Scan file',scanned,scanned], ['Compare with list',matched,matched],
        ['File location', i < 3 ? original : fileToken('Score.dat') + countLine('Isolated store'),
          i < 3 ? original : flag('No file','stop') + countLine('Removed from disk')],
        ['Copies left on PC', '1', i < 3 ? '1' : '0']
      ],'sec-compare df-comparison') +
      ask(['Predict what both scanners will compare.', 'V1 is in the definitions. What does the comparison decide?',
        'The file matches. Which response keeps a copy for inspection?',
        'Quarantine stops the isolated file running. Update definitions and scan regularly. A clean backup can restore previously damaged work.'][i]) +
      links(activity('antivirus','Choose the scan response'));
  });

  trace(defence,'antispyware-response','Anti-spyware · stop further disclosure',5,i => {
    const removed = i >= 3;
    return lead('Yesterday spyware secretly recorded keystrokes on the workshop PC and sent the log to another computer. What can removal change today?') +
      '<div class="df-boundary"><fieldset class="df-zone"><legend>Workshop PC</legend>' +
      '<dl class="df-ledger"><dt>Keystroke recorder</dt><dd>' + (removed ? '0 · removed' : '1 · running') +
      '</dd><dt>Scanner evidence</dt><dd>' + ['Ready','Program scanned','Known spyware match','Removal complete','Removal complete'][i] +
      '</dd><dt>Key pressed after removal</dt><dd>' + (i === 4 ? 'K typed' : '—') +
      '</dd><dt>New logs sent in this trial</dt><dd>0</dd></dl></fieldset>' +
      '<fieldset class="df-zone outside"><legend>Third party’s store</legend><div class="df-store">' +
      fileToken('Yesterday’s log','log') + '</div>' + countLine('Copies retained here: 1') +
      '</fieldset></div>' +
      ask(['The dashed boundary encloses another machine. Which copy can the scanner act on?',
        'The program has been scanned. Compare it with the known spyware definitions.',
        'A match identifies the recorder. Predict which count removal changes.',
        'The recorder has been removed. Predict the number of new logs if the user types another character.',
        'A test character is typed. The removed program records nothing. Replace any exposed password and keep definitions current.'][i]) +
      links(activity('antispyware','Trace spyware removal'));
  });
  screen(defence,'firewall-scanners-summary','Firewall, proxy server and malware scanners',
    table(['Method','What is checked?','Action and consequence'],[
      ['Firewall','Inbound and outbound traffic against an allowlist or blocklist of addresses, ports or applications.','Allow permitted connections and block disallowed ones.'],
      ['Proxy server','A request to a protected service.','The proxy forwards permitted requests using its own IP address. It can screen replies before returning them.'],
      ['Anti-virus','Files or programs against known malicious patterns.','Scan regularly. Quarantine or remove detected infected files. Update signatures to recognise newer threats.'],
      ['Anti-spyware','Installed software for evidence of secret monitoring or collection.','Detect and remove or isolate spyware to prevent further collection. Keep definitions updated.']
    ]) + example('A firewall permits a connection. An anti-malware scanner matches a known virus or spyware signature and stops the download.'), true);
  screen(defence,'system-measures-summary','Security measures for a PC or network',
    table(['Situation','Choose this measure and explain the effect'],[
      ['Identify each user','User accounts distinguish individuals. Check a password or biometric feature to authenticate the claimed account.'],
      ['Limit file operations','Access rights let authorised staff read, write or delete only the data their role requires.'],
      ['Filter network traffic','A hacker seeks unauthorised access. A firewall applies rules to connections and blocks disallowed traffic.'],
      ['Stop known infections','Anti-virus scans for recognised patterns and quarantines or removes infected files.'],
      ['Stop covert monitoring','Anti-spyware locates and removes monitoring software, stopping further collection.'],
      ['Keep content private','Encryption changes stored or transmitted data into ciphertext. The right key is needed to read it.'],
      ['Check a published message','A digital signature ties the sender’s signing key to a digest that is checked against the received message.']
    ],'sec-compact'),true);
  paper(defence,'E046','An assessment board protects its server');
  paper(defence,'E048','An assessment board sends data');
  task(defence,'proxy-transfer','A library catalogue',3,
    '<p>A library blocks direct connections to its catalogue server. One intermediary receives each visitor request and can inspect replies. Identify the intermediary and describe how a permitted request and its reply travel. [3]</p>',
    ['Proxy server.','It sends the permitted request to the catalogue server using its own IP address.','It receives the reply and can screen it before returning it to the visitor.'],
    'The proxy server forwards the permitted request using its own IP address. It screens the returned page before passing it back to the visitor.');

  trace(threats,'virus-and-spyware','Malware · virus and spyware',4,i => {
    const infected = i >= 2 ? 2 : 1;
    const fileInventory = '<div class="df-store">' + fileToken('A','bad') + fileToken('B',i >= 2 ? 'bad' : '') + '</div>' +
      countLine(infected + ' infected / 2 files');
    const logInventory = i >= 2 ? fileToken('Key log','log') + countLine('1 local log') : countLine('0 local logs');
    return lead('PC 1 has program files A and B. Only A starts infected (striped V). PC 2 has spyware that records typing without permission. Compare what changes.') +
      table(['Evidence','Virus on PC 1','Spyware on PC 2'],[
        ['Program',i ? 'Infected program A running' : 'Infected program A closed',i ? 'Secret recorder running' : 'Recorder idle'],
        ['Local contents',fileInventory,logInventory],
        ['Outside the PC','0 logs disclosed',i >= 3 ? fileToken('Key log','log') + countLine('1 log disclosed') : '0 logs disclosed']
      ],'sec-compare df-comparison') +
      ask(['Count the infected files and the disclosed logs before either program runs.',
        'When A runs, its virus can copy itself into another file. The recorder watches keystrokes. Which count will change on each PC?',
        'B acquired a virus copy. The recorder collected a local key log. Has that log reached anyone outside?',
        'The third party now has the log. A virus can damage files; spyware discloses information. Use current scanning software and trusted downloads.'][i]);
  });

  trace(threats,'hackers-access','Hackers and unauthorised access',4,i => {
    const signedIn = i >= 3;
    return lead('A hacker seeks unauthorised access. The studio account’s password has been exposed. An outsider and the producer each request the unreleased Mix.wav using that account.') +
      table(['Studio access log','Outside listener','Studio producer'],[
        ['Claimed account','Producer','Producer'],
        ['Password check',i >= 1 ? 'Matches' : 'Waiting',i >= 1 ? 'Matches' : 'Waiting'],
        ['Second proof',i >= 2 ? flag('Missing','stop') : '—',i >= 2 ? flag('Approved on enrolled device','pass') : '—'],
        ['Staff session',signedIn ? flag('Denied','stop') : 'Pending',signedIn ? flag('Granted','pass') : 'Pending'],
        ['File reads logged','0',signedIn ? '1 · Mix.wav' : '0']
      ],'sec-compare df-comparison') +
      ask(['The two requests claim the same identity. Does that identify who is present?',
        'Both have the password. Predict what additional evidence the studio needs.',
        'Only one request has the second proof. Predict which session can open the file.',
        'An intruder who gains access could read, change or delete data. File permissions can further restrict what a signed-in account may change.'][i]);
  });

  trace(threats,'phishing-pharming','Phishing and pharming · trace the route',4,i => {
    const arrived = i === 3;
    const browser = (label,start,name,lookup)=>'<section class="visit-window"><header>'+label+'</header>'+
      '<p>Visit starts: '+(i?start:'Waiting')+'</p><samp class="df-screen">'+(i>=2?name:'Browser name pending')+'</samp>'+
      '<p>DNS result: '+(i>=2?lookup:'—')+'</p><b>'+(arrived?'F · imitation':'Awaiting page')+'</b></section>';
    return lead('Two members want to renew at gym.example. G is the real gym server’s address. F is the imitation server’s address.')+
      '<div class="visit-pair">'+browser('Phishing','Renewal message','renew.example','F for linked name')+
      browser('Pharming','Member types correct domain name','gym.example','F instead of G')+'</div>'+
      '<p>Visits at F: '+(arrived?'2':'0')+'</p>'+
      ask(['Predict which visit needs a deceptive message.',
        'One member follows the imitation link. The other types the correct domain name. Which browser should ask DNS for gym.example?',
        'Read both name–address pairs. Which member was redirected despite entering the correct name?',
        'Both reach F. Check messages independently. Restrict unauthorised changes to DNS records.'][i]);
  });
  screen(threats,'phishing-pharming-summary','Phishing and pharming compared',
    table(['Comparison','Phishing','Pharming'],[
      ['How it starts','A message impersonates a trusted source and persuades someone to act.','Malware or altered DNS settings redirect a correct domain name to a fake site automatically.'],
      ['Shared risk','A fake login page may collect personal data.','A fake login page may collect the same data.'],
      ['Where to intervene','Avoid unknown links and attachments. Contact the organisation separately.','A virtual private network (VPN) protects the connection to a trusted endpoint. Sending DNS queries through it reduces local tampering but cannot fix an infected device.']
    ]) + example('Both may lead to an imitation site. Phishing relies on a deceptive message, while pharming can redirect someone who typed the correct address.'),true);
  screen(threats,'threat-controls-summary','Five network threats and suitable precautions',
    table(['Threat','What the threat does','A measure linked to its action'],[
      ['Virus','Replicates into other files when an infected host runs. May corrupt data.','Scan incoming files using up-to-date anti-virus to detect known patterns before execution.'],
      ['Spyware','Secretly records user activity and passes data to someone else.','Scan with updated anti-spyware and remove the software to stop further disclosure.'],
      ['Hacker','Obtains unauthorised access and may read, change or destroy data.','Use strong authentication to restrict entry and access rights to limit permitted actions.'],
      ['Phishing','Impersonates a trusted source to induce disclosure.','A spam filter can intercept deceptive emails. Verify requests through a separate channel.'],
      ['Pharming','Redirects the intended name to a false destination.','Protect DNS settings. Updated anti-malware can remove software that changes them.']
    ],'sec-compact'),true);
  screen(threats,'risk-reduction-summary','Prevention, detection, removal and recovery',
    table(['When','Action','Reason'],[
      ['Prevent','Use reputable sources. Avoid unknown USB drives. Remove admin rights from everyday accounts.','Reduce exposure to infected software and block installations needing admin approval.'],
      ['Detect','Run regular scans with current definitions.','Identify known malware still present on a system.'],
      ['Contain or remove','Quarantine a detected file, or delete the identified malware.','Prevent that copy running and causing further harm.'],
      ['Recover','Schedule regular backups. Restore damaged files from a clean copy. Replace credentials that were disclosed.','Recover previous data and limit further use of a stolen secret.']
    ]) + example('A school has yet to install a patch, an update that fixes a fault in its network service. Reduce the risk by installing it and blocking unused ports. A new virus may escape a signature scan.'),true);
  paper(threats,'E047','Two threats to a computer system');
  paper(threats,'E6S01','Two routes to a false website');
  paper(threats,'E6S02','A five-computer local network');
  task(threats,'pool-notice','The swimming pool website',3,
    '<p>No email or text message has been sent. A swimmer types the pool’s correct name. A changed name-to-address record sends her to an imitation login page.</p><p>Name the threat, identify the evidence for your choice and give one precaution that addresses the changed record. [3]</p>',
    ['Pharming.','The intended name was correct but its address lookup led to an imitation site.','Restrict who may change the DNS configuration or the relevant name-to-address records.'],
    'This is pharming. The swimmer entered the real name, but its lookup pointed elsewhere. Restrict changes to the DNS records to authorised administrators so an outsider cannot redirect users in this way.');

  screen(choice,'data-methods-summary','Encryption and access rights for stored or transmitted data',
    lead('Which control protects each object? Give a reason before checking.')+
    table(['Object','Check your choice'],[
      ['Master file','<details><summary>Limit edits</summary>Authenticate the account. Read-only rights prevent that account changing the record.</details>'],
      ['In transit','<details><summary>Protect a message</summary>Encrypt before sending. An intercepted copy needs the decryption key.</details>'],
      ['Exported copy','<details><summary>Keep a finder from reading it</summary>Encrypt the file. Keep the key separate so a finder cannot read it.</details>']
    ])+links(activity('stored-file','Test the file key'),activity('access-rights','Inspect access rights')),true);
  trace(choice,'security-selection','Selecting a security measure · explain the consequence',4,i => {
    const master = locked => i < 2 ? 'Shelf 4' + (i === 1 ? countLine('Write Shelf 9 requested') : '') : locked ? 'Shelf 4' + countLine('Write denied') : 'Shelf 9' + countLine('Write permitted');
    const exported = encrypted => i < 3 ? 'Await inspection' : encrypted ? flag('Ciphertext','pass') + countLine('No key on this device') : 'Shelf 4' + countLine('Readable copy');
    return lead('The archive already authenticates volunteers. Its catalogue entry is Shelf 4. Volunteers may view it but should not edit it. Someone outside obtains an earlier export and must not be able to read it.') +
      table(['Protection applied','Master catalogue','Earlier export, off-site'],[
        ['Read-only rights',master(true),exported(false)],['Encrypted export',master(false),exported(true)],
        ['Both controls',master(true),exported(true)]
      ],'sec-compare df-comparison') +
      (i === 3 ? example('Give volunteers read-only rights so their write requests leave the master entry unchanged. Encrypt the export so its contents remain unreadable without the key.') :
        ask(['Each try starts with the same catalogue and an export of Shelf 4. Predict what each control protects.',
          'The signed-in volunteer requests a change to Shelf 9. Which settings prohibit the write?',
          'Inspect the off-site export on a device with no decryption key. Which copies can reveal the earlier entry?'][i]));
  });
  screen(choice,'data-safeguards','Protecting a transfer, a device and a database',
    lead('A school sends attendance records to its office. Match each risk to a control.') +
    table(['Risk','Control','Effect and limit'],[
      ['Intercepted traffic','An encrypted virtual private network (VPN) tunnel','Reading the traffic requires the key. A VPN cannot establish website authenticity.'],
      ['Unauthorised visitors','Physical security','Lock the office to restrict access. Emailed copies remain exposed.'],
      ['Stolen password','Two-factor authentication','Require both a password and approval on an enrolled device.'],
      ['Excess access','A restricted database view','Record: Jo, present, phone 1234. Attendance staff see only Jo and present. Deny access to the full table.']
    ],'sec-compact') + ask('Which control protects data in transit? Which protects a login?'),true);
  paper(choice,'E6S04','A programmer’s files');
  paper(choice,'E6S05','Customer records');
  window.S6Security = slides;
})();
