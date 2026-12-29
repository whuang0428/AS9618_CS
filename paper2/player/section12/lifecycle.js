function registerLifecycle(api) {
  'use strict';
  const {walk, pick, split, tag, lead, ask, note, code, table, hit, esc} = api;
  const demo = (id, ...args) => walk('develop-' + id, ...args);
  const booking = (id, ...args) => demo('booking-requirement' + (id ? '--' + id : ''), ...args);
  const pair = (a, b) => split(a, b, 'lc12');
  const choose = (key, n, values, title) => pick(key, n, Object.fromEntries(values.map(v => [v, v])), title, null);
  const yes = b => b ? 'TRUE' : 'FALSE';
  const money = n => n.toFixed(2);
  const decision = (n, limit = 6) => n >= 1 && n <= limit ? 'Accept' : 'Reject';
  const picture = (h, label, body) => `<svg class="lc12-art" viewBox="0 0 500 ${h}" role="img" aria-label="${esc(label)}" fill="#17473f">${body}</svg>`;
  const txt = (x,y,t,size=21,fill='#17473f',align='middle') =>
    `<text x="${x}" y="${y}" fill="${fill}" text-anchor="${align}" font-size="${size}" font-weight="600">${esc(t)}</text>`;
  const rect = (x,y,w,h,r,c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const readout = (label,value) => `<div class="lc12-read"><span>${label}</span><samp>${value}</samp></div>`;
  const memo = (label,body) => `<div class="lc12-memo"><b>${label}</b>${body}</div>`;

  // Gold chairs are the request under discussion. No sale is made between steps.
  function seats(n) {
    const chairs = Array.from({length:12}, (_,i) => {
      const col=i%6, x=33+col*73+(col>=3?28:0), y=80+Math.floor(i/6)*69;
      const c=i<n?'#f8ca69':'#83b6a4';
      return `<g transform="translate(${x} ${y})" stroke="#103d38" stroke-width="2.5" fill="${c}">
        <rect x="5" y="0" width="42" height="35" rx="10"/>
        <path d="M0 26Q0 20 10 22V33H42V22Q52 20 52 26V42Q52 47 47 47H5Q0 47 0 42Z"/>
        <path d="M9 48v5m34-5v5" stroke="${c}" stroke-width="5"/>
        ${i<n?'<path d="m18 14 6 6 11-12" fill="none" stroke-width="4"/>':''}</g>`;
    }).join('');
    return picture(257,`Atlas Cinema. All 12 seats are free. ${n} marked for one request.`,
      rect(0,0,500,257,14,'#103d38')+
      '<path d="M42 34Q250 2 458 34" fill="none" stroke="#e8f4ca" stroke-width="5"/>'+
      txt(250,56,'SCREEN',19,'#e8f4ca')+chairs+
      txt(24,239,'12 free',21,'#c4eddd','start')+txt(476,239,n+' requested',21,'#f8ca69','end'));
  }
  const seatsPick = (n,quick=[0,1,5,6,7]) => `<div class="lc12-count">${choose('n',n,quick,'Seats')}
    <button data-pick="n" data-value="${n-1}" aria-label="Remove one seat" ${n<=0?'disabled':''}>−</button>
    <samp>${n}</samp>
    <button data-pick="n" data-value="${n+1}" aria-label="Add one seat" ${n>=12?'disabled':''}>+</button></div>`;
  function axis(n,limit=6,max=7) {
    const dx=440/max,x=i=>30+dx*i;
    return picture(109,`Seat counts from 1 to ${limit} inclusive. The request is ${n}.`,
      rect(x(1)-19,32,x(limit)-x(1)+38,49,16,'#d6eaa7')+
      '<path d="M7 54H493" stroke="#617d70" stroke-width="3"/>'+
      Array.from({length:max+1},(_,i)=>{
        const c=decision(i,limit)==='Accept'?'#154c3e':'#a3431c';
        return `<circle cx="${x(i)}" cy="54" r="${i===n?12:6}" fill="${c}"/>`+txt(x(i),102,i,24,c);
      }).join('')+txt(x(n),22,n,23)+`<path d="M${x(n)-9} 25h18l-9 13Z"/>`);
  }
  booking('','Program development life cycle · Analysis',['Count the chairs','Ask the manager','Write a rule','Check the request'],(k,s)=>{
    const n=Number(s.n||7);
    return pair(seats(n)+seatsPick(n)+note('A tick marks a requested seat. Each trial starts with 12 free.'),
      tag('Atlas Cinema · one booking')+
      [lead('The manager wants an app to decide which group bookings to allow. A customer enters '+n+(n===1?' seat.':' seats.'))+
       ask('Do free chairs settle the question? What booking rule must we ask about?')+
       note('The development life cycle covers the work from this first request to updates after release.'),
       memo('Manager interview','“A booking must be for at least one person. We keep groups small. Six is fine. Seven is too many.”')+
       ask('Write the smallest and largest allowed counts. What answer should the app display?'),
       lead('Input a whole number of seats. Display '+hit('Accept')+' for 1 to 6 inclusive, and '+hit('Reject')+' for every other whole number.')+
       ask(`Predict the decision for ${n}. Change the request to check each end of the range.`),
       readout(`Request · ${n}`,decision(n))+lead(n<1?'A booking needs at least one seat.':n>6?'The group exceeds six even though the chairs are free.':'The request fits both the group rule and the room.')+
       note('In analysis we ask users what they need and agree a requirement we can test. Which two inputs show the upper limit? Try 6 and 7.')
      ][k]);
  });

  booking('design','Design · Plan the input and the decision',['Sketch the form','Place the limits','Predict the result'],(k,s)=>{
    const n=Number(s.n||6);
    return pair(`<div class="lc12-sketch"><b>Booking form · sketch</b>
      <div>Seats <samp>${n}</samp></div>
      <div class="lc12-submit">Check request</div>
      <div>Result <samp>${k===2?decision(n):'?'}</samp></div></div>`+
      choose('n',n,[0,1,3,6,7],'Try'),
      lead('Design plans how to meet the requirement. Here we sketch a screen and plan the algorithm for whole numbers.')+
      (k?axis(n):'')+
      [ask('Seats 1 to 6 are allowed. Which input type will hold this count? Where will the customer see the decision?'),
       lead('Use an INTEGER for Seats. Both green endpoints belong to the allowed interval.')+
       ask(`Is ${n} at least 1 AND at most 6? Write the result before checking the sketch.`),
       readout(`${n} ≥ 1 AND ${n} ≤ 6`,yes(decision(n)==='Accept'))+
       note('Both tests must be true for Accept. Try 0 and 6. Which test rules out 0?')
      ][k]);
  });

  booking('coding','Coding · Trace the first build',['Predict','Lower limit','Upper limit','Run the branch','Compare'],(k,s)=>{
    const n=Number(s.n||5), a=n>=1,b=n<6, actual=decision(n,5), expected=decision(n);
    return pair(code('IF (Seats >= 1) AND (Seats < 6) THEN\n    OUTPUT "Accept"\nELSE\n    OUTPUT "Reject"\nENDIF',
      [[],0,0,a&&b?1:3,0][k])+seatsPick(n)+readout('Program output',k<3?'—':actual),
      tag('First attempt · pseudocode')+
      lead('Coding translates the design into program instructions. The manager allows 1 to 6, including 6.')+
      (k>0?readout(`${n} ≥ 1`,yes(a)):'')+(k>1?readout(`${n} &lt; 6`,yes(b)):'')+
      [ask('Predict what the manager expects. Then read line 1 exactly as written.'),
       ask('Now evaluate the second comparison. Is equality allowed by this operator?'),
       ask('AND needs two true results. Which OUTPUT line runs?'),
       ask('Now compare the actual message with the agreed rule.'),
       readout('Expected',expected)+note(actual===expected?'This case matches. Switch between 5 and 6 to check whether the upper endpoint works.':'6 is allowed. The strict comparison excludes it. Which operator would include it?')
      ][k]);
  });

  booking('testing','Testing · Find the first mismatch',['Set expectations','Test 0 and 1','Test 6','Test 7','Repair','Retest'],(k,s)=>{
    const limit=Number(s.limit||6), fixed=k>=4;
    const rows=[0,1,limit,limit+1].map((n,i)=>{
      const expected=decision(n,limit), actual=decision(n,limit-(fixed?0:1));
      const run=k===5||(!fixed&&k>=[1,1,2,3][i]), ok=actual===expected;
      return [n,expected,run?actual:'—',run?hit(ok?'Pass':'Fail',!ok):'—'];
    });
    return pair(tag('Test log · '+(fixed?'repaired build':'first build'))+
      table(['Seats','Expected','Actual','Check'],rows)+choose('limit',limit,[4,6,8],'Maximum')+
      note('Changing the maximum changes the requirement and both builds together.'),
      lead(`Allow 1 to ${limit} inclusive. Predict from the rule, then compare with the program.`)+
      code(`(Seats >= 1) AND (Seats ${fixed?'<=':'<'} ${limit})`,0)+
      [ask('Which input distinguishes &lt; from ≤?'),
       note('0 fails the lower test. 1 meets both conditions. Can two passing tests prove the program is correct?'),
       lead(`${limit} is allowed, but ${limit} &lt; ${limit} is false. The program rejects the valid maximum.`),
       ask(`${limit+1} is correctly rejected. How can we fix the maximum without accepting ${limit+1}?`),
       lead('Use &lt;= to include equality. Start a fresh test log and keep the same expected answers.'),
       lead('All four tests pass. Retesting the failed case checks the fix. Repeating the others checks for side effects.')
      ][k]);
  });

  booking('maintenance','Maintenance · Compare two releases',['Read the change','Check the old release','Run the update','Check both limits'],(k,s)=>{
    const n=Number(s.n||7),old=decision(n),updated=decision(n,8);
    return pair(tag('Released · 1 to 6')+axis(n,6,12)+tag('New policy · 1 to 8')+axis(n,8,12)+
      seatsPick(n,[0,1,6,7,8,9]),
      lead('The repaired program is in use. The cinema raises the maximum from 6 to 8. The minimum stays at 1.')+
      table(['Version','Same request','Output'],[['Released',n,k?old:'—'],['Updated',n,k>1?hit(updated,old!==updated):'—']])+
      [ask('Which counts now need a different answer? Compare the green intervals.'),
       ask('Was the released program wrong under the original agreement? Predict the updated result.'),
       lead(old===updated?'This input keeps the same result. Try 7 and 8.':'This request was correctly rejected before. The cinema has changed the rule.'),
       note('Maintenance changes delivered software. Revise the form, validation, help and expected test results. Retest 0, 1, 6, 7, 8 and 9.')
      ][k]);
  });

  const stages=['Analysis','Design','Coding','Testing','Maintenance'];
  booking('evidence','Development stages · A reminder service',['Interview','File layout','Routine','Message log','New service'],(k,s)=>{
    const show=s.show||'19:30', reminder=show==='19:30'?'18:30':'13:00';
    const artifacts=[
      memo('Interview · box office','“We need an email reminder exactly one hour before the film. Use the customer’s booking address.”'),
      table(['Field','Type','Example'],[['Address','STRING','lee@example.org'],['ShowTime','STRING',show],['Sent','BOOLEAN','FALSE']]),
      code('IF NOT Sent THEN\n    IF MinutesLeft = 60 THEN\n        CALL Mail(Address, ShowTime)\n        Sent ← TRUE\n    ENDIF\nENDIF',2),
      memo('Inbox · lee@example.org',`<b>Atlas · sent at ${reminder}</b>Your film begins at ${show}.`),
      code('IF NOT Sent THEN\n    IF MinutesLeft = 60 THEN\n        CALL NewMail(Address, ShowTime)\n        Sent ← TRUE\n    ENDIF\nENDIF',2)
    ];
    return pair(tag('Film at '+show)+artifacts[k]+pick('show',show,{'14:00':'14:00','19:30':'19:30'},'Show time',null),
      [lead('The cinema now wants reminders. Staff tell us when and where the message should go.'),
       lead('The developer specifies stored fields. ShowTime holds a 24-hour time. Sent records whether this booking has a reminder.'),
       lead('The scheduler checks once per minute. MinutesLeft counts down to the film. The mail routine sends the time to the address.'),
       lead(`One hour before ${show} is ${reminder}. Compare the inbox with the agreed time and address.`),
       lead('After launch the supplier retires Mail. Line 3 now calls NewMail. Repeat the inbox test before deploying it.')
      ][k]+readout('Stage',stages[k])+
      [ask('What evidence would show this requirement is met?'),
       ask('Which field prevents sending a reminder twice?'),
       ask('If Sent is already TRUE, does line 3 run?'),
       ask('The timing matches. How would you check for duplicate messages?'),
       ask('The team is editing code again. Why is this work also maintenance?')
      ][k]);
  });

  const actions=[
    ['Trace a loop by hand and compare its output with the expected answer.',3,'The trace checks behaviour.'],
    ['Interview staff to agree the largest permitted group.',0,'Staff define a requirement.'],
    ['Update the released app for replacement scanners.',4,'The running system needs a change.'],
    ['Sketch the input screen and position its warnings.',1,'A layout plans the interface.'],
    ['Translate the approved algorithm into a program and compile it.',2,'The developer implements the design.']
  ];
  booking('match','Development stages · Identify the work',['Action 1','Action 2','Action 3','Action 4','Action 5','Check stages'],(k,s)=>{
    const result=k===5;
    const selected=actions.map((_,i)=>s['action'+i]);
    const correct=actions.filter((a,i)=>Number(selected[i])===a[1]).length;
    const rows=actions.map(([_,answer],i)=>[i+1,hit(stages[selected[i]]||'—',i===k),result?hit(stages[answer],answer!==Number(selected[i])):'—']);
    return pair(table(['Job','Your choice','Check'],rows), result?
      tag(selected.some(Boolean)?`${correct} / 5 correct · ${selected.filter(Boolean).length} attempted`:'Check your paper answers')+
      actions.map(([_,answer,why],i)=>note(`<b>${i+1} · ${stages[answer]}</b> · ${why}`)).join(''):
      tag('Job '+(k+1)+' of 5')+lead(actions[k][0])+ask('Which stage best describes this work?')+
      pick('action'+k,s['action'+k],{...stages},'Stage',null)+
      note('Select a stage, then take the next step. You can also answer on paper. Check all five at the end.'));
  });

  // The same six columns always represent six illustrative weeks, including parallel tasks.
  const plans={
    Waterfall:[['Agree rules',1,1],['Design',2,2],['Code',3,5],['Test',6,6]],
    Iterative:[['Version 1',1,2],['Version 2',3,4],['Version 3',5,6]],
    RAD:[['Prototype',1,1],['User trials',1,3],['Build',2,5],['Test',4,6]]
  };
  const reviews={Waterfall:[6],Iterative:[2,4,6],RAD:[1,2,3]};
  function plan(model,week,redo=false) {
    const jobs=plans[model], y=60+jobs.length*43;
    const x=w=>160+(w-1)*56;
    let body=txt(2,27,'Week',21,'#4a655b','start');
    for(let i=1;i<=6;++i) {
      body+=rect(x(i),38,52,y-2,5,i===week?'#ffe3a9':'#e5eee5')+txt(x(i)+26,27,i);
    }
    jobs.forEach(([name,a,b],i)=>{
      const done=Math.max(0,Math.min(week,b)-a+1);
      body+=txt(2,69+i*43,name,21,'#17473f','start')+
        rect(x(a)+3,48+i*43,(b-a+1)*56-10,25,5,'#b2c8bd');
      if(done)body+=rect(x(a)+3,48+i*43,done*56-10,25,5,redo?'#aa4b26':'#166d61');
    });
    body+=txt(2,y+18,'Staff trial',21,'#17473f','start');
    for(const w of reviews[model])body+=`<path d="M${x(w)+26} ${y-9}l15 18-15 18-15-18Z" fill="${w<=week?'#a44824':'#fffef9'}" stroke="#a44824" stroke-width="2.5"/>`;
    return picture(y+43,`${model} schedule through week ${week}. Staff trials in week ${reviews[model].join(', ')}.`,body);
  }
  demo('waterfall','Waterfall · Follow one approved specification',['Week 1','Week 2','Week 5','Week 6','Assess the impact'],(k,s)=>{
    const limit=Number(s.limit||8),late=limit!==6;
    return pair(tag('Six-week plan · original limit 6')+plan('Waterfall',[1,2,5,6,6][k],k===4&&late)+
      note('Bars show work over time. Diamonds mark staff trials.'+(k===4&&late?' Rust bars need review.':'')),
      [lead('Start the cinema project again. In waterfall, each stage is completed and approved before the next begins.')+
       memo('Signed specification','Accept whole numbers from 1 to 6 inclusive.')+ask('When will staff first try a working version in this plan?'),
       lead('The approved specification guides the design. The next team can check the design against a fixed document.')+
       readout('Form prompt','Choose 1 to 6')+ask('Which maximum should the code use?'),
       code('Valid ← Seats >= 1 AND Seats <= 6',0)+lead('Three weeks of coding use the signed design. A competing cinema can already show its app.')+
       ask('How could waiting until week 6 cost us customers?'),
       lead('In week 6 staff try the build for the first time. They confirm the maximum they now need.')+
       choose('limit',limit,[6,8],'Staff request')+ask('What must we revisit if the approved limit changes?'),
       choose('limit',limit,[6,8],'Staff request')+
       table(['Agreed work','Original','Now'],[['Maximum',6,limit],['Screen','1–6','1–'+limit],['Code','≤ 6','≤ '+limit],['Test 7','Reject',decision(7,limit)]])+
       note(late?'Reopen the agreement, redesign the form, edit the code and retest. A late change can delay release.':'The signed stages still agree. Stable rules make progress easier to plan and review.')
      ][k]);
  });

  const message=(n,v)=>decision(n)==='Accept'?'Accepted':v===1?'Rejected':v===2?'Choose 1 to 6 seats.':'Choose 1 to 6 seats. Try again.';
  demo('iterations','Iterative development · Revise a working version',['Version 1','Feedback','Version 2','Retest','Version 3'],(k,s)=>{
    const v=k<2?1:k<4?2:3, n=Number(s.n||7);
    return pair(tag('Six-week plan · fixed limit 6')+plan('Iterative',2*v)+
      note('Each bar includes building and testing. Staff try each working version at the diamond.'),
      choose('n',n,[0,1,6,7],'Seats')+readout('Version 1',message(n,1))+
      (v>1?readout('Version 2',message(n,2)):'')+(v>2?readout('Version 3',message(n,3)):'')+
      [lead('Restart at week 1. The first working version is ready in week 2. A customer requests 7 seats and leaves after seeing the message.')+ask('Try 7. What information would help this customer?'),
       memo('Week 2 · staff','“Rejected gives no clue about how to finish booking.”')+ask('What should we change while keeping the policy fixed?'),
       lead('The team revises the message using staff feedback. Try 6 and 7 again.')+ask('Which output changes? Which decision must stay the same?'),
       lead('Retesting costs time. It checks that 6 still passes and 7 gets guidance. Staff ask for a way to enter another quantity.')+
       note('Running the same test twice does not create a revised version.'),
       lead('Version 3 adds a retry after rejection. Try 7 and then 6. Each cycle uses feedback to choose what to build, test and review next.')
      ][k]);
  });

  const picker=n=>`<div class="lc12-picker"><span>Seats</span>
    <button aria-label="Remove one seat" data-pick="n" data-value="${n-1}" ${n<=1?'disabled':''}>−</button>
    <samp>${n}</samp><button aria-label="Add one seat" data-pick="n" data-value="${n+1}" ${n>=6?'disabled':''}>+</button></div>`;
  demo('rad-choice','Rapid application development (RAD)',['Prototype','Staff trial','Reuse a control','Review','Before release'],(k,s)=>{
    const n=Number(s.n||3), staff=s.staff!=='no', changed=k>=2&&staff;
    return pair(tag('Six-week plan · fixed limit 6')+plan('RAD',[1,1,2,3,6][k])+
      note('Diamonds mark planned staff trials. Building and testing overlap.'),
      memo('Atlas · trial screen',changed?picker(n):'<div class="lc12-picker"><span>Seats</span><samp>3 │</samp></div>')+
      note('A prototype is an early model to try. No booking is saved.')+
      (k>0?pick('staff',staff?'yes':'no',{yes:'Available',no:'Absent'},'Staff',null):'')+
      (!staff&&k?lead('Nobody can try the layout this week. A fast build may still miss the needs of the box office.')+ask('Which decision must wait for user feedback?'):
        [lead('RAD uses quick prototypes, frequent feedback and ready-made components. The cinema has touch screens.')+
         ask('What can staff learn from this model in week 1?'),
         lead('Staff say “Typing on the touch screen is awkward.”')+ask('How could a ready-made number selector help?'),
         lead('The team reuses a selector. Tap + or −. Staff can try it without waiting for a new control to be written.')+ask('Can the control go below 1 or above 6?'),
         lead('Staff repeat the task. The selector changes one seat per tap and stops at both limits. Frequent trials refine the layout early.')+
         ask('Does this prove the booking program rejects 7?'),
         lead('Test the finished validator with 0, 1, 6 and 7. Connect it to the screen, document the controls and test the complete booking.')
        ][k]));
  });

  const cases=[
    ['Clinic','A clinic has signed off fixed report rules. It requires approval of every stage.','Waterfall','Each approved document guides the next stage. A late change would reopen earlier work.'],
    ['Shop','A shop needs a working catalogue early. Staff can review a revised version every fortnight.','Iterative','Each working version reveals requirements for the next. Budget time to test each revision.'],
    ['Kiosk','A kiosk layout is uncertain. Staff are available daily and a ready-made selector is available.','RAD','Reuse the control in an early prototype. Frequent trials can settle the layout quickly.']
  ];
  booking('compare','Development models · Justify a choice',['Compare trials','Choose','Explain','Check the risk'],(k,s)=>{
    const row=cases[Number(s.project||0)], key='model'+(s.project||0),chosen=s[key],model=chosen||row[2];
    const controls=pick('project',s.project||'0',Object.fromEntries(cases.map((c,i)=>[i,c[0]])),'Project',null);
    return pair(controls+lead(row[1])+
      (k?pick(key,chosen,{Waterfall:'Waterfall',Iterative:'Iterative',RAD:'RAD'},'Your choice',null):'')+
      (k<2?ask('Choose a model. Which detail in the brief supports it?'):
       tag('One suitable choice · '+row[2])+lead(row[3])+
       (chosen&&chosen!==row[2]?note('For your alternative, explain how it would meet the same constraint.') : '')),
      k===0?tag('Cinema plans · six weeks')+table(['Model','Staff trial weeks','What they try'],[
        ['Waterfall','6','Complete build'],['Iterative','2, 4, 6','Working versions'],['RAD','1, 2, 3','Early prototypes']])+
        note('These are example dates. The models specify ways to organise work.'):
      tag(model+' · cinema example')+plan(model,6)+
      note(k<3?'Use the trial dates to explain when a change could be requested.':
        {Waterfall:'A rival may reach users first if a working build arrives late.',Iterative:'Repeated revisions can expand the work. Agree the goal of each cycle.',RAD:'If staff miss the trials, the team may build an unsuitable interface.'}[model]));
  });

  // The same saved reference travels from the test bench to a real cinema.
  function device(width,fixed) {
    const small=width===320,wrap=fixed&&small;
    const output=small&&!fixed?'Confirmed · B…':'Confirmed · B0173';
    const frame=small?
      rect(124,4,252,248,22,'#143c36')+rect(134,29,232,204,13,'#e1eed9')+
      rect(219,14,62,5,3,'#becfc3')+rect(223,239,54,5,3,'#becfc3'):
      rect(9,4,482,213,13,'#143c36')+rect(20,15,460,186,5,'#e1eed9')+
      '<path d="M215 216h70v22h46v12H169v-12h46Z"/>';
    return picture(258,`${width} pixel display showing ${output}`,
      frame+txt(250,69,'ATLAS CINEMA',22)+rect(small?154:62,86,small?192:376,2,1,'#6f9981')+
      txt(250,137,wrap?'Confirmed':output,small?24:28)+(wrap?txt(250,174,'B0173',25):''));
  }
  demo('alpha-beta','Alpha, beta and acceptance testing',['Set the requirement','Development site','Real cinema','Fix and retest','Customer decision','Compare purposes','Check a second use'],(k,s)=>{
    const narrow=k!==1&&Number(s.width||320)===320,width=narrow?320:1024,fixed=s.fix!=='no'&&k>=3;
    const pass=fixed||!narrow;
    const controls=k<=1?'':pick('width',String(width),{'320':'320 px','1024':'1024 px'},'Screen',null);
    return pair((k===6?table(['Attempt','Code','Discount','Afterwards'],[['1','A9','Apply','Used'],['2','A9','Refuse','Used']]):
      k===5?table(['Stage','Who','Purpose'],[
      ['Alpha','Internal testers','Reproduce faults'],
      ['Beta','Selected users','Report real use'],
      ['Acceptance','Customer','Decide on sign-off']]):
      tag('Saved reference · B0173')+(k===0?
        memo('Customer agreement','“Display the complete booking reference on our 320 px and 1024 px screens. Customers need it to collect tickets.”'):
        device(width,fixed))+(k===1?note('Test bench · 1024 pixels wide'):controls)),
      [lead('The cinema is trialling a booking app. The screen width is measured in pixels (px).')+
       ask('Would one successful test at 1024 px prove the reference can be read on both screens?'),
       tag('Alpha testing')+lead('At the development site, internal testers repeat a booking under controlled conditions. The wide display shows every character.')+
       ask('What might happen on the cinema’s narrower screen?'),
       tag('Beta testing')+lead('Selected users try the trial version at their own cinemas and report problems on real equipment.')+
       ask(narrow?'Which part of B0173 is missing? Record the screen width so the developer can repeat the fault.':'The full reference fits. Try the cinema’s 320 px screen.'),
       tag('Repeat the reported booking')+pick('fix',fixed?'yes':'no',{no:'Trial',yes:'Wrap the text'},'Build',null)+
       lead(pass?'The reference matches the saved value here. Compare both widths.':'The narrow view loses the digits. Wrap the text onto a new line.')+
       ask('Who decides if the delivered system meets the agreement?'),
       tag('Acceptance testing')+pick('fix',fixed?'yes':'no',{no:'Trial',yes:'Repaired'},'Build',null)+
       lead('The customer checks the completed system against agreed requirements before sign-off.')+
       readout('320 px / 1024 px',fixed?'Pass / Pass':'Fail / Pass')+
       note(fixed?'Both results meet this display requirement. Check all other agreed criteria before accepting.':'Record the failure, request a correction and repeat both tests before sign-off.'),
       tag('One report, three decisions')+
       lead('Developers reproduce the problem under controlled conditions. A real user supplies evidence about a particular device. The customer checks compliance.')+
       ask('The cinema also requires a voucher to give a discount only once. How would the customer test this?'),
       tag('Single-use voucher · A9')+
       lead('Start with one unused code. Try it twice without resetting the saved status. Expect one discount, then none.')+
       note('Checking both results against the agreement helps the customer decide whether to accept the system.')
      ][k]);
  });

  function printer(mode,after) {
    const blocked=mode==='driver'&&!after, cost=mode==='fault'&&!after?'35.00':'37.50';
    const slip=blocked?'':rect(139,157,222,127,2,'#fff5ce')+
      txt(250,186,'ATLAS · 3 SEATS',18)+txt(250,220,cost,30)+
      Array.from({length:37},(_,i)=>rect(158+i*5,235,1+(i*i%4),30,0,'#103d38')).join('');
    const message=blocked?'DRIVER ERROR':mode==='speed'?'10 JOBS · '+(after?'5':'10')+' s':'PRINTED';
    return picture(293,blocked?'Printer cannot connect using the old driver.':`Ticket for 3 seats. Price ${cost}. ${message}`,
      rect(123,7,254,96,8,'#a1b6aa')+rect(136,15,228,88,5,'#e1e9da')+
      rect(45,69,410,132,22,'#17473f')+rect(45,42,410,137,22,'#397569')+
      rect(80,75,255,42,6,'#102f2e')+txt(207,104,message,21,blocked?'#ffbf87':'#e6efa7')+
      `<circle cx="396" cy="95" r="15" fill="${blocked?'#ffc27c':'#cee285'}"/>`+
      rect(110,145,280,20,10,'#102f2e')+slip);
  }
  demo('maintenance-need','Corrective, adaptive and perfective maintenance',['Original agreement','Correct a fault','Change of equipment','Improve speed','Compare causes'],(k,s)=>{
    const mode=['fault','fault','driver','speed'][k],after=k>0&&s[mode]==='yes';
    const scenario=k===4?table(['Trigger','Change','Type'],[
      ['Wrong total','Fix calculation','Corrective'],['New printer','Update driver','Adaptive'],['Speed request','Shorten queue','Perfective']]):
      tag('Cinema printer · after delivery')+printer(mode,after)+
      (k?pick(mode,after?'yes':'no',{no:'Before',yes:'After'},'Amendment',null):'');
    return pair(scenario,[
      lead('A group ticket must show the total. Three seats cost 12.50 each. Staff report a problem with this printout.')+
      ask('What total did the cinema agree to? Compare 3 × 12.50 with the ticket. Why change a program already in use?'),
      tag('Corrective maintenance')+lead('The correct price is 37.50. A faulty calculation printed 35.00. Repair it to meet the original agreement.')+
      ask('Compare Before and After. Which quantity and unit price should the tester keep fixed?'),
      tag('Adaptive maintenance')+lead('The cinema replaces a working printer. Its new model needs a different driver, the software that communicates with the printer.')+
      ask('Compare the old and new drivers. What changed outside the booking program?'),
      tag('Perfective maintenance')+lead('Ten identical jobs already meet the 12-second target. Staff request faster printing. The developer improves the queue.')+
      ask('Compare Before and After. How many seconds are saved? Why was the old speed acceptable?'),
      lead('Classify the reason for changing the delivered system. The same printer can need all three kinds of work.')+
      note('If the batch had taken 15 seconds against an existing 12-second target, it would have missed the requirement. Restoring compliance would be corrective.')
    ][k]);
  });

  demo('maintenance-need--experiment','Maintenance · Trace a changed requirement',['New agreement','Edit the form','Edit validation','Revise tests','Check the release'],(k,s)=>{
    const n=Number(s.n||7),f=k>=1?8:6,c=k>=2?8:6,t=k>=3?8:6;
    const actual=decision(n,c),expected=decision(n,t),required=decision(n,8),ok=actual===expected;
    return pair(choose('n',n,[0,1,6,7,8,9],'Seats')+
      memo('Booking form · maximum '+f,`<div class="lc12-picker"><span>Seats</span><samp>${n}</samp></div>`)+
      code(`Valid ← Seats >= 1 AND Seats <= ${c}`,k===2?0:[])+
      table(['Input','Test expects','Code gives','Log'],[[n,expected,actual,hit(ok?'Pass':'Fail',!ok)]]),
      lead('A larger event now allows 1 to 8 seats. The old maximum was 6. Tests call the validator directly, bypassing the form.')+
      readout('New rule for '+n,required)+
      [ask('The old test passes. Does the program meet the new rule? Check 7.'),
       lead(actual!==required?'The screen allows this request. The validator still rejects it. The old test also expects rejection.':'This result agrees by chance. Try 7 to expose the outdated code.'),
       lead(ok?'This case keeps the old answer. Try 7 or 8.':'The program now meets the new rule. The test log says Fail because its expected answer is stale.'),
       lead('Update expectations from the new agreement. Both 7 and 8 must pass validation. Repeat tests at 0, 1, 6 and 9.'),
       readout('Form and validator',actual)+note('Run the whole booking path. Confirm that the design, help text and test plan now agree with the form and code. Open the lab to change the maximum.')
      ][k]);
  });

  demo('maintenance-need--cause','Maintenance · What triggered the change?',['Same code','Check the old agreement','Compare receipts','Classify both'],(k,s)=>{
    const fee=Number(s.fee||100),old=money(fee*.05),now=money(fee*.08);
    return pair(choose('fee',fee,[50,100,200],'Fee')+
      code('Tax ← Fee * 0.05',k<2?0:[])+readout('Old tax',old)+
      code('Tax ← Fee * 0.08',k>=2?0:[])+readout('New tax',now),
      lead('Two cinemas must now charge 8% tax. Both change exactly the same line.')+
      (k===0?ask('Can the edit alone tell us the type of maintenance? What evidence is missing?'):
      table(['Cinema','Old rule','Old tax due','Old code'],[['A','8%',now,k>=2?hit('Wrong'):'?'],['B','5%',old,k>=2?'Correct':'?']])+
      [null,ask('The law changed today for cinema B. Which program failed its original requirement?'),
       ask('A always required 8%. B used the legal rate at the time. Give each change a name and reason.'),
       lead('A is corrective. It fixes an existing fault. B is adaptive. A new external rule made the correct program obsolete.')
      ][k]));
  });

  // Optional worked examples retain the same bookmarked questions as the main course.
  demo('waterfall--worked','Waterfall · A discount discovered late',['Final testing','Agree eligibility','Change the algorithm','Retest'],(k,s)=>{
    const count=Number(s.count||4),school=s.group!=='other',eligible=school&&count>=4;
    const fee=count*12.5,due=eligible?fee*.9:fee;
    return pair(pick('group',school?'school':'other',{school:'School',other:'Other'},'Booking',null)+
      choose('count',count,[3,4,5],'Seats')+
      memo('Receipt · original build',readout(`${count} × 12.50`,money(fee)))+
      (k>=2?memo('Revised build',readout('Discount',money(fee-due))+readout('Amount due',money(due))):''),
      [lead('During final testing, staff reveal a 10% school-group discount. The approved design charges every seat at 12.50.')+
       ask('Which groups qualify? What must we agree before revising the calculation?'),
       lead('Staff confirm the discount applies to school bookings of at least four seats. Record school status as a new input.')+
       ask('Try three seats, then four. What fraction of the full fee should a qualifying school pay?'),
       code('Fee ← Seats * 12.50\nIF School AND Seats >= 4 THEN\n    Fee ← Fee * 0.90\nENDIF',eligible?2:1)+
       note('A 10% discount leaves 90% to pay. The amended design and implementation both need the new condition.'),
       table(['Case','Seats','Expected'],[['School',3,'37.50'],['School',4,'45.00'],['Other',4,'50.00']])+
       lead('Later work relied on the agreed rule. A late discovery reopens the specification, design, code and tests, so release may slip.')
      ][k]);
  });

  demo('iterations--worked','Iterative development · Choose the next change',['Find the obstacle','Try a change','Check decisions','Review with users'],(k,s)=>{
    const choice=s.idea||'guide',n=Number(s.n||7),guide=choice==='guide';
    const proposal={guide:'Guide',report:'Report',theme:'Colour'};
    return pair(choose('n',n,[0,1,3,6,7],'Seats')+
      readout('Version 1',message(n,1))+
      (k?pick('idea',choice,proposal,'Revision',null)+
        `<div class="${choice==='theme'?'lc12-theme':''}">${readout('Version 2',message(n,guide?2:1))}</div>`+
        (choice==='report'?note('A new report counts rejected requests for staff.'): ''):''),
      [lead('The limit is 1 to 6. Customers saw “Rejected” for 7 and left. They did not know what to enter next.')+
       ask('Would guidance, a staff report or a new colour theme address their problem?'),
       lead(guide?'The new message tells the customer what to try.':'The customer still cannot see the permitted range. Try Guide.')+
       ask('Should the revised version change the decision at 6?'),
       table(['Input','Expected decision','Guidance needed'],[['0, 7','Reject','Yes'],['1, 3, 6','Accept','No']])+
       note('Retest inputs on both paths. A successful iteration preserves working behaviour.'),
       lead('Ask users to correct 7 and complete the booking. Record whether they succeed without help.')+
       ask('What evidence would justify another revision?')
      ][k]);
  });

  demo('rad-choice--explain','RAD · What fits in a two-week time box?',['Set the deadline','Run parallel work','Try the prototype','Integrate'],(k,s)=>{
    const staff=s.staff!=='no', agreed=s.agreed!=='no';
    const jobs=[['Booking form',0,3],['Sales report',agreed?0:3,agreed?3:6],['Staff trials',1,3],['Join and test',agreed?3:6,agreed?4:7]];
    let chart=txt(193,25,'Week 1')+txt(287,25,'Week 2')+txt(412,25,'Later');
    jobs.forEach(([name,start,end],i)=>{
      const y=56+i*42;
      chart+=txt(1,y+9,name,19,'#17473f','start')+rect(145,y-13,329,24,3,'#e4ebe1')+
        rect(145+47*start,y-13,(end-start)*47,24,3,i===2&&!staff?'#a94324':i===3?'#c59127':'#206c62');
    });
    chart+='<path d="M333 34V228" stroke="#aa4526" stroke-width="3" stroke-dasharray="5 4"/>'+txt(333,251,'Deadline',21,'#aa4526');
    return pair(picture(260,'Proposed two-week schedule for a form and report. The vertical line is the deadline.',chart)+
      (k?pick('agreed',agreed?'yes':'no',{yes:'Agreed',no:'Undecided'},'Shared fields',null):'')+
      (k>=2?pick('staff',staff?'yes':'no',{yes:'Available',no:'Absent'},'Staff',null):''),
      [lead('A time box is a fixed development period. The cinema needs a working trial in two weeks. Reuse a form and build its sales report separately.')+
       ask('Which activities overlap? Where does the plan reserve time for testing them together?'),
       lead(agreed?'Both teams know the fields the form passes to the report. They can work in parallel.':'The report team waits for the form to define its fields. Joint testing misses the deadline.')+
       ask('Why does agreeing how the modules communicate matter?'),
       lead(staff?'Staff try the picker in week 1 and test the revised control in week 2.':'The planned trials in red cannot take place. Feedback is missing even with a prototype.')+
       ask('Does a short deadline alone make RAD suitable?'),
       lead(!agreed?'The report is late. The two parts cannot be tested together in time.':!staff?'Both parts can be joined, but staff still need to check the layout.':'Connect the modules. Enter three tickets in the form and check the report total rises by three.')+
       note('Allow for user review, integration, documentation and testing before release.')
      ][k]);
  });

  demo('alpha-beta--worked','Beta testing · Reproduce a clipped reference',['Read the report','Record conditions','Reproduce','Retest'],(k,s)=>{
    const width=Number(s.width||320),repair=k===3;
    return pair((k===0?memo('School booking desk · trial 2','“After I confirm, the end of the booking reference disappears.”'):
       device(width,repair)+choose('width',width,[320,1024],'Width in pixels'))+
       readout('Saved reference','B0173'),
       [ask('What must the developer know to reproduce the problem?'),
        lead('Record trial 2, the browser and version, the screen width and the steps. Here the school uses Browser A version 4 at 320 px.')+
        note('Open booking B0173 and choose Confirm. Expect every character of the saved reference.'),
        lead(width===320?'At 320 px the digits 0173 are hidden.':'At 1024 px the complete reference fits.')+
        ask('Keep the booking and browser fixed. Change only the width. What would wrapping the text achieve?'),
        lead('At 320 px the reference moves to another line. At 1024 px it stays on one line. Both must show B0173.')+
        ask('Repeat the check at each width. Which evidence would you send back to the school?')
       ][k]);
  });

  demo('acceptance--explain','Acceptance testing · Check the signed requirements',['Read the agreement','Try the limits','Check the price','Decide'],(k,s)=>{
    const fixed=s.build==='repair';
    return pair(pick('build',fixed?'repair':'trial',{trial:'Delivered',repair:'Repaired'},'Build',null)+
      table(['Case','Agreed','Observed'],[
        ['1 seat','Accept',k?'Accept':'—'],['6 seats','Accept',k?hit(fixed?'Accept':'Reject',!fixed):'—'],
        ['0 and 7','Guide user',k?'Guide user':'—'],['3 × 12.50','37.50',k>=2?'37.50':'—']]),
      [lead('The customer requires acceptance of all whole counts from 1 to 6, guidance outside the range and the correct price.')+
       ask('Which results should the customer record before deciding whether to accept the delivery?'),
       lead(fixed?'Both endpoints now pass. Invalid counts show the allowed range.':'Six is valid. Record that the delivered system rejects it, even though the other boundary tests pass.')+
       ask('What charge must three seats at 12.50 display?'),
       readout('Charge','37.50')+ask('Can a correct charge compensate for any unmet requirement?'),
       lead(fixed?'These checks pass. Complete the customer’s checklist before sign-off.':'Defer sign-off. Request a correction and repeat the tests on the repaired build.')+
       note('Acceptance describes the customer’s decision. These cases also use black-box testing because they come from the specification.')
      ][k]);
  });
}
if(typeof module!=='undefined'&&module.exports)module.exports=registerLifecycle;
else registerLifecycle(window.S12);
