(() => {
  const pages = new Map();
  function walk(id,title,labels,render) {
    if (pages.has(id)) throw Error('Duplicate demonstration '+id);
    pages.set(id,{id,title,labels,render,state:{}});
  }
  const esc = text => String(text).replace(/[<>&"']/g,m=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[m]));
  function pick(key,current,choices,label,go=0) {
    return `<div class="x12-pick" role="group" aria-label="${esc(label||key)}">${label?`<span>${esc(label)}</span>`:''}${Object.entries(choices).map(([id,value])=>`<button data-pick="${esc(key)}" data-value="${esc(id)}" ${go==null?'':`data-go="${go}"`} aria-pressed="${String(current)===id}">${value}</button>`).join('')}</div>`;
  }
  function code(source,focus=[]) {
    const on = new Set([focus].flat());
    return `<pre class="x12-code">${source.split('\n').map((line,i)=>`<code class="${on.has(i)?'lit':''}" data-number="${i+1}">${esc(line)||' '}</code>`).join('')}</pre>`;
  }
  function table(head,rows,cls='') {
    return `<table class="x12-table ${cls}"><thead><tr>${head.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(x=>`<td>${x??''}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }
  const split=(a,b,cls='')=>`<div class="x12-split ${cls}"><section>${a}</section><section>${b}</section></div>`;
  const tag=html=>`<h2 class="x12-tag">${html}</h2>`;
  const lead=html=>`<p class="x12-lead">${html}</p>`;
  const ask=html=>`<p class="x12-ask">${html}</p>`;
  const note=html=>`<p class="x12-note">${html}</p>`;
  const hit=(html,on=true)=>on?`<mark class="x12-hit">${html}</mark>`:html;
  // Old decks numbered panels from 1. Each array maps the former suffixes
  // -2, -3, ... to the same operation in the new demonstration.
  const panels={
    'develop-module-responsibilities':[3,6],
    'develop-module-responsibilities--headers':[5],
    'develop-state-events':[2,4],
    'develop-error-types':[3,8],
    'develop-error-types--repair':[3,6],
    'develop-test-strategy':[4,10],
    'develop-amend-baseline--worked':[6,6],
    'develop-amend-baseline--patch':[2,5,7,8,9],
    'develop-amend-interface':[6],
    'develop-waterfall--worked':[3,4],
    'develop-iterations--worked':[3,4],
    'develop-module-code--explain':[2,3,4,4],
    'develop-module-control--explain':[2,1,2,3,3,3,3,3],
    'develop-module-control--worked':[4,6],
    'develop-state-guards--explain':[2,4],
    'develop-state-guards--worked':[3,6],
    'develop-error-types--explain':[3,4,5],
    'develop-error-location--explain':[8,9,10],
    'develop-error-location--worked':[7,8],
    'develop-error-retest--worked':[6,7],
    'develop-manual-review--explain':[6,13,17,21,28],
    'develop-box-testing--explain':[3],
    'develop-test-data--worked':[6,8],
    'develop-test-sequences--explain':[6,7],
    'develop-test-sequences--worked':[5,5],
    'develop-test-strategy--explain':[2,5],
    'develop-test-strategy--worked':[4,5],
    'develop-test-record--explain':[4,6],
    'develop-alpha-beta--worked':[3,4],
    'develop-acceptance--explain':[2,4],
    'develop-amend-count--explain':[3],
    'develop-amend-count--worked':[2,6],
    'develop-amend-interface--explain':[2,4],
    'develop-amend-interface--worked':[4,4],
  };
  // Keep old experiment links for the editable lab. The guided walk starts at -01.
  function stepId(id,n) {
    const guided=id.endsWith('--experiment')&&id!=='develop-booking-requirement--experiment';
    if(n===1&&!guided)return id;
    return id+'-'+(panels[id]||guided?String(n).padStart(2,'0'):n);
  }
  function stepNumber(id,token) {
    const n=Number(token);
    return String(n)===token ? panels[id]?.[n-2]??n : n;
  }
  // Three former panels are now taught on a different page. Share the
  // resolution between direct chapter bookmarks and numbered lesson stubs.
  function panelTarget(id,token){
    if(id==='develop-state-events'&&token==='2')return ['develop-state-events--experiment',2];
    if(id==='develop-state-events'&&token==='3')return ['develop-state-guards--explain',3];
    if(id==='develop-state-guards--explain'&&token==='3')return ['develop-state-guards--worked',1];
    return [id,stepNumber(id,token)];
  }
  const api={pages,walk,pick,code,table,split,tag,lead,ask,note,hit,esc,stepId,stepNumber,panelTarget};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else window.S12=api;
})();
