(() => {
  'use strict';
  const papers = window.S7Papers;
  const teaching = window.S7.slides;
  const topics = ['Chapter opening', ...new Set(teaching.map(slide => slide.group))];
  const slides = [{ id: 'opening', title: 'Ethics and ownership', unit: 0 },
    ...teaching.map(slide => ({ ...slide, unit: topics.indexOf(slide.group) }))];
  const $ = selector => document.querySelector(selector);
  const stage = $('#stage');
  const outline = $('#outline');
  const sourceDialog = $('#source');
  const reader = $('#reader');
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
    return paths.map((item, i) => '<img class="sheet" src="' + escape(item.src) + '" alt="' +
      escape(item.alt || (description + ' · extract ' + (i + 1))) + '">').join('');
  }
  function showOriginal(paths, description) {
    $('#source-heading').textContent = description;
    $('#source-sheets').innerHTML = sheetImages(paths, description);
    $('#source-sheets').classList.remove('enlarged');
    $('#sheet-zoom').setAttribute('aria-pressed', 'false');
    $('#sheet-zoom').textContent = 'Enlarge';
    sourceDialog.showModal();
    $('#source-sheets').scrollTo(0, 0);
    sourceDialog.scrollTop = 0;
  }
  $('#sheet-zoom').onclick = () => {
    const enlarged = $('#source-sheets').classList.toggle('enlarged');
    $('#sheet-zoom').setAttribute('aria-pressed', String(enlarged));
    $('#sheet-zoom').textContent = enlarged ? 'Fit to width' : 'Enlarge';
  };
  function frameCount(slide) {
    return slide.frameCount?.(stage.querySelector('.visual')) ?? slide.frames?.length ?? 0;
  }
  let audio;
  function stopAudio() {
    audio?.pause();
    audio = undefined;
    for (const button of stage.querySelectorAll('[data-playing]')) button.removeAttribute('data-playing');
  }
  stage.addEventListener('click', async event => {
    const button = event.target.closest('[data-audio]');
    if (!button) return;
    const playing = button.hasAttribute('data-playing');
    stopAudio();
    if (playing) return;
    const clip = new Audio('media/' + button.dataset.audio + '.wav');
    audio = clip;
    button.setAttribute('data-playing', '');
    clip.onended = () => { if (audio === clip) stopAudio(); };
    try { await clip.play(); } catch {
      if (audio === clip) {
        stopAudio();
        button.textContent = 'Audio unavailable';
      }
    }
  });
  window.addEventListener('pagehide', stopAudio);
  function opening() {
    stage.innerHTML = '<article class="cover"><div class="cover-copy">' +
      '<div class="eyebrow"><i></i>Section 07 <span>/</span> Cambridge AS Level · 2027–2029</div>' +
      '<h1>Ethics and<br> ownership</h1>' +
      '<p>Leo cannot read school signs clearly. His teacher usually helps. Tomorrow he hopes to use a tablet that reads signs aloud. Omar tests the app for its maker. Is it safe for Leo to use alone?</p></div>' +
      '<figure class="workstation"><img src="media/reading-assistant-scene.png" alt="Leo listens to his tablet through headphones as a teacher looks on and a developer checks a printed warning.">' +
      '<figcaption><strong>The reading assistant</strong><span>ImageGen illustration</span></figcaption></figure></article>';
  }
  function updateFrame(slide, index) {
    const frames = slide.frames;
    const count = frameCount(slide);
    index = Math.max(0, Math.min(index, count - 1));
    frameIndex = index;
    stage.dataset.frame = String(index);
    const frame = slide.draw ? slide.draw(index, experiments.get(slide.id)) : frames[index];
    stopAudio();
    stage.querySelector('.frame').innerHTML = frame.html +
      (frame.note ? '<p class="frame-note">' + escape(frame.note) + '</p>' : '');
    const tools = stage.querySelector('.frame-tools');
    tools.querySelector('.step-count').textContent = slide.draw ? index + ' / ' + (count - 1) + ' done' : 'Step ' + (index + 1) + ' / ' + count;
    tools.querySelector('[data-action="previous"]').disabled = index === 0;
    tools.querySelector('[data-action="advance"]').disabled = index === count - 1;
    tools.querySelector('[data-action="reset"]').disabled = index === 0 && !slide.mount;
    slide.onFrame?.(stage.querySelector('.visual'), index);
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
    if (slide.draw || slide.mount) {
      if (!experiments.has(slide.id)) experiments.set(slide.id, {});
      leaveSlide = slide.mount?.(stage.querySelector('.visual'), experiments.get(slide.id));
    }
    if (frames.length) {
      const tools = stage.querySelector('.frame-tools');
      tools.innerHTML = '<button data-action="previous" aria-label="Previous step">←</button>' +
        '<span class="step-count"></span><button data-action="advance">Next step →</button>' +
        '<button data-action="reset">Reset</button>';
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
    const label = paper ? paper.source : (task.kind || 'Teacher-written');
    let phase = 0;
    const show = () => {
      const name = phase === 0 ? slide.title : phase === 1 ? 'Marking points' : 'Sample answer';
      const marks = task.marks + (task.marks === 1 ? ' mark' : ' marks');
      const header = heading({ title: name }, phase === 0 ? topics[slide.unit] : slide.title);
      let content, actions;
      if (phase === 0) {
        content = '<div class="question-text">' + task.question + '</div>';
        actions = '<button data-phase="1" class="action">Reveal marking points</button>' +
          (paper?.images?.length ? '<button data-original class="minor">View original question</button>' : '');
      } else if (phase === 1) {
        content = '<h2>' + (paper ? 'Teacher summary of the official mark scheme' : 'Teacher marking points') +
          '</h2><ul>' + task.points.map(p => '<li>' + escape(p) + '</li>').join('') + '</ul>';
        actions = '<button data-phase="2" class="action">Show sample answer</button>' +
          (paper?.markImages?.length ? '<button data-original class="minor">View official mark scheme</button>' : '') +
          '<button data-phase="0" class="minor">Back to question</button>';
      } else {
        content = '<h2>Teacher-written response</h2><div class="sample">' + task.sample + '</div>';
        actions = '<button data-phase="1" class="action">Review marking points</button>' +
          '<button data-phase="0" class="minor">Back to question</button>';
      }
      stage.innerHTML = '<article class="lesson exam" data-phase-current="' + phase + '" data-exam="' + slide.id + '">' + header + '<div class="question-box">' +
        '<div class="exam-meta"><span>' + escape(label) + (paper?.kind ? ' · ' + escape(paper.kind) : '') + '</span><b>' + marks + '</b></div>' +
        content + '</div><div class="exam-tools">' + actions + '</div></article>';
      stage.querySelectorAll('[data-phase]').forEach(button => button.onclick = () => {
        phase = Number(button.dataset.phase);
        show();
        stage.focus({ preventScroll: true });
        window.scrollTo(0, 0);
      });
      const original = stage.querySelector('[data-original]');
      if (original) original.onclick = () => showOriginal(phase === 0 ? paper.images : paper.markImages,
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
    if (index === slides.length) { render(); return openContents(); }
    if (index < 0) return;
    const target = slides[index];
    history.pushState(null, '', '#' + target.id);
    // Reverse through the same teaching sequence, including the previous slide's last step.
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
    stopAudio();
    leaveSlide?.();
    leaveSlide = undefined;
    const match = slides.findIndex(slide => slide.id === location.hash.slice(1));
    position = Math.max(0, match);
    const slide = slides[position];
    frameIndex = slide.frames?.length ? initialFrame : 0;
    stage.dataset.slide = slide.id;
    stage.dataset.frame = '0';
    // Adjacent navigation recalls the experiment. Reset and bookmarks start a fresh run.
    if (!keepExperiment) experiments.delete(slide.id);
    if (!slide.unit) opening();
    else if (slide.paper || slide.task) assessment(slide);
    else teach(slide);
    document.title = slide.title + ' · Section 7 · AS 9618';
    updateNavigation();
    $('#counter').textContent = String(position + 1).padStart(2, '0') + ' / ' + slides.length;
    $('#unit-name').textContent = topics[slide.unit];
    $('#progress').innerHTML = topics.slice(1).map((_, i) => '<i class="' +
      (i + 1 < slide.unit ? 'done' : i + 1 === slide.unit ? 'current' : '') + '"></i>').join('');
    window.scrollTo(0, 0);
    if (match > -1) stage.focus({ preventScroll: true });
  }
  function openContents() {
    stopAudio();
    const list = $('#outline-list');
    list.innerHTML = '<a class="opening-link" href="#opening">' + escape(slides[0].title) + '</a>' +
      topics.slice(1).map((topic, i) => {
        const group = slides.filter(slide => slide.unit === i + 1);
        return '<details' + (slides[position].unit === i + 1 ? ' open' : '') +
          '><summary>' + escape(topic) + '</summary><div>' +
          group.map(slide => '<a href="#' + slide.id + '"' + (slide.summary || slide.id.endsWith('-summary') || slide.kicker === 'Chapter recap' ? ' data-summary' : '') + (slide.id === slides[position].id ? ' aria-current="page"' : '') +
            '>' + escape(slide.title) + (slide.paper ? ' <small>' + escape(papers[slide.paper].source) + '</small>' : '') +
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
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="reading/"]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const frame = $('#reader-page');
    $('#reader-heading').textContent = link.getAttribute('aria-label') || link.textContent.trim().replace(' ↗', '');
    stopAudio();
    frame.src = link.href;
    reader.showModal();
  });
  reader.querySelector('.close').onclick = () => reader.close();
  reader.addEventListener('close', () => $('#reader-page').removeAttribute('src'));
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
    if (event.altKey || event.ctrlKey || event.metaKey || outline.open || sourceDialog.open || reader.open ||
      event.target.closest('input, select, textarea, [contenteditable="true"], [role="slider"]')) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      move(event.key === 'ArrowRight' ? 1 : -1);
    }
  });
  // Lesson 040 spans copyright and licensing. Both old group numbers remain addressable.
  const chapterBookmarks = new Map();
  [38, 39, 40, null, 41].forEach((lesson, index) => {
    const first = slides.find(slide => slide.unit === index + 1);
    chapterBookmarks.set('s7-1-' + (index + 1), first.id);
    chapterBookmarks.set('7.1.' + (index + 1), first.id);
    if (lesson) chapterBookmarks.set('lesson-0' + lesson, first.id);
  });
  function openBookmark() {
    const url = new URL(location.href);
    let key = '';
    try { key = decodeURIComponent(url.hash.slice(1)).toLowerCase(); } catch { /* Use the opening. */ }
    const step = key.match(/~step=(\d+)$/);
    const frame = Number(step?.[1] ?? url.searchParams.get('frame'));
    if (step) key = key.slice(0, -step[0].length);
    const menuHash = ['lesson-menu', 'lesson-contents'].includes(key);
    const showContents = menuHash || url.searchParams.get('contents') === '1';
    if (menuHash) url.hash = 'opening';
    else if (chapterBookmarks.has(key)) url.hash = chapterBookmarks.get(key);
    else if (step || slides.some(slide => slide.id === key)) url.hash = key;
    url.searchParams.delete('contents');
    url.searchParams.delete('frame');
    if (url.href !== location.href) history.replaceState(null, '', url);
    if (sourceDialog.open) sourceDialog.close();
    if (reader.open) reader.close();
    if (outline.open && !showContents) outline.close();
    render(Number.isSafeInteger(frame) && frame > 0 ? frame : 0);
    if (showContents && !outline.open) openContents();
  }
  window.addEventListener('hashchange', openBookmark);
  openBookmark();
})();
