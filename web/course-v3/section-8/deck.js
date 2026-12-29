(() => {
  'use strict';
  const papers = window.S8Papers;
  const teaching = window.S8.slides;
  const topics = ['Chapter opening', ...new Set(teaching.map(slide => slide.group))];
  const slides = [{ id: 'opening', title: 'Databases', unit: 0 },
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
  function opening() {
    stage.innerHTML = `<article class="cover">
      <div class="cover-copy">
        <div class="eyebrow"><i></i>Section 08 · Lessons 042–047</div>
        <h1>Databases</h1>
        <p>Asha borrowed two copies of <em>Atlas</em> a month apart. Which copy is still out?</p>
        <nav class="starts" aria-label="Start a lesson">
          <a href="#flat-file"><b>042</b>Files, keys and relationships</a>
          <a href="#first-nf"><b>043</b>Normalisation to 3NF</a>
          <a href="#dbms-tour"><b>044</b>Database management systems</a>
          <a href="#languages"><b>045</b>Reading SQL statements</a>
          <a href="#create-database"><b>046</b>Defining a database</a>
          <a href="#select"><b>047</b>Querying and changing data</a>
        </nav>
      </div>
      <figure class="workstation">
        <a href="media/library-desk.png" target="_blank" rel="noopener"><img src="media/library-desk.png" alt="At the library counter a member presents a book and card to record a loan."></a>
        <figcaption><strong>Library desk</strong><span>One member · two loans</span></figcaption>
      </figure></article>`;
  }
  function linkWorkbench(slide) {
    for (const link of document.querySelectorAll('a[href^="workbench/"]')) {
      const target = new URL(link.href);
      target.searchParams.set('from', slide.id);
      link.setAttribute('href', 'workbench/index.html' + target.search);
    }
  }
  function updateFrame(slide, index) {
    const frames = slide.frames;
    const count = frameCount(slide);
    index = Math.max(0, Math.min(index, count - 1));
    frameIndex = index;
    stage.dataset.frame = String(index);
    const frame = slide.draw ? slide.draw(index, experiments.get(slide.id)) : frames[index];
    stage.querySelector('.frame').innerHTML = frame.html +
      (frame.note ? '<p class="frame-note">' + escape(frame.note) + '</p>' : '');
    linkWorkbench(slide);
    updateNavigation();
  }
  function teach(slide) {
    const frames = slide.frames || [];
    stage.innerHTML = '<article class="lesson">' + heading(slide, slide.kicker || topics[slide.unit]) +
      '<div class="lesson-body"><div class="visual">' + (slide.visual || '') +
      (frames.length ? '<div class="frame" aria-live="polite"></div>' : '') +
      '</div><div class="notes">' + (slide.lines || []).map(line => '<p>' + escape(line) + '</p>').join('') +
      '</div></div></article>';
    const visual = stage.querySelector('.visual');
    visual.addEventListener('restart-frames', () => updateFrame(slide, 0));
    if (slide.draw || slide.mount || frames.length) {
      if (!experiments.has(slide.id)) experiments.set(slide.id, {});
      leaveSlide = slide.mount?.(stage.querySelector('.visual'), experiments.get(slide.id));
    }
    if (frames.length) {
      visual.addEventListener('click',event=>{
        const button=event.target.closest('[data-pick], [data-go]');
        if (!button || button.disabled) return;
        const {pick,value,go}=button.dataset;
        if (pick) experiments.get(slide.id)[pick]=value;
        updateFrame(slide,go===undefined ? frameIndex : Number(go));
        const focus=[...visual.querySelectorAll('[data-pick],[data-go]')].find(b=>
          pick ? b.dataset.pick===pick && b.dataset.value===value : !b.dataset.pick && b.dataset.go===go);
        (focus || stage).focus({preventScroll:true});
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
        content + '</div><p class="scroll-hint" hidden>Scroll down inside the panel to read more ↓</p><div class="exam-tools">' + actions + '</div></article>';
      stage.querySelectorAll('[data-phase]').forEach(button => button.onclick = () => {
        phase = Number(button.dataset.phase);
        show();
        stage.focus({ preventScroll: true });
        window.scrollTo(0, 0);
      });
      const panel = stage.querySelector('.question-box');
      panel.tabIndex = 0;
      const parts = panel.querySelector('.paper-split');
      if (parts && ['paper-e058','paper-e062','paper-e8n04'].includes(slide.id)) {
        parts.dataset.part = '0';
        const nav = document.createElement('div');
        nav.className = 'paper-views';
        nav.innerHTML = '<button aria-pressed="true">1 · Case and tables</button><button aria-pressed="false">2 · Task</button>';
        parts.before(nav);
        [...nav.children].forEach((button,i) => {
          button.onclick = () => {
            parts.dataset.part = String(i);
            [...nav.children].forEach(tab => tab.setAttribute('aria-pressed', String(tab === button)));
            panel.scrollTop = 0;
            checkScroll();
          };
        });
      }
      const hint = stage.querySelector('.scroll-hint');
      const checkScroll = () => {
        if (!panel.isConnected) return;
        hint.hidden = panel.scrollHeight <= panel.clientHeight + 1;
        hint.textContent = panel.scrollHeight - panel.scrollTop <= panel.clientHeight + 1
          ? 'End of panel · Scroll up to review ↑' : 'Scroll down inside the panel to read more ↓';
      };
      panel.onscroll = checkScroll;
      const observer = new ResizeObserver(checkScroll);
      observer.observe(panel);
      leaveSlide?.();
      leaveSlide = () => observer.disconnect();
      checkScroll();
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
    $('#step').textContent = frames ? (frameIndex+1)+' / '+frames : '';
    $('#reset').hidden = !frames;
    const previousLabel = frames && frameIndex > 0 ? 'Previous step' : 'Previous slide';
    $('#prev').disabled = position === 0;
    $('#prev').setAttribute('aria-label', previousLabel);
    $('#prev').title = previousLabel;
    let nextLabel = 'Next slide';
    if (frameIndex + 1 < frames) {
      const action = slide.frames[frameIndex+1];
      nextLabel = typeof action === 'string' ? action : 'Next step';
    }
    else if (position === 0) nextLabel = 'Begin chapter';
    else if (position === slides.length - 1) nextLabel = 'Contents';
    $('#next').innerHTML = escape(nextLabel) + ' <span aria-hidden="true">→</span>';
  }
  function render(initialFrame = 0, keepExperiment = false) {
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
    linkWorkbench(slide);
    document.title = slide.title + ' · Section 8 · AS 9618';
    updateNavigation();
    $('#counter').textContent = String(position + 1).padStart(3, '0') + ' / ' + slides.length;
    $('#unit-name').textContent = topics[slide.unit];
    $('#unit-name').title = topics[slide.unit];
    $('#progress').innerHTML = topics.slice(1).map((_, i) => '<i class="' +
      (i + 1 < slide.unit ? 'done' : i + 1 === slide.unit ? 'current' : '') + '"></i>').join('');
    window.scrollTo(0, 0);
    if (match > -1) stage.focus({ preventScroll: true });
  }
  function openContents() {
    const list = $('#outline-list');
    list.innerHTML = '<a data-page="001" class="opening-link" href="#opening">' + escape(slides[0].title) + '</a>' +
      topics.slice(1).map((topic, i) => {
        const group = slides.filter(slide => slide.unit === i + 1);
        return '<details' + (slides[position].unit === i + 1 ? ' open' : '') +
          '><summary>' + escape(topic) + '</summary><div>' +
          group.map(slide => '<a href="#' + slide.id + '"' + (slide.summary || slide.id.endsWith('-summary') || slide.kicker === 'Chapter recap' ? ' data-summary' : '') + (slide.id === slides[position].id ? ' aria-current="page"' : '') +
            ' data-page="' + String(slides.indexOf(slide)+1).padStart(3, '0') + '">' + escape(slide.title) + (slide.paper ? ' <small>' + escape(papers[slide.paper].source) + '</small>' : '') +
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
      const hit = /^\d{1,3}$/.test(query) ? Number(link.dataset.page || 1) === Number(query)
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
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="reading/"]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const frame = $('#reader-page');
    $('#reader-heading').textContent = link.getAttribute('aria-label') || link.textContent.trim().replace(' ↗', '');
    reader.querySelector('.close').textContent = outline.open ? 'Return to contents ×' : 'Return to slide ×';
    frame.src = link.href;
    reader.showModal();
  });
  reader.querySelector('.close').onclick = () => reader.close();
  reader.addEventListener('close', () => $('#reader-page').removeAttribute('src'));
  // Full-size evidence stays available without losing the current decision.
  document.addEventListener('click', event => {
    const a=event.target.closest('a[href^="media/"]');
    if (!a || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    showOriginal([{src:a.getAttribute('href'),alt:a.querySelector('img')?.alt}],slides[position].title);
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
    if (event.altKey || event.ctrlKey || event.metaKey || outline.open || sourceDialog.open || reader.open ||
      event.target.closest('input, select, textarea, [contenteditable="true"], [role="slider"]')) return;
    if (event.key.toLowerCase()==='c') { event.preventDefault(); openContents(); return; }
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      move(event.key === 'ArrowRight' ? 1 : -1);
    }
  });
  const chapterBookmarks = new Map(Object.entries({
    's8-1-1':'flat-file', 's8-1-2':'entities', 's8-1-3':'first-nf','s8-1-4':'judge-3nf',
    's8-2-1':'dbms-tour', 's8-2-2':'interface', 's8-3-1':'languages','s8-3-2':'languages',
    's8-3-3':'interpret','s8-3-4':'create-database','s8-3-5':'select',
    's8-checkpoint-concepts':'paper-e056','s8-checkpoint-dbms':'paper-e8n02','s8-checkpoint-sql':'paper-e061b',
    'lesson-042':'flat-file','lesson-043':'first-nf','lesson-044':'dbms-tour',
    'lesson-045':'languages','lesson-046':'create-database','lesson-047':'select'
  }));
  for (const [key, id] of chapterBookmarks) {
    if (key.startsWith('s8-')) chapterBookmarks.set(key.slice(1).replaceAll('-', '.'), id);
  }
  for (const slide of slides) if (slide.paper) chapterBookmarks.set(slide.paper.toLowerCase(), slide.id);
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
