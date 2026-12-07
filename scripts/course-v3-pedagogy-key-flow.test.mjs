import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import keyModels from './course-v3-section6-key-models.js';
import { renderKeyFlowStage } from './course-v3-section6-key-flows.mjs';
import { inspectRuntimeEvidence, loadActiveInventory, materialFingerprint, normalizeEvidenceText, validateAudit } from './course-v3-pedagogy-audit.mjs';

function fixture() {
  const state = keyModels.initial('pair'), view = keyModels.view(state);
  const material = { id: 'key-card', section: 6, lesson: 34, groupId: 'keys', scope: 'core', objectiveIds: ['S6.03.A07'], order: [34, 0, 0],
    html: `<section id="fixture-key-flow" data-s6-key-flow="pair"><div data-s6-key-stage>${renderKeyFlowStage(state)}</div></section>`,
    runtimeHashes: { 'key-models.js': 'fixture-1', 'key-flows.js': 'fixture-1' } };
  const runtime = { labId: 'fixture-key-flow', actions: [], contentHash: materialFingerprint(material) };
  const reference = quote => ({ materialId: material.id, quote, runtime: { ...runtime, actions: [] } });
  const concept = { id: 's6-key-pair', section: 6, label: 'Key pair', kind: 'related values', status: 'pass',
    firstMention: reference(view.title), firstRequired: reference(view.explanation), teaching: reference(view.explanation),
    purpose: reference(view.explanation), process: reference(view.explanation), prerequisites: ['baseline:prior-chapters'],
    distinction: 'A public copy retains its owner while a private key stays secret.',
    check: { prompt: 'Choose which key can be shared.', expected: 'Share a public copy and retain the private key.' } };
  const row = { ...material, contentHash: materialFingerprint(material), decision: 'add', status: 'pass',
    reason: 'A visible action follows the explanation.', structure: 'One stage with a choice and immediate feedback.',
    task: concept.check, conceptIds: [concept.id],
    independentReview: { reviewer: 'fixture-independent-reviewer', status: 'pass', contentHash: materialFingerprint(material),
      notes: 'Fixture witness for the rendered initial stage.', runtimeObservations: [{ labId: runtime.labId, actions: [],
        stateHash: inspectRuntimeEvidence(material, runtime).stateHash, notes: 'Fixture browser observation of the initial choice.' }] } };
  return { material, runtime, ledger: { version: 1, baseline: { priorChapters: 'mastered', basicPseudocode: 'mastered' }, materials: [row], concepts: [concept], issues: [] },
    inventory: { materials: [material], objectiveIds: material.objectiveIds } };
}

test('key-flow runtime evidence replays only available actions and fingerprints the observed trail', () => {
  const { material, runtime } = fixture();
  const initial = inspectRuntimeEvidence(material, runtime);
  const action = keyModels.view(keyModels.initial('pair')).choices[0].id;
  const next = inspectRuntimeEvidence(material, { ...runtime, actions: [action] });
  assert.equal(initial.step, 1);
  assert.equal(next.step, 2);
  assert.notEqual(initial.stateHash, next.stateHash);
  assert.throws(() => inspectRuntimeEvidence(material, { ...runtime, actions: ['invented-action'] }), /not available/);
  assert.throws(() => inspectRuntimeEvidence(material, { ...runtime, actions: Array(65).fill(action) }), /bounded list/);
  assert.throws(() => inspectRuntimeEvidence(material, { ...runtime, step: 1 }), /action trail/);
  assert.throws(() => inspectRuntimeEvidence(material, { ...runtime, inputs: {} }), /action trail/);
  assert.throws(() => inspectRuntimeEvidence(material, { ...runtime, surface: 'result' }), /visible stage/);
});

test('key-flow evidence cannot be taken from folded fallback, hidden stages or duplicated identities', () => {
  const { material, runtime } = fixture();
  for (const html of [
    `<details><summary>Full explanation</summary>${material.html}</details>`,
    material.html.replace('data-s6-key-stage', 'data-s6-key-stage hidden'),
    `<div class="s6-lab-fallback">${material.html}</div>`,
    `<details class="s6-key-explanation-full" open><summary>Full explanation</summary>${material.html}</details>`,
  ]) assert.throws(() => inspectRuntimeEvidence({ ...material, html }, runtime), /hidden or folded/);
  assert.throws(() => inspectRuntimeEvidence({ ...material, html: material.html + material.html }, runtime), /exactly one/);
});

test('key-flow observations must independently attest the exact current trail and state', () => {
  const state = fixture();
  let result = validateAudit(state.ledger, state.inventory);
  assert.equal(result.complete, true, JSON.stringify(result.errors));
  const review = state.ledger.materials[0].independentReview;
  review.runtimeObservations[0].actions = ['different-trail'];
  result = validateAudit(state.ledger, state.inventory);
  assert.ok(result.errors.some(error => error.code === 'UNOBSERVED_RUNTIME_EVIDENCE'));
  review.runtimeObservations[0].actions = [];
  review.runtimeObservations[0].stateHash = 'stale-observation';
  result = validateAudit(state.ledger, state.inventory);
  assert.ok(result.errors.some(error => error.code === 'UNOBSERVED_RUNTIME_EVIDENCE'));
});

test('key-flow teaching must be on the path to its required action, not another branch', () => {
  const state = fixture(), concept = state.ledger.concepts[0];
  function observedReference(actions) {
    let flow = keyModels.initial('pair');
    for (const action of actions) flow = keyModels.act(flow, action);
    const runtime = { ...state.runtime, actions };
    state.ledger.materials[0].independentReview.runtimeObservations.push({
      labId: runtime.labId, actions, stateHash: inspectRuntimeEvidence(state.material, runtime).stateHash,
      notes: 'Fixture independent observation of this exact action path.',
    });
    return { materialId: state.material.id, quote: keyModels.view(flow).explanation, runtime };
  }
  concept.teaching = observedReference(['create-pair', 'share-private']);
  concept.firstRequired = observedReference(['create-pair', 'share-public']);
  const result = validateAudit(state.ledger, state.inventory);
  assert.ok(result.errors.some(error => error.code === 'RUNTIME_BRANCH_MISMATCH'));
  assert.ok(!result.errors.some(error => error.code === 'UNOBSERVED_RUNTIME_EVIDENCE'));
});

test('the course audit samples witnessed recovery and correctly detected alteration', async () => {
  const ledger = JSON.parse(readFileSync(new URL('./course-v3-pedagogy-audit.json', import.meta.url), 'utf8'));
  const inventory = await loadActiveInventory();
  const replay = (kind, reference) => {
    const material = inventory.materials.find(item => item.id === reference.materialId);
    const runtime = inspectRuntimeEvidence(material, reference.runtime);
    assert.equal(reference.runtime.contentHash, runtime.contentHash);
    assert.ok(runtime.text.includes(normalizeEvidenceText(reference.quote)));
    const review = ledger.materials.find(row => row.id === reference.materialId).independentReview;
    assert.equal(review.status, 'pass');
    assert.equal(review.contentHash, runtime.contentHash);
    assert.ok(review.runtimeObservations.some(observation => observation.labId === reference.runtime.labId &&
      (observation.surface ?? 'stage') === runtime.surface && JSON.stringify(observation.actions) === JSON.stringify(reference.runtime.actions) &&
      observation.stateHash === runtime.stateHash && observation.notes?.trim()), 'Each sampled task needs its exact current independently observed branch, not only author notes.');
    return reference.runtime.actions.reduce((state, action) => keyModels.act(state, action), keyModels.initial(kind));
  };
  const encryptionTask = ledger.materials.find(row => row.id === 's6-public-key-encryption').task.evidence;
  assert.equal(encryptionTask.materialId, 's6-public-key-encryption');
  const unavailable = replay('encryption', encryptionTask);
  assert.equal(unavailable.encryptedFor, 'teacher');
  assert.equal(unavailable.sent, true);
  assert.equal(unavailable.decrypted, false);
  assert.ok(keyModels.view(unavailable).choices.every(option => !option.key), 'The audited task must offer recovery rather than demand decryption with unavailable keys.');
  assert.equal(keyModels.act(unavailable, 'retry-encrypt').step, 'choose-key');

  const signatureTask = ledger.materials.find(row => row.id === 's6-signature-process').task.evidence;
  assert.equal(signatureTask.materialId, 's6-signature-process');
  const altered = replay('signature', signatureTask);
  assert.equal(altered.step, 'verify');
  assert.notEqual(altered.receivedDigest, altered.sentDigest, 'The audit must observe the altered-message task, not only the passing delivery.');
  const correctChoice = keyModels.view(altered).choices.find(option => option.key?.owner === 'teacher');
  const detected = keyModels.act(altered, correctChoice.id);
  assert.equal(detected.error, 'digest');
  assert.equal(keyModels.view(detected).done, true);
  assert.notEqual(keyModels.view(detected).outcome, 'error', 'Detecting altered content with the correct key completes the task; it is not a wrong student choice.');
  const process = ledger.concepts.find(concept => concept.id === 's6-signature-verification').process;
  assert.deepEqual(replay('signature', process), detected, 'The result evidence must attest this same correctly rejected delivery.');
});
