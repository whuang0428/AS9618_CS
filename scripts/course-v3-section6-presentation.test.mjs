import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { courseV3Lessons } from './course-v3-content.mjs';
import { section6Route } from './course-v3-section6-journey.mjs';
import { section6PapersForLesson } from './course-v3-section6-classroom.mjs';
import { findElements, inspectEvidenceHtml } from './course-v3-pedagogy-audit.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pagePath = join(root, 'web/course-v3/section-6/presentation.html');
const pageUrl = new URL('https://course.test/course-v3/section-6/presentation.html');
const html = readFileSync(pagePath, 'utf8');
const has = (node, name) => Object.hasOwn(node.attrs, name);
const nodes = findElements(html, node => node.tag !== '#root');
const slides = nodes.filter(node => has(node, 'data-deck-slide'));
const lessons = courseV3Lessons.filter(lesson => lesson.section === 6);
const pool = lessons.flatMap(lesson => lesson.pastPaperQuestions);
const published = lessons.map(lesson => ({ ...lesson, pastPaperQuestions: section6PapersForLesson(lesson, pool) }));
const routes = published.flatMap(lesson => section6Route(lesson.sequenceIndex).map(topic => ({ ...topic, lesson })));
const materials = routes.flatMap(topic => (topic.materials ?? []).map(material => ({ ...material, topic })));
const unique = values => [...new Set(values)];
const sorted = values => [...values].sort();
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const localPath = url => join(root, 'web', decodeURIComponent(url.pathname));
const sourceMaterials = slide => (slide.attrs['data-source-materials'] ?? '').split(/\s+/).filter(Boolean);
const owns = materialId => slides.filter(slide => sourceMaterials(slide).includes(materialId));
const bodies = owned => owned.flatMap(slide => findElements(slide.html, node => (node.attrs.class ?? '').split(/\s+/).includes('s6-deck-body')));

// These are bookmarks from the 196-screen version. They remain addressable
// after pacing changes, even when several anchors belong to the same slide.
const legacyPartCounts = {
  's6-security-example': 4, 's6-privacy-example': 4, 's6-integrity-example': 4, 's6-properties-table': 5,
  's6-two-protection-targets': 3, 's6-two-failures': 3, 's6-user-accounts': 5, 's6-passwords': 4,
  's6-encryption-overview': 3, 's6-key-pair-basics': 1, 's6-public-key-encryption': 1,
  's6-signature-problem': 3, 's6-signature-digest': 4, 's6-signature-prerequisites': 3,
  's6-signature-process': 1, 's6-signature-contrast': 2, 's6-encryption-vs-signature': 3,
  's6-biometrics': 7, 's6-firewall-first-rule': 8, 's6-firewall-process': 3,
  's6-antivirus-process': 4, 's6-antispyware-process': 4, 's6-complementary-controls': 4,
  's6-virus-route': 4, 's6-spyware-route': 4, 's6-hacker-route': 4, 's6-phishing-route': 3,
  's6-pharming-route': 5, 's6-threat-controls-table': 6, 's6-encryption-full': 2,
  's6-encryption-description': 4, 's6-access-rights': 4, 's6-access-rights-exam': 4,
  's6-validation-intro': 4, 's6-verification-intro': 4, 's6-validation-verification-table': 4,
  's6-range-check': 4, 's6-format-check': 4, 's6-length-check': 4, 's6-presence-check': 3,
  's6-existence-check': 4, 's6-limit-check': 3, 's6-check-digit': 7,
  's6-visual-double-entry': 5, 's6-byte-parity': 4, 's6-block-parity': 6, 's6-checksum': 4,
};

test('the continuous deck covers all topics, materials and objectives in teaching order', () => {
  const roots = nodes.filter(node => has(node, 'data-s6-presentation'));
  assert.equal(roots.length, 1, 'There must be one controller root for the complete chapter.');
  assert.equal(roots[0].attrs['data-mode'], 'reading', 'Without JavaScript the complete lesson remains readable.');
  const explanations = nodes.filter(node => has(node, 'data-deck-notes') || has(node, 'data-s6-key-fallback'));
  assert.ok(explanations.length);
  assert.ok(explanations.every(node => has(node, 'open')), 'Without JavaScript explanations remain expanded.');
  assert.ok(nodes.filter(node => node.tag === 'details' && /(?:^|\s)exam-reveal(?:\s|$)/.test(node.attrs.class ?? '')).every(node => !has(node, 'open')), 'Default reading must not expose answers or mark schemes.');
  assert.equal(materials.length, 47);
  assert.equal(routes.filter(topic => topic.number).length, 9);
  assert.equal(routes.filter(topic => topic.checkpoint).length, 2);
  assert.equal(routes.filter(topic => topic.exitTicket).length, 1);
  assert.deepEqual(unique(slides.map(slide => slide.attrs['data-topic-id'])), routes.map(topic => topic.id));
  assert.deepEqual(unique(slides.map(slide => Number(slide.attrs['data-lesson']))), [33, 34, 35, 36, 37]);
  const directoryLinks = nodes.filter(node => has(node, 'data-deck-topic-link'));
  assert.deepEqual(directoryLinks.map(link => link.attrs['data-deck-topic-link']), routes.map(topic => topic.id));
  for (const [index, topic] of routes.entries()) {
    const first = slides.find(slide => slide.attrs['data-topic-id'] === topic.id);
    const destination = topic.checkpoint ? `${topic.id}-start` : first.attrs.id;
    assert.equal(directoryLinks[index].attrs.href, `#${destination}`, `${topic.id}: the directory starts the topic at its first screen.`);
  }

  const expectedObjectives = lessons.flatMap(lesson => lesson.objectives.map(([id]) => id));
  assert.equal(expectedObjectives.length, 32);
  assert.deepEqual(sorted(unique(slides.flatMap(slide => (slide.attrs['data-objectives'] ?? '').split(/\s+/).filter(Boolean)))), sorted(expectedObjectives));
  const knownMaterials = new Set(materials.map(material => material.id));
  assert.deepEqual(sorted(unique(slides.flatMap(sourceMaterials).filter(id => knownMaterials.has(id)))), sorted(materials.map(material => material.id)));
  for (const slide of slides) assert.ok(sourceMaterials(slide).includes(slide.attrs['data-material-id']), `${slide.attrs.id}: source ownership must include its primary material.`);
  for (const material of materials) {
    const owned = owns(material.id);
    assert.ok(owned.length, material.id);
    const covered = new Set(owned.flatMap(slide => (slide.attrs['data-objectives'] ?? '').split(/\s+/).filter(Boolean)));
    for (const objective of material.objectiveIds) assert.ok(covered.has(objective), `${material.id}: missing ${objective}`);
    for (const slide of owned) {
      assert.equal(Number(slide.attrs['data-lesson']), material.topic.lesson.sequenceIndex, material.id);
      assert.equal(slide.attrs['data-topic-id'], material.topic.id, material.id);
    }
  }
});

test('splitting into slides retains the authored explanations, examples and original interaction instances', () => {
  const textTags = new Set(['p', 'li', 'td', 'th', 'dt', 'dd', 'label', 'figcaption', 'h4', 'h5', 'summary']);
  for (const material of materials) {
    const owned = owns(material.id);
    const renderedText = inspectEvidenceHtml(owned.map(slide => slide.html).join(' ')).text;
    const sourceBlocks = findElements(material.html, node => textTags.has(node.tag) && !/(?:^|\s)s6-reference-zoom-hint(?:\s|$)/.test(node.attrs.class ?? ''));
    for (const block of sourceBlocks) {
      const text = inspectEvidenceHtml(block.html).text;
      // A teaching caption can become several explanatory slides, with its
      // attribution retained separately. Each original sentence must survive.
      const passages = block.tag === 'figcaption' ? text.split(/(?<=[.!?])\s+/) : [text];
      for (const passage of passages) if (passage.length >= 12) assert.ok(renderedText.includes(passage), `${material.id} lost source text: ${passage.slice(0, 130)}`);
    }
  }
  for (const attribute of ['data-s6-lab', 'data-s6-key-flow']) {
    const expected = findElements(materials.map(material => material.html).join(''), node => has(node, attribute));
    const actual = nodes.filter(node => has(node, attribute));
    assert.equal(actual.length, attribute === 'data-s6-lab' ? 7 : 3);
    assert.deepEqual(sorted(actual.map(node => node.attrs.id)), sorted(expected.map(node => node.attrs.id)));
    for (const node of actual) assert.equal(actual.filter(other => other.attrs.id === node.attrs.id).length, 1);
  }
});

test('the short security labs retain only their required controls and the signature header opens its single original diagram', () => {
  const firewall = nodes.filter(node => node.attrs.id === 's6-firewall-lab');
  assert.equal(firewall.length, 1);
  assert.equal(firewall[0].attrs['data-s6-variant'], 'exam');
  const fields = findElements(firewall[0].html, node => ['input', 'select', 'textarea'].includes(node.tag));
  assert.equal(fields.length, 1, 'The short firewall lesson renders one request selector, without hidden extended controls.');
  assert.equal(fields[0].tag, 'select');
  assert.equal(fields[0].attrs['data-s6-field'], 'port');
  assert.deepEqual(findElements(fields[0].html, node => node.tag === 'option').map(node => node.attrs.value), ['443', '22']);
  const lessonHtml = readFileSync(join(root, 'web/course-v3/lesson-034/index.html'), 'utf8');
  for (const [name, markup] of [['presentation', html], ['lesson-034', lessonHtml]]) {
    const antivirus = findElements(markup, node => node.attrs.id === 's6-antivirus-lab');
    assert.equal(antivirus.length, 1, name);
    assert.equal(antivirus[0].attrs['data-s6-variant'], 'exam', name);
    const choices = findElements(antivirus[0].html, node => ['input', 'select', 'textarea'].includes(node.tag));
    assert.equal(choices.length, 1, `${name}: sample and database-update controls must not remain hidden in the short activity.`);
    assert.equal(choices[0].tag, 'select');
    assert.equal(choices[0].attrs['data-s6-field'], 'response');
    const options = findElements(choices[0].html, node => node.tag === 'option');
    assert.deepEqual(options.map(node => node.attrs.value), ['quarantine', 'delete']);
    assert.equal((options.find(option => has(option, 'selected')) ?? options[0]).attrs.value, 'quarantine');
    const fallback = findElements(antivirus[0].html, node => (node.attrs.class ?? '').split(/\s+/).includes('s6-lab-fallback'))[0];
    const stages = findElements(fallback.html, node => node.tag === 'li');
    assert.equal(stages.length, 3);
    assert.deepEqual(stages.map(stage => inspectEvidenceHtml(findElements(stage.html, node => node.tag === 'h5')[0].html).text), ['1 · Scan the file', '2 · Compare with known signatures', '3 · Quarantine or delete']);
    assert.match(inspectEvidenceHtml(fallback.html).text, /download.exe.*V1.*QUARANTINE.*Kept in isolation; cannot run normally/);
    const antispyware = findElements(markup, node => node.attrs.id === 's6-antispyware-lab');
    assert.equal(antispyware.length, 1, name);
    assert.equal(antispyware[0].attrs['data-s6-variant'], 'exam', name);
    assert.equal(findElements(antispyware[0].html, node => ['input', 'select', 'textarea'].includes(node.tag)).length, 0, `${name}: the key-recorder walkthrough needs no selectable inputs.`);
    assert.equal(findElements(antispyware[0].html, node => (node.attrs.class ?? '').split(/\s+/).includes('s6-lab-controls')).length, 0, 'An empty input panel must not reserve a blank column.');
    assert.deepEqual(findElements(antispyware[0].html, node => node.tag === 'button').map(node => node.attrs['data-s6-action']), ['previous', 'next', 'reset']);
    const spywareFallback = findElements(antispyware[0].html, node => (node.attrs.class ?? '').split(/\s+/).includes('s6-lab-fallback'))[0];
    const spywareStages = findElements(spywareFallback.html, node => node.tag === 'li');
    assert.equal(spywareStages.length, 3);
    assert.deepEqual(spywareStages.map(stage => inspectEvidenceHtml(findElements(stage.html, node => node.tag === 'h5')[0].html).text), ['1 · Scan installed programs', '2 · Compare with known spyware', '3 · Remove the detected spyware']);
    assert.match(inspectEvidenceHtml(spywareFallback.html).text, /Records and sends keystrokes.*Known spyware patterns.*Spyware detected.*Removed.*Stopped/);
    const extension = findElements(markup, node => (node.attrs.class ?? '').split(/\s+/).includes('s6-antispyware-extension'));
    assert.equal(extension.length, 1);
    assert.equal(has(extension[0], 'open'), false);
    assert.match(inspectEvidenceHtml(extension[0].html).text, /Information already sent may still be held by the recipient/);
  }
  const antivirusContext = owns('s6-antivirus-process').flatMap(slide => findElements(slide.html, node => (node.attrs.class ?? '').split(/\s+/).includes('s6-deck-context')));
  assert.ok(antivirusContext.some(context => inspectEvidenceHtml(context.html).visibleText.includes('Run scans regularly and keep definitions up to date.')), 'Regular scanning and updates remain explicit teaching above the live experiment.');
  const activity = slides.find(slide => findElements(slide.html, node => node.attrs.id === 's6-signature-lab').length);
  const heading = findElements(activity.html, node => node.tag === 'header' && (node.attrs.class ?? '').split(/\s+/).includes('s6-deck-slide-heading'))[0];
  const buttons = findElements(heading.html, node => node.tag === 'button' && node.attrs['data-deck-open'] === 's6-signature-complete-figure');
  assert.equal(buttons.length, 1, 'The complete diagram must be reachable directly from the signature activity header.');
  const figures = nodes.filter(node => node.attrs.id === 's6-signature-complete-figure');
  assert.equal(figures.length, 1);
  assert.equal(figures[0].tag, 'figure');
  const originalSvg = findElements(materials.find(material => material.id === 's6-signature-contrast').html, node => node.tag === 'svg');
  const renderedSvg = findElements(figures[0].html, node => node.tag === 'svg');
  assert.equal(originalSvg.length, 1);
  assert.equal(renderedSvg.length, 1);
  assert.equal(renderedSvg[0].html, originalSvg[0].html, 'The diagram opener must retain the original complete SVG, not a simplified substitute.');
});

test('core definitions and mechanism explanations are visible teaching content rather than optional notes', () => {
  const explanations = [
    ['s6-signature-digest', 'A hash function calculates a fixed-length summary called a digest'],
    ['s6-firewall-first-rule', 'A port number identifies the destination service.'],
    ['s6-firewall-first-rule', 'Here 443 identifies the web service; 22 identifies a different service.'],
    ['s6-virus-route', 'A virus is malicious code that attaches to a host and replicates when the infected host runs.'],
    ['s6-virus-route', 'Replication and damage are separate features'],
    ['s6-phishing-route', 'Phishing is a social-engineering attack.'],
    ['s6-phishing-route', 'malware does not have to be installed for the attacker to obtain the information.'],
    ['s6-access-rights', 'Authentication and access rights are separate decisions.'],
    ['s6-encryption-description', 'The algorithm specifies the transformation; the key controls it.'],
  ];
  for (const [materialId, explanation] of explanations) {
    assert.ok(bodies(owns(materialId)).some(body => inspectEvidenceHtml(body.html).visibleText.includes(explanation)), `${materialId}: essential teaching must be visible without opening notes: ${explanation}`);
  }
});

test('the opening topic teaches four distinct screens and keeps repeated source wording optional', () => {
  const opening = slides.filter(slide => slide.attrs['data-topic-id'] === 's6-1-1');
  assert.equal(opening.length, 4, 'Security, privacy, integrity and their overlap each need one screen.');
  assert.deepEqual(opening.map(slide => slide.attrs['data-material-id']), ['s6-security-example', 's6-privacy-example', 's6-integrity-example', 's6-properties-table']);
  for (const body of bodies(opening)) {
    assert.equal(findElements(body.html, node => node.tag === 'table' || (node.attrs.class ?? '').split(/\s+/).includes('s6-deck-recap')).length, 0, 'Repeated question/example tables and the recap do not belong in the opening main path.');
  }
  const riskMaps = bodies(owns('s6-security-example')).flatMap(body => findElements(body.html, node => (node.attrs.class ?? '').split(/\s+/).includes('s6-deck-risk-map')));
  assert.equal(riskMaps.length, 1);
  assert.equal(findElements(riskMaps[0].html, node => (node.attrs.class ?? '').split(/\s+/).includes('s6-deck-risk-lane')).length, 3);
  const copies = nodes.filter(node => (node.attrs.class ?? '').split(/\s+/).includes('s6-deck-source-copy'));
  assert.ok(copies.length);
  assert.ok(copies.every(node => node.tag === 'details' && !has(node, 'open')), 'Repeated source wording must start closed, including without JavaScript.');
  const signature = owns('s6-signature-contrast');
  assert.equal(signature.length, 1);
  assert.equal(signature[0].attrs['data-material-id'], 's6-signature-process');
  assert.ok(findElements(signature[0].html, node => (node.attrs.class ?? '').split(/\s+/).includes('s6-deck-source-copy')).some(copy => findElements(copy.html, node => node.attrs.id === 's6-signature-map-title').length), 'The complete signature flowchart remains available as optional reference alongside the live signature activity.');
});

test('format examples keep their legend and the block-parity conclusion returns directly to the live experiment', () => {
  const formatSlides = owns('s6-format-check');
  const examples = formatSlides.filter(slide => findElements(slide.html, node => (node.attrs.class ?? '').split(/\s+/).includes('s6-code-tiles')).length);
  assert.ok(examples.length);
  for (const example of examples) {
    const legends = findElements(example.html, node => (node.attrs.class ?? '').split(/\s+/).includes('s6-pattern-key'));
    assert.equal(legends.length, 1, `${example.attrs.id}: colour meanings must accompany the example.`);
    assert.match(inspectEvidenceHtml(legends[0].html).visibleText, /Uppercase letter.*Digit/);
  }
  const parity = owns('s6-byte-parity').find(slide => slide.attrs['data-deck-kind'] === 'interactive');
  const conclusion = owns('s6-block-parity').at(-1);
  assert.ok(parity && conclusion);
  assert.ok(findElements(conclusion.html, node => node.tag === 'a' && node.attrs.href === `#${parity.attrs.id}`).length, 'The return link must target the experiment, not its earlier introduction.');
  const checkDigitIntroduction = owns('s6-check-digit')[0];
  const body = findElements(checkDigitIntroduction.html, node => (node.attrs.class ?? '').split(/\s+/).includes('s6-deck-body'))[0];
  assert.match(inspectEvidenceHtml(body.html).visibleText, /The check digit is calculated from the other digits and attached to the identifier\./, 'Define the check digit before requiring the weighted example.');
});

test('deck reveals never count hidden explanations or the private steps of an interactive activity', () => {
  for (const slide of slides) {
    const fragments = findElements(slide.html, node => has(node, 'data-deck-fragment'));
    if (slide.attrs['data-deck-kind'] === 'interactive') assert.equal(fragments.length, 0, `${slide.attrs.id}: the activity owns its own step controls.`);
    const disclosures = findElements(slide.html, node => node.tag === 'details' || has(node, 'data-deck-notes') || has(node, 'data-s6-lab') || has(node, 'data-s6-key-flow'));
    for (const disclosure of disclosures) {
      assert.equal(findElements(disclosure.html, node => has(node, 'data-deck-fragment')).length, 0, `${slide.attrs.id}: a hidden or independently controlled reveal would cause empty Next clicks.`);
    }
  }
});

test('checkpoints retain the original question order, marks, extracts and reviewed image bytes', () => {
  for (const checkpoint of routes.filter(topic => topic.checkpoint)) {
    const owned = slides.filter(slide => slide.attrs['data-topic-id'] === checkpoint.id);
    assert.equal(owned[0].attrs['data-material-id'], `${checkpoint.id}-start`);
    const questions = owned.flatMap(slide => findElements(slide.html, node => node.tag === 'article' && has(node, 'data-question-id')));
    assert.deepEqual(questions.map(question => question.attrs['data-question-id']), checkpoint.papers);
    const total = checkpoint.papers.reduce((sum, id) => sum + checkpoint.lesson.pastPaperQuestions.find(paper => paper.id === id).marks, 0);
    assert.match(inspectEvidenceHtml(owned[0].html).text, new RegExp(`\\b${total} marks\\b`));
    for (const question of questions) {
      const paper = checkpoint.lesson.pastPaperQuestions.find(item => item.id === question.attrs['data-question-id']);
      assert.match(inspectEvidenceHtml(question.html).text, new RegExp(`\\b${paper.marks} marks\\b`));
      const images = findElements(question.html, node => node.tag === 'img');
      for (const crop of [...paper.qp.extracts, ...paper.ms.extracts, ...(paper.inserts ?? [])]) {
        const image = images.find(node => new URL(node.attrs.src, pageUrl).pathname === crop.asset);
        assert.ok(image, `${paper.id}: missing original extract ${crop.asset}`);
        assert.equal(Number(image.attrs.width), crop.width);
        assert.equal(Number(image.attrs.height), crop.height);
        const bytes = readFileSync(localPath(new URL(image.attrs.src, pageUrl)));
        assert.equal(sha(bytes), crop.sha256, crop.asset);
        assert.equal(bytes.readUInt32BE(16), crop.width, crop.asset);
        assert.equal(bytes.readUInt32BE(20), crop.height, crop.asset);
      }
      const answers = findElements(question.html, node => node.tag === 'details' && /(?:^|\s)exam-reveal(?:\s|$)/.test(node.attrs.class ?? ''));
      assert.ok(answers.length);
      assert.ok(answers.every(node => !has(node, 'open')), `${paper.id}: answers must initially remain closed.`);
    }
  }
});

test('the exit ticket follows the Data Security papers and has its own teacher marking points', () => {
  const index = slides.findIndex(slide => slide.attrs['data-topic-id'] === 's6-security-exit-ticket');
  assert.equal(slides[index - 1].attrs.id, 'attempt-e6s05');
  const exitTicket = slides[index];
  assert.match(exitTicket.html, /separate from the 20-mark Cambridge checkpoint/);
  const [question] = findElements(exitTicket.html, node => node.attrs['data-question-id'] === 'S6-L01-Q3');
  assert.match(question.html, /2 teacher marks/);
  assert.equal(question.attrs['data-objectives'], 'S6.02.A01');
  const [answer] = findElements(question.html, node => node.tag === 'details');
  assert.ok(answer && !has(answer, 'open'));
  assert.equal(findElements(answer.html, node => node.tag === 'li').length, 2);
});

test('IDs, ARIA references, local links and overlay targets resolve without leaving the chapter', () => {
  const ids = nodes.filter(node => has(node, 'id')).map(node => node.attrs.id);
  assert.equal(unique(ids).length, ids.length, `Duplicate IDs: ${unique(ids.filter((id, index) => ids.indexOf(id) !== index)).join(', ')}`);
  const legacyTeachingIds = Object.entries(legacyPartCounts).flatMap(([materialId, count]) => Array.from({ length: count }, (_, index) => ({ materialId, id: materialId + (index ? `--${index + 1}` : '') })));
  assert.equal(legacyTeachingIds.length, 183, 'The original 196 screens comprise 183 teaching screens and 13 checkpoint screens.');
  const legacyCheckpointIds = routes.filter(topic => topic.checkpoint).flatMap(topic => [`${topic.id}-start`, ...topic.papers.map(id => `attempt-${id.toLowerCase()}`)]).map(id => ({ materialId: id, id }));
  assert.equal(legacyTeachingIds.length + legacyCheckpointIds.length, 196);
  for (const { materialId, id } of [...legacyTeachingIds, ...legacyCheckpointIds]) {
    assert.ok(ids.includes(id), `Lost original bookmark ${id}`);
    const node = nodes.find(node => node.attrs.id === id);
    const owner = slides.find(slide => slide.start <= node.start && slide.end >= node.end);
    assert.ok(owner && sourceMaterials(owner).includes(materialId), `${id}: the bookmark must resolve to a page owning its original teaching material.`);
    assert.ok(has(node, 'data-deck-slide') || node.tag === 'span' && (node.attrs.class ?? '').split(/\s+/).includes('s6-deck-alias'), `${id}: use a slide or an explicit compatibility anchor.`);
  }
  for (const node of nodes) {
    for (const attribute of ['aria-labelledby', 'aria-describedby', 'aria-controls']) {
      for (const id of (node.attrs[attribute] ?? '').split(/\s+/).filter(Boolean)) assert.ok(ids.includes(id), `${attribute} target ${id}`);
    }
    if (has(node, 'data-deck-open')) assert.ok(ids.includes(node.attrs['data-deck-open']), `Missing overlay ${node.attrs['data-deck-open']}`);
    for (const attribute of ['src', 'href']) {
      const value = node.attrs[attribute];
      if (!value || /^(?:data:|mailto:|javascript:)/.test(value)) continue;
      const url = new URL(value, pageUrl);
      if (url.origin !== pageUrl.origin) continue;
      assert.ok(existsSync(localPath(url)), `Missing local resource ${value}`);
      if (url.pathname === pageUrl.pathname && url.hash) assert.ok(ids.includes(decodeURIComponent(url.hash.slice(1)).split('~step=')[0]), `Missing fragment ${value}`);
    }
  }
  for (const material of materials) {
    const owned = owns(material.id);
    for (const slide of owned) {
      const links = findElements(slide.html, node => node.tag === 'a');
      assert.ok(links.every(link => !/\.\.\/lesson-03[3-7]\/#/.test(link.attrs.href ?? '')), `${material.id}: an internal teaching reference must remain in the continuous deck.`);
    }
  }
});

test('generated entry points and hashed browser assets use the independent presentation controller', () => {
  const scripts = nodes.filter(node => node.tag === 'script' && node.attrs.src);
  assert.ok(scripts.some(node => new URL(node.attrs.src, pageUrl).pathname.endsWith('/section6-presentation.js')));
  assert.ok(scripts.every(node => !new URL(node.attrs.src, pageUrl).pathname.endsWith('/section6-classroom.js')));
  for (const node of nodes.filter(node => node.tag === 'script' || node.tag === 'link' && node.attrs.rel === 'stylesheet')) {
    const src = node.attrs.src ?? node.attrs.href;
    if (!src) continue;
    const url = new URL(src, pageUrl);
    if (url.origin === pageUrl.origin) assert.equal(url.searchParams.get('v'), sha(readFileSync(localPath(url))).slice(0, 16), `${src}: stale browser cache version`);
  }
  for (const path of ['section-6/index.html', ...lessons.map(lesson => `${lesson.route}/index.html`)]) {
    const entry = join(root, 'web/course-v3', path);
    const links = findElements(readFileSync(entry, 'utf8'), node => node.tag === 'a' && node.attrs.href);
    assert.ok(links.some(link => new URL(link.attrs.href, new URL(path, new URL('../', pageUrl))).pathname === pageUrl.pathname), `${path}: missing presentation entry`);
  }
});

test('checkpoint question headings and reading guidance leave assessed answers to the solutions', () => {
  const cases = [
    ['E6S05', 'lesson-036', /\b(?:authentication|access rights)\b/i, [/authentication/i, /access rights/i]],
    ['E6I02', 'lesson-037', /\b(?:byte|block|(?:7|seven)[ -]bits?)\b/i, [/\bblock\b/i, /\bbyte\b/i]],
  ];
  for (const [id, lessonRoute, answersInPrompt, expectedSolution] of cases) {
    const cover = slides.find(slide => slide.attrs.id === `attempt-${id.toLowerCase()}`);
    assert.ok(cover, `${id}: missing presentation cover`);
    assert.doesNotMatch(cover.attrs['data-title'], answersInPrompt);

    const lesson = readFileSync(join(root, 'web/course-v3', lessonRoute, 'index.html'), 'utf8');
    for (const surface of [cover.html, lesson]) {
      const [question] = findElements(surface, node => node.attrs['data-question-id'] === id);
      assert.ok(question, `${id}: missing question`);
      const [heading] = findElements(question.html, node => node.tag === 'h3');
      const [guidance] = findElements(question.html, node => node.attrs['data-exam-role'] === 'reading');
      const [solution] = findElements(question.html, node => node.attrs['data-exam-role'] === 'solution');
      assert.doesNotMatch(inspectEvidenceHtml(heading.html).text, answersInPrompt);
      assert.doesNotMatch(inspectEvidenceHtml(guidance.html).text, answersInPrompt);
      assert.ok(!has(solution, 'open'), `${id}: the solution must start closed`);
      for (const answer of expectedSolution) assert.match(inspectEvidenceHtml(solution.html).text, answer);
    }
  }
});
