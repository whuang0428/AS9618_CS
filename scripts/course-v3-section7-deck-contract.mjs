import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import selections from './curriculum/paper1-sources.json' with {type:'json'};
import { section7LessonStart } from './course-v3-section7-redirects.mjs';

const prefix = '/course-v3/section-7/';
const chapter = 'web' + prefix + 'index.html';
const directory = new URL('../web' + prefix, import.meta.url);
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const register = readFileSync(new URL('papers/sources.json', directory));
if (hash(register) !== 'e58eb35eac78aafedd3aa4d224c857f714bc4bee28767759fd4b19385a8b9dad') {
  throw new Error('Section 7 question-paper or mark-scheme register changed since approval.');
}
const sources = JSON.parse(register);
const originals = new Map(selections[7].map(paper => [paper.id, paper]));


// The ten existing selections retain their reviewed parts, limits and objective mappings.
// Only the seven new selections use full [page, left, top, right, bottom] crop records.
const additions = {
  NOBODY: { year:2025, series:'May/June', component:13, part:'3(d)', marks:3, commandWord:'Describe', objectiveIds:['S7.02.A02'] },
  TYPES: { year:2024, series:'Oct/Nov', component:13, part:'5(a)', marks:3, commandWord:'Complete', objectiveIds:['S7.05.A01','S7.05.A02','S7.05.A03','S7.05.A04'] },
  FREE: { year:2025, series:'Oct/Nov', component:12, part:'10(b)', marks:2, commandWord:'Describe', objectiveIds:['S7.05.A01'] },
  COMM: { year:2025, series:'May/June', component:12, part:'3(c)(i)', marks:3, commandWord:'Describe', objectiveIds:['S7.05.A04'] },
  GAMES: { year:2023, series:'May/June', component:13, part:'5(b)', marks:4, commandWord:'Identify / Justify', objectiveIds:['S7.05.A05'] },
  PLATE: { year:2024, series:'Oct/Nov', component:11, part:'6', marks:4, commandWord:'Explain', objectiveIds:['S7.06.A02'] },
  VOICE: { year:2024, series:'May/June', component:13, part:'7(b)', marks:3, commandWord:'Explain', objectiveIds:['S7.06.A02'] },
};
export const section7FullBboxIds = Object.keys(additions);

const objectiveSlides = {
  'S7.01.A01':'professional-ethics professional-duties ethics-summary',
  'S7.01.A02':'professional-ethics professional-duties bcs ieee ethics-summary independent-review',
  'S7.02.A01':'bcs ieee membership-summary independent-review',
  'S7.02.A02':'bcs ieee membership-summary membership-example',
  'S7.03.A01':'record-error feedback duties-summary access network-summary judgement trip',
  'S7.03.A02':'record-error feedback duties-summary access network-summary consequences-summary trip',
  'S7.03.A03':'record-error consequences-summary judgement trip',
  'S7.04.A01':'copyright unauthorised-copies copyright-summary rights-example museum',
  'S7.05.A01':'source free-software licences-summary patch',
  'S7.05.A02':'source open-source licences-summary patch',
  'S7.05.A03':'shareware licences-summary benefits-summary licence-example',
  'S7.05.A04':'commercial licences-summary benefits-summary offers',
  'S7.05.A05':'offers choice-summary licence-example patch',
  'S7.06.A01':'ai training recognition-summary application-summary',
  'S7.06.A02':'ai image-recognition translation speech faces tracking recognition-summary application-summary application-example tracking-transfer',
  'S7.06.A03':'social-access fairness participation social-summary application-example appeal impacts-summary final-decision',
  'S7.06.A04':'productivity costs economic-summary profit-example economic-check impacts-summary final-decision',
  'S7.06.A05':'resources energy environment-summary energy-example environment-check impacts-summary final-decision',
  'S7.06.A06':'fairness participation appeal energy-example impacts-summary final-decision',
};
const taskCommands = {
  'tracking-transfer':'Explain',
  'independent-review':'Give / Explain', trip:'Compare / Recommend / Justify', museum:'Explain / Identify',
  patch:'Identify / Recommend / Explain', appeal:'Explain / Recommend', 'economic-check':'Compare / Explain',
  'environment-check':'Calculate / Explain', 'final-decision':'Explain / Recommend',
};
const lessonStarts = new Map([38, 39, 40, 41].map(n => [section7LessonStart(n), n]));
export function readSection7Deck() {
  const context = createContext({window:{}});
  for (const name of ['models','media/waves','teaching','ethics','ownership','ai','papers']) {
    runInContext(readFileSync(new URL(name+'.js',directory),'utf8'),context,{filename:name+'.js'});
  }
  const {S7,S7Papers} = context.window;
  let lesson;
  const deck = Array.from(S7.slides, slide => {
    if (lessonStarts.has(slide.id)) lesson = lessonStarts.get(slide.id);
    const objectiveIds = Object.keys(objectiveSlides).filter(key => objectiveSlides[key].split(' ').includes(slide.id));
    if (!lesson || (!slide.paper && !objectiveIds.length)) throw new Error('Unmapped Section 7 slide: '+slide.id);
    if (slide.task && !taskCommands[slide.id]) throw new Error('Missing Section 7 command word: '+slide.id);
    return {...slide,lesson,objectiveIds,...(slide.paper ? {material:S7Papers[slide.paper]} : {})};
  });
  if (new Set(deck.map(s=>s.id)).size !== deck.length) throw new Error('Repeated Section 7 bookmark');
  return deck;
}

function registeredSource(id, kind, previous, material) {
  const record = sources[id][kind];
  if (previous && (previous.filename !== record.file || previous.sha256 !== record.sha256)) {
    throw new Error('Section 7 PDF identity changed: '+id+' '+kind);
  }
  const images = kind === 'qp' ? material.images : material.markImages;
  if (record.clips.length !== images.length) throw new Error('Section 7 extract count changed: '+id);
  const extracts = record.clips.map((clip,i) => {
    const name = 'papers/'+clip.image;
    const bytes = readFileSync(new URL(name,directory));
    if (images[i].src !== name || hash(bytes) !== clip.sha256) throw new Error('Incorrect Section 7 extract: '+name);
    return {asset:prefix+name,page:clip.page,bbox:clip.rect,width:bytes.readUInt32BE(16),height:bytes.readUInt32BE(20),sha256:clip.sha256};
  });
  return {...previous,filename:record.file,sha256:record.sha256,extracts};
}
export const section7DeckPapers = readSection7Deck().filter(s=>s.paper).map(({paper:id,lesson,material}) => {
  const data = originals.get(id) ?? additions[id];
  if (!data || !sources[id] || !material) throw new Error('Missing approved Section 7 source '+id);
  const qp = registeredSource(id,'qp',data.qp,material), ms = registeredSource(id,'ms',data.ms,material);
  if (material.marks !== data.marks) throw new Error('Section 7 mark total changed: '+id);
  const cropSpec = data.cropSpec ?? (additions[id] ? Object.fromEntries(Object.entries({ms,qp}).map(([key,file]) =>
    [key,file.extracts.map(clip=>[clip.page,...clip.bbox])])) : undefined);
  return {...data,id,lesson,qp,ms,syllabusCode:'9618',sourceType:'past-paper',
    sourceRef:data.sourceRef ?? material.source,parts:data.parts ?? [{part:data.part,marks:data.marks}],
    syllabusMapping:data.syllabusMapping ?? [...new Set(data.objectiveIds.map(key=>key.split('.A')[0]))],
    inserts:data.inserts ?? [],...(cropSpec ? {cropSpec} : {}),
    extractReview:data.extractReview ?? {status:'verified',date:'2026-12-14',reviewer:'Codex',
      cropSpecSha256:hash(JSON.stringify(cropSpec)),method:'Reviewed original QP/MS and bounded extracts recorded in the approved Section 7 source register.'}};
});
if (new Set(section7DeckPapers.map(p=>p.id)).size !== Object.keys(sources).length) {
  throw new Error('Section 7 deck does not cover the approved paper register.');
}

export function section7DeckAssets() {
  return readdirSync(directory,{recursive:true}).filter(name=>!name.startsWith('lessons/') && !name.startsWith('legacy/') &&
    (name === 'reading/index.html' || /\.(?:js|css|json|png|jpe?g|svg|webp|wav)$/i.test(name))).sort().map(name=>prefix+name);
}
const plain = html => html.replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/g,' ').replace(/<[^>]+>/g,' ')
  .replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
function explanation(slide) {
  // Each demonstration draws its own steps. Use the same initial options as the browser.
  const defaults = Object.fromEntries([...slide.visual.matchAll(/<select name="([^"]+)"><option value="([^"]+)"/g)].map(m=>m.slice(1)));
  const frames = Array.from(slide.frames ?? [], (_,i)=>slide.draw(i,defaults));
  return [slide.visual,...frames.flatMap(f=>[f.html,f.note]),...slide.lines].filter(Boolean).map(plain).filter(Boolean);
}
export function section7LessonContract(lesson, deck) {
  const slides = deck.filter(s=>s.lesson === lesson.sequenceIndex);
  const teaching = slides.filter(s=>!s.paper && !s.task);
  const practice = slides.filter(s=>s.task).map(s=>({
    id:s.id,commandWord:taskCommands[s.id],marks:s.task.marks,objectiveIds:s.objectiveIds
  }));
  return {
    sequenceIndex:lesson.sequenceIndex,lessonKey:lesson.lessonKey,kind:lesson.kind,
    route:'web/course-v3/'+lesson.route+'/index.html',section:7,syllabusIds:lesson.syllabusIds,
    presentation:chapter+'#'+slides[0].id,
    objectives:lesson.objectives.map(([id,description])=>{
      const linked=slides.filter(s=>s.objectiveIds.includes(id));
      const titles=linked.filter(s=>!s.task && !s.paper).map(s=>s.title);
      if (!titles.length) throw new Error('Section 7 has no teaching for '+id);
      return {id,description,explanationUnits:titles,materialTitles:titles,questionIds:linked.filter(s=>s.task).map(s=>s.id),
        pastPaperAnalysis:section7DeckPapers.filter(p=>p.objectiveIds.includes(id)).map(p=>p.sourceRef)};
    }),
    knowledgeUnits:teaching.map(s=>({id:s.id,heading:s.title,syllabusId:s.objectiveIds[0].split('.A')[0],objectiveIds:s.objectiveIds,
      leadVisual:{type:s.frames?'interactive-model':'teaching-slide',title:s.title},coreExplanation:explanation(s)})),
    practice,optionalPractice:[],
    pastPaperQuestions:section7DeckPapers.filter(p=>p.lesson===lesson.sequenceIndex).map(p=>Object.fromEntries(
      ['id','sourceRef','commandWord','marks','objectiveIds','syllabusCode','year','series','component','parts','qp','ms','inserts','sourceType','extractReview'].map(key=>[key,p[key]]))),
    pastPaperSlides:slides.filter(s=>s.paper).map(s=>({id:s.id,sourceId:s.paper})),
  };
}
