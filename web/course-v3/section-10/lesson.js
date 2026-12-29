(() => {
  const pages = new Map();
  function walk(id,title,labels,render) {
    if (pages.has(id)) throw Error('Duplicate demonstration '+id);
    pages.set(id,{id,title,labels,render,state:{}});
  }
  const esc = text => String(text).replace(/[<>&"']/g,m=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[m]));
  function pick(key,current,choices,label,go=0) {
    return `<div class="x10-pick" role="group" aria-label="${esc(label||key)}">${label?`<span>${esc(label)}</span>`:''}${Object.entries(choices).map(([id,value])=>`<button data-pick="${esc(key)}" data-value="${esc(id)}" ${go==null?'':`data-go="${go}"`} aria-pressed="${String(current)===id}">${value}</button>`).join('')}</div>`;
  }
  function code(source,focus=[]) {
    const on = new Set([focus].flat());
    return `<pre class="x10-code">${source.split('\n').map((line,i)=>`<code class="${on.has(i)?'lit':''}" data-number="${i+1}">${esc(line)||' '}</code>`).join('')}</pre>`;
  }
  function table(head,rows,cls='') {
    return `<table class="x10-table ${cls}"><thead><tr>${head.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(x=>`<td>${x??''}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }
  const split=(a,b,cls='')=>`<div class="x10-split ${cls}"><section>${a}</section><section>${b}</section></div>`;
  const tag=html=>`<h2 class="x10-tag">${html}</h2>`;
  const lead=html=>`<p class="x10-lead">${html}</p>`;
  const ask=html=>`<p class="x10-ask">${html}</p>`;
  const note=html=>`<p class="x10-note">${html}</p>`;
  const hit=(html,on=true)=>on?`<mark class="x10-hit">${html}</mark>`:html;
  // Old decks numbered panels from 1. Each array maps the former suffixes
  // -2, -3, ... to the same operation in the new demonstration.
  const panels={
    'booking-record-definition':[2,7],
    'booking-array-elements':[4],
    'booking-array-elements--indirect':[3],
    'booking-one-dimensional-choice--flow':[21],
    'booking-count-matches':[7],
    'booking-two-dimensional-choice--matrix':[2,3,4,7,9],
    'booking-two-dimensional-choice--row':[9],
    'booking-bubble-pass--bubble':[2,3,4,12,13,15,18],
    'booking-file-persistence':[3],
    'booking-file-read-eof':[3,12],
    'booking-file-read-eof--files':[2,4,8,10,15],
    'booking-stack-behaviour':[2,8],
    'booking-queue-behaviour':[2,6],
    'booking-linked-nodes':[3],
    'booking-linked-nodes--ends':[4],
    'booking-implementation-guards':[4,7,10],
    'booking-text-types--worked':[3,5],
    'booking-record-definition--worked':[2,4],
    'booking-array-elements--worked':[4,5],
    'booking-one-dimensional-choice--worked':[7,7],
    'booking-two-dimensional-choice--worked':[4,5],
    'booking-grid-totals-and-conditions--worked':[4,5],
    'booking-linear-search-code--worked':[8,9],
    'booking-bubble-pass--worked':[8,8],
    'booking-bubble-complete--worked':[16,16],
    'booking-sort-paired-rows--worked':[6,9,10,11,11],
    'booking-file-round-trip--worked':[6,10],
    'booking-file-transform--worked':[11,13],
    'booking-adt-contract--explain':[4,9],
    'booking-stack-behaviour--worked':[8,9],
    'booking-queue-lifecycle--worked':[5,6],
    'booking-linked-nodes--worked':[4,4],
    'booking-linked-middle-operations--worked':[4,4],
    'booking-implementation-guards--worked':[13,13],
    'booking-linked-free-list--worked':[6,9,9],
    'booking-combine-indexed--worked':[6,10],
    'booking-combine-access-rules--explain':[7,13,12,13],
    'booking-complete-outcome--worked':[3,6,6],
  };
  // Keep old experiment links for the editable lab. The guided walk starts at -01.
  function stepId(id,n) {
    if(n===1&&!id.endsWith('--experiment'))return id;
    return id+'-'+(panels[id]||id.endsWith('--experiment')?String(n).padStart(2,'0'):n);
  }
  function stepNumber(id,token) {
    const n=Number(token);
    return String(n)===token ? panels[id]?.[n-2]??n : n;
  }
  const api={pages,walk,pick,code,table,split,tag,lead,ask,note,hit,esc,stepId,stepNumber};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else window.S10=api;
})();
