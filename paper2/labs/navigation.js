/* The deck calls this before paging. Check, submit and reset are always explicit. */
(() => {
  const action = (lab, key) => lab.querySelector('[data-s' + lab.dataset.chapter + '-action="' + key + '"]');
  for (const lab of document.querySelectorAll('.p2-lab')) {
    lab.dataset.chapter = lab.className.match(/\bs(\d+)-lab\b/)[1];
    const slide = lab.closest('section.slide');
    const prompt = slide?.querySelector('.lab-prompt');
    if (!prompt) continue;
    const task = document.createElement('details');
    task.className = 'lab-task';
    task.open = true;
    const title = document.createElement('summary');
    title.textContent = 'Task';
    prompt.before(task);
    task.append(title, prompt);
    const actionName = 'data-s' + lab.dataset.chapter + '-action';
    document.addEventListener('click', event => {
      const control = event.target.closest('[' + actionName + ']');
      if (!control || !event.composedPath().includes(lab) || document.body.classList.contains('reading')) return;
      // Once a trace starts, let the results use the space below the title.
      const name = control.getAttribute(actionName);
      const back = action(lab, lab.dataset.chapter === '9' ? 'previous' : 'back');
      const start = name === 'reset' || name === 'prepare' ||
        (['back','previous'].includes(name) && back?.disabled);
      if (name.startsWith('case-') || name.startsWith('payment-')) return;
      task.open = start;
      lab.classList.toggle('is-running', !start);
      slide.scrollTop = 0;
    });
  }
  window.p2LabStep = dir => {
    const lab = document.querySelector('section.slide.active .p2-lab');
    if (!lab) return false;
    const forward = dir === 1 || dir === 'next' || dir === 'forward';
    const control = action(lab, forward ? 'next' : lab.dataset.chapter === '9' ? 'previous' : 'back');
    if (!control || control.disabled) return false;
    control.click();
    return true;
  };
})();
