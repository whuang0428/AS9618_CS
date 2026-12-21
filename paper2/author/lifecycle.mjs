// One requirement, seen first as a user request and then as a design, program and test.
const base='develop-booking-requirement';
const stages=['Analysis','Design','Coding','Testing','Maintenance'];
const models=['Waterfall','Iterative development','Rapid application development (RAD)'];
const scene=(life,title,id=base+'--'+life)=>({life,title,id});
export const cyclePages=[
  scene('analysis','Program development life cycle',base),
  scene('design','Design the booking rule'),
  scene('coding','Code the decision'),
  scene('testing','Test the boundaries'),
  scene('maintenance','Maintain the released program'),
  scene('match','Which stage is it?'),
  scene('waterfall',models[0],'develop-waterfall'),
  scene('iterative',models[1],'develop-iterations'),
  scene('rad',models[2],'develop-rad-choice'),
  scene('compare','Choose a development model')
];
function tabs(list,items,page){
  return `<nav class="life-tabs" aria-label="${list===models?'Development models':'Development stages'}">${list.map((name,i)=>{
    const p=items[i];
    return `<a href="#${p.id}" ${p.life===page?'aria-current="step"':''}><b>${i+1}</b>${name===models[2]?'RAD':name}</a>`;
  }).join('')}</nav>`;
}
const button=(action,label,cls='')=>`<button type="button" class="${cls}" data-life-action="${action}">${label}</button>`;
const note=(label,body)=>`<div class="life-note"><b>${label}</b>${body}</div>`;
const split=(a,b)=>`<div class="life-pair"><div>${a}</div><div>${b}</div></div>`;
const brand=`<svg aria-hidden="true" viewBox="0 0 34 30"><path d="M2 12H32V28H2ZM1 4L30 0L31 6L2 10Z" fill="currentColor"/><path d="M8 4L13 8M18 2L23 6M7 12L12 17M18 12L23 17M2 18H32" stroke="#153b35" stroke-width="2"/></svg>Atlas Cinema`;
const seat=`<svg viewBox="0 0 42 40" aria-hidden="true"><rect x="6" y="2" width="30" height="25" rx="7"/><path d="M2 20Q2 17 5 17H9V27H33V17H37Q40 17 40 20V32Q40 35 37 35H5Q2 35 2 32Z"/><path d="M8 35V39M34 35V39" stroke-width="4"/></svg>`;
function auditorium(count,caption){
  return `<section class="cinema" aria-label="Cinema booking simulator"><header>${brand}<small>${caption}</small></header>
    <div class="auditorium"><div>SCREEN</div><div class="chairs" aria-hidden="true">${Array.from({length:12},(_,i)=>`<i class="${i<count?'picked':''}">${seat}</i>`).join('')}</div></div>
    <div class="life-quantity"><label>Seats requested</label>${button('minus','−')}<output aria-live="polite">${count}</output>${button('plus','+')}</div>
    <div class="life-response" role="status">${caption==='User request'?'12 seats available':'Choose a quantity, then run the code.'}</div></section>`;
}
const numberLine=`<svg class="life-rule" viewBox="0 0 530 133" role="img" aria-label="The integer values 1 to 6 are included. Zero and seven are rejected.">
  <rect x="77" y="36" width="376" height="73" rx="10" fill="#daedac"/><path d="M28 70H502" stroke="#41625b" stroke-width="3"/>
  <g text-anchor="middle" font-size="19" fill="#19463c"><text x="265" y="24" font-weight="650">Accept</text>
  ${Array.from({length:8},(_,i)=>`<g transform="translate(${34+66*i} 70)"><circle r="8" fill="${i===0||i===7?'#ad4d31':'#154c3e'}"/><text y="31">${i}</text>${i===0||i===7?'<text y="-20" fill="#943e21">Reject</text>':''}</g>`).join('')}</g></svg>`;

function tests(){
  return `<div class="life-tests">
    <table class="grid"><thead><tr><th>Seats</th><th>Expected</th><th>Actual</th><th>Result</th></tr></thead>
    <tbody>${[0,1,6,7].map(n=>`<tr><th scope="row">${n}</th><td>${n===1||n===6?'Accept':'Reject'}</td><td>—</td><td>—</td></tr>`).join('')}</tbody></table>
    <div class="life-tools">${button('run','Run tests','primary')}${button('fix','Fix and retest')}${button('reset','Reset')}</div>
    <p role="status">Predict which row will fail.</p></div>`;
}
const tasks=[
  ['Trace a loop by hand and compare its output with the expected answer.',3,'A dry run checks behaviour.'],
  ['Interview staff to agree the maximum group size.',0,'The interview establishes a requirement.'],
  ['Update the released app to support new scanners.',4,'The system is already in use.'],
  ['Draw the input screen and decide where to display errors.',1,'The layout is a plan for the interface.'],
  ['Translate the design into a program and compile it.',2,'The developer is implementing the design.']
];
function matching(){
  return `<p>Match each action to a stage. Use the work being done as your clue.</p>
    <form class="life-match">${tasks.map(([task,answer,why],i)=>`<label><span>${task}</span>
      <select aria-label="Stage for action ${i+1}" data-stage="${answer}"><option value="">Choose stage</option>${stages.map((s,j)=>`<option value="${j}">${s}</option>`).join('')}</select>
      <span hidden>${stages[answer]} · ${why}</span></label>`).join('')}
    <div class="life-tools">${button('grade','Check stages','primary')}${button('reset','Try again')}<output aria-live="polite"></output></div></form>
    <noscript><details><summary>Check stages</summary>${tasks.map(([,a,w])=>`<p>${stages[a]} · ${w}</p>`).join('')}</details></noscript>`;
}
// Each chart uses the same six illustrative weeks. The strips represent duration.
function schedule(model){
  const rows={
    waterfall:[['Agree rules',1,1],['Design',2,1],['Code',3,3],['Test',6,1]],
    iterative:[['Version 1',1,2],['Version 2',3,2],['Version 3',5,2]],
    rad:[['Prototype',1,1],['User trials',1,3],['Build',2,4],['Test',4,3]]
  }[model];
  const reviews={waterfall:[6],iterative:[2,4,6],rad:[1,2,3]}[model];
  return `<figure class="life-plan"><figcaption>Atlas Cinema <span>Starting limit · 6 seats</span></figcaption>
  <div class="life-weeks"><b>Week</b>${[1,2,3,4,5,6].map(i=>`<span>${i}</span>`).join('')}</div>
  ${rows.map(([label,start,len],i)=>`<div><b>${label}</b><i style="grid-column:${start+1}/span ${len}" aria-label="Week ${start}${len===1?'':' to '+(start+len-1)}"></i></div>`).join('')}
  <div class="reviews"><b>Staff try it</b>${reviews.map(n=>`<strong style="grid-column:${n+1}" aria-label="Week ${n}">◆</strong>`).join('')}</div></figure>`;
}
function prototype(){
  return `<section class="life-prototype"><header>${brand}<small>Prototype</small></header>
    <div class="life-quantity"><label>Seats</label><input type="text" value="3" disabled aria-label="Mock seat entry">
    <div hidden class="mock-stepper">${button('minus','−')}<output>3</output>${button('plus','+')}</div></div>
    ${button('reuse','Try a reusable seat selector')}<p>Layout trial only · No booking is saved.</p></section>`;
}
const response=(label,body)=>`<div class="feedback"><details class="answer"><summary>${label}</summary><div>${body}</div></details></div>`;
export function cycleView(page,{code,table}){
  const {life}=page;
  const nav=stages.some(s=>s.toLowerCase()===life)?tabs(stages,cyclePages,life):
    ['waterfall','iterative','rad'].includes(life)?tabs(models,cyclePages.filter(p=>models.includes(p.title)),life):'';
  const sections={
    analysis:()=>split(auditorium(7,'User request'),`<p>A development life cycle guides a team from the first user request to updates after release.</p>
      <h2>Can one customer book <span class="requested">7 seats</span>?</h2>
      <p>During analysis, ask users what the program must do. What is the limit per booking?</p>
      ${response('Ask the cinema manager','“Each customer can request 1 to 6 seats, including 6.” <span class="agreed">Reject 7 even though seats are available.</span>')}`),
    design:()=>split(`<div class="life-sketch"><small>Booking form · layout sketch</small><div>Number of seats <b>6</b></div><span>Check request</span><div>Result <i>Accept / Reject</i></div></div>`,
      `<p>Design decides how to meet the requirement. Sketch the screen and plan the decision before coding.</p>
      ${numberLine}${note('Rule for whole numbers','Accept when the quantity is at least 1 and at most 6. What should the screen display for 0 and 6?')}`),
    coding:()=>split(auditorium(5,'First build'),`<p>Coding turns the design into instructions the computer can execute. This pseudocode shows the first attempt.</p>
      ${code('IF (Seats >= 1) AND (Seats < 6) THEN\n    OUTPUT "Accept"\nELSE\n    OUTPUT "Reject"\nENDIF','First attempt')}
      <div class="life-tools">${button('try','Run this input','primary')}${button('reset','Reset')}</div><p>Try 5, then 6. Does the program follow the agreed rule?</p>`),
    testing:()=>split(tests(),`<p>Testing compares actual results with results predicted from the requirement.</p>
      ${note('Agreed range','1 to 6 seats inclusive')}
      <p class="life-condition"><code>(Seats &gt;= 1) AND (Seats <b>&lt;</b> 6)</code></p>
      <p>Which input distinguishes <code>&lt;</code> from <code>&lt;=</code>?</p>
      <noscript>The first version rejects 6. Changing &lt; to &lt;= makes all four tests pass.</noscript>`),
    maintenance:()=>split(`<div class="life-versions">${[6,8].map((limit,i)=>`<div><b>${i?'Updated':'Released'}</b><code>1 ≤ Seats ≤ ${limit}</code><output>${i?'Accept':'Reject'}</output></div>`).join('')}</div>
      <div class="life-quantity"><label>Same request</label>${button('minus','−')}<output>7</output>${button('plus','+')}</div>`,
      `<p>The team changed &lt; 6 to &lt;= 6, retested 6 and released the fix. Maintenance begins after release. The cinema now wants up to 8 seats.</p>
       ${note('Change request','Keep the minimum at 1. Change the limit in the form, code and test plan.')}
       <p>Try 6, 7, 8 and 9. Why was rejecting 7 correct in the released version?</p>`),
    match:matching,
    waterfall:()=>split(schedule(life),`<p>Go back to the original six-seat limit. Compare three ways to organise the same project. Each plan starts again at week 1.</p>
      ${note('Waterfall','Finish and approve each stage before the next. Fixed rules make progress easy to check.')}
      <p>Staff first try this build in week 6 and ask for an eight-seat limit. What has to change?</p>
      ${response('Trace the rework','Revise the agreed limit, screen design, code and expected results. A late change can delay release.')}`),
    iterative:()=>split(schedule(life)+`<div class="life-builds"><div><small>Version 1 · 7 seats</small>Rejected</div><div><small>Version 2 · 7 seats</small>Choose 1 to 6 seats.</div></div>`,
      `<p>Build a working version, test it with users and use their feedback to plan the next version.</p>
       ${note('Week 2 · staff feedback','“Customers see Rejected, but they don’t know what to enter.”')}
       <p>Version 2 explains the limit. Early feedback makes this change possible. Each new version takes time to build and retest.</p>
       ${response('Would running the same test twice count?','No. An iteration develops a revised version from what the team learned.')}`),
    rad:()=>split(schedule(life)+prototype(),`<p>RAD uses rapid prototypes and frequent user feedback. Reusing existing components can shorten development time.</p>
      ${note('Week 1 · staff feedback','“Typing a number is awkward on our touch screen.” Try replacing the text field with a ready-made selector.')}
      <p>Staff can try the layout early. If they cannot attend the trials, the team may build the wrong interface.</p>
      ${response('What still needs testing?','The prototype shows the controls. The working program must still enforce the limit, including 0, 1, 6 and 7.')}`),
    compare:()=>`<p>The same five activities can be organised in different ways. Use evidence from the project to justify a choice.</p>
      ${table({headers:['Model','How the team works','Useful when','Cost or risk'],rows:[
        ['Waterfall','Finish each stage in order.','Rules are fixed and approved.','Late change can mean rework.'],
        ['Iterative','Improve successive working versions.','Needs evolve after each trial.','Repeated testing takes time.'],
        ['RAD','Prototype quickly with reusable parts.','Staff can review early and often.','Limited access to users slows decisions.']]})}
      ${note('Your turn','A clinic has signed off fixed rules for a report. Each stage needs formal approval. Identify a suitable model and give one reason.')}
      ${response('Check your answer','Waterfall. The agreed rules are unlikely to change, so the team can complete and approve each stage in sequence.')}`
  };
  return `<div class="life" data-life="${life}">${nav}${sections[life]()}</div>`;
}

