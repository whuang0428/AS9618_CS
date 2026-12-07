/* Deterministic key-role activities: labelled tokens illustrate decisions,
   not cryptographic implementations for protecting real information. */
const section6KeyModels = (() => {
  'use strict';
  const models = typeof section6Models !== 'undefined' ? section6Models : require('./course-v3-section6-models.js');
  const kinds = Object.freeze(['pair', 'encryption', 'signature']);
  const original = 'Student AB012: 46', altered = 'Student AB012: 64';
  const name = owner => owner === 'office' ? 'Office' : 'Teacher';
  const key = (owner, visibility, purpose = 'encryption', value) => ({
    type: 'key', owner, visibility, purpose,
    label: `${name(owner)} ${visibility} ${purpose} key`,
    value: value ?? (visibility === 'public' ? 'May be shared' : 'Keep secret'),
  });
  const keyChoice = (id, owner, visibility, purpose = 'encryption') => ({
    id, label: `${name(owner)} ${visibility} ${purpose} key`, key: { owner, visibility, purpose },
  });
  const choice = (id, label) => ({ id, label });
  const message = (label, value = original, tone = '') => ({ type: 'message', label, value, tone });
  const note = (label, value, tone = '') => ({ type: 'note', label, value, tone });
  const token = (type, label, value, tone = '') => ({ type, label, value, tone });
  const scene = () => ({ teacher: [], channel: [], office: [] });

  function initial(kind) {
    if (!kinds.includes(kind)) throw new Error('Choose pair, encryption or signature.');
    if (kind === 'pair') return { kind, step: 'create', created: false, shared: null, error: null, restarted: false };
    if (kind === 'encryption') return { kind, step: 'choose-key', encryptedFor: null, sent: false, decrypted: false, error: null };
    return { kind, step: 'hash', sentDigest: null, signature: null, sent: false, received: null, receivedDigest: null, keyUsed: null, error: null };
  }

  function pairScene(state) {
    const picture = scene();
    if (!state.created) picture.office.push(note('Office', 'No keys yet'));
    else picture.office.push(key('office', 'public'), key('office', 'private'));
    if (state.shared) {
      picture.teacher.push(key('office', state.shared, 'encryption', 'Copy held by teacher'));
      picture.channel.push(note('Copy sent', state.shared === 'public' ? 'Public key copied' : 'Private key disclosed', state.shared === 'public' ? 'success' : 'error'));
    }
    return picture;
  }

  function encryptionScene(state) {
    const picture = scene();
    for (const owner of ['office', 'teacher']) {
      const usage = !state.encryptedFor ? 'School-verified owner' : state.encryptedFor === owner ? 'Used to encrypt · unchanged' : 'Not used · unchanged';
      picture.teacher.push(key(owner, 'public', 'encryption', usage));
    }
    picture.teacher.push(message('Original mark'));
    picture.office.push(key('office', 'public'), key('office', 'private'));
    if (state.encryptedFor) {
      const cipher = token('ciphertext', 'Ciphertext', `Sealed for ${name(state.encryptedFor)}`, 'neutral');
      picture.teacher.push(token('operation', 'Encrypt a copy', ''), { ...cipher, label: state.sent ? 'Ciphertext · copy sent' : cipher.label });
      if (state.sent) {
        picture.channel.push({ ...cipher, label: 'Intercepted copy' });
        picture.channel.push(key(state.encryptedFor, 'public', 'encryption', 'Publicly available copy'));
        picture.office.push({ ...cipher, label: 'Received ciphertext' });
        if (state.decrypted) picture.office.push(token('operation', 'Decrypt a copy', ''), message('Recovered mark', original, 'success'));
      }
    }
    if (state.step === 'complete') picture.channel.push(note('Cannot decrypt', 'Matching private key missing', 'error'));
    else if (state.error) picture.office.push(note('Still encrypted', state.error === 'recipient' ? 'Teacher’s private key is not available to the office' : 'Public key cannot decrypt', 'error'));
    return picture;
  }

  function signatureScene(state) {
    const picture = scene();
    picture.teacher.push(key('teacher', 'private', 'signing'), key('teacher', 'public', 'signing'), message('Original mark'));
    if (state.sentDigest) picture.teacher.push(token('digest', 'Original digest', state.sentDigest));
    if (state.signature) picture.teacher.push(token('signature', 'Teacher’s signature', state.signature));
    for (const owner of ['teacher', 'office']) {
      const usage = !state.keyUsed ? 'School-verified owner' : state.keyUsed === owner ? 'Used to verify · unchanged' : 'Not used · unchanged';
      picture.office.push(key(owner, 'public', 'signing', usage));
    }
    if (state.sent && state.received === null) picture.channel.push(message('Travelling message'), token('signature', 'Travelling signature', state.signature));
    if (state.received !== null) {
      picture.office.push(message('Received mark', state.received, state.received === original ? '' : 'changed'));
      picture.office.push(token('signature', 'Received signature', state.signature));
      if (state.step === 'result') picture.office.push(state.keyUsed === 'teacher' ? token('digest', 'Digest from signature', state.sentDigest) : note('Wrong verification key', 'Cannot check signed digest', 'error'));
      const compared = state.step === 'result' && state.keyUsed === 'teacher';
      if (state.receivedDigest) picture.office.push(token('digest', 'Received-message digest', state.receivedDigest, compared ? state.receivedDigest === state.sentDigest ? 'success' : 'error' : ''));
      if (compared) picture.office.push(note(state.error === 'digest' ? 'Signature check: FAIL' : 'Signature check: PASS', state.error === 'digest' ? 'Altered content detected' : 'Signed content unchanged', state.error === 'digest' ? 'error' : 'success'));
      picture.channel.push(note(state.received === original ? 'Delivered' : 'Mark altered', state.received === original ? 'Message + signature' : '46 → 64; signature unchanged', state.received === original ? '' : 'changed'));
    }
    return picture;
  }

  function view(state) {
    if (!state || !kinds.includes(state.kind)) throw new Error('Unknown key activity state.');
    const result = { title: '', explanation: '', operation: '', choices: [], scene: null, outcome: 'neutral', done: false, index: 1, total: 1 };
    const show = (index, title, explanation, operation, choices = [], outcome = 'neutral', done = false) =>
      Object.assign(result, { index, title, explanation, operation, choices, outcome, done });
    if (state.kind === 'pair') {
      result.total = 4; result.scene = pairScene(state);
      switch (state.step) {
        case 'create': return show(1, 'Give the office a key pair', 'A key is a digital value used by an algorithm.', 'Create two related keys', [choice('create-pair', 'Create office key pair')]);
        case 'share': return show(2, 'Choose a key to share', state.restarted ? 'Start a fresh example: keep the private key secret and share a public-key copy.' : 'These different, mathematically related keys belong to the office; share the public key and keep the private key secret.', 'Which key may the teacher receive?', [keyChoice('share-public', 'office', 'public'), keyChoice('share-private', 'office', 'private')]);
        case 'leaked': return show(2, 'The secret has been disclosed', 'The teacher now holds a private-key copy; disclosure cannot reliably be undone.', 'Restart with a fresh example', [choice('undo-share', 'Restart this example')], 'error');
        case 'owner': return show(3, 'Same public key, another holder', state.error ? 'This is a copy of the office’s public key, so it matches the office’s private key.' : 'The teacher holds a copy of the office’s public key, which still matches the office’s private key.', 'Which private key matches this public-key copy?', [choice('owner-office', 'The office’s private key'), choice('owner-teacher', 'The teacher’s private key')], state.error ? 'error' : 'neutral');
        case 'complete': return show(4, 'One owner, two related keys', 'With secure algorithms and suitable parameters, the shared public key cannot feasibly reveal the owner’s private key.', 'Public: share copies · Private: keep secret', [], 'success', true);
        default: throw new Error('Unknown key-pair step.');
      }
    }
    if (state.kind === 'encryption') {
      result.total = 5; result.scene = encryptionScene(state);
      switch (state.step) {
        case 'choose-key': return show(1, 'Send a confidential mark', 'Use the receiver’s school-verified public key to encrypt a confidential message.', 'Choose a public key for a message to the office', [keyChoice('encrypt-office', 'office', 'public'), keyChoice('encrypt-teacher', 'teacher', 'public')]);
        case 'send': return state.encryptedFor === 'office'
          ? show(2, 'The mark becomes ciphertext', 'A copy of the mark becomes ciphertext for the office; both public keys stay unchanged.', 'Teacher: send a ciphertext copy to the office', [choice('send', 'Send ciphertext')])
          : show(2, 'Encrypted for the wrong recipient', 'This ciphertext needs the teacher’s private key, so the office cannot open it; both public keys stay unchanged.', 'Correct the recipient or inspect the failed delivery', [choice('retry-encrypt', 'Choose the receiver’s public key again'), choice('send', 'Send to the office and inspect')], 'error');
        case 'decrypt': return show(3, 'Open the received ciphertext', state.error ? 'The office’s public key cannot decrypt this ciphertext; the office must use its matching private key.' : 'This ciphertext was encrypted with the office’s public key, so the office can decrypt it with its own private key.', 'Office: choose one of your keys to decrypt', [keyChoice('decrypt-office-private', 'office', 'private'), keyChoice('decrypt-office-public', 'office', 'public')], state.error ? 'error' : 'neutral');
        case 'wrong-recipient': return show(3, 'The office has no matching private key', 'The needed private key stays with the teacher; ask the teacher to encrypt a fresh message copy using the office’s public key.', 'Request a new copy encrypted for the office', [choice('retry-encrypt', 'Ask the teacher to encrypt again')], 'error');
        case 'interceptor': return show(4, 'The office recovers the mark', 'The office’s private key recovers the mark; the interceptor has ciphertext and a public key, but lacks the matching private key.', 'Try the public key on the intercepted copy', [keyChoice('test-interceptor', 'office', 'public')], 'success');
        case 'complete': return show(5, 'A public key cannot open this copy', 'The intercepted ciphertext remains unreadable without the matching private key; encryption alone does not establish who sent it.', 'Encrypt with the receiver’s public key · Decrypt with their private key', [], 'success', true);
        default: throw new Error('Unknown public-key encryption step.');
      }
    }
    result.total = 7; result.scene = signatureScene(state);
    switch (state.step) {
      case 'hash': return show(1, 'Prepare the teacher’s message', 'The office already has the teacher’s public signing key from a school-verified channel.', 'Calculate a digest of the original mark', [choice('hash', 'Hash the message')]);
      case 'sign': return show(2, 'Bind the digest to the teacher', 'The teacher’s private signing key creates a signature that others can check with the corresponding public key.', 'Choose the teacher’s signing key', [keyChoice('sign-private', 'teacher', 'private', 'signing'), keyChoice('sign-public', 'teacher', 'public', 'signing')]);
      case 'sign-error': return show(2, 'A public key cannot create this signature', 'The teacher’s public signing key verifies signatures; it cannot create the teacher’s signature.', 'Choose the signing key again', [choice('retry-sign', 'Choose again')], 'error');
      case 'send': return show(3, 'Send readable content and evidence', 'The teacher’s private key stays with the teacher while the readable message and signature travel together.', 'Send the message and signature', [choice('send', 'Send both')]);
      case 'transit': return show(4, 'Simulate delivery', 'The signature remains fixed even if an interceptor changes the readable message.', 'Choose a delivery to simulate', [choice('keep', 'Deliver unchanged mark 46'), choice('tamper', 'Interceptor changes mark to 64')]);
      case 'hash-received': return show(5, 'Check the content actually received', 'The office hashes the received message using the same algorithm as the teacher.', 'Calculate the received-message digest', [choice('hash-received', 'Hash received message')]);
      case 'verify': return show(6, 'Check the teacher’s signature', 'Verification needs the public signing key corresponding to the teacher’s private signing key.', 'Office: choose a public key to verify the teacher’s signature', [keyChoice('verify-teacher', 'teacher', 'public', 'signing'), keyChoice('verify-office', 'office', 'public', 'signing')]);
      case 'result': {
        const mismatch = state.error === 'digest';
        if (state.error === 'key') return show(7, 'Choose the signer’s public key', 'The office’s public key does not match the teacher’s signing key, so this check cannot establish whether the signed content is unchanged.', 'Retry with the signer’s public key', [choice('retry-key', 'Choose a verification key again')], 'error');
        const explanation = mismatch ? 'You chose the correct public key; verification detects the changed message because its digest differs from the signed digest.' : 'The matching key and digests support the teacher’s unchanged signed message, which remains readable.';
        const options = mismatch ? [choice('restore-message', 'Test an unchanged delivery')] : [choice('change-message', 'Test an altered delivery'), choice('retry-key', 'Compare a different verification key')];
        options.push(choice('replay', 'Restart the signing example'));
        return show(7, mismatch ? 'Correct key · change detected' : 'PASS · signature verified', explanation, 'Simulate another delivery or restart', options, mismatch ? 'neutral' : 'success', true);
      }
      default: throw new Error('Unknown signature step.');
    }
  }

  // Only actions displayed at the current decision are legal; callers keep their
  // own history for Back/Reset, so no previous state or scene is mutated.
  function act(state, action) {
    if (!view(state).choices.some(option => option.id === action)) throw new Error(`Action ${String(action)} is not available at this step.`);
    if (state.kind === 'pair') {
      switch (action) {
        case 'create-pair': return { ...state, step: 'share', created: true };
        case 'share-public': return { ...state, step: 'owner', shared: 'public', error: null };
        case 'share-private': return { ...state, step: 'leaked', shared: 'private', error: 'disclosed' };
        case 'undo-share': return { ...initial('pair'), step: 'share', created: true, restarted: true };
        case 'owner-office': return { ...state, step: 'complete', error: null };
        case 'owner-teacher': return { ...state, error: 'owner' };
      }
    }
    if (state.kind === 'encryption') {
      switch (action) {
        case 'encrypt-office': return { ...state, step: 'send', encryptedFor: 'office', error: null };
        case 'encrypt-teacher': return { ...state, step: 'send', encryptedFor: 'teacher', error: null };
        case 'send': return { ...state, step: state.encryptedFor === 'office' ? 'decrypt' : 'wrong-recipient', sent: true, error: state.encryptedFor === 'office' ? null : 'recipient' };
        case 'decrypt-office-private': return state.encryptedFor === 'office' ? { ...state, step: 'interceptor', decrypted: true, error: null } : { ...state, step: 'wrong-recipient', error: 'recipient' };
        case 'decrypt-office-public': return { ...state, error: 'public' };
        case 'retry-encrypt': return initial('encryption');
        case 'test-interceptor': return { ...state, step: 'complete' };
      }
    }
    switch (action) {
      case 'hash': return { ...state, step: 'sign', sentDigest: models.digest(original) };
      case 'sign-public': return { ...state, step: 'sign-error', error: 'signing-key' };
      case 'retry-sign': return { ...state, step: 'sign', error: null };
      case 'sign-private': return { ...state, step: 'send', signature: 'S1', error: null };
      case 'send': return { ...state, step: 'transit', sent: true };
      case 'keep': return { ...state, step: 'hash-received', received: original };
      case 'tamper': return { ...state, step: 'hash-received', received: altered };
      case 'hash-received': return { ...state, step: 'verify', receivedDigest: models.digest(state.received) };
      case 'verify-teacher': return { ...state, step: 'result', keyUsed: 'teacher', error: state.receivedDigest === state.sentDigest ? null : 'digest' };
      case 'verify-office': return { ...state, step: 'result', keyUsed: 'office', error: 'key' };
      case 'retry-key': return { ...state, step: 'verify', keyUsed: null, error: null };
      case 'restore-message': return { ...state, step: 'hash-received', received: original, receivedDigest: null, keyUsed: null, error: null };
      case 'change-message': return { ...state, step: 'hash-received', received: altered, receivedDigest: null, keyUsed: null, error: null };
      case 'replay': return initial('signature');
      default: throw new Error('Unknown key activity action.');
    }
  }

  return { initial, act, view, kinds };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = section6KeyModels;
