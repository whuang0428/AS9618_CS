import { createHash } from 'node:crypto';
import { readFileSync, realpathSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

const web = realpathSync(fileURLToPath(new URL('../web', import.meta.url)));
const digest = value => createHash('sha256').update(value).digest('hex');
const kinds = ['insert', 'ms', 'qp'];
const provenanceFields = ['sourceType', 'syllabusCode', 'year', 'series', 'component', 'parts', 'marks', 'qp', 'ms', 'inserts', 'extractReview'];
const metadataFields = ['lesson', 'syllabusMapping', 'originalReview', 'parentId'];
const extractsFor = (source, kind) => (kind === 'insert' ? source.inserts : source[kind]?.extracts) ?? [];

export const readReleaseJson = file => JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8'));

function extractSpec(extract, kind, fullBbox) {
  if (fullBbox) return [extract.page, ...extract.bbox];
  const span = [extract.page, extract.bbox[1], extract.bbox[3]];
  return kind === 'insert' ? [extract.filename, ...span] : span;
}

function verifyExtract(extract, kind, spec, fullBbox) {
  const span = extractSpec(extract, kind, fullBbox);
  // Some review records specify horizontal bounds after the page/vertical span.
  const region = fullBbox || span.length === spec.length ? span : [...span, extract.bbox[0], extract.bbox[2]];
  if (!isDeepStrictEqual(spec, region)) throw new Error(`Crop geometry mismatch: ${extract.asset}`);
  if (!extract.asset.startsWith('/assets/')) throw new Error(`Unsafe extract path: ${extract.asset}`);
  const path = realpathSync(resolve(web, '.' + extract.asset));
  if (!path.startsWith(web + sep)) throw new Error(`Extract leaves web: ${extract.asset}`);
  const bytes = readFileSync(path);
  if (digest(bytes) !== extract.sha256) throw new Error(`Changed official extract: ${extract.asset}`);
  if (bytes.length < 24 || bytes.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a' ||
      bytes.readUInt32BE(16) !== extract.width || bytes.readUInt32BE(20) !== extract.height) {
    throw new Error(`Invalid extract dimensions: ${extract.asset}`);
  }
}

export function verifiedReleaseQuestions(lessons, sources, { scope, missingSelection, legacySpecs, fullBboxIds = new Set() }) {
  const registered = new Map(sources.map(source => [source.id, source]));
  if (registered.size !== sources.length) throw new Error(`Duplicate ${scope} source IDs`);
  const selected = new Set();
  for (const { pastPaperQuestions } of lessons) for (const question of pastPaperQuestions) {
    const source = registered.get(question.id);
    if (!source) throw new Error(`Unknown ${scope} release source: ${question.id}`);
    for (const field of provenanceFields) if (!isDeepStrictEqual(question[field], source[field])) {
      throw new Error(`${scope} contract/source mismatch: ${question.id} ${field}`);
    }
    selected.add(question.id);
  }
  if (selected.size !== registered.size) {
    const omitted = [...registered.keys()].filter(id => !selected.has(id));
    throw new Error(`${missingSelection} Missing: ${omitted.join(', ')}`);
  }

  return sources.toSorted((a, b) => a.id.localeCompare(b.id)).map(source => {
    const fullBbox = fullBboxIds.has(source.id);
    const recordedSpec = source.cropSpec ?? legacySpecs[source.id];
    // Older S3 and S10 reviews store the recorded geometry in each extract.
    let cropSpec = Object.fromEntries(kinds.flatMap(kind => {
      const extracts = extractsFor(source, kind);
      const regions = recordedSpec?.[kind] ?? (recordedSpec ? [] : extracts.map(extract => extractSpec(extract, kind, fullBbox)));
      return regions.length ? [[kind, regions]] : [];
    }));
    if (source.sourceType !== 'past-paper' || source.extractReview?.status !== 'verified') {
      throw new Error(`Unverified ${scope} source: ${source.id}`);
    }
    // Earlier reviews can hash their stored key order rather than sorted keys.
    if (isDeepStrictEqual(cropSpec, source.cropSpec) && digest(JSON.stringify(source.cropSpec)) === source.extractReview.cropSpecSha256) {
      cropSpec = source.cropSpec;
    }
    if (digest(JSON.stringify(cropSpec)) !== source.extractReview.cropSpecSha256) {
      throw new Error(`Crop changed since ${scope} visual review: ${source.id}`);
    }
    if (source.parts.reduce((sum, part) => sum + part.marks, 0) !== source.marks) throw new Error(`Inconsistent marks: ${source.id}`);
    for (const kind of kinds) {
      const extracts = extractsFor(source, kind);
      const regions = cropSpec[kind] ?? [];
      if ((kind !== 'insert' && !extracts.length) || extracts.length !== regions.length) {
        throw new Error(`Missing official ${kind} content: ${source.id}`);
      }
      extracts.forEach((extract, index) => verifyExtract(extract, kind, regions[index], fullBbox));
    }
    return { id: source.id, ...Object.fromEntries([...provenanceFields, ...metadataFields].filter(field => field in source).map(field => [field, source[field]])), cropSpec };
  });
}
