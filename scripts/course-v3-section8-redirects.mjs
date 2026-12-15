// Stable bookmarks for the approved Section 8 deck. Building these pages does
// not require the former lesson renderer, generated HTML or the preview folder.
const pad = number => String(number).padStart(3, '0');
const lessons = {
  42: { start:'flat-file', summary:'files-summary', end:'s8-indexing', checkpoint:'concepts', questions:7 },
  43: { start:'first-nf', summary:'nf-summary', end:'s8-checkpoint-concepts-finish', checkpoint:'concepts', questions:6 },
  44: { start:'dbms-tour', summary:'structure-summary', end:'s8-checkpoint-dbms-finish', checkpoint:'dbms', questions:9 },
  45: { start:'languages', summary:'language-summary', end:'s8-read-sql', checkpoint:'sql', questions:3 },
  46: { start:'create-database', summary:'ddl-summary', end:'s8-ddl-summary', checkpoint:'sql', questions:8 },
  47: { start:'select', summary:'maintenance-summary', end:'s8-checkpoint-sql-finish', checkpoint:'sql', questions:12 },
};

export function section8LessonStart(sequenceIndex) {
  if (!Object.hasOwn(lessons, sequenceIndex)) throw new Error('Unknown Section 8 lesson ' + sequenceIndex);
  return lessons[sequenceIndex].start;
}

// Keep the old sequence for numeric group bookmarks. Each row gives the old
// card ID (without s8-), the slide and any earlier name for that material.
const groups = {
  '8.1.1': [42, 'flat-file', [
    ['flat-file','flat-file','library-repeated-facts'],
    ['flat-update-gap','repeat'],
    ['relational-tables','lookup'],
    ['library-books-copies','copies'],
    ['library-member-cards','cards'],
    ['library-complete-records','lookup'],
    ['file-format-dependency','format'],
    ['data-isolation','isolation'],
    ['flat-limitations','files-summary'],
  ]],
  '8.1.2': [42, 'entities', [
    ['entities-and-rows','entities','library-records-and-fields'],
    ['null-values','null'],
    ['candidate-primary-secondary','keys','library-choose-identifiers'],
    ['foreign-keys','foreign','library-link-and-repeat'],
    ['library-er','library-er','library-er-design','s8-er-title','s8-er-desc'],
    ['relationship-cardinality','cardinality','library-relationship-rules','s8-er-types-title','s8-er-types-desc'],
    ['referential-integrity','foreign','library-valid-references'],
    ['indexing','index','library-index-lookups'],
  ]],
  '8.1.3': [43, 'first-nf', [
    ['1nf-case','first-nf','orders-first-normal-form'],
    ['dependency-bridge','dependency'],
    ['2nf-case','second-nf','orders-second-normal-form'],
    ['3nf-case','third-nf','orders-third-normal-form'],
    ['3nf-update','name-change'],
    ['normalisation-reconstruct','rebuild','orders-check-and-reconstruct'],
  ]],
  '8.1.4': [43, 'judge-3nf', [
    ['normal-form-method','judge-3nf'],
    ['judge-not-1nf','judge-3nf'],
    ['judge-not-2nf','judge-3nf'],
    ['judge-not-3nf','judge-3nf'],
    ['judge-3nf','judge-3nf'],
  ]],
  '8.2.1': [44, 'dbms-tour', [
    ['dbms-tour','dbms-tour'],
    ['model-schema','model','library-model-and-schema'],
    ['live-dictionary','dictionary','library-data-dictionary'],
    ['dbms-integrity','constraints','library-integrity-rules'],
    ['dbms-rights','rights','library-access-rights'],
    ['dbms-backup','backup','library-backup-and-recovery'],
  ]],
  '8.2.2': [44, 'interface', [
    ['developer-interface','interface','library-developer-tools'],
    ['query-processor','processor','library-query-processor'],
  ]],
  '8.3.1': [45, 'languages', [['ddl-purpose','languages']]],
  '8.3.2': [45, 'languages', [['dml-purpose','languages']]],
  '8.3.3': [45, 'interpret', [
    ['sql-language','language-summary','library-sql-roles'],
    ['read-sql','interpret','library-read-sql'],
  ]],
  '8.3.4': [46, 'create-database', [
    ['create-database','create-database','library-create-database'],
    ['seven-types','types','library-field-types'],
    ['first-table','create-table'],
    ['first-reference','references'],
    ['complete-table-definitions','member-definition','library-declare-keys'],
    ['alter-definition','alter','library-alter-structure'],
    ['add-keys-later','alter-pk'],
    ['ddl-summary','ddl-summary'],
  ]],
  '8.3.5': [47, 'select', [
    ['query-start','select'],
    ['select','select','library-select-columns'],
    ['where','where','library-filter-records'],
    ['order','order','library-sort-results'],
    ['order-ties','order-query'],
    ['aggregates','aggregates','library-calculate-aggregates'],
    ['aggregate-null','null-aggregate'],
    ['group-by','groups','library-group-records'],
    ['group-transfer','group-query'],
    ['inner-join','join','library-join-records'],
    ['join-transfer','join-query'],
    ['combined-query','combined','library-query-combination'],
    ['data-change-sequence','sequence'],
    ['insert','insert','library-insert-records'],
    ['update','update','library-update-records'],
    ['delete','delete','library-delete-and-transfer'],
    ['sql-independent-check','maintenance-summary'],
  ]],
};

const checkpoints = {
  concepts: [43,['e056','e8d01','e065a','e058','e8n01'],['e057','e8d02']],
  dbms: [44,['e8n02','e059','e060','e065d'],[]],
  sql: [47,['e061b','e061c','e065c','e062','e063','e8n03','e8n04'],['e065b','e8n05']],
};
const groupKey = number => 's' + number.replaceAll('.', '-');
export const section8ChapterBookmarks = Object.fromEntries([
  ...Object.entries(lessons).map(([n,lesson]) => ['lesson-' + pad(n), lesson.start]),
  ...Object.entries(groups).map(([number,[,start]]) => [groupKey(number), start]),
  ...Object.entries(checkpoints).map(([name,[,main]]) => ['s8-checkpoint-' + name, 'paper-' + main[0]]),
]);

// Objectives follow their teaching subject, including the E–R and SQL-reading
// units that moved across lessons. Units use their original order, not the
// order of the objective suffixes (e.g. DELETE precedes UPDATE in this list).
const objectives = {
  '01':['flat-file','lookup'],
  '02':['entities','keys','cardinality','foreign','index'],
  '03':['library-er'],
  '04':['first-nf','second-nf','third-nf','judge-3nf','design'],
  '05':['dictionary','model','logical-schema','constraints','rights','backup'],
  '06':['interface','processor'],
  '07':['languages','languages','language-summary'],
  '08':['interpret','interpret'],
  '09':['create-database','types','alter','create-table','references'],
  '10':['select','where','order','groups','join','aggregates'],
  '11':['insert','delete','update'],
};
const units = {
  42: [['01-FILES',1], ['02-TERMS',1], ['02-KEYS',2], ['02-RELATIONSHIPS',3], ['02-REFERENTIAL',4], ['02-INDEX',5]],
  43: [['03-ER',1], ['04-1NF',1], ['04-2NF',2], ['04-3NF',3], ['04-DESIGN',5]],
  44: [['05-DICTIONARY',1], ['05-MODELLING',2], ['05-SCHEMA',3], ['05-INTEGRITY',4], ['05-SECURITY',5], ['05-BACKUP',6], ['06-DEVELOPER',1], ['06-PROCESSOR',2]],
  45: [['07-DDL',1], ['07-DML',2], ['07-SQL',3]],
  46: [['08-READ',1], ['09-DATABASE',1], ['09-TYPES',2], ['09-PRIMARY',4], ['09-FOREIGN',5], ['09-ALTER',3]],
  47: [['10-SELECT',1], ['10-WHERE',2], ['10-ORDER',3], ['10-AGGREGATES',6], ['10-GROUP',4], ['10-JOIN',5], ['11-INSERT',1], ['11-DELETE',2], ['11-UPDATE',3]],
};

// Reading materials retain stable unit keys even when a topic moves to another slide.
export function section8ReadingUnits(sequenceIndex) {
  return units[sequenceIndex].map(([key]) => ({
    unitKey: 'S8.' + key, syllabusId: 'S8.' + key.split('-')[0],
  }));
}

// Both old SQL lessons covered more than one modern lesson. Their question
// numbers refer to the original prompts, not the new teacher-written sets.
const legacyLessons = {
  39: [42,['01','02'],['files-summary','join-query','foreign']],
  40: [43,['03','04'],['library-er','association','er-answer']],
  41: [44,['05','06'],['dbms-tour','rights','security-summary']],
  42: [45,['07'],['language-summary','languages','languages']],
  43: [47,['08','10'],['types','interpret','join-summary']],
  44: [46,['09','11'],['references','sequence','maintenance-summary']],
};

function routesFor(current, legacy) {
  const routes = Object.create(null);
  // [slide, reading lesson, reading anchor]. A null slide denotes reading only.
  const add = (key, slide, n, anchor = key) => { routes[key.toLowerCase()] = [slide, n, anchor]; };
  const alias = (name, key) => { routes[name.toLowerCase()] = routes[key.toLowerCase()]; };
  for (const [number, [n, start, cards]] of Object.entries(groups)) {
    const group = groupKey(number);
    add(group, start, n);
    alias(number, group);
    cards.forEach(([name, slide, ...aliases], i) => {
      const id = 's8-' + name;
      add(id, slide, n);
      for (const key of [...aliases, group + '--' + (i + 1), number + '--' + (i + 1)]) alias(key, id);
    });
  }
  for (const [i, name] of ['concepts','dbms','sql'].entries()) {
    for (const key of ['s8-' + name, '8.' + (i + 1), 's8-' + (i + 1)]) alias(key, 's8-' + (i + 1) + '-1');
  }

  const moved = { '03':'s8-library-er', '08':'s8-read-sql' };
  for (const [lesson, list] of Object.entries(units)) {
    const n = Number(lesson);
    const lessonID = 'S8-L0' + (n - 41);
    add('lesson-' + pad(n), lessons[n].start, n, '');
    alias(lessonID, 'lesson-' + pad(n));
    list.forEach(([unit, part], i) => {
      const number = unit.slice(0,2);
      const code = 'S8.' + number;
      const slides = objectives[number];
      if (!routes[code.toLowerCase()]) {
        if (moved[number]) {
          alias(code, moved[number]);
          slides.forEach((_, j) => alias(code + '.A0' + (j + 1), moved[number]));
        } else {
          add(code, slides[0], n);
          slides.forEach((slide, j) => add(code + '.A0' + (j + 1), slide, n));
        }
      }
      const key = 'unit-' + (i + 1);
      if (moved[number]) alias('S8.' + unit, moved[number]);
      else add('S8.' + unit, slides[part - 1], n, key);
      if (n === current) alias(key, 'S8.' + unit);
    });
    for (let i = 1; i <= lessons[n].questions; i++) {
      const id = lessonID + '-Q' + i;
      // The final SQL interpretation exercise was deliberately moved to 047.
      add(id, null, id === 'S8-L05-Q1' ? 47 : n);
    }
  }

  for (const [name, [n, main, extra]] of Object.entries(checkpoints)) {
    const stage = 's8-checkpoint-' + name;
    add(stage, 'paper-' + main[0], n);
    add(stage + '-start', 'paper-' + main[0], n);
    add(stage + '-finish', extra.length ? 'paper-' + extra[0] : 'timetables', n);
    [...main, ...extra].forEach((id,i) => {
      add(id, 'paper-' + id, n);
      for (const key of ['paper-' + id, 'attempt-' + id, stage + '--' + (i + 1)]) alias(key, id);
    });
  }
  alias('E061','e061b');
  alias('E065','e065a');
  for (const suffix of ['svg','title','desc','arrow']) alias('E065A-solution-0-' + suffix,'e065a');
  const info = lessons[current];
  const stage = 's8-checkpoint-' + info.checkpoint;
  for (const key of ['past-paper-questions','original-exam-style-question']) alias(key,stage);
  alias('additional-papers',checkpoints[info.checkpoint][2][0] ?? stage);
  for (const key of ['classroom-unit','visual-and-core']) add(key, info.start, current);
  add('summary', info.summary, current);
  alias('last-material',info.end);
  add('practice',null,current);

  if (legacy) {
    const [, topics, questions] = legacyLessons[legacy];
    for (const number of topics) {
      for (const key of ['knowledge-s8-' + number,'materials-' + pad(legacy) + '-s8-' + number]) {
        alias(key,'S8.' + number);
      }
    }
    questions.forEach((slide, i) => {
      const key = 'Q-L' + pad(legacy) + '-0' + (i + 1);
      add(key,slide,current,'practice');
      alias('V3-' + key,key);
    });
  }
  return routes;
}

function redirect(prefix, current, legacy) {
  const start = section8LessonStart(current);
  const route = 'reading/lesson-' + pad(current) + '/index.html';
  const other = legacy === 43 ? 46 : legacy === 44 ? 47 : null;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Databases · AS Computer Science 9618</title><link rel="icon" href="data:"></head>
<body><main><a href="${prefix}index.html#${start}">Open the Section 8 lesson</a>
<p><a href="${prefix}${route}?view=reading">Read or print the lesson</a></p>
<p><a href="${prefix}${route}#practice">Open the practice questions</a></p>
${other ? '<p><a href="' + prefix + 'reading/lesson-' + pad(other) + '/index.html?view=reading">Read the other SQL lesson</a></p>' : ''}
<p><a href="${prefix}workbench/index.html">Open the Library DBMS with JavaScript enabled</a></p></main>
<script>
  const current = new URL(location.href);
  const routes = ${JSON.stringify(routesFor(current,legacy))};
  let key = '';
  try { key = decodeURIComponent(current.hash.slice(1)).toLowerCase(); } catch { /* Use the lesson opening. */ }
  const step = key.match(/~step=(\\d+)$/);
  const base = key.replace(/~step=\\d+$/, '').replace(/-(?:notes|lab)$/, '');
  const lookup = name => Object.hasOwn(routes,name) ? routes[name] : null;
  const match = lookup(base) || lookup(base.split('--')[0]);
  const menu = ['lesson-menu','lesson-contents'].includes(base);
  const view = current.searchParams.get('view');
  const reading = ['reading','print'].includes(view);
  const [slide,n,anchor] = match || ['${start}', ${current}, ''];
  const panel = /^s8-dbms-(?:panel|tab)-(data|schema|dictionary|integrity|users|backup|sql)$/.exec(base)?.[1];
  const workbench = panel || ['s8-dbms-title','library-dbms','dbms','workbench'].includes(base) ||
    !base && (current.searchParams.has('panel') || current.searchParams.has('example'));
  const archive = !menu && !workbench && (reading || !slide);
  const path = workbench ? 'workbench/index.html' : archive
    ? 'reading/lesson-0' + n + '/index.html' + (anchor ? '#' + anchor : '')
    : 'index.html#' + slide;
  const target = new URL('${prefix}' + path,current);
  for (const [name, value] of current.searchParams) {
    if (!['view','frame','contents','activity'].includes(name)) target.searchParams.append(name,value);
  }
  if (panel) target.searchParams.set('panel',panel);
  if (archive && reading) target.searchParams.set('view',view);
  if (!archive && !workbench) {
    if (menu || current.searchParams.get('contents') === '1') target.searchParams.set('contents','1');
    const frame = Number(step?.[1] ?? current.searchParams.get('frame'));
    if (match && Number.isSafeInteger(frame) && frame > 0) target.searchParams.set('frame',frame);
  }
  location.replace(target.href);
</script></body></html>\n`;
}

export function renderSection8LessonRedirect(sequenceIndex) {
  return redirect('../section-8/', Number(sequenceIndex));
}

export function renderSection8LegacyRedirect(oldLesson) {
  if (!Object.hasOwn(legacyLessons,oldLesson)) throw new Error('Unknown Section 8 V2 lesson ' + oldLesson);
  return redirect('../course-v3/section-8/', legacyLessons[oldLesson][0], Number(oldLesson));
}
