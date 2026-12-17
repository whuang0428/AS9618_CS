/* Each lab owns its prepared trace. Input edits never silently change a running example. */
(() => {
  'use strict';
  const Models = window.Section11Models;
  if (!Models) return;
  const sessions = new WeakMap();
  const original = new WeakMap();
  const find = (lab, role) => lab.querySelector(`[data-s11-role="${role}"]`);
  const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const display = value => value === null ? 'not assigned' : typeof value === 'string' ? `"${value}"` : Models.shown(value);
  function tell(lab, message, error = false) { const status = find(lab, 'status'); status.textContent = message; status.dataset.error = String(error); }
  function read(lab) { return Object.fromEntries([...lab.querySelectorAll('[data-s11-input]')].map(input => [input.dataset.s11Input, input.value])); }
  function controls(lab, session) {
    lab.querySelector('[data-s11-action="back"]').disabled = !session || session.pending || session.index === 0;
    lab.querySelector('[data-s11-action="next"]').disabled = !session || session.pending || session.index >= session.run.frames.length - 1;
  }
  function draw(lab) {
    const session = sessions.get(lab), frame = session.run.frames[session.index];
    const code = find(lab, 'code');
    if (session.codeDrawn !== session.run.code) { code.innerHTML = `<ol>${session.run.code.map((line, index) => `<li data-s11-line="${index + 1}"><code>${esc(line) || ' '}</code></li>`).join('')}</ol>`; session.codeDrawn = session.run.code; }
    code.querySelectorAll('[data-s11-line]').forEach(row => { const active = Number(row.dataset.s11Line) === frame.line; row.classList.toggle('is-current', active); if (active) row.setAttribute('aria-current', 'step'); else row.removeAttribute('aria-current'); });
    const active = code.querySelector('.is-current');
    if (active && code.clientHeight) { const top = active.getBoundingClientRect().top - code.getBoundingClientRect().top + code.scrollTop, bottom = top + active.offsetHeight; if (top < code.scrollTop) code.scrollTop = Math.max(0, top - 12); else if (bottom > code.scrollTop + code.clientHeight) code.scrollTop = bottom - code.clientHeight + 12; }
    const before = session.run.frames[Math.max(0,session.index - 1)].variables;
    const cell = value => value == null ? '—' : esc(display(value));
    const now = frame.variables;
    if (session.parallel) {
      const readings = [session.run, session.parallel].sort((a,b) => a.inputs.mode.localeCompare(b.inputs.mode));
      const rows = readings.map(run => {
        const other = run.frames[session.index].variables, old = run.frames[Math.max(0,session.index - 1)].variables;
        const td = k => '<td' + (old[k] !== other[k] ? ' class="is-changed"' : '') + '>' + cell(other[k]) + '</td>';
        return '<tr><th scope="row">' + esc(run.inputs.mode) + '</th>' + td('Seats') + td('local.RunningTotal') + td('Total') + '</tr>';
      });
      find(lab,'variables').innerHTML = '<table class="s11-paired"><thead><tr><th>Mode</th><th>Seats</th><th>RunningTotal</th><th>Caller Total</th></tr></thead><tbody>' + rows.join('') + '</tbody></table><p class="lab-key">Same line and inputs. — means no active value.</p>';
    } else {
      const rows = Object.entries(now).map(([name,value]) => {
        const change = before[name] !== now[name] ? ' class="is-changed"' : '';
        return '<tr><th scope="row"><code>' + esc(name) + '</code></th><td>' + cell(before[name]) + '</td><td' + change + '>' + cell(value) + '</td></tr>';
      });
      find(lab,'variables').innerHTML = '<table><thead><tr><th scope="col">Variable</th><th scope="col">Before</th><th scope="col">Now</th></tr></thead><tbody>' + rows.join('') + '</tbody></table><p class="lab-key">— means unassigned or outside scope.</p>';
    }
    if (session.run.key === 'efficiency') {
      const copies = session.run.inputs.copies;
      const group = (title, values) => `<li class="s11-lab-output-group"><strong>${title}</strong><ol>${values.length ? values.map(value => `<li>${esc(value)}</li>`).join('') : `<li class="s11-lab-empty">${frame.complete ? 'No output.' : 'No output yet.'}</li>`}</ol></li>`;
      find(lab, 'output').innerHTML = group('Original version', frame.output.slice(0, copies)) + group('Improved version', frame.output.slice(copies));
    } else if (session.parallel) {
      find(lab,'output').innerHTML = [session.run,session.parallel].map(run => {
        const output = run.frames[session.index].output;
        return '<li>' + run.inputs.mode + ' · ' + (output.length ? esc(output[0]) : 'No output yet') + '</li>';
      }).join('');
    } else {
      find(lab, 'output').innerHTML = frame.output.length ? frame.output.map(value => `<li>${esc(value)}</li>`).join('') : '<li class="s11-lab-empty">No output yet.</li>';
    }
    find(lab, 'stream').innerHTML = session.run.inputStream.length ? `<h4>Input stream</h4><p class="s11-lab-stream">${session.run.inputStream.map((value, index) => `<span class="${index < frame.consumed ? 'is-read' : index === frame.consumed ? 'is-next' : ''}">${esc(display(value))}<small>${index < frame.consumed ? 'read' : index === frame.consumed ? 'next' : 'waiting'}</small></span>`).join('')}</p>` : '';
    find(lab, 'return').innerHTML = frame.returnValue !== null ? `<p class="s11-lab-return">RETURN <strong>${esc(display(frame.returnValue))}</strong></p>` : '';
    find(lab, 'metrics').innerHTML = Object.keys(frame.metrics).length ? `<h4>Teaching counters</h4><p>${Object.entries(frame.metrics).map(([label, value]) => `${esc(label)}: <strong>${esc(value)}</strong>`).join(' · ')}</p>` : '';
    find(lab, 'progress').textContent = frame.complete ? `Complete · ${session.index} trace steps` : session.index === 0 ? 'Prepared · no statement executed' : `Trace step ${session.index} / ${session.run.frames.length - 1}${frame.line ? ` · line ${frame.line}` : ''}`;
    find(lab, 'prediction').innerHTML = `<strong>Predict:</strong> ${esc(frame.predict)}`;
    tell(lab, frame.explanation);
    controls(lab, session);
  }
  function prepare(lab) {
    const run = Models.prepare(lab.dataset.s11Lab, read(lab));
    const parallel = run.key === 'reference'
      ? Models.prepare('reference', { ...run.inputs, mode: run.inputs.mode === 'BYREF' ? 'BYVAL' : 'BYREF' })
      : null;
    sessions.set(lab, { run, parallel, index: 0, pending: false, codeDrawn: null });
    lab.querySelector('.lab-tools details').open = false;
    lab.querySelector('.lab-inputs').textContent = [...lab.querySelectorAll('.lab-tools label')].filter(l => !l.hidden)
      .map(l => l.firstChild.textContent.split(' (')[0] + ' ' + l.querySelector('input,select').value).join(' · ');
    draw(lab);
  }
  function reset(lab) {
    const values = original.get(lab);
    if (!values) return;
    lab.querySelectorAll('[data-s11-input]').forEach(input => { input.value = values[input.dataset.s11Input]; });
    prepare(lab);
  }
  document.querySelectorAll('.s11-lab').forEach(lab => {
    // A content unit can override defaults using field-name data attributes.
    Models.definitions[lab.dataset.s11Lab]?.fields.forEach(field => { if (Object.prototype.hasOwnProperty.call(lab.dataset, field.name)) lab.querySelector(`[data-s11-input="${field.name}"]`).value = lab.dataset[field.name]; });
    original.set(lab, read(lab));
    try { prepare(lab); } catch (error) { tell(lab, error.message, true); controls(lab); }
  });
  document.addEventListener('click', event => {
    const button = event.target.closest('.s11-lab [data-s11-action]');
    if (!button || button.disabled) return;
    const lab = button.closest('.s11-lab'), action = button.dataset.s11Action;
    try {
      if (action === 'prepare') { prepare(lab); return; }
      if (action === 'reset') { reset(lab); return; }
      const session = sessions.get(lab);
      if (!session || session.pending) { tell(lab, 'Prepare the edited example before continuing.', true); return; }
      if (action === 'next' || action === 'back') { session.index = Math.max(0, Math.min(session.run.frames.length - 1, session.index + (action === 'next' ? 1 : -1))); draw(lab); }
    } catch (error) { tell(lab, error.message, true); }
  });
  function edited(event) {
    const input = event.target.closest('.s11-lab [data-s11-input]');
    if (!input) return;
    const lab = input.closest('.s11-lab'), session = sessions.get(lab);
    if (session) session.pending = true;
    controls(lab, session);
    tell(lab, 'Inputs changed. The program and memory still show the previous prepared example. Select Prepare example to validate and use the new inputs.');
  }
  document.addEventListener('input', edited);
  document.addEventListener('change', edited);
})();

// These two small demonstrations respond directly to the changed value or pair.
// The ordinary lecture controls remain available for moving to the next page.
(() => {
  const clock=document.querySelector('.s11-time');
  if(clock){
    const slider=clock.querySelector('input');
    function updateTime(){
      const t=Number(slider.value), hours=Math.floor(t/60), rest=t%60;
      clock.querySelector('output').value=String(t);
      clock.querySelectorAll('.s11-bars i').forEach((bar,i)=>{
        const complete=i<hours;
        bar.classList.toggle('partial',i===hours&&rest>0);
        bar.style.setProperty('--fill',(complete?100:i===hours?100*rest/60:0)+'%');
      });
      const [div,mod,formula]=clock.querySelector('.s11-results').children;
      div.textContent=`${t} DIV 60 = ${hours}`;
      mod.textContent=`${t} MOD 60 = ${rest}`;
      formula.textContent=`${t} = ${hours} × 60 + ${rest}`;
    }
    slider.addEventListener('input',updateTime);
    clock.querySelectorAll('[data-minutes]').forEach(b=>b.onclick=()=>{slider.value=b.dataset.minutes;updateTime();});
    updateTime();
  }
  const pairs=document.querySelector('.s11-pairs');
  if(pairs){
    const select=pairs.querySelector('select');
    const button=k=>pairs.querySelector(`[data-pair="${k}"]`);
    const cells=[...pairs.querySelectorAll('td')];
    let count=0;
    function showPairs(n){
      const extra=Number(select.value);
      count=Math.max(0,Math.min(n,cells.length));
      pairs.querySelectorAll('[data-b]').forEach(el=>el.textContent=String(extra));
      const reached=new Set(),messages=[];
      cells.forEach((cell,i)=>{
        const a=2*Math.floor(i/2),b=extra*(i%2),sum=a+b;
        cell.classList.toggle('s11-picked',i===count-1);
        cell.textContent=i<count?String(sum):'·';
        if(i>=count)return;
        messages.push(`${a} + ${b} = ${sum}. Reachable[${sum}] ${reached.has(sum)?'stays':'becomes'} TRUE.`);
        reached.add(sum);
      });
      pairs.querySelectorAll('.s11-flags b').forEach((flag,i)=>{
        flag.textContent=reached.has(i)?'T':'F';
        flag.classList.toggle('s11-picked',reached.has(i));
      });
      const last=messages.at(-1)||'Which index will the first pair set?';
      pairs.querySelector('[role=status]').textContent=last+(count===cells.length?` Six pairs, ${reached.size} different totals.`:'');
      button('back').disabled=count===0;
      button('next').disabled=count===cells.length;
    }
    select.onchange=()=>showPairs(0);
    button('back').onclick=()=>showPairs(count-1);
    button('next').onclick=()=>showPairs(count+1);
    button('reset').onclick=()=>{select.value='4';showPairs(0);};
    showPairs(0);
  }
})();

// Read both versions in lockstep. The first accepted input ends the trace.
(() => {
  const twins=document.querySelector('.s11-twins');
  if(!twins)return;
  const stream=twins.querySelector('select');
  const button=k=>twins.querySelector('[data-twin="'+k+'"]');
  const [before,after]=twins.querySelectorAll('section');
  let reads=0;
  function show(n){
    const values=stream.value.split(',').map(Number);
    const valid=x=>x>=1&&x<=6;
    const end=values.findIndex(valid)+1;
    reads=Math.max(0,Math.min(n,end));
    const current=values[reads-1],accepted=valid(current);
    function trace(column,count,condition,line){
      column.querySelector('b').textContent=count;
      column.querySelector('output').textContent=reads?
        (condition?'TRUE':'FALSE')+(accepted?' · stop':' · read again'):'Test pending';
      column.querySelectorAll('pre span').forEach((s,i)=>s.classList.toggle('read',Boolean(reads)&&i===line));
    }
    trace(before,Math.max(0,reads-1),!accepted,reads===1?0:2);
    trace(after,reads,accepted,0);
    const unread=values.slice(reads);
    twins.querySelector('[role=status]').textContent=reads?
      reads+(reads===1?' read':' reads')+' · N = '+current+(unread.length?' · '+unread.join(', ')+' unread':' · No input left'):'No values read yet.';
    button('next').disabled=reads===end;
    button('back').disabled=reads===0;
  }
  stream.onchange=()=>show(0);
  button('next').onclick=()=>show(reads+1);
  button('back').onclick=()=>show(reads-1);
  button('reset').onclick=()=>{stream.selectedIndex=0;show(0);};
  show(0);
})();
