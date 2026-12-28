(() => {
  'use strict';
  const { topics, slides, papers } = window.SoftwareChapter;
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
  function showOriginal(paths, description) {
    $('#source-heading').textContent = description;
    $('#source-sheets').innerHTML = sheetImages(paths, description);
    $('#source-sheets').classList.remove('enlarged');
    $('#sheet-zoom').setAttribute('aria-pressed', 'false');
    $('#sheet-zoom').textContent = 'Enlarge';
    sourceDialog.showModal();
    sourceDialog.scrollTop = 0;
  }
  $('#sheet-zoom').onclick = () => {
    const enlarged = $('#source-sheets').classList.toggle('enlarged');
    $('#sheet-zoom').setAttribute('aria-pressed', String(enlarged));
    $('#sheet-zoom').textContent = enlarged ? 'Fit to width' : 'Enlarge';
  };
  const teachingImages = {
    'opening': {
      file: 'classroom-workstation.png', title: 'From screen to paper',
      alt: 'A timetable is open on a desktop monitor. A matching sheet emerges from the connected printer.',
      caption: 'Find the file on the screen and its printed copy. The application requests the print service from the operating system.',
    },
    'os-purpose-summary': {
      file: 'os-purpose.png', title: 'Four services of an operating system',
      alt: 'Four panels show GUI and CLI access to report.txt, two applications on the OS, the printer driver, and five managed resources.',
      caption: 'Find report.txt in both interfaces. Then follow the editor’s print request through the driver.',
    },
    'utility-backup': {
      file: 'backup-devices.png', title: 'Working file and recovery copy',
      alt: 'The same coloured document appears on a laptop and on a physically separate external drive.',
      caption: 'Point to the working file and its separate copy. Which device can still supply the file if the laptop drive fails?',
    },
    'ide-workspace': {
      file: 'intellij-debug-controls.png', title: 'IntelliJ IDEA debugger controls',
      alt: 'A red gutter dot marks the breakpoint at line 5. The Step Over control is in the Debug toolbar above the variables.',
      caption: 'Java reference · paused before line 5. Step Over multiplies quantity (3) by unitPrice (4). Compare with Bill below.',
      source: '<a href="https://www.jetbrains.com/help/idea/using-breakpoints.html#set-breakpoints" target="_blank" rel="noopener">JetBrains · Breakpoints</a> · <a href="https://www.jetbrains.com/help/idea/stepping-through-the-program.html#step-over" target="_blank" rel="noopener">Step Over</a>'
    }
  };
  function pictureButton(picture) {
    return '<button type="button" class="image-opener" aria-label="Enlarge ' + escape(picture.title) + '">' +
      '<img src="media/' + picture.file + '" alt="' + escape(picture.alt) + '"><span aria-hidden="true">Enlarge</span></button>';
  }
  function teachingFigure(picture) {
    return '<figure class="teaching-image">' + pictureButton(picture) +
      '<figcaption><strong>' + picture.title + '</strong> ' + picture.caption + '</figcaption></figure>';
  }
  stage.addEventListener('click', event => {
    if (!event.target.closest('.image-opener')) return;
    const picture = teachingImages[stage.dataset.slide];
    $('#source-heading').textContent = picture.title;
    $('#source-sheets').classList.remove('enlarged');
    $('#source-sheets').innerHTML = '<img class="sheet" src="media/' + picture.file + '" alt="' + escape(picture.alt) +
      '"><p class="teaching-credit">' + picture.caption + '</p>' +
      (picture === teachingImages.opening ? '' : '<p class="teaching-credit">Course illustration · ImageGen' +
        (picture.source ? ' · ' + picture.source : '') + '</p>');
    $('#sheet-zoom').setAttribute('aria-pressed', 'false');
    $('#sheet-zoom').textContent = 'Enlarge';
    sourceDialog.showModal();
    sourceDialog.scrollTop = 0;
  });
  function frameCount(slide) {
    return slide.frameCount?.(stage.querySelector('.visual')) ?? slide.frames?.length ?? 0;
  }
  function opening() {
    stage.innerHTML = '<article class="cover"><div class="cover-copy">' +
      '<div class="eyebrow"><i></i>Section 05 <span>/</span> AS Level · 2027–2029</div>' +
      '<h1>System<br> Software</h1><p>You click Print. Which software turns the timetable on your screen into a page you can hold?</p></div>' +
      '<figure class="workstation">' + pictureButton(teachingImages.opening) +
      '<figcaption><strong>From screen to paper</strong></figcaption></figure></article>';
  }
  function updateFrame(slide, index) {
    const frames = slide.frames;
    const count = frameCount(slide);
    index = Math.max(0, Math.min(index, count - 1));
    frameIndex = index;
    const frame = frames[index];
    stage.querySelector('.frame').innerHTML = frame.html +
      (frame.note ? '<p class="frame-note">' + escape(frame.note) + '</p>' : '');
    const tools = stage.querySelector('.frame-tools');
    tools.querySelector('.step-count').textContent = 'Step ' + (index + 1) + ' / ' + count;
    tools.querySelector('[data-action="previous"]').disabled = index === 0;
    tools.querySelector('[data-action="advance"]').disabled = index === count - 1;
    tools.querySelector('[data-action="reset"]').disabled = index === 0 && !slide.mount;
    slide.onFrame?.(stage.querySelector('.visual'), index);
    updateNavigation();
  }
  function teach(slide) {
    const frames = slide.frames || [];
    const picture = teachingImages[slide.id];
    stage.innerHTML = '<article class="lesson">' + heading(slide, slide.kicker || topics[slide.unit]) +
      '<div class="lesson-body' + (picture ? ' with-image' : '') + '">' + (picture ? teachingFigure(picture) : '') +
      '<div class="visual">' + (slide.visual || '') +
      (frames.length ? '<div class="frame" aria-live="polite"></div><div class="frame-tools"></div>' : '') +
      '</div><div class="notes">' + (slide.lines || []).map(line => '<p>' + escape(line) + '</p>').join('') +
      '</div></div></article>';
    const visual = stage.querySelector('.visual');
    visual.addEventListener('restart-frames', () => updateFrame(slide, 0));
    if (slide.mount) {
      if (!experiments.has(slide.id)) experiments.set(slide.id, {});
      leaveSlide = slide.mount(stage.querySelector('.visual'), experiments.get(slide.id));
    }
    if (frames.length) {
      const tools = stage.querySelector('.frame-tools');
      tools.innerHTML = '<button data-action="previous" aria-label="Previous step">←</button>' +
        '<span class="step-count"></span><button data-action="advance">Next step →</button>' +
        '<button data-action="reset">Reset</button>';
      const jumps={
        'interpreter-loop':[[2,'First test'],[6,'Second test'],[10,'Final test']],
        'debugger-workbench':[[3,'First pause'],[9,'Retest pause']]
      }[slide.id];
      if (jumps) {
        const nav=document.createElement('div');
        nav.className='dv-jumps';
        nav.innerHTML=jumps.map(([step,label])=>'<button type="button" data-step="'+step+'">'+label+'</button>').join('');
        nav.onclick=event=>{
          const target=event.target.closest('[data-step]');
          if(target)updateFrame(slide,Number(target.dataset.step));
        };
        visual.querySelector('.dv-setting').after(nav);
      }
      tools.addEventListener('click', event => {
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
    const label = paper ? paper.label : 'Teacher-written';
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
        '<div class="exam-meta"><span>' + escape(label) + (slide.recall ? ' · Knowledge recall' : '') + '</span><b>' + marks + '</b></div>' +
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
    if (nextFrame >= 0 && nextFrame < frameCount(slide)) {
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
    const frames = frameCount(slide);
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
    stage.dataset.slide = slide.id;
    // Adjacent navigation recalls the experiment. Reset and bookmarks start a fresh run.
    if (!keepExperiment) experiments.delete(slide.id);
    if (!slide.unit) opening();
    else if (slide.paper || slide.task) assessment(slide);
    else teach(slide);
    document.title = slide.title + ' · Section 5 · AS 9618';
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
  function openBookmark() {
    const url = new URL(location.href);
    const menuHash = ['#lesson-menu', '#lesson-contents'].includes(url.hash);
    const showContents = menuHash || url.searchParams.get('contents') === '1';
    if (showContents) {
      if (menuHash) url.hash = 'opening';
      url.searchParams.delete('contents');
      history.replaceState(null, '', url);
    }
    if (sourceDialog.open) sourceDialog.close();
    if (outline.open && !showContents) outline.close();
    render();
    if (showContents && !outline.open) openContents();
  }
  window.addEventListener('hashchange', openBookmark);
  openBookmark();
})();
