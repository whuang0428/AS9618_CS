import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { section7CoreMaterials } from './course-v3-section7-materials.mjs';
import { section7ProfessionalTranslations, renderSection7ProfessionalTranslations } from './course-v3-section7-translations.mjs';
import { findElements, inspectEvidenceHtml } from './course-v3-pedagogy-audit.mjs';

const key = value => value.replace(/\s+/gu, '');
const dictionary = new Map(Object.entries(section7ProfessionalTranslations).map(([english, chinese]) => [key(english), chinese]));
const materials = section7CoreMaterials['7.1.1'].filter(material => !material.paperId);

test('all six authored professional-body materials have Chinese support for every teaching paragraph, diagram step and table cell', () => {
  assert.equal(materials.length, 6);
  const translatedTags = new Set(['p', 'li', 'th', 'td', 'caption', 'figcaption', 'h4', 'span', 'small']);
  let count = 0;
  for (const material of materials) {
    // Source notes are citations, not teacher-authored explanations.
    const html = material.html.replace(/<aside class="s7-source-note"[\s\S]*?<\/aside>/g, '');
    const nodes = findElements(html, node => translatedTags.has(node.tag));
    assert.ok(nodes.length, material.id);
    for (const node of nodes) {
      const english = inspectEvidenceHtml(node.html).text;
      const chinese = dictionary.get(key(english));
      assert.ok(chinese && /[\u3400-\u9fff]/u.test(chinese), `${material.id}: ${english}`);
      count++;
    }
  }
  assert.ok(count >= 70, 'Coverage must include the diagrams and table cells, not just prose paragraphs.');
});

test('Chinese check prompts and answers remain separate, with the original answers inside closed disclosures', () => {
  const checks = materials.flatMap(material => findElements(material.html, node => node.tag === 'details' && node.attrs.class === 's7-choice'));
  assert.equal(checks.length, 2);
  for (const answer of checks) {
    assert.ok(!Object.hasOwn(answer.attrs, 'open'));
    const paragraphs = findElements(answer.html, node => node.tag === 'p');
    assert.equal(paragraphs.length, 1);
    assert.ok(dictionary.has(key(inspectEvidenceHtml(paragraphs[0].html).text)));
  }
  const prompt = section7ProfessionalTranslations['Does IEEE membership prove that a programmer’s software is safe?'];
  assert.ok(prompt.endsWith('？'));
  assert.ok(!prompt.includes('不能') && !prompt.includes('测试和审查'), 'The question tooltip must not reveal its answer.');
});

test('inline translation data round-trips without executing HTML or adding network dependencies', () => {
  const html = renderSection7ProfessionalTranslations();
  assert.match(html, /^<script type="application\/json" data-s7-translations>/);
  assert.equal((html.match(/<\/script>/g) ?? []).length, 1);
  const json = html.slice(html.indexOf('>') + 1, html.lastIndexOf('</script>'));
  assert.deepEqual(JSON.parse(json), section7ProfessionalTranslations);
  assert.ok(!json.includes('<'));
});

test('translation controller makes no changes when the professional-body topic or its data is absent', () => {
  const script = readFileSync(new URL('./course-v3-section7-translations.js', import.meta.url), 'utf8');
  for (const present of [false, true]) {
    const root = { querySelector: selector => selector === '#s7-1-1' && present ? {} : null };
    const document = { querySelector: selector => selector === '[data-s7-classroom]' ? root : null };
    assert.doesNotThrow(() => runInNewContext(script, { document }));
  }
});
