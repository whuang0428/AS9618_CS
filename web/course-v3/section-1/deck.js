(() => {
  'use strict';
  const topics = ['Chapter opening', 'Bits & units', 'Number representations', 'Binary arithmetic',
    'Character sets', 'Bitmap & vector graphics', 'Sound', 'File compression'];
  const extra = window.s1ExtraPapers;
  const papers = { ...window.s1Papers, ...extra };
  const slides = [{ id: 'opening', unit: 0, title: 'Data representation' }];
  for (const slide of [...window.s1NumberSlides, ...window.s1MediaSlides]) {
    slides.push(slide);
    for (const [id, source] of Object.entries(extra)) {
      if (source.after === slide.paper || source.after === slide.id)
        slides.push({ id: 'paper-' + id.toLowerCase(), unit: source.unit, title: source.title || 'Transfer task', paper: id, sample: source.sample });
    }
  }

  const $ = selector => document.querySelector(selector);
  const stage = $('#stage');
  const outline = $('#outline');
  const sourceDialog = $('#source');
  const escape = text => String(text ?? '').replace(/[&<>"']/g, ch =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
  let position = 0;
  let frameIndex = 0;
  let leaveSlide;

  function heading(slide, eyebrow) {
    return '<div class="eyebrow"><i></i>' + escape(eyebrow) + '</div><h1>' + escape(slide.title) + '</h1>';
  }
  function sheetImages(paths, description) {
    return paths.map((src, i) => '<img class="sheet" src="' + escape(src) + '" alt="' +
      escape(description + ' · extract ' + (i + 1) + ' of ' + paths.length) + '">').join('');
  }
  function showOriginal(paths, description) {
    $('#source-heading').textContent = description;
    $('#source-sheets').innerHTML = sheetImages(paths, description);
    sourceDialog.showModal();
    sourceDialog.scrollTop = 0;
  }
  function opening() {
    stage.innerHTML = '<article class="cover"><div class="cover-copy">' +
      '<div class="eyebrow"><i></i>Section 01 <span>/</span> AS Level</div>' +
      '<h1>Data <br>representation</h1>' +
      '<p>How can a computer store a letter, a photograph and a sound using only two states?</p></div>' +
      '<figure class="cover-figure"><img src="media/information-sources.png" ' +
      'alt="A printed A, a photograph of a leaf and a tuning fork beside a microphone.">' +
      '<figcaption><span>Text</span><span>Image</span><span>Sound</span>' +
      '<a class="cover-original" href="media/information-sources.png" target="_blank" rel="noopener">Course illustration · ImageGen · Open full size ↗</a></figcaption></figure></article>';
  }
  function updateFrame(slide, index) {
    const frames = slide.frames;
    frameIndex = index;
    const frame = frames[index];
    stage.querySelector('.frame').innerHTML = frame.html +
      (frame.note ? '<p class="frame-note">' + escape(frame.note) + '</p>' : '');
    const tools = stage.querySelector('.frame-tools');
    tools.querySelector('.step-count').textContent = 'Step ' + (index + 1) + ' / ' + frames.length;
    tools.querySelector('[data-action="previous"]').disabled = index === 0;
    tools.querySelector('[data-action="advance"]').disabled = index === frames.length - 1;
    tools.querySelector('[data-action="reset"]').disabled = index === 0;
    updateNavigation();
  }
  function teach(slide) {
    const frames = slide.frames || [];
    stage.innerHTML = '<article class="lesson">' + heading(slide, slide.kicker || topics[slide.unit]) +
      '<div class="lesson-body"><div class="visual">' + (slide.visual || '') +
      (frames.length ? '<div class="frame" aria-live="polite"></div><div class="frame-tools"></div>' : '') +
      '</div><div class="notes">' + (slide.lines || []).map(line => '<p>' + escape(line) + '</p>').join('') +
      '</div></div></article>';
    if (frames.length) {
      const tools = stage.querySelector('.frame-tools');
      tools.innerHTML = '<button data-action="previous" aria-label="Previous step">←</button>' +
        '<span class="step-count"></span><button data-action="advance">Next step →</button>' +
        '<button data-action="reset">Reset</button>';
      tools.addEventListener('click', event => {
        const action = event.target.closest('button')?.dataset.action;
        if (!action) return;
        updateFrame(slide, action === 'advance' ? frameIndex + 1 : action === 'previous' ? frameIndex - 1 : 0);
      });
      updateFrame(slide, frameIndex);
    }
    if (slide.mount) leaveSlide = slide.mount(stage.querySelector('.visual'));
  }

  function assessment(slide) {
    const paper = papers[slide.paper];
    const task = paper || slide.task;
    const label = paper ? paper.label : 'Teacher-written';
    let phase = 0;
    const show = () => {
      const name = phase === 0 ? slide.title : phase === 1 ? 'Marking points' : 'Sample answer';
      const marks = task.marks + (task.marks === 1 ? ' mark' : ' marks');
      const header = heading({ title: name }, topics[slide.unit]);
      let content, actions;
      if (phase === 0) {
        const questionText = escape(task.prompt);
        content = '<div class="question-text' + (slide.paper === 'E005' ? ' addition' : '') + '">' + questionText + '</div>';
        if (paper?.table) content += '<div class="question-table' + (slide.paper === 'X04' ? ' code-table' : '') + '"><table><thead><tr>' +
          paper.table.headings.map(h => '<th scope="col">' + escape(h) + '</th>').join('') + '</tr></thead><tbody>' +
          paper.table.rows.map(row => '<tr>' + row.map((cell, i) => '<td data-field="' + escape(paper.table.headings[i]) + '">' +
            (cell ? escape(cell) : '<span aria-label="Blank answer">________</span>') + '</td>').join('') + '</tr>').join('') +
          '</tbody></table></div>';
        actions = '<button data-phase="1" class="action">Reveal marking points</button>' +
          (paper ? '<button data-original class="minor">View original question</button>' : '');
      } else if (phase === 1) {
        const points = slide.points || task.points;
        content = '<h2>' + (paper ? 'Teacher summary of the official scheme' : 'Teacher marking points') +
          '</h2><ul>' + points.map(p => '<li>' + escape(p) + '</li>').join('') + '</ul>';
        actions = '<button data-phase="2" class="action">Show sample answer</button>' +
          (paper ? '<button data-original class="minor">View official mark scheme</button>' : '') +
          '<button data-phase="0" class="minor">Back to question</button>';
      } else {
        content = '<h2>Teacher-written response</h2><p class="sample">' + escape(paper ? slide.sample : task.sample) + '</p>';
        actions = '<button data-phase="1" class="action">Review marking points</button>' +
          '<button data-phase="0" class="minor">Back to question</button>';
      }
      stage.innerHTML = '<article class="lesson exam">' + header + '<div class="question-box">' +
        '<div class="exam-meta"><span>' + escape(label) + '</span><b>' + marks + '</b></div>' +
        content + '</div><div class="exam-tools">' + actions + '</div></article>';
      stage.querySelectorAll('[data-phase]').forEach(button => button.onclick = () => {
        phase = Number(button.dataset.phase);
        show();
        stage.querySelector('.exam-tools button').focus({ preventScroll: true });
        window.scrollTo(0, 0);
      });
      const original = stage.querySelector('[data-original]');
      if (original) original.onclick = () => showOriginal(phase === 0 ? paper.qp : paper.ms,
        label + (phase === 0 ? ' · Original question' : ' · Official mark scheme'));
    };
    show();
  }

  function move(direction) {
    const slide = slides[position];
    const nextFrame = frameIndex + direction;
    if (nextFrame >= 0 && nextFrame < (slide.frames?.length || 0)) {
      updateFrame(slide, nextFrame);
      return;
    }
    const index = position + direction;
    if (index === slides.length) return openContents();
    if (index < 0) return;
    const target = slides[index];
    history.pushState(null, '', '#' + target.id);
    // Reverse through the same teaching sequence. Direct bookmarks always start at the first step.
    const lastFrame = direction < 0 && target.frames?.length ? target.frames.length - 1 : 0;
    render(lastFrame);
  }
  function updateNavigation() {
    const slide = slides[position];
    const frames = slide.frames?.length || 0;
    const previousLabel = frames && frameIndex > 0 ? 'Previous step' : 'Previous slide';
    $('#prev').disabled = position === 0;
    $('#prev').setAttribute('aria-label', previousLabel);
    $('#prev').title = previousLabel;
    let nextLabel = 'Next slide';
    if (frameIndex + 1 < frames) nextLabel = 'Next step';
    else if (position === 0) nextLabel = 'Begin chapter';
    else if (position === slides.length - 1) nextLabel = 'Contents';
    $('#next').innerHTML = nextLabel + ' <span aria-hidden="true">→</span>';
  }
  function render(initialFrame = 0) {
    leaveSlide?.();
    leaveSlide = undefined;
    const match = slides.findIndex(slide => slide.id === location.hash.slice(1));
    position = Math.max(0, match);
    frameIndex = initialFrame;
    const slide = slides[position];
    if (!slide.unit) opening();
    else if (slide.paper || slide.task) assessment(slide);
    else teach(slide);
    document.title = slide.title + ' · Section 1 · AS 9618';
    updateNavigation();
    $('#counter').textContent = String(position + 1).padStart(2, '0') + ' / ' + slides.length;
    $('#unit-name').textContent = topics[slide.unit];
    $('#progress').innerHTML = topics.slice(1).map((_, i) => '<i class="' +
      (i + 1 < slide.unit ? 'done' : i + 1 === slide.unit ? 'current' : '') + '"></i>').join('');
    window.scrollTo(0, 0);
    if (match > -1) stage.focus({ preventScroll: true });
  }
  function openContents() {
    const list = $('#outline-list');
    list.innerHTML = '<a class="opening-link" href="#opening">' + escape(slides[0].title) + '</a>' +
      topics.slice(1).map((topic, i) => {
        const group = slides.filter(slide => slide.unit === i + 1);
        return '<details' + (slides[position].unit === i + 1 ? ' open' : '') +
          '><summary><small>0' + (i + 1) + '</small>' + escape(topic) + '</summary><div>' +
          group.map(slide => '<a href="#' + slide.id + '"' + (slide.id.endsWith('-summary') || slide.kicker === 'Chapter recap' ? ' data-summary' : '') + (slide.id === slides[position].id ? ' aria-current="page"' : '') +
            '>' + escape(slide.title) + (slide.paper ? ' <small>' + escape(papers[slide.paper].label) + '</small>' : '') +
            '</a>').join('') + '</div></details>';
      }).join('');
    list.querySelectorAll('a').forEach(link => link.onclick = () => {
      outline.close();
      if (link.hash === location.hash) render();
    });
    $('#summary-filter').setAttribute('aria-pressed', 'false');
    list.classList.remove('summaries-only');
    outline.showModal();
    outline.scrollTop = 0;
  }
  $('#prev').onclick = () => move(-1);
  $('#next').onclick = () => move(1);
  $('#contents').onclick = openContents;
  $('#summary-filter').onclick = event => {
    const list = $('#outline-list');
    const filtered = list.classList.toggle('summaries-only');
    event.currentTarget.setAttribute('aria-pressed', String(filtered));
    for (const group of list.querySelectorAll('details')) {
      group.open = filtered || Boolean(group.querySelector('[aria-current]'));
    }
  };
  for (const dialog of [outline, sourceDialog]) {
    dialog.querySelector('.close').onclick = () => dialog.close();
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
  }
  const fullscreen = $('#fullscreen');
  fullscreen.hidden = !document.fullscreenEnabled;
  fullscreen.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      fullscreen.title = 'Full screen is unavailable in this browser window.';
    }
  };
  document.addEventListener('fullscreenchange', () => {
    const label = document.fullscreenElement ? 'Exit full screen' : 'Enter full screen';
    fullscreen.title = label;
    fullscreen.setAttribute('aria-label', label);
  });
  document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || outline.open || sourceDialog.open ||
      event.target.closest('input, select, textarea, [contenteditable="true"], [role="slider"]')) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      move(event.key === 'ArrowRight' ? 1 : -1);
    }
  });
  function openBookmark() {
    const url = new URL(location.href);
    const menuHash = ['#lesson-menu', '#lesson-contents'].includes(url.hash);
    const showContents = menuHash || url.searchParams.get('contents') === '1';
    if (showContents) {
      if (menuHash) url.hash = 'opening';
      url.searchParams.delete('contents');
      history.replaceState(null, '', url);
    }
    // A direct hash change can bypass the dialog's own links.
    if (sourceDialog.open) sourceDialog.close();
    if (outline.open) outline.close();
    render();
    if (showContents) openContents();
  }
  window.addEventListener('hashchange', openBookmark);
  openBookmark();
})();
