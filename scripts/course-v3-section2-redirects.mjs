// The lesson routes used three kinds of anchors: local unit numbers, named
// concepts with teaching phases, and the paper IDs displayed to students.
const lessons = {
  7: {
    title: 'Network scope and services', start: 'why-network',
    units: ['why-network', 'server-requests', 'client-processing'],
    practice: 'model-choice-transfer', summary: 'network-scope-summary',
    papers: { e2d01: 'paper-e2d01', e011: 'paper-e011', e012: 'paper-e012' },
    concepts: {
      'network-purpose': { page: 'why-network', recap: 'network-scope-summary' },
      'lan-wan': { page: 'lan-wan-sites', recap: 'network-scope-summary', papers: 'paper-e2d01' },
      'service-models': { page: 'server-requests', explain: ['server-requests', 'service-models-summary', 'peer-roles', 'model-selection'], worked: 'model-selection', experiment: 'service-outage', check: 'model-choice-transfer', recap: 'service-models-summary', papers: 'paper-e011' },
      'client-processing': { page: 'client-processing', check: 'clients-transfer', recap: 'client-types-summary', papers: 'paper-e012' }
    }
  },
  8: {
    title: 'Network topologies', start: 'network-topology',
    units: ['network-topology', 'topology-design'], practice: 'topology-transfer', summary: 'topology-paths-summary',
    papers: { e013: 'paper-e013', e2d02: 'paper-e2d02' },
    concepts: {
      'topology-paths': { page: 'network-topology', explain: ['bus-path', 'star-path', 'mesh-path', 'hybrid-path'], worked: ['star-path', 'mesh-path', 'mesh-path'], experiment: 'topology-fault-lab', check: 'star-path', recap: 'topology-paths-summary', papers: 'paper-e013' },
      'topology-failure': { page: 'topology-fault-lab', experiment: 'topology-fault-lab', check: 'topology-design', recap: 'topology-paths-summary', papers: 'paper-e2d02' }
    }
  },
  9: {
    title: 'Cloud computing', start: 'cloud-resources',
    units: ['cloud-resources', 'cloud-deployment', 'cloud-deployment', 'cloud-dependence'],
    practice: 'cloud-transfer', summary: 'cloud-comparison-summary',
    papers: { e014: 'paper-e014' },
    concepts: {
      'cloud-resources': { page: 'cloud-resources', worked: 'cloud-backup', recap: 'cloud-comparison-summary' },
      'cloud-models': { page: 'cloud-deployment', experiment: 'cloud-dependence', check: 'cloud-transfer', recap: 'cloud-models-summary' },
      'cloud-choice': { page: 'cloud-dependence', worked: ['cloud-comparison-summary', 'cloud-comparison-summary', 'cloud-backup'], check: 'cloud-transfer', recap: 'cloud-comparison-summary', papers: 'paper-e014' }
    }
  },
  10: {
    title: 'Transmission media', start: 'signal-carriers',
    units: ['wired-wireless-choice', 'copper-and-fibre', 'microwave-link', 'satellite-relay', 'transmission-media-summary'],
    practice: 'hospital-link-transfer', summary: 'transmission-media-summary',
    papers: { e015: 'paper-e015' },
    concepts: {
      'copper-fibre': { page: 'copper-and-fibre' },
      'wireless-wifi': { page: 'radio-wifi', worked: 'wireless-access-point', check: 'wired-wireless-choice' },
      'microwave-links': { page: 'microwave-link', check: 'hospital-link-transfer' },
      'satellite-links': { page: 'satellite-relay' },
      'choose-media': { page: 'transmission-media-summary', worked: 'wired-wireless-choice', check: 'hospital-link-transfer', papers: 'paper-e015' }
    }
  },
  11: {
    title: 'LAN equipment and Ethernet', start: 'network-interfaces',
    units: ['network-interfaces', 'bridge-hardware', 'repeater-hardware', 'router-hardware', 'collision-sequence'],
    practice: 'segment-transfer', summary: 'lan-hardware-summary',
    papers: { e2d03: 'paper-e2d03', e016: 'paper-e016', e017: 'paper-e017' },
    concepts: {
      'lan-interfaces': { page: 'network-interfaces', explain: ['network-interfaces', 'wireless-interface', 'wireless-access-point', 'network-interfaces'], worked: ['wireless-interface', 'wireless-access-point', 'switch-draw'], recap: 'lan-hardware-summary' },
      'switch-server': { page: 'switch-learning', explain: ['ethernet-frame', 'switch-learning', 'server-requests', 'switch-draw'], recap: 'lan-hardware-summary' },
      'bridge-repeater': { page: 'bridge-repeater', explain: ['bridge-hardware', 'bridge-repeater', 'repeater-signal', 'lan-hardware-summary'], worked: ['bridge-repeater', 'bridge-repeater', 'repeater-signal'], check: 'segment-transfer' },
      'router-boundaries': { page: 'router-next-hop', recap: 'lan-hardware-summary', papers: 'paper-e2d03' },
      'ethernet-frames': { page: 'ethernet-frame', explain: ['ethernet-frame', 'ethernet-frame', 'ethernet-frame', 'ethernet-modes'], recap: 'ethernet-summary' },
      'collision-recovery': { page: 'collision-sequence', experiment: 'collision-lab', check: 'studio-traffic', recap: 'ethernet-summary', papers: 'paper-e016' }
    }
  },
  12: {
    title: 'Bit streaming', start: 'bit-streaming',
    units: ['bit-streaming', 'buffer-balance'], practice: 'commentary-transfer', summary: 'stream-rates-summary',
    papers: { e018: 'paper-e018' },
    concepts: {
      'streaming-methods': { page: 'bit-streaming', explain: ['bit-streaming', 'live-and-recorded', 'real-time-chain', 'buffer-balance'], recap: 'streaming-methods-summary' },
      'bit-rates': { page: 'video-bit-rate', recap: 'stream-rates-summary' },
      'buffer-change': { page: 'buffer-balance', experiment: 'stream-buffer-lab', recap: 'stream-rates-summary' },
      'streaming-adaptation': { page: 'stream-buffer-lab', check: 'commentary-transfer', recap: 'stream-rates-summary', papers: 'paper-e018' }
    }
  },
  13: {
    title: 'Internet services and access', start: 'internet-and-web',
    units: ['internet-and-web', 'modem-pstn', 'pstn-circuit', 'dedicated-lines', 'cell-phone-network'],
    practice: 'festival-access', summary: 'fixed-access-summary',
    papers: { e019: 'telephone-paper', e2d04: 'phone-paper' },
    concepts: {
      'internet-www': { page: 'internet-and-web', check: 'service-evidence', recap: 'internet-web-summary' },
      'modem-signals': { page: 'modem-pstn', recap: 'fixed-access-summary' },
      'pstn-links': { page: 'pstn-circuit', recap: 'fixed-access-summary', papers: 'telephone-paper' },
      'dedicated-links': { page: 'dedicated-lines', worked: 'dedicated-line-capacity', recap: 'fixed-access-summary' },
      'cellular-links': { page: 'cell-phone-network', check: 'festival-access', recap: 'cell-access-summary', papers: 'phone-paper' }
    }
  },
  14: {
    title: 'IP addressing and resource retrieval', start: 'ip-interface',
    units: ['ip-interface', 'subnet-prefix', 'public-private-ip', 'static-dynamic-ip', 'url-parts'],
    practice: 'clinic-addresses', summary: 'url-dns-summary',
    // The original E020 group bundled three subquestions. Its first is Q7(a).
    papers: { e020: 'server-address-paper', e2d05: 'browser-paper' },
    concepts: {
      'ip-formats': { page: 'ip-interface', explain: ['ip-interface', 'ipv4-format', 'ipv6-format', 'ip-format-summary'], worked: 'ip-format-summary', check: 'address-check-paper', recap: 'ip-format-summary' },
      subnets: { page: 'subnet-prefix', explain: ['subnet-prefix', 'subnet-next-hop', 'subnet-next-hop', 'why-subnet', 'subnet-summary'], worked: 'subnet-next-hop', experiment: 'subnet-next-hop', recap: 'subnet-summary' },
      'public-private': { page: 'public-private-ip', recap: 'address-types-summary' },
      'static-dynamic': { page: 'static-dynamic-ip', check: 'clinic-addresses', recap: 'address-types-summary', papers: 'server-address-paper' },
      'url-parts': { page: 'url-parts', recap: 'url-dns-summary' },
      'dns-delivery': { page: 'dns-resolution', experiment: 'dns-cache-lab', check: 'resource-transfer', recap: 'url-dns-summary', papers: 'browser-paper' }
    }
  }
};

function lessonData(sequenceIndex) {
  const lesson = lessons[sequenceIndex];
  if (!lesson || !Object.hasOwn(lessons, sequenceIndex)) throw new RangeError(`Unknown Section 2 lesson: ${sequenceIndex}`);
  return lesson;
}

export function section2LessonStart(sequenceIndex) {
  return lessonData(sequenceIndex).start;
}

function lessonAliases(lesson) {
  const paper = Object.values(lesson.papers)[0];
  const aliases = {
    ...lesson.papers, practice: lesson.practice, summary: lesson.summary,
    'visual-and-core': lesson.start, 'past-paper-questions': paper, 'original-exam-style-question': paper
  };
  lesson.units.forEach((slide, i) => { aliases['unit-' + (i + 1)] = slide; });
  for (const [name, {page, ...phases}] of Object.entries(lesson.concepts)) {
    aliases[name] = page;
    for (const [phase, target] of Object.entries(phases)) {
      const key = name + '--' + phase;
      if (Array.isArray(target)) {
        aliases[key] = target[0];
        target.forEach((slide, i) => { aliases[key + '-' + (i + 1)] = slide; });
      } else {
        aliases[key] = target;
      }
    }
  }
  return aliases;
}

// These are the six pre-V3 lessons (not the eight course-v3 lesson numbers).
// Their knowledge-* and materials-* fragments used syllabus IDs.
const archived = {
  7: { successors: [7], first: 1, points: ['why-network', 'server-requests', 'client-processing'] },
  8: { successors: [8], first: 4, points: ['network-topology', 'topology-paths-summary'] },
  9: { successors: [9, 10], first: 6, points: ['cloud-resources', 'wired-wireless-choice', 'signal-carriers'] },
  10: { successors: [11], first: 9, points: ['network-interfaces', 'router-hardware', 'ethernet-frame'] },
  11: { successors: [12, 13], first: 12, points: ['bit-streaming', 'internet-and-web', 'modem-pstn'] },
  12: { successors: [14], first: 15, points: ['ip-interface', 'url-parts'] }
};

function renderRedirect(path, topics, extraAliases = {}) {
  const choices = topics.map(lesson => ({ title: lesson.title, start: lesson.start, aliases: lessonAliases(lesson) }));
  const split = choices.length > 1;
  const links = choices.map(topic => `<li><a href="${path}#${topic.start}">${topic.title}</a></li>`).join('');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Communication · AS Computer Science 9618</title><link rel="icon" href="data:">
${split ? '<link rel="stylesheet" href="../course-v3/course.css">' : ''}</head>
<body><main><section class="course-hero migration-notice"><h1>Section 2 · Communication</h1>
<p>${split ? 'Choose the topic you want to review.' : 'Continue to the current lesson.'}</p>
<ul class="migration-options">${links}</ul>
${split ? '<p><a class="migration-link" href="../course-v3/index.html">Open the complete course →</a></p>' : ''}</section></main>
<script>
  const choices = ${JSON.stringify(choices)};
  const extra = ${JSON.stringify(extraAliases)};
  const current = new URL(location.href);
  const target = new URL('${path}', current);
  target.search = current.search;
  target.searchParams.delete('view');
  let bookmark = current.hash.slice(1).toLowerCase();
  try { bookmark = decodeURIComponent(bookmark).toLowerCase(); } catch { /* Fallback for malformed links. */ }
  const phase = bookmark.includes('--') ? bookmark.replace(/-\\d+$/, '') : bookmark;
  const keys = [bookmark, phase, phase.split('--')[0]];
  const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
  const destinations = choices.map(choice => {
    const match = keys.find(key => own(choice.aliases, key));
    return match ? choice.aliases[match] : '';
  });
  const matches = destinations.filter(Boolean);
  const menu = bookmark === 'lesson-contents' || bookmark === 'lesson-menu';
  if (menu) target.searchParams.set('contents', '1');
  const slide = own(extra, bookmark) ? extra[bookmark] : matches.length === 1 ? matches[0] : '';
  if (slide || menu || choices.length === 1) {
    target.hash = slide || choices[0].start;
    location.replace(target.href);
  } else {
    document.querySelectorAll('main li a').forEach((link, i) => {
      target.hash = destinations[i] || choices[i].start;
      link.href = target.href;
    });
  }
</script></body></html>\n`;
}

export function renderSection2LessonRedirect(sequenceIndex) {
  return renderRedirect('../section-2/index.html', [lessonData(sequenceIndex)]);
}

export function renderSection2UnitRedirect(unitNumber) {
  return renderRedirect('../index.html', [lessonData(Number(unitNumber) + 6)]);
}

export function renderSection2LegacyRedirect(oldLessonNumber) {
  if (!Object.hasOwn(archived, oldLessonNumber)) throw new RangeError(`Unknown pre-V3 Section 2 lesson: ${oldLessonNumber}`);
  const { successors, first, points } = archived[oldLessonNumber];
  const extra = {};
  points.forEach((slide, index) => {
    const id = 's2-' + String(first + index).padStart(2, '0');
    extra['knowledge-' + id] = slide;
    extra['materials-' + String(oldLessonNumber).padStart(3, '0') + '-' + id] = slide;
  });
  return renderRedirect('../course-v3/section-2/index.html', successors.map(lessonData), extra);
}
