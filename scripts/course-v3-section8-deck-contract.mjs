import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { createContext, runInContext } from 'node:vm';
import { section8LessonStart, section8ReadingUnits } from './course-v3-section8-redirects.mjs';

const prefix = '/course-v3/section-8/';
const directory = new URL('../web' + prefix, import.meta.url);
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const register = readFileSync(new URL('papers/sources.json', directory));
if (hash(register) !== 'dc3739ac2d014136e2b8c40c7948346856182f9e25d2a0791d90fc6739078e23') {
  throw new Error('Section 8 question-paper or mark-scheme register changed since approval.');
}
const sources = JSON.parse(register);

// Keep the original objective wording and order. Lesson 47 applies both SQL reading goals from 45.
const lessonObjectives = {
  42: 'S8.01.A01 S8.01.A02 S8.02.A01 S8.02.A02 S8.03.A01 S8.02.A03 S8.02.A04 S8.02.A05',
  43: 'S8.04.A01 S8.04.A02 S8.04.A03 S8.04.A04 S8.04.A05',
  44: 'S8.05.A01 S8.05.A02 S8.05.A03 S8.05.A04 S8.05.A05 S8.05.A06 S8.06.A01 S8.06.A02',
  45: 'S8.07.A01 S8.07.A02 S8.07.A03 S8.08.A01 S8.08.A02',
  46: 'S8.09.A01 S8.09.A02 S8.09.A04 S8.09.A05 S8.09.A03',
  47: 'S8.10.A01 S8.10.A02 S8.10.A03 S8.10.A06 S8.10.A04 S8.10.A05 S8.11.A01 S8.11.A02 S8.11.A03 S8.08.A01 S8.08.A02',
};
const objective = (description, bookmarks) => ({description, slides:bookmarks.split(' ')});
const objectives = {
  'S8.01.A01': objective('Explain limitations of a file-based approach to storing and retrieving data.',
    'flat-file flat-count repeat anomalies format isolation files-summary files-answer clinic'),
  'S8.01.A02': objective('Describe relational features that address particular file-based limitations.',
    'repeat lookup copies cards anomalies format isolation files-summary files-answer clinic'),
  'S8.02.A01': objective('Use entity, table, record, tuple, field and attribute correctly.',
    'copies cards entities null keys-summary'),
  'S8.02.A02': objective('Distinguish primary, candidate, secondary and foreign keys.',
    'lookup cards keys foreign composite keys-summary passes association library-er er-answer berths'),
  'S8.02.A03': objective('Explain one-to-one, one-to-many and many-to-many relationships.',
    'cardinality association library-er er-summary er-answer berths'),
  'S8.02.A04': objective('Explain and apply referential integrity.',
    'foreign delete-parent reference-summary'),
  'S8.02.A05': objective('Explain the purpose and costs of indexing.',
    'index scan index-update index-summary parcel'),
  'S8.03.A01': objective('Use an entity-relationship diagram to document a database design.',
    'library-er er-summary er-answer berths'),
  'S8.04.A01': objective('Explain First Normal Form and remove repeating groups.',
    'first-nf atomic nf-journey nf-summary workshop'),
  'S8.04.A02': objective('Explain Second Normal Form and remove partial dependencies.',
    'dependency second-nf split-2nf nf-journey nf-summary workshop'),
  'S8.04.A03': objective('Explain Third Normal Form and remove transitive dependencies.',
    'dependency third-nf nf-journey name-change nf-summary workshop trail'),
  'S8.04.A04': objective('Explain why a given relation is or is not in Third Normal Form.',
    'judge-3nf design-summary nf-answer trail'),
  'S8.04.A05': objective('Produce a normalised database design from stated data and dependencies.',
    'split-2nf third-nf rebuild new-identifier assign-key design design-summary workshop trail'),
  'S8.05.A01': objective('Explain DBMS data management and the role of a data dictionary.',
    'dbms-tour dictionary dictionary-keys designer dictionary-update structure-summary metadata-answer timetables'),
  'S8.05.A02': objective('Explain how data modelling represents organisational data.',
    'model logical-schema structure-summary'),
  'S8.05.A03': objective('Explain the purpose of a logical database schema.',
    'logical-schema schema-instance structure-summary metadata-answer'),
  'S8.05.A04': objective('Explain how a DBMS enforces data integrity.',
    'dictionary-keys constraints structure-summary'),
  'S8.05.A05': objective('Explain individual and group access rights for database security.',
    'rights rights-groups rights-results grants grant-form rights-lab security-summary security-answer dispatch'),
  'S8.05.A06': objective('Explain database backup and recovery procedures.',
    'backup restore backup-summary security-answer dispatch'),
  'S8.06.A01': objective('Explain the practical use of a DBMS developer interface.',
    'designer interface tools tools-summary timetables'),
  'S8.06.A02': objective('Explain the practical use of a DBMS query processor.',
    'processor plan tools-summary timetables'),
  'S8.07.A01': objective('Explain the role of DDL in creating and changing database structure.',
    'languages language-summary queue'),
  'S8.07.A02': objective('Explain the role of DML in querying and maintaining stored data.',
    'languages interpret language-summary queue'),
  'S8.07.A03': objective('Explain SQL as the industry-standard language for DDL and DML.',
    'languages language-summary queue'),
  'S8.08.A01': objective('Explain the effect of a supplied SQL statement.',
    'interpret language-summary select where filter order combine-trace comma correct rainfall stocktake'),
  'S8.08.A02': objective('Explain how identifiers, types, operators or literal values affect a supplied statement.',
    'interpret language-summary where filter precedence dates order-query null-aggregate join-query comma correct stocktake'),
  'S8.09.A01': objective('Write a CREATE DATABASE statement.',
    'create-database build ddl-summary lab-build'),
  'S8.09.A02': objective('Write CREATE TABLE using appropriate CHARACTER, VARCHAR(n), BOOLEAN, INTEGER, REAL, DATE and TIME types.',
    'types codes create-table member-definition copy-definition loan-definition build types-summary ddl-summary lab-build'),
  'S8.09.A03': objective('Write an ALTER TABLE statement to change a definition.',
    'alter alter-pk alter-fk ddl-summary lab-build'),
  'S8.09.A04': objective('Declare a PRIMARY KEY in a table definition.',
    'create-table member-definition copy-definition loan-definition alter-pk ddl-summary lab-build'),
  'S8.09.A05': objective('Declare a FOREIGN KEY with REFERENCES in a table definition.',
    'references member-definition copy-definition loan-definition alter-fk ddl-summary'),
  'S8.10.A01': objective('Write SELECT and FROM clauses for specified output fields.',
    'select order-query select-summary courier group-query join-query combined rainfall review'),
  'S8.10.A02': objective('Use WHERE to filter records with the required condition.',
    'where filter precedence dates select-summary courier combined combine-trace correct review'),
  'S8.10.A03': objective('Use ORDER BY to sort query results.',
    'order order-query select-summary courier combined combine-trace correct rainfall'),
  'S8.10.A04': objective('Use GROUP BY to calculate one result per group.',
    'groups group-query join-count combined combine-trace aggregate-summary rainfall'),
  'S8.10.A05': objective('Use INNER JOIN with ON across at most two tables.',
    'join join-query join-count combined combine-trace comma correct join-summary review'),
  'S8.10.A06': objective('Use SUM, COUNT and AVG and interpret their results.',
    'aggregates null-aggregate groups group-query join-count combined combine-trace aggregate-summary rainfall'),
  'S8.11.A01': objective('Write INSERT INTO to add a complete record.',
    'sequence insert maintenance-summary'),
  'S8.11.A02': objective('Write DELETE FROM to remove specified records.',
    'sequence delete maintenance-summary stocktake'),
  'S8.11.A03': objective('Write UPDATE with SET to change specified field values.',
    'sequence update maintenance-summary stocktake'),
};
const taskCommands = {
  clinic:'Explain', passes:'Identify / Explain / Suggest', berths:'Draw / Identify', parcel:'Explain / Give / State',
  workshop:'Show / Name / Give', trail:'Evaluate / Give', dispatch:'Explain', timetables:'Explain',
  queue:'State / Classify / Explain', 'lab-build':'Create / Define / Alter', courier:'List', rainfall:'Write / Give',
  stocktake:'Update / Delete / Give',
};
// A bookmark in a reading unit belongs to its original lesson. The slide route
// below moves E–R to 042 and SQL interpretation to 045 and revisits it in 047.
export function section8ReadingMetadata(sequenceIndex) {
  const units = section8ReadingUnits(sequenceIndex);
  const syllabusIds = [...new Set(units.map(unit => unit.syllabusId))];
  const ids = Object.keys(objectives).filter(id => syllabusIds.includes(id.split('.A')[0])).sort();
  return {units, syllabusIds, objectives:ids.map(id => [id, objectives[id].description])};
}

export function prepareSection8Lesson(lesson) {
  const ids = lessonObjectives[lesson.sequenceIndex].split(' ');
  return {...lesson, objectives:ids.map(id => [id, objectives[id].description]),
    syllabusIds:[...new Set(ids.map(id => id.split('.A')[0]))]};
}

// Keep each reviewed extract's original vertical crop order [page, top, bottom] and review record.
// The section register also pins all four coordinates, the source PDF and every individual PNG.
const reviewMethods = {
  '2026-09-15': 'Approved original-page visual review and source register retained; QP/MS text and dependencies rechecked; every current QP/MS crop edge and all insert extracts visually checked; complex diagram and code extracts sampled at full size. PDF glyph-boundary checks passed.',
  '2026-09-29': 'Read original QP/MS relevant pages and verified source identities. Rendered unaltered PDF regions at 144 dpi with glyph-boundary checks. Visually inspected all 22 final selected extracts, including shared table definitions, question parts, marks and complete official answers. Recorded source PDF, crop specification and PNG SHA-256 hashes.',
  '2026-11-19': 'Read the original local QP/MS pages, checked selected parts, marks, source identities and all required shared context. Rendered unchanged original regions at 144 dpi, checked every crop boundary against original glyph boxes, and visually reviewed every final PNG against the original pages on 2026-11-19. Confirmed full question text, table definitions, answer rows and marks remain visible. Recorded original PDF, crop-specification and final PNG SHA-256 hashes. Teacher explanations are separate from the unchanged official extracts.',
};
const selection = (lesson, part, marks, commandWord, objectiveIds, reviewDate, cropSpecSha256) =>
  ({lesson, part, marks, commandWord, objectiveIds:objectiveIds.split(' '), reviewDate, cropSpecSha256});
// The four extensions follow the final review on screen, but belong to their original checkpoints.
const selections = {
  E056: selection(43, '6(a)', 3, 'Explain', 'S8.01.A01 S8.01.A02',
    '2026-09-15', '03c07cde25cbb4b9bd6e92d796e62ea0a2781868336b03738319a701686474fe'),
  E8D01: selection(43, '4(a)', 2, 'Describe', 'S8.02.A02 S8.02.A03',
    '2026-09-29', '746552759693cd2653313ea5ad97537e1010edff16c7e8630c7b270231c890fa'),
  E065A: selection(43, '5(a)', 3, 'Complete', 'S8.02.A03 S8.03.A01',
    '2026-09-29', '36612c133984bc1940029544fa1b2e2d89bd667d28efcefcd88959eab0630d3e'),
  E058: selection(43, '4(c)(ii)', 4, 'Normalise / Identify', 'S8.02.A02 S8.04.A03 S8.04.A05',
    '2026-09-15', '1c7e63782af9bfcf39ca59267be8217e2d514dba19fb9ecba69457853bac376c'),
  E8N01: selection(43, '2(b)', 2, 'Explain', 'S8.04.A03 S8.04.A04',
    '2026-11-19', '6d0d477843a8c329f8cf842d5eb8321d223be0982f1fe9fb3bcc7d64218706a9'),
  E057: selection(43, '6(a)', 6, 'Create', 'S8.02.A02 S8.04.A05',
    '2026-09-15', '8aa7f61af3066b357603e84a29f56b9265d46a89b79b56cfbb997e079a69c5e9'),
  E8D02: selection(43, '2(d)', 3, 'Explain', 'S8.02.A04',
    '2026-09-29', 'b65673a6c53f6fd67e76b4ad26fb3537dd991df727da4b174443ec721dd28b74'),
  E8N02: selection(44, '2(a)', 4, 'Complete', 'S8.05.A01 S8.05.A03 S8.06.A01 S8.06.A02',
    '2026-11-19', '80c03285605280edb682b7b711b7d9ea797379dfc55a51568548eab334238cb9'),
  E059: selection(44, '6(b)', 4, 'Describe', 'S8.05.A01 S8.05.A03',
    '2026-09-15', '6411259eab242187ebaeeabaa137cb3403defa6331e2f9f3c5f4acda35e7aed4'),
  E060: selection(44, '4(d)', 2, 'Describe', 'S8.06.A01',
    '2026-09-15', 'eb2de50e4f154d29d6f83af8fbea3ae5d438428b491d4215104c78b9cdecd38f'),
  E065D: selection(44, '5(d)', 4, 'Describe', 'S8.05.A05',
    '2026-09-29', '557b298edb69b9f0c6cdca7fa2db1e734cc3a2a2c4fd58db9e80217b28439410'),
  E061B: selection(47, '4(b)', 3, 'Write', 'S8.09.A02 S8.09.A04',
    '2026-09-29', '54306631d8168b0cecdcc29d6495a191682095da8dfe10fe8512208d263b47c6'),
  E061C: selection(47, '4(c)', 2, 'Write', 'S8.09.A03 S8.09.A05',
    '2026-09-29', '133d2fcce75cbe7fd63e93b4125c2cca3b7d9af7074aea92b5820688ae869a8e'),
  E065C: selection(47, '5(c)', 5, 'Write', 'S8.10.A01 S8.10.A02 S8.10.A03 S8.10.A05',
    '2026-09-29', '5b794c6a13cb304dceb390da8ac9859824f2c2a837f089c8649a3b1ca2dc0712'),
  E062: selection(47, '4(c)', 4, 'Write', 'S8.10.A04 S8.10.A05 S8.10.A06',
    '2026-09-15', '76fd521b43b5de653dc80b26043f343edb0da370266177df9aa66915069c3259'),
  E063: selection(47, '5(d)(ii)', 3, 'Write', 'S8.11.A03',
    '2026-09-15', 'b59e50ab03691fec886e60b9db8eab9d1a2a4a7524651b2afc87fa1dbbb0b6bb'),
  E8N03: selection(47, '2(c)(i)', 2, 'Write', 'S8.11.A02',
    '2026-11-19', 'e681e6d89858f25e764ae72287ce30bcf1ef87e30a1d36c453cafe4f2b94969e'),
  E8N04: selection(47, '2(c)(iii)', 4, 'Identify and correct', 'S8.08.A01 S8.08.A02 S8.10.A02 S8.10.A05 S8.10.A06',
    '2026-11-19', '665422e58b4add3495235186f3473535139ac5219e693b6d3b7dfe911522712e'),
  E065B: selection(47, '5(b)', 4, 'Write', 'S8.09.A02 S8.09.A04',
    '2026-09-29', '664edf9b475f10c71ae68fbc1910f35bb68dece46cdca24f2d196fde3661cce7'),
  E8N05: selection(47, '6(b)', 4, 'Write', 'S8.11.A01',
    '2026-11-19', 'c53b6b7da6fc6f01f6dc1b404f0a2bb45fbe9a3fd3cd2b43d9ef4da5d6b616bf'),
};

const starts = new Map(Object.keys(lessonObjectives).map(Number).map(n => [section8LessonStart(n), n]));
export function readSection8Deck() {
  const context = createContext({});
  context.window = context;
  for (const name of ['records', 'papers', 'teaching', 'concepts', 'normalisation', 'dbms', 'definitions', 'queries']) {
    runInContext(readFileSync(new URL(name+'.js', directory), 'utf8'), context, {filename:name+'.js'});
  }
  const {S8, S8Papers} = context;
  let current;
  const deck = Array.from(S8.slides, slide => {
    if (starts.has(slide.id)) current = starts.get(slide.id);
    if (slide.paper) {
      const selection = selections[slide.paper], material = S8Papers[slide.paper];
      if (!selection || !material || (!material.extension && selection.lesson !== current)) {
        throw new Error('Unexpected Section 8 paper or checkpoint: '+slide.id);
      }
      return {...slide, lesson:selection.lesson, objectiveIds:selection.objectiveIds, material};
    }
    const objectiveIds = lessonObjectives[current]?.split(' ').filter(id => objectives[id].slides.includes(slide.id));
    if (!objectiveIds?.length) throw new Error('Unmapped Section 8 slide: '+slide.id);
    if (slide.task && !taskCommands[slide.id]) throw new Error('Missing Section 8 command word: '+slide.id);
    return {...slide, lesson:current, objectiveIds};
  });
  const ids = new Set(deck.map(slide => slide.id));
  if (ids.size !== deck.length) throw new Error('Repeated Section 8 bookmark');
  for (const [key, goal] of Object.entries(objectives)) {
    for (const id of goal.slides) if (!ids.has(id)) throw new Error('Missing Section 8 slide for '+key+': '+id);
  }
  return deck;
}

function registeredSource(id, kind, material, filename, folder) {
  const record = sources[id]?.[kind];
  if (record?.file !== filename) throw new Error('Incorrect Section 8 PDF: '+id+' '+kind);
  const images = kind === 'qp' ? material.images : material.markImages;
  if (record.clips.length !== images.length) throw new Error('Section 8 extract count changed: '+id);
  const extracts = record.clips.map((clip, i) => {
    const name = 'papers/'+clip.image;
    const bytes = readFileSync(new URL(name, directory));
    if (images[i].src !== name || hash(bytes) !== clip.sha256) throw new Error('Incorrect Section 8 extract: '+name);
    return {asset:prefix+name, page:clip.page, bbox:clip.rect,
      width:bytes.readUInt32BE(16), height:bytes.readUInt32BE(20), sha256:clip.sha256};
  });
  return {filename, ...(folder ? {sourcePdf:folder+'/'+filename} : {}), sha256:record.sha256, extracts};
}

export const section8DeckPapers = readSection8Deck().filter(slide => slide.paper).map(({paper:id, lesson, material}) => {
  const {part, marks, commandWord, objectiveIds, reviewDate, cropSpecSha256} = selections[id];
  const match = /^9618_([sw])(\d{2})_qp_(1[123])\.pdf$/.exec(sources[id]?.qp.file);
  if (!match || !reviewMethods[reviewDate] || objectiveIds.some(key => !objectives[key])) {
    throw new Error('Invalid Section 8 paper record: '+id);
  }
  const [, season, yy, number] = match;
  const series = season === 'w' ? 'Oct/Nov' : 'May/June', year = 2000 + Number(yy), component = Number(number);
  const folder = reviewDate === '2026-09-15' ? null : year+'-'+series.replace('/', '-');
  const qp = registeredSource(id, 'qp', material, sources[id].qp.file, folder);
  const ms = registeredSource(id, 'ms', material, qp.filename.replace('_qp_', '_ms_'), folder);
  const pages = [...new Set(qp.extracts.map(clip => clip.page))];
  const credit = '9618/'+component+' · '+series+' '+year+' · Q'+part+' · QP '+(pages.length > 1 ? 'pp' : 'p')+
    pages.join(', ')+' · MS p'+ms.extracts[0].page;
  if (material.source !== credit || material.marks !== marks) throw new Error('Incorrect Section 8 paper credit: '+id);
  const cropSpec = Object.fromEntries(Object.entries({ms, qp}).map(([kind, file]) =>
    [kind, file.extracts.map(({page, bbox}) => [page, bbox[1], bbox[3]])]));
  if (hash(JSON.stringify(cropSpec)) !== cropSpecSha256) throw new Error('Section 8 crop geometry changed: '+id);
  const parentId = /^(E061|E065)[A-D]$/.exec(id)?.[1];
  // The original selection register maps the whole of E065. objectiveIds names the exact part here.
  const syllabusMapping = parentId === 'E065' ? ['S8.03','S8.09','S8.10','S8.05'] :
    id === 'E058' ? ['S8.04'] : [...new Set(objectiveIds.map(key => key.split('.A')[0]))];
  return {id, lesson, objectiveIds, commandWord, syllabusCode:'9618', sourceType:'past-paper',
    sourceRef:'Cambridge 9618/'+component+' · '+(series === 'Oct/Nov' ? 'October/November' : series)+' '+year+' · '+part,
    year, series, component, marks, parts:[{part, marks}], qp, ms, inserts:[], syllabusMapping, cropSpec,
    ...(parentId ? {parentId} : {}), ...(id.startsWith('E0') ? {originalReview:'2026-09-15; approved selection register'} : {}),
    extractReview:{status:'verified', date:reviewDate, reviewer:'Codex', cropSpecSha256, method:reviewMethods[reviewDate]}};
});
if (section8DeckPapers.length !== Object.keys(selections).length ||
    new Set(section8DeckPapers.map(paper => paper.id)).size !== Object.keys(sources).length) {
  throw new Error('Section 8 deck does not cover the approved paper register.');
}

export function section8DeckAssets() {
  return readdirSync(directory, {recursive:true}).filter(name =>
    /^(?:(?:media|papers|reading|workbench)\/)?[^/]+\.(?:js|css|json|png|jpe?g|svg|webp)$/i.test(name) ||
    /^(?:reading\/(?:labs|lesson-04[2-7]\/index)|workbench\/index)\.html$/.test(name) ||
    name === 'workbench/LICENSE').sort().map(name => prefix+name);
}

// Preserve visible SVG labels and inline SQL operators. The narrow library diagram
// repeats the same five entities in a different layout.
const plain = html => html.replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/g, svg =>
    svg.includes('cx-narrow') ? ' ' : ' ' + [...svg.matchAll(/<text\b[^>]*>([\s\S]*?)<\/text>/g)].map(m=>m[1]).join(' ') + ' ')
  .replace(/<pre\b[^>]*>[\s\S]*?<\/pre>/g, code=>code.replace(/<\/?(?:b|i|span)\b[^>]*>/g, ''))
  .replaceAll('<wbr>', '').replace(/<\/?[a-z][^>]*>/gi, ' ')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ')
  .replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

function explanation(slide) {
  // Walkthroughs render their own initial frame and choose defaults from an empty experiment.
  const state = {};
  const frames = Array.from(slide.frames ?? [], (_, i) => slide.draw(i, state));
  return [slide.visual, ...frames.flatMap(frame => [frame.html, frame.note]), ...(slide.lines ?? [])]
    .filter(Boolean).map(plain).filter(Boolean);
}

export function section8LessonContract(lesson, deck) {
  const {sequenceIndex, lessonKey, kind, route, syllabusIds, objectives} = prepareSection8Lesson(lesson);
  const slides = deck.filter(slide => slide.lesson === sequenceIndex);
  const teaching = slides.filter(slide => !slide.paper && !slide.task);
  const practice = slides.filter(slide => slide.task).map(slide => ({
    id:slide.id, commandWord:taskCommands[slide.id], marks:slide.task.marks, objectiveIds:slide.objectiveIds,
  }));
  return {
    sequenceIndex, lessonKey, kind, route:'web/course-v3/'+route+'/index.html', section:8, syllabusIds,
    presentation:'web'+prefix+'index.html#'+section8LessonStart(sequenceIndex),
    objectives:objectives.map(([id, description]) => {
      const titles = teaching.filter(slide => slide.objectiveIds.includes(id)).map(slide => slide.title);
      if (!titles.length) throw new Error('Section 8 has no teaching for '+id);
      return {id, description, explanationUnits:titles, materialTitles:titles,
        questionIds:practice.filter(task => task.objectiveIds.includes(id)).map(task => task.id),
        pastPaperAnalysis:section8DeckPapers.filter(paper => paper.objectiveIds.includes(id)).map(paper => paper.sourceRef)};
    }),
    knowledgeUnits:teaching.map(slide => ({id:slide.id, heading:slide.title,
      syllabusId:slide.objectiveIds[0].split('.A')[0], objectiveIds:slide.objectiveIds,
      leadVisual:{type:slide.frames ? 'interactive-model' : 'teaching-slide', title:slide.title}, coreExplanation:explanation(slide)})),
    practice, optionalPractice:[],
    pastPaperQuestions:section8DeckPapers.filter(paper => paper.lesson === sequenceIndex).map(paper => Object.fromEntries(
      ['id','sourceRef','commandWord','marks','objectiveIds','syllabusCode','year','series','component','parts','qp','ms','inserts','sourceType','extractReview']
        .map(key => [key, paper[key]]))),
    pastPaperSlides:slides.filter(slide => slide.paper).map(slide => ({id:slide.id, sourceId:slide.paper})),
  };
}
