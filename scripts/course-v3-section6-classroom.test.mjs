import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { courseV3Lessons } from './course-v3-content.mjs';
import { section6Journey, section6Route } from './course-v3-section6-journey.mjs';
import { section6ExtraPapers } from './course-v3-section6-extra-papers.mjs';
import { section6PapersForLesson, renderSection6Classroom, renderSection6Overview, section6PaperObjectives, section6PaperCoverageNotes } from './course-v3-section6-classroom.mjs';
import securityModels from './course-v3-section6-models.js';
import keyModels from './course-v3-section6-key-models.js';
import { renderKeyFlowStage } from './course-v3-section6-key-flows.mjs';
import { findElements, inspectEvidenceHtml } from './course-v3-pedagogy-audit.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const lessons = courseV3Lessons.filter(l => l.section === 6);
const originalPool = lessons.flatMap(l => l.pastPaperQuestions);
const published = lessons.map(l => ({ ...l, pastPaperQuestions: section6PapersForLesson(l, originalPool) }));
const allPapers = published.flatMap(l => l.pastPaperQuestions);
const groups = lessons.flatMap(l => section6Journey[l.sequenceIndex].groups);
const materials = groups.flatMap(g => g.materials);
const sorted = a => [...a].sort();
const unique = a => [...new Set(a)];
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const mockPractice = q => `<article class="practice-question" data-question-id="${q.id}"><details><summary>Answer</summary>Teacher explanation</details></article>`;
const rendered = l => renderSection6Classroom(l, { renderPractice: mockPractice });

test('nine requested subsections preserve all 32 objectives and 26 original units', () => {
  assert.deepEqual(groups.map(g => g.number), ['6.1.1','6.1.2','6.1.3','6.1.4','6.1.5','6.1.6','6.2.1','6.2.2','6.2.3']);
  const objectives = lessons.flatMap(l => l.objectives.map(([id]) => id));
  const units = lessons.flatMap(l => l.units.map(u => u.unitKey));
  assert.equal(objectives.length, 32);
  assert.equal(units.length, 26);
  assert.deepEqual(sorted(unique(materials.flatMap(m => m.objectiveIds))), sorted(objectives));
  assert.deepEqual(sorted(unique(groups.flatMap(g => g.unitKeys))), sorted(units));
  for (const lesson of lessons) {
    assert.equal(lesson.classroomCourse, section6Journey[lesson.sequenceIndex]);
    for (const group of lesson.classroomCourse.groups) {
      assert.ok(group.materials.length > 0);
      for (const material of group.materials) {
        assert.ok(material.html && material.title && material.id);
        assert.ok(material.objectiveIds.every(id => group.objectiveIds.includes(id)));
      }
    }
  }
});

test('two independent checkpoint boundaries contain exactly the approved questions and marks', () => {
  const route = lessons.flatMap(l => section6Route(l.sequenceIndex));
  assert.deepEqual(route.map(g => g.number ?? (g.checkpoint ? 'checkpoint' : g.id)), ['6.1.1','6.1.2','6.1.3','6.1.4','6.1.5','6.1.6','checkpoint','s6-security-exit-ticket','6.2.1','6.2.2','6.2.3','checkpoint']);
  const boundaries = route.filter(g => g.checkpoint);
  assert.deepEqual(boundaries.map(g => g.papers), [['E045','E6S01','E6S02','E6S03','E6S04','E6S05'], ['E6I01','E049','E6I02','E6I03','E6I04']]);
  assert.deepEqual(boundaries.map(g => g.papers.reduce((n, id) => n + allPapers.find(p => p.id === id).marks, 0)), [20, 17]);
  const taught = new Set();
  for (const group of route) {
    (group.objectiveIds ?? []).forEach(id => taught.add(id));
    for (const paper of group.papers ?? []) for (const id of section6PaperObjectives[paper]) assert.ok(taught.has(id), `${paper} precedes ${id}`);
  }
});

test('original practice is retained and restrictive paper prompts have precise mappings', () => {
  assert.equal(allPapers.length, 15);
  assert.equal(unique(allPapers.map(p => p.id)).length, 15);
  assert.deepEqual(section6PaperObjectives.E046, ['S6.03.A04']);
  for (const paper of allPapers) assert.ok(section6PaperCoverageNotes[paper.id]);
  for (const lesson of published) for (const q of [...lesson.practice, ...lesson.optionalPractice]) assert.ok(rendered(lesson).includes(`id="${q.id}"`));
});

test('Lesson 036 supplies the permissions table within the question and keeps the exit ticket separate', () => {
  const lesson = published.find(l => l.sequenceIndex === 36);
  const html = readFileSync(join(root, 'web/course-v3', lesson.route, 'index.html'), 'utf8');
  const [question] = findElements(html, node => node.attrs['data-question-id'] === 'S6-L04-Q3');
  const [table] = findElements(question.html, node => node.tag === 'table');
  const rows = findElements(table.html, node => node.tag === 'tr');
  assert.deepEqual(rows.map(row => findElements(row.html, node => ['th', 'td'].includes(node.tag)).map(cell => inspectEvidenceHtml(cell.html).text)), [
    ['Role', 'Read', 'Modify', 'Delete'],
    ['Payroll clerk', 'Allow', 'Allow', 'Deny'],
    ['Department manager', 'Allow', 'Deny', 'Deny'],
    ['Visitor', 'Deny', 'Deny', 'Deny'],
  ]);
  const [answer] = findElements(question.html, node => node.tag === 'details');
  assert.ok(table.start < answer.start, 'The stimulus must be available before revealing the answer.');

  const [checkpoint] = findElements(html, node => node.attrs.id === 's6-security-checkpoint');
  const [exitTicket] = findElements(html, node => node.attrs.id === 's6-security-exit-ticket');
  assert.ok(checkpoint.end <= exitTicket.start);
  assert.match(exitTicket.html, /separate from the 20-mark Cambridge checkpoint/);
  const [exitQuestion] = findElements(exitTicket.html, node => node.attrs['data-question-id'] === 'S6-L01-Q3');
  const original = published.find(l => l.sequenceIndex === 33).practice.find(q => q.id === 'S6-L01-Q3');
  assert.ok(inspectEvidenceHtml(exitQuestion.html).visibleText.includes(original.prompt));
  assert.deepEqual(lesson.securityExitTicket.answerPoints, original.answerPoints);
  assert.equal(exitQuestion.attrs['data-objectives'], 'S6.02.A01');
});

test('old links resolve, anchors stay unique and answers start closed in both source views', () => {
  for (const lesson of published) {
    const html = rendered(lesson);
    const identifiers = [...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
    assert.equal(unique(identifiers).length, identifiers.length, `Duplicate IDs in ${lesson.route}`);
    for (const [id] of lesson.objectives) assert.ok(identifiers.includes(id), id);
    lesson.units.forEach((u, i) => assert.ok(identifiers.includes(`unit-${i + 1}`), `${lesson.route} unit ${i + 1}`));
    for (const id of ['lesson-contents','classroom-unit','visual-and-core','practice','past-paper-questions','original-exam-style-question','summary']) assert.ok(identifiers.includes(id));
    const open = [...html.matchAll(/<details\b[^>]*\bopen[^>]*>/g)].map(m => m[0]);
    assert.ok(open.every(tag => tag.includes('exam-question-sheet') || tag.includes('s6-key-explanation-full')), 'Only original questions and the no-JavaScript key walkthrough may start expanded');
    assert.match(html, /data-mode="reading"/, 'No-JS fallback must show complete material');
  }
  assert.match(rendered(published[0]), /id="e045"[^>]*href="\.\.\/lesson-036\/#e045"/);
  assert.match(rendered(published[0]), /id="E045"/);
  for (const lesson of published.slice(1)) for (const paper of lesson.pastPaperQuestions) {
    assert.ok(rendered(lesson).includes(`id="${paper.id}"`));
    assert.ok(rendered(lesson).includes(`id="${paper.id.toLowerCase()}"`));
  }
});

test('overview links reach all nine topics and both checkpoint starts', () => {
  const html = renderSection6Overview(published);
  for (const lesson of published) for (const group of section6Route(lesson.sequenceIndex)) assert.ok(html.includes(`href="../${lesson.route}/#${group.id}"`));
});

test('three guided key flows complement the existing mechanisms and both symmetric encryption instances', () => {
  const html = materials.map(m => m.html).join('');
  const kinds = [...html.matchAll(/data-s6-lab="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(sorted(unique(kinds)), sorted(['antivirus','antispyware','checksum','encryption','firewall','parity']));
  assert.equal(kinds.filter(k => k === 'encryption').length, 2);
  assert.equal(kinds.filter(k => k === 'parity').length, 1, 'Byte and block share one switchable experiment');
  assert.equal(kinds.length, 7);
  assert.deepEqual([...html.matchAll(/data-s6-key-flow="([^"]+)"/g)].map(match => match[1]), ['pair', 'encryption', 'signature']);
  const validation = groups.find(g => g.number === '6.2.2');
  for (const name of ['range','format','length','presence','existence','limit','check digit']) assert.ok(validation.materials.some(m => m.title.toLowerCase().includes(name)), name);
});

test('signature and firewall introductions teach one decision before the full experiments', () => {
  const sequence = groups.find(g => g.number === '6.1.3').materials;
  const position = id => sequence.findIndex(m => m.id === id);
  const signatureOrder = ['s6-encryption-overview', 's6-key-pair-basics', 's6-public-key-encryption', 's6-signature-problem', 's6-signature-digest', 's6-signature-prerequisites', 's6-signature-process', 's6-signature-contrast', 's6-encryption-vs-signature'];
  signatureOrder.forEach((id, index) => {
    assert.ok(position(id) >= 0, id);
    if (index) assert.ok(position(id) > position(signatureOrder[index - 1]), id);
  });
  const digest = sequence[position('s6-signature-digest')].html;
  for (const message of ['Student AB012: 46', 'Student AB012: 64']) assert.ok(digest.includes(securityModels.digest(message)));
  const signature = sequence[position('s6-signature-process')].html;
  assert.match(signature, /id="s6-signature-lab"[^>]*data-s6-key-flow="signature"/);
  const firstSignatureStage = findElements(signature, node => Object.hasOwn(node.attrs, 'data-s6-key-stage'))[0];
  assert.doesNotMatch(firstSignatureStage.html, /data-s6-key-action="(?:tamper|verify-office)"/, 'Later decisions are not exposed on the first step.');
  assert.ok(position('s6-firewall-first-rule') < position('s6-firewall-process'));
  const basicFirewall = sequence[position('s6-firewall-first-rule')].html;
  assert.doesNotMatch(basicFirewall, /data-s6-field=/, 'The first decision does not expose the extended controls.');
  assert.match(basicFirewall, /port 443/);
  assert.match(basicFirewall, /Port 22/);
  const checks = sequence.filter(m => /class="exam-reveal s6-choice"/.test(m.html));
  assert.ok(checks.length >= 4);
  checks.forEach(m => assert.doesNotMatch(m.html, /<details[^>]*\bopen/));
});

test('guided key stages teach ownership before the choice and expose one operation at a time', () => {
  const sequence = groups.find(g => g.number === '6.1.3').materials;
  const byId = id => sequence.find(m => m.id === id).html;
  assert.equal(sequence.find(m => /\b(?:public|private) key\b/i.test(m.html)).id, 's6-key-pair-basics');
  const shareState = keyModels.act(keyModels.initial('pair'), 'create-pair');
  const shareHtml = renderKeyFlowStage(shareState), shareText = inspectEvidenceHtml(shareHtml).visibleText;
  for (const concept of [/mathematical/i, /public key/i, /private key/i, /secret/i, /shar/i, /office/i]) assert.match(shareText, concept);
  assert.ok(shareHtml.indexOf('data-s6-key-explanation') < shareHtml.indexOf('data-s6-key-action'), 'Explain the current choice before asking for an action.');
  for (const [id, kind] of [['s6-key-pair-basics', 'pair'], ['s6-public-key-encryption', 'encryption'], ['s6-signature-process', 'signature']]) {
    const html = byId(id), stage = findElements(html, node => Object.hasOwn(node.attrs, 'data-s6-key-stage'));
    assert.equal(stage.length, 1);
    assert.match(html, new RegExp(`data-s6-key-flow="${kind}"`));
    assert.doesNotMatch(stage[0].html, /<select|<input|<textarea/);
    const explanations = findElements(stage[0].html, node => Object.hasOwn(node.attrs, 'data-s6-key-explanation'));
    assert.equal(explanations.length, 1);
    assert.ok(inspectEvidenceHtml(explanations[0].html).visibleText.split(/\s+/).length <= 30);
    assert.equal(findElements(stage[0].html, node => Object.hasOwn(node.attrs, 'data-s6-key-operation')).length, 1);
    assert.match(html, /<summary>Full explanation<\/summary>/);
  }
});

test('new key materials are independent classroom cards without moving old bookmarks', () => {
  const lesson = published.find(l => l.sequenceIndex === 34);
  const html = rendered(lesson);
  const cards = html.split('<section class="s6-material"').slice(1);
  assert.equal(cards.length, 17);
  for (const id of ['s6-key-pair-basics', 's6-public-key-encryption', 's6-encryption-vs-signature']) {
    const card = cards.find(card => card.startsWith(` id="${id}"`));
    assert.ok(card, id);
    assert.match(card, /^[^>]*\bdata-s6-card\b/);
  }
  for (const alias of ['unit-2', 'S6.03.A02']) {
    assert.match(cards.find(card => card.includes(`id="${alias}"`)), /^ id="s6-signature-problem"/);
  }
  assert.match(cards.find(card => card.includes('id="unit-7"')), /^ id="s6-encryption-overview"/);
  const laterLesson = rendered(published.find(l => l.sequenceIndex === 36));
  assert.match(laterLesson, /href="\.\.\/lesson-034\/#s6-public-key-encryption"/);
});

test('new control concepts are explained before the first experiment and block parity has a teaching route', () => {
  const byId = id => materials.find(m => m.id === id).html;
  for (const [id, phrase] of [
    ['s6-encryption-overview', 'A key is a value used by the algorithm.'],
    ['s6-checksum', 'A checksum is a check value calculated from a block of data'],
    ['s6-byte-parity', 'The sender adds a parity bit'],
  ]) {
    const html = byId(id), explanation = html.indexOf(phrase), experiment = html.indexOf('class="s6-lab"');
    assert.ok(explanation >= 0 && explanation < experiment, id);
    assert.doesNotMatch(html.slice(0, explanation), /<details|<noscript/);
  }
  assert.match(byId('s6-byte-parity'), /Before choosing.*Block parity.*Four corners.*href="#s6-block-parity"/);
  assert.ok(materials.some(m => m.id === 's6-block-parity'));
  assert.match(byId('s6-firewall-first-rule'), /firewall is a security system/);
  assert.doesNotMatch(byId('s6-threat-controls-table'), /certificate warnings/);
  const biometrics = byId('s6-biometrics');
  assert.doesNotMatch(biometrics, /ridge ending|s6-biometric-feature|positions and directions/i);
  const definition = biometrics.indexOf('Biometric authentication uses a physical or behavioural characteristic.');
  assert.ok(definition >= 0 && definition < biometrics.indexOf('s6-biometric-lanes'), 'Define biometrics before its enrolment and comparison process.');
  const template = biometrics.indexOf('Record distinguishing features as a reference template.');
  assert.ok(template >= 0 && template < biometrics.indexOf('Compare features'), 'The template is introduced before the new capture is compared with it.');
});

test('real security references retain source identity, local bytes and accessible enlargement', () => {
  const assets = JSON.parse(readFileSync(join(root, 'scripts/course-v3-section6-teaching-assets.json'), 'utf8')).assets;
  for (const [role, materialId, sourceType] of [
    ['firewall-software', 's6-firewall-first-rule', /screenshot/i],
    ['firewall-hardware', 's6-firewall-first-rule', /photo/i],
    ['antivirus', 's6-antivirus-process', /screenshot/i],
    ['antispyware', 's6-antispyware-process', /screenshot/i],
    ['virus-example', 's6-virus-route', /screenshot/i],
    ['spyware-example', 's6-spyware-route', /screenshot/i],
    ['hacker-example', 's6-hacker-route', /screenshot/i],
    ['phishing-example', 's6-phishing-route', /screenshot/i],
    ['pharming-example', 's6-pharming-route', /screenshot/i],
  ]) {
    const records = assets.filter(asset => asset.teachingRole === role);
    assert.equal(records.length, 1, `${role} needs one recorded real source.`);
    const asset = records[0];
    assert.match(asset.sourceType, sourceType);
    for (const field of ['sourcePage', 'sourceImage']) assert.equal(new URL(asset[field]).protocol, 'https:');
    for (const field of ['credit', 'reuseBasis', 'teachingUse', 'visualReview']) assert.ok(asset[field]?.trim(), `${role}: ${field}`);
    assert.match(asset.asset, /^\/assets\/course-v3\/section-6\//);
    const assetPath = join(root, 'web', asset.asset.replace(/^\//, ''));
    assert.equal(sha(readFileSync(assetPath)), asset.sha256, `${role}: local bytes must match the reviewed source.`);
    const material = materials.find(item => item.id === materialId);
    const figures = findElements(material.html, node => node.tag === 'figure' && node.attrs['data-s6-reference'] === role);
    assert.equal(figures.length, 1, `${role} must appear in its matching teaching material.`);
    const figure = figures[0];
    assert.ok(Object.hasOwn(figure.attrs, 'data-s6-figure'), 'Use the existing enlargement affordance.');
    const images = findElements(figure.html, node => node.tag === 'img');
    assert.equal(images.length, 1);
    const attrs = images[0].attrs;
    assert.equal(resolve(root, 'web/course-v3/lesson-034', attrs.src), assetPath);
    assert.ok(attrs.alt?.trim());
    for (const dimension of ['width', 'height']) {
      assert.ok(Number.isInteger(asset[dimension]) && asset[dimension] > 0);
      assert.equal(Number(attrs[dimension]), asset[dimension]);
    }
    assert.ok(findElements(figure.html, node => node.tag === 'a' && node.attrs.href === asset.sourcePage).length, `${role} must expose its source link.`);
  }
});

test('presence and existence examples follow the same six-character student ID rule', () => {
  const byId = id => materials.find(m => m.id === id).html;
  assert.match(byId('s6-format-check'), /Student ID must contain two uppercase letters followed by four digits/);
  const identifiers = ['s6-presence-check', 's6-existence-check'].flatMap(id => [...byId(id).matchAll(/\b[A-Z]{2}\d+\b/g)].map(match => match[0]));
  assert.ok(identifiers.includes('ZZ9999'));
  assert.ok(identifiers.includes('AB0123'));
  assert.ok(identifiers.includes('CD0345'));
  assert.ok(identifiers.every(id => /^[A-Z]{2}\d{4}$/.test(id)));
});

test('official crops retain original identities, reviewed geometry, hashes and dimensions', () => {
  for (const paper of allPapers) {
    assert.equal(paper.parts.reduce((n, p) => n + p.marks, 0), paper.marks);
    assert.equal(paper.extractReview.status, 'verified');
    if (paper.cropSpec) assert.equal(sha(JSON.stringify(paper.cropSpec)), paper.extractReview.cropSpecSha256);
    for (const kind of ['qp','ms']) {
      assert.ok(paper[kind].filename && paper[kind].sha256 && paper[kind].extracts.length);
      for (const crop of paper[kind].extracts) {
        const bytes = readFileSync(join(root, 'web', crop.asset));
        assert.equal(sha(bytes), crop.sha256, crop.asset);
        assert.equal(bytes.readUInt32BE(16), crop.width);
        assert.equal(bytes.readUInt32BE(20), crop.height);
      }
    }
  }
});

test('new original PDFs match the read-only Cambridge teaching archive', t => {
  const archive = process.env.AS9618_PAST_PAPER_ROOT ?? '/Users/kw/Documents/Teaching/AS CS 9618/past-papers';
  if (!existsSync(archive)) { t.skip('Set AS9618_PAST_PAPER_ROOT to verify original PDFs'); return; }
  for (const paper of section6ExtraPapers) for (const kind of ['qp','ms']) {
    const path = join(archive, paper[kind].sourcePdf);
    assert.equal(sha(readFileSync(path)), paper[kind].sha256, path);
  }
});

test('generated pages and browser assets use only S6 enhancement and retain no broken local images', () => {
  for (const lesson of published) {
    const html = readFileSync(join(root, 'web/course-v3', lesson.route, 'index.html'), 'utf8');
    assert.match(html, /section6-classroom\.js/);
    assert.doesNotMatch(html, /section5-(?:pages|classroom)\.js/);
    assert.match(html, /data-s6-classroom/);
    const identifiers = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
    assert.equal(unique(identifiers).length, identifiers.length, lesson.route);
    for (const [, src] of html.matchAll(/(?:src|href)="([^"?#]+)(?:[?#][^"]*)?"/g)) {
      if (/^(?:https?:|data:|#)/.test(src)) continue;
      const path = resolve(root, 'web/course-v3', lesson.route, src);
      assert.ok(existsSync(path), `Missing ${path}`);
    }
  }
});
