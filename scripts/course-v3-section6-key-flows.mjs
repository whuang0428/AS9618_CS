import models from './course-v3-section6-key-models.js';
import flows from './course-v3-section6-key-flows.js';

export const renderKeyFlowStage = flows.renderKeyFlowStage;
const titles = { pair: 'Meet the key pair', encryption: 'Send a confidential mark', signature: 'Sign, send and verify' };

export function renderKeyFlow(kind, { id }) {
  if (!models.kinds.includes(kind) || !/^[a-z][a-z0-9-]+$/.test(id)) throw new Error('Use a supported key flow and a safe unique id.');
  let state = models.initial(kind);
  const steps = [];
  for (let count = 0; count < 16; count += 1) {
    const view = models.view(state);
    const action = view.done ? '' : `<p><strong>Action:</strong> ${view.choices[0].label}</p>`;
    steps.push(`<li><strong>${view.title}</strong><p>${view.explanation}</p>${action}</li>`);
    if (view.done) break;
    state = models.act(state, view.choices[0].id);
  }
  const boundary = kind === 'signature'
    ? 'In the simplified exam model, the sender encrypts the digest with the sender’s private key; the receiver decrypts the signature with the corresponding sender public key, hashes the received message and compares the two digests. Actual signature algorithms differ. Recovering a digest does not reverse the hash into a message.'
    : 'The cards stand for digital key values, not physical objects or production cryptography. A public key must be reliably associated with its owner. With secure algorithms and suitable parameters, deriving the private key from the public key is computationally infeasible.';
  return `<section class="s6-lab s6-key-flow" id="${id}" data-s6-key-flow="${kind}" aria-label="${titles[kind]}"><div class="s6-key-topline"><span>Try it · teaching model</span><div data-s6-key-navigation hidden><button type="button" data-s6-key-back disabled>← Back</button><button type="button" data-s6-key-reset>Reset</button></div></div><div data-s6-key-stage>${renderKeyFlowStage(models.initial(kind))}</div><details class="s6-reference s6-key-explanation-full" data-s6-key-fallback open><summary>Full explanation</summary><ol>${steps.join('')}</ol><p>${boundary}</p></details></section>`;
}
