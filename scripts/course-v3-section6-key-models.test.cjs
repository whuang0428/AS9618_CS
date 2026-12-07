const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');
const M = require('./course-v3-section6-key-models.js');
const follow = (kind, actions) => actions.reduce(M.act, M.initial(kind));
const allItems = state => Object.values(M.view(state).scene).flat();
const originalMark = 'Student AB012: 46';
const changedMark = 'Student AB012: 64';
const fingerprint = state => JSON.stringify(state);
const reachableGraph = () => {
  const queue = M.kinds.map(M.initial), graph = new Map();
  while (queue.length) {
    const state = queue.shift(), id = fingerprint(state);
    if (graph.has(id)) continue;
    const next = M.view(state).choices.map(choice => M.act(state, choice.id));
    graph.set(id, { state, next: next.map(fingerprint) });
    queue.push(...next);
  }
  return graph;
};

test('sharing a public-key copy retains the owner and both original keys', () => {
  const state = follow('pair', ['create-pair', 'share-public']);
  const picture = M.view(state).scene;
  assert.equal(picture.office.filter(item => item.type === 'key').length, 2);
  assert.equal(picture.teacher.length, 1);
  assert.equal(picture.teacher[0].owner, 'office');
  assert.equal(picture.teacher[0].visibility, 'public');
  assert.equal(M.act(state, 'owner-teacher').step, 'owner');
  assert.equal(M.view(M.act(state, 'owner-teacher')).outcome, 'error');
  assert.equal(M.view(M.act(state, 'owner-office')).done, true);
});

test('sharing the private key visibly discloses a copy and restarts a fresh example', () => {
  const leaked = follow('pair', ['create-pair', 'share-private']);
  assert.equal(M.view(leaked).scene.teacher[0].visibility, 'private');
  assert.match(M.view(leaked).explanation, /cannot reliably be undone/);
  assert.equal(M.view(leaked).outcome, 'error');
  const fresh = M.act(leaked, 'undo-share');
  assert.equal(fresh.step, 'share');
  assert.equal(fresh.restarted, true);
  assert.equal(M.view(fresh).scene.teacher.length, 0);
  assert.equal(leaked.shared, 'private', 'Restarting a simulation must not mutate the recorded disclosure.');
});

test('a wrong recipient public key still encrypts but the intended office cannot decrypt', () => {
  const encrypted = follow('encryption', ['encrypt-teacher']);
  assert.ok(allItems(encrypted).some(item => item.type === 'ciphertext'));
  assert.equal(M.view(encrypted).outcome, 'error', 'A valid encryption operation can still address the wrong recipient.');
  assert.ok(M.view(encrypted).choices.some(choice => choice.id === 'retry-encrypt'), 'The sender can correct the recipient before sending.');
  const failed = M.act(encrypted, 'send');
  assert.equal(failed.encryptedFor, 'teacher');
  assert.equal(failed.decrypted, false);
  assert.equal(failed.step, 'wrong-recipient');
  assert.equal(M.view(failed).outcome, 'error');
  assert.deepEqual(M.view(failed).choices.map(choice => choice.id), ['retry-encrypt'], 'The office must not be asked a decryption question with no valid local key.');
  assert.throws(() => M.act(failed, 'decrypt-office-private'), /not available/);
  assert.equal(M.act(failed, 'retry-encrypt').step, 'choose-key');
  assert.deepEqual(M.act(encrypted, 'retry-encrypt'), M.initial('encryption'));
});

test('encryption keeps both public keys and the original mark while creating and sending a ciphertext copy', () => {
  const initial = M.initial('encryption');
  const identity = ({ type, owner, visibility, purpose, label }) => ({ type, owner, visibility, purpose, label });
  const keys = state => M.view(state).scene.teacher.filter(item => item.type === 'key');
  const identities = keys(initial).map(identity);
  assert.deepEqual(identities.map(key => key.owner), ['office', 'teacher']);
  assert.ok(identities.every(key => key.visibility === 'public' && key.purpose === 'encryption'));
  const checkScene = state => {
    const teacher = M.view(state).scene.teacher;
    assert.deepEqual(keys(state).map(identity), identities, 'Selecting, sending or retrying must not turn either key into a message or remove the unused key.');
    for (const key of keys(state)) assert.equal(key.value, state.encryptedFor
      ? key.owner === state.encryptedFor ? 'Used to encrypt · unchanged' : 'Not used · unchanged'
      : 'School-verified owner');
    const at = teacher.findIndex(item => item.type === 'message');
    assert.equal(teacher[at].label, 'Original mark');
    assert.equal(teacher[at].value, 'Student AB012: 46');
    if (state.encryptedFor) {
      assert.deepEqual(teacher.slice(at, at + 3).map(item => item.type), ['message', 'operation', 'ciphertext'], 'The encryption operation connects the original mark to the separate ciphertext.');
      const ciphertext = teacher[at + 2];
      assert.equal(ciphertext.value, `Sealed for ${state.encryptedFor === 'office' ? 'Office' : 'Teacher'}`);
      assert.equal(ciphertext.label, state.sent ? 'Ciphertext · copy sent' : 'Ciphertext');
      if (state.sent) assert.equal(M.view(state).scene.channel.find(item => item.type === 'ciphertext').value, ciphertext.value, 'Sending gives the channel a copy without removing the teacher’s ciphertext.');
    } else assert.equal(teacher.some(item => item.type === 'ciphertext'), false);
  };
  for (const trail of [
    ['encrypt-office', 'send', 'decrypt-office-public', 'decrypt-office-private', 'test-interceptor'],
    ['encrypt-teacher', 'send', 'retry-encrypt', 'encrypt-office', 'send', 'decrypt-office-private'],
  ]) {
    let state = initial;
    checkScene(state);
    for (const action of trail) {
      state = M.act(state, action);
      checkScene(state);
    }
  }
  assert.deepEqual(M.initial('encryption'), initial, 'Fresh state restores both unselected keys and the unchanged original mark.');
});

test('public-key decryption mistakes retain the ciphertext and allow a correct retry', () => {
  const received = follow('encryption', ['encrypt-office', 'send']);
  for (const action of ['decrypt-office-public']) {
    const failed = M.act(received, action);
    assert.equal(failed.step, 'decrypt');
    assert.ok(M.view(failed).scene.office.some(item => item.type === 'ciphertext'));
    const recovered = M.act(failed, 'decrypt-office-private');
    assert.equal(recovered.decrypted, true);
    assert.equal(recovered.error, null);
    assert.ok(M.view(recovered).scene.office.some(item => item.type === 'message' && item.value === 'Student AB012: 46'));
    assert.ok(M.view(recovered).scene.office.some(item => item.type === 'ciphertext'), 'Decryption creates a readable result without consuming the received ciphertext.');
    const intercepted = M.act(recovered, 'test-interceptor');
    assert.equal(M.view(intercepted).done, true);
    assert.ok(M.view(intercepted).scene.channel.some(item => item.type === 'ciphertext'));
    assert.equal(M.view(intercepted).scene.channel.some(item => item.type === 'message'), false);
  }
});

const signingStart = ['hash', 'sign-private', 'send'];
test('public signing keys cannot create a signature and private signing keys stay with the teacher', () => {
  const failure = follow('signature', ['hash', 'sign-public']);
  assert.equal(failure.signature, null);
  assert.equal(M.view(failure).outcome, 'error');
  const signed = ['retry-sign', 'sign-private', 'send', 'keep'].reduce(M.act, failure);
  assert.ok(signed.signature);
  assert.equal(M.view(signed).scene.teacher.some(item => item.type === 'key' && item.visibility === 'private' && item.owner === 'teacher'), true);
  assert.equal([...M.view(signed).scene.office, ...M.view(signed).scene.channel].some(item => item.type === 'key' && item.visibility === 'private'), false);
});

test('signature verification distinguishes wrong key from changed content without replacing the signature', () => {
  const original = follow('signature', [...signingStart, 'keep', 'hash-received', 'verify-teacher']);
  assert.equal(original.error, null);
  assert.equal(M.view(original).outcome, 'success');
  assert.equal(original.received, 'Student AB012: 46');
  const wrong = ['retry-key', 'verify-office'].reduce(M.act, original);
  assert.equal(wrong.error, 'key');
  assert.equal(wrong.receivedDigest, original.receivedDigest);
  assert.equal(wrong.signature, original.signature);
  assert.equal(M.view(wrong).scene.office.some(item => item.label === 'Digest from signature'), false);
  assert.ok(M.view(wrong).scene.office.some(item => item.value === 'Cannot check signed digest'));
  assert.equal(['retry-key', 'verify-teacher'].reduce(M.act, wrong).error, null);
  const tampered = follow('signature', [...signingStart, 'tamper', 'hash-received', 'verify-teacher']);
  assert.equal(tampered.error, 'digest');
  assert.equal(tampered.signature, original.signature);
  assert.notEqual(tampered.receivedDigest, original.receivedDigest);
  const compared = M.view(tampered).scene.office.filter(item => item.type === 'digest');
  assert.deepEqual(compared.map(item => item.label), ['Digest from signature', 'Received-message digest']);
  assert.notEqual(compared[0].value, compared[1].value);
  const restored = ['restore-message', 'hash-received', 'verify-teacher'].reduce(M.act, tampered);
  assert.equal(restored.error, null);
  assert.equal(restored.signature, original.signature);
  assert.equal(['change-message', 'hash-received', 'verify-teacher'].reduce(M.act, restored).error, 'digest');
});

test('every reachable branch can finish its actual teaching goal, including correctly detecting tampering', () => {
  const graph = reachableGraph();
  // These goals describe the lesson, independently of the model's outcome/done flags.
  const meetsGoal = state => {
    if (state.kind === 'pair') return state.step === 'complete' && state.created && state.shared === 'public' && !state.error;
    if (state.kind === 'encryption') return state.step === 'complete' && state.encryptedFor === 'office' && state.sent && state.decrypted && !state.error;
    return state.step === 'result' && state.keyUsed === 'teacher' && state.sent && state.signature &&
      (state.received === originalMark && state.receivedDigest === state.sentDigest && !state.error ||
       state.received === changedMark && state.receivedDigest !== state.sentDigest && state.error === 'digest');
  };
  const finishable = new Set([...graph].filter(([, node]) => meetsGoal(node.state)).map(([id]) => id));
  assert.equal(new Set([...finishable].map(id => graph.get(id).state.kind)).size, 3, 'Each activity needs a semantically valid endpoint.');
  let previousSize;
  do {
    previousSize = finishable.size;
    for (const [id, node] of graph) if (node.next.some(next => finishable.has(next))) finishable.add(id);
  } while (finishable.size !== previousSize);
  for (const [id, { state }] of graph) assert.ok(finishable.has(id), `A learner is stranded without a valid completion or recovery: ${id}`);
  for (const { state } of graph.values()) if (M.view(state).done) assert.ok(meetsGoal(state), `This result prematurely claims completion: ${fingerprint(state)}`);
});

test('decryption questions always have one matching local private key and never borrow the teacher’s secret', () => {
  const states = [...reachableGraph().values()].map(node => node.state).filter(state => state.kind === 'encryption');
  for (const state of states) {
    const view = M.view(state);
    if (state.sent && state.encryptedFor === 'teacher') {
      assert.equal(state.step, 'wrong-recipient', 'A ciphertext for the teacher cannot be presented as a solvable office decryption question.');
      assert.equal(view.choices.some(choice => choice.id.startsWith('decrypt-')), false);
      assert.equal(view.scene.office.some(item => item.type === 'message'), false);
    }
    if (state.step !== 'decrypt') continue;
    assert.equal(state.encryptedFor, 'office');
    assert.deepEqual(view.choices.map(choice => choice.id), ['decrypt-office-private', 'decrypt-office-public']);
    const usable = view.choices.filter(choice => choice.key.owner === state.encryptedFor && choice.key.visibility === 'private');
    assert.equal(usable.length, 1, 'A key-selection question needs exactly one valid answer available to the office.');
    assert.equal(M.act(state, usable[0].id).decrypted, true);
    for (const choice of view.choices.filter(choice => choice.key.visibility === 'public')) assert.equal(M.act(state, choice.id).decrypted, false);
  }
});

test('private keys remain local to their owners and key actions use keys visible to the acting person', () => {
  const actors = {
    'share-public': 'office', 'share-private': 'office',
    'encrypt-office': 'teacher', 'encrypt-teacher': 'teacher',
    'decrypt-office-private': 'office', 'decrypt-office-public': 'office', 'test-interceptor': 'channel',
    'sign-private': 'teacher', 'sign-public': 'teacher', 'verify-teacher': 'office', 'verify-office': 'office',
  };
  for (const { state } of reachableGraph().values()) {
    const view = M.view(state);
    for (const [holder, items] of Object.entries(view.scene)) {
      for (const key of items.filter(item => item.type === 'key' && item.visibility === 'private')) {
        if (holder === key.owner) continue;
        assert.equal(state.kind, 'pair');
        assert.equal(state.step, 'leaked');
        assert.equal(state.error, 'disclosed');
        assert.equal(holder, 'teacher');
        assert.equal(key.owner, 'office');
        assert.equal(view.outcome, 'error');
        assert.deepEqual(view.choices.map(choice => choice.id), ['undo-share'], 'An intentional disclosure example can only restart, never proceed as a safe share.');
      }
    }
    for (const choice of view.choices.filter(choice => choice.key)) {
      const actor = actors[choice.id];
      assert.ok(actor, `Specify the actual actor for ${choice.id}.`);
      assert.ok(view.scene[actor].some(item => item.type === 'key' && Object.entries(choice.key).every(([property, value]) => item[property] === value)), `${choice.id} uses a key absent from the ${actor}'s scene.`);
      if (choice.key.visibility === 'private') assert.equal(choice.key.owner, actor, `${actor} cannot operate with another person's secret key.`);
    }
  }
});

test('signature checks cover both message variants and both keys without exposing an unverified digest verdict', () => {
  for (const delivery of ['keep', 'tamper']) {
    const ready = follow('signature', [...signingStart, delivery, 'hash-received']);
    const readyDigest = M.view(ready).scene.office.find(item => item.label === 'Received-message digest');
    assert.ok(readyDigest);
    assert.ok(!['success', 'error'].includes(readyDigest.tone), 'Hashing alone cannot establish a trusted comparison with the teacher’s signature.');
    assert.equal(ready.signature.includes(ready.sentDigest), false, 'The teaching signature token should not reveal its digest before verification.');
    for (const verification of ['verify-teacher', 'verify-office']) {
      const result = M.act(ready, verification), view = M.view(result);
      const correctKey = verification === 'verify-teacher';
      const changed = delivery === 'tamper';
      assert.equal(result.error, correctKey ? changed ? 'digest' : null : 'key');
      assert.equal(result.signature, ready.signature);
      assert.equal(result.received, changed ? changedMark : originalMark);
      assert.equal(view.done, correctKey, 'A wrong verification key leaves the content check incomplete.');
      assert.equal(view.outcome, correctKey ? changed ? 'neutral' : 'success' : 'error');
      assert.equal(view.scene.office.some(item => item.type === 'signature' && item.value === ready.signature), true, 'Checking the evidence does not remove the received signature.');
      const compared = view.scene.office.find(item => item.label === 'Digest from signature');
      const received = view.scene.office.find(item => item.label === 'Received-message digest');
      if (!correctKey) {
        assert.equal(compared, undefined);
        assert.ok(!['success', 'error'].includes(received.tone));
        assert.deepEqual(view.choices.map(choice => choice.id), ['retry-key']);
        const retried = ['retry-key', 'verify-teacher'].reduce(M.act, result);
        assert.equal(retried.error, changed ? 'digest' : null, 'Correcting the verification key must not silently repair a changed message.');
        assert.equal(retried.received, result.received);
        assert.equal(retried.receivedDigest, result.receivedDigest);
        assert.equal(retried.signature, result.signature);
      } else {
        assert.equal(compared.value, ready.sentDigest);
        assert.equal(compared.value === received.value, !changed);
        assert.equal(received.tone, changed ? 'error' : 'success');
        if (changed) {
          assert.match(view.title, /change detected/i);
          const restored = M.act(result, 'restore-message');
          assert.equal(restored.signature, result.signature);
          assert.equal(restored.receivedDigest, null, 'A different delivery must be hashed again before checking it.');
          assert.equal(M.view(restored).choices.some(choice => choice.id.startsWith('verify-')), false);
          assert.equal(['hash-received', 'verify-teacher'].reduce(M.act, restored).error, null);
        }
      }
    }
  }
});

test('every reachable decision has one short explanation and serializable independent state', () => {
  const queue = M.kinds.map(M.initial), visited = new Set();
  while (queue.length) {
    const state = queue.shift(), fingerprint = JSON.stringify(state);
    if (visited.has(fingerprint)) continue;
    visited.add(fingerprint);
    const before = structuredClone(state), view = M.view(state);
    assert.ok(view.explanation.trim().split(/\s+/).length <= 30, view.explanation);
    assert.equal((view.explanation.match(/[.!?](?:\s|$)/g) ?? []).length, 1, view.explanation);
    assert.ok(view.operation.length > 0);
    assert.ok(view.index >= 1 && view.index <= view.total && view.total <= 9);
    assert.equal(view.choices.length, new Set(view.choices.map(option => option.id)).size);
    for (const option of view.choices) {
      const next = M.act(state, option.id);
      assert.notEqual(next, state);
      assert.deepEqual(JSON.parse(JSON.stringify(next)), next);
      assert.deepEqual(state, before);
      queue.push(next);
    }
    assert.throws(() => M.act(state, 'skip-to-answer'), /not available/);
  }
  assert.ok(visited.size > 20);
  assert.throws(() => M.initial('unknown'), /Choose/);
  assert.throws(() => M.view({ kind: 'pair', step: 'unknown' }), /Unknown/);
});

test('browser globals and CommonJS share the same deterministic model', () => {
  const context = vm.createContext({ TextEncoder });
  for (const file of ['course-v3-section6-models.js', 'course-v3-section6-key-models.js']) vm.runInContext(readFileSync(join(__dirname, file), 'utf8'), context);
  const browserResult = vm.runInContext("JSON.stringify(section6KeyModels.view(section6KeyModels.act(section6KeyModels.initial('pair'), 'create-pair')))", context);
  assert.deepEqual(JSON.parse(browserResult), M.view(M.act(M.initial('pair'), 'create-pair')));
});
