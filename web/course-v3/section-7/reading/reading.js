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
