/* Input edits invalidate the current trace. Every panel owns independent state. */
(() => {
  'use strict';
  const Models = window.Section12Models;
  if (!Models) return;
  const sessions = new WeakMap(), original = new WeakMap();
  const find = (lab, role) => lab.querySelector(`[data-s12-role="${role}"]`);
  const esc = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
  const read = lab => Object.fromEntries([...lab.querySelectorAll('[data-s12-input]')].map(input => [input.dataset.s12Input, input.value]));
  function tell(lab, message, error = false) { const status = find(lab, 'status'); status.textContent = message; status.dataset.error = String(error); }
  function controls(lab, session) {
    lab.querySelector('[data-s12-action="back"]').disabled = !session || session.pending || session.index === 0;
    lab.querySelector('[data-s12-action="next"]').disabled = !session || session.pending || session.index === session.run.frames.length - 1;
  }
  function fields(lab) {
    const values = read(lab);
    Models.definitions[lab.dataset.s12Lab].fields.forEach(field => {
      const wrapper = lab.querySelector(`[data-s12-field="${field.name}"]`);
      if (wrapper) wrapper.hidden = Boolean(field.when && Object.entries(field.when).some(([name, options]) => !options.includes(values[name])));
    });
  }
  function stateTable(run, frame) {
    const events = ['submit', 'pay', 'cancel'];
    const last = frame.table?.rows.at(-1);
    const {seats, available} = run.inputs;
    const rows = run.nodes.map(before => {
      const cells = events.map(event => {
        const result = Models.bookingTransition(before, event, seats, available);
        const current = before === last?.[0] && event === last[1];
        const guard = result.guard === null ? '' : `<small>Guard ${Models.shown(result.guard)}</small>`;
        return `<td${current ? ' class="s12-transition-taken"' : ''}>${esc(result.state)}${guard}${current ? '<small>Last event</small>' : ''}</td>`;
      }).join('');
      const here = before === frame.focus ? '<small>Current state</small>' : '';
      return `<tr><th scope="row">${esc(before)}${here}</th>${cells}</tr>`;
    }).join('');
    return `<table class="s12-transition-matrix"><caption>Next state for ${seats} requested, ${available} available</caption><thead><tr><th scope="col">Current state</th>${events.map(event => `<th scope="col">${event}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`;
  }
  function stateDiagram(run, frame) {
    const last = frame.table?.rows.at(-1);
    // Each transition has the same trigger and destination in both layouts.
    const edges = [
      ['Draft', ['submit'], 'Pending', 'submit [Valid]', ['M180 150H365',272,138], ['M126 85H279',202,73]],
      ['Pending', ['pay'], 'Confirmed', 'pay', ['M485 150H670',577,138], ['M315 157V195',342,181]],
      ['Pending', ['cancel'], 'Draft', 'cancel', ['M425 210V233Q425 246 412 246H169Q156 246 156 233V198',290,236], ['M279 139H126',202,158]],
      ['Confirmed', ['cancel'], 'Draft', 'cancel', ['M730 210V271Q730 284 717 284H97Q84 284 84 271V198',577,274], ['M270 240H103Q90 240 90 227V157',180,229]],
      ['Draft', ['submit','pay','cancel'], 'Draft', 'submit [NOT Valid],\npay, cancel', ['M84 102C34 48 206 48 156 102',120,23], ['M63 76C24 34 156 34 117 76',90,16]],
      ['Pending', ['submit'], 'Pending', 'submit', ['M389 102C339 48 511 48 461 102',425,44], ['M288 76C249 34 381 34 342 76',315,33]],
      ['Confirmed', ['submit','pay'], 'Confirmed', 'submit, pay', ['M694 102C644 48 816 48 766 102',730,44], ['M288 276C249 318 381 318 342 276',315,328]]
    ];
    function diagram(mobile) {
      const marker = mobile ? 'small-booking-arrow' : 'booking-arrow';
      const size = mobile ? 11 : 14;
      const tip = (id, colour) => `<marker id="${id}" markerUnits="userSpaceOnUse" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="${size}" markerHeight="${size}" orient="auto"><polygon points="0,0 10,5 0,10" fill="${colour}"/></marker>`;
      const nodes = run.nodes.map((name,i) => {
        const x = mobile ? [90,315,315][i] : 120+i*305;
        const y = mobile ? [112,112,240][i] : 150;
        return `<g transform="translate(${x} ${y})" class="${frame.focus === name ? 'here' : ''}"><circle r="${mobile ? 45 : 60}"/><text y="${mobile ? 5 : 7}">${name}</text></g>`;
      });
      const paths = edges.map(([from, events, to, label, wide, narrow]) => {
        const hit = last && last[0] === from && last[3] === to && events.includes(last[1]);
        const [d,x,y] = mobile ? narrow : wide;
        const lines = label.split('\n').map((line,i) => `<text x="${x}" y="${y+i*(mobile ? 18 : 23)}">${line}</text>`).join('');
        return `<g class="${hit ? 'travelled' : ''}"><path d="${d}" marker-end="url(#${marker}${hit ? '-active' : ''})"/>${lines}</g>`;
      });
      return `<svg ${mobile ? 'class="s12-mobile" viewBox="0 0 380 338"' : 'viewBox="0 0 820 294"'} role="img" aria-label="Start in Draft. A valid submit enters Pending. Pay in Pending confirms the booking. Cancel returns either state to Draft. The other events loop back to their current state.">
        <defs>${tip(marker,'#155849')}${tip(marker+'-active','#965613')}</defs>
        <circle cx="12" cy="${mobile ? 112 : 150}" r="6" fill="#155849"/>
        <path d="${mobile ? 'M18 112H45' : 'M18 150H60'}" marker-end="url(#${marker})"/>
        ${nodes.join('')}${paths.join('')}</svg>`;
    }
    return `<div class="s12-machine" tabindex="0" role="region" aria-label="Booking transition diagram">${diagram(false)}${diagram(true)}</div>`;
  }
  function visual(run, frame) {
    const box = (node, index) => `<span class="s12-lab-node${frame.focus === node ? ' is-current' : ''}"${frame.focus === node ? ' aria-current="step"' : ''}><small>${run.key === 'structure' ? index ? 'Child module' : 'Main module' : 'Stage / state'}</small>${esc(node)}</span>`;
    if (run.key === 'structure') return `<div class="s12-lab-tree"><div>${box(run.nodes[0], 0)}</div>
      <svg class="s12-lab-tree-branches" viewBox="0 0 900 60" preserveAspectRatio="none" role="img" aria-label="Grey lines connect the controller to the three modules it calls.">
        <path d="M450 0V60 M150 60V24H750V60" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke"/>
      </svg>
      <div class="s12-lab-children">${run.nodes.slice(1).map((node, index) => box(node, index + 1)).join('')}</div></div>`;
    if (run.key === 'states') return stateDiagram(run, frame);
    return `<div class="s12-lab-stages">${run.nodes.map(box).join('')}</div>`;
  }
  function tableMarkup(table) {
    if (!table) return '';
    return `<div class="s12-lab-table" tabindex="0" role="region" aria-label="Evidence table, scroll if needed"><table><thead><tr>${table.headers.map(header => `<th scope="col">${esc(header)}</th>`).join('')}</tr></thead><tbody>${table.rows.map(row => `<tr>${row.map(value => `<td${value === 'FAIL' || value === 'STALE' ? ' class="s12-lab-fail"' : value === 'PASS' ? ' class="s12-lab-pass"' : ''}>${esc(Models.shown(value))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  function draw(lab) {
    const session = sessions.get(lab), frame = session.run.frames[session.index];
    find(lab, 'visual').innerHTML = visual(session.run, frame);
    find(lab, 'flow').textContent = frame.flow; find(lab, 'flow').hidden = !frame.flow;
    find(lab, 'title').textContent = frame.title;
    find(lab, 'artifact').textContent = frame.artifact;
    find(lab, 'artifact').hidden = !frame.artifact || Boolean(frame.table && session.run.key === 'states');
    find(lab, 'variables').innerHTML = `<table><thead><tr><th scope="col">Name</th><th scope="col">Value</th></tr></thead><tbody>${Object.entries(frame.variables).map(([name, value]) => `<tr><th scope="row">${esc(name)}</th><td>${esc(Models.shown(value))}</td></tr>`).join('')}</tbody></table>`;
    let table = frame.table;
    if (session.run.key === 'testing' && table) {
      const real = session.run.inputs.implementation === 'Real module';
      const alt = session.parallel.frames[session.index].table;
      const alternateTitle = real ? 'Stub (' + session.parallel.inputs.stubResult + ')' : 'Real module';
      table = {headers: ['Input','Expected', real ? 'Real module' : 'Stub (' + session.run.inputs.stubResult + ')', 'Result', alternateTitle],
        rows: table.rows.map((row,i) => [...row,alt.rows[i][2]])};
    }
    find(lab, 'table').innerHTML = tableMarkup(table);
    if (session.run.key === 'states') {
      const matrix = lab.querySelector('.s12-state-detail');
      matrix.querySelector('div').innerHTML = stateTable(session.run,frame);
    }
    find(lab, 'output').innerHTML = frame.output.length ? `<h4>Output so far</h4><ol class="s12-lab-output">${frame.output.map(value => `<li>${esc(value)}</li>`).join('')}</ol>` : '';
    const code = find(lab, 'code');
    find(lab, 'source').hidden = !frame.code.length;
    const sourceText = frame.code.join('\n');
    if (session.sourceText !== sourceText) { code.innerHTML = `<ol>${frame.code.map((line, index) => `<li data-s12-line="${index + 1}"><code>${esc(line) || ' '}</code></li>`).join('')}</ol>`; session.sourceText = sourceText; }
    code.querySelectorAll('[data-s12-line]').forEach(row => { const active = frame.lines.includes(Number(row.dataset.s12Line)); row.classList.toggle('is-current', active); if (active) row.setAttribute('aria-current', 'step'); else row.removeAttribute('aria-current'); });
    const active = code.querySelector('.is-current');
    if (active && code.clientHeight) { const top = active.getBoundingClientRect().top - code.getBoundingClientRect().top + code.scrollTop, bottom = top + active.offsetHeight; if (top < code.scrollTop) code.scrollTop = Math.max(0, top - 12); else if (bottom > code.scrollTop + code.clientHeight) code.scrollTop = bottom - code.clientHeight + 12; }
    find(lab, 'prediction').innerHTML = `<strong>Predict:</strong> ${esc(frame.predict)}`;
    find(lab, 'progress').textContent = session.index === 0 ? 'Ready · no result revealed' : `${frame.complete ? 'Complete' : 'Step'} ${session.index} / ${session.run.frames.length - 1}`;
    tell(lab, frame.explanation); controls(lab, session);
  }
  function prepare(lab) {
    const run = Models.prepare(lab.dataset.s12Lab, read(lab));
    const parallel = run.key === 'testing' ? Models.prepare('testing', {...read(lab), implementation: run.inputs.implementation === 'Stub' ? 'Real module' : 'Stub'}) : null;
    sessions.set(lab, { run, parallel, index: 0, pending: false, sourceText: null });
    lab.querySelector('.lab-tools details').open = false;
    lab.querySelector('.lab-inputs').textContent = [...lab.querySelectorAll('.lab-tools label')].filter(l => !l.hidden)
      .map(l => l.firstChild.textContent.split(' (')[0] + ' ' + l.querySelector('input,select').value).join(' · ');
    fields(lab); draw(lab);
  }
  function reset(lab) {
    const values = original.get(lab);
    if (!values) return;
    lab.querySelectorAll('[data-s12-input]').forEach(input => { input.value = values[input.dataset.s12Input]; });
    lab.querySelectorAll('details').forEach(d => { d.open = false; });
    prepare(lab);
  }
  document.querySelectorAll('.s12-lab').forEach(lab => {
    original.set(lab, read(lab));
    try { prepare(lab); } catch (error) { tell(lab, error.message, true); controls(lab); }
  });
  document.addEventListener('click', event => {
    const button = event.target.closest('.s12-lab [data-s12-action]');
    if (!button || button.disabled) return;
    const lab = button.closest('.s12-lab'), action = button.dataset.s12Action;
    try {
      if (action === 'prepare') { prepare(lab); return; }
      if (action === 'reset') { reset(lab); return; }
      const session = sessions.get(lab);
      if (!session || session.pending) { tell(lab, 'Prepare the changed inputs before continuing.', true); return; }
      if (action === 'next' || action === 'back') { session.index = Math.max(0, Math.min(session.run.frames.length - 1, session.index + (action === 'next' ? 1 : -1))); draw(lab); }
    } catch (error) { tell(lab, error.message, true); }
  });
  function edited(event) {
    const input = event.target.closest('.s12-lab [data-s12-input]');
    if (!input) return;
    const lab = input.closest('.s12-lab'), session = sessions.get(lab);
    if (session) session.pending = true;
    fields(lab); controls(lab, session);
    tell(lab, 'Inputs changed. The evidence still belongs to the previous prepared example. Select Prepare example to validate and use the new inputs.');
  }
  document.addEventListener('input', edited);
  document.addEventListener('change', edited);
})();
