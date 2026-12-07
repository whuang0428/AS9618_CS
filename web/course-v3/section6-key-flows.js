/* Shared scene renderer and local interaction controller; no network or storage. */
const section6KeyFlows = (() => {
  'use strict';
  const models = typeof section6KeyModels !== 'undefined' ? section6KeyModels : require('./course-v3-section6-key-models.js');
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const names = { teacher: 'Teacher', channel: 'Transfer', office: 'Office' };
  const paths = {
    key: '<circle cx="9" cy="10" r="5"/><path d="m13 14 10 10m-4-4 3-3m-7-1 3-3"/>',
    message: '<rect x="5" y="3" width="20" height="25" rx="3"/><path d="M10 10h10M10 16h10M10 22h6"/>',
    ciphertext: '<rect x="6" y="13" width="18" height="15" rx="3"/><path d="M10 13V9a5 5 0 0 1 10 0v4M15 19v4"/>',
    signature: '<path d="m5 16 7 7L26 7"/><circle cx="16" cy="16" r="14"/>',
    digest: '<path d="M10 4 7 28M23 4l-3 24M3 12h25M2 21h25"/>',
    note: '<circle cx="16" cy="16" r="13"/><path d="M16 14v9M16 8v1"/>',
  };
  const icon = type => `<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths[type] ?? paths.note}</svg>`;

  function renderItem(item, location) {
    if (item.type === 'operation') return `<div class="s6-key-transform"><span aria-hidden="true">↓</span> <span>${esc(item.label)}</span></div>`;
    const key = item.type === 'key';
    const owner = ['office', 'teacher'].includes(item.owner) ? item.owner : '';
    const label = key ? `${names[owner] ?? 'Owner'} ${item.visibility} key` : item.label;
    const purpose = key ? item.purpose === 'signing' ? 'Signing pair' : 'Encryption pair' : '';
    const copy = key && owner && owner !== location ? ` <small class="s6-key-copy">Copy of ${names[owner]} ${esc(item.visibility)} key</small>` : '';
    return `<div class="s6-key-item s6-key-item-${esc(item.type)}${owner ? ` s6-key-owner-${owner}` : ''}${item.tone ? ` s6-key-tone-${esc(item.tone)}` : ''}">${icon(item.type)}<div><strong>${esc(label)}</strong>${purpose ? ` <span>${purpose}</span>` : ''}${item.value ? ` <span class="s6-key-value">${esc(item.value)}</span>` : ''}${copy}</div></div>`;
  }

  function renderKeyFlowStage(state, interactive = false) {
    const view = models.view(state);
    const scene = ['teacher', 'channel', 'office'].map(location => {
      const items = view.scene[location] ?? [];
      const label = location === 'channel' ? state.kind === 'pair' ? 'Office → Teacher' : state.kind === 'encryption' && state.sent ? 'Interceptor’s copies' : 'Teacher → Office' : names[location];
      return `<section class="s6-key-person s6-key-${location}" aria-label="${label}"><h5>${label}</h5><div class="s6-key-items">${items.length ? items.map(item => renderItem(item, location)).join(' ') : '<span class="s6-key-empty">—</span>'}</div></section>`;
    }).join('');
    const actions = view.choices.map(choice => `<button type="button" data-s6-key-action="${esc(choice.id)}"${interactive ? '' : ' disabled'}>${choice.key ? icon('key') : ''}<span>${esc(choice.label)}</span></button>`).join(' ');
    return `<div class="s6-key-step-heading"><span class="s6-key-step">${view.index} / ${view.total}</span><h4 tabindex="-1" data-s6-key-title>${esc(view.title)}</h4></div><p class="s6-key-explanation${view.outcome ? ` s6-key-outcome-${esc(view.outcome)}` : ''}" data-s6-key-explanation role="status" aria-live="polite" aria-atomic="true">${esc(view.explanation)}</p><div class="s6-key-scene">${scene}</div><div class="s6-key-task"><h5 data-s6-key-operation>${esc(view.operation)}</h5><div class="s6-key-actions" role="group" aria-label="${esc(view.operation)}">${actions}</div></div>`;
  }

  function init(root) {
    if (root.dataset.keyReady) return;
    const kind = root.dataset.s6KeyFlow;
    let history = [models.initial(kind)];
    const stage = root.querySelector('[data-s6-key-stage]');
    const back = root.querySelector('[data-s6-key-back]');
    const reset = root.querySelector('[data-s6-key-reset]');
    function draw(focus = false) {
      stage.innerHTML = renderKeyFlowStage(history.at(-1), true);
      back.disabled = history.length === 1;
      root.dataset.keyStep = history.at(-1).step;
      if (focus) {
        const heading = stage.querySelector('[data-s6-key-title]');
        heading.focus({ preventScroll: true });
        const top = heading.getBoundingClientRect().top;
        const dialog = root.closest('dialog');
        const toolbar = document.querySelector('.s6-toolbar');
        const margin = dialog ? 70 : (toolbar?.getBoundingClientRect().height ?? 0) + 12;
        if (top < margin || top > window.innerHeight - 120) {
          heading.style.scrollMarginTop = `${margin}px`;
          heading.scrollIntoView({ block: 'start' });
        }
      }
    }
    root.addEventListener('click', event => {
      const action = event.target.closest('[data-s6-key-action]');
      if (action && root.contains(action)) {
        history.push(models.act(history.at(-1), action.dataset.s6KeyAction));
        draw(true);
      }
    });
    back.addEventListener('click', () => { if (history.length > 1) history.pop(); draw(true); });
    reset.addEventListener('click', () => { history = [models.initial(kind)]; draw(true); });
    root.querySelector('.s6-key-explanation-full').open = false;
    root.querySelector('[data-s6-key-navigation]').hidden = false;
    root.dataset.keyReady = 'true';
    draw();
  }
  return { renderKeyFlowStage, init };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = section6KeyFlows;
if (typeof document !== 'undefined') document.querySelectorAll('[data-s6-key-flow]').forEach(section6KeyFlows.init);
