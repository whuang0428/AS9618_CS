// Optional Chinese reading support; the English material and its DOM stay intact.
(() => {
  const root = document.querySelector('[data-s7-classroom]');
  const topic = root?.querySelector('#s7-1-1');
  const data = document.querySelector('script[data-s7-translations]');
  if (!topic || !data) return;
  let translations;
  try { translations = JSON.parse(data.textContent); } catch { return; }
  const key = text => text.replace(/\s+/gu, '');
  const dictionary = new Map(Object.entries(translations).map(([english, chinese]) => [key(english), chinese]));
  const targets = new Set();
  const selector = 'p,li,th,td,caption,figcaption,h4,.s7-body-hub > span,.s7-body-hub > small';
  topic.querySelectorAll(selector).forEach(element => {
    if (!element.closest('[data-s7-card]') || element.closest('.s7-paper-material,.s7-source-note')) return;
    const chinese = dictionary.get(key(element.textContent));
    if (typeof chinese !== 'string' || !chinese) return;
    element.dataset.s7Translation = chinese;
    if (!element.hasAttribute('tabindex')) element.tabIndex = 0;
    targets.add(element);
  });
  if (!targets.size) return;

  const hint = document.createElement('p');
  hint.className = 's7-translation-hint';
  hint.lang = 'zh-Hans';
  hint.textContent = '中文提示：悬停、聚焦或轻触英文；按 Esc 关闭。';
  topic.querySelector('.s7-group-heading')?.append(hint);

  const tooltip = document.createElement('div');
  tooltip.id = 's7-translation-tooltip';
  tooltip.className = 's7-translation-tooltip';
  tooltip.setAttribute('role', 'tooltip');
  tooltip.lang = 'zh-Hans';
  tooltip.hidden = true;
  root.append(tooltip);
  let active, pinned = false, closeTimer;

  function visible(element) {
    if (!element?.isConnected || !root.contains(element) || element.closest('[hidden],[inert],[aria-hidden="true"]')) return false;
    for (let ancestor = element.parentElement; ancestor && ancestor !== root; ancestor = ancestor.parentElement) {
      if (ancestor.matches('details:not([open]),dialog:not([open])')) return false;
    }
    return element.getClientRects().length > 0 && getComputedStyle(element).visibility === 'visible';
  }
  function cancelClose() { clearTimeout(closeTimer); closeTimer = undefined; }
  function hide() {
    cancelClose();
    if (active) {
      const ids = (active.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(id => id && id !== tooltip.id);
      if (ids.length) active.setAttribute('aria-describedby', ids.join(' '));
      else active.removeAttribute('aria-describedby');
      active.removeAttribute('data-s7-translation-active');
    }
    active = undefined;
    pinned = false;
    tooltip.hidden = true;
    tooltip.textContent = '';
  }
  function position() {
    if (!active) return;
    if (!visible(active)) { hide(); return; }
    const view = window.visualViewport;
    const width = view?.width ?? window.innerWidth, height = view?.height ?? window.innerHeight;
    const x = view?.offsetLeft ?? 0, y = view?.offsetTop ?? 0, margin = 12, gap = 8;
    tooltip.style.maxWidth = `${Math.max(1, Math.min(440, width - margin * 2))}px`;
    tooltip.style.maxHeight = `${Math.max(1, Math.min(320, height - margin * 2))}px`;
    const target = active.getBoundingClientRect(), box = tooltip.getBoundingClientRect();
    if (target.bottom <= y || target.top >= y + height || target.right <= x || target.left >= x + width) {
      hide(); return;
    }
    const left = Math.max(x + margin, Math.min(target.left, x + width - margin - box.width));
    let top = target.bottom + gap;
    if (top + box.height > y + height - margin) top = target.top - gap - box.height;
    top = Math.max(y + margin, Math.min(top, y + height - margin - box.height));
    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${top}px`;
  }
  function show(element) {
    if (!targets.has(element) || !visible(element) || document.visibilityState === 'hidden') return;
    cancelClose();
    if (active !== element) hide();
    active = element;
    // A modal is in the browser's top layer; keep its tooltip in that layer too.
    const host = element.closest('dialog[open]') ?? root;
    if (tooltip.parentElement !== host) host.append(tooltip);
    tooltip.textContent = element.dataset.s7Translation;
    tooltip.hidden = false;
    tooltip.scrollTop = 0;
    const ids = new Set((element.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean));
    ids.add(tooltip.id);
    element.setAttribute('aria-describedby', [...ids].join(' '));
    element.setAttribute('data-s7-translation-active', '');
    position();
  }
  function delayedHide() {
    if (pinned) return;
    cancelClose();
    closeTimer = setTimeout(hide, 180);
  }
  function targetFor(node) {
    const element = node instanceof Element ? node.closest('[data-s7-translation]') : null;
    return targets.has(element) ? element : null;
  }
  root.addEventListener('pointerover', event => {
    if (event.pointerType === 'touch' || tooltip.contains(event.target)) return;
    const target = targetFor(event.target);
    if (target && !target.contains(event.relatedTarget)) show(target);
  });
  root.addEventListener('pointerout', event => {
    const target = targetFor(event.target);
    if (target === active && !target.contains(event.relatedTarget) && !tooltip.contains(event.relatedTarget)) delayedHide();
  });
  tooltip.addEventListener('pointerenter', cancelClose);
  tooltip.addEventListener('pointerleave', event => {
    if (!active?.contains(event.relatedTarget)) delayedHide();
  });
  root.addEventListener('focusin', event => {
    const target = targetFor(event.target);
    if (target) show(target);
  });
  root.addEventListener('focusout', event => {
    if (targetFor(event.target) === active && !active?.contains(event.relatedTarget) && !tooltip.contains(event.relatedTarget)) delayedHide();
  });
  document.addEventListener('click', event => {
    if (tooltip.contains(event.target)) return;
    const target = targetFor(event.target);
    if (!target || event.target.closest('a,button,input,textarea,select,summary')) { hide(); return; }
    if (pinned && target === active) hide();
    else { show(target); pinned = active === target; }
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !active) return;
    // Let the native modal deliver its cancellable `cancel` event below, so
    // the first Escape closes the translation and the next closes the modal.
    if (active.closest('dialog[open]')) return;
    hide();
    event.preventDefault();
    event.stopPropagation();
  }, true);
  root.addEventListener('s7:hide', hide);
  root.addEventListener('cancel', event => {
    if (!active || event.target !== active.closest('dialog[open]')) return;
    event.preventDefault();
    event.stopPropagation();
    hide();
  }, true);
  root.addEventListener('toggle', position, true);
  root.addEventListener('close', hide, true);
  new MutationObserver(records => {
    if (!active) return;
    if (records.some(record => record.target === root && record.attributeName === 'data-mode')) hide();
    else if (!visible(active)) hide();
  }).observe(root, {
    subtree: true, attributes: true, attributeFilter: ['hidden', 'open', 'data-mode'],
  });
  window.addEventListener('hashchange', hide);
  window.addEventListener('pagehide', hide);
  window.addEventListener('beforeprint', hide);
  document.addEventListener('visibilitychange', hide);
  window.addEventListener('resize', position);
  window.addEventListener('scroll', event => { if (event.target !== tooltip) position(); }, true);
  window.visualViewport?.addEventListener('resize', position);
  window.visualViewport?.addEventListener('scroll', position);
})();
