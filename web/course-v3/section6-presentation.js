// The deck changes visibility, never the identity of an interactive experiment.
(() => {
  'use strict';
  const root = document.querySelector('[data-s6-presentation]');
  if (!root) return;
  const slides = [...root.querySelectorAll('[data-deck-slide]')];
  if (!slides.length) return;
  const fragments = slides.map(slide => [...slide.querySelectorAll('[data-deck-fragment]')]);
  const toolbar = root.querySelector('[data-deck-toolbar]');
  const directory = root.querySelector('[data-deck-directory]');
  const navigation = root.querySelector('[data-deck-navigation]');
  const previous = root.querySelector('[data-deck-prev]');
  const next = root.querySelector('[data-deck-next]');
  const position = root.querySelector('[data-deck-position]');
  const progress = root.querySelector('[data-deck-progress]');
  const status = root.querySelector('[data-deck-status]');
  const fullscreen = root.querySelector('[data-deck-fullscreen]');
  const modeButtons = [...root.querySelectorAll('[data-deck-mode]')];
  const answerSelector = '.exam-reveal, .s6-choice, .practice-question details';
  const steps = slides.map(() => 0);
  const zoomControls = [];
  let index = 0;
  let reading = false;
  let printState;

  const dialog = document.createElement('dialog');
  dialog.className = 's6-deck-dialog s6-material-dialog';
  dialog.dataset.deckDialog = '';
  dialog.setAttribute('aria-label', 'Expanded teaching material');
  dialog.innerHTML = '<form method="dialog"><button type="submit" data-deck-close autofocus>Close</button></form><div data-deck-dialog-body></div>';
  root.append(dialog);
  const dialogBody = dialog.querySelector('[data-deck-dialog-body]');
  let dialogState;

  function announce(message) {
    if (status) status.textContent = message;
  }

  function hideAnswers(scope = root) {
    scope.querySelectorAll(answerSelector).forEach(answer => { answer.open = false; });
  }

  function setReadingExplanations() {
    root.querySelectorAll('[data-deck-notes],[data-s6-key-fallback]').forEach(explanation => { explanation.open = reading; });
    root.querySelectorAll('.s6-deck-source-copy').forEach(reference => { reference.open = false; });
  }

  function restoreMaterial() {
    if (!dialogState) return;
    const { material, home, trigger, hidden, open } = dialogState;
    dialogState = undefined;
    home.replaceWith(material);
    material.hidden = hidden;
    if (material.matches('details')) material.open = open;
    trigger?.focus({ preventScroll: true });
  }

  function closeMaterial() {
    if (dialog.open) dialog.close();
    restoreMaterial();
  }

  function openMaterial(material, trigger) {
    if (!material || !root.contains(material) || material === root || material.contains(dialog)) return;
    announce('');
    closeMaterial();
    const home = document.createComment('Expanded material returns here.');
    material.before(home);
    dialogState = { material, home, trigger, hidden: material.hidden, open: material.open };
    material.hidden = false;
    if (material.matches('details')) material.open = true;
    dialogBody.append(material);
    dialog.setAttribute('aria-label', material.getAttribute('aria-label') || trigger?.textContent.trim() || 'Expanded teaching material');
    try {
      dialog.showModal();
      dialog.scrollTop = 0;
    } catch {
      restoreMaterial();
      announce('The expanded view is unavailable. Use Full reading to inspect the material.');
    }
  }

  dialog.addEventListener('close', () => { if (!dialog.open) restoreMaterial(); });
  dialog.querySelector('[data-deck-close]').addEventListener('click', event => {
    event.preventDefault();
    closeMaterial();
  });

  function leaveSlide() {
    announce('');
    closeMaterial();
    hideAnswers();
    if (directory) directory.open = false;
    if (!reading) slides[index].querySelectorAll('[data-deck-notes][open]').forEach(notes => { notes.open = false; });
  }

  function focusSlide(scroll = false) {
    const slide = slides[index];
    const heading = slide.querySelector('h2,h3');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
    if (scroll) {
      slide.style.scrollMarginTop = `${(toolbar?.getBoundingClientRect().height ?? 0) + 16}px`;
      slide.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }

  function display({ focus = false, scroll = false } = {}) {
    root.dataset.mode = reading ? 'reading' : 'presentation';
    root.dataset.deckIndex = String(index);
    root.dataset.deckStep = String(steps[index]);
    slides.forEach((slide, slideIndex) => {
      slide.hidden = !reading && slideIndex !== index;
      slide.dataset.deckActive = String(slideIndex === index);
      fragments[slideIndex].forEach((fragment, fragmentIndex) => {
        const pending = !reading && fragmentIndex >= steps[slideIndex];
        fragment.toggleAttribute('data-deck-pending', pending);
        fragment.inert = pending;
        if (pending) fragment.setAttribute('aria-hidden', 'true');
        else fragment.removeAttribute('aria-hidden');
      });
    });
    zoomControls.forEach(({ material, button }) => {
      button.hidden = Boolean(material.closest('[data-deck-pending]'));
    });
    const count = fragments[index].length;
    if (position) position.textContent = `Slide ${index + 1} / ${slides.length}${count ? ` · Step ${steps[index] + 1} / ${count + 1}` : ''}`;
    if (progress) {
      progress.max = slides.length;
      progress.value = index + 1;
      progress.setAttribute('aria-label', `Chapter progress: slide ${index + 1} of ${slides.length}`);
    }
    if (previous) previous.disabled = index === 0 && steps[index] === 0;
    if (next) {
      next.disabled = index === slides.length - 1 && steps[index] === count;
      next.textContent = next.disabled ? 'Chapter complete' : steps[index] < count ? 'Reveal next →' : 'Next slide →';
    }
    if (navigation) navigation.hidden = reading;
    modeButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.deckMode === root.dataset.mode)));
    directory?.querySelectorAll('a[href*="#"]').forEach(link => {
      const target = resolveHash(new URL(link.href, location.href).hash);
      const current = target && slides[target.index].dataset.topicId === slides[index].dataset.topicId;
      if (current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    if (focus) focusSlide(scroll);
  }

  function writeHash(push = false) {
    const hash = `#${encodeURIComponent(slides[index].id)}${steps[index] ? `~step=${steps[index]}` : ''}`;
    if (location.hash === hash) return;
    try {
      history[push ? 'pushState' : 'replaceState'](null, '', hash);
    } catch { /* Some local-file viewers disallow history changes; the deck still works. */ }
  }

  function resolveHash(hash) {
    let value;
    try { value = decodeURIComponent(hash.replace(/^#/, '')); } catch { return null; }
    if (!value) return null;
    const match = value.match(/^(.*)~step=(\d+)$/);
    const id = match ? match[1] : value;
    const target = document.getElementById(id);
    const homeSlide = dialogState?.material.contains(target) ? dialogState.home.parentElement?.closest('[data-deck-slide]') : null;
    const slide = target?.closest('[data-deck-slide]') ?? homeSlide ?? slides.find(item => item.dataset.topicId === id);
    const slideIndex = slides.indexOf(slide);
    if (slideIndex < 0) return null;
    return { index: slideIndex, step: Math.min(Number(match?.[2] ?? 0), fragments[slideIndex].length) };
  }

  function followHash({ focus = true } = {}) {
    const target = location.hash ? resolveHash(location.hash) : { index: 0, step: 0 };
    if (!target) return;
    leaveSlide();
    index = target.index;
    steps[index] = target.step;
    display({ focus, scroll: reading });
  }

  function move(delta) {
    if (reading || dialog.open) return;
    announce('');
    const step = steps[index];
    if (delta > 0 && step < fragments[index].length) steps[index]++;
    else if (delta < 0 && step > 0) steps[index]--;
    else {
      const candidate = index + delta;
      if (candidate < 0 || candidate >= slides.length) return;
      leaveSlide();
      index = candidate;
      steps[index] = delta < 0 ? fragments[index].length : 0;
    }
    writeHash();
    display({ focus: true });
  }

  function readingIndex() {
    const top = Math.max(0, toolbar?.getBoundingClientRect().bottom ?? 0);
    const bottom = Math.max(top + 1, innerHeight * .55);
    const overlaps = slides.map(slide => {
      const bounds = slide.getBoundingClientRect();
      return Math.max(0, Math.min(bounds.bottom, bottom) - Math.max(bounds.top, top));
    });
    const largest = Math.max(...overlaps);
    return largest > 0 ? overlaps.indexOf(largest) : index;
  }

  function changeMode(mode) {
    if (!['reading', 'presentation'].includes(mode) || mode === root.dataset.mode) return;
    const candidate = reading ? readingIndex() : index;
    leaveSlide();
    index = candidate;
    reading = mode === 'reading';
    setReadingExplanations();
    writeHash();
    display({ focus: true, scroll: reading });
    if (!reading) {
      root.scrollTo({ top: 0, behavior: 'instant' });
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }

  previous?.addEventListener('click', () => move(-1));
  next?.addEventListener('click', () => move(1));
  root.querySelector('[data-deck-hide-answers]')?.addEventListener('click', () => hideAnswers());
  modeButtons.forEach(button => button.addEventListener('click', () => changeMode(button.dataset.deckMode)));

  root.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return;
    const answer = event.target.closest('.s6-deck-composite .exam-reveal > summary');
    if (answer && !reading && !dialog.open) {
      event.preventDefault();
      openMaterial(answer.parentElement, answer);
      return;
    }
    const opener = event.target.closest('[data-deck-open]');
    if (opener && root.contains(opener)) {
      event.preventDefault();
      openMaterial(document.getElementById(opener.dataset.deckOpen), opener);
      return;
    }
    const link = event.target.closest('a[href*="#"]');
    if (!link || link.download || (link.target && link.target !== '_self') || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || url.pathname !== location.pathname || url.search !== location.search) return;
    const target = resolveHash(url.hash);
    if (!target) return;
    event.preventDefault();
    leaveSlide();
    index = target.index;
    steps[index] = 0;
    writeHash(true);
    display({ focus: true, scroll: reading });
  });

  window.addEventListener('hashchange', () => followHash());
  window.addEventListener('popstate', () => followHash());
  document.addEventListener('keydown', event => {
    if (reading || dialog.open || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const target = event.target;
    if (!(target instanceof Element) || target.closest('button,select,input,textarea,a,summary,[contenteditable]:not([contenteditable="false"]),[tabindex="0"],.s6-lab,[data-s6-key-flow],dialog,details[open]')) return;
    const delta = ['ArrowRight', 'PageDown', ' '].includes(event.key) ? 1 : ['ArrowLeft', 'PageUp'].includes(event.key) ? -1 : 0;
    if (delta) { event.preventDefault(); move(delta); }
  });

  const zoomable = '.s6-deck-visual, .s6-deck-signature, .s6-visual, .s6-table-scroll, .s6-lab, .official-extract';
  root.querySelectorAll(zoomable).forEach(material => {
    if (!material.closest('[data-deck-slide]') || material.parentElement.closest(zoomable)) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 's6-deck-enlarge s6-enlarge';
    button.dataset.deckEnlarge = '';
    button.textContent = material.dataset.s6EnlargeLabel || (material.matches('.s6-lab') ? 'Enlarge interactive' : material.matches('.s6-table-scroll') ? 'Enlarge table' : material.matches('.official-extract') ? 'Enlarge original extract' : 'Enlarge figure');
    const slide = material.closest('[data-deck-slide]');
    const heading = slide.querySelector('[data-deck-tools],.s6-deck-slide-heading,header');
    if (heading && !material.closest('details')) heading.append(button);
    else material.before(button);
    zoomControls.push({ material, button });
    button.addEventListener('click', () => openMaterial(material, button));
  });

  function updateFullscreen() {
    const active = document.fullscreenElement === root;
    root.dataset.deckFullscreenActive = String(active);
    if (!active) announce('');
    if (fullscreen) {
      fullscreen.textContent = active ? 'Exit fullscreen' : 'Fullscreen';
      fullscreen.setAttribute('aria-pressed', String(active));
    }
  }

  fullscreen?.addEventListener('click', async () => {
    if (document.fullscreenElement === root) {
      try { await document.exitFullscreen(); } catch { announce('Use Escape to leave fullscreen.'); }
      return;
    }
    changeMode('presentation');
    if (typeof root.requestFullscreen !== 'function') {
      announce('Fullscreen is unavailable in this browser. The presentation remains available in this window.');
      return;
    }
    try {
      await root.requestFullscreen();
      announce('');
    } catch {
      updateFullscreen();
      announce('Fullscreen could not start. The presentation remains available in this window.');
    }
  });
  document.addEventListener('fullscreenchange', updateFullscreen);

  window.addEventListener('beforeprint', () => {
    if (printState) return;
    closeMaterial();
    printState = { reading, details: [...root.querySelectorAll('details')].map(element => [element, element.open]) };
    reading = true;
    display();
    root.querySelectorAll('[data-deck-notes],[data-s6-key-fallback],.exam-question-sheet').forEach(element => { element.open = true; });
  });
  window.addEventListener('afterprint', () => {
    if (!printState) return;
    reading = printState.reading;
    printState.details.forEach(([element, open]) => { element.open = open; });
    printState = undefined;
    display();
  });

  root.dataset.deckReady = 'true';
  toolbar?.removeAttribute('hidden');
  navigation?.removeAttribute('hidden');
  modeButtons.forEach(button => { button.hidden = false; });
  if (fullscreen) fullscreen.hidden = false;
  hideAnswers();
  setReadingExplanations();
  updateFullscreen();
  display();
  followHash({ focus: false });
})();
