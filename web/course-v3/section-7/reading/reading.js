if (window.top !== window) document.getElementById('return').hidden = true;

function openTopic() {
  const topic = document.getElementById(location.hash.slice(1));
  if (topic?.matches('main > details')) {
    topic.open = true;
    topic.scrollIntoView();
  }
}

document.addEventListener('toggle', event => {
  const item = event.target;
  if (!item.open) {
    for (const answer of item.querySelectorAll('details[open]')) answer.open = false;
  } else if (item.matches('main > details')) {
    item.scrollIntoView({ block: 'start' });
  }
}, true);
window.addEventListener('hashchange', openTopic);
openTopic();
const byId = name => document.getElementById(name);
for (const name of ['labels','clusters']) {
  const button = byId(name);
  const start = button.textContent;
  button.onclick = () => {
    const show = button.getAttribute('aria-pressed') === 'false';
    button.setAttribute('aria-pressed', String(show));
    button.textContent = show ? (name === 'labels' ? 'Hide checked labels' : 'Hide outlines') : start;
    if (name === 'labels') {
      for (const cell of document.querySelectorAll('.digits tbody td:nth-child(n+3)')) cell.setAttribute('aria-hidden',String(!show));
    }
  };
}
for(const cell of document.querySelectorAll('.digits tbody td:nth-child(n+3)')) cell.setAttribute('aria-hidden','true');
function updateReading() {
  const t = +byId('temp').value, v = +byId('vibe').value, w = +byId('weight').value;
  byId('temp').nextElementSibling.textContent = t + ' °C';
  byId('vibe').nextElementSibling.textContent = v + ' mm/s';
  byId('weight').nextElementSibling.textContent = w;
  byId('diagnosis').textContent = 'Rule · ' + (t>80 && v>5 ? 'Flag the pump' : 'No alert') + '   /   Model · ' +
    (t===84 && v===6 ? 'High risk' : 'Unknown for these readings');
  byId('product').textContent = 'Input 4 × ' + w + ' = ' + (4*w);
  document.querySelector('meter').value = w*4;
}
document.querySelectorAll('.lab input').forEach(input => input.oninput = updateReading);
updateReading();
