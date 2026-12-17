// Keep each example self-contained so a direct bookmark works without visiting earlier slides.
(() => {
  const {validSeats}=window.Section12Models;
  const decision=ok=>ok?'Accept':'Reject';
  const attempt=(n,fixed=false)=>decision(fixed?validSeats(n,6):n>=1&&n<6);
  for(const root of document.querySelectorAll('[data-life]')){
    const find=s=>root.querySelector(s);
    const all=s=>[...root.querySelectorAll(s)];
    const action=name=>find('[data-life-action="'+name+'"]');
    const on=(name,fn)=>action(name)?.addEventListener('click',fn);
    const quantity=find('.life-quantity output');
    if(quantity){
      const initial=Number(quantity.value);
      const prototype=root.dataset.life==='rad';
      const limit=prototype?6:12,minimum=prototype?1:0;
      const result=find('.life-response');
      const paint=n=>{
        quantity.value=n;
        action('minus').disabled=n===minimum;
        action('plus').disabled=n===limit;
        all('.chairs i').forEach((chair,i)=>chair.classList.toggle('picked',i<n));
        if(root.dataset.life==='analysis'){
          find('.requested').textContent=n+(n===1?' seat':' seats');
          find('.agreed').textContent=validSeats(n)?'Accept '+n+'. It fits both limits.':n===0?'Reject 0. Each booking needs at least one seat.':'Reject '+n+' even though seats are available.';
        }
        if(root.dataset.life==='coding')result.textContent='Choose a quantity, then run the code.';
        all('.life-versions output').forEach((out,i)=>out.value=decision(validSeats(n,i?8:6)));
      };
      for(const [key,delta] of [['minus',-1],['plus',1]]){
        action(key).setAttribute('aria-label',delta===1?'Add one seat':'Remove one seat');
        on(key,()=>paint(Number(quantity.value)+delta));
      }
      on('reset',()=>paint(initial));
      on('try',()=>{result.textContent='Program output · '+attempt(Number(quantity.value));});
      on('reuse',()=>{
        const stepper=find('.mock-stepper');
        stepper.hidden=!stepper.hidden;
        find('.life-quantity input').hidden=!stepper.hidden;
        action('reuse').textContent=stepper.hidden?'Try a reusable seat selector':'Restore text field';
        paint(initial);
      });
      paint(initial);
    }
    if(root.dataset.life==='testing'){
      const test=phase=>{
        const fixed=phase==='fixed';
        find('.life-condition b').textContent=fixed?'<=':'<';
        action('fix').disabled=phase!=='run';
        action('run').disabled=phase!=='ready';
        let errors=0;
        for(const row of all('tbody tr')){
          const [key,expected,actual,verdict]=row.cells;
          const pending=phase==='ready';
          actual.textContent=pending?'—':attempt(Number(key.textContent),fixed);
          const ok=actual.textContent===expected.textContent;
          if(!ok&&!pending)errors++;
          verdict.textContent=pending?'—':ok?'Pass':'Fail';
          row.classList.toggle('life-fail',!pending&&!ok);
        }
        find('[role="status"]').textContent=phase==='ready'?'Predict which row will fail.':errors?
          'The program rejects 6. Which operator needs changing?':'All four tests pass. The upper limit is now included.';
      };
      on('run',()=>test('run'));
      on('fix',()=>test('fixed'));
      on('reset',()=>test('ready'));
      test('ready');
    }
    const form=find('.life-match');
    if(form){
      const choices=all('[data-stage]');
      function clear(){
        for(const field of choices){
          field.nextElementSibling.hidden=true;
          field.removeAttribute('aria-invalid');
        }
        find('output').value='';
      }
      on('grade',()=>{
        if(choices.some(el=>!el.value)){
          find('output').value='Choose all five stages first.';
          return;
        }
        let score=0;
        for(const field of choices){
          const ok=field.value===field.dataset.stage;
          if(ok)score++;
          field.setAttribute('aria-invalid',String(!ok));
          field.nextElementSibling.hidden=ok;
        }
        find('output').value=score+' / '+choices.length+' correct';
      });
      form.addEventListener('change',clear);
      on('reset',()=>{form.reset();clear();});
    }
  }
})();
