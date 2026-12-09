import { teachingDiagram } from './past-paper-teaching-diagrams.mjs';
const esc=(s='')=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const imgPath=asset=>'../..'+asset;
export function officialExtract(extract, label, reference) {
 const src=imgPath(extract.asset);
 return `<figure class="official-extract"><div class="official-page-scroll" tabindex="0" role="region" aria-label="${esc(label)}"><img src="${src}" width="${extract.width}" height="${extract.height}" alt="${esc(label+' · '+reference+' · PDF page '+extract.page)}" loading="lazy"></div><figcaption>${esc(label)} · ${esc(reference)} · PDF p${extract.page} · <a href="${src}" target="_blank" rel="noopener">Open full-size extract ↗</a></figcaption></figure>`;
}
function blocks(items, id) {
 return items.map((item,index)=>{
  if(typeof item==='string')return `<p>${esc(item)}</p>`;
  if(item.type==='code')return `<pre tabindex="0" class="exam-solution-code"><code>${esc(item.text)}</code></pre>`;
  if(item.type==='list')return `${item.label ? `<p>${esc(item.label)}</p>` : ''}<ul>${item.items.map(value=>`<li>${esc(value)}</li>`).join('')}</ul>`;
  if(item.type==='table'){
   const caption = item.caption ? `<caption>${esc(item.caption)}</caption>` : '';
   return `<div class="exam-table-scroll" tabindex="0" role="region" aria-label="${esc(item.caption ?? 'Teacher explanation table')}"><table>${caption}<thead><tr>${item.headers.map(h=>`<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${item.rows.map(r=>`<tr>${r.map((v,i)=>i?`<td>${esc(v)}</td>`:`<th scope="row">${esc(v)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  if(item.type==='diagram')return teachingDiagram(item.name,`${id}-${index}`);
  throw new Error(`Unsupported exam teaching block: ${item.type}`);
 }).join('');
}
const details=(title,content,role)=>`<details class="exam-reveal" data-exam-role="${role}"><summary>${title}</summary>${content}</details>`;
export const minuteRange=v=>Array.isArray(v)?v.join('–'):String(v);
export function renderPastPaperQuestions(lesson) {
 const questions=lesson.pastPaperQuestions;
 if(!questions.length)return `<aside class="exam-connection"><p>${esc(lesson.examConnection.text)}</p><ul>${lesson.examConnection.lessons.map(n=>`<li><a href="../lesson-${String(n).padStart(3,'0')}/#past-paper-questions">Past-paper work in Lesson ${String(n).padStart(3,'0')}</a></li>`).join('')}</ul></aside>`;
 const partCount=questions.reduce((n,q)=>n+q.parts.length,0),marks=questions.reduce((n,q)=>n+q.marks,0);
 const questionCount=new Set(questions.flatMap(q=>q.parts.map(p=>`${q.year}-${q.series}-${q.component}-${p.part.split('(')[0]}`))).size;
 return `<div class="exam-allocation"><p><strong>${questionCount} original question${questionCount===1?'':'s'} · ${partCount} selected part${partCount===1?'':'s'} · ${marks} marks</strong></p><p>Suggested independent working time: ${esc(minuteRange(lesson.examTiming))} minutes (teacher estimate).</p>${lesson.reviewMenu?'<p>This is a review menu. Select a coherent set for the lesson; the whole menu is not a timed examination paper.</p>':''}<p>Answer the original questions first. Open guidance, a teacher solution or the official mark scheme when needed. Only the named parts are assigned; extracts also retain their required shared context.</p></div>${questions.map((q,index)=>renderPastPaperQuestion(q,index,lesson)).join('')}`;
}

export function renderPastPaperQuestion(q, index, lesson) {
 const questionText = q.questionText?.length ? `<details class="visual-transcript" data-exam-role="question-text"><summary>Text version of the question</summary>${blocks(q.questionText,q.id+'-question-text')}</details>` : '';
 const originalQuestion = `<section class="official-question" data-exam-role="original-question" aria-label="Original question">${questionText}${q.qp.extracts.map(e=>officialExtract(e,'Official question',q.qp.filename)).join('')}${q.inserts?.length?`<section class="original-insert"><h4>Original insert · reference material</h4>${q.inserts.map(e=>officialExtract(e,'Official insert',e.filename)).join('')}</section>`:''}</section>`;
 const questionSheet = lesson.collapsibleQuestion ? `<details class="exam-question-sheet" open><summary>Original question</summary>${originalQuestion}</details>` : originalQuestion;
 return `<article class="exam-question" id="${q.id.toLowerCase()}" data-question-id="${q.id}" data-source-ref="${esc(q.sourceRef)}" data-command-word="${esc(q.commandWord)}" data-objectives="${q.objectiveIds.join(' ')}"><header class="exam-heading"><p class="source-kind">Original question · Cambridge ${q.syllabusCode}/${q.component}</p><h3>${index+1}. ${esc(q.title)}</h3><p>${esc(q.sourceRef)} · <strong>${q.marks} marks</strong></p><p>Selected parts: ${q.parts.map(p=>`${esc(p.part)} [${p.marks}]`).join('; ')}.</p></header>${questionSheet}${q.marks <= 2 && q.parts.length === 1 && !lesson.separateExamGuidance ? details('Teacher solution and explanation',blocks(q.reading,q.id+'-reading')+blocks(q.solution,q.id+'-solution')+blocks(q.marking,q.id+'-marking')+blocks(q.mistakes,q.id+'-mistakes'),'solution')+details('Official mark scheme',q.ms.extracts.map(e=>officialExtract(e,'Official mark scheme',q.ms.filename)).join(''),'mark-scheme') : details('Reading the question — teacher guidance',blocks(q.reading,q.id+'-reading'),'reading')+details('Solution / model answer — teacher-written',blocks(q.solution,q.id+'-solution'),'solution')+details('Official mark scheme',q.ms.extracts.map(e=>officialExtract(e,'Official mark scheme',q.ms.filename)).join(''),'mark-scheme')+details('Why this earns marks — teacher explanation',blocks(q.marking,q.id+'-marking'),'marking-explanation')+details('Common mistakes — teacher analysis',blocks(q.mistakes,q.id+'-mistakes'),'mistakes')}<p class="exam-source-link"><a href="${q.accessUrl}" target="_blank" rel="noopener">Cambridge past-paper access page ↗</a> · Source references and page numbers are shown with each extract. © Cambridge University Press &amp; Assessment / UCLES.</p></article>`;
}
