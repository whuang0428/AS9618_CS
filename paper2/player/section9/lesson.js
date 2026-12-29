(() => {
  const pages = new Map();
  function walk(id,title,labels,render) {
    if (pages.has(id)) throw Error('Duplicate demonstration '+id);
    pages.set(id,{id,title,labels,render,state:{}});
  }
  const esc = text => String(text).replace(/[<>&"']/g,m=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[m]));
  function pick(key,current,choices,label,go=0) {
    return `<div class="s9-pick" role="group" aria-label="${esc(label||key)}">${label?`<span>${esc(label)}</span>`:''}${Object.entries(choices).map(([id,value])=>`<button data-pick="${esc(key)}" data-value="${esc(id)}" ${go==null?'':`data-go="${go}"`} aria-pressed="${String(current)===id}">${value}</button>`).join('')}</div>`;
  }
  function code(source,focus=[]) {
    const on = new Set([focus].flat());
    return `<pre class="s9-code">${source.split('\n').map((line,i)=>`<code class="${on.has(i)?'lit':''}" data-number="${i+1}">${esc(line)||' '}</code>`).join('')}</pre>`;
  }
  function table(head,rows,cls='') {
    return `<table class="s9-table ${cls}"><thead><tr>${head.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(x=>`<td>${x??''}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }
  const split=(a,b,cls='')=>`<div class="s9-split ${cls}"><section>${a}</section><section>${b}</section></div>`;
  const tag=html=>`<h2 class="s9-tag">${html}</h2>`;
  const lead=html=>`<p class="s9-lead">${html}</p>`;
  const ask=html=>`<p class="s9-ask">${html}</p>`;
  const note=html=>`<p class="s9-note">${html}</p>`;
  const hit=(html,on=true)=>on?`<mark class="s9-hit">${html}</mark>`:html;
  // The old five-frame walkthrough already used -2 through -5. Give the new
  // eleven-step version two-digit links so a reload never remaps a new step.
  const poolId='s9-u10--accumulate';
  const oldPoolSteps={2:3,3:4,4:6,5:11};
  const stepId=(id,n)=>id+(n>1?'-'+(id===poolId?String(n).padStart(2,'0'):n):'');
  const stepNumber=(id,token)=>id===poolId&&oldPoolSteps[token]||Number(token);
  const api={pages,walk,pick,code,table,split,tag,lead,ask,note,hit,esc,stepId,stepNumber};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else window.S9=api;
})();
