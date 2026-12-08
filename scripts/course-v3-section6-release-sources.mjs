// Read-only release evidence: use the original review records, never reapprove
// crops while packaging. The older global manifest covers the base selections;
// the chapter's additional selections carry their own reviewed geometry.
import { readFileSync, realpathSync } from 'node:fs';
import { resolve, relative, dirname, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { section6ExtraPapers } from './course-v3-section6-extra-papers.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const web = realpathSync(resolve(root, 'web'));
const read = name => JSON.parse(readFileSync(resolve(root, name), 'utf8'));
const digest = value => createHash('sha256').update(value).digest('hex');
const canonical = value => Array.isArray(value) ? value.map(canonical) : value && typeof value === 'object'
  ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).map(([key, item]) => [key, canonical(item)])) : value;
const same = (a, b) => JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));

export function section6ReleaseSources(contract = read('scripts/course-v3-contract.json')) {
  const base = read('scripts/past-paper-source-manifest.json').questions;
  const specs = read('scripts/past-paper-extracts.json');
  const authorSources = new Map([...base, ...section6ExtraPapers].map(question => [question.id, question]));
  const lessons = contract.lessons.filter(lesson => lesson.section === 6);
  if (lessons.length !== 5 || ![33, 34, 35, 36, 37].every(page => lessons.some(lesson => lesson.sequenceIndex === page))) throw new Error('The S6 release requires all five stable lessons.');
  const selected = new Map();
  const fields = ['sourceType', 'syllabusCode', 'year', 'series', 'component', 'parts', 'marks', 'qp', 'ms', 'inserts', 'extractReview'];
  for (const lesson of lessons) for (const question of lesson.pastPaperQuestions) {
    const source = authorSources.get(question.id);
    if (!source) throw new Error(`Unknown S6 release source: ${question.id}`);
    for (const field of fields) if (!same(question[field], source[field])) throw new Error(`S6 contract/source mismatch: ${question.id} ${field}`);
    selected.set(question.id, source);
  }
  const expected = ['E045', 'E046', 'E047', 'E048', 'E049', 'E050', ...section6ExtraPapers.map(question => question.id)];
  if (!same([...selected.keys()].sort(), expected.sort())) throw new Error('The S6 release must preserve all current base and additional questions.');
  const questions = [...selected.values()].sort((a, b) => a.id.localeCompare(b.id)).map(source => {
    const cropSpec = source.cropSpec ?? Object.fromEntries(['insert', 'ms', 'qp'].filter(key => key in specs[source.id]).map(key => [key, specs[source.id][key]]));
    if (source.sourceType !== 'past-paper' || source.extractReview?.status !== 'verified') throw new Error(`Unverified S6 source: ${source.id}`);
    if (digest(JSON.stringify(canonical(cropSpec))) !== source.extractReview.cropSpecSha256) throw new Error(`Crop changed since S6 visual review: ${source.id}`);
    if (source.parts.reduce((sum, part) => sum + part.marks, 0) !== source.marks) throw new Error(`Inconsistent S6 marks: ${source.id}`);
    for (const kind of ['qp', 'ms']) {
      const extracts = source[kind]?.extracts;
      if (!extracts?.length || extracts.length !== cropSpec[kind]?.length) throw new Error(`Missing official ${kind} content: ${source.id}`);
      extracts.forEach((extract, index) => {
        const [page, top, bottom, left, right] = cropSpec[kind][index];
        if (extract.page !== page || extract.bbox[1] !== top || extract.bbox[3] !== bottom ||
          (left !== undefined && extract.bbox[0] !== left) || (right !== undefined && extract.bbox[2] !== right)) throw new Error(`S6 crop geometry mismatch: ${source.id} ${kind}`);
      });
    }
    if ((source.inserts ?? []).length !== (cropSpec.insert ?? []).length) throw new Error(`Missing S6 insert: ${source.id}`);
    for (const extract of [...source.qp.extracts, ...source.ms.extracts, ...(source.inserts ?? [])]) {
      if (!extract.asset.startsWith('/assets/')) throw new Error(`Unsafe S6 extract path: ${extract.asset}`);
      const path = realpathSync(resolve(web, '.' + extract.asset));
      const local = relative(web, path);
      if (local.startsWith('..' + sep) || local === '..' || resolve(web, local) !== path) throw new Error(`S6 extract leaves web: ${extract.asset}`);
      const bytes = readFileSync(path);
      if (digest(bytes) !== extract.sha256) throw new Error(`Changed official S6 extract: ${extract.asset}`);
      if (bytes.length < 24 || bytes.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a' || bytes.readUInt32BE(16) !== extract.width || bytes.readUInt32BE(20) !== extract.height) throw new Error(`Invalid S6 extract dimensions: ${extract.asset}`);
    }
    return { id: source.id, ...Object.fromEntries(fields.map(field => [field, source[field]])), cropSpec };
  });
  return { schemaVersion: 1, scope: 'Section 6 only', lessons: lessons.map(lesson => ({ sequenceIndex: lesson.sequenceIndex, route: lesson.route })), questions };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) process.stdout.write(JSON.stringify(section6ReleaseSources()));
