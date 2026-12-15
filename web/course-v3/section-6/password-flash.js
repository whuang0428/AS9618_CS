// A teacher-triggered recall exercise; no password is shown until Next is pressed.
(() => {
  'use strict';
  const stage = document.querySelector('#stage[data-password-host]');
  const root = stage?.parentElement ?? document.querySelector('[data-s6-classroom],[data-s6-presentation]');
  const login = root?.querySelector('#s6-passwords .s6-login-card');
  const owner = login?.closest('[data-s6-card],[data-deck-slide]');
  const heading = owner?.querySelector('[data-deck-tools],.s6-card-heading');
  if ((!stage && (!login || !owner || !heading)) || typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;

  const examples = ['19880606', 'sdts300HAND'];
  const dialog = document.createElement('dialog');
  dialog.className = 's6-password-flash';
  dialog.dataset.s6PasswordFlash = '';
  dialog.setAttribute('aria-label', 'Password recall demonstration');
  dialog.innerHTML = '<div class="s6-password-flash-canvas" tabindex="-1"><code data-s6-password-display></code></div><nav class="s6-password-flash-controls" aria-label="Password demonstration controls"><button type="button" data-s6-password-action="close">Close</button><button type="button" data-s6-password-action="replay">Replay</button><button type="button" data-s6-password-action="next" autofocus>Next →</button></nav>';
  root.append(dialog);
  const display = dialog.querySelector('[data-s6-password-display]');
  const next = dialog.querySelector('[data-s6-password-action=next]');
  const replay = dialog.querySelector('[data-s6-password-action=replay]');
  let index = 0, timer, generation = 0, trigger, parentDialog, returnFocus = true;

  function reset() {
    generation += 1;
    clearTimeout(timer);
    timer = undefined;
    display.textContent = '';
    index = 0;
    dialog.dataset.state = 'ready';
    next.disabled = false;
    replay.disabled = true;
  }
  function close(restoreFocus = true) {
    returnFocus = restoreFocus;
    reset();
    if (dialog.open) dialog.close();
  }
  function open(button) {
    if (dialog.open) return;
    trigger = button;
    parentDialog = button.closest('dialog');
    returnFocus = true;
    reset();
    dialog.showModal();
    next.focus({ preventScroll: true });
  }
  function advance() {
    if (!dialog.open || dialog.dataset.state === 'showing' || index >= examples.length) return;
    const current = ++generation;
    display.textContent = examples[index++];
    dialog.dataset.state = 'showing';
    next.disabled = true;
    replay.disabled = true;
    timer = setTimeout(() => {
      if (current !== generation || !dialog.open) return;
      timer = undefined;
      display.textContent = '';
      dialog.dataset.state = index === examples.length ? 'complete' : 'gap';
      next.disabled = index === examples.length;
      replay.disabled = false;
    }, 500);
  }

  function entry(inline = false) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 's6-password-flash-entry' + (inline ? ' s6-password-flash-inline' : '');
    button.dataset.s6PasswordFlashOpen = '';
    button.textContent = 'Password flash demo';
    button.addEventListener('click', () => open(button));
    return button;
  }
  if (heading) heading.append(entry());
  stage?.addEventListener('click', event => {
    const button = event.target.closest('[data-deck-password]');
    if (button) open(button);
  });
  // This second entry appears only when the original figure is enlarged.
  const figure = login?.closest('.s6-visual,.s6-deck-visual') ?? owner?.querySelector('.s6-deck-visual');
  if (figure) figure.prepend(entry(true));
  dialog.addEventListener('click', event => {
    const action = event.target.closest('[data-s6-password-action]')?.dataset.s6PasswordAction;
    if (action === 'next') advance();
    if (action === 'replay' && dialog.dataset.state !== 'showing') { reset(); next.focus({ preventScroll: true }); }
    if (action === 'close') close();
  });
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
  dialog.addEventListener('close', () => {
    // A queued close event must not reset a newly opened demonstration.
    if (dialog.open) return;
    reset();
    if (returnFocus) trigger?.focus({ preventScroll: true });
  });
  document.addEventListener('close', event => {
    if (dialog.open && event.target === parentDialog) close(false);
  }, true);
  document.addEventListener('keydown', event => {
    if (!dialog.open) return;
    event.stopPropagation();
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const forward = ['ArrowRight', 'PageDown', ' ', 'Enter'].includes(event.key);
    if (forward && event.repeat) { event.preventDefault(); return; }
    if (event.key === 'Escape') { event.preventDefault(); close(); return; }
    if (['ArrowLeft', 'PageUp'].includes(event.key)) { event.preventDefault(); return; }
    if (forward && (![' ', 'Enter'].includes(event.key) || !event.target.closest('button'))) {
      event.preventDefault();
      advance();
    }
  }, true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) close(false); });
  for (const name of ['hashchange', 'popstate', 'pagehide', 'beforeprint']) window.addEventListener(name, () => close(false));
  // Both lesson controllers use replaceState for navigation, so observe the
  // original owner rather than depending on hashchange or its moved figure.
  const observer = new MutationObserver(records => {
    if (dialog.open && (owner?.hidden || records.some(record => record.target === root || record.target === stage))) close(false);
  });
  if (stage) observer.observe(stage, { attributes: true, attributeFilter: ['data-slide'] });
  if (owner) observer.observe(owner, { attributes: true, attributeFilter: ['hidden'] });
  observer.observe(root, { attributes: true, attributeFilter: ['data-mode', 'data-deck-index', 'data-deck-step'] });
  reset();
})();
