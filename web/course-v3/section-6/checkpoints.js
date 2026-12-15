(() => {
  'use strict';
  const sets = [...document.querySelectorAll('.set')];
  const dialog = document.querySelector('#scan-view');
  const viewport = dialog.querySelector('.scan-viewport');
  const zoom = document.querySelector('#zoom');
  function currentRoute() {
    const target = document.getElementById(location.hash.slice(1));
    return { set: target?.closest('.set') || sets[0], question: target?.closest('.question') };
  }

  function showQuestion(set, index) {
    const questions = [...set.querySelectorAll('.question')];
    const menu = set.querySelector('select');
    if (menu) {
      menu.selectedIndex = index;
      set.querySelector('[data-back]').disabled = index === 0;
      set.querySelector('[data-next]').disabled = index === questions.length - 1;
    }
    questions.forEach((question, number) => {
      question.hidden = number !== index;
      question.querySelectorAll('details[open]').forEach(panel => { panel.open = false; });
    });
  }

  function selectSet() {
    const route = currentRoute();
    const id = route.set.id;
    for (const link of document.querySelectorAll('nav a')) {
      if (link.hash === '#' + id) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    for (const set of sets) {
      const index = [...set.querySelectorAll('.question')].indexOf(route.question);
      showQuestion(set, Math.max(0,index));
    }
    window.scrollTo(0, 0);
  }

  for (const set of sets) {
    const menu = set.querySelector('select');
    const questions = [...set.querySelectorAll('.question')];
    if (menu) {
      for (const [index, question] of questions.entries()) {
        menu.add(new Option((index + 1) + ' of ' + questions.length + ' · ' + question.dataset.marks + ' marks'));
      }
      const go = index => { location.hash = questions[index].id; };
      menu.onchange = () => go(menu.selectedIndex);
      set.querySelector('[data-back]').onclick = () => go(menu.selectedIndex - 1);
      set.querySelector('[data-next]').onclick = () => go(menu.selectedIndex + 1);
    }
    set.querySelector('.print').onclick = () => window.print();
    set.querySelector('.paper-controls').hidden = false;
  }

  document.addEventListener('toggle', event => {
    if (event.target.matches('details.marking') && !event.target.open) {
      event.target.querySelectorAll('details[open]').forEach(panel => { panel.open = false; });
    }
  }, true);
  document.addEventListener('click', event => {
    const link = event.target.closest('a.scan');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const source = link.querySelector('img');
    document.querySelector('#scan-title').textContent = source.alt;
    const image = viewport.querySelector('img');
    image.src = link.href;
    image.alt = source.alt;
    viewport.classList.remove('actual');
    zoom.textContent = 'Actual size';
    zoom.setAttribute('aria-pressed','false');
    dialog.showModal();
    viewport.scrollTo(0,0);
  });
  zoom.onclick = () => {
    const actual = viewport.classList.toggle('actual');
    zoom.textContent = actual ? 'Fit to width' : 'Actual size';
    zoom.setAttribute('aria-pressed', String(actual));
  };
  document.querySelector('#close').onclick = () => dialog.close();
  window.addEventListener('hashchange', selectSet);
  selectSet();
})();
