import links from './curriculum/section6-links.json' with {type:'json'};

// Resolve published bookmarks from the stable material identifiers, independently of the old pages.
const lessons = {
  33: { start: 'personal-record', summary: 'properties-summary', paper: 'e045' },
  34: { start: 'account-rights', summary: 'system-measures-summary', paper: 'e046' },
  35: { start: 'virus-and-spyware', summary: 'threat-controls-summary', paper: 'e047' },
  36: { start: 'data-methods-summary', summary: 'data-methods-summary', paper: 'e045' },
  37: { start: 'validation-verification', summary: 'verification-methods-summary', paper: 'e6i01' },
};
const topicStarts = {
  's6-1-1': 'personal-record', 's6-1-2': 'system-and-data', 's6-1-3': 'account-rights',
  's6-1-4': 'virus-and-spyware', 's6-1-5': 'risk-reduction-summary', 's6-1-6': 'data-methods-summary',
  's6-2-1': 'validation-verification', 's6-2-2': 'range-limit', 's6-2-3': 'entry-verification',
};
const v2 = {
  31: { lesson: 33, topics: { '01': 'personal-record', '02': 'system-and-data' }, questions: ['properties-summary', 'protection-targets-summary', 'rescue-register'] },
  32: { lesson: 35, topics: { '04': 'virus-and-spyware', '05': 'risk-reduction-summary' }, questions: ['threat-controls-summary', 'hackers-access', 'data-methods-summary'] },
  33: { lesson: 34, topics: { '03': 'account-rights', '06': 'data-methods-summary' }, questions: ['firewall-rules', 'account-rights', 'two-volunteers'] },
  34: { lesson: 37, topics: { '07': 'validation-verification', '08': 'entry-verification' }, questions: ['integrity-purpose-summary', 'validation-methods-summary', 'entry-verification'] },
};
const papers = ['e045', 'e046', 'e047', 'e048', 'e049', 'e050', 'e6s01', 'e6s02', 'e6s03', 'e6s04', 'e6s05', 'e6i01', 'e6i02', 'e6i03', 'e6i04'];
const pad = value => String(value).padStart(3, '0');
const materialPages = {
  'security-example':'personal-record', 'privacy-example':'personal-record', 'integrity-example':'personal-record',
  'properties-table':'properties-summary', 'two-protection-targets':'system-and-data', 'two-failures':'protection-targets-summary',
  'user-accounts':'account-rights', passwords:'password-authentication', 'encryption-overview':'encryption-keys',
  'key-pair-basics':'public-key-pair', 'public-key-encryption':'public-key-pair',
  'signature-problem':'signature-need', 'signature-digest':'digital-signature-trace', 'signature-prerequisites':'signature-need',
  'signature-process':'signature-summary', 'signature-contrast':'signature-summary', 'encryption-vs-signature':'encryption-signature-summary',
  biometrics:'biometric-match', 'biometrics--3':'biometric-examples', 'firewall-first-rule':'firewall-rules', 'firewall-process':'firewall-rules',
  'antivirus-process':'antivirus-response', 'antispyware-process':'antispyware-response', 'complementary-controls':'system-measures-summary',
  'virus-route':'virus-and-spyware', 'spyware-route':'virus-and-spyware', 'hacker-route':'hackers-access',
  'phishing-route':'phishing-pharming', 'pharming-route':'phishing-pharming', 'threat-controls-table':'threat-controls-summary',
  'encryption-full':'data-methods-summary', 'encryption-description':'encryption-methods-summary',
  'access-rights':'data-methods-summary','access-rights-exam':'account-rights',
  'validation-intro':'validation-verification','verification-intro':'validation-verification',
  'validation-verification-table':'integrity-purpose-summary', 'range-check':'range-limit','limit-check':'range-limit',
  'format-check':'id-rules','length-check':'id-rules','presence-check':'id-rules','existence-check':'id-rules',
  'check-digit':'check-digit','visual-double-entry':'entry-verification','byte-parity':'byte-parity',
  'block-parity':'block-parity-check',checksum:'checksum',
};
const activities = {
  'encryption-overview--3':['shared-key','public-key-pair'], 'key-pair-basics':['key-pair','public-key-pair'],
  'public-key-encryption':['public-key','public-key-pair'], 'signature-process':['sign-verify','signature-summary'],
  'signature-contrast':['signature-map','signature-summary'], 'firewall-process':['firewall','firewall-rules'],
  'antivirus-process--3':['antivirus','antivirus-response'], 'antispyware-process--3':['antispyware','antispyware-response'],
  'encryption-full':['stored-file','data-methods-summary'], 'access-rights':['access-rights','data-methods-summary'],
  'byte-parity--3':['parity','parity-summary'], 'checksum--2':['checksum','checksum-summary'],
};

export function section6LessonStart(sequenceIndex) {
  return lessons[sequenceIndex].start;
}

function redirect(prefix, lessonNumber, oldNumber) {
  const lesson = lessons[lessonNumber];
  const start = lesson?.start ?? 'opening';
  const targets = {};
  const page = id => 'index.html#' + id;
  for (const [key,id] of Object.entries(topicStarts)) targets[key] = page(id);
  for (const [key,id] of Object.entries(materialPages)) targets['s6-' + key] = page(id);
  for (const [key,[activity,id]] of Object.entries(activities)) targets['s6-' + key] = 'index.html?activity=' + activity + '#' + id;
  for (const id of papers) targets[id] = targets['paper-' + id] = page('paper-' + id);
  for (const [number, info] of Object.entries(lessons)) {
    for (const group of links[number]) {
      if (group.number && topicStarts[group.id]) targets[group.number] = page(topicStarts[group.id]);
      if (group.papers?.length && group.id.includes('checkpoint')) {
        const type = number === '36' ? 'security' : 'integrity';
        targets[group.id] = targets[group.id + '-start'] = 'checkpoints.html#' + type;
        group.papers.forEach((id,i) => {
          targets['attempt-' + id.toLowerCase()] = targets[group.id + '--' + (i+1)] = 'checkpoints.html#' + type + '-' + id.toLowerCase();
        });
      }
      (group.materials ?? []).forEach((mat,i) => {
        const target = targets[mat.id];
        if (!target) throw Error('Unmapped Section 6 material: ' + mat.id);
        targets[group.id + '--' + (i+1)] = targets[group.number + '--' + (i+1)] = target;
      });
    }
    targets['lesson-' + pad(number)] = page(info.start);
  }
  targets['s6-security-exit-ticket'] = targets['s6-security-exit-ticket-question'] = 'checkpoints.html#exit-ticket';
  if (lesson) {
    targets.summary = page(lesson.summary);
    targets['last-material'] = page(lesson.summary);
    targets['past-paper-questions'] = targets['additional-papers'] = targets['original-exam-style-question'] = page('paper-' + lesson.paper);
    targets.practice = 'reading.html#practice-' + pad(lessonNumber);
  }
  if (oldNumber) {
    const { topics, questions } = v2[oldNumber];
    for (const [number, slide] of Object.entries(topics)) {
      targets['knowledge-s6-' + number] = targets['materials-' + pad(oldNumber) + '-s6-' + number] = targets['s6.' + number] = page(slide);
    }
    questions.forEach((slide,i) => { targets['q-l' + pad(oldNumber) + '-0' + (i+1)] = page(slide); });
    targets.practice = page(questions[0]);
  }
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Security, privacy and data integrity · AS Computer Science 9618</title><link rel="icon" href="data:"></head>
<body><main><a href="${prefix}index.html#${start}">Open the Section 6 lesson</a>
<p><a href="${prefix}reading.html#${lesson ? 'lesson-' + pad(lessonNumber) : 'lessons'}">Read or print the lesson</a></p>
${oldNumber === 33 ? '<p><a href="' + prefix + 'index.html#data-methods-summary">Open encryption and access rights</a></p>' : ''}</main>
<script>
  const current = new URL(location.href);
  const routes = ${JSON.stringify(targets)};
  let key = '';
  try { key = decodeURIComponent(current.hash.slice(1)).toLowerCase(); } catch { /* Use the lesson opening. */ }
  const step = key.match(/~step=(\\d+)$/);
  const base = key.replace(/~step=\\d+$/, '').replace(/-(?:notes|lab)$/, '');
  const targetFor = id => Object.hasOwn(routes, id) ? routes[id] : null;
  const matched = targetFor(base) || targetFor(base.split('--')[0]);
  const practice = /^s6-l0([1-5])-q(\\d+)$/.exec(base);
  const counts = [4,8,6,5,12];
  let path = matched || 'index.html#${start}';
  if (practice && +practice[2] >= 1 && +practice[2] <= counts[+practice[1]-1]) path = 'reading.html#' + base;
  const target = new URL('${prefix}' + path, current);
  const reading = ['reading', 'print'].includes(current.searchParams.get('view'));
  const menu = ['lesson-menu', 'lesson-contents'].includes(base);
  if (reading && !menu && target.pathname.endsWith('/index.html')) {
    target.pathname = target.pathname.replace(/index\\.html$/, 'reading.html');
    target.searchParams.delete('activity');
    if (!matched) target.hash = '${lesson ? 'lesson-' + pad(lessonNumber) : 'lessons'}';
  }
  for (const [name,value] of current.searchParams) if (!['view','activity','frame','contents'].includes(name)) target.searchParams.append(name,value);
  if (menu || ${oldNumber === 33} && !key && !reading) target.searchParams.set('contents','1');
  if (step && matched && !target.searchParams.has('activity') && target.pathname.endsWith('/index.html')) target.searchParams.set('frame',step[1]);
  location.replace(target.href);
</script></body></html>\n`;
}
export function renderSection6LessonRedirect(sequenceIndex) {
  if (!lessons[sequenceIndex]) throw new Error('Unknown Section 6 lesson ' + sequenceIndex);
  return redirect('../section-6/', sequenceIndex);
}

export function renderSection6LegacyRedirect(oldLesson) {
  if (!v2[oldLesson]) throw new Error('Unknown Section 6 V2 lesson ' + oldLesson);
  return redirect('../course-v3/section-6/', v2[oldLesson].lesson, oldLesson);
}

export function renderSection6PresentationRedirect() {
  return redirect('./');
}
