(() => {
  'use strict';
  const { topics, slides, papers } = window.ProcessorChapter;
  const $ = selector => document.querySelector(selector);
  const stage = $('#stage');
  const outline = $('#outline');
  const sourceDialog = $('#source');
  const escape = text => String(text ?? '').replace(/[&<>"']/g, ch =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
  let position = 0;
  let frameIndex = 0;
  let leaveSlide;
  const experiments = new Map();

  function heading(slide, eyebrow) {
    return '<div class="eyebrow"><i></i>' + escape(eyebrow) + '</div><h1>' + escape(slide.title) + '</h1>';
  }
  function sheetImages(paths, description) {
    return paths.map((src, i) => '<img class="sheet" src="' + escape(src) + '" alt="' +
      escape(description + ' · extract ' + (i + 1) + ' of ' + paths.length) + '">').join('');
  }
  const photoCredits = {
    'eniac-national-archives-594262.jpg': ['Programming the original ENIAC', '<a href="https://docsteach.org/document/eniac-women-programmers/">US National Archives · photograph 594262, c. 1946</a>'],
    'usb-standard-a-type-c-receptacles.jpg': ['USB Standard-A and Type-C sockets', '<a href="https://commons.wikimedia.org/wiki/File:USB-A_receptacle.webp">Wikideas1 · two crops from one photograph</a> · <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0 1.0</a>'],
    'hdmi-type-a-socket-front-d-kuru.jpg': ['HDMI Type A socket', '<a href="https://commons.wikimedia.org/wiki/File:HDMI_connector-female_PNr%C2%B00057.jpg">D-Kuru / Wikimedia Commons · resized</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0/at/">CC BY-SA 3.0 AT</a>'],
    'hdmi-type-a-plug-front-d-kuru.jpg': ['HDMI Type A plug', '<a href="https://commons.wikimedia.org/wiki/File:HDMI_connector-male-ar_16to9-fs_PNr%C2%B00271.jpg">D-Kuru / Wikimedia Commons · resized</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0/at/">CC BY-SA 3.0 AT</a>'],
    'vga-socket-duncan-lithgow.jpg': ['VGA socket', '<a href="https://commons.wikimedia.org/wiki/File:SVGA_port.jpg">Duncan Lithgow (2006) · public domain</a>']
  };
  const photoSize = $('#photo-size');
  stage.addEventListener('click', event => {
    const link = event.target.closest('.ar-zoom');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const image = link.querySelector('img');
    const [title,credit] = photoCredits[image.getAttribute('src').split('/').pop()];
    $('#source-heading').textContent = title;
    $('#source-sheets').classList.remove('actual-size');
    $('#source-sheets').innerHTML = '<p class="ar-credit">' + credit + '</p><img class="sheet" src="' +
      escape(image.getAttribute('src')) + '" alt="' + escape(image.alt) + '">';
    photoSize.hidden = false;
    photoSize.textContent = 'Actual size';
    photoSize.setAttribute('aria-pressed', 'false');
    sourceDialog.showModal();
    sourceDialog.scrollTop = 0;
  });
  photoSize.onclick = () => {
    const enlarged = $('#source-sheets').classList.toggle('actual-size');
    photoSize.textContent = enlarged ? 'Fit to width' : 'Actual size';
    photoSize.setAttribute('aria-pressed', String(enlarged));
  };
  function showOriginal(paths, description) {
    photoSize.hidden = true;
    $('#source-sheets').classList.remove('actual-size');
    $('#source-heading').textContent = description;
    $('#source-sheets').innerHTML = sheetImages(paths, description);
    sourceDialog.showModal();
    sourceDialog.scrollTop = 0;
  }
  function opening() {
    stage.innerHTML = '<article class="cover"><div class="cover-copy">' +
      '<div class="eyebrow"><i></i>Section 04 <span>/</span> AS Level · 2027–2029</div>' +
      '<h1>Processor<br> Fundamentals</h1><p>These programmers set up a calculation by hand. How can a processor change tasks just by reading different words from memory?</p></div>' +
      '<figure class="processor-cover"><a class="ar-image ar-zoom" href="media/eniac-national-archives-594262.jpg" aria-label="Enlarge ENIAC photograph"><img src="media/eniac-national-archives-594262.jpg" alt="Two programmers adjust switches and patch cables at the ENIAC control panels."><span class="ar-enlarge">Enlarge</span></a>' +
      '<figcaption><strong>Programming ENIAC</strong><span>US National Archives · 594262</span></figcaption></figure></article>';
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
    tools.querySelector('[data-action="reset"]').disabled = index === 0 && !slide.mount;
    slide.onFrame?.(stage.querySelector('.visual'), index);
    if (slide.checkpoints) {
      const stops = slide.checkpoints(experiments.get(slide.sharedRun || slide.id));
      const current = stops.findLastIndex(([step,,activeFrom=step])=>activeFrom <= index);
      tools.querySelector('.step-jumps').innerHTML = stops.map(([step,label], i) =>
        '<button type="button" data-jump="' + step + '" aria-pressed="' + (current === i) + '">' + escape(label) + '</button>'
      ).join('');
    }
    // Restore a boundary reached through browser Back/Forward, but keep fresh bookmarks independent.
    if (slide.sharedRun && (index === 0 || index === frames.length - 1)) {
      history.replaceState({slide:slide.id, index, run:experiments.get(slide.sharedRun)}, '');
    }
    updateNavigation();
  }
  function teach(slide) {
    const frames = slide.frames || [];
    stage.innerHTML = '<article class="lesson">' + heading(slide, slide.kicker || topics[slide.unit]) +
      '<div class="lesson-body"><div class="visual">' + (slide.visual || '') +
      (frames.length ? '<div class="frame" aria-live="polite"></div><div class="frame-tools"></div>' : '') +
      '</div><div class="notes">' + (slide.lines || []).map(line => '<p>' + escape(line) + '</p>').join('') +
      '</div></div></article>';
    const visual = stage.querySelector('.visual');
    visual.addEventListener('restart-frames', () => updateFrame(slide, 0));
    if (slide.mount) {
      const key = slide.sharedRun || slide.id;
      if (!experiments.has(key)) experiments.set(key, {});
      leaveSlide = slide.mount(visual, experiments.get(key));
    }
    if (frames.length) {
      const tools = stage.querySelector('.frame-tools');
      tools.innerHTML = '<button data-action="previous" aria-label="Previous step">←</button>' +
        '<span class="step-count"></span><button data-action="advance">Next step →</button>' +
        '<button data-action="reset">Reset</button>' +
        (slide.checkpoints ? '<div class="step-jumps" role="group" aria-label="Jump to a stage"></div>' : '');
      tools.addEventListener('click', event => {
        const jump = event.target.closest('[data-jump]')?.dataset.jump;
        if (jump !== undefined) {
          updateFrame(slide, Number(jump));
          tools.querySelector('[data-jump="' + jump + '"]').focus({preventScroll:true});
          return;
        }
        const action = event.target.closest('button')?.dataset.action;
        if (!action) return;
        if (action === 'reset') {
          render(0);
          stage.querySelector('[data-action="advance"]')?.focus({preventScroll:true});
          return;
        }
        updateFrame(slide, action === 'advance' ? frameIndex + 1 : frameIndex - 1);
      });
      updateFrame(slide, Math.min(frameIndex, slide.frames.length - 1));
    }
  }

  function assessment(slide) {
    const paper = papers[slide.paper];
    const task = paper || slide.task;
    const label = paper ? paper.label + (slide.recall ? ' · Knowledge recall' : '') : 'Teacher-written';
    let phase = 0;
    const show = () => {
      const name = phase === 0 ? slide.title : phase === 1 ? 'Marking points' : 'Sample answer';
      const marks = task.marks + (task.marks === 1 ? ' mark' : ' marks');
      const header = heading({ title: name }, topics[slide.unit]);
      let content, actions;
      if (phase === 0) {
        const questionText = escape(task.prompt);
        content = '<div class="question-text">' + questionText + '</div>';
        if (task.questionHtml) content += task.questionHtml;
        if (task.table) content += '<div class="question-table"><table><thead><tr>' +
          task.table.headings.map(h => '<th scope="col">' + escape(h) + '</th>').join('') + '</tr></thead><tbody>' +
          task.table.rows.map(row => '<tr>' + row.map(cell => '<td>' +
            (cell !== '' && cell != null ? escape(cell) : '<span aria-label="Blank answer">________</span>') + '</td>').join('') + '</tr>').join('') +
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
        content = '<h2>Teacher-written response</h2>' + (task.sampleDiagram || '') + '<p class="sample">' + escape(slide.sample || task.sample) + '</p>';
        actions = '<button data-phase="1" class="action">Review marking points</button>' +
          '<button data-phase="0" class="minor">Back to question</button>';
      }
      stage.innerHTML = '<article class="lesson exam" data-phase-current="' + phase + '" data-exam="' + slide.id + '">' + header + '<div class="question-box">' +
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
    render(lastFrame, true);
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
  function render(initialFrame = 0, keepExperiment = false) {
    leaveSlide?.();
    leaveSlide = undefined;
    const match = slides.findIndex(slide => slide.id === location.hash.slice(1));
    position = Math.max(0, match);
    frameIndex = initialFrame;
    const slide = slides[position];
    // Adjacent navigation recalls the experiment. Reset and bookmarks start a fresh run.
    if (!keepExperiment) experiments.delete(slide.sharedRun || slide.id);
    if (!slide.unit) opening();
    else if (slide.paper || slide.task) assessment(slide);
    else teach(slide);
    document.title = slide.title + ' · Section 4 · AS 9618';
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
          group.map(slide => '<a href="#' + slide.id + '"' + (slide.summary || slide.id.endsWith('-summary') || slide.kicker === 'Chapter recap' ? ' data-summary' : '') + (slide.id === slides[position].id ? ' aria-current="page"' : '') +
            '>' + escape(slide.title) + (slide.paper ? ' <small>' + escape(papers[slide.paper].label) + '</small>' : '') +
            '</a>').join('') + '</div></details>';
      }).join('');
    list.querySelectorAll('a').forEach(link => link.onclick = event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      outline.close();
      if (link.hash !== location.hash) history.pushState(null, '', link.hash);
      render();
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
  function openBookmark(event) {
    const url = new URL(location.href);
    const menuHash = ['#lesson-menu', '#lesson-contents'].includes(url.hash);
    const showContents = menuHash || url.searchParams.get('contents') === '1';
    if (showContents) {
      if (menuHash) url.hash = 'opening';
      url.searchParams.delete('contents');
      history.replaceState(null, '', url);
    }
    const saved = event && history.state;
    const slide = saved && slides.find(s => s.id === saved.slide && '#' + s.id === url.hash);
    if (slide?.sharedRun && saved.run) {
      experiments.set(slide.sharedRun, saved.run);
      render(saved.index, true);
    } else render();
    if (showContents && !outline.open) openContents();
  }
  window.addEventListener('hashchange', openBookmark);
  openBookmark();
})();
