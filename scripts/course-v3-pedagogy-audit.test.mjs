import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  inspectEvidenceHtml, normalizeEvidenceText, materialFingerprint,
  loadActiveInventory, validateAudit, summarizeAudit, inspectRuntimeEvidence,
} from './course-v3-pedagogy-audit.mjs';
import { renderSection6Lab } from './course-v3-section6-labs.mjs';

const definition = 'A route specifies the path a request follows.';
function fixture() {
  const materials = [
    { id: 'first', section: 4, lesson: 21, groupId: 'example', scope: 'core', objectiveIds: ['S4.01.A01'], order: [21, 0, 0],
      html: `<h3>Introducing a route</h3><p>${definition}</p><p>It helps a request reach its destination.</p><p>Read the address, choose the path, then send the request.</p><p>Predict which path this request follows.</p>`, runtimeHashes: { controller: 'revision-1' } },
    { id: 'second', section: 4, lesson: 21, groupId: 'example', scope: 'core', objectiveIds: ['S4.01.A02'], order: [21, 0, 1],
      html: '<h3>Introducing a reply</h3><p>A reply reports the result of a request.</p><p>It lets the sender observe the outcome.</p><p>Process the request, then return its result.</p><p>Explain the reply for the chosen route.</p>', runtimeHashes: { controller: 'revision-1' } },
  ];
  const ref = (materialId, quote) => ({ materialId, quote });
  const concepts = [
    { id: 's4-route', section: 4, label: 'Route', kind: 'term',
      firstMention: ref('first', 'Introducing a route'), firstRequired: ref('first', 'Predict which path this request follows.'),
      teaching: ref('first', definition), purpose: ref('first', 'It helps a request reach its destination.'),
      process: ref('first', 'Read the address, choose the path, then send the request.'), prerequisites: ['baseline:prior-chapters'],
      distinction: 'A route is a path; a reply is a returned result.', check: { prompt: 'Give a different route.', expected: 'Identify the changed path.' }, status: 'pass', notes: 'Fixture only.' },
    { id: 's4-reply', section: 4, label: 'Reply', kind: 'term',
      firstMention: ref('second', 'Introducing a reply'), firstRequired: ref('second', 'Explain the reply for the chosen route.'),
      teaching: ref('second', 'A reply reports the result of a request.'), purpose: ref('second', 'It lets the sender observe the outcome.'),
      process: ref('second', 'Process the request, then return its result.'), prerequisites: ['s4-route', 'baseline:pseudocode'],
      distinction: 'A reply contains the result, not the requested operation.', check: { prompt: 'Predict a different reply.', expected: 'Relate the result to the request.' }, status: 'pass', notes: 'Fixture only.' },
  ];
  const ledger = { version: 1, baseline: { priorChapters: 'mastered', basicPseudocode: 'mastered' }, concepts, issues: [], materials: materials.map((material, index) => ({
    section: material.section, lesson: material.lesson, groupId: material.groupId, id: material.id, scope: material.scope,
    objectiveIds: material.objectiveIds, contentHash: materialFingerprint(material), decision: 'retain', status: 'pass',
    reason: 'Definition, purpose and process precede the use.', structure: 'Short definition followed by a trace and a transfer question.',
    task: { prompt: 'Explain one changed request.', expected: 'Trace the changed result.' }, conceptIds: [concepts[index].id],
    independentReview: { reviewer: 'fixture-independent-reviewer', status: 'pass', contentHash: materialFingerprint(material), notes: 'Checked the precise definition and use locations.' },
  })) };
  return { inventory: { materials, objectiveIds: ['S4.01.A01', 'S4.01.A02'] }, ledger };
}
const refreshHashes = ({ ledger, inventory }) => ledger.materials.forEach(row => { row.contentHash = row.independentReview.contentHash = materialFingerprint(inventory.materials.find(material => material.id === row.id)); });
const hasError = (state, code) => assert.ok(validateAudit(state.ledger, state.inventory).errors.some(error => error.code === code), `Expected ${code}`);

test('a complete fixture establishes only structural completeness, not semantic mastery', () => {
  const { ledger, inventory } = fixture();
  const result = validateAudit(ledger, inventory);
  assert.equal(result.structuralValid, true);
  assert.equal(result.complete, true);
  assert.deepEqual(result.errors, []);
  assert.equal(result.counts.reviewedObjectives, 2);
  assert.equal(summarizeAudit(result).semanticMasteryVerified, false);
});

test('HTML evidence decodes entities and separates visible text from folded, fallback and non-rendered content', () => {
  const html = '<h3>Visible &amp; readable</h3><p>🔎 A &lt; B; &#x2192; continue.</p><details><summary>Visible summary</summary><p>Folded definition.</p></details><noscript>Fallback definition.</noscript><script>hiddenCode()</script><div class="s6-lab-fallback">All animation steps.</div><p hidden>Hidden definition.</p><svg><title>Accessible title</title><text>Visible SVG label</text><text>Next label</text></svg>';
  const result = inspectEvidenceHtml(html);
  assert.match(result.visibleText, /Visible & readable/);
  assert.match(result.visibleText, /🔎 A < B; → continue/);
  assert.match(result.visibleText, /Visible summary/);
  assert.match(result.visibleText, /Visible SVG label Next label/);
  assert.doesNotMatch(result.visibleText, /Folded|Fallback|hiddenCode|All animation|Hidden definition|Accessible title/);
  assert.match(result.text, /Folded definition/);
  assert.equal(result.text.length, result.visibility.length);
  assert.equal(normalizeEvidenceText('A\n  &amp;\u00a0B'), 'A & B');
});

test('deleting the definition fails even if someone refreshes the review hash', () => {
  const state = fixture();
  state.inventory.materials[0].html = state.inventory.materials[0].html.replace(`<p>${definition}</p>`, '');
  refreshHashes(state);
  hasError(state, 'QUOTE_NOT_FOUND');
  assert.equal(validateAudit(state.ledger, state.inventory).complete, false);
  assert.equal(validateAudit(state.ledger, state.inventory).counts.reviewedMaterials, 0, 'The dependent concept cannot retain a counted pass after its prerequisite evidence disappears.');
});

test('moving the definition after the use within the same card is rejected', () => {
  const state = fixture();
  state.inventory.materials[0].html = state.inventory.materials[0].html.replace(`<p>${definition}</p>`, '') + `<p>${definition}</p>`;
  refreshHashes(state);
  hasError(state, 'TEACHING_AFTER_USE');
});

test('moving teaching to a later card is rejected even when its quote still exists', () => {
  const state = fixture();
  state.inventory.materials[1].html += `<p>${definition}</p>`;
  state.ledger.concepts[0].teaching.materialId = 'second';
  refreshHashes(state);
  hasError(state, 'TEACHING_AFTER_USE');
});

for (const [name, wrap] of [
  ['noscript', text => `<noscript>${text}</noscript>`],
  ['closed details', text => `<details><summary>More</summary><p>${text}</p></details>`],
  ['hidden attribute', text => `<p hidden>${text}</p>`],
  ['answer region', text => `<details open class="exam-reveal"><summary>Answer</summary><p>${text}</p></details>`],
  ['enhanced-mode fallback', text => `<div class="s6-lab-fallback">${text}</div>`],
]) test(`putting the definition only in ${name} cannot satisfy core evidence`, () => {
  const state = fixture();
  state.inventory.materials[0].html = state.inventory.materials[0].html.replace(`<p>${definition}</p>`, wrap(definition));
  refreshHashes(state);
  hasError(state, 'HIDDEN_EVIDENCE');
});

test('visible evidence is not confused with a duplicate in an inaccessible SVG title', () => {
  const state = fixture();
  state.inventory.materials[0].html = `<svg><title>${definition}</title></svg>` + state.inventory.materials[0].html;
  refreshHashes(state);
  assert.equal(validateAudit(state.ledger, state.inventory).complete, true);
});

test('ambiguous visible references require a more precise quote', () => {
  const state = fixture();
  state.inventory.materials[0].html += `<p>${definition}</p>`;
  refreshHashes(state);
  hasError(state, 'AMBIGUOUS_QUOTE');
});

test('changing content while retaining a passed independent review invalidates the recorded hash', () => {
  const state = fixture();
  state.inventory.materials[0].html += '<p>A new condition changes the route.</p>';
  hasError(state, 'STALE_MATERIAL_REVIEW');
  assert.equal(state.ledger.materials[0].independentReview.status, 'pass');
});

test('refreshing only the author hash cannot preserve a stale independent pass', () => {
  const state = fixture();
  state.inventory.materials[0].html += '<p>A different condition.</p>';
  state.ledger.materials[0].contentHash = materialFingerprint(state.inventory.materials[0]);
  hasError(state, 'STALE_INDEPENDENT_REVIEW');
  assert.equal(validateAudit(state.ledger, state.inventory).counts.reviewedMaterials, 1);
  delete state.ledger.materials[0].independentReview.contentHash;
  hasError(state, 'STALE_INDEPENDENT_REVIEW');
});

function runtimeFixture() {
  const state = fixture(), material = state.inventory.materials[0], row = state.ledger.materials[0], concept = state.ledger.concepts[0];
  material.section = row.section = 6; concept.id = 's6-route'; concept.section = 6; row.conceptIds = ['s6-route'];
  state.ledger.concepts[1].prerequisites = ['s6-route'];
  const sequenceQuote = 'Run the initial example through every step.', taskQuote = 'Then compare another connection.';
  material.html = `<h3>Introducing a route</h3><p>${sequenceQuote}</p><p>${taskQuote}</p>${renderSection6Lab('firewall', { id: 'fixture-firewall' })}<p>It helps a request reach its destination.</p><p>Read the address, choose the path, then send the request.</p>`;
  refreshHashes(state);
  const inputs = { placement: 'network', direction: 'inbound', port: '22', target: 'public', established: false, bypass: false };
  const runtime = step => ({ labId: 'fixture-firewall', step, inputs, contentHash: row.contentHash });
  row.independentReview.runtimeObservations = [1, 3, 7].map(step => ({ labId: 'fixture-firewall', step, inputs, stateHash: inspectRuntimeEvidence(material, runtime(step)).stateHash, notes: 'Fixture witness of the stated live step.' }));
  row.independentReview.runtimeObservations.push({ labId: 'fixture-firewall', step: 1, inputs, surface: 'result', stateHash: inspectRuntimeEvidence(material, { ...runtime(1), surface: 'result' }).stateHash, notes: 'Fixture witness of the default prediction prompt.' });
  row.independentReview.runtimeOrder = [{ labId: 'fixture-firewall', afterStep: 7, inputs, sequenceQuote, taskQuote, notes: 'The guided run is completed before the comparison.' }];
  concept.teaching = { materialId: 'first', quote: 'This network firewall protects traffic crossing this network boundary.', runtime: runtime(1) };
  concept.firstRequired = { materialId: 'first', quote: taskQuote, afterRuntime: { ...runtime(7), sequenceQuote } };
  return state;
}

test('exam firewall evidence follows its rendered variant and exact displayed inputs', () => {
  const material = { ...runtimeFixture().inventory.materials[0], html: renderSection6Lab('firewall', { id: 'exam-firewall', variant: 'exam' }) };
  const reference = { labId: 'exam-firewall', inputs: { port: '443' }, step: 3 };
  assert.match(inspectRuntimeEvidence(material, reference).text, /Firewall action ALLOW/);
  assert.match(inspectRuntimeEvidence(material, { ...reference, inputs: { port: '22' } }).text, /Firewall action BLOCK/);
  assert.throws(() => inspectRuntimeEvidence(material, { ...reference, step: 4 }), /one-based step/);
  assert.throws(() => inspectRuntimeEvidence(material, { ...reference, inputs: { port: '80' } }), /Unknown runtime choice/);
  assert.throws(() => inspectRuntimeEvidence(material, { ...reference, inputs: { port: '443', variant: 'exam' } }), /all and only/);
  assert.throws(() => inspectRuntimeEvidence({ ...material, html: material.html.replace('data-s6-variant="exam"', 'data-s6-variant="unknown"') }, reference), /Unknown firewall runtime variant/);
  assert.throws(() => inspectRuntimeEvidence({ ...material, html: material.html.replace('data-s6-variant="exam"', 'data-s6-variant=""') }, reference), /all and only/);
  assert.throws(() => inspectRuntimeEvidence({ ...material, html: material.html.replace('<div class="s6-lab-controls">', '<div class="s6-lab-controls"><input data-s6-field="bypass" hidden>') }, reference), /all and only/);
});

test('exam antispyware evidence requires an explicit empty settings object and no rendered inputs', () => {
  const material = { ...runtimeFixture().inventory.materials[0], html: renderSection6Lab('antispyware', { id: 'exam-antispyware', variant: 'exam' }) };
  const reference = { labId: 'exam-antispyware', inputs: {}, step: 3 };
  assert.match(inspectRuntimeEvidence(material, reference).text, /spyware/i);
  assert.throws(() => inspectRuntimeEvidence(material, { ...reference, step: 4 }), /one-based step/);
  for (const inputs of [undefined, [], { disclosed: true }, { variant: 'exam' }]) {
    assert.throws(() => inspectRuntimeEvidence(material, { ...reference, inputs }), /all and only/);
  }
  assert.throws(() => inspectRuntimeEvidence({ ...material, html: material.html.replace('data-s6-variant="exam"', 'data-s6-variant="unknown"') }, reference), /Unknown antispyware runtime variant/);
  assert.throws(() => inspectRuntimeEvidence({ ...material, html: material.html.replace('<header class="s6-lab-header">', '<input data-s6-field="disclosed" hidden><header class="s6-lab-header">') }, reference), /all and only/);
  const advanced = { ...material, html: renderSection6Lab('antispyware', { id: 'exam-antispyware' }) };
  assert.throws(() => inspectRuntimeEvidence(advanced, reference), /all and only/);
  assert.match(inspectRuntimeEvidence(advanced, { ...reference, inputs: { disclosed: true, replacePassword: false }, step: 1 }).text, /spyware/i);
});

test('explicit observed runtime evidence and its guided task preserve actual step order', () => {
  const state = runtimeFixture();
  assert.equal(validateAudit(state.ledger, state.inventory).complete, true, JSON.stringify(validateAudit(state.ledger, state.inventory).errors));
  state.ledger.concepts[0].teaching = { materialId: 'first', quote: 'Traffic belongs to an already permitted connection', runtime: { ...state.ledger.concepts[0].teaching.runtime, step: 3 } };
  assert.equal(validateAudit(state.ledger, state.inventory).complete, true);
});

test('runtime evidence cannot use a stale source hash or an unobserved configuration', () => {
  const state = runtimeFixture();
  state.ledger.concepts[0].teaching.runtime.contentHash = 'old-source';
  hasError(state, 'STALE_RUNTIME_EVIDENCE');
  state.ledger.concepts[0].teaching.runtime.contentHash = state.ledger.materials[0].contentHash;
  state.ledger.concepts[0].teaching.runtime.inputs = { ...state.ledger.concepts[0].teaching.runtime.inputs, placement: 'host' };
  hasError(state, 'UNOBSERVED_RUNTIME_EVIDENCE');
});

test('runtime witness hashes invalidate when observed state text changes', () => {
  const state = runtimeFixture();
  state.ledger.materials[0].independentReview.runtimeObservations[0].stateHash = 'old-state';
  hasError(state, 'UNOBSERVED_RUNTIME_EVIDENCE');
});

test('a hidden fallback quote and a generic visibility label cannot bypass runtime checks', () => {
  const state = runtimeFixture();
  const ref = state.ledger.concepts[0].teaching;
  delete ref.runtime;
  hasError(state, 'HIDDEN_EVIDENCE');
  ref.visibility = 'runtime'; ref.step = 0;
  hasError(state, 'UNSUPPORTED_RUNTIME_SHORTCUT');
});

test('runtime quotes must occur in the stated step and visible live lab, not an answer or later frame', () => {
  const state = runtimeFixture();
  state.ledger.concepts[0].teaching.quote = 'Traffic belongs to an already permitted connection';
  hasError(state, 'RUNTIME_QUOTE_NOT_FOUND');
  for (const wrapper of ['<div hidden>', '<details><summary>Hidden branch</summary>', '<div class="exam-reveal">']) {
    const hidden = runtimeFixture();
    hidden.inventory.materials[0].html = wrapper + hidden.inventory.materials[0].html + (wrapper.startsWith('<details') ? '</details>' : '</div>');
    refreshHashes(hidden);
    hidden.ledger.concepts[0].teaching.runtime.contentHash = hidden.ledger.materials[0].contentHash;
    hasError(hidden, 'INVALID_RUNTIME_EVIDENCE');
  }
});

test('runtime teaching after an earlier runtime task is rejected', () => {
  const state = runtimeFixture(), concept = state.ledger.concepts[0];
  const runtime = concept.teaching.runtime;
  concept.teaching = { materialId: 'first', quote: 'Traffic belongs to an already permitted connection', runtime: { ...runtime, step: 3 } };
  concept.firstRequired = { materialId: 'first', quote: 'Predict the next state, then select Next step.', runtime: { ...runtime, surface: 'result' } };
  hasError(state, 'TEACHING_AFTER_USE');
});

test('an individually hidden live result cannot supply a runtime task', () => {
  const state = runtimeFixture(), concept = state.ledger.concepts[0];
  state.inventory.materials[0].html = state.inventory.materials[0].html.replace('data-s6-result role=', 'data-s6-result hidden role=');
  refreshHashes(state);
  concept.firstRequired = { materialId: 'first', quote: 'Predict the next state, then select Next step.', runtime: { ...concept.teaching.runtime, contentHash: state.ledger.materials[0].contentHash, surface: 'result' } };
  hasError(state, 'INVALID_RUNTIME_EVIDENCE');
});

test('a task cannot be moved after runtime without an observed path and earlier visible instructions', () => {
  const state = runtimeFixture();
  state.ledger.materials[0].independentReview.runtimeOrder = [];
  hasError(state, 'UNWITNESSED_RUNTIME_TASK');
  const invalid = runtimeFixture();
  invalid.ledger.concepts[0].firstRequired.afterRuntime.sequenceQuote = 'Then compare another connection.';
  hasError(invalid, 'UNWITNESSED_RUNTIME_TASK');
});

test('fingerprints cover scope, position, objectives, graphics and dynamic model/controller changes', () => {
  const { inventory } = fixture(), original = inventory.materials[0], hash = materialFingerprint(original);
  for (const change of [{ scope: 'optional' }, { order: [21, 0, 5] }, { objectiveIds: ['S4.01.A02'] },
    { runtimeHashes: { controller: 'revision-2' } }, { assetHashes: { picture: 'different-bytes' } }]) {
    assert.notEqual(materialFingerprint({ ...original, ...change }), hash);
  }
});

test('optional teaching cannot satisfy core use or a core prerequisite', () => {
  const state = fixture();
  state.inventory.materials[0].scope = state.ledger.materials[0].scope = 'optional';
  refreshHashes(state);
  hasError(state, 'OPTIONAL_CORE_DEPENDENCY');
  hasError(state, 'UNCOVERED_OBJECTIVE');
  state.ledger.concepts[1].teaching = { materialId: 'first', quote: definition };
  hasError(state, 'OPTIONAL_CORE_EVIDENCE');
});

function optionalDisclosureFixture() {
  const state = fixture(), concept = state.ledger.concepts[0];
  state.inventory.materials[0].html = `<h3>Choose an optional example</h3><details><summary>Explore the route</summary>${state.inventory.materials[0].html}</details>`;
  concept.scope = 'optional';
  for (const field of ['firstMention', 'firstRequired', 'teaching', 'purpose', 'process']) concept[field].disclosure = 'Explore the route';
  state.ledger.concepts[1].prerequisites = ['baseline:pseudocode'];
  refreshHashes(state);
  return state;
}

test('optional disclosure evidence is confined to its exact branch and may begin at the summary', () => {
  const state = optionalDisclosureFixture();
  assert.equal(validateAudit(state.ledger, state.inventory).complete, true);
  state.ledger.concepts[0].firstMention.quote = 'Explore the route';
  state.ledger.concepts[0].firstRequired.quote = 'Explore the route';
  assert.equal(validateAudit(state.ledger, state.inventory).complete, true, 'Entering a branch is not an unexplained application of the concept.');
});

test('core evidence and prerequisites cannot rely on optional disclosures', () => {
  const state = optionalDisclosureFixture();
  delete state.ledger.concepts[0].scope;
  hasError(state, 'INVALID_DISCLOSURE_SCOPE');
  state.ledger.concepts[0].scope = 'optional';
  state.ledger.concepts[1].prerequisites = ['s4-route'];
  hasError(state, 'OPTIONAL_CORE_DEPENDENCY');
});

test('an optional label cannot move its required use outside the cited branch', () => {
  const state = optionalDisclosureFixture();
  state.ledger.concepts[0].firstRequired = { materialId: 'second', quote: 'Explain the reply for the chosen route.' };
  hasError(state, 'DISCLOSURE_BRANCH_MISMATCH');
  hasError(state, 'OPTIONAL_USE_OUTSIDE_BRANCH');
});

test('opening one optional disclosure does not expose answers, hidden content or nested branches', () => {
  for (const wrap of [text => `<noscript>${text}</noscript>`, text => `<p hidden>${text}</p>`,
    text => `<div class="exam-reveal">${text}</div>`, text => `<details><summary>Nested branch</summary>${text}</details>`]) {
    const state = optionalDisclosureFixture();
    state.inventory.materials[0].html = state.inventory.materials[0].html.replace(definition, wrap(definition));
    refreshHashes(state);
    hasError(state, 'HIDDEN_EVIDENCE');
  }
});

test('disclosure references cannot select a different branch, a duplicate summary or text outside it', () => {
  for (const mutation of [
    state => { state.ledger.concepts[0].teaching.disclosure = 'Missing branch'; },
    state => { state.inventory.materials[0].html += '<details><summary>Explore the route</summary>Another branch</details>'; },
  ]) {
    const state = optionalDisclosureFixture(); mutation(state); refreshHashes(state);
    hasError(state, 'DISCLOSURE_NOT_UNIQUE');
  }
  const state = optionalDisclosureFixture();
  state.inventory.materials[0].html = state.inventory.materials[0].html.replace(`<p>${definition}</p>`, '') + `<p>${definition}</p>`;
  refreshHashes(state);
  hasError(state, 'HIDDEN_EVIDENCE');
});

test('unknown prerequisites and dependency cycles are rejected', () => {
  const state = fixture();
  state.ledger.concepts[0].prerequisites = ['baseline:assume-everything'];
  hasError(state, 'UNKNOWN_PREREQUISITE');
  state.ledger.concepts[0].prerequisites = ['s4-reply'];
  hasError(state, 'DEPENDENCY_CYCLE');
  hasError(state, 'PREREQUISITE_AFTER_USE');
});

test('omitted materials, objectives and concept mappings cannot produce a complete audit', () => {
  const state = fixture();
  state.ledger.materials.pop();
  hasError(state, 'UNCOVERED_MATERIAL');
  hasError(state, 'UNCOVERED_OBJECTIVE');
  hasError(state, 'UNMAPPED_CONCEPT');
});

test('unverified reviews and open issues remain pending rather than being reported as complete', () => {
  const state = fixture();
  state.ledger.materials[0].independentReview.status = 'unverified';
  state.ledger.issues.push({ id: 'fix-route', materialId: 'first', problem: 'Check the actual reader inference.', fix: 'Independent cold read.', severity: 'P2', status: 'open' });
  const result = validateAudit(state.ledger, state.inventory);
  assert.equal(result.structuralValid, true);
  assert.equal(result.complete, false);
  assert.ok(result.pending.some(item => item.code === 'INDEPENDENT_REVIEW_PENDING'));
  assert.ok(result.pending.some(item => item.code === 'ISSUE_PENDING'));
});

test('malformed collections and obsolete Reviewed labels fail without crashing', () => {
  const state = fixture();
  state.ledger.materials[0].status = 'Reviewed';
  state.ledger.materials[0].conceptIds = {};
  state.ledger.concepts[0].prerequisites = {};
  assert.doesNotThrow(() => validateAudit(state.ledger, state.inventory));
  hasError(state, 'INVALID_STATUS');
  hasError(state, 'MISSING_PREREQUISITES');
  assert.equal(validateAudit(null, state.inventory).complete, false);
});

test('active inventory covers 181 current objectives, S4 page anchors and the separate S7 optional branch', async () => {
  const inventory = await loadActiveInventory();
  assert.equal(inventory.objectiveIds.length, 181);
  assert.equal(new Set(inventory.materials.map(material => material.id)).size, inventory.materials.length);
  assert.deepEqual([...new Set(inventory.materials.filter(material => material.scope === 'core').flatMap(material => material.objectiveIds))].sort(), inventory.objectiveIds);
  assert.equal(inventory.materials.filter(material => material.scope === 'optional').length, 9);
  assert.ok(inventory.materials.some(material => material.id === '4.1.1--1'));
  assert.ok(inventory.materials.some(material => material.id === 'fde-review--1'));
  assert.ok(!inventory.materials.find(material => material.id === 's7-ai-meaning').text.includes('The process that fits or adjusts the model using examples.'));
  assert.ok(inventory.materials.find(material => material.id === 's7-ai-core-terms').visibleText.includes('The process that fits or adjusts the model using examples.'));
  for (const material of inventory.materials) assert.equal(material.contentHash, materialFingerprint(material));
  assert.ok(inventory.materials.find(material => material.section === 5).runtimeHashes['scripts/course-v3-section4-models.js']);
  for (const material of inventory.materials) assert.ok(material.runtimeHashes['scripts/course-v3-classroom.css']);
});

test('password recall assets fingerprint their owner without mutating shared material dependencies', async () => {
  const inventory = await loadActiveInventory();
  const password = inventory.materials.find(material => material.id === 's6-passwords');
  const neighbor = inventory.materials.find(material => material.id === 's6-user-accounts');
  const files = ['scripts/course-v3-section6-password-flash.js', 'scripts/course-v3-section6-password-flash.css'];
  for (const file of files) {
    assert.match(password.runtimeHashes[file], /^[a-f0-9]{64}$/);
    for (const material of inventory.materials.filter(material => material !== password)) {
      assert.equal(material.runtimeHashes[file], undefined, `${material.id}: unrelated activity dependency`);
    }
  }
  assert.notEqual(password.runtimeHashes, neighbor.runtimeHashes);
  const original = materialFingerprint(password), other = materialFingerprint(neighbor);
  password.runtimeHashes[files[0]] = 'changed-password-activity';
  assert.notEqual(materialFingerprint(password), original);
  assert.equal(materialFingerprint(neighbor), other);
});

test('Chinese translation content and runtime are reviewed only with their 7.1.1 teaching materials', async () => {
  const inventory = await loadActiveInventory();
  const translated = inventory.materials.filter(material => material.groupId === 's7-1-1');
  assert.equal(translated.length, 6);
  for (const extension of ['mjs', 'js', 'css']) {
    const file = `scripts/course-v3-section7-translations.${extension}`;
    for (const material of inventory.materials) {
      if (translated.includes(material)) {
        assert.match(material.runtimeHashes[file], /^[a-f0-9]{64}$/);
        const original = materialFingerprint(material);
        const changed = { ...material, runtimeHashes: { ...material.runtimeHashes, [file]: 'changed-translation' } };
        assert.notEqual(materialFingerprint(changed), original);
      } else assert.equal(material.runtimeHashes[file], undefined, `${material.id}: translation is out of scope`);
    }
  }
});

test('CLI reports an absent ledger explicitly and never reports full coverage success', () => {
  const processResult = spawnSync(process.execPath, [fileURLToPath(new URL('./course-v3-pedagogy-audit.mjs', import.meta.url)), '--ledger', '/tmp/as9618-intentionally-absent-pedagogy-ledger.json'], { encoding: 'utf8' });
  assert.equal(processResult.status, 2, processResult.stderr);
  const result = JSON.parse(processResult.stdout);
  assert.equal(result.status, 'missing-ledger');
  assert.equal(result.complete, false);
  assert.equal(result.expectedObjectives, 181);
});

const ledgerPath = fileURLToPath(new URL('./course-v3-pedagogy-audit.json', import.meta.url));
test('the available course ledger has current, valid structural evidence; review completeness is reported separately', {
  skip: !existsSync(ledgerPath) && 'The course ledger has not been supplied; fixture checks are not a full pedagogy audit.',
}, async context => {
  const result = validateAudit(JSON.parse(readFileSync(ledgerPath, 'utf8')), await loadActiveInventory());
  context.diagnostic(JSON.stringify(summarizeAudit(result)));
  assert.equal(result.structuralValid, true, JSON.stringify(result.errors.slice(0, 20), null, 2));
});
