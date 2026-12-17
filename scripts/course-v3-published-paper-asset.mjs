import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { posix } from 'node:path';

// The three replaced Software questions still have review records and archive tests.
const retiredSoftwareQuestions = new Set(['E041', 'E042', 'E5D02']);
// Section 7 publishes the separately reviewed parts of these two parent records.
const splitEthicsQuestions = new Set(['E054', 'E7D03']);

export function publishedPaperAsset(section, questionId, asset) {
  if (section === 5 && retiredSoftwareQuestions.has(questionId)) return null;
  if (section === 7 && splitEthicsQuestions.has(questionId)) return null;
  // The database checkpoint publishes E061B and E061C separately. The full review E065 belongs to lesson 048.
  if (section === 8 && questionId === 'E061') return null;
  if (section === 93) return '/course-v3/lesson-093/papers/' + posix.basename(asset);
  if (section === 9 && questionId === 'E086') section = 11;
  if (section >= 1 && section <= 12) return '/course-v3/section-' + section + '/papers/' + posix.basename(asset);
  return asset;
}

export function verifyPublishedPaperImage(section, questionId, extract) {
  if (!/^[a-f0-9]{64}$/.test(extract.sha256) || !Number.isInteger(extract.width) || extract.width < 1 ||
      !Number.isInteger(extract.height) || extract.height < 1) throw Error('Invalid crop record: ' + extract.asset);
  const asset = publishedPaperAsset(section, questionId, extract.asset);
  if (asset === null) return;
  const bytes = readFileSync(new URL('../web' + asset, import.meta.url));
  if (createHash('sha256').update(bytes).digest('hex') !== extract.sha256) throw Error('Official extract changed: ' + asset);
  if (bytes.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a' ||
      bytes.readUInt32BE(16) !== extract.width || bytes.readUInt32BE(20) !== extract.height) throw Error('Invalid crop dimensions or format: ' + asset);
}
