(() => {
  const $ = (s,el=document)=>el.querySelector(s);
  const all = (s,el=document)=>[...el.querySelectorAll(s)];
  const slides=all('.slide'), menu=$('#outline'), viewer=$('#viewer'), view=$('#viewer > div');
  const total=all('.slide:not(.support)').length, apply=$('#apply');
  let page=0,step=0,reading=false,back;
  function abstract(on){
    $('#prev').disabled=!on;
    apply.setAttribute('aria-pressed',String(on));
    apply.textContent=on?'Restore details':'Apply abstraction';
    apply.closest('.booking').classList.toggle('filtered',on);
  }
  if(apply)apply.onclick=()=>abstract(apply.getAttribute('aria-pressed')!=='true');
  const nodes = new Map(slides.map((s,i)=>[s.id,i]));
  const name = s=>s.dataset.group;
  const format=(i,k)=>'#'+slides[i].id+(k?'-'+(k+1):'');
  const frames=i=>all('.frame',slides[i]);
  const closeAnswers=s=>all('.feedback details',s).forEach(d=>d.open=false);
  function update(i,k=0,push=false){
    const old=slides[page],s=slides[i],parts=frames(i);
    if(!s)return;
    if(old===s&&step!==k)closeAnswers(old);
    if(i>=total&&page<total)back=old.dataset.group===s.dataset.group?[page,step]:undefined;
    if(old!==s&&old.matches('.abstraction'))abstract(false);
    if(old!==s){old.classList.remove('active');closeAnswers(old);}
    page=i;step=Math.max(0,Math.min(k,parts.length-1));
    s.classList.add('active');
    document.body.classList.toggle('reading',reading);
    for(const [index,f] of parts.entries()) f.classList.toggle('current',index===step);
    if(parts.length) $('.step',s).textContent=`Step ${step+1} of ${parts.length}`;
    $('#prev').disabled=page===0&&step===0&&apply?.getAttribute('aria-pressed')!=='true';
    const extra=page>=total;
    $('#counter').textContent=extra?'Extra':(page+1)+' / '+total;
    $('#unit').textContent=document.getElementById(name(s)).dataset.title;
    $('progress').value=(extra?nodes.get(name(s)):page)+1;
    $('#next').textContent=parts.length>step+1?'Next step →':extra?'Return ↩':page===total-1?'Finish ✓':'Next →';
    if(reading){ s.scrollIntoView(); } else {s.scrollTop=0;}
    const hash=format(page,step);
    if(location.hash!==hash) history[push?'pushState':'replaceState'](null,'',hash);
  }
  function follow(hash){
    let id=decodeURIComponent(hash.replace(/^#/,'')),k=0;
    if(!nodes.has(id)){
      const m=id.match(/^(.+)-(\d+)$/);
      if(m&&nodes.has(m[1])){id=m[1];k=Number(m[2])-1;}
      else if(m&&document.getElementById(m[1])?.hasAttribute('data-redirect'))id=m[1];
    }
    if(id==='practice'){location.href='checks.html#lesson-'+slides[page].dataset.lesson;return;}
    if(id==='summary')id=name(slides[page])+'--summary';
    if(id==='visual-and-core'||id==='classroom-unit')id=slides[0].id;
    if(id==='past-paper-questions'||id==='original-exam-style-question')id=$('.slide.exam').id;
    if(/^E[0-9]/.test(id))id=id.toLowerCase();
    const unit=id.match(/^unit-(\d+)$/);
    if(unit)id=all('[data-unit]')[Number(unit[1])-1]?.dataset.unit;
    if(!nodes.has(id))id=document.getElementById(id)?.closest('.slide')?.id||id;
    if(/^REV-P2-/.test(id)){location.href='checks.html#'+id;return;}
    update(nodes.get(id)??0,k);
  }
  const go=dir=>{
    if(reading)return;
    const f=frames(page);
    if(slides[page].matches('.abstraction')&&(dir>0)!==(apply.getAttribute('aria-pressed')==='true')){
      abstract(dir>0);return;
    }
    if(slides[page].matches('.experiment')&&window.p2LabStep?.(dir))return;
    if(step+dir>=0&&step+dir<f.length){update(page,step+dir);return;}
    if(page>=total){update(...(back||[nodes.get(name(slides[page]))]));return;}
    const i=page+dir;
    if(i===total){closeAnswers(slides[page]);openMenu();return;}
    if(i>=0)update(i,dir<0?frames(i).length-1:0);
  };
  function openMenu(){
    $('#find').value='';
    $('#summaries').checked=false;
    filter();
    $('#read').textContent=reading?'Resume slides':'Full reading';
    menu.showModal();
    $('#find').focus();
  }
  function filter(){
    const q=$('#find').value.trim().toLowerCase(), only=$('#summaries').checked;
    all('li',menu).forEach(li=>{
      li.hidden=!li.textContent.toLowerCase().includes(q);
      const link=$('.topic',li);
      link.setAttribute('href',link.hash.split('--')[0]+(only?'--summary':''));
      $('span',li).hidden=only;
      const extra=$('.extras',li);
      extra.open=only||Boolean(q);
      extra.classList.toggle('summaries',only);
    });
  }
  $('#find').oninput=filter;
  $('#summaries').onchange=filter;
  $('#contents').onclick=openMenu;
  $('#extras').onclick=()=>{
    openMenu();
    const topic=all('.topic',menu).find(a=>a.hash==='#'+name(slides[page]));
    const li=topic.closest('li');
    all('li',menu).forEach(item=>item.hidden=item!==li);
    $('.extras',li).open=true;
    $('.summaryLink',li).focus();
  };
  $('#read').onclick=()=>{
    menu.close();reading=!reading;
    if(reading&&page>=total){update(nodes.get(name(slides[page])));return;}
    if(!reading)slides.forEach(closeAnswers);
    update(page,step);
  };
  $('#prev').onclick=()=>go(-1);
  $('#next').onclick=()=>go(1);
  $('#full').onclick=async()=>{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen?.();
  };
  for(const el of all('.close'))el.onclick=()=>el.closest('dialog').close();
  for(const d of all('.mark')){
    d.ontoggle=()=>{if(!d.open)d.nextElementSibling.open=false;};
  }
  document.addEventListener('click',ev=>{
    const el=ev.target.closest('a,.enlarge');
    if(!el)return;
    if(el.matches('.zoom,.enlarge')){
      ev.preventDefault();view.classList.remove('large');
      const figure=el.closest('figure');
      const target=el.matches('.zoom')?$('img',el):$('template',figure)?.content.firstElementChild||figure;
      view.replaceChildren(target.cloneNode(true));
      $('#bigger').textContent='Enlarge';
      viewer.showModal();view.scrollTop=view.scrollLeft=0;
      if(figure.matches('.drawing')&&innerWidth<600)$('#bigger').click();return;
    }
    if(el.getAttribute('href')?.startsWith('#')){
      ev.preventDefault();if(menu.open)menu.close();
      if(reading&&el.closest('.slide'))return;
      reading=false;
      follow(el.hash);
    }
  });
  $('#bigger').onclick=()=>{$('#bigger').textContent=view.classList.toggle('large')?'Fit':'Enlarge';};
  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||$('dialog[open]')||e.target.closest?.('input,select,textarea,[contenteditable]'))return;
    if(e.key==='Escape'&&reading){reading=false;update(page,step);return;}
    if(e.key.toLowerCase()==='c'){openMenu();return;}
    if(reading)return;
    if(['ArrowRight','ArrowLeft','PageUp','PageDown'].includes(e.key)){
      e.preventDefault();go(['ArrowRight','PageDown'].includes(e.key)?1:-1);
    }
  });
  window.addEventListener('hashchange',()=>follow(location.hash));
  document.body.classList.add('js');
  follow(location.hash);
})();
