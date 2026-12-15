import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import selections from './curriculum/paper1-sources.json' with {type:'json'};

const directory = '/course-v3/section-5/papers/';
const sources = JSON.parse(readFileSync(new URL('../web' + directory + 'sources.json', import.meta.url), 'utf8'));
const digest = obj => createHash('sha256').update(JSON.stringify(obj)).digest('hex');
if (digest(sources) !== '4cf444a006a7477e3c249542d9717f0bdf457cfb5f216296ab6bf7e21953c930') {
  throw new Error('Software paper sources changed since review');
}
const lessonPapers = {
  28: ['E039', 'E5D01'],
  29: ['E5C01', 'E5D03', 'S5R1', 'S5R4', 'E040', 'S5R2'],
  30: ['E5D04'],
  31: ['E043', 'E5D05'],
  32: ['E5D06', 'E044', 'S5R3'],
};
const additions = {
  S5R1: ['8(b)(ii)', 2, 'Identify', ['S5.02.A04', 'S5.02.A06']],
  S5R2: ['1(a)', 3, 'State', ['S5.03.A03']],
  S5R3: ['1(b)', 3, 'Explain', ['S5.07.A05', 'S5.07.A06', 'S5.07.A07', 'S5.07.A08']],
  S5R4: ['1(c)', 1, 'State', ['S5.03.A02']],
};
export const section5FullBboxIds = Object.keys(additions);
const retained = new Map(selections[5].map(paper => [paper.id, paper]));

function newSelection(id, source) {
  const [part, marks, commandWord, objectiveIds] = additions[id];
  const [, shortYear, variant] = /^9618_w(\d{2})_qp_(\d{2})\.pdf$/.exec(source.qp.file);
  const year = 2000 + Number(shortYear);
  const component = Number(variant);
  const cropSpec = Object.fromEntries(['ms', 'qp'].map(kind => [kind, source[kind].clips.map(clip => [clip.page, ...clip.rect])]));
  return {
    id, year, series: 'Oct/Nov', component, parts: [{ part, marks }], marks, commandWord, objectiveIds,
    sourceType: 'past-paper', syllabusCode: '9618', inserts: [],
    syllabusMapping: [...new Set(objectiveIds.map(key => key.split('.A')[0]))],
    sourceRef: `Cambridge 9618/${component} · October/November ${year} · ${part}`,
    cropSpec, extractReview: {
      status: 'verified', date: '2026-12-14', reviewer: 'Codex', cropSpecSha256: digest(cropSpec),
      method: 'Approved Section 5 Software source review. Original QP and MS hashes, page numbers, four crop edges and PNG hashes are recorded in the chapter register.',
    },
  };
}

function deckSource(source, previous) {
  if (previous && (previous.filename !== source.file || previous.sha256 !== source.sha256)) {
    throw new Error('Software original PDF identity changed: ' + source.file);
  }
  return { ...previous, filename: source.file, sha256: source.sha256, extracts: source.clips.map(clip => {
    const asset = directory + clip.image;
    const bytes = readFileSync(new URL('../web' + asset, import.meta.url));
    return { asset, page: clip.page, bbox: clip.rect, width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20), sha256: clip.sha256 };
  }) };
}

export const section5DeckPapers = Object.entries(lessonPapers).flatMap(([lesson, ids]) => ids.map(id => {
  const source = sources[id];
  const paper = retained.get(id) ?? newSelection(id, source);
  return {
    ...paper, lesson: Number(lesson),
    qp: deckSource(source.qp, paper.qp), ms: deckSource(source.ms, paper.ms),
  };
}));
