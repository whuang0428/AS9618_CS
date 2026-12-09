import { section6Route } from './course-v3-section6-journey.mjs';
import { section6ExitTicketCard } from './course-v3-section6-classroom.mjs';
import { renderPastPaperQuestion } from './course-v3-past-paper-render.mjs';
import { findElements, inspectEvidenceHtml } from './course-v3-pedagogy-audit.mjs';

const esc = value => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const hasClass = (node, name) => (node.attrs.class ?? '').split(/\s+/).includes(name);
const nodes = html => findElements(html, node => node.tag === '#root')[0].children.filter(node => node.tag);
const outer = (html, node) => html.slice(node.start, node.end);
const inside = (html, node) => html.slice(node.contentStart, node.contentEnd);
const text = html => inspectEvidenceHtml(html).text;
const crossLinks = html => html.replace(/href="\.\.\/lesson-03[3-7]\/#(s6-[^"]+)"/g, 'href="#$1"');

// Each material has an explicit pacing policy. Presentation-only diagrams
// illustrate the existing teaching; unreviewed materials fail the scoped build.
export const section6PresentationLayout = {
  's6-security-example': { riskMap: true }, 's6-privacy-example': {}, 's6-integrity-example': {},
  's6-properties-table': { rows: 1 }, 's6-two-protection-targets': {}, 's6-two-failures': {},
  's6-user-accounts': {}, 's6-passwords': {}, 's6-encryption-overview': {},
  's6-key-pair-basics': {}, 's6-public-key-encryption': {}, 's6-signature-problem': {},
  's6-signature-digest': {}, 's6-signature-prerequisites': {}, 's6-signature-process': {},
  's6-signature-contrast': { signature: true }, 's6-encryption-vs-signature': {},
  's6-biometrics': {}, 's6-firewall-first-rule': {}, 's6-firewall-process': {},
  's6-antivirus-process': {}, 's6-antispyware-process': {}, 's6-complementary-controls': { rows: 2 },
  's6-virus-route': {}, 's6-spyware-route': {}, 's6-hacker-route': {}, 's6-phishing-route': {},
  's6-pharming-route': {}, 's6-threat-controls-table': { rows: 1, tableCards: true },
  's6-encryption-full': {}, 's6-encryption-description': {}, 's6-access-rights': {},
  's6-access-rights-exam': { rows: 2 }, 's6-validation-intro': {}, 's6-verification-intro': {},
  's6-validation-verification-table': { rows: 2 }, 's6-range-check': {}, 's6-format-check': {},
  's6-length-check': {}, 's6-presence-check': {}, 's6-existence-check': {}, 's6-limit-check': {},
  's6-check-digit': { definitionFirst: true }, 's6-visual-double-entry': { rows: 2 }, 's6-byte-parity': {},
  's6-block-parity': {}, 's6-checksum': {},
};

// Each group is one teaching screen, using zero-based parts from the source
// splitter. Repeated wording remains available in a closed reference disclosure.
// Keeping this explicit makes omissions and the purpose of each screen reviewable.
export const section6PresentationPacing = {
  's6-security-example': [[2]],
  's6-privacy-example': [[0, 2]],
  's6-integrity-example': [[0, 2]],
  's6-properties-table': [[3]],
  's6-two-protection-targets': [[0, 2]],
  's6-two-failures': [[0]],
  's6-user-accounts': [[1, 3]],
  's6-passwords': [[0, 1], [2]],
  's6-encryption-overview': [[0, 1], [2]],
  's6-signature-problem': [[0, 1, 2]],
  's6-signature-digest': [[0, 1, 2, 3]],
  's6-encryption-vs-signature': [[0, 1, 2]],
  's6-biometrics': [[0, 1, 6], [2, 3, 4]],
  's6-firewall-first-rule': [[0, 1, 2, 3], [5, 6, 7]],
  's6-firewall-process': [[1]],
  's6-antivirus-process': [[0, 1], [2]],
  's6-antispyware-process': [[0, 1], [2]],
  's6-virus-route': [[0, 2], [1, 3], [4]],
  's6-spyware-route': [[0, 2, 3], [4]],
  's6-hacker-route': [[0, 1, 3], [4]],
  's6-phishing-route': [[0, 1, 2], [3]],
  's6-pharming-route': [[0, 1], [4], [5]],
  's6-threat-controls-table': [[0, 1], [2], [3, 4]],
  's6-encryption-full': [[1]],
  's6-encryption-description': [[1, 3]],
  's6-access-rights': [[0, 1], [3, 2]],
  's6-access-rights-exam': [[3]],
  's6-validation-intro': [[0, 1, 2]],
  's6-verification-intro': [[0, 1, 2]],
  's6-validation-verification-table': [[2, 3]],
  's6-range-check': [[0, 2]],
  's6-format-check': [[0, 1, 2]],
  's6-length-check': [[0, 1, 2]],
  's6-presence-check': [[0, 1]],
  's6-existence-check': [[0, 1, 2]],
  's6-limit-check': [[0, 1, 2]],
  's6-check-digit': [[0, 1], [2, 3], [4, 5, 6]],
  's6-visual-double-entry': [[0, 1], [3, 4]],
  's6-byte-parity': [[0, 1], [2], [3]],
  's6-block-parity': [[0], [1, 2], [3, 5]],
  's6-checksum': [[0], [1], [3]],
};

const presentationReferences = {
  's6-signature-prerequisites': 's6-signature-process',
  's6-signature-contrast': 's6-signature-process',
  's6-complementary-controls': 's6-antispyware-process',
};

const withoutReveals = html => html.replace(/\sdata-deck-fragment(?:="[^"]*")?/g, '');

function concisePart(part, html) {
  part.notes += `<details class="s6-deck-source-copy"><summary>Original wording (optional)</summary>${withoutReveals(part.html)}</details>`;
  part.html = html;
}

function paceMaterial(material, parts) {
  const groups = section6PresentationPacing[material.id];
  if (!groups) return parts.map((part, sourceIndex) => ({ ...part, sourceIndex, aliases: [] }));
  const selected = groups.flat();
  if (new Set(selected).size !== selected.length || selected.some(index => !parts[index])) throw new Error(`Invalid pacing for ${material.id}`);
  const archived = parts.filter((_, index) => !selected.includes(index));
  if (archived.some(part => part.kind === 'interactive')) throw new Error(`Cannot archive a live experiment: ${material.id}`);
  const pages = groups.map((group, index) => {
    const chosen = group.map(sourceIndex => parts[sourceIndex]);
    if (chosen.length > 1 && chosen.some(part => part.kind === 'interactive')) throw new Error(`Live experiment needs its own screen: ${material.id}`);
    const columns = (['s6-phishing-route', 's6-access-rights'].includes(material.id) && index === 0) || material.id === 's6-threat-controls-table';
    const media = chosen.some(part => part.kind === 'image');
    const gallery = media && chosen.filter(part => part.kind === 'image').length > 1;
    const biometric = material.id === 's6-biometrics' && index === 0;
    const decision = material.id === 's6-biometrics' && index === 1;
    const transfer = material.id === 's6-encryption-vs-signature';
    const html = chosen.length === 1 ? chosen[0].html : reveal(`<div class="s6-deck-composite${columns ? ' s6-deck-composite-columns' : ''}${media ? ' s6-deck-composite-media' : ''}${gallery ? ' s6-deck-composite-gallery' : ''}${biometric ? ' s6-deck-composite-biometric' : ''}${decision ? ' s6-deck-composite-decision' : ''}${transfer ? ' s6-deck-composite-transfer' : ''}">${chosen.map(part => `<div class="s6-deck-piece" data-piece-kind="${part.kind}">${withoutReveals(part.html)}</div>`).join('')}</div>`);
    return { ...chosen[0], html, notes: chosen.map(part => part.notes).join(''), sourceIndex: index === 0 ? 0 : group[0], aliases: [], kind: chosen.length > 1 ? 'combined' : chosen[0].kind };
  });
  const sourceId = index => material.id + (index ? `--${index + 1}` : '');
  parts.forEach((_, sourceIndex) => {
    const page = pages[groups.findIndex(group => group.includes(sourceIndex))] ?? pages[0];
    if (sourceIndex !== page.sourceIndex) page.aliases.push(sourceId(sourceIndex));
  });
  // The first retained screen owns the stable material anchor, even when its
  // diagram originally occurred later. Do not emit that anchor twice.
  const ids = new Set(pages.map(page => sourceId(page.sourceIndex)));
  pages.forEach(page => { page.aliases = page.aliases.filter(id => !ids.has(id)); });
  if (archived.length) pages[0].notes += `<details class="s6-deck-source-copy"><summary>Original wording and exam phrasing (optional)</summary>${archived.map(part => withoutReveals(part.html) + part.notes).join('')}</details>`;
  return pages;
}

function reveal(html) {
  // Reveal complete statements rather than individual words or controls. The
  // first item stays visible so a new slide always has something to discuss.
  const disclosures = findElements(html, node => node.tag === 'details');
  const candidates = findElements(html, node => node.tag === 'li' || node.tag === 'tr' || hasClass(node, 's6-panel'))
    .filter(node => !disclosures.some(parent => parent.start < node.start && parent.end > node.end));
  const top = candidates.filter(node => !candidates.some(parent => parent !== node && parent.start < node.start && parent.end > node.end));
  const eligible = top.filter(node => node.tag !== 'tr' || !html.slice(node.start, node.end).includes('<th scope="col"'));
  for (const node of eligible.slice(1).reverse()) {
    const end = html.indexOf('>', node.start);
    html = html.slice(0, end) + ' data-deck-fragment' + html.slice(end);
  }
  return html;
}

function splitMaterial(material) {
  const policy = section6PresentationLayout[material.id];
  if (!policy) throw new Error(`Missing presentation policy for ${material.id}`);
  if (policy.signature) return signatureSlides(material);
  const parts = [];
  let pendingLegend = '';
  const append = (html, kind = 'explanation', title = '') => {
    html = pendingLegend + html;
    pendingLegend = '';
    parts.push({ html: kind === 'interactive' ? html : reveal(html), notes: '', kind, title });
  };
  const note = html => { if (!parts.length) append('<p>Read the explanation, then follow the example.</p>'); parts.at(-1).notes += html; };
  let definition = '';
  if (policy.definitionFirst) {
    const caption = findElements(material.html, node => node.tag === 'figcaption')[0];
    definition = inside(material.html, caption).split('. ')[0] + '.';
    append(`<p>${definition}</p>`);
  }
  function visit(html) {
    for (const node of nodes(html)) {
      const markup = outer(html, node), content = inside(html, node);
      if (Object.hasOwn(node.attrs, 'data-s6-lab') || Object.hasOwn(node.attrs, 'data-s6-key-flow')) {
        append(markup, 'interactive');
      } else if (hasClass(node, 's6-source-note') || node.tag === 'details') {
        note(markup);
      } else if (node.tag === 'figcaption') {
        const explanation = definition && content.startsWith(definition) ? content.slice(definition.length).trim() : content;
        if (explanation) append(policy.riskMap ? securityRiskMap(explanation) : `<p>${explanation}</p>`, policy.riskMap ? 'visual' : 'explanation');
      } else if (hasClass(node, 's6-pattern-key')) {
        // The colour legend has meaning beside the character example, not as
        // an otherwise empty slide between the rule and that example.
        pendingLegend = markup;
      } else if (hasClass(node, 's6-validation-strip')) {
        visit(node.children.filter(child => child.tag && !hasClass(child, 's6-rule-heading')).map(child => outer(html, child)).join(''));
      } else if (hasClass(node, 's6-security-gallery') || hasClass(node, 's6-biometric-lanes')) {
        for (const child of node.children.filter(child => child.tag)) visit(outer(html, child));
      } else if (node.tag === 'figure' && hasClass(node, 's6-security-reference')) {
        // Keep source photographs intact, including their caption and licence.
        const caption = node.children.find(child => child.tag === 'figcaption');
        const primary = node.children.filter(child => child.tag && child.tag !== 'figcaption' && !hasClass(child, 's6-reference-zoom-hint'));
        const captionParts = caption?.children.filter(child => child.tag) ?? [];
        const description = captionParts.filter(child => !hasClass(child, 's6-reference-credit')).map(child => outer(html, child)).join('');
        const role = node.attrs['data-s6-reference'];
        const highlights = role === 'phishing-example' ? '<div class="s6-deck-photo-highlights"><section><strong>Impersonation</strong><p>Apple’s name and logo</p></section><section><strong>Pressure</strong><p>“Your Account Has Been Locked”</p></section><section><strong>Requested action</strong><p>“Verify Your Account”</p></section></div>' : '';
        append(`<figure class="s6-visual s6-deck-photo" data-s6-reference="${esc(role)}">${primary.map(child => outer(html, child)).join('')}${highlights}<figcaption class="s6-deck-photo-caption">${description}</figcaption></figure>`, 'image');
        for (const credit of captionParts.filter(child => hasClass(child, 's6-reference-credit'))) note(outer(html, credit));
      } else if (node.tag === 'figure' && hasClass(node, 's6-fingerprint-reference')) {
        const image = node.children.find(child => child.tag === 'img');
        const caption = node.children.find(child => child.tag === 'figcaption');
        const captionText = caption ? inside(html, caption) : '';
        const creditAt = captionText.indexOf('Credit:');
        const description = creditAt < 0 ? captionText : captionText.slice(0, creditAt).trim();
        append(`<figure class="s6-visual s6-deck-photo"><div class="s6-reference-image">${outer(html, image)}</div><figcaption class="s6-deck-photo-caption">${description}</figcaption></figure>`, 'image');
        if (creditAt >= 0) note(`<p>${captionText.slice(creditAt)}</p>`);
      } else if (node.tag === 'figure') {
        // A figure may contain several distinct examples, a table and a long
        // caption. They are separate projection screens, in source order.
        visit(content);
      } else if (hasClass(node, 's6-table-scroll')) {
        const tbody = findElements(markup, candidate => candidate.tag === 'tbody')[0];
        const thead = findElements(markup, candidate => candidate.tag === 'thead')[0];
        const caption = findElements(markup, candidate => candidate.tag === 'caption')[0];
        const rows = tbody?.children.filter(child => child.tag === 'tr') ?? [];
        const perPage = policy.rows ?? 3;
        if (policy.tableCards && rows.length) {
          const labels = thead.children[0].children.filter(child => child.tag).map(child => inside(markup, child));
          for (const row of rows) {
            const cells = row.children.filter(child => child.tag);
            append(`<div class="s6-deck-comparison"><h4>${inside(markup, cells[0])}</h4>${cells.slice(1).map((cell, i) => `<section${i ? ' data-deck-fragment' : ''}><h5>${labels[i + 1]}</h5><p>${inside(markup, cell)}</p></section>`).join('')}</div>`, 'comparison', text(inside(markup, cells[0])));
          }
          if (caption) parts.at(-rows.length).notes += `<p>${inside(markup, caption)}</p>`;
        } else if (rows.length > perPage) {
          for (let start = 0; start < rows.length; start += perPage) {
            const title = caption ? text(inside(markup, caption)) : material.title;
            append(`<div class="s6-table-scroll" tabindex="0" role="region" aria-label="${esc(title)}"><table>${caption ? outer(markup, caption) : ''}${thead ? outer(markup, thead) : ''}<tbody>${rows.slice(start, start + perPage).map(row => outer(markup, row)).join('')}</tbody></table></div>`, 'table');
          }
        } else append(markup, 'table');
      } else if (hasClass(node, 's6-pair') || hasClass(node, 's6-diagram-strip') || hasClass(node, 's6-flow') || node.tag === 'svg') {
        append(`<div class="s6-deck-visual">${markup}</div>`, 'visual');
      } else if (hasClass(node, 's6-callout') && /<details\b/.test(markup)) {
        append(markup, 'question');
      } else {
        append(markup, hasClass(node, 's6-exam-description') ? 'exam' : 'explanation');
      }
    }
  }
  visit(crossLinks(material.html));
  if (pendingLegend) throw new Error(`Unpaired presentation legend in ${material.id}`);
  if (material.id === 's6-properties-table') {
    const body = findElements(material.html, node => node.tag === 'tbody')[0];
    const cards = body.children.filter(node => node.tag === 'tr').map(row => {
      const cells = row.children.filter(node => node.tag);
      return `<section class="s6-panel"><h4>${inside(material.html, cells[0])}</h4><p>${inside(material.html, cells[1])}</p><p class="s6-deck-recap-example"><strong>Example</strong>${inside(material.html, cells[2])}</p></section>`;
    });
    append(`<div class="s6-deck-recap">${cards.join('')}</div>`, 'visual', 'Three properties · one comparison');
  }
  const contexts = {
    's6-validation-verification-table': '<strong>Same school record:</strong> original mark 46 → entered mark 64 · allowed range 0–75.',
    's6-length-check': '<strong>Student ID rule:</strong> two uppercase letters followed by four digits · six characters in total.',
  };
  if (contexts[material.id]) for (const part of parts) part.context = contexts[material.id];
  if (material.id === 's6-validation-verification-table') {
    parts[2].context = 'New case: actual mark 46 → source document says 64 → entered value 64. Allowed range: 0–75.';
    parts[2].title = 'Both checks can pass a wrong source';
  }
  if (material.id === 's6-properties-table') {
    parts[3].html = `<div class="s6-deck-overlap"><div class="s6-pair"><section class="s6-panel"><h4>Personal details shared without permission</h4><p class="s6-deck-overlap-result">Security + privacy</p><p>Unauthorised disclosure exposes personal information.</p></section><section class="s6-panel"><h4>A stored mark changed without permission</h4><p class="s6-deck-overlap-result">Security + integrity</p><p>An unauthorised alteration also makes the record incorrect.</p></section></div><p class="s6-deck-takeaway">${text(parts[3].html)}</p></div>`;
    parts[3].title = 'One incident can affect more than one property';
    parts[3].kind = 'visual';
  }
  if (material.id === 's6-limit-check') concisePart(parts[1], '<p>The input here is already a non-negative file size.</p>');
  if (material.id === 's6-check-digit') concisePart(parts[6], '<p>A mismatch detects an error; it does not reveal with certainty which digit was wrong.</p>');
  if (material.id === 's6-visual-double-entry') {
    const row = findElements(parts[3].html, node => node.tag === 'tr').find(node => text(node.html).startsWith('Mismatch response'));
    if (row) concisePart(parts[3], parts[3].html.slice(0, row.start) + parts[3].html.slice(row.end));
  }
  if (material.id === 's6-checksum') parts[3].html = '<p class="s6-callout">If the results differ: an error is detected. Reject the data or request retransmission.</p>' + parts[3].html;
  if (material.id === 's6-signature-process') parts[0].context = 'Exam model: the teacher’s private key signs the digest; the trusted teacher public key recovers it for comparison with a fresh hash.';
  if (material.id === 's6-biometrics') {
    const caption = findElements(parts[6].html, node => node.tag === 'figcaption')[0];
    parts[6].notes += `<details class="s6-deck-source-copy"><summary>Original caption (optional)</summary><p>${esc(text(caption.html))}</p></details>`;
    parts[6].html = parts[6].html.replace('capture-and-compare process above.', 'capture-and-compare process in this lesson.');
  }
  if (material.id === 's6-encryption-vs-signature') parts[0].context = 'A valid signature supports unchanged signed content; it does not establish that the original value was factually correct.';
  if (material.id === 's6-firewall-process') parts[1].context = 'Check incoming/outgoing traffic → compare with set criteria → block traffic that does not meet the rules.';
  if (material.id === 's6-antivirus-process') parts[2].context = 'Scan → compare with known virus signatures → quarantine or delete. Run scans regularly and keep definitions up to date.';
  if (material.id === 's6-antispyware-process') parts[2].context = 'Scan installed software → compare with known spyware → remove the detected program.';
  if (material.id === 's6-pharming-route') concisePart(parts[0], '<p>Recall DNS: a name lookup supplies an IP address; the destination server supplies the page. Here the typed domain stays the same.</p>');
  if (material.id === 's6-encryption-full') {
    parts[1].title = 'Test the decryption key · predict, then verify';
    parts[1].context = 'Keep the message and encryption key fixed. Change only the decryption key: predict the result, then test matching and different keys.';
  }
  if (material.id === 's6-encryption-description') parts[1].title = 'What encryption protects · and what it cannot establish';
  if (material.id === 's6-access-rights-exam') parts[3].title = 'Permission is not proof of accuracy';
  if (material.id === 's6-threat-controls-table') {
    for (const index of [0, 1, 3, 4]) {
      const sections = findElements(parts[index].html, node => node.tag === 'section');
      const mechanism = sections[1];
      concisePart(parts[index], parts[index].html.slice(0, mechanism.start) + parts[index].html.slice(mechanism.end));
    }
    parts[0].title = 'Malware · prevent new harm, then recover';
    parts[3].title = 'Deceptive message or changed route? Choose the intervention';
    parts[3].context = 'Explain the link: measure → interrupted step → reduced risk. A firewall is not a general cure for every malicious file; encryption does not prevent deletion.';
  }
  return paceMaterial(material, parts);
}

function securityRiskMap(explanation) {
  const routes = [
    ['Read or copy', 'An unauthorised person sees the marks.', 'Read permissions', 'Restrict who can open the file.', 'Restrict access'],
    ['Change a mark', 'An unauthorised person alters a result.', 'Edit permissions', 'Restrict who can change the records.', 'Restrict changes'],
    ['Loss or damage', 'The marks file is deleted or damaged.', 'Separate backup', 'Restore records from a recoverable copy.', 'Recover data'],
  ];
  return `<figure class="s6-deck-visual s6-deck-risk-map" aria-label="Three risks to the school marks file and controls that address them">
    <div class="s6-deck-risk-source"><span>One school file</span><strong>Marks.csv</strong><span>Match each risk to a control</span></div>
    <div class="s6-deck-risk-routes">${routes.map(([risk, event, control, effect, purpose], index) => `<section class="s6-deck-risk-lane">
      <div class="s6-deck-risk-event"><span class="s6-deck-risk-label">Risk 0${index + 1}</span><h4>${risk}</h4><p>${event}</p></div>
      <div class="s6-deck-risk-link"><span aria-hidden="true">↓</span><span>${purpose}</span></div>
      <div class="s6-deck-risk-control"><strong>${control}</strong><p>${effect}</p></div>
    </section>`).join('')}</div>
    <figcaption>${explanation}</figcaption>
  </figure>`;
}

function signatureSlides(material) {
  const stages = [
    ['Teacher · create the signature', [
      ['1', 'Hash the message', 'Message M → apply hash H → digest D.'],
      ['2', 'Sign the digest', 'Use the teacher’s private signing key to create signature S.'],
      ['3', 'Send both', 'Send readable message M and signature S. Keep the private key secret.'],
    ], 'The signature supports the sender and unchanged signed content. It does not conceal the readable message.'],
    ['Office · verify the signature', [
      ['4', 'Hash what arrived', 'Apply the same H to received message M′ to calculate digest D1.'],
      ['5', 'Check the signature', 'Use the school-verified teacher public key to recover digest D2 in this exam model.'],
      ['6', 'Compare', 'D1 = D2: accept. A mismatch or verification failure: reject.'],
    ], 'A valid signature does not establish that the original mark was factually correct.'],
  ];
  return stages.map(([title, steps, conclusion], index) => ({
    title, kind: 'visual',
    html: `<ol class="s6-deck-signature">${steps.map(([number, label, description], i) => `<li${i ? ' data-deck-fragment' : ''}><b>${number}</b><div><h4>${label}</h4><p>${description}</p></div></li>`).join('')}</ol><p class="s6-deck-takeaway" data-deck-fragment>${conclusion}</p>`,
    notes: index === 1 ? material.html.replace('<figure ', '<figure id="s6-signature-complete-figure" ') : '',
  }));
}

export function section6PresentationSlides(lessons, renderPractice) {
  const slides = [];
  for (const lesson of lessons.filter(lesson => lesson.section === 6).sort((a, b) => a.sequenceIndex - b.sequenceIndex)) {
    for (const group of section6Route(lesson.sequenceIndex)) {
      const context = { lesson: lesson.sequenceIndex, topicId: group.id, topicTitle: `${group.number ? group.number + ' · ' : ''}${group.title}` };
      if (group.checkpoint) {
        const papers = group.papers.map(id => {
          const paper = lesson.pastPaperQuestions.find(question => question.id === id);
          if (!paper) throw new Error(`Missing presentation question ${id}`);
          return paper;
        });
        const id = `${group.id}-start`;
        slides.push({ ...context, id, materialId: id, title: group.title, objectiveIds: [], kind: 'checkpoint', notes: '', html: `<div class="s6-deck-checkpoint"><p class="s6-deck-kicker">Pause · retrieve · apply</p><p class="s6-deck-mark-total">${papers.reduce((sum, paper) => sum + paper.marks, 0)}<span>marks</span></p><p>${papers.length} original question groups. Attempt each question before opening hints, teacher explanations or the official mark scheme.</p></div>` });
        papers.forEach((paper, index) => {
          const id = `attempt-${paper.id.toLowerCase()}`;
          slides.push({ ...context, id, materialId: id, title: paper.title, objectiveIds: paper.objectiveIds ?? [], kind: 'paper', html: `<div class="s6-deck-paper-cover"><p class="s6-deck-kicker">Original Cambridge question · ${paper.marks} marks</p><p>Read the complete question and its command word. Keep the answers closed while you work.</p><button type="button" data-deck-open="${id}-notes">Open question and answer controls ↗</button></div>`, notes: renderPastPaperQuestion(paper, index, { ...lesson, separateExamGuidance: true, collapsibleQuestion: false }) });
        });
      } else if (group.exitTicket) {
        const card = section6ExitTicketCard(group, lesson, renderPractice);
        slides.push({ ...context, ...card, materialId: card.id, objectiveIds: lesson.securityExitTicket.objectiveIds, kind: 'question' });
      } else {
        for (const material of group.materials) {
          const parts = splitMaterial(material);
          parts.forEach((part, index) => slides.push({ ...context, ...part, id: material.id + ((part.sourceIndex ?? index) ? `--${(part.sourceIndex ?? index) + 1}` : ''), materialId: material.id, title: part.title || material.title, objectiveIds: material.objectiveIds, part: index + 1, parts: parts.length }));
        }
      }
    }
  }
  for (const [materialId, destination] of Object.entries(presentationReferences)) {
    const references = slides.filter(slide => slide.materialId === materialId);
    const target = slides.find(slide => slide.materialId === destination);
    if (!target || !references.length || references.some(slide => slide.kind === 'interactive')) throw new Error(`Invalid presentation reference: ${materialId}`);
    target.notes += `<details class="s6-deck-source-copy"><summary>Optional recap · ${esc(references[0].title)}</summary>${references.map(slide => withoutReveals(slide.html) + slide.notes).join('')}</details>`;
    target.aliases = [...(target.aliases ?? []), ...references.flatMap(slide => [slide.id, ...(slide.aliases ?? [])])];
    target.sourceMaterials = [...(target.sourceMaterials ?? []), materialId];
    target.objectiveIds = [...new Set([...target.objectiveIds, ...references.flatMap(slide => slide.objectiveIds)])];
    for (const slide of references) slides.splice(slides.indexOf(slide), 1);
  }
  const parity = slides.find(slide => slide.materialId === 's6-byte-parity' && slide.kind === 'interactive');
  const blockConclusion = slides.filter(slide => slide.materialId === 's6-block-parity').at(-1);
  if (parity && blockConclusion) blockConclusion.html += `<p class="s6-deck-return"><a href="#${parity.id}">Return to the parity experiment →</a></p>`;
  return slides;
}

export function renderSection6Presentation(lessons, helpers = {}) {
  const slides = section6PresentationSlides(lessons, helpers.renderPractice);
  const topics = new Map();
  for (const slide of slides) {
    if (!topics.has(slide.topicId)) topics.set(slide.topicId, slide);
  }
  const directory = [...topics.values()].map(slide => `<li><a href="#${slide.id}" data-deck-topic-link="${slide.topicId}">${esc(slide.topicTitle)}</a></li>`).join('');
  const screens = slides.map(slide => `<section class="s6-deck-slide" id="${slide.id}" data-deck-slide data-material-id="${slide.materialId}" data-source-materials="${[slide.materialId, ...(slide.sourceMaterials ?? [])].join(' ')}" data-lesson="${slide.lesson}" data-topic-id="${slide.topicId}" data-title="${esc(slide.title)}" data-objectives="${(slide.objectiveIds ?? []).join(' ')}" data-deck-kind="${slide.kind}" data-deck-part="${slide.part ?? 1}"${!slide.parts || slide.part === slide.parts ? ' data-deck-material-end' : ''}>
    ${(slide.aliases ?? []).map(id => `<span id="${id}" class="s6-deck-alias" aria-hidden="true"></span>`).join('')}<header class="s6-deck-slide-heading"><div><p class="s6-deck-kicker">${esc(slide.topicTitle)}${slide.parts > 1 ? ` <span>· ${slide.part} / ${slide.parts}</span>` : ''}</p><h2 tabindex="-1">${esc(slide.title)}</h2></div><div class="s6-deck-tools" data-deck-tools>${slide.materialId === 's6-signature-process' ? '<button type="button" data-deck-open="s6-signature-complete-figure">Complete signature diagram ↗</button>' : ''}${slide.notes && slide.kind !== 'paper' ? `<button type="button" class="s6-deck-notes-button" data-deck-open="${slide.id}-notes">Explanation &amp; sources ↗</button>` : ''}</div></header>
    ${slide.context ? `<p class="s6-deck-context">${slide.context}</p>` : ''}<div class="s6-deck-body">${slide.html}</div>
${slide.notes ? `    <details class="s6-deck-notes" data-deck-notes id="${slide.id}-notes" open><summary>${slide.kind === 'paper' ? 'Original question and answer controls' : 'Full explanation and sources'}</summary>${slide.notes}</details>` : ''}
  </section>`).join('');
  const references = lessons.filter(lesson => lesson.section === 6).map(lesson => `<li><a href="../${lesson.route}/#practice">Lesson ${lesson.sequenceIndex} · teacher-written and additional past-paper practice</a></li>`).join('');
  return `<main class="s6-classroom s6-presentation" data-s6-presentation data-mode="reading">
    <header class="s6-deck-toolbar s6-toolbar" data-deck-toolbar><a class="s6-deck-brand" href="./"><span>Cambridge AS · 9618</span><strong>06 / Security &amp; data integrity</strong></a><details class="s6-deck-directory" data-deck-directory><summary>Contents</summary><ol>${directory}</ol></details><div class="s6-deck-mode"><button type="button" data-deck-mode="presentation" hidden>Present</button><button type="button" data-deck-mode="reading" hidden>Full reading</button><button type="button" data-deck-fullscreen hidden>Full screen</button></div></header>
    <div class="s6-deck-stage">${screens}</div>
    <nav class="s6-deck-navigation" data-deck-navigation aria-label="Presentation navigation" hidden><button type="button" data-deck-prev>← Previous</button><div class="s6-deck-progress"><span data-deck-position aria-live="polite"></span><progress data-deck-progress max="${slides.length}" value="1" aria-label="Chapter progress"></progress></div><button type="button" data-deck-hide-answers>Hide answers</button><button type="button" data-deck-next>Next →</button></nav>
    <p class="s6-deck-status" data-deck-status role="status" aria-live="polite"></p>
    <aside class="s6-deck-reading-footer"><h2>Continue practising</h2><ul>${references}</ul><p>Teaching diagrams and explanations are teacher-written. Original Cambridge questions and mark schemes are labelled separately.</p></aside>
  </main>`;
}
