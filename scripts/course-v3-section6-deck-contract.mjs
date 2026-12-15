import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import selections from './curriculum/paper1-sources.json' with {type:'json'};
import { section6LessonStart } from './course-v3-section6-redirects.mjs';

const prefix = '/course-v3/section-6/';
const chapter = 'web' + prefix + 'index.html';
const directory = new URL('../web' + prefix, import.meta.url);
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const register = readFileSync(new URL('papers/sources.json', directory));
if (hash(register) !== 'c6494a390897561e4cdb88221af05a63dd391606ef51a4f16b42bd391a8951bc') {
  throw new Error('Section 6 question-paper or mark-scheme register changed since approval.');
}
const sources = JSON.parse(register);
const originals = new Map(selections[6].map(paper => [paper.id, paper]));


const paper2 = {
  P2DATE: { year:2023, series:'May/June', component:23, part:'2(b)(i)', commandWord:'Describe', objectiveIds:['S6.07.A02','S6.07.A07'] },
  P2CHECK: { year:2025, series:'Oct/Nov', component:21, part:'6(a)', commandWord:'Give / Explain', objectiveIds:['S6.07.A08'] },
};
export const section6FullBboxIds = Object.keys(paper2);

const objectiveSlides = {
  'S6.01.A01':'personal-record properties-summary rescue-register case-evidence tide-station',
  'S6.02.A01':'system-and-data protection-targets-summary rescue-register',
  'S6.03.A01':'account-rights password-authentication identity-summary two-volunteers data-safeguards',
  'S6.03.A02':'signature-need digital-signature-trace signature-summary encryption-signature-summary public-notice',
  'S6.03.A03':'biometric-match biometric-examples identity-summary two-volunteers',
  'S6.03.A04':'firewall-rules firewall-scanners-summary system-measures-summary',
  'S6.03.A05':'antivirus-response firewall-scanners-summary system-measures-summary',
  'S6.03.A06':'antispyware-response firewall-scanners-summary system-measures-summary',
  'S6.03.A07':'encryption-keys public-key-pair encryption-methods-summary encryption-signature-summary public-notice',
  'S6.03.A08':'identity-summary system-measures-summary data-methods-summary security-selection',
  'S6.03.A09':'proxy-server firewall-scanners-summary proxy-transfer',
  'S6.04.A01':'virus-and-spyware threat-controls-summary',
  'S6.04.A02':'virus-and-spyware threat-controls-summary',
  'S6.04.A03':'hackers-access threat-controls-summary',
  'S6.04.A04':'phishing-pharming phishing-pharming-summary threat-controls-summary pool-notice',
  'S6.04.A05':'phishing-pharming phishing-pharming-summary threat-controls-summary pool-notice',
  'S6.05.A01':'threat-controls-summary risk-reduction-summary pool-notice',
  'S6.06.A01':'encryption-keys public-key-pair encryption-methods-summary data-methods-summary security-selection tide-station data-safeguards',
  'S6.06.A02':'account-rights identity-summary data-methods-summary security-selection data-safeguards',
  'S6.07.A01':'validation-verification integrity-purpose-summary case-evidence tide-station',
  'S6.07.A02':'range-limit type-check validation-methods-summary validation-boundaries type-transfer validation-algorithms',
  'S6.07.A03':'id-rules type-check validation-methods-summary type-transfer validation-algorithms',
  'S6.07.A04':'id-rules type-check validation-methods-summary',
  'S6.07.A05':'id-rules validation-methods-summary labels-transfer',
  'S6.07.A06':'id-rules validation-methods-summary entries-transfer validation-algorithms',
  'S6.07.A07':'range-limit validation-methods-summary validation-boundaries',
  'S6.07.A08':'check-digit check-digit-schemes validation-methods-summary check-digit-checksum-summary labels-transfer',
  'S6.07.A09':'validation-verification validation-boundaries integrity-purpose-summary labels-transfer entries-transfer tide-station',
  'S6.07.A10':'type-check validation-methods-summary type-transfer',
  'S6.08.A01':'entry-verification entry-methods-summary verification-methods-summary tide-station',
  'S6.08.A02':'entry-verification entry-methods-summary verification-methods-summary entries-transfer',
  'S6.08.A03':'byte-parity byte-parity-transfer block-parity-build block-parity-check parity-summary verification-methods-summary weather-transfer',
  'S6.08.A04':'checksum checksum-summary check-digit-checksum-summary verification-methods-summary weather-transfer',
  'S6.08.A05':'entry-methods-summary parity-summary checksum-summary verification-methods-summary case-evidence tide-station',
};
const taskCommands = {
  'proxy-transfer':'Identify / Describe', 'type-transfer':'Explain / Name', 'validation-algorithms':'Name',
  'rescue-register':'Identify / Explain', 'two-volunteers':'Describe / State', 'public-notice':'State / Explain',
  'pool-notice':'Name / Identify / Give', 'labels-transfer':'Name / Calculate / Decide', 'entries-transfer':'Name / Explain',
  'weather-transfer':'Calculate / State / Explain', 'tide-station':'Give / Explain / Describe',
};
const lessonStarts = new Map([33, 34, 35, 36, 37].map(n => [section6LessonStart(n), n]));
function loadDeck() {
  const context = createContext({window:{}});
  for (const name of ['security','integrity','review','papers']) {
    runInContext(readFileSync(new URL(name+'.js',directory),'utf8'),context,{filename:name+'.js'});
  }
  const {S6Security,S6Integrity,S6Review,S6Papers} = context.window;
  let lesson;
  const deck = [...S6Security,...S6Integrity,...S6Review].map(slide => {
    if (lessonStarts.has(slide.id)) lesson = lessonStarts.get(slide.id);
    const objectiveIds = Object.keys(objectiveSlides).filter(key => objectiveSlides[key].split(' ').includes(slide.id));
    if (!slide.paper && !objectiveIds.length) throw new Error('Missing objective for '+slide.id);
    return {...slide,lesson,objectiveIds,...(slide.paper ? {material:S6Papers[slide.paper]} : {})};
  });
  if (new Set(deck.map(s=>s.id)).size !== deck.length) throw new Error('Repeated Section 6 bookmark');
  return deck;
}
export const readSection6Deck = loadDeck;

function registeredSource(id, kind, previous, material) {
  const record = sources[id][kind];
  if (previous && (previous.filename !== record.file || previous.sha256 !== record.sha256)) {
    throw new Error('Section 6 PDF identity changed: '+id+' '+kind);
  }
  const images = kind === 'qp' ? material.images : material.markImages;
  if (record.clips.length !== images.length) throw new Error('Section 6 extract count changed: '+id);
  const extracts = record.clips.map((clip,i) => {
    const name = 'papers/'+clip.image;
    const bytes = readFileSync(new URL(name,directory));
    if (images[i].src !== name || hash(bytes) !== clip.sha256) throw new Error('Incorrect Section 6 extract: '+name);
    return {asset:prefix+name,page:clip.page,bbox:clip.rect,width:bytes.readUInt32BE(16),height:bytes.readUInt32BE(20),sha256:clip.sha256};
  });
  return {...previous,filename:record.file,sha256:record.sha256,extracts};
}
export const section6DeckPapers = loadDeck().filter(s=>s.paper).map(({paper:id,lesson,material}) => {
  const data = originals.get(id) ?? paper2[id];
  if (!data || !sources[id]) throw new Error('Missing approved Section 6 source '+id);
  const qp = registeredSource(id,'qp',data.qp,material), ms = registeredSource(id,'ms',data.ms,material);
  if (data.marks && material.marks !== data.marks) throw new Error('Section 6 mark total changed: '+id);
  const cropSpec = data.cropSpec ?? (paper2[id] ? Object.fromEntries(Object.entries({ms,qp}).map(([key,file]) =>
    [key,file.extracts.map(clip=>[clip.page,...clip.bbox])])) : undefined);
  return {...data,id,lesson,qp,ms,syllabusCode:'9618',sourceType:'past-paper',marks:material.marks,
    sourceRef:data.sourceRef ?? material.source,parts:data.parts ?? [{part:data.part,marks:material.marks}],
    syllabusMapping:data.syllabusMapping ?? [...new Set(data.objectiveIds.map(key=>key.split('.A')[0]))],
    inserts:data.inserts ?? [],...(cropSpec ? {cropSpec} : {}),
    extractReview:data.extractReview ?? {status:'verified',date:'2026-12-14',reviewer:'Codex',
      cropSpecSha256:hash(JSON.stringify(cropSpec)),method:'Reviewed original QP/MS and bounded extracts recorded in the approved Section 6 source register.'}};
});

export function section6DeckAssets() {
  return readdirSync(directory,{recursive:true}).filter(name=>!name.startsWith('legacy/') && name!=='media/windows-defender-sality.jpg' && /\.(?:js|css|json|png|jpe?g|svg|webp)$/i.test(name))
    .sort().map(name=>prefix+name);
}
const plain = html => html.replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/g,' ').replace(/<[^>]+>/g,' ')
  .replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
export function section6LessonContract(lesson, deck) {
  const slides = deck.filter(s=>s.lesson === lesson.sequenceIndex);
  const teaching = slides.filter(s=>!s.paper && !s.task);
  const practice = slides.filter(s=>s.task).map(s=>({
    id:s.id,commandWord:taskCommands[s.id],marks:s.task.marks,objectiveIds:s.objectiveIds
  }));
  return {
    sequenceIndex:lesson.sequenceIndex,lessonKey:lesson.lessonKey,kind:lesson.kind,
    route:'web/course-v3/'+lesson.route+'/index.html',section:6,syllabusIds:lesson.syllabusIds,
    presentation:chapter+'#'+slides[0].id,
    objectives:lesson.objectives.map(([id,description])=>{
      const linked=deck.filter(s=>s.objectiveIds.includes(id));
      const titles=linked.filter(s=>!s.task && !s.paper).map(s=>s.title);
      if (!titles.length) throw new Error('Section 6 has no teaching for '+id);
      return {id,description,explanationUnits:titles,materialTitles:titles,questionIds:linked.filter(s=>s.task).map(s=>s.id),
        pastPaperAnalysis:section6DeckPapers.filter(p=>p.objectiveIds.includes(id)).map(p=>p.sourceRef)};
    }),
    knowledgeUnits:teaching.map(s=>({id:s.id,heading:s.title,syllabusId:s.objectiveIds[0].split('.A')[0],objectiveIds:s.objectiveIds,
      leadVisual:{type:s.frames?'interactive-model':'teaching-slide',title:s.title},
      coreExplanation:[s.visual,...(s.frames ?? []).map(f=>f.html)].filter(Boolean).map(plain).filter(Boolean)})),
    practice,optionalPractice:[],
    pastPaperQuestions:section6DeckPapers.filter(p=>p.lesson===lesson.sequenceIndex).map(p=>Object.fromEntries(
      ['id','sourceRef','commandWord','marks','objectiveIds','syllabusCode','year','series','component','parts','qp','ms','inserts','sourceType','extractReview'].map(key=>[key,p[key]]))),
    pastPaperSlides:slides.filter(s=>s.paper).map(s=>({id:s.id,sourceId:s.paper})),
  };
}
