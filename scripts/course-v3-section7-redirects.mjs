import links from './curriculum/section7-links.json' with {type:'json'};

const pad = number => String(number).padStart(3, '0');
const lessons = {
  38: { start: 'professional-ethics', summary: 'ethics-summary' },
  39: { start: 'record-error', summary: 'consequences-summary' },
  40: { start: 'copyright', summary: 'licences-summary' },
  41: { start: 'ai', summary: 'impacts-summary' },
};
const groups = {
  '7.1.1': lessons[38].start, '7.1.2': lessons[39].start, '7.1.3': lessons[40].start,
  '7.1.4': 'source', '7.1.5': lessons[41].start,
};
export const section7ChapterBookmarks = Object.fromEntries([
  ...Object.entries(lessons).map(([n, lesson]) => ['lesson-' + pad(n), lesson.start]),
  ...Object.entries(groups).flatMap(([number, id]) => [[number, id], ['s' + number.replaceAll('.', '-'), id]]),
]);

// Match the subject of each former V2 question, whose numbering predates the V3 practice sets.
const v2 = {
  35: { lesson: 38, questions: ['membership-summary', 'impacts-summary', 'judgement'] },
  36: { lesson: 39, questions: ['consequences-summary', 'ethics-summary', 'record-error'] },
  37: { lesson: 40, questions: ['copyright-summary', 'open-source', 'licences-summary'] },
  38: { lesson: 41, questions: ['impacts-summary', 'appeal', 'economic-summary'] },
};
export function section7LessonStart(sequenceIndex) {
  if (!Object.hasOwn(lessons, sequenceIndex)) throw new Error('Unknown Section 7 lesson ' + sequenceIndex);
  return lessons[sequenceIndex].start;
}

// Case-sensitive reading anchors and chapter targets are a stable compatibility contract.
export function routesFor(current, legacy) {
  const key = legacy ? 'old-' + legacy : 'current-' + current;
  if (!links[key]) throw new Error('Unknown Section 7 bookmark set ' + key);
  return {...links.common, ...links[key]};
}

function redirect(prefix, current, legacy) {
  const start = section7LessonStart(current);
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Ethics and ownership · AS Computer Science 9618</title><link rel="icon" href="data:"></head>
<body><main><a href="${prefix}index.html#${start}">Open the Section 7 lesson</a>
<p><a href="${prefix}lessons/lesson-${pad(current)}/index.html?view=reading">Read or print the lesson</a></p></main>
<script>
  const current = new URL(location.href);
  const routes = ${JSON.stringify(routesFor(current, legacy))};
  let key = '';
  try { key = decodeURIComponent(current.hash.slice(1)).toLowerCase(); } catch { /* Use the lesson opening. */ }
  const step = key.match(/~step=(\\d+)$/);
  const base = key.replace(/~step=\\d+$/, '').replace(/-(?:notes|lab)$/, '');
  const lookup = id => Object.hasOwn(routes, id) ? routes[id] : null;
  const match = lookup(base) || lookup(base.split('--')[0]);
  const menu = ['lesson-menu', 'lesson-contents'].includes(base);
  const view = current.searchParams.get('view');
  const reading = ['reading', 'print'].includes(view);
  const [page, lesson, anchor] = match || ['index.html#${start}', ${current}, reading && /^[a-z0-9.-]+$/.test(key) ? key : ''];
  const archive = !menu && (reading || !page);
  const path = archive ? 'lessons/lesson-0' + lesson + '/index.html' + (anchor ? '#' + anchor : '') : page;
  const target = new URL('${prefix}' + path, current);
  for (const [name, value] of current.searchParams) {
    if (!['view', 'frame', 'contents', 'activity'].includes(name)) target.searchParams.append(name, value);
  }
  if (archive && reading) target.searchParams.set('view', view);
  if (menu || current.searchParams.get('contents') === '1' && !archive && page.startsWith('index.html#')) target.searchParams.set('contents', '1');
  const frame = Number(step?.[1] ?? current.searchParams.get('frame'));
  if (match && !archive && page.startsWith('index.html#') && Number.isSafeInteger(frame) && frame > 0) target.searchParams.set('frame', frame);
  location.replace(target.href);
</script></body></html>\n`;
}

export function renderSection7LessonRedirect(sequenceIndex) {
  return redirect('../section-7/', Number(sequenceIndex));
}

export function renderSection7LegacyRedirect(oldLesson) {
  if (!Object.hasOwn(v2, oldLesson)) throw new Error('Unknown Section 7 V2 lesson ' + oldLesson);
  return redirect('../course-v3/section-7/', v2[oldLesson].lesson, oldLesson);
}
