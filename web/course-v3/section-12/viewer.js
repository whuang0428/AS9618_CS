(() => {
  const $=(q,el=document)=>el.querySelector(q), all=(q,el=document)=>[...el.querySelectorAll(q)];
  const viewer=$('#viewer'),view=$('#viewer > div');
  function zoom(el) {
    view.classList.remove('large');
    const fig=el.closest('figure');
    const target=el.matches('svg')?el:el.matches('.zoom')?$('img',el):$('template',fig)?.content.firstElementChild||fig;
    const copy=target.cloneNode(true);
    if(el.matches('svg')){
      copy.removeAttribute('tabindex');
      // Keep the enlarged diagram's marker references local and unique.
      all('[id]',copy).forEach(node=>{
        const id=node.id; node.id='detail-'+id;
        all('[marker-end]',copy).forEach(w=>w.setAttribute('marker-end',w.getAttribute('marker-end').replace('#'+id+')','#detail-'+id+')')));
      });
    }
    view.replaceChildren(copy);
    $('#bigger').textContent='Enlarge';viewer.showModal();view.scrollTop=view.scrollLeft=0;
    if((fig?.matches('.drawing')||el.matches('svg'))&&innerWidth<600)$('#bigger').click();
  }
  $('#bigger').onclick=()=>{$('#bigger').textContent=view.classList.toggle('large')?'Fit':'Enlarge';};
  for(const el of all('.close'))el.onclick=()=>el.closest('dialog').close();
  viewer.onclose=()=>view.replaceChildren();
  document.addEventListener('click',e=>{
    const el=e.target.closest('.zoom,.enlarge,.scene svg[role=img]');
    if(!el||el.closest('button[data-pick]'))return;
    e.preventDefault();zoom(el);
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Enter'&&e.target.matches('.scene svg')){e.preventDefault();zoom(e.target);}
  });
})();
