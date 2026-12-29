window.S7 = (() => {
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

  function table(headers, rows, style = '') {
    return '<table class="' + style + '"><thead><tr>' +
      headers.map(h => '<th scope="col">' + h + '</th>').join('') + '</tr></thead><tbody>' +
      rows.map(([label, ...values]) => '<tr><th scope="row">' + label + '</th>' +
        values.map(v => '<td>' + v + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
  }
  // Case steps share the main navigation. Each choice stays local to its own slide.
  function walk(id, title, labels, render) {
    add({ id, title, frames: labels, draw: (n, state) => ({ html: render(n, state) }) });
  }
  return { slides, section, page, summary, paper, task, table, walk };
})();
