import subparts from './curriculum/question-edits.json' with {type:'json'};
import { readFileSync, readdirSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import { section2LessonStart } from './course-v3-section2-redirects.mjs';

const directory = new URL('../web/course-v3/section-2/', import.meta.url);
const chapter = 'web/course-v3/section-2/index.html';

// Each row links one of the retained objective IDs to the teaching or independent
// practice a student actually sees. Cross-topic transfer tasks may span lessons.
const objectiveSlides = {
  'S2.01.A01': 'why-network network-scope-summary',
  'S2.01.A02': 'lan-wan-sites network-scope-summary',
  'S2.01.A03': 'lan-wan-sites network-scope-summary',
  'S2.02.A01': 'server-requests peer-roles service-models-summary',
  'S2.02.A02': 'peer-roles service-outage model-selection service-models-summary model-choice-transfer',
  'S2.02.A03': 'model-selection service-models-summary model-choice-transfer',
  'S2.03.A01': 'client-processing client-types-summary clients-transfer',
  'S2.03.A02': 'client-processing client-types-summary clients-transfer tide-station',
  'S2.03.A03': 'client-processing client-types-summary clients-transfer',
  'S2.04.A01': 'network-topology bus-path topology-paths-summary',
  'S2.04.A02': 'network-topology star-path topology-paths-summary',
  'S2.04.A03': 'mesh-path topology-fault-lab topology-paths-summary',
  'S2.04.A04': 'hybrid-path topology-fault-lab topology-paths-summary',
  'S2.05.A01': 'bus-path star-path mesh-path hybrid-path topology-fault-lab topology-transfer',
  'S2.05.A02': 'topology-fault-lab topology-design topology-paths-summary topology-transfer',
  'S2.05.A03': 'topology-design topology-paths-summary topology-transfer',
  'S2.06.A01': 'cloud-resources cloud-dependence cloud-comparison-summary',
  'S2.06.A02': 'cloud-deployment cloud-models-summary cloud-transfer',
  'S2.06.A03': 'cloud-dependence cloud-backup cloud-comparison-summary cloud-transfer',
  'S2.06.A04': 'cloud-deployment cloud-models-summary cloud-transfer',
  'S2.07.A01': 'wired-wireless-choice wired-wireless-summary',
  'S2.08.A01': 'signal-carriers copper-and-fibre transmission-media-summary',
  'S2.08.A02': 'signal-carriers copper-and-fibre transmission-media-summary',
  'S2.08.A03': 'radio-wifi transmission-media-summary',
  'S2.08.A04': 'microwave-link transmission-media-summary hospital-link-transfer',
  'S2.08.A05': 'satellite-relay transmission-media-summary tide-station',
  'S2.08.A06': 'transmission-media-summary wired-wireless-choice hospital-link-transfer tide-station',
  'S2.09.A01': 'switch-draw switch-learning lan-hardware-summary',
  'S2.09.A02': 'network-interfaces wireless-interface lan-hardware-summary',
  'S2.09.A03': 'wireless-access-point switch-draw lan-hardware-summary',
  'S2.09.A04': 'bridge-hardware bridge-repeater repeater-hardware repeater-signal lan-hardware-summary segment-transfer',
  'S2.10.A01': 'router-hardware router-next-hop lan-hardware-summary',
  'S2.10.A02': 'switch-learning router-next-hop lan-hardware-summary',
  'S2.11.A01': 'ethernet-frame ethernet-modes ethernet-summary studio-traffic',
  'S2.11.A02': 'collision-sequence collision-lab ethernet-summary studio-traffic',
  'S2.11.A03': 'collision-sequence collision-lab ethernet-summary studio-traffic',
  'S2.12.A01': 'bit-streaming real-time-chain streaming-methods-summary',
  'S2.12.A02': 'live-and-recorded real-time-chain streaming-methods-summary tide-station',
  'S2.12.A03': 'video-bit-rate buffer-balance stream-rates-summary commentary-transfer',
  'S2.12.A04': 'bit-streaming buffer-balance stream-buffer-lab',
  'S2.12.A05': 'buffer-balance stream-buffer-lab stream-rates-summary commentary-transfer',
  'S2.12.A06': 'stream-buffer-lab stream-rates-summary commentary-transfer',
  'S2.13.A01': 'internet-and-web internet-web-summary service-evidence',
  'S2.13.A02': 'internet-and-web internet-web-summary service-evidence',
  'S2.13.A03': 'internet-and-web internet-web-summary service-evidence',
  'S2.14.A01': 'modem-pstn fixed-access-summary',
  'S2.14.A02': 'pstn-circuit dedicated-lines fixed-access-summary',
  'S2.14.A03': 'dedicated-lines dedicated-line-capacity fixed-access-summary festival-access',
  'S2.14.A04': 'cell-phone-network cell-access-summary festival-access',
  'S2.14.A05': 'dedicated-line-capacity cell-access-summary festival-access',
  'S2.15.A01': 'ipv4-format ip-format-summary',
  'S2.15.A02': 'ipv6-format ip-format-summary',
  'S2.15.A03': 'ip-interface ip-format-summary',
  'S2.15.A04': 'subnet-prefix subnet-next-hop why-subnet subnet-summary clinic-addresses',
  'S2.15.A05': 'public-private-ip address-types-summary clinic-addresses',
  'S2.15.A06': 'static-dynamic-ip address-types-summary clinic-addresses',
  'S2.16.A01': 'url-parts url-dns-summary resource-transfer',
  'S2.16.A02': 'dns-resolution dns-cache-lab url-dns-summary resource-transfer tide-station',
  'S2.16.A03': 'dns-resolution dns-cache-lab url-dns-summary resource-transfer tide-station',
};

const taskCommands = {
  'model-choice-transfer': 'Recommend / Justify', 'clients-transfer': 'Classify / Explain',
  'topology-transfer': 'Draw / Justify', 'cloud-transfer': 'Classify / Explain',
  'hospital-link-transfer': 'Choose / Justify / Explain', 'segment-transfer': 'Name / Explain',
  'studio-traffic': 'Explain', 'commentary-transfer': 'Calculate / Explain',
  'service-evidence': 'Evaluate', 'festival-access': 'Choose / Explain / Predict',
  'clinic-addresses': 'State / Justify / Explain', 'resource-transfer': 'Explain / Predict',
  'tide-station': 'Choose / Justify / Specify / Explain',
};

// The eight compatibility lessons split across seven numbered units in the deck:
// the LAN hardware pages and Ethernet share lesson 11.
export function readSection2Deck() {
  const window = {};
  const context = createContext({ window });
  for (const filename of ['models.js', 'papers.js', 'networks-diagrams.js', 'networks.js',
    'hardware-photos.js', 'transport-diagrams.js', 'transport.js', 'internet.js']) {
    const file = new URL(filename, directory);
    runInContext(readFileSync(file, 'utf8'), context, { filename: file.pathname });
  }
  const slides = [...window.NetworkSlides, ...window.TransportSlides, ...window.InternetSlides];
  const starts = new Map(Array.from({ length: 8 }, (_, index) => [section2LessonStart(7 + index), 7 + index]));
  const byId = new Map(slides.map(slide => [slide.id, slide]));
  if (byId.size !== slides.length) throw new Error('Repeated Section 2 slide bookmark');
  let owner;
  for (const slide of slides) {
    owner = starts.get(slide.id) ?? owner;
    if (!owner) throw new Error('No Section 2 lesson owns slide ' + slide.id);
    slide.lesson = owner;
  }
  for (const [id, anchors] of Object.entries(objectiveSlides)) {
    for (const anchor of anchors.split(' ')) {
      const slide = byId.get(anchor);
      if (!slide) throw new Error(`Unknown Section 2 bookmark ${anchor} for ${id}`);
      (slide.objectiveIds ??= []).push(id);
    }
  }
  return slides;
}

export function section2DeckAssets() {
  const entry = readFileSync(new URL('index.html', directory), 'utf8');
  const files = Array.from(entry.matchAll(/<(?:script\b[^>]*\bsrc|link\b[^>]*\bhref)="([\w.-]+\.(?:js|css))"/g), match => match[1]);
  for (const folder of ['media', 'papers']) {
    for (const name of readdirSync(new URL(folder + '/', directory))) {
      if (/\.(?:png|webp|jpg)$/i.test(name)) files.push(folder + '/' + name);
    }
  }
  return files.map(name => '/course-v3/section-2/' + name);
}

function coreExplanation(slide) {
  const notes = [...(slide.lines ?? []), ...(slide.frames ?? []).map(f => f.note).filter(Boolean)];
  if (notes.length) return notes;
  const plain = html => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return [slide.visual, ...(slide.frames ?? []).map(frame => frame.html)].filter(Boolean).map(plain).filter(Boolean);
}

export function section2LessonContract(lesson, deck) {
  const slides = deck.filter(slide => slide.lesson === lesson.sequenceIndex);
  const teaching = slides.filter(slide => !slide.paper && !slide.task);
  const paperSlides = slides.filter(slide => slide.paper);
  const papers = lesson.pastPaperQuestions;
  const sourceId = id => ['E020A', 'E020B', 'E020D'].includes(id) ? 'E020' : id;
  const paperIds = [...new Set(paperSlides.map(slide => sourceId(slide.paper)))];
  if (papers.length !== paperIds.length || papers.some(paper => !paperIds.includes(paper.id))) {
    throw new Error('Section 2 slides and official source records disagree on ' + lesson.lessonKey);
  }
  const practice = slides.filter(slide => slide.task).map(slide => {
    if (!slide.objectiveIds?.length || !taskCommands[slide.id]) throw new Error('Unmapped Section 2 task: ' + slide.id);
    return { id: slide.id, commandWord: taskCommands[slide.id], marks: slide.task.marks, objectiveIds: slide.objectiveIds };
  });
  return {
    sequenceIndex: lesson.sequenceIndex, lessonKey: lesson.lessonKey, kind: lesson.kind,
    route: `web/course-v3/${lesson.route}/index.html`, section: 2, syllabusIds: lesson.syllabusIds,
    presentation: chapter + '#' + section2LessonStart(lesson.sequenceIndex),
    objectives: lesson.objectives.map(([id, description]) => {
      const titles = teaching.filter(slide => slide.objectiveIds?.includes(id)).map(slide => slide.title);
      if (!titles.length) throw new Error('No Section 2 teaching page for ' + id);
      return { id, description, explanationUnits: titles, materialTitles: titles,
        questionIds: practice.filter(task => task.objectiveIds.includes(id)).map(task => task.id),
        pastPaperAnalysis: papers.filter(paper => paper.objectiveIds.includes(id)).map(paper => paper.sourceRef),
      };
    }),
    knowledgeUnits: teaching.map(slide => {
      if (!slide.objectiveIds?.length) throw new Error('Unmapped Section 2 teaching slide: ' + slide.id);
      return { id: slide.id, heading: slide.title, syllabusId: slide.objectiveIds[0].split('.A')[0],
        objectiveIds: slide.objectiveIds, leadVisual: { type: slide.mount ? 'interactive-model' : 'teaching-slide', title: slide.title },
        coreExplanation: coreExplanation(slide),
      };
    }),
    practice, optionalPractice: [],
    pastPaperQuestions: paperIds.map(id => {
      const { sourceRef, commandWord, marks, objectiveIds, syllabusCode, year, series, component, parts, qp, ms, inserts, sourceType, extractReview } = papers.find(paper => paper.id === id);
      return { id, sourceRef, commandWord, marks, objectiveIds, syllabusCode, year, series, component, parts, qp, ms, inserts, sourceType, extractReview };
    }),
    pastPaperSlides: paperSlides.map(slide => ({ id: slide.id, sourceId: sourceId(slide.paper), ...subparts[slide.paper] })),
  };
}
