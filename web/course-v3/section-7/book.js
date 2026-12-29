// The same links work in a separate document or inside the offline chapter.
if (window.parent !== window) {
  document.addEventListener('click', event => {
    const a=event.target.closest('a[href]');
    if (!a || a.target === '_blank' || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const href=a.getAttribute('href');
    const hash=href.split('#')[1];
    if (href.startsWith('#')) {
      const target=document.getElementById(hash);
      if (target) { event.preventDefault(); target.scrollIntoView(); }
      return;
    }
    const book=a.dataset.book;
    // Leave course navigation, original paper images and external links to the browser.
    if (!book && !/^(?:\.\.\/){0,2}index\.html(?:#[-\w]+)?$/.test(href)) return;
    event.preventDefault();
    parent.postMessage(book ? {book} : {slide:hash||'opening'}, '*');
  });
}
let printOpen = [];
window.addEventListener('beforeprint', () => {
  printOpen = [...document.querySelectorAll('.material details:not([open])')];
  for (const item of printOpen) item.open = true;
});
window.addEventListener('afterprint', () => {
  for (const item of printOpen) item.open = false;
  printOpen = [];
});
