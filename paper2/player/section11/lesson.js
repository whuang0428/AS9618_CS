(() => {
  const pages = new Map();
  function walk(id,title,labels,render) {
    if (pages.has(id)) throw Error('Duplicate demonstration '+id);
    pages.set(id,{id,title,labels,render,state:{}});
  }
  const esc = text => String(text).replace(/[<>&"']/g,m=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[m]));
  function pick(key,current,choices,label,go=0) {
    return `<div class="x11-pick" role="group" aria-label="${esc(label||key)}">${label?`<span>${esc(label)}</span>`:''}${Object.entries(choices).map(([id,value])=>`<button data-pick="${esc(key)}" data-value="${esc(id)}" ${go==null?'':`data-go="${go}"`} aria-pressed="${String(current)===id}">${value}</button>`).join('')}</div>`;
  }
  function code(source,focus=[]) {
    const on = new Set([focus].flat());
    return `<pre class="x11-code">${source.split('\n').map((line,i)=>`<code class="${on.has(i)?'lit':''}" data-number="${i+1}">${esc(line)||' '}</code>`).join('')}</pre>`;
  }
  function table(head,rows,cls='') {
    return `<table class="x11-table ${cls}"><thead><tr>${head.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(x=>`<td>${x??''}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }
  const split=(a,b,cls='')=>`<div class="x11-split ${cls}"><section>${a}</section><section>${b}</section></div>`;
  const tag=html=>`<h2 class="x11-tag">${html}</h2>`;
  const lead=html=>`<p class="x11-lead">${html}</p>`;
  const ask=html=>`<p class="x11-ask">${html}</p>`;
  const note=html=>`<p class="x11-note">${html}</p>`;
  const hit=(html,on=true)=>on?`<mark class="x11-hit">${html}</mark>`:html;
  // Old decks numbered panels from 1. Each array maps the former suffixes
  // -2, -3, ... to the same operation in the new demonstration.
  const panels={
    'program-booking-comparisons':[8],
    'program-booking-if':[3],
    'program-booking-numeric-routines':[4,6],
    'program-booking-string-positions--strings':[3,4,6,8],
    'program-booking-string-positions--part4':[3],
    'program-booking-function-return--func':[2,3,11,13],
    'program-booking-complete-design--booking':[2,3,4,5,10,11],
    'program-booking-data--worked':[3,5],
    'program-booking-input-output--worked':[4,5],
    'program-booking-arithmetic--explain':[2,3,5],
    'program-booking-div-mod--explain':[2,3,4,6,8],
    'program-booking-logic--worked':[5,7],
    'program-booking-nested-if--worked':[6,7],
    'program-booking-for-bounds--worked':[6,6],
    'program-booking-nested-for--worked':[8,10],
    'program-booking-loop-choice--worked':[5,5],
    'program-booking-attempt-limit--worked':[4,5],
    'program-booking-flowchart--worked':[5,6],
    'program-booking-string-join--worked':[5,5],
    'program-booking-supplied-interface--worked':[8,8],
    'program-booking-procedure--worked':[4,6],
    'program-booking-by-reference--worked':[5,6],
    'program-booking-return-paths--worked':[4,6,6],
    'program-booking-complete-control--worked':[6,7],
    'program-booking-complete-interfaces--worked':[3,8,8],
  };
  // Keep old experiment links for the editable lab. The guided walk starts at -01.
  function stepId(id,n) {
    const guided=id.endsWith('--experiment')&&id!=='program-booking-div-mod--experiment';
    if(n===1&&!guided)return id;
    return id+'-'+(panels[id]||guided?String(n).padStart(2,'0'):n);
  }
  function stepNumber(id,token) {
    const n=Number(token);
    return String(n)===token ? panels[id]?.[n-2]??n : n;
  }
  const api={pages,walk,pick,code,table,split,tag,lead,ask,note,hit,esc,stepId,stepNumber};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else window.S11=api;
})();
