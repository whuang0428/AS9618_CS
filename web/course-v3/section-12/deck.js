(() => {
  'use strict';
  const $=(q,el=document)=>el.querySelector(q), all=(q,el=document)=>Array.from(el.querySelectorAll(q));
  const {pages,esc,stepId,panelTarget}=window.S12;
  const slides=all('#stage > .slide'), main=slides.filter(s=>!s.matches('.support'));
  const extra=slides.slice(main.length), total=main.length-1, nodes=new Map(slides.map(s=>[s.id,s]));
  const menu=$('#outline'), find=$('#find'), summaries=$('#summaries');
  const frameList=s=>all('.frame',s), model=s=>pages.get(s.id);
  const labels=d=>typeof d.labels==='function'?d.labels(d.state):d.labels;
  const size=s=>model(s)?labels(model(s)).length:frameList(s).length||1;
  const group=s=>nodes.get(s.dataset.group);
  const isExtra=s=>s.matches('.support');
  let current=main[0], step=0, back, fromExample, reading=false, subset=null;
  const closeAnswers=s=>all('.feedback details',s).forEach(d=>d.open=false);
  function setStep(s,k,anchor=null) {
    const d=model(s), info=$('.step',s);
    if(!d) {
      const frames=frameList(s);
      frames.forEach((f,i)=>f.classList.toggle('current',i===k));
      if(frames.length&&info)info.textContent=`Step ${k+1} of ${frames.length}`;
      return;
    }
    const steps=labels(d), scene=$('.scene',s);
    info.innerHTML='<select aria-label="Demonstration step">'+steps.map((label,i)=>
      `<option value="${i}" ${k===i?'selected':''}>${i+1} / ${steps.length} · ${esc(label)}</option>`).join('')+'</select>';
    const content=d.render(k,d.state);
    scene.innerHTML=content;
    if(anchor?.matches('input')) {
      const copy=all('input[data-pick]',scene).find(x=>x.dataset.pick===anchor.dataset.pick);
      if(copy){copy.focus({preventScroll:true});copy.setSelectionRange(anchor.selectionStart,anchor.selectionEnd);}
    } else if(anchor)all('button[data-pick],button[data-go]',scene).find(x=>
      x.dataset.pick===anchor.dataset.pick && x.dataset.value===anchor.dataset.value &&
      x.dataset.go===anchor.dataset.go)?.focus({preventScroll:true});
    all('svg[role=img]',scene).forEach(art=>{
      if(art.closest('button,a'))return;
      art.setAttribute('tabindex','0');art.setAttribute('aria-keyshortcuts','Enter');
    });
    d.at=k;
  }
  function syncLab(){
    const next=$('[data-s12-action="next"]',current);
    if(!next)return;
    const pending=$('[data-s12-role="status"][data-error="true"]',current);
    $('#next').textContent=pending?'Prepare →':next.disabled?'Return ↩':'Lab step →';
    $('#return').hidden=next.disabled&&!pending;
  }
  function update(s,k=0,anchor=null) {
    const old=current, changed=old!==s;
    // A topic can reuse a concept introduced in an earlier lesson.
    // Its Notes link must take the class back to the precise step that sent them.
    if(isExtra(s)&&!isExtra(old)){
      const related=group(old)===group(s)||$('.quick a:last-child',old)?.hash==='#'+s.id;
      back=old!==main[0]&&related?[old,step]:null;
    }
    if(changed)fromExample=old.matches('.support.walk')&&s.matches('.summary')?[old,step]:null;
    if(changed||k!==step)closeAnswers(old);
    if(changed)old.classList.remove('active');
    current=s;step=Math.max(0,Math.min(k,size(s)-1));
    s.classList.add('active');
    setStep(s,step,anchor);
    const intro=s===main[0], extraPage=isExtra(s), index=main.indexOf(s);
    $('#prev').disabled=intro;
    $('#reset').hidden=!(model(s)||extraPage&&s.matches('.experiment')||size(s)>1);
    $('#counter').textContent=intro?'12':extraPage?'Extra':index+' / '+total;
    $('#unit').textContent=intro?'61 pages  ·  9 lessons  ·  7 labs':s.dataset.title;
    $('progress').value=extraPage?main.indexOf(group(s)):index;
    $('#next').textContent=intro?'Start →':step+1<size(s)?'Next step →':extraPage?'Return ↩':index===total?'Finish ✓':'Next →';
    $('#extras').hidden=intro;
    $('#return').hidden=!(extraPage&&step+1<size(s));
    syncLab();
    if(changed||(!anchor&&(model(s)||frameList(s).length)))s.scrollTop=0;
    const hash='#'+stepId(s.id,step+1);
    if(location.hash!==hash)history.replaceState(null,'',hash);
  }
  function follow(hash){
    let id=hash.replace(/^#/,'')||'opening',k=0;
    try{id=decodeURIComponent(id);}catch{}
    if(id==='practice'||/^S12-L\d+-Q\d+$/.test(id)){
      location.href=$('.filters a').getAttribute('href')+'#'+(id==='practice'?'lesson-'+current.dataset.lesson:id);return;
    }
    if(id==='summary'){
      const origin=nodes.get(current.id.replace(/--lab$/,''));
      if(origin!==current&&!back)back=[origin,0];
      id=$('.quick a:last-child',origin)?.hash.slice(1)||current.dataset.group+'--summary';
    }
    if(['visual-and-core','classroom-unit'].includes(id))id=main[1].id;
    if(['past-paper-questions','original-exam-style-question'].includes(id))id=$('.slide.exam').id;
    const unit=id.match(/^unit-(\d+)$/);
    if(unit)id=all('[data-unit]')[Number(unit[1])-1]?.dataset.unit||'opening';
    if(/^E\d/.test(id))id=id.toLowerCase();
    const m=id.match(/^(.+)-(\d+)$/);
    if(!nodes.has(id)&&m){
      const [page,number]=panelTarget(m[1],m[2]);
      id=page;
      if(nodes.has(id))k=number-1;
    }
    const target=nodes.get(id)||document.getElementById(id)?.closest('.slide')||main[0];
    const lab=nodes.get(target.id+'--lab');
    if(lab&&(id!==target.id||!m||m[2]==='1'))update(lab);
    else update(target,k);
  }
  function returnToLesson() {
    const origin=current.id==='develop-booking-requirement--experiment'?nodes.get('develop-booking-requirement'):
      current.id.endsWith('--lab')&&nodes.get(current.id.slice(0,-5));
    update(...(fromExample||back||[origin||group(current)]));
  }
  function go(dir) {
    if(reading)return;
    if(current.matches('.experiment')&&window.p2LabStep?.(dir))return;
    if(dir>0&&$('[data-s12-role="status"][data-error="true"]',current)){
      $('[data-s12-action="prepare"]',current).click();return;
    }
    if(step+dir>=0&&step+dir<size(current)){update(current,step+dir);return;}
    if(isExtra(current)){returnToLesson();return;}
    const next=main.indexOf(current)+dir;
    if(next>total){closeAnswers(current);openMenu();return;}
    if(next>=0)update(main[next],dir<0?size(main[next])-1:0);
  }
  function renderMenu() {
    const q=find.value.trim().toLowerCase(), only=summaries.checked;
    const number=/^\d{1,2}$/.test(q)?Number(q):null;
    const pool=only?extra.filter(s=>s.matches('.summary')):slides.slice(1);
    const matches=pool.filter(s=>{
      if(subset&&s.dataset.group!==subset)return false;
      if(!q)return true;
      if(number)return main[number]===s||only&&main[number]?.dataset.group===s.dataset.group;
      return (s.dataset.lesson+' '+s.dataset.title+' '+s.id+' '+$('.overline',s)?.textContent).toLowerCase().includes(q);
    });
    function row(s) {
      const i=main.indexOf(s), type=s.matches('.summary')?'Notes':s.matches('.experiment')?'Lab':s.matches('.sequence,.support.walk')?'Explore':'Practice';
      return `<a href="#${stepId(s.id,1)}"${s===current?' aria-current="page"':''}><b>${i>0?String(i).padStart(2,'0'):type}</b> ${esc(s.dataset.title)}${s.matches('.exam')?' · '+s.id.toUpperCase():''}</a>`;
    }
    $('ol',menu).innerHTML=main.slice(1).filter(s=>s.dataset.group===s.id).map(parent=>{
      const groupMatches=matches.filter(s=>group(s)===parent);
      if(!groupMatches.length)return '';
      const links=groupMatches.filter(s=>!isExtra(s)).map(row).join('');
      const extras=groupMatches.filter(isExtra).map(row).join('');
      const caption=`<h3>${parent.dataset.lesson} &nbsp; ${esc(parent.dataset.title)}</h3>`;
      return `<li>${caption}${links}${extras?only?extras:`<details ${q||subset?'open':''}><summary>Notes, labs &amp; practice</summary>${extras}</details>`:''}</li>`;
    }).join('');
    $('#found').textContent=matches.length?(subset?'Current topic · ':'')+(only?matches.length+' summaries':q||subset?matches.length+(matches.length===1?' match':' matches'):'61 pages · 28 summaries · 7 labs · 10 past-paper questions'):'No matches. Try a page number, 084 or E098.';
  }
  function openMenu(topic=null) {
    subset=topic;find.value='';summaries.checked=false;renderMenu();
    $('#read').textContent=reading?'Resume slides':'Full reading';
    menu.showModal();menu.scrollTop=0;find.focus({preventScroll:true});
  }
  function read(on) {
    reading=on;document.body.classList.toggle('reading',on);$('#resume').hidden=!on;
    if(on) {
      if(isExtra(current))update(group(current));
      for(const s of main)if(model(s))setStep(s,size(s)-1);
      current.scrollIntoView();
    } else {
      main.forEach(closeAnswers);update(current,step);window.scrollTo(0,0);
    }
  }
  function choose(el) {
    const s=el.closest('.walk'),d=model(s);
    if(el.dataset.pick==="sample"&&s.id==="develop-amend-interface--decode")d.state={};
    if(el.dataset.pick)d.state[el.dataset.pick]=el.dataset.value??el.value;
    const k=Number(el.dataset.go??d.at);
    if(reading)setStep(s,Math.min(k,size(s)-1),el);
    else update(s,k,el);
  }
  find.oninput=()=>{subset=null;renderMenu();};
  find.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('ol a',menu)?.click();}};
  summaries.onchange=()=>{subset=null;renderMenu();};
  $('#return').onclick=returnToLesson;
  $('#contents').onclick=()=>openMenu();
  $('#extras').onclick=()=>openMenu(current.dataset.group);
  $('#read').onclick=()=>{menu.close();read(!reading);};
  $('#resume').onclick=()=>read(false);
  $('#prev').onclick=()=>go(-1);$('#next').onclick=()=>go(1);
  $('#reset').onclick=()=>{
    if(model(current))model(current).state={};
    $('[data-s12-action="reset"]',current)?.click();update(current);current.scrollTop=0;
  };
  $('#full').onclick=async()=>{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen?.();
  };
  for(const el of all('.mark'))el.ontoggle=()=>{if(!el.open&&el.nextElementSibling)el.nextElementSibling.open=false;};
  document.addEventListener('input',e=>{if(e.target.matches('.scene input[data-pick]'))choose(e.target);else if(e.target.matches('[data-s12-input]'))syncLab();});
  document.addEventListener('change',e=>{
    if(e.target.matches('[data-s12-input]'))syncLab();
    if(!e.target.matches('.walk .step select'))return;
    const s=e.target.closest('.walk'),k=Number(e.target.value);
    if(reading)setStep(s,k);else update(s,k);
    $('.step select',s).focus({preventScroll:true});
  });
  document.addEventListener('click',e=>{
    if(e.target.closest('.experiment'))syncLab();
    const el=e.target.closest('a,button');
    if(!el)return;
    if(el.matches('button[data-pick],button[data-go]')){choose(el);return;}
    if(e.defaultPrevented)return;
    if(el.getAttribute('href')?.startsWith('#')){
      e.preventDefault();if(menu.open)menu.close();
      if(reading)read(false);follow(el.hash);
    }
  });
  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||$('dialog[open]'))return;
    if(e.key==='Escape'&&reading){read(false);return;}
    if(e.target.closest?.('input,select,textarea,[contenteditable]'))return;
    if(e.key.toLowerCase()==='c'){e.preventDefault();openMenu();return;}
    if(reading)return;
    if(['ArrowRight','ArrowLeft','PageUp','PageDown'].includes(e.key)){
      e.preventDefault();go(['ArrowRight','PageDown'].includes(e.key)?1:-1);
    }
  });
  window.addEventListener('hashchange',()=>{const target=location.hash;if(reading)read(false);follow(target);});
  document.body.classList.add('js');
  follow(location.hash);
})();
