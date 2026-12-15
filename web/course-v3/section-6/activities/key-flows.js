/* Shared scene renderer and local interaction controller; no network or storage. */
const section6KeyFlows = (() => {
  'use strict';
  const models = typeof section6KeyModels !== 'undefined' ? section6KeyModels : require('./key-models.js');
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

  const pending = '—';
  function register(caption,columns,rows) {
    return `<table class="s6-key-register"><caption>${esc(caption)}</caption><thead><tr>${columns.map(label=>`<th scope="col">${esc(label)}</th>`).join('')}</tr></thead><tbody>${rows.map(([label,...values])=>`<tr><th scope="row">${esc(label)}</th>${values.map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }
  function pairRegister(state) {
    const rows=['public','private'].map(visibility=>{
      const shared=state.shared===visibility;
      return [`Office ${visibility} key`,shared?'Holds a copy':pending,
        shared?(visibility==='public'?'Public copy sent':'Private key disclosed'):pending,
        state.created?'Holds original':'Not created'];
    });
    return register('Office encryption pair · where each key is held',['Key','Teacher','Transfer record','Office'],rows);
  }
  function envelopeRegister(state,view) {
    const recipient=state.encryptedFor;
    const target=recipient?names[recipient]:null;
    const cipher=target?'Sealed for '+target:pending;
    const original=view.scene.teacher.find(item=>item.type==='message').value;
    const publicKeys=target?`Holds both. Used ${target} key.`:'Teacher and Office copies';
    let officeResult='Await delivery';
    if(state.sent) officeResult=state.error==='recipient'?'Wrong recipient':state.error==='public'?'Public key failed':state.decrypted?'Private key decrypted':'Await key choice';
    return register('One confidential mark · encryption keys and copies',['Evidence','Teacher','Interceptor','Office'],[
      ['Public keys',publicKeys,state.sent?target+' public copy':pending,'Office public key'],
      ['Private key','Teacher private key',pending,'Office private key'],
      ['Ciphertext',cipher,state.sent?cipher:pending,state.sent?cipher:pending],
      ['Readable mark',original,pending,state.decrypted?original:pending],
      ['Result',recipient?'Encrypted for '+target:'Choose a key',state.step==='complete'?'Cannot decrypt':pending,officeResult]
    ]);
  }
  function signatureRegister(state,view) {
    const original=view.scene.teacher.find(item=>item.type==='message').value;
    const delivered=state.received!==null;
    const recovered=state.step==='result' ? state.keyUsed==='teacher'?state.sentDigest:'Key mismatch' : pending;
    const verdict=state.step!=='result'?'Pending':state.error==='key'?'Cannot verify':state.error==='digest'?'FAIL · altered':'PASS · unchanged';
    const markInTransit=!state.sent?pending:!delivered?original:state.received===original?'Delivered unchanged':'Changed 46 to 64';
    return register('Teacher’s signed mark · simplified exam model',['Evidence','Teacher','Transfer record','Office'],[
      ['Signing keys','Teacher private and public',pending,state.keyUsed?'Both public keys held. Used '+names[state.keyUsed]+'.':'Teacher and Office public keys'],
      ['Mark',original,markInTransit,delivered?state.received:pending],
      ['Text digest',state.sentDigest??pending,pending,state.receivedDigest??pending],
      ['Signature',state.signature??pending,state.sent?state.signature:pending,delivered?state.signature:pending],
      ['Digest from signature',pending,pending,recovered],
      ['Verification',pending,pending,verdict]
    ]);
  }
  function renderKeyFlowStage(state, interactive = false) {
    const view = models.view(state);
    const scene = state.kind==='pair' ? pairRegister(state) : state.kind==='encryption' ? envelopeRegister(state,view) : signatureRegister(state,view);
    const actions = view.choices.map(choice => `<button type="button" data-s6-key-action="${esc(choice.id)}"${interactive ? '' : ' disabled'}>${choice.key ? icon('key') : ''}<span>${esc(choice.label)}</span></button>`).join(' ');
    return `<div class="s6-key-step-heading"><span class="s6-key-step">${view.index} / ${view.total}</span><h4 tabindex="-1" data-s6-key-title>${esc(view.title)}</h4></div><p class="s6-key-explanation${view.outcome ? ` s6-key-outcome-${esc(view.outcome)}` : ''}" data-s6-key-explanation role="status" aria-live="polite" aria-atomic="true">${esc(view.explanation)}</p>${scene}<div class="s6-key-task"><h5 data-s6-key-operation>${esc(view.operation)}</h5><div class="s6-key-actions" role="group" aria-label="${esc(view.operation)}">${actions}</div></div>`;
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

