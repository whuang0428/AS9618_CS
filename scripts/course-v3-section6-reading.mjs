// Build the script-free reading and print view from the same pages used for projection.
import { readSection6Deck } from './course-v3-section6-deck-contract.mjs';
import writtenPractice from './curriculum/written-practice.json' with {type:'json'};
import photos from '../web/course-v3/section-6/photos.js';

const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const lessonTitles = ['Security, privacy and integrity', 'Protecting systems', 'Threats and precautions', 'Protecting stored data', 'Data integrity'];
const controls = /<button\b[^>]*>[\s\S]*?<\/button>|<label\b[^>]*>[\s\S]*?<\/label>/gi;
function readPhotos(id) {
  return Object.entries(photos).filter(([,p])=>p.slide===id).map(([name,p])=>{
    const file = 'media/' + name;
    const terms = p.terms ? ` · <a href="${escape(p.terms)}">Reuse terms</a>` : '';
    return `<figure><a href="${file}"><img loading="lazy" src="${file}" alt="${escape(p.alt)}"></a>
<figcaption>${escape(p.caption)} · ${escape(p.credit)} · <a href="${escape(p.source)}">Source</a>${terms}</figcaption></figure>`;
  }).join('');
}

function readPractice(questions, number) {
  const material = questions.map(q => {
    const t = q.table;
    const table = t ? '<table><caption>' + escape(t.title) + '</caption><thead><tr>' +
      t.headers.map(h => '<th>' + escape(h) + '</th>').join('') + '</tr></thead><tbody>' +
      t.rows.map(row=>'<tr>'+row.map(c=>'<td>'+escape(c)+'</td>').join('')+'</tr>').join('') + '</tbody></table>' : '';
    return `<article id="${q.id.toLowerCase()}"><h3>${escape(q.id)} · ${q.marks} marks</h3><p>${escape(q.prompt)}</p>${table}
<details><summary>Marking points</summary><ul>${q.answerPoints.map(s=>'<li>'+escape(s)+'</li>').join('')}</ul>
<p class="practice-common-error"><strong>Common error</strong> · ${escape(q.commonError)}</p></details></article>`;
  }).join('');
  return `<section id="practice-${number}"><h3>Additional written practice</h3>${material}</section>`;
}

function readQuestion(slide) {
  const task = slide.material ?? slide.task;
  const originals = (images, label) => (images || []).map((image, i) =>
    `<a href="${escape(image.src)}">${label} ${i + 1}</a>`).join(' · ');
  return `<p><b>${task.marks} marks</b> · ${escape(task.source || task.kind || 'Teacher-written')}</p>
${task.question}<p>${originals(task.images, 'Original question')}</p>
<details><summary>Marking points</summary><ul>${task.points.map(s => '<li>' + escape(s) + '</li>').join('')}</ul>
<p>${originals(task.markImages, 'Official mark scheme')}</p><details><summary>Sample answer</summary><div>${task.sample}</div></details></details>`;
}
function readSlide(slide) {
  const link = 'index.html#' + slide.id;
  let content;
  if (slide.task || slide.paper) content = readQuestion(slide);
  else {
    const frames = (slide.frames ?? []).map((frame, index) => {
      const body = slide.readingFrame?.(index) ?? frame.html;
      return `<section class="snapshot"><h4>Step ${index + 1}</h4>${body}${frame.note ? '<p>' + escape(frame.note) + '</p>' : ''}</section>`;
    });
    content = ((slide.visual ?? '') + frames.join('')).replace(controls, '') + readPhotos(slide.id);
    if (slide.id === 'signature-summary') content += '<figure><img src="media/signature-complete.svg" alt="The teacher signs a digest and the office verifies the message and signature."><figcaption><a href="media/signature-complete.svg">Full digital signature diagram</a></figcaption></figure>';
  }
  // Each projected slide has its own DOM. Namespace the shared arrow marker on the continuous page.
  content = content.replaceAll('id-route-tip', slide.id + '-route-tip');
  return `<article id="${slide.id}"><h3>${escape(slide.title)}</h3>${content}<p class="back"><a href="${link}">Open this slide</a> · <a href="#lessons">Lesson contents</a></p></article>`;
}
export function renderSection6Reading() {
  const slides = readSection6Deck();
  const lessons = lessonTitles.map((title, i) => {
    const number = String(33 + i).padStart(3, '0');
    const pages = slides.filter(slide => slide.lesson === 33 + i);
    const contents = pages.map(slide => `<li><a href="#${slide.id}">${escape(slide.title)}</a></li>`).join('');
    const practice = readPractice(writtenPractice[33+i], number);
    return {number,title,html:`<section id="lesson-${number}"><h2>Lesson ${number} · ${title}</h2><details><summary>Pages in this lesson</summary><ul>${contents}</ul></details>${pages.map(readSlide).join('\n')}${practice}</section>`};
  });
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Section 6 · Reading and print</title><link rel="icon" href="data:,">
${['deck','security','identity-scenes','security-defence','integrity','reading'].map(css=>'<link rel="stylesheet" href="'+css+'.css">').join('')}</head>
<body class="chapter-reading"><main><h1 id="opening">Security, privacy and data integrity</h1>
<nav id="lessons" aria-label="Lesson contents"><h2>Reading and print</h2><ol start="33">${lessons.map(l=>'<li><a href="#lesson-'+l.number+'">'+l.title+'</a></li>').join('')}</ol>
<a href="index.html">Interactive presentation</a> · <a href="checkpoints.html#security">20-mark security checkpoint</a> · <a href="checkpoints.html#integrity">17-mark integrity checkpoint</a></nav>
${lessons.map(l=>l.html).join('\n')}</main></body></html>\n`;
}
