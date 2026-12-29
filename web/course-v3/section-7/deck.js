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
    return slide.frames?.length ?? 0;
  }
  const tracks = Object.fromEntries(
    ['notice','command','exit','type'].map(name => [name, 'media/' + name + '.wav']));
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
    const clip = new Audio(tracks[button.dataset.audio]);
    audio = clip;
    button.setAttribute('data-playing', '');
    clip.onended = () => { if (audio === clip) stopAudio(); };
    try { await clip.play(); } catch {
      if (audio === clip) {
        stopAudio();
        button.textContent = 'Replay unavailable. Read the transcript.';
      }
    }
  });
  window.addEventListener('pagehide', stopAudio);
  function opening() {
    stage.innerHTML = `
      <article class="cover">
        <div class="cover-copy">
          <div class="eyebrow"><i></i>Section 07 · Lessons 038–041</div>
          <h1>Ethics and<br> <em>ownership</em></h1>
          <p>Leo relies on an app to read exam notices. Omar finds a mistake. What should he tell the school?</p>
          <nav class="starts" aria-label="Start a lesson">
            <a href="#professional-ethics"><b>038</b>Professional ethics</a>
            <a href="#record-error"><b>039</b>Decisions and consequences</a>
            <a href="#copyright"><b>040</b>Copyright and licensing</a>
            <a href="#ai"><b>041</b>Artificial intelligence</a>
          </nav>
        </div>
        <figure class="workstation">
          <img src="media/reading-assistant-scene.png" alt="Leo listens while his teacher checks the exam notice and Omar studies the test results.">
          <figcaption><span>01</span> Leo, his teacher and Omar, the software tester</figcaption>
        </figure>
      </article>`;
  }
  function updateFrame(slide, index) {
    const count = frameCount(slide);
    index = Math.max(0, Math.min(index, count - 1));
    frameIndex = index;
    stage.dataset.frame = String(index);
    const frame = slide.draw(index, experiments.get(slide.id));
    stopAudio();
    stage.querySelector('.frame').innerHTML = frame.html;
    updateNavigation();
  }
  function teach(slide) {
    stage.innerHTML = '<article class="lesson">' + heading(slide, slide.kicker || topics[slide.unit]) +
      '<div class="visual">' + (slide.draw ? '<div class="frame" aria-live="polite"></div>' : slide.visual) +
      '</div></article>';
    if (!slide.draw) return;
    if (!experiments.has(slide.id)) experiments.set(slide.id, {});
    const state = experiments.get(slide.id);
    const root = stage.querySelector('.visual');
    root.addEventListener('click', event => {
      const button = event.target.closest('[data-pick], [data-go]');
      if (!button) return;
      const {pick, value, go} = button.dataset;
      if (pick) state[pick] = value;
      updateFrame(slide, go === undefined ? frameIndex : Number(go));
      const focus = [...root.querySelectorAll('[data-pick], [data-go]')].find(b =>
        pick ? b.dataset.pick === pick && b.dataset.value === value : !b.dataset.pick && b.dataset.go === go);
      (focus || stage).focus({preventScroll:true});
    });
    updateFrame(slide, frameIndex);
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
      window.scrollTo(0, 0);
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
    $('#reset').hidden = !frames;
    $('#step').textContent = frames ? (frameIndex + 1) + ' / ' + frames : '';
    const previousLabel = frames && frameIndex > 0 ? 'Previous step' : 'Previous slide';
    $('#prev').disabled = position === 0;
    $('#prev').setAttribute('aria-label', previousLabel);
    $('#prev').title = previousLabel;
    let nextLabel = 'Next slide';
    if (frameIndex + 1 < frames) nextLabel = slide.frames[frameIndex + 1];
    else if (position === 0) nextLabel = 'Begin';
    else if (position === slides.length - 1) nextLabel = 'Contents';
    $('#next').innerHTML = nextLabel + ' <span aria-hidden="true">→</span>';
  }
  function render(initialFrame = 0, keepExperiment = false) {
    stopAudio();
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
    $('#progress').innerHTML = slides.map((s,i) => '<i class="' +
      (i>0 && slides[i-1].unit!==s.unit ? 'start ' : '') +
      (i < position ? 'done' : i === position ? 'current' : '') + '"></i>').join('');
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
            ' data-page="' + String(slides.indexOf(slide)+1).padStart(2, '0') + '">' + escape(slide.title) + (slide.paper ? ' <small>' + escape(papers[slide.paper].source) + '</small>' : '') +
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
    $('#find-page').value = '';
    list.insertAdjacentHTML('beforeend', '<p id="empty-search" hidden>No matching pages.</p>');
    outline.showModal();
    outline.scrollTop = 0;
    const current = list.querySelector('[aria-current]');
    if (current && current.getBoundingClientRect().bottom > outline.getBoundingClientRect().bottom)
      current.scrollIntoView({block:'center'});
  }
  $('#reset').onclick = () => render();
  $('#prev').onclick = () => move(-1);
  $('#next').onclick = () => move(1);
  $('#contents').onclick = openContents;
  $('#summary-filter').onclick = event => {
    const list = $('#outline-list');
    const filtered = list.classList.toggle('summaries-only');
    event.currentTarget.setAttribute('aria-pressed', String(filtered));
    matchTopics();
  };
  function matchTopics() {
    const list = $('#outline-list');
    const query = $('#find-page').value.trim().toLowerCase();
    const summaries = list.classList.contains('summaries-only');
    let matches = 0;
    for (const link of list.querySelectorAll('a')) {
      const group = link.closest('details')?.querySelector('summary').textContent || '';
      const hit = /^\d{1,2}$/.test(query) ? Number(link.dataset.page || 1) === Number(query)
        : (group + ' ' + link.textContent + ' ' + link.hash).toLowerCase().includes(query);
      link.hidden = !hit || (summaries && !link.hasAttribute('data-summary'));
      if (!link.hidden) matches++;
    }
    for (const group of list.querySelectorAll('details')) {
      group.hidden = !group.querySelector('a:not([hidden])');
      group.open = !group.hidden && (!!query || summaries || !!group.querySelector('[aria-current]'));
    }
    $('#empty-search').hidden = matches > 0;
  }
  $('#find-page').oninput = matchTopics;
  $('#find-page').onkeydown = event => {
    if (event.key === 'Enter' && event.target.value.trim()) $('#outline-list a:not([hidden])')?.click();
  };
  for (const dialog of [outline, sourceDialog]) {
    dialog.querySelector('.close').onclick = () => dialog.close();
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
  }
  const bookNames = {
    checks: 'Independent checks · 038–041', reading: 'Optional reading · How AI models learn',
    '038': '038 · Professional ethics', '039': '039 · Decisions and consequences',
    '040': '040 · Copyright and licensing', '041': '041 · Artificial intelligence'
  };
  function openBook(id) {
    if (!Object.hasOwn(bookNames,id)) return;
    stopAudio();
    if (outline.open) outline.close();
    const frame = $('#reader-page');
    $('#reader-heading').textContent = bookNames[id];
    frame.src = id === 'checks' ? 'checks.html' : id === 'reading' ? 'reading/index.html' : 'lessons/lesson-' + id + '/index.html';
    if (!reader.open) reader.showModal();
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('[data-book], a[href="reading/index.html"]');
    if (link && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      openBook(link.dataset.book || 'reading');
    }
  });
  reader.querySelector('.close').onclick = () => reader.close();
  reader.addEventListener('close', () => {
    $('#reader-page').removeAttribute('src');
  });
  window.addEventListener('message', event => {
    if (!reader.open || event.source !== $('#reader-page').contentWindow) return;
    const {slide, book} = event.data || {};
    if (slides.some(item => item.id === slide)) {
      reader.close();
      if ('#' + slide !== location.hash) history.pushState(null, '', '#' + slide);
      render();
    } else if (book) openBook(book);
  });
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
    if (event.altKey || event.ctrlKey || event.metaKey || document.querySelector('dialog[open]') ||
      event.target.closest('input, select, textarea, [contenteditable="true"], [role="slider"]')) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      move(event.key === 'ArrowRight' ? 1 : -1);
    }
  });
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
