// Static records support prediction. Only the separate Library DBMS runs SQL.
window.S8 = (() => {
  'use strict';
  const slides = [];
  let group;
  const section = name => { group = name; };
  const add = slide => slides.push({ group, ...slide });
  const page = (id, title, visual, ...lines) => add({ id, title, visual, lines });
  const summary = (id, title, visual, ...lines) =>
    add({ id, title, summary: true, kicker: group + ' · Summary', visual, lines });
  const paper = (key, title) => add({ id: 'paper-' + key.toLowerCase(), title, paper: key });
  const task = (id, title, marks, question, points, sample, kind = 'Teacher-written · Transfer') =>
    add({ id, title, task: { kind, marks, question, points, sample } });

  function table(headers, rows, style = '', footer = '') {
    return '<table class="' + style + '"><thead><tr>' +
      headers.map(h => '<th scope="col">' + h + '</th>').join('') + '</tr></thead><tbody>' +
      rows.map(([label, ...values]) => '<tr><th scope="row">' + label + '</th>' +
        values.map(v => '<td>' + v + '</td>').join('') + '</tr>').join('') + '</tbody>' + footer + '</table>';
  }
  const pairs = (headers, rows) => table(headers, rows, 'pairs');
  const prompt = text => '<p class="ask">' + text + '</p>';
  const lead = text => '<p class="lead">' + text + '</p>';
  const prior = ' <span class="pending" aria-label="Pending">—</span>';
  const at = (n, i, text) => n < i ? prior : n === i ? '<mark>' + text + '</mark>' : text;

  // A changed input always starts with the evidence, before a decision or result.
  function demo(id, title, introduction, steps, draw, fields = [], lines = []) {
    const inputs = fields.map(([key, label, options]) =>
      '<label>' + label + ' <select name="' + key + '">' +
      Object.entries(options).map(([k, v]) => '<option value="' + k + '">' + v + '</option>').join('') +
      '</select></label>').join('');
    add({ id, title, lines, visual: introduction + (inputs ? '<div class="inputs">' + inputs + '</div>' : ''),
      frames: Array.from({length: steps + 1}), draw,
      mount(root, state) {
        for (const input of root.querySelectorAll('select')) {
          if (state[input.name] !== undefined) input.value = state[input.name];
          state[input.name] = input.value;
          input.onchange = () => {
            state[input.name] = input.value;
            root.dispatchEvent(new Event('restart-frames'));
          };
        }
      }
    });
  }
  function worked(id, title, question, rows, answer) {
    demo(id, title, lead('<b>Worked example</b> · ' + question), 2, n => ({
      html: (n ? pairs(['What to pick out', 'Evidence to use'], rows) :
        prompt('Which fact in the situation matters? Write the first sentence.')) +
        (n === 2 ? '<blockquote>' + answer + '</blockquote>' : ''),
      note: n === 1 ? 'Use that evidence to answer the exact question.' : ''
    }));
  }
  function checkpoint(key) {
    for (const id of window.S8Checkpoints[key]) paper(id, window.S8Papers[id].title);
  }
  const lab = (panel, name, example = '', tableName = '') =>
    '<a class="run" target="_blank" rel="noopener" href="workbench/index.html?panel=' + panel +
      (example ? '&amp;example=' + example : '') + (tableName ? '&amp;table=' + tableName : '') + '">' + name + ' ↗</a>';
  const load = (key, name = 'Load in SQL') => lab('sql', name, key);
  const read = (lesson, key, label) =>
    '<a class="reading" href="reading/lesson-0' + lesson + '/index.html#' + key + '">' + label + '</a>';
  const code = text => '<pre class="sql">' + text.replaceAll('&','&amp;').replaceAll('<','&lt;') + '</pre>';
  const split = (a,b) => '<div class="split"><section>' + a + '</section><section>' + b + '</section></div>';
  const caption = (name, body) => '<h2>' + name + '</h2>' + body;
  const hit = (x, active) => active ? '<mark>' + x + '</mark>' : x;
  const {rows,sql,order1NF,orderRelations} = S8Records;
  // One navigation sequence for predictions, evidence and decisions. An input
  // changes the local example only. No live SQL is run while presenting.
  function walk(id, title, labels, render) {
    add({id, title, frames: labels, draw: (n, state = {}) => ({html:render(n,state)})});
  }
  function pick(key, current, options, label = '', go = 0) {
    const buttons = Object.entries(options).map(([value,text]) =>
      '<button type="button" data-pick="'+key+'" data-value="'+value+'" aria-pressed="'+(value===String(current))+'"'+
      (go===null?'':' data-go="'+go+'"')+'>'+text+'</button>');
    return '<div class="pick" role="group" aria-label="'+(label||key)+'">'+
      (label?'<b>'+label+'</b>':'')+buttons.join('')+'</div>';
  }
  return { walk, pick, checkpoint, lab, load, read, code, split, caption, hit, rows, sql, order1NF, orderRelations, slides, section, page, summary, paper, task, table, pairs, prompt, lead, prior, at, demo, worked };
})();
