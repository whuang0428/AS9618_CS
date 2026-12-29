import {escapeHtml as esc} from './shared/escape-html.mjs';

const code = n => String(n).padStart(3,'0');
export function renderChecks(section,lessons) {
  const groups = lessons.filter(l=>l.section===section);
  const content = groups.map(({sequenceIndex,independentChecks,knowledgeUnits})=>{
    const id=code(sequenceIndex);
    if(!independentChecks.length) throw Error('No independent work in lesson '+id);
    const questions = independentChecks.map(({after,prompt,objective},index)=>{
      const unit=knowledgeUnits.find(u=>u.id===after);
      if(!unit || (objective && !unit.objectiveIds.includes(objective))) throw Error('Invalid check target '+id+'/'+after);
      return `<article id="check-${id}-${index+1}"><p><strong>${id}.${index+1}</strong> ${esc(prompt)}</p>
        <div class="lines" aria-hidden="true"></div><a href="index.html#${after}">Review after answering · Lesson ${id}</a></article>`;
    }).join('');
    return `<section id="lesson-${id}"><h2>Lesson ${id}</h2>${questions}</section>`;
  }).join('');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Independent checks · Section ${section} · AS 9618</title><link rel="icon" href="data:,">
<style>
*{box-sizing:border-box}body{margin:auto;padding:2em 5%;max-width:56rem;font:18px/1.55 system-ui,sans-serif;color:#153332;background:#fffdf6}
a,strong{color:#126052;text-underline-offset:.2em}strong{font-variant-numeric:tabular-nums;margin-right:.5rem}nav{display:flex;flex-wrap:wrap;gap:.7em;font-weight:600}
header a{display:inline-block;padding:.35em .6em;border:1px solid;border-radius:4px}h1{line-height:1.1;margin:.45em 0}h2{font-size:1.1em;margin:0}
section{margin-top:2rem;padding-top:1em;border-top:2px solid #235b52}article{padding-bottom:.8em}article a{font-size:.88em}
section:target h2,article:target strong{background:#ffe59a}p{margin:.8em 0;overflow-wrap:anywhere}
@page{size:A4;margin:15mm}
@media print{body{max-width:none;color:black;font-size:12pt;padding:0;background:white}nav,a{display:none}h1{font-size:17pt}section{margin-top:1em;padding-top:.35em}h2{break-after:avoid}article{break-inside:avoid;padding-bottom:0}.lines{height:21mm;border-block:1px solid #aaa;position:relative}.lines:before{content:"";position:absolute;inset:7mm 0;border-block:1px solid #aaa}}
</style></head><body><header><nav><a href="index.html">Back to section ${section}</a>${section===7 ? '<button type="button" onclick="window.print()" style="color:#126052;background:none;border:1px solid;border-radius:4px;padding:.35em .6em;font:inherit;cursor:pointer">Print</button>' : ''}</nav>
<h1>Independent checks · Section ${section}</h1><p>AS 9618　/　Work on paper. Show your reasoning in English. Use a separate sheet for larger diagrams or tables. Check the lesson only after your attempt.</p>
<nav aria-label="Choose a lesson">${groups.map(l=>`<a href="#lesson-${code(l.sequenceIndex)}">${code(l.sequenceIndex)}</a>`).join('')}</nav></header>
<main>${content}</main>${section===7 ? '<script src="book.js"></script>' : ''}</body></html>\n`;
}
