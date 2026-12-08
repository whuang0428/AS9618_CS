import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import section6Models from './course-v3-section6-models.js';
import section6KeyModels from './course-v3-section6-key-models.js';
import { renderKeyFlowStage } from './course-v3-section6-key-flows.mjs';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sha256 = value => createHash('sha256').update(value).digest('hex');
const canonical = value => Array.isArray(value) ? value.map(canonical) : value && typeof value === 'object'
  ? Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])])) : value;
const unique = values => [...new Set(values)];
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

const entities = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—',
  lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', hellip: '…', times: '×', divide: '÷',
  rarr: '→', larr: '←', harr: '↔', le: '≤', ge: '≥', ne: '≠', minus: '−', copy: '©',
};
export function decodeHtmlEntities(value) {
  return String(value).replace(/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]+);/gi, (match, name) => {
    if (!name.startsWith('#')) return entities[name] ?? match;
    const number = name[1].toLowerCase() === 'x' ? parseInt(name.slice(2), 16) : Number(name.slice(1));
    return number > 0 && number <= 0x10ffff && !(number >= 0xd800 && number <= 0xdfff) ? String.fromCodePoint(number) : '\ufffd';
  });
}
export const normalizeEvidenceText = value => decodeHtmlEntities(value).replace(/\s+/gu, ' ').trim();

// A small source-HTML parser, not a browser/CSS engine. Keeping hidden text in the
// same text stream lets evidence checks distinguish absent from concealed text.
const voidTags = new Set('area base br col embed hr img input link meta param source track wbr'.split(' '));
const blockTags = new Set('address article aside blockquote br caption dd desc details div dl dt fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 header hr li main nav ol p pre section summary table tbody td text th thead title tr tspan ul'.split(' '));
function parseHtml(html) {
  const root = { tag: '#root', attrs: {}, children: [], start: 0, contentStart: 0, contentEnd: html.length, end: html.length };
  const stack = [root];
  const tokens = /<!--[\s\S]*?-->|<![^>]*>|<\/?(?:[^>"']|"[^"]*"|'[^']*')*>|[^<]+|</g;
  for (const match of html.matchAll(tokens)) {
    const token = match[0], position = match.index;
    if (token.startsWith('<!--') || token.startsWith('<!')) continue;
    const close = token.match(/^<\/\s*([\w:-]+)/);
    if (close) {
      const index = stack.findLastIndex(node => node.tag === close[1].toLowerCase());
      if (index > 0) {
        for (const node of stack.splice(index)) { node.contentEnd = position; node.end = position + token.length; }
      }
      continue;
    }
    const open = token.match(/^<\s*([\w:-]+)/);
    if (!open) { stack.at(-1).children.push({ text: decodeHtmlEntities(token) }); continue; }
    const tag = open[1].toLowerCase(), attrs = {};
    const attributes = token.slice(open[0].length).replace(/\/?\s*>$/, '');
    for (const attr of attributes.matchAll(/([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
      attrs[attr[1].toLowerCase()] = decodeHtmlEntities(attr[2] ?? attr[3] ?? attr[4] ?? '');
    }
    const node = { tag, attrs, children: [], start: position, contentStart: position + token.length, contentEnd: position + token.length, end: position + token.length };
    stack.at(-1).children.push(node);
    if (!voidTags.has(tag) && !/\/\s*>$/.test(token)) stack.push(node);
  }
  for (const node of stack.slice(1)) { node.contentEnd = html.length; node.end = html.length; }
  return root;
}

export function inspectEvidenceHtml(html, { disclosure } = {}) {
  const tree = parseHtml(String(html)), characters = [], visibility = [], reasons = [], disclosureMembership = [], summaryMembership = [];
  const textOf = node => Object.hasOwn(node, 'text') ? node.text : node.children.map(textOf).join(' ');
  const candidates = [];
  function findDisclosure(node) {
    if (!node.tag) return;
    const summary = node.tag === 'details' && node.children.find(child => child.tag === 'summary');
    if (summary && normalizeEvidenceText(textOf(summary)) === normalizeEvidenceText(disclosure ?? '')) candidates.push(node);
    node.children.forEach(findDisclosure);
  }
  if (disclosure) findDisclosure(tree);
  const selected = candidates.length === 1 ? candidates[0] : null;
  function append(text, hidden, inside = false, summary = false) {
    for (const character of text.split('')) {
      if (/\s/u.test(character)) {
        if (!characters.length || characters.at(-1) === ' ') continue;
        characters.push(' ');
      } else characters.push(character);
      visibility.push(hidden.length === 0);
      reasons.push(hidden.join(','));
      disclosureMembership.push(inside);
      summaryMembership.push(summary);
    }
  }
  function visit(node, inherited = [], inside = false, summary = false) {
    if (Object.hasOwn(node, 'text')) { append(node.text, inherited, inside, summary); return; }
    inside ||= node === selected;
    summary ||= node.tag === 'summary' && selected?.children.includes(node);
    const hidden = [...inherited], attrs = node.attrs;
    if (['script', 'style', 'noscript', 'template', 'head', 'title', 'desc', 'option'].includes(node.tag)) hidden.push(node.tag);
    if (Object.hasOwn(attrs, 'hidden')) hidden.push('hidden attribute');
    if (attrs['aria-hidden'] === 'true') hidden.push('aria-hidden');
    if (/(?:display\s*:\s*none|visibility\s*:\s*hidden|opacity\s*:\s*0(?:\D|$))/i.test(attrs.style ?? '')) hidden.push('inline hidden style');
    if (/(?:^|\s)(?:hidden|sr-only|visually-hidden|exam-reveal|s6-lab-fallback|s6-key-explanation-full)(?:\s|$)/.test(attrs.class ?? '')) hidden.push('hidden/answer/fallback class');
    if (blockTags.has(node.tag)) append(' ', hidden, inside, summary);
    const folded = node.tag === 'details' && !Object.hasOwn(attrs, 'open') && node !== selected;
    for (const child of node.children) visit(child, folded && child.tag !== 'summary' ? [...hidden, 'closed details'] : hidden, inside, summary);
    if (blockTags.has(node.tag)) append(' ', hidden, inside, summary);
  }
  visit(tree);
  if (characters.at(-1) === ' ') { characters.pop(); visibility.pop(); reasons.pop(); disclosureMembership.pop(); summaryMembership.pop(); }
  const text = characters.join('');
  return { text, visibleText: normalizeEvidenceText(characters.map((character, index) => visibility[index] ? character : ' ').join('')), visibility, reasons,
    ...(disclosure ? { disclosureCount: candidates.length, disclosureMembership, summaryMembership } : {}) };
}

export function findElements(html, predicate) {
  const result = [];
  function visit(node) {
    if (!node.tag) return;
    if (predicate(node)) result.push({ ...node, html: html.slice(node.contentStart, node.contentEnd) });
    for (const child of node.children) visit(child);
  }
  visit(parseHtml(html));
  return result;
}

export function materialFingerprint(material) {
  return sha256(JSON.stringify(canonical({
    section: material.section, lesson: material.lesson, groupId: material.groupId, id: material.id,
    scope: material.scope, objectiveIds: material.objectiveIds, order: material.order,
    html: material.html, runtimeHashes: material.runtimeHashes ?? {}, assetHashes: material.assetHashes ?? {},
  })));
}

function inspectKeyFlowEvidence(material, reference, labs) {
  if (material.section !== 6 || labs.length !== 1) throw new Error('Identify exactly one S6 key flow.');
  if ((reference.surface ?? 'stage') !== 'stage') throw new Error('Key-flow evidence must use its visible stage.');
  if (reference.step !== undefined || reference.inputs !== undefined) throw new Error('Key-flow evidence uses an action trail, not arbitrary steps or inputs.');
  const lab = labs[0], kind = lab.attrs['data-s6-key-flow'], actions = reference.actions;
  if (!section6KeyModels.kinds.includes(kind)) throw new Error('Unknown key-flow kind.');
  if (!Array.isArray(actions) || actions.length > 64 || actions.some(action => typeof action !== 'string')) throw new Error('Record a bounded list of key-flow action IDs.');
  const stages = findElements(material.html, node => Object.hasOwn(node.attrs, 'data-s6-key-stage') && node.start > lab.start && node.end < lab.end);
  if (stages.length !== 1) throw new Error('The key flow must have one live stage.');
  const stage = stages[0], marker = 'PEDAGOGY_KEY_FLOW_STAGE_MARKER';
  const html = material.html.slice(0, stage.contentStart) + marker + material.html.slice(stage.contentEnd);
  const stream = inspectEvidenceHtml(html), anchor = stream.text.indexOf(marker);
  if (anchor < 0 || !marker.split('').every((_, index) => stream.visibility[anchor + index])) throw new Error('Key-flow evidence cannot come from hidden or folded content.');
  let state = section6KeyModels.initial(kind);
  for (const action of actions) {
    if (!section6KeyModels.view(state).choices.some(choice => choice.id === action)) throw new Error(`Action ${action} is not available at this point in the key flow.`);
    state = section6KeyModels.act(state, action);
  }
  const text = inspectEvidenceHtml(renderKeyFlowStage(state)).visibleText;
  return { text, anchor, surface: 'stage', step: actions.length + 1, actions,
    contentHash: materialFingerprint(material),
    stateHash: sha256(JSON.stringify(canonical({ labId: reference.labId, actions, surface: 'stage', text }))) };
}

// Runtime evidence comes from a checked live model state and its renderer, never
// the hidden fallback; an independent browser witness is required below.
export function inspectRuntimeEvidence(material, reference) {
  const keyFlows = findElements(material.html, node => node.attrs.id === reference?.labId && Object.hasOwn(node.attrs, 'data-s6-key-flow'));
  if (keyFlows.length) return inspectKeyFlowEvidence(material, reference, keyFlows);
  if (reference?.actions !== undefined) throw new Error('Action trails require an identified key-flow component.');
  const surface = reference?.surface ?? 'stage';
  if (!['stage', 'result'].includes(surface)) throw new Error('Runtime surface must be the live stage or its result.');
  const fields = { firewall: ['placement', 'direction', 'port', 'target', 'established', 'bypass'], antispyware: ['disclosed', 'replacePassword'] };
  const labs = findElements(material.html, node => node.attrs.id === reference?.labId && Object.hasOwn(node.attrs, 'data-s6-lab'));
  if (material.section !== 6 || labs.length !== 1 || !fields[labs[0].attrs['data-s6-lab']]) throw new Error('Only an identified firewall or antispyware S6 lab supports runtime evidence.');
  const lab = labs[0], kind = lab.attrs['data-s6-lab'], inputs = reference.inputs, variant = lab.attrs['data-s6-variant'] ?? '';
  if (!['', 'exam'].includes(variant)) throw new Error(`Unknown ${kind} runtime variant.`);
  const displayedFields = variant === 'exam' ? kind === 'firewall' ? ['port'] : [] : fields[kind];
  const renderedFields = findElements(lab.html, node => Object.hasOwn(node.attrs, 'data-s6-field')).map(node => node.attrs['data-s6-field']);
  if (!inputs || typeof inputs !== 'object' || Array.isArray(inputs) || !sameList(Object.keys(inputs), displayedFields) || !sameList(renderedFields, displayedFields)) throw new Error('Record all and only the displayed input settings for this lab.');
  for (const key of displayedFields) {
    const controls = findElements(lab.html, node => node.attrs['data-s6-field'] === key);
    if (controls.length !== 1) throw new Error(`Missing or ambiguous runtime control ${key}.`);
    const control = controls[0];
    if (control.attrs.type === 'checkbox' && typeof inputs[key] !== 'boolean') throw new Error(`Record ${key} as a boolean.`);
    if (control.tag === 'select' && !findElements(control.html, node => node.tag === 'option').some(option => option.attrs.value === inputs[key])) throw new Error(`Unknown runtime choice ${key}.`);
  }
  const live = findElements(material.html, node => /(?:^|\s)s6-lab-live(?:\s|$)/.test(node.attrs.class ?? '') && node.start > lab.start && node.end < lab.end);
  const stages = findElements(material.html, node => Object.hasOwn(node.attrs, 'data-s6-stage') && node.start > lab.start && node.end < lab.end);
  if (live.length !== 1 || stages.length !== 1 || stages[0].start < live[0].start || stages[0].end > live[0].end) throw new Error('The lab must contain its live, controlled stage.');
  const stage = stages[0], marker = 'PEDAGOGY_RUNTIME_STAGE_MARKER';
  const opening = material.html.slice(live[0].start, live[0].contentStart);
  const enabledOpening = opening.replace(/\s+hidden(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?(?=\s|>)/i, '');
  function visiblePosition(element) {
    let html = material.html.slice(0, element.contentStart) + marker + material.html.slice(element.contentEnd);
    html = html.slice(0, live[0].start) + enabledOpening + html.slice(live[0].contentStart);
    const visible = inspectEvidenceHtml(html), offset = visible.text.indexOf(marker);
    if (offset < 0 || !marker.split('').every((_, index) => visible.visibility[offset + index])) throw new Error('The runtime surface is inside hidden, answer or folded content.');
    return offset;
  }
  const anchor = visiblePosition(stage);
  if (surface === 'result') {
    const results = findElements(material.html, node => Object.hasOwn(node.attrs, 'data-s6-result') && node.start > live[0].start && node.end < live[0].end);
    if (results.length !== 1) throw new Error('The lab must contain its live result.');
    visiblePosition(results[0]);
  }
  const frames = section6Models[kind](variant === 'exam' ? { ...inputs, variant } : inputs).frames;
  if (!Number.isInteger(reference.step) || reference.step < 1 || reference.step > frames.length) throw new Error('Runtime step is the observable, one-based step number.');
  const state = frames[reference.step - 1];
  const values = [state.title, state.caption, ...state.lanes.flatMap(lane => [lane.label, ...lane.items.flatMap(item => [item.label, item.value])]),
    ...(state.rules ? ['Read in order: stop at the first match', 'Rule Test Action This step', ...state.rules.flatMap(rule => [rule.number, rule.description, rule.decision, rule.status])] : [])];
  const text = normalizeEvidenceText(surface === 'stage' ? values.join(' ') : state.conclusion || 'Predict the next state, then select Next step.');
  return { text, anchor, surface, step: reference.step, contentHash: materialFingerprint(material), stateHash: sha256(JSON.stringify(canonical({ labId: reference.labId, inputs, step: reference.step, surface, text }))) };
}

const runtimeSources = {
  4: ['classroom.mjs', 'classroom.js', 'classroom.css', 'models.js', 'labs.js'],
  5: ['classroom.mjs', 'classroom.css', 'pages.js', 'pages.css', 'os.css', 'development.css', 'translators.css', 'translator-models.js', 'translators.js', 'programs.mjs'],
  6: ['classroom.mjs', 'classroom.js', 'classroom.css', 'materials.css', 'models.js', 'labs.js', 'labs.css', 'key-models.js', 'key-flows.mjs', 'key-flows.js', 'key-flows.css'],
  7: ['classroom.mjs', 'classroom.js', 'classroom.css', 'materials.css', 'ai.css', 'models.js', 'labs.js'],
  8: ['classroom.mjs', 'classroom.js', 'classroom.css', 'dbms.mjs', 'dbms.js', 'dbms-worker.js', 'dbms-store.js', 'dbms-data.mjs', 'dbms.css'],
};
// Optional activities with an isolated owner do not change other materials'
// dependencies. Shared controllers and styles remain in runtimeSources above.
const materialRuntimeSources = {
  's6-passwords': ['scripts/course-v3-section6-password-flash.js', 'scripts/course-v3-section6-password-flash.css'],
  ...Object.fromEntries([
    's7-bcs', 's7-ieee', 's7-professional-purpose', 's7-professional-duties',
    's7-membership-ms', 's7-code-purpose-ms',
  ].map(id => [id, ['mjs', 'js', 'css'].map(extension => `scripts/course-v3-section7-translations.${extension}`)])),
};
function sourceHashes(files) {
  return Object.fromEntries(files.map(file => [file, sha256(readFileSync(join(projectRoot, file)))]));
}
function runtimeHashes(section) {
  const files = runtimeSources[section].map(suffix => `scripts/course-v3-section${section}-${suffix}`);
  files.push('scripts/course-v3-classroom.css');
  if (section === 5) files.push('scripts/course-v3-section4-models.js');
  return sourceHashes(files);
}
function assetHashes(html) {
  const result = {};
  for (const match of html.matchAll(/\bsrc\s*=\s*["']([^"']+)["']/g)) {
    const src = decodeHtmlEntities(match[1]).split(/[?#]/)[0];
    const asset = src.match(/(?:^|\/)(assets\/.*)$/)?.[1];
    if (asset && existsSync(join(projectRoot, 'web', asset))) result[`web/${asset}`] = sha256(readFileSync(join(projectRoot, 'web', asset)));
  }
  return result;
}

/** Teaching material only: original questions and navigation-only checkpoints
 * retain their own source/assessment tests. S4's authored FDE review is included.
 * Optional S7 materials are separate rows, never evidence embedded in a core row.
 */
export async function loadActiveInventory() {
  const { courseV3Lessons } = await import('./course-v3-content.mjs');
  const modules = await Promise.all([4, 5, 6, 7, 8].map(section => import(`./course-v3-section${section}-journey.mjs`)));
  const { renderSection4Classroom, section4PapersForLesson } = await import('./course-v3-section4-classroom.mjs');
  const lessons = courseV3Lessons.filter(lesson => lesson.section >= 4 && lesson.section <= 8).sort((a, b) => a.sequenceIndex - b.sequenceIndex);
  const pool = courseV3Lessons.flatMap(lesson => lesson.pastPaperQuestions);
  const hashes = Object.fromEntries([4, 5, 6, 7, 8].map(section => [section, runtimeHashes(section)]));
  const materialHashes = Object.fromEntries(Object.entries(materialRuntimeSources).map(([id, files]) => [id, sourceHashes(files)]));
  const materials = [];
  for (const lesson of lessons) {
    const section = lesson.section, module = modules[section - 4], journey = module[`section${section}Journey`][lesson.sequenceIndex];
    const route = module[`section${section}Route`]?.(lesson.sequenceIndex) ?? journey.groups;
    let s4Rendered;
    if (section === 4) {
      const html = renderSection4Classroom({ ...lesson, pastPaperQuestions: section4PapersForLesson(lesson, pool) }, { renderPractice: () => '', navigation: '' });
      s4Rendered = new Map(findElements(html, node => Object.hasOwn(node.attrs, 'data-s4-card')).map(node => [node.attrs.id, node.html]));
    }
    route.forEach((group, groupIndex) => {
      let source = (group.materials ?? []).filter(material => !material.paperId);
      if (section === 4 && group.kind === 'review') source = [{ id: `${group.id}--1`, title: 'Where does one cycle finish?', objectiveIds: ['S4.07.A01', 'S4.07.A02'] }];
      // Match the actual core/optional branch presentation, not source-array order.
      if (section === 7) {
        const core = source.filter(material => !material.optional), optional = source.filter(material => material.optional);
        source = core.length ? [core[0], ...optional, ...core.slice(1)] : optional;
      }
      source.forEach((material, materialIndex) => {
        const id = section === 4 ? material.id ?? `${group.id}--${materialIndex + 1}` : material.id;
        const html = section === 4 ? s4Rendered.get(id) : `<h3>${escape(material.title)}</h3>${material.html}`;
        if (!id || !html) throw new Error(`Missing active material ${section}/${lesson.sequenceIndex}/${id}`);
        const item = {
          section, lesson: lesson.sequenceIndex, groupId: group.id, id, title: material.title,
          scope: material.optional ? 'optional' : 'core', objectiveIds: [...(material.objectiveIds ?? group.objectiveIds ?? [])],
          objectiveMapping: material.objectiveIds ? 'material' : 'inherited-group',
          order: [lesson.sequenceIndex, groupIndex, materialIndex], html,
          runtimeHashes: materialHashes[id] ? { ...hashes[section], ...materialHashes[id] } : hashes[section], assetHashes: assetHashes(html),
        };
        Object.assign(item, inspectEvidenceHtml(html));
        item.contentHash = materialFingerprint(item);
        materials.push(item);
      });
    });
  }
  return {
    version: 1, materials,
    objectiveIds: unique(lessons.flatMap(lesson => lesson.objectives.map(([id]) => id))).sort(),
    lessons: lessons.map(lesson => ({ section: lesson.section, lesson: lesson.sequenceIndex, route: lesson.route })),
    source: 'active course-v3 journeys and teaching renderer; excludes original-paper cards and navigation-only checkpoints',
    visibilityLimit: 'Source HTML visibility and folded/answer regions are checked; computed CSS, graphics meaning and student understanding require independent review.',
  };
}

const statuses = new Set(['pass', 'partial', 'missing', 'unverified']);
const decisions = new Set(['retain', 'add', 'reorder', 'clarify']);
const baselinePrerequisites = new Set(['baseline:prior-chapters', 'baseline:pseudocode']);
const meaningful = value => typeof value === 'string' && value.trim().length > 0;
const asArray = value => Array.isArray(value) ? value : [];
const sameList = (left, right) => Array.isArray(left) && Array.isArray(right) && JSON.stringify([...left].sort()) === JSON.stringify([...right].sort());
const orderCompare = (left, right) => {
  const a = Array.isArray(left) ? left : [left], b = Array.isArray(right) ? right : [right];
  for (let i = 0; i < Math.max(a.length, b.length); i++) if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) - (b[i] ?? 0);
  return 0;
};

/** Validates evidence locations, declared review state and coverage, not whether
 * the quoted explanation is pedagogically sufficient or a student understands it.
 */
export function validateAudit(ledger, inventory) {
  const errors = [], pending = [];
  const report = (code, id, message) => errors.push({ code, id, message });
  const wait = (code, id, message) => pending.push({ code, id, message });
  const current = new Map(), evidence = new Map();
  for (const material of inventory.materials) {
    if (current.has(material.id)) report('DUPLICATE_INVENTORY_ID', material.id, 'The active inventory contains a duplicate material ID.');
    current.set(material.id, material);
    evidence.set(material.id, inspectEvidenceHtml(material.html));
  }
  if (!ledger || typeof ledger !== 'object') return { structuralValid: false, complete: false, errors: [{ code: 'MISSING_LEDGER', id: '', message: 'No pedagogy ledger was supplied.' }], pending, counts: { expectedMaterials: current.size, expectedObjectives: inventory.objectiveIds.length }, semanticMasteryVerified: false };
  if (ledger.version !== 1) report('SCHEMA_VERSION', '', 'Expected ledger version 1.');
  if (!ledger.baseline || typeof ledger.baseline !== 'object' || !Object.keys(ledger.baseline).length) report('MISSING_BASELINE', '', 'Record the agreed learner baseline before reviewing prerequisites.');
  for (const key of ['materials', 'concepts', 'issues']) if (!Array.isArray(ledger[key])) report('MISSING_COLLECTION', key, `Expected ${key} to be an array.`);
  const rows = Array.isArray(ledger.materials) ? ledger.materials : [];
  const concepts = Array.isArray(ledger.concepts) ? ledger.concepts : [];
  const issues = Array.isArray(ledger.issues) ? ledger.issues : [];
  const byId = new Map(), byConcept = new Map(), referencedConcepts = new Set(), fresh = new Set(), reviewed = new Set();
  for (const concept of concepts) {
    if (!meaningful(concept?.id)) { report('MISSING_CONCEPT_ID', '', 'A concept has no ID.'); continue; }
    if (byConcept.has(concept.id)) report('DUPLICATE_CONCEPT_ID', concept.id, 'Concept IDs must be unique.');
    byConcept.set(concept.id, concept);
  }
  for (const row of rows) {
    if (!meaningful(row?.id)) { report('MISSING_MATERIAL_ID', '', 'A material review has no ID.'); continue; }
    if (byId.has(row.id)) report('DUPLICATE_MATERIAL_ID', row.id, 'Material reviews must be unique.');
    byId.set(row.id, row);
    const material = current.get(row.id);
    if (!material) { report('UNKNOWN_MATERIAL', row.id, 'This is not an active teaching material.'); continue; }
    for (const key of ['section', 'lesson', 'groupId', 'scope']) if (row[key] !== material[key]) report('MATERIAL_IDENTITY', row.id, `${key} does not match the active inventory.`);
    if (!sameList(row.objectiveIds, material.objectiveIds)) report('MATERIAL_OBJECTIVES', row.id, 'Objective IDs differ from the active material mapping.');
    if (row.contentHash !== materialFingerprint(material)) report('STALE_MATERIAL_REVIEW', row.id, 'Content, position, scope, objectives or runtime dependencies changed; review the current material again.');
    else fresh.add(row.id);
    if (!decisions.has(row.decision)) report('INVALID_DECISION', row.id, 'Use retain, add, reorder or clarify.');
    if (!statuses.has(row.status)) report('INVALID_STATUS', row.id, 'Use pass, partial, missing or unverified.');
    else if (row.status !== 'pass') wait('MATERIAL_REVIEW_PENDING', row.id, `Material status is ${row.status}.`);
    if (!meaningful(row.reason)) report('MISSING_REASON', row.id, 'Record why this material is retained or changed.');
    if (!(meaningful(row.structure) || row.structure && typeof row.structure === 'object' && Object.keys(row.structure).length)) report('MISSING_STRUCTURE_REVIEW', row.id, 'Record the reading structure review.');
    if (!meaningful(row.task?.prompt) || !meaningful(row.task?.expected)) report('MISSING_MATERIAL_CHECK', row.id, 'A concrete check needs a prompt and expected reasoning.');
    if (!Array.isArray(row.conceptIds) || !row.conceptIds.length) report('MISSING_CONCEPT_MAPPING', row.id, 'Map this material to at least one audited concept.');
    for (const id of asArray(row.conceptIds)) {
      referencedConcepts.add(id);
      if (!byConcept.has(id)) report('UNKNOWN_CONCEPT', row.id, `Unknown concept ${id}.`);
    }
    const review = row.independentReview;
    if (review && review.contentHash !== materialFingerprint(material)) report('STALE_INDEPENDENT_REVIEW', row.id, 'The independent reviewer must attest to this exact current material hash; refreshing the author hash is insufficient.');
    if (!review || !statuses.has(review.status)) report('MISSING_INDEPENDENT_REVIEW', row.id, 'Independent review needs a recorded status.');
    else if (review.status !== 'pass') wait('INDEPENDENT_REVIEW_PENDING', row.id, `Independent review status is ${review.status}.`);
    else if (!meaningful(review.reviewer) || !meaningful(review.notes)) report('INCOMPLETE_INDEPENDENT_REVIEW', row.id, 'A passed independent review needs a reviewer and evidence notes.');
    else if (row.status === 'pass' && fresh.has(row.id)) reviewed.add(row.id);
  }
  for (const id of current.keys()) if (!byId.has(id)) report('UNCOVERED_MATERIAL', id, 'No review row exists for this active material.');
  for (const material of current.values()) for (const id of material.objectiveIds) if (!inventory.objectiveIds.includes(id)) report('UNKNOWN_OBJECTIVE', material.id, `Unknown objective ${id}.`);
  const mappedObjectives = new Set(rows.filter(row => current.get(row.id)?.scope === 'core').flatMap(row => Array.isArray(row.objectiveIds) ? row.objectiveIds : []));
  for (const id of inventory.objectiveIds) if (!mappedObjectives.has(id)) report('UNCOVERED_OBJECTIVE', id, 'No core material review covers this objective; optional material cannot supply mandatory coverage.');

  function resolveRuntime(runtime, material, conceptId, field) {
    if (!runtime || runtime.contentHash !== materialFingerprint(material)) { report('STALE_RUNTIME_EVIDENCE', conceptId, `${field}: runtime evidence must bind to the current material and controller/model hash.`); return null; }
    let state;
    try { state = inspectRuntimeEvidence(material, runtime); }
    catch (error) { report('INVALID_RUNTIME_EVIDENCE', conceptId, `${field}: ${error.message}`); return null; }
    const review = byId.get(material.id)?.independentReview;
    const observation = asArray(review?.runtimeObservations).find(item => item.labId === runtime.labId &&
      (item.surface ?? 'stage') === state.surface &&
      (Array.isArray(runtime.actions)
        ? JSON.stringify(item.actions) === JSON.stringify(runtime.actions)
        : item.actions === undefined && item.step === runtime.step && JSON.stringify(canonical(item.inputs)) === JSON.stringify(canonical(runtime.inputs))));
    if (review?.status !== 'pass' || review.contentHash !== state.contentHash || !observation || observation.stateHash !== state.stateHash || !meaningful(observation.notes)) {
      report('UNOBSERVED_RUNTIME_EVIDENCE', conceptId, `${field}: this exact input state and step need a current independent browser observation.`); return null;
    }
    return state;
  }

  function resolveReference(reference, conceptId, field) {
    if (!reference || !meaningful(reference.materialId) || !meaningful(reference.quote)) {
      report('MISSING_EVIDENCE', conceptId, `${field} needs an active material ID and an exact text quotation.`); return null;
    }
    const material = current.get(reference.materialId);
    if (!material) { report('UNKNOWN_EVIDENCE_MATERIAL', conceptId, `${field} references ${reference.materialId}, which is not active.`); return null; }
    if (reference.visibility !== undefined || reference.step !== undefined) { report('UNSUPPORTED_RUNTIME_SHORTCUT', conceptId, `${field}: visibility/step alone cannot bypass source visibility; use a hash-bound runtime reference.`); return null; }
    if (reference.runtime) {
      if (reference.disclosure || reference.afterRuntime) { report('INVALID_RUNTIME_EVIDENCE', conceptId, `${field}: runtime and disclosure/task modes cannot be combined.`); return null; }
      const state = resolveRuntime(reference.runtime, material, conceptId, field);
      if (!state) return null;
      const quote = normalizeEvidenceText(reference.quote), offset = state.text.indexOf(quote);
      if (offset < 0) { report('RUNTIME_QUOTE_NOT_FOUND', conceptId, `${field}: quotation is not displayed in this exact model state.`); return null; }
      if (state.text.indexOf(quote, offset + quote.length) !== -1) { report('AMBIGUOUS_QUOTE', conceptId, `${field}: runtime quotation needs a unique occurrence.`); return null; }
      return { material, position: [state.anchor, state.step, state.surface === 'result' ? 1 : 0, offset], quote, runtime: reference.runtime };
    }
    if (reference.disclosure !== undefined && (!meaningful(reference.disclosure) || byConcept.get(conceptId)?.scope !== 'optional')) {
      report('INVALID_DISCLOSURE_SCOPE', conceptId, `${field}: only an explicitly optional concept may cite an exact details summary.`); return null;
    }
    const stream = reference.disclosure ? inspectEvidenceHtml(material.html, { disclosure: reference.disclosure }) : evidence.get(reference.materialId);
    if (reference.disclosure && stream.disclosureCount !== 1) {
      report('DISCLOSURE_NOT_UNIQUE', conceptId, `${field}: the exact summary must identify one details element in ${reference.materialId}.`); return null;
    }
    const quote = normalizeEvidenceText(reference.quote), matches = [];
    let offset = 0;
    while ((offset = stream.text.indexOf(quote, offset)) !== -1) {
      const everyCharacter = predicate => quote.split('').every((character, index) => /\s/u.test(character) || predicate(offset + index));
      const inside = !reference.disclosure || everyCharacter(index => stream.disclosureMembership[index]);
      const visible = inside && everyCharacter(index => stream.visibility[index]);
      const entry = Boolean(reference.disclosure) && everyCharacter(index => stream.summaryMembership[index]);
      matches.push({ offset, visible, entry }); offset += Math.max(1, quote.length);
    }
    if (!matches.length) { report('QUOTE_NOT_FOUND', conceptId, `${field}: quotation is not present in ${reference.materialId}.`); return null; }
    const visible = matches.filter(match => match.visible);
    if (!visible.length) { report('HIDDEN_EVIDENCE', conceptId, `${field}: quotation occurs only in hidden, answer or folded content of ${reference.materialId}.`); return null; }
    if (visible.length !== 1) { report('AMBIGUOUS_QUOTE', conceptId, `${field}: use a longer quotation to identify one of ${visible.length} visible occurrences in ${reference.materialId}.`); return null; }
    let position = [visible[0].offset, 0, 0];
    if (reference.afterRuntime) {
      if (field !== 'firstRequired' || reference.disclosure) { report('INVALID_RUNTIME_TASK', conceptId, `${field}: only a visible required task can follow a witnessed runtime sequence.`); return null; }
      const runtime = reference.afterRuntime, state = resolveRuntime(runtime, material, conceptId, field);
      if (!state) return null;
      const sequenceQuote = normalizeEvidenceText(runtime.sequenceQuote ?? '');
      const sequence = sequenceQuote && resolveReference({ materialId: material.id, quote: sequenceQuote }, conceptId, 'runtime sequence');
      const witness = asArray(byId.get(material.id)?.independentReview?.runtimeOrder).find(item => item.labId === runtime.labId && item.afterStep === runtime.step && normalizeEvidenceText(item.taskQuote ?? '') === quote && normalizeEvidenceText(item.sequenceQuote ?? '') === sequenceQuote && JSON.stringify(canonical(item.inputs)) === JSON.stringify(canonical(runtime.inputs)));
      if (!sequence || orderCompare(sequence.position, position) >= 0 || !witness || !meaningful(witness.notes)) { report('UNWITNESSED_RUNTIME_TASK', conceptId, 'A later task needs an earlier visible sequence instruction and an independent witness of completing that exact lab state first.'); return null; }
      position = [state.anchor, runtime.step, 2, 0];
    }
    return { material, position, quote, disclosure: reference.disclosure, entry: visible[0].entry };
  }
  const located = new Map();
  const isAfter = (left, right) => orderCompare(left.material.order, right.material.order) > 0 || orderCompare(left.material.order, right.material.order) === 0 && orderCompare(left.position, right.position) > 0;
  const isDifferentRuntimeBranch = (earlier, later) => earlier?.material.id === later?.material.id &&
    earlier?.runtime?.labId === later?.runtime?.labId && Array.isArray(earlier?.runtime?.actions) && Array.isArray(later?.runtime?.actions) &&
    !earlier.runtime.actions.every((action, index) => later.runtime.actions[index] === action);
  for (const concept of byConcept.values()) {
    if (!/^s[4-8]-[a-z0-9-]+$/.test(concept.id) || Number(concept.id[1]) !== concept.section) report('CONCEPT_IDENTITY', concept.id, 'Use a section-prefixed concept ID such as s8-foreign-key.');
    if (concept.scope !== undefined && !['core', 'optional'].includes(concept.scope)) report('CONCEPT_SCOPE', concept.id, 'Concept scope must be core or optional; omitted scope means core.');
    for (const key of ['label', 'kind', 'distinction']) if (!meaningful(concept[key])) report('INCOMPLETE_CONCEPT', concept.id, `Missing ${key}.`);
    if (!meaningful(concept.check?.prompt) || !meaningful(concept.check?.expected)) report('MISSING_CONCEPT_CHECK', concept.id, 'Provide a distinction/transfer check and expected reasoning.');
    if (!statuses.has(concept.status)) report('INVALID_STATUS', concept.id, 'Use pass, partial, missing or unverified.');
    else if (concept.status !== 'pass') wait('CONCEPT_REVIEW_PENDING', concept.id, `Concept status is ${concept.status}.`);
    if (!referencedConcepts.has(concept.id)) report('UNMAPPED_CONCEPT', concept.id, 'No material review maps to this concept.');
    if (!Array.isArray(concept.prerequisites)) report('MISSING_PREREQUISITES', concept.id, 'Declare prerequisite concept IDs or the agreed baseline tokens.');
    const refs = Object.fromEntries(['firstMention', 'firstRequired', 'teaching', 'purpose', 'process'].map(field => [field, resolveReference(concept[field], concept.id, field)]));
    located.set(concept.id, refs);
    if (refs.firstMention && refs.firstRequired && isAfter(refs.firstMention, refs.firstRequired)) report('MENTION_AFTER_USE', concept.id, 'The declared first mention occurs after the first required use.');
    if (isDifferentRuntimeBranch(refs.firstMention, refs.firstRequired) || isDifferentRuntimeBranch(refs.teaching, refs.firstRequired)) report('RUNTIME_BRANCH_MISMATCH', concept.id, 'The required action must follow the observed teaching path, not a different interactive branch.');
    const branch = Object.values(refs).find(ref => ref?.disclosure);
    if (branch) {
      const sameBranch = ref => ref?.material.id === branch.material.id && ref?.disclosure === branch.disclosure;
      if (!sameBranch(refs.firstRequired) || Object.values(refs).some(ref => ref?.disclosure && !sameBranch(ref))) report('DISCLOSURE_BRANCH_MISMATCH', concept.id, 'The first required use and all disclosed evidence must belong to the same explicit optional branch.');
    }
    if (concept.scope === 'optional' && refs.firstRequired?.material.scope === 'core' && !refs.firstRequired.disclosure) report('OPTIONAL_USE_OUTSIDE_BRANCH', concept.id, 'An optional concept must first be required within an optional material or its explicitly cited disclosure.');
    const enteringBranch = concept.scope === 'optional' && refs.firstRequired?.entry && refs.teaching?.disclosure === refs.firstRequired.disclosure && refs.teaching?.material.id === refs.firstRequired.material.id;
    if (refs.teaching && refs.firstRequired && !enteringBranch && isAfter(refs.teaching, refs.firstRequired)) report('TEACHING_AFTER_USE', concept.id, 'Teaching occurs after the first required use, including order within a single card.');
    if (concept.scope !== 'optional' && refs.firstRequired?.material.scope === 'core') {
      for (const field of ['teaching', 'purpose', 'process']) if (refs[field]?.material.scope === 'optional') report('OPTIONAL_CORE_EVIDENCE', concept.id, `${field} for a core use cannot rely on an optional branch.`);
    }
  }
  for (const concept of byConcept.values()) for (const prerequisite of asArray(concept.prerequisites)) {
    if (baselinePrerequisites.has(prerequisite)) continue;
    const dependency = byConcept.get(prerequisite);
    if (!dependency) { report('UNKNOWN_PREREQUISITE', concept.id, `Unknown prerequisite ${prerequisite}; baseline tokens are limited to the agreed prior chapters and pseudocode.`); continue; }
    const teaching = located.get(prerequisite)?.teaching, use = located.get(concept.id)?.firstRequired;
    if (teaching && use && isAfter(teaching, use)) report('PREREQUISITE_AFTER_USE', concept.id, `${prerequisite} is taught after it is needed.`);
    if (isDifferentRuntimeBranch(teaching, use)) report('RUNTIME_BRANCH_MISMATCH', concept.id, `${prerequisite} is taught on a different interactive branch from its required use.`);
    if (concept.scope !== 'optional' && use?.material.scope === 'core' && (dependency.scope === 'optional' || teaching?.material.scope === 'optional' || located.get(prerequisite)?.firstRequired?.material.scope === 'optional')) report('OPTIONAL_CORE_DEPENDENCY', concept.id, `Core learning cannot require optional concept ${prerequisite}.`);
  }
  const visited = new Set(), active = new Set();
  function visit(id, path = []) {
    if (active.has(id)) { report('DEPENDENCY_CYCLE', id, [...path, id].join(' → ')); return; }
    if (visited.has(id)) return;
    active.add(id);
    for (const dependency of asArray(byConcept.get(id)?.prerequisites)) if (byConcept.has(dependency)) visit(dependency, [...path, id]);
    active.delete(id); visited.add(id);
  }
  for (const id of byConcept.keys()) visit(id);
  const issueIds = new Set();
  for (const issue of issues) {
    if (!meaningful(issue?.id) || issueIds.has(issue.id)) report('ISSUE_IDENTITY', issue?.id ?? '', 'Issues need unique IDs.');
    issueIds.add(issue?.id);
    if (!current.has(issue?.materialId)) report('UNKNOWN_ISSUE_MATERIAL', issue?.id ?? '', 'An issue must point to an active material.');
    for (const field of ['problem', 'fix', 'severity', 'status']) if (!meaningful(issue?.[field])) report('INCOMPLETE_ISSUE', issue?.id ?? '', `Missing issue ${field}.`);
    if (!['resolved', 'closed'].includes(issue?.status)) wait('ISSUE_PENDING', issue?.id ?? '', `${issue?.materialId}: ${issue?.status ?? 'unverified'}`);
  }
  // Passed labels are not counted as reviewed evidence when their quotations,
  // prerequisites, material identity or outstanding issues fail this run.
  const badMaterials = new Set([...errors, ...pending].filter(item => current.has(item.id)).map(item => item.id));
  const badConcepts = new Set([...errors, ...pending].filter(item => byConcept.has(item.id)).map(item => item.id));
  for (const issue of issues) if (!['resolved', 'closed'].includes(issue?.status) || errors.some(error => error.id === issue?.id)) badMaterials.add(issue?.materialId);
  let changed = true;
  while (changed) {
    changed = false;
    for (const concept of byConcept.values()) {
      if (!badConcepts.has(concept.id) && asArray(concept.prerequisites).some(id => badConcepts.has(id))) { badConcepts.add(concept.id); changed = true; }
    }
  }
  for (const row of rows) if (badMaterials.has(row?.id) || asArray(row?.conceptIds).some(id => badConcepts.has(id))) reviewed.delete(row?.id);
  if (errors.some(error => !error.id || ['SCHEMA_VERSION', 'MISSING_COLLECTION'].includes(error.code))) reviewed.clear();
  const counts = {
    expectedMaterials: current.size, materialRows: byId.size, currentHashes: fresh.size, reviewedMaterials: reviewed.size,
    expectedObjectives: inventory.objectiveIds.length, mappedObjectives: inventory.objectiveIds.filter(id => mappedObjectives.has(id)).length,
    reviewedObjectives: inventory.objectiveIds.filter(id => {
      const owners = inventory.materials.filter(material => material.scope === 'core' && material.objectiveIds.includes(id));
      return owners.length > 0 && owners.every(material => reviewed.has(material.id));
    }).length,
    concepts: byConcept.size, issues: issues.length,
  };
  return { structuralValid: errors.length === 0, complete: errors.length === 0 && pending.length === 0, errors, pending, counts, semanticMasteryVerified: false };
}

export function summarizeAudit(result) {
  const countsByCode = rows => Object.fromEntries(unique(rows.map(row => row.code)).sort().map(code => [code, rows.filter(row => row.code === code).length]));
  return { status: result.complete ? 'structurally-complete' : result.structuralValid ? 'review-incomplete' : 'invalid-or-stale-evidence',
    structuralValid: result.structuralValid, complete: result.complete, counts: result.counts,
    errors: countsByCode(result.errors), pending: countsByCode(result.pending), semanticMasteryVerified: false,
    meaning: 'Checks evidence locations, ordering, coverage and recorded independent reviews. It does not establish semantic sufficiency or student mastery.' };
}

async function main() {
  const args = process.argv.slice(2), value = flag => args[args.indexOf(flag) + 1];
  const inventory = await loadActiveInventory();
  if (args.includes('--inventory')) {
    const selected = inventory.materials.filter(material => !args.includes('--section') || material.section === Number(value('--section')))
      .filter(material => !args.includes('--material') || material.id === value('--material'));
    console.log(JSON.stringify({ objectiveCount: inventory.objectiveIds.length, materialCount: inventory.materials.length,
      materials: selected.map(({ visibility, reasons, runtimeHashes, assetHashes, ...material }) => material), source: inventory.source, visibilityLimit: inventory.visibilityLimit }, null, 2));
    return;
  }
  const ledgerPath = args.includes('--ledger') ? resolve(value('--ledger')) : join(projectRoot, 'scripts/course-v3-pedagogy-audit.json');
  if (!existsSync(ledgerPath)) {
    console.log(JSON.stringify({ status: 'missing-ledger', structuralValid: false, complete: false, ledgerPath,
      expectedMaterials: inventory.materials.length, expectedObjectives: inventory.objectiveIds.length, semanticMasteryVerified: false }, null, 2));
    process.exitCode = 2; return;
  }
  const result = validateAudit(JSON.parse(readFileSync(ledgerPath, 'utf8')), inventory);
  console.log(JSON.stringify(args.includes('--details') ? { ...summarizeAudit(result), findings: result.errors, outstanding: result.pending } : summarizeAudit(result), null, 2));
  if (!result.complete) process.exitCode = 1;
}
if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) main().catch(error => {
  console.error(JSON.stringify({ status: 'audit-error', message: error.message, complete: false })); process.exitCode = 2;
});
