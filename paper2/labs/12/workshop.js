(() => {
  const lamp=document.querySelector('.s12-switch');
  if(!lamp)return;
  let state='Off';
  lamp.addEventListener('click',e=>{
    const event=e.target.dataset.event;
    if(!event)return;
    const from=state;
    state=event==='Press'&&from==='Off'?'On':'Off';
    lamp.classList.toggle('lit',state==='On');
    for(const path of lamp.querySelectorAll('[data-arc]'))path.classList.toggle('used',path.dataset.arc===from+event);
    const text=from===state?'The self-loop returns to Off.':from+' changes to '+state+'.';
    lamp.querySelector('[role=status]').textContent=event==='Clear'?'Start in Off.':event+' · '+text;
  });

  const tests=document.querySelector('.s12-boxes'),branches=new Set();
  tests.addEventListener('click',e=>{
    const value=e.target.dataset.probe,clear=e.target.hasAttribute('data-clear');
    if(!clear&&value===undefined)return;
    const n=Number(value),expected=window.Section12Models.validSeats(n),actual=n>=1&&n<6;
    if(clear){
      branches.clear();
      tests.querySelector('details').open=false;
      for(const btn of tests.querySelectorAll('[data-probe]'))btn.removeAttribute('data-result');
    }else{
      branches.add(actual);
      e.target.dataset.result=actual===expected?'pass':'fail';
    }
    const label=ok=>ok?'Accept':'Reject';
    tests.querySelector('[role=status]').textContent=clear?'No inputs tested yet.':
      value+' · Expected '+label(expected)+' · Actual '+label(actual)+(expected===actual?' · Pass':' · Fail');
    tests.querySelector('[data-paths]').textContent=branches.size+' / 2 branches reached';
  });

  const root=document.querySelector('.s12-record');
  const fields=[...root.querySelectorAll('input')],chunks=[...root.querySelectorAll('.s12-strip code')];
  const back=root.querySelector('[data-back]'),next=root.querySelector('[data-read]');
  let step=0;
  function paint(index){
    const ok=fields.every(field=>/^[ -~]{0,10}$/.test(field.value));
    const raw=ok?fields.map(field=>String(field.value.length).padStart(2,'0')+field.value).join(''):'';
    const offsets=[],parts=[];
    let pos=0;
    for(let i=0;i<2;i++){
      const width=raw.slice(pos,pos+2);
      offsets.push(pos+1);
      pos+=2;
      parts.push(width,raw.slice(pos,pos+Number(width)));
      pos+=Number(width);
    }
    step=index;
    chunks.forEach((el,i)=>{
      el.textContent=parts[i];
      el.classList.toggle('selected',i===step-1);
      el.classList.toggle('read',step>i+1);
    });
    back.disabled=!step;
    next.disabled=!ok||step===4;
    root.querySelector('[data-position]').textContent=step+' / 4';
    const who=step<=2?1:2;
    let message='Predict the end of field 1. Read the first two digits to start.';
    if(!ok)message='Use printable ASCII characters only.';
    else if(step%2)message='At position '+offsets[who-1]+', read '+parts[step-1]+'. Take '+Number(parts[step-1])+' characters for field '+who+'.';
    else if(step===2)message='Field 1 is “'+parts[1]+'”. The next length starts at position '+offsets[1]+'.';
    else if(step===4)message='Recovered fields · “'+parts[1]+'” and “'+parts[3]+'”. Compare them with your inputs.';
    root.querySelector('[role=status]').textContent=message;
  }
  for(const el of fields)el.addEventListener('input',()=>paint(0));
  root.querySelector('[data-restart]').onclick=()=>{fields.forEach(el=>el.value=el.defaultValue);paint(0);};
  back.onclick=()=>paint(step-1);
  next.onclick=()=>paint(step+1);
  paint(0);
})();

(() => {
  const diagram=document.querySelector('.s12-arrows');
  if(!diagram)return;
  const edges=[...diagram.querySelectorAll('[data-edge]')],rows=[...diagram.querySelectorAll('tbody tr')];
  const hints=[
    'Predict the destination of Start from Idle.',
    'Start | Ready enters Busy. What happens if Start occurs again?',
    'Start | Wait returns to Busy. This self-loop still produces output.',
    'Finish | Done returns to Idle. Trace Start, Start, Finish on paper.'
  ];
  let count=0;
  function draw(n){
    count=n;
    rows.forEach((row,i)=>row.classList.toggle('selected',i===n-1));
    edges.forEach((g,i)=>g.style.display=i<n?'':'none');
    diagram.querySelector('[role=status]').textContent=n+' / '+edges.length+' · '+hints[n];
    diagram.querySelector('[data-prev-row]').disabled=!n;
    diagram.querySelector('[data-next-row]').disabled=n===edges.length;
  }
  diagram.querySelector('[data-prev-row]').onclick=()=>draw(count-1);
  diagram.querySelector('[data-next-row]').onclick=()=>draw(count+1);
  diagram.querySelector('[data-clear-rows]').onclick=()=>draw(0);
  draw(0);

})();

(() => {
  // The faulty loop is deliberately bounded to two visits in the simulator.
  const watch=document.querySelector('.s12-watch');
  if(!watch)return;
  const listing=[...watch.querySelectorAll('.line')];
  let frames=[],index=0;
  function show(i){
    const {line,n,log,note}=frames[i];
    index=i;
    listing.forEach((el,j)=>el.classList.toggle('selected',j+1===line));
    watch.querySelector('[data-n]').textContent=n;
    watch.querySelector('[data-log]').textContent=log||'—';
    watch.querySelector('[role=status]').textContent=(line?'Paused before line '+line+'. ':'')+note;
    watch.querySelector('[data-step-back]').disabled=!i;
    watch.querySelector('[data-step-code]').disabled=i===frames.length-1;
  }
  function run(increment){
    let n=1;
    const printed=[];
    frames=[];
    const pause=(line,note)=>frames.push({line,n,log:printed.join(', '),note});
    listing[3].querySelector('code').textContent='    N ← N + '+increment;
    watch.querySelector('[data-patch-code]').disabled=!!increment;
    pause(2,'The breakpoint stops execution. Is the condition true?');
    while(n<=2&&printed.length<2){
      pause(3,'The condition is true. Predict the output.');
      printed.push(n);
      pause(4,'The output used the current N. What value will be stored next?');
      n+=increment;
      pause(5,'Watch N. The next step returns to the test.');
      pause(2,n>2?'Will the body run again?':'Check the condition again.');
    }
    if(n<=2)frames.at(-1).note='The same value keeps passing the test. The simulator pauses after two visits. Which line needs to change?';
    else pause(0,'The test is now false. The loop ends after printing 1 and 2.');
    show(0);
  }
  watch.querySelector('[data-step-code]').onclick=()=>show(index+1);
  watch.querySelector('[data-step-back]').onclick=()=>show(index-1);
  watch.querySelector('[data-patch-code]').onclick=()=>run(1);
  watch.querySelector('[data-watch-reset]').onclick=()=>run(0);
  run(0);

})();

(() => {
  const scale=document.querySelector('.s12-scale');
  if(!scale)return;
  const status=scale.querySelector('[role=status]'),start=status.textContent;
  scale.addEventListener('click',e=>{
    if(!e.target.matches('[data-grams],[data-tare]'))return;
    const n=Number(e.target.dataset.grams);
    for(const b of scale.querySelectorAll('[data-grams]'))b.setAttribute('aria-pressed',String(e.target===b));
    const attainable=Number.isInteger(n)&&n>=5&&n<=50;
    scale.querySelector('[data-reading]').textContent=attainable?n+' g':'—';
    status.textContent=Number.isNaN(n)?start:!attainable?n+' g cannot reach the program. Choose a whole number from 5 to 50.':
      n>25?n+' g · Abnormal. The scale can send it. Expect rejection.':
      n+' g · '+(n===5||n===25?'Valid extreme':'Normal')+'. Expect acceptance.';
  });
})();
