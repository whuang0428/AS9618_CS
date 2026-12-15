import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import selections from './curriculum/paper1-sources.json' with {type:'json'};

const directory = '/course-v3/section-4/';
const sources = JSON.parse(readFileSync(new URL('../web' + directory + 'papers/sources.json', import.meta.url), 'utf8'));
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
// Pin the reviewed register, including the original PDFs, all four crop edges
// and the PNG hashes. The release validator independently reads each image.
if (digest(sources) !== '6d6805e17c8d19c6eaf039ea846abdd9490f84539bc29f4f68b17258f1617cac') {
  throw new Error('Processor paper sources changed since review');
}

const lessonPapers = {
  21: ['E029', 'E4C02', 'E4P02', 'E4P01', 'E4P03', 'E4P09', 'E4C01', 'E4P11'],
  22: ['E031', 'E4C03', 'E4C04', 'E4C05', 'E4C06', 'E030'],
  23: ['E032', 'E033', 'E4P10'],
  24: ['E4C07', 'E4C08', 'E034'],
  25: ['E035'],
  26: ['E4P04', 'E4D01', 'E4P08', 'E036'],
  27: ['E4D02', 'E4D03', 'E4P05', 'E037', 'E038', 'E4P06', 'E4P07'],
};
const additions = {
  E4P01: ['Describe', ['S4.03.A01']],
  E4P02: ['Describe', ['S4.02.A08']],
  E4P03: ['Identify', ['S4.04.A01']],
  E4P04: ['State', ['S4.14.A01', 'S4.14.A02']],
  E4P05: ['Show', ['S4.15.A01', 'S4.15.A03', 'S4.15.A04']],
  E4P06: ['Write', ['S4.15.A05', 'S4.15.A06', 'S4.15.A11']],
  E4P07: ['Write', ['S4.15.A05', 'S4.15.A06', 'S4.15.A07', 'S4.15.A11']],
  E4P08: ['Give', ['S4.12.A01', 'S4.12.A03', 'S4.12.A04']],
  E4P09: ['Explain', ['S4.03.A01']],
  E4P10: ['Write', ['S4.07.A01', 'S4.07.A02']],
  E4P11: ['Describe', ['S4.04.A01']],
};
export const section4FullBboxIds = Object.keys(additions);
const retained = new Map(selections[4].map(paper => [paper.id, paper]));

function newSelection(id, source) {
  const [commandWord, objectiveIds] = additions[id];
  const { year, series, component, part, marks } = source;
  const season = series === 'Oct/Nov' ? 'October/November' : series;
  const cropSpec = Object.fromEntries(['ms', 'qp'].map(kind => [
    kind, source[kind].extracts.map(extract => [extract.page, ...extract.bbox]),
  ]));
  return {
    id, year, series, component, parts: [{ part, marks }], marks, commandWord, objectiveIds,
    sourceType: 'past-paper', syllabusCode: '9618', inserts: [],
    syllabusMapping: [...new Set(objectiveIds.map(key => key.split('.A')[0]))],
    sourceRef: `Cambridge 9618/${component} · ${season} ${year} · ${part}`,
    cropSpec, extractReview: {
      status: 'verified', date: '2026-12-14', reviewer: 'Codex', cropSpecSha256: digest(cropSpec),
      method: 'Approved Processor Fundamentals source review. Rechecked local original PDF hashes, extract dimensions and image hashes against the chapter register.',
    },
  };
}

function deckExtracts(source, previous) {
  // Keep the original archive path when the older register records one.
  return { ...previous, ...source, extracts: source.extracts.map(extract => ({ ...extract, asset: directory + extract.asset })) };
}

export const section4DeckPapers = Object.entries(lessonPapers).flatMap(([lesson, ids]) => ids.map(id => {
  const source = sources[id];
  const paper = retained.get(id) ?? newSelection(id, source);
  return {
    ...paper, lesson: Number(lesson),
    commandWord: id === 'E4C05' ? 'Identify / Explain' : paper.commandWord,
    qp: deckExtracts(source.qp, paper.qp), ms: deckExtracts(source.ms, paper.ms),
  };
}));
