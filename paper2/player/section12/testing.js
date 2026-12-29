function registerTesting(api) {
  'use strict';
  const {walk,pick,table,split,tag,code,lead,ask,note,hit,esc}=api;
  const demo=(id,...args)=>walk('develop-'+id,...args);
  const pair=(a,b)=>split(a,b,'t12');
  const range=n=>Array.from({length:n},(_,i)=>i);
  const decision=ok=>ok?'Accept':'Reject';
  const seats=(n,lo=1,hi=6)=>n>=lo&&n<=hi;
  const result=ok=>ok?'<b class="t12-ok">Pass</b>':'<b class="t12-bad">Fail</b>';
  const show=(v,on,em=false)=>on?hit(v,em):'—';
  const small=(headers,rows)=>table(headers,rows,'t12-small');
  const graphic=(w,h,alt,inside)=>`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(alt)}" class="t12-art" xmlns="http://www.w3.org/2000/svg">${inside}</svg>`;
  const text=(x,y,label,colour='#154c3e',size=21,anchor='middle')=>`<text x="${x}" y="${y}" font-family="system-ui, sans-serif" text-anchor="${anchor}" font-size="${size}" font-weight="600" fill="${colour}">${esc(label)}</text>`;
  const queue=(arr,i,stop=arr.length-1)=>`<div class="t12-queue" aria-label="Input queue">${arr.map((v,j)=>`<b class="${j===i?'now':j<i?'read':j>stop&&i>=stop?'left':''}">${v}</b>`).join('')}</div>`;
  const resetSource=n=>`FOR I ← 1 TO ${n}
  Total ← 0
  INPUT Seats
  Total ← Total + Seats
NEXT I
OUTPUT Total`;

  demo('manual-review','Dry runs and walkthroughs',
    ['Expected sum','Reviewer’s question','Initialise','Read first','Add first','Next pass','Read second','Add second','Output'],(k,s)=>{
      const [a,b]=s.order==='reverse'?[3,2]:[2,3];
      const rows=[
        ['1 · Reset', '—',0,0],['1 · Input',a,0,0],['1 · Add',a,a,a],
        ['2 · Reset¹',a,0,a],['2 · Input',b,0,a],['2 · Add',b,b,a+b],['Output','—',b,a+b]
      ];
      return pair(
        pick('order',s.order||'usual',{usual:'2, 3',reverse:'3, 2'},'Seat requests')+
        lead('Dry-run the code by hand. Record each change. We need the sum of both requests.')+
        code(resetSource(2),[[],1,1,2,3,1,2,3,5][k])+
        (k?note('Walkthrough · The author explains the loop. A reviewer asks, “Move line 2 before FOR?”'):ask('Predict the required total. What will the program print?')),
        tag(k?'Compare Total':'Trace on paper')+
        (k?note('Written resets Total on each pass. Revised resets it once before FOR.'):note('Trace I, Seats and Total. On the next pass check what happens to the previous sum.'))+
        small(['Pass · Action','Seats','Written','Revised'],rows.map((row,i)=>row.map((v,j)=>j?show(v,k>=i+2,k===i+2&&j>1):hit(k<1&&i===3?'2 · Start':v,k===i+2))))+
        (k===8?ask(`Required ${a+b}. The reset lost ${a}, leaving just ${b}. Move line 2 before FOR.`):k===7?ask('Which sum includes both requests?'):k>=5?ask(`¹ Why does Revised keep ${a}?`):k?note('¹ On pass 2 the revised version skips the reset.'):''));
    });

  demo('manual-review--paths','Black-box and white-box testing',
    ['Use the rule','Predict two cases','Run 3','Run 7','Inspect paths','Predict a probe','Run the probe'],(k,s)=>{
      const n=Number(s.probe||6), cases=[3,7,n].slice(0,k>=4?3:2);
      const branch=v=>v>=1&&v<6;
      const src=`IF Seats >= 1 AND Seats < 6 THEN
  OUTPUT "Accept"
ELSE
  OUTPUT "Reject"
ENDIF`;
      return pair(
        tag('Black-box · use the specification')+
        lead('Accept 1 to 6 whole seats inclusive. Choose tests and predict the outputs without seeing the code.')+
        table(['Seats','Expected','Actual','Result'],cases.map((v,i)=>{
          const run=k>=[2,3,6][i];
          return [hit(v,k===[2,3,6][i]),show(decision(seats(v)),k>=(i===2?5:1)),show(decision(branch(v)),run),run?result(branch(v)===seats(v)):'—'];
        }))+
        (k>=4?pick('probe',n,{0:0,1:1,3:3,6:6,7:7},'Third input',4):note('3 is a typical request. 7 is the first whole number above the limit.')),
        k<4?tag('No code needed yet')+ask(['What messages should 3 and 7 produce?','Run the two cases separately. Keep both predictions fixed.','Does checking a normal request tell us how a refusal works?','Both passed. Which valid request still needs checking?'][k]):
        tag('White-box · inspect the code')+code(src,k===6?[0,branch(n)?1:3]:[1,3])+
        note('Choose inputs to exercise branches. Here 3 takes TRUE and 7 takes FALSE. Both branches ran (2 of 2).')+
        ask(k<6?'Does covering both branches prove the limit is correct? Try the largest allowed request.':n===6?'6 is valid but 6 &lt; 6 is false. The code needs Seats &lt;= 6.':`${n} passes. Can the strict comparison still exclude a valid request?`));
    });

  demo('manual-review--stub','Testing a caller with a stub',
    ['Missing function','Bind N','Return','Take branch','Try opposite','Check evidence'],(k,s)=>{
      const n=Number(s.n||0),r=s.reply!=='no',out=v=>decision(v)+'ed';
      const src=`FUNCTION ValidSeats(N : INTEGER)
    RETURNS BOOLEAN
  RETURN ${String(k>=4?!r:r).toUpperCase()}
ENDFUNCTION
IF ValidSeats(Seats) THEN
  OUTPUT "Accepted"
ELSE
  OUTPUT "Rejected"
ENDIF`;
      return pair(pick('n',n,{0:0,3:3,6:6,7:7},'Seats')+code(src,[[],[4,0],2,[4,r?5:7],[2,4,r?7:5],[]][k])+
        pick('reply',s.reply||'yes',{yes:'TRUE',no:'FALSE'},'First stub returns'),
        tag('The validator is unfinished')+
        lead('A stub temporarily takes its place. Keep the same integer parameter and Boolean return type. Force a known reply to test the calling IF.')+
        table(['Seats','Reply','Caller output'],[r,!r].map((value,i)=>[show(n,k>=(i?4:1)),show(String(value).toUpperCase(),k>=(i?4:2)),show(out(value),k>=(i?4:3))]))+
        (k===5?ask(`The real rule accepts 1–6, so ${n} requires “${out(seats(n))}”. We checked both caller paths. The real rule still needs testing.`):
        ask(['Which message will the caller print?','N = '+n+'. Is N used in the RETURN expression?','The caller receives '+String(k>=4?!r:r).toUpperCase()+'. Which OUTPUT runs?','Keep Seats fixed. Reverse only the stub reply.','Line 3 now forces the other path. Did either stub inspect the number?'][k]))+
        note('A stub can also log a message to confirm that a call reached it.'));
    });

  demo('integration-stubs--experiment','Integration testing and stubs',
    ['Choose cases','Predict 0','Test 0','Predict 3','Test 3','Predict 6','Test 6','Predict 7','Test 7','Weigh evidence'],(k,s)=>{
      const cases=[0,3,6,7],fixed=s.stub!=='no',ran=Math.floor(Math.min(8,k)/2);
      const misses=cases.slice(0,ran).filter(n=>seats(n)!==fixed).length;
      const paths=new Set(cases.slice(0,ran).map(n=>seats(n))).size;
      const msg=v=>decision(v)+'ed';
      return pair(tag('Same caller, same four requests')+
        lead('Replace the stub with the real ValidSeats function. Integration testing checks the argument, returned value and caller output together.')+
        pick('stub',s.stub||'yes',{yes:'TRUE',no:'FALSE'},'Constant stub')+
        code('FUNCTION ValidSeats(N : INTEGER)\n    RETURNS BOOLEAN\n  RETURN N >= 1 AND N <= 6\nENDFUNCTION',k&&k%2===0?2:[])+note('Each request is a fresh call.'),
        tag(`Caller outputs · ${ran} of 4 cases run`)+
        table(['Seats','Required','Stub','Real'],cases.map((n,i)=>[
          hit(n,k===2*i+1||k===2*i+2),show(msg(seats(n)),k>2*i),show(msg(fixed),ran>i,seats(n)!==fixed),show(msg(seats(n)),ran>i)
        ]))+
        note(`Caller branches visited · Stub ${ran?1:0}/2 · Real ${paths}/2. The stub disagrees with the rule in ${misses} of ${ran} cases.`)+
        ask(k===9?'A fixed reply reaches just one branch. The real calls reach both. Can these four successes prove every input is correct?':k%2?`Seats = ${cases[ran]}. What will each version return?`:k===0?'The rule accepts 1–6 inclusive. Predict the result for 0 first.':`For ${cases[ran-1]}, the real call returned ${String(seats(cases[ran-1])).toUpperCase()}. Which message did the caller print?`));
    });

  demo('manual-review--connect','Integration testing and argument order',
    ['Receipt','Inspect the call','Bind by position','Compute','Repair and retest'],(k,s)=>{
      const [p,d]=s.order==='large'?[12,3]:[5,1];
      const first=`Net(${d}, ${p})`,second=`Net(${p}, ${d})`;
      return pair(pick('order',s.order||'small',{small:'5 less 1',large:'12 less 3'},'Order')+
        '<div class="t12-slip"><b>TICKET OFFICE</b><span>One ticket</span><b>'+p+'.00</b><span>Discount</span><b>−'+d+'.00</b><strong>Amount due</strong><strong>'+show((p-d)+'.00',k>=1)+'</strong></div>'+
        note('The till reads both amounts correctly. Net works when tested alone. Check what happens when the till calls it.'),
        code(`FUNCTION Net(Price : REAL,
             Discount : REAL)
    RETURNS REAL
  RETURN Price - Discount
ENDFUNCTION`+(k?'\nOUTPUT '+(k===4?second:first):''),[[],5,[0,1,5],3,[3,5]][k])+
        table(['Call','Price','Discount','Net'],[[first,d,p],[second,p,d]].map(([call,a,b],i)=>[show(call,k>=(i?4:1)),show(a,k>=(i?4:2)),show(b,k>=(i?4:2)),show(a-b,k>=(i?4:3),k===(i?4:3))]))+
        ask(['What amount should appear on the receipt?','Which value goes to the first parameter?','Both inputs are numbers. Can type checks spot the swap?',`${d} − ${p} gives ${d-p}. Which call would restore the correct order?`,`Send price first. The same function now returns ${p-d}. Also test an order with no discount.`][k]));
    });


  function ruler(lo,hi,focus) {
    const width=480,step=(width-60)/(hi-lo+2),x=v=>30+step*(v-lo+1);
    const marks=range(hi-lo+3).map(i=>{
      const v=lo+i-1,xv=x(v),on=focus.includes(v),c=seats(v,lo,hi)?'#176964':'#a44824';
      return `<path d="M${xv} 73v26" stroke="${c}" stroke-width="3"/>${on?`<circle cx="${xv}" cy="86" r="12" fill="${c}" stroke="white" stroke-width="3"/>`:''}${text(xv,130,v,c,23)}${on?text(xv,165,seats(v,lo,hi)?'✓':'×',c,24):''}`;
    }).join('');
    return graphic(width,177,`Whole seats from ${lo} to ${hi} inclusive. Probes ${focus.join(', ')||'pending'}.`,
      text(240,31,'Allowed requests')+
      `<path d="M18 86H462" stroke="#c8d3c6" stroke-width="4"/><path d="M${x(lo)} 86H${x(hi)}" stroke="#c3e6cf" stroke-width="29"/><path d="M${x(lo)} 67V53H${x(hi)}V67" stroke="#176964" stroke-width="2" fill="none"/>${marks}`);
  }
  const planRange=s=>s.range==='new'?[2,5]:[1,6];
  const rangePick=s=>pick('range',s.range||'old',{old:'1 to 6',new:'2 to 5'},'Valid seats');
  demo('test-data','Normal, abnormal, extreme and boundary data',
    ['Find the limits','Normal','Extreme','Abnormal','Boundary neighbours','Input type'],(k,s)=>{
      const [lo,hi]=planRange(s),examples=[[3],[lo,hi],[lo-1,hi+1],[lo+1,hi-1],[]];
      const focus=k?examples[k-1]:[];
      return pair(rangePick(s)+lead(`Accept whole numbers from ${lo} to ${hi}, including both ends. The form can also receive text.`)+
        ruler(lo,hi,focus)+note(k===5?'The text “six” has no position on this integer scale.':k?'✓ Accept · × Reject. Each dot is one test.':'Each tick is one whole seat. Which ticks just miss the allowed interval?'),
        tag('Pick each test for a reason')+
        table(['Test','Input','Expected'],['Normal','Extreme','Abnormal','Just inside','Wrong type'].slice(0,k).map((name,i)=>[name,hit(i===4?'“six”':examples[i].join(', '),i===k-1),decision(![2,4].includes(i))]).concat(k?[]:[['Typical','?','?'],['Lowest, highest','?','?'],['Just outside','?','?']]))+
        ask(['Choose a typical request, both valid endpoints and the nearest invalid integers.','Normal data is typical and valid. Which two valid requests push the rule to its limits?','The smallest and largest valid values are extremes. Move one tick outwards at each end.','Abnormal data breaks the rule. Now move one tick inwards from each valid endpoint.','Boundary tests cover each limit and its nearest neighbours on both sides. Which of these inputs are valid?', 'Reject non-numeric text before checking the range. Could an integer-only control ever submit this test?'][k]));
    });

  demo('test-data--precision','Boundary values and input precision',
    ['Identify the step','Whole seats','Tenths of a degree','Text length','Compare neighbours'],(k,s)=>{
      const upper=s.end==='high',labels=upper?[['5','6','7'],['7.9','8.0','8.1'],['“007”','“0007”','“00007”']]:[['0','1','2'],['−5.1','−5.0','−4.9'],['“7”','“07”','“007”']];
      const rule=upper?'maximum':'minimum';
      const colour=j=>j===(upper?2:0)?'#a44824':'#176964';
      const drawings=labels.map((vals,i)=>{
        const y=64+i*93;
        return text(17,y-27,['Whole seats','Temperature · °C','Text · characters'][i],'#50645c',19,'start')+
          `<path d="M42 ${y}H453" stroke="#bccbbd" stroke-width="4"/>`+
          vals.map((v,j)=>{
            const x=75+j*174,show=k>i||j===1;
            return `<path d="M${x} ${y-11}v22" stroke="#154c3e" stroke-width="3"/>`+text(x,y+38,show?v:'?',k>i?colour(j):'#154c3e',22);
          }).join('');
      }).join('');
      return pair(pick('end',s.end||'low',{low:'Minimum',high:'Maximum'},'Test the')+
        graphic(498,310,`Adjacent inputs at the ${rule} for seats, temperature and text.`,drawings),
        tag(`Each centre tick is an allowed ${rule}`)+
        lead('Three independent rules accept 1–6 seats, −5.0 to 8.0 °C, or 2–4 characters. All limits are inclusive.')+
        note('Each tick changes one seat, 0.1 °C or one character. The three axes use different units.')+
        (k?small(['Unit','Below','At','Above'],['Seat','0.1 °C','Character'].slice(0,k).map(unit=>[unit,decision(upper),'Accept',decision(!upper)])):'')+
        ask(['Write one possible input on each side. Which side must fail?', 'A fraction of a seat is impossible. How far is the next temperature?', upper?'8.1 °C crosses the limit. Do leading zeros count in a text field?':'−5.1 is colder than −5.0. Do leading zeros count in a text field?', 'Every zero in the text counts. Compare the lengths even though the numerical values match.',`The first value ${upper?'above':'below'} a ${rule} fails. Choose the step from the data source.`][k]));
    });

  const streams={mixed:[4,5,2,0],empty:[0],other:[5,9,0],once:[4,0]};
  const stream=s=>streams[s.seq||'mixed'];
  demo('test-data--stream','Complete test sequences and termination',
    s=>['Initialise',...stream(s).flatMap(n=>['Read '+n,n?'Test and update':'Check stop']),'Output','Compare paths'],(k,s)=>{
      const a=stream(s),len=a.length,end=2*len,reads=Math.min(len,Math.ceil(k/2)),done=Math.min(len,Math.floor(k/2));
      const i=reads-1,n=a[i],inc=n>0&&n<5,stopped=k>=end;
      const count=arr=>arr.filter(v=>v>0&&v<5).length;
      const value=count(a.slice(0,done));
      const src=`Count ← 0
INPUT N
WHILE N <> 0
  IF N < 5 THEN
    Count ← Count + 1
  ENDIF
  INPUT N
ENDWHILE
OUTPUT Count`;
      return pair(pick('seq',s.seq||'mixed',{mixed:'Mixed',empty:'Empty',other:'All ≥ 5',once:'One'},'Test')+
        note('Count positive readings below 5. The value 0 ends input. Each test starts afresh.')+
        code(src,k===0?0:k>end?8:k===end?2:k%2?i?6:1:inc?[2,3,4]:[2,3]),
        tag('Input queue')+queue(a,i)+
        (k===end+2?small(['Input','Behaviour','Count'],Object.values(streams).map((arr,j)=>[hit(arr.join(', '),arr===a),['Both paths','No data','No update','One update'][j],count(arr)])):
        table(['Read','N','Count','Output'],[[reads,show(n,reads>0),value,show(value,k>end)]]))+
        ask(k===0?'Write a predicted count. Will the stop value itself be counted?':k===end+2?'Tests can give the same count while taking different paths. Why include both zero-count cases?':k>end?len===1?'Output 0. Which non-empty queue would also produce 0?':`Output ${value}. What would a test with no data look like?`:stopped?'0 makes the WHILE condition false. The IF never sees it. What will be printed?':k%2?`N = ${n}. Check the stop condition before the IF. Does Count change?`:inc?`${n} &lt; 5. Count rises to ${value}. Read the next value.`:`${n} is at least 5. Count stays at ${value}. Read the next value.`));
    });

  function digits(v){return String(v).split('').map(Number).reduce((a,b)=>a+b,0);}
  function remainders(k,s) {
    const sets=[[12,15,18],[12,13,14]],fixed=s.check!=='correct';
    return pair(pick('check',s.check||'fixed',{fixed:'Always 0',correct:'Digit sum MOD 3'},'Program',9)+
      lead('A new test plan covers collection codes. Add the two digits. The remainder on division by 3 is the required check digit.')+
      note('12 gives (1 + 2) MOD 3 = 0. Work out each row before recording what the program returns.')+
      ask(['Which outputs can each set check?','Keep each expected digit fixed. What will the program produce?', 'Compare rows. Would always returning 0 pass set A?', 'Set B covers every possible remainder. Could a fault in code 98 still go unnoticed?'][k]),
      tag('Check digit coverage')+
      small(['Set','Code','Sum','Expected','Actual'],sets.flatMap((arr,j)=>arr.map(n=>[j?'B':'A',n,show(digits(n),k>=1),show(digits(n)%3,k>=1),show(fixed?0:digits(n)%3,k>=j+2,fixed&&digits(n)%3!==0)])))+
      note(k===3?(fixed?'The two highlighted results fail. Set A missed both failures.':'Both sets pass. Set B tests outputs 0, 1 and 2.'):k===2?'Set A passed, but every expected digit is 0.':'— means no result recorded yet.'));
  }
  demo('test-strategy','Test strategies, plans and retests',
    ['Choose priorities','Assign work','Define completion','Plan B06','Record predictions','Run 3','Run 6','Retest 6','Check 7','New code rule','Calculate','Run set A','Run set B'],(k,s)=>{
      if(k>=9)return remainders(k-9,s);
      if(k<3)return pair(tag('Booking release · Friday')+
        lead('Never lose a confirmed seat. Accept 1–6 seats. After payment succeeds, the cinema must see a reservation. A failed payment must leave no booking.')+
        note('The payment service arrives on Thursday. Before then the team can force success or failure with a stub.')+
        ask(['Which risk needs joint testing? What can you check before Thursday?','Who can decide whether the agreed requirements are met?','Which evidence must be ready before the customer signs off?'][k]),
        tag('Strategy · what, how, who and when')+
        table(['When','Method','Owner'],[['Wed',show('Range checks, stub replies',k>0),'Tester'],['Thu',show('Integrate payment and booking',k>0),'Developers'],['Fri',show('Acceptance against agreed rules',k>0),'Customer']])+
        note(k<2?'Use a test system with sample bookings. Prioritise lost reservations over minor display faults.':'Require both payment paths and all agreed range cases to pass. Record failures, correct them and repeat the tests before acceptance.'));
      const cases=[[1,3],[1,6],[2,6],[2,7]];
      return pair(tag('Test plan · quantity check')+
        lead('Each case starts with an empty form. Enter one integer and submit. Only 1 to 6 inclusive should pass.')+
        note('B03 tests a normal value. B06 tests the maximum. B07 checks the first invalid value above it.')+
        (k>=6?code(k===6?'// V1\nRETURN N >= 1 AND N < 6':'// V2\nRETURN N >= 1 AND N <= 6',1):'')+
        ask(['Write the expected response for each input before running V1.','Now run B03. When can we decide pass or fail?','Does a normal pass guarantee B06 will pass?','The strict comparison rejects 6. Fix it and repeat B06, preserving the failed run.','B06 now passes. B07 is still pending. What must stay rejected?','V2 accepts 6 and still rejects 7. Why keep the V1 row?'][k-3]),
        tag('Saved results · one row per run')+
        small(['Case','Build','Expected','Actual','Result'],cases.slice(0,k<7?2:4).map(([v,n],j)=>{
          const actual=seats(n,1,v===1?5:6),run=k>=j+5;
          return [hit('B0'+n,k===j+5),'V'+v,show(decision(seats(n)),k>=4),show(decision(actual),run),run?result(seats(n)===actual):'Pending'];
        }))+
        note('Case IDs end with the input value. V1 and V2 are separate builds. Keep the original predictions when the requirement stays the same.'));
    });

  const edges=(lo,hi)=>[...new Set([lo-1,lo,lo+1,hi-1,hi,hi+1])];
  demo('test-data--experiment','Boundary tests on two program versions',
    ['Plan probes','Set expectations','Test below','Test minimum','Test inside','Test near top','Test maximum','Test above','Assess evidence'],(k,s)=>{
      const [lo,hi]=planRange(s),vals=edges(lo,hi),run=Math.max(0,Math.min(k-1,vals.length));
      return pair(rangePick(s)+lead(`Accept whole seats from ${lo} to ${hi} inclusive. Use one step either side of both limits.`)+
        ruler(lo,hi,k>=2&&k<=7?[vals[k-2]]:[])+
        code(`// V1 and V2, respectively
RETURN N >= ${lo} AND N < ${hi}
RETURN N >= ${lo} AND N <= ${hi}`,k>=2?[1,2]:[]),
        tag(`Same input · ${run} of 6 pairs tested`)+
        small(['N','Expected','V1','V2'],vals.map((v,i)=>[hit(v,k===i+2),show(decision(seats(v,lo,hi)),k>=1),show(decision(seats(v,lo,hi-1)),i<run,v===hi),show(decision(seats(v,lo,hi)),i<run)]))+
        ask(k===8?`Only ${hi} distinguishes these versions. V1 excludes the maximum. Five other passes cannot replace this test.`:k===0?'Write the required result beside each input.':k===7?'Which result disagreed? Point to the comparison that caused it.':`Predict both results for ${vals[run]}. Which sign decides the upper limit?`));
    });

  const attainable=v=>v>=5&&v<=50&&Number.isInteger(v);
  const weigh=v=>attainable(v)?decision(v<=25):'No reading';
  function scaleArt(v,k){
    const display=k?attainable(v)?v+' g':'—':'?';
    const x=n=>35+9*n;
    return graphic(520,310,'Parcel scale display '+display+'. Device range 5–50 whole grams. Allowed range 5–25 grams.',
      `<g stroke="#154c3e" stroke-width="3" stroke-linejoin="round">
        <path fill="#f1e1b9" d="M182 38H304V122H182Z"/><path fill="#d4ad71" d="M304 38L347 13V97L304 122Z"/>
        <path fill="#f8ebca" d="M182 38L225 13H347L304 38Z"/><path d="M228 72V38L271 13H300L257 38V72Z" fill="#bc944d" stroke-width="1.4"/>
        <rect x="111" y="122" width="298" height="15" rx="6" fill="#769284"/><path d="M129 137H391L413 210H107Z" fill="#ceded3"/>
        <rect x="170" y="148" width="180" height="48" rx="6" fill="#153c35"/></g>
        ${text(260,182,display,'#d8ed83',30)}
        <path d="M35 254H485" stroke="#bfc7bc" stroke-width="3"/>
        <path d="M80 254H485" stroke="#c49476" stroke-width="12"/>
        <path d="M80 254H260" stroke="#176964" stroke-width="12"/>
        ${range(46).map(i=>`<path d="M${x(i+5)} 264v${i%5===0?10:4}" stroke="#4e655b" stroke-width="2"/>`).join('')}
        ${k&&attainable(v)?`<path d="M${x(v)-9} 224h18l-9 18z" fill="#a44824"/>`:''}
        ${[5,15,25,35,45,50].map(n=>text(x(n),298,n)).join('')}`);
  }
  demo('test-strategy--scale','Attainable test inputs',
    ['Choose a reading','Check the device','Apply the rule','Build a plan'],(k,s)=>{
      const v=parseFloat(s.grams||26),possible=attainable(v);
      return pair(pick('grams',v+'g',{'4g':'4','5g':'5','5.5g':'5.5','12g':'12','25g':'25','26g':'26','50g':'50'},'Candidate (g)')+
        scaleArt(v,k)+note('One tick per gram. Green marks 5–25 g.'),
        lead('A parcel scale sends only whole grams from 5 to 50. Packing software accepts 5 to 25 g inclusive.')+
        (k<3?table(['Candidate','Can send?','Expected'],[[v+' g',show(possible?'Yes':'No',k>=1),show(weigh(v),k>=2)]]):'')+
        (k===3?small(['Case','Input','Expected'],[[5,'Minimum'],[25,'Maximum'],[v===50?50:26,'Abnormal'],[12,'Normal']].map(([n,label])=>[label,hit(n+' g',n===v),weigh(n)])):'')+
        ask(k===0?'Can the scale send this exact value? If so, what must the program do?':k===1?possible?'The reading is attainable. Does it meet the packing rule?':'Can the program reject a value the scale cannot transmit?':k===2?possible?`${v} g reaches the program. Compare the decisions at 25 and 26 g.`:'No input reached the program. Choose a possible reading above 25 g to test rejection.':possible?'An abnormal test must reach the program. Which other reading could you use?':'This reading is impossible. Which possible input tests rejection?'));
    });


  // Six independent traces. A change of program resets the array and the index.
  const strip=(a,active=-1)=>`<div class="t12-array">${a.map((v,i)=>`<div class="${i===active?'lit':''}"><span>A[${i+1}]</span><b>${v}</b></div>`).join('')}</div>`;
  const traceLabels=[
    ['Review','Add 3','Add 2','Add 4','Check output'],
    ['Old value','Read 1','Write 1','Read 2','Write 2','Read 3','Write 3'],
    ['Insert in order','Save B','Shift D','Fill gap'],
    ['Odd indices','Visit 1','Visit 3','Visit 5'],
    ['Indirect index','Save first','Add to first','Use saved','Save second','Add to second','Use saved'],
    ['Wrap index','Double cell','Add two','Wrap','Read result']
  ];
  const starts=traceLabels.map((_,i)=>traceLabels.slice(0,i).flat().length);
  demo('manual-review--explain','Dry runs with changing data',traceLabels.flat(),(step,s)=>{
    const tab=starts.filter(i=>i<=step).length-1,k=step-starts[tab];
    const nav='<div class="x12-pick" role="group" aria-label="Trace a fresh example">'+['Sum','Write','Shift','CASE','Index','Wrap'].map((title,i)=>`<button data-go="${starts[i]}" aria-pressed="${tab===i}">${title}</button>`).join('')+'</div>';
    const trace=(a,b)=>pair(nav+a,b);
    if(tab===0){
      return trace(lead('The author presents a loop that should add 3, 2 and 4 seats. Reviewers trace one whole pass at a time.')+code(resetSource(3),k===0?[]:k===4?5:[1,2,3]),
        tag('Review · expected total 9')+small(['I','Seats','Reset','After add'],[3,2,4].map((v,i)=>[i+1,v,show(0,k>i),show(v,k>i,k===i+1)]))+
        ask(k===4?'The output is 4. Move line 2 above the loop. Which pass first lost data?':'Does line 2 preserve any previous sum?'));
    }
    if(tab===1){
      const a=[2,5,4],totals=[2,7,11],active=Math.floor((k-1)/2);
      return trace(lead('Fresh array A[1:3] starts as 2, 5, 4. For each index, add the old cell to Total before replacing it.')+
        code('Total ← 0\nFOR I ← 1 TO 3\n  Total ← Total + A[I]\n  A[I] ← 2 * Total\nNEXT I',!k?0:k%2?2:3)+
        strip(a.map((v,i)=>k>=2*i+2?totals[i]*2:v),active),
        tag('Trace each read and write')+
        table(['I','Old A[I]','Total','New A[I]'],a.map((v,i)=>[i+1,show(v,k>2*i),show(totals[i],k>2*i,k===2*i+1),show(2*totals[i],k>2*i+1,k===2*i+2)]))+
        ask(k===6?'Total is 11. Why did the new value 14 never enter the sum?':k%2?'The cell has not changed yet. What is twice the new Total?':'Read the current value before writing to the cell.'));
    }
    if(tab===2){
      const arr=[['A','D','B'],['A','D','B'],['A','D','D'],['A','B','D']][k];
      return trace(lead('A[1:3] starts as A, D, B. Insert B into the sorted prefix A, D.')+
        strip(arr,[-1,2,2,1][k])+tag('Saved key · '+show('B',k>0)),
        code('Key ← A[3]\nA[3] ← A[2]\nA[2] ← Key',k-1)+
        ask(['What would the shift overwrite?','B is safe. Which value moves one place to the right?','Two copies of D are visible. Where can we recover B?','A, B, D is ordered. Which assignment needed the separate key?'][k]));
    }
    if(tab===3){
      const choices=pick('colour',s.colour||'none',{none:'No match',green:'Set green'},'At 3',starts[tab]);
      const mid=s.colour==='green',colour=['red',mid?'green':'red','blue'];
      return trace(lead('A fresh CASE statement updates one variable. Visit only indices 1, 3 and 5.')+choices+
        code('FOR I ← 1 TO 5 STEP 2\n  CASE OF I\n    1 : Colour ← "red"\n'+(mid?'    3 : Colour ← "green"\n':'')+'    5 : Colour ← "blue"\n  ENDCASE\nNEXT I',[0,2,mid?3:1,mid?4:3][k]),
        tag('Colour after each CASE')+table(['I','Assignment?','Colour'],[1,3,5].map((n,i)=>[n,show(i!==1||mid?'Yes':'No',k>i),show(colour[i],k>i,k===i+1)]))+
        ask(k<2?'Which assignments can run at index 3?':mid?'The new case changes red to green at 3. Remove it and compare.':'No match at 3 leaves red intact. Only a later assignment can change it.'));
    }
    if(tab===4){
      const i=k<3||k===6?1:2,saved=k===0?'—':k<=3?2:1;
      return trace(lead('A[1:2] starts as 2, 1. Repeat the three statements exactly twice, starting at I = 1.')+
        code('Saved ← A[I]\nA[I] ← A[I] + 3\nI ← Saved',k?(k-1)%3:[])+strip([k>=2?5:2,k>=5?4:1],i-1),
        tag(`I = ${i} · Saved = ${saved}`)+
        table(['Start I','Saved','New cell','Next I'],[[1,show(2,k>=1),show(5,k>=2),show(2,k>=3)],[2,show(1,k>=4),show(4,k>=5),show(1,k>=6)]])+
        ask(k===6?'The two updates are complete. Using 5 or 4 as an index would go outside 1 to 2.':'Which value survives the write to A[I]?'));
    }
    const i=[3,3,5,2,2][k];
    return trace(lead('A[1:3] starts as 2, 5, 4. Start at I = 3, double that cell, then move two places around the array.')+
      code('A[I] ← 2 * A[I]\nI ← I + 2\nI ← ((I - 1) MOD 3) + 1\nOUTPUT A[I]',k-1)+strip([2,5,k?8:4],i-1),
      tag(`I = ${i} · Output ${show(5,k===4)}`)+
      small(['Action','I','A[2]','A[3]'],['Start','Double','Add 2','Wrap'].map((name,j)=>[name,show([3,3,5,2][j],k>=j),show(5,k>=j),show(j?8:4,k>=j)]))+
      ask(k<2?'What is doubled, the index or its cell?':k===2?'5 is outside the array. Do not read A[5]. How can we wrap to 1–3?':'(5 − 1) MOD 3 gives 1. Add 1 to return to indices 1–3. The next read is A[2].'));
  });

  demo('box-testing--explain','White-box paths and combinations',
    ['Select cases','Use code','Two decisions','Neither','Large','Premium','Both','Evaluate'],(k,s)=>{
      if(k<2)return pair(lead('Only whole requests 1–6 are valid. Staff also process a queue of orders. Each paid order requires a receipt.')+
        (k?code('WHILE MoreOrders\n  IF Paid THEN\n    CALL PrintReceipt()\n  ENDIF\n  CALL ReadNext()\nENDWHILE',[0,1]):ask('Which seat request tests the top of the permitted range without looking at code?')),
        tag('Case selection')+
        table(['Source','Case','Approach'],[['1–6 inclusive',show('6 must pass',k>0),'Black-box'],['IF Paid',show('TRUE, FALSE',k>0),'White-box'],['WHILE',show('0, 1, many passes',k>0),'White-box']])+
        note('The requirement gives the expected result even when the code suggests which path to test.'));
      const faulty=s.mode!=='fixed',either=faulty?'Large AND Premium':'Large';
      const rows=[[0,0],[1,0],[0,1],[1,1]];
      return pair(pick('mode',s.mode||'trial',{trial:'Trial',fixed:'Revised'},'Build',2)+
        lead('New rule. A large order adds 2. Premium seating independently adds 3.')+
        code(`Fee ← 0
IF ${either} THEN
  Fee ← Fee + 2
ENDIF
IF Premium THEN
  Fee ← Fee + 3
ENDIF`),
        tag('One fresh order per row')+
        small(['Large','Premium','Expected','Actual'],rows.map(([l,p],j)=>{
          const expected=2*l+3*p,actual=(faulty&&!p?0:2*l)+3*p;
          return [l?'Yes':'No',p?'Yes':'No',show(expected,k>=j+3),show(actual,k>=j+3,actual!==expected)];
        }))+
        ask(k<7?'Predict the charge for the next combination before running the case.':faulty?'Testing only both TRUE gives 5 and hides the missing 2 on large-only orders. Why?':'The two decisions are independent again. Both TRUE still gives 5, but large-only now gives 2.'));
    });

  demo('test-data--worked','Identifying an off-by-one fault',
    ['Use the rule','Check 0','Check 1','Check 2','Check 5','Check 6','Check 7','Compare'],(k,s)=>{
      const low=s.end==='min',vals=edges(1,6);
      return pair(pick('end',s.end||'max',{max:'Upper',min:'Lower'},'Strict end')+
        lead('Required range 1–6, both included. One comparison in this version is strict.')+
        ruler(1,6,k&&k<=6?[vals[k-1]]:[])+
        code('RETURN (N '+(low?'>':'>=')+' 1) AND (N '+(low?'<=':'<')+' 6)'),
        tag('Keep the expectation fixed')+
        small(['Input','Expected','Actual','Result'],vals.map((v,j)=>{
          const ok=seats(v,low?2:1,low?6:5);
          return [hit(v,k===j+1),decision(seats(v)),show(decision(ok),k>j),k>j?result(ok===seats(v)):'—'];
        }))+
        ask(k===7?`Only ${low?1:6} exposes this strict comparison. What would five passes alone prove?`:'Which input distinguishes the implementation from the rule?'));
    });

  const massCases=[[0],[4,0],[5,8,0],[4,5,0],[4,4,5,0]];
  const readings=arr=>[arr.filter(v=>v>0&&v<5).length,arr.filter(v=>v>=5).length];
  demo('test-sequences--explain','Distinct behaviours in a test sequence',
    s=>['Choose paths','Empty','One item','Heavy only','Both','Repeat','A minimum',...(s.data==='words'?['Ignore word','Stop']:['Read first','Ignore word','Read next','Stop'])],(k,s)=>{
      if(k<=5)return pair(lead('Count positive parcel masses below 5 kg and at least 5 kg. Each test ends at 0. The marker adds nothing.')+
        queue(k?massCases[k-1]:[4,4,5,0],-1)+
        ask(k===5?'If a programmer clears the first count before every item, why could 4, 0 pass while 4, 4, 5, 0 fails?':'Predict both counts for the next row. What is special about the sequence?'),
        tag('One purpose per test')+small(['Masses (kg)','Purpose','&lt; 5','≥ 5'],massCases.map((a,i)=>[hit(a.join(', '),k===i+1),show(['Empty','One','Heavy only','One each','Repeat'][i],k>i),...readings(a).map(v=>show(v,k>i))])));
      const empty=s.data==='words',a=empty?['BLUE','END']:['1200','BLUE','1100','END'];
      const count=empty?0:k>=9?2:k>=7?1:0;
      return pair(pick('data',s.data||'all',{all:'Mixed',words:'Words only'},'Input',6)+
        lead('Another routine ignores words and stops at END. Find the minimum number, or print “No minimum” if there were none.')+
        queue(a,Math.min(a.length-1,k-7))+
        note('Compare an initial minimum of 999 with starting at the first number. The trial prints its stored minimum even if no number was seen.'),
        tag(`Numbers read · ${count}`)+table(['Start','Minimum','Output'],[['999',999,show(999,k>=(empty?8:10))],['First number',count?count===1?1200:1100:'—',show(count?1100:'No minimum',k>=(empty?8:10))]])+
        ask(k>=(empty?8:10)?'The trial returned 999, a value never read. Which starting rule handles this case?':empty?'How many numbers can this test contribute?':'Would either number replace 999?'));
    });
  const incoming=s=>s.data==='both'?[5,5,0]:[4,5,0,3];
  demo('test-sequences--worked','Which readings are processed?',
    ['Inspect queue','First reading','Second reading','Stop','Review'],(k,s)=>{
      const arr=incoming(s);
      return pair(pick('data',s.data||'tail',{tail:'4, 5, 0, 3',both:'5, 5, 0'},'Queue')+
        lead('Count positive masses below 5 kg and those at least 5 kg. Stop at the first 0.')+
        queue(arr,Math.min(k-1,2),2)+note('Read one item per step. Both counts start at zero.'),
        tag('Counts after each item')+
        table(['Input','Below 5','At least 5'],arr.slice(0,3).map((v,j)=>[hit(v,k===j+1),...readings(arr.slice(0,j+1)).map(n=>show(n,k>j))]))+
        ask(k<3?'Is 5 in the lower or upper group?':arr.length===4?'The final 3 is unread. Which test could exercise repeated values at the cut-off?':'Both 5s count. If the second group were reset in the loop, would this test reveal it?'));
    });


  function schedule(k,late){
    const periods=['Mon','Tue','Wed','Thu','Fri','Next'];
    const jobs=[['Review',0,1],['Unit tests',1,2],['Caller + stub',1,late?3:2],['Integration',late?4:3,1],['Staff trial',4,1],['Acceptance',5,1]];
    const bars=jobs.map(([label,t,len],i)=>{
      const y=69+i*38,visible=k>=(i<=2?1:i===3?2:3),blocked=late&&i>=4;
      return text(7,y+5,label,'#154c3e',18,'start')+
        (visible?`<rect x="${161+t*60}" y="${y-15}" width="${len*60-8}" height="24" rx="3" fill="${blocked?'#f2d6be':i===2?'#c8dba4':i===3?'#ad532c':'#176964'}"/>`+
        (blocked?text(186+t*60,y+4,'?','#9f4626',20):''):'');
    }).join('');
    return graphic(530,285,'Booking trial schedule. Each column marks a working day.',periods.map((p,i)=>text(186+60*i,26,p,'#154c3e',18)+`<path d="M${157+60*i} 35v238" stroke="#becdc2"/>`).join('')+bars);
  }
  demo('test-strategy--explain','Planning a test strategy',
    ['Prioritise','While waiting','Real interface','User evidence','Completion'],(k,s)=>{
      const late=s.delivery==='fri';
      return pair(pick('delivery',s.delivery||'thu',{thu:'Thursday',fri:'Friday'},'Availability module ready')+
        schedule(k,late)+note('Each bar occupies whole working days. Next is the following Monday. A staff trial needs a full day after integration.'),
        tag('A school needs a reliable booking screen')+
        lead('An invalid quantity or a wrong charge costs customers money. Staff can try the screen only on Friday. The customer wants acceptance evidence next week.')+
        (k?note(['','Developers dry-run charge calculations. Testers check quantity limits from the rules, then inspect both code branches. A stub gives the caller known availability replies.', 'Connect the real availability function. Compare reserved and refused bookings with the specification. Allow one day to check the interface.',late?'Friday now belongs to integration. The trial and acceptance dates need review. Ask for a new trial date or earlier delivery.':'Use representative school staff devices on Friday. Take the results to the customer for acceptance on Monday.', 'Record who tests each risk, the devices and data, and the exit conditions. Require every agreed charge and range case to pass. Log unresolved risks and decisions.'][k]):'')+
        ask(['How can the caller be checked before the real function arrives?','What evidence is still missing after a stub test?','Can the Friday trial start on time?','Can a trial replace customer acceptance?',late?'Why must acceptance be rescheduled if the trial slips?':'What would change if the real module arrived on Friday?'][k]));
    });

  demo('test-strategy--worked','Evidence for a release decision',
    ['Risk','Separate tests','Integrated tests','Trial','Acceptance'],(k,s)=>{
      const fixed=s.build==='new',reservation=fixed?'Seat saved':'Seat missing';
      const records=[['Charge', '3 tickets × 5','15','15'],['Quantity','7, limit 6','Reject','Reject'],['Payment','Success','Seat saved',reservation],['Payment','Failure','No seat','No seat']];
      return pair(pick('build',s.build||'old',{old:'First build',new:'Retest'},'Results')+
        lead('The school booking system must charge 5 per ticket, accept at most 6 seats and reserve only after payment succeeds.')+
        small(['Risk','Test','Expected','Actual'],records.map(([risk,given,want,got],j)=>[risk,given,want,show(got,k>=(j<2?1:2),got!==want)])),
        tag('Release criterion · all four checks pass')+
        note('Use a fresh booking for each payment test. After the module checks, connect payment to the real reservation service. Inspect the stored seat.')+
        ask(k===0?'An earlier stub always returned success. Which evidence must still come from real modules?':k===1?'The separate checks pass. Which two replies must the team now exercise?':k===2?'Read the booking record. Is it safe to invite staff to try this build?':k===3?fixed?'All four pass. Staff can try a booking on a school device. Who must still check the acceptance criteria?':'Hold the trial. Record the missing seat, fix the interface and repeat all four checks.':fixed?'The customer must still compare the delivered system with the agreed requirements before signing off.':'A staff trial cannot erase a failed check. Select Retest to review a corrected build.'));
    });

  const codeLabels=range(10).map(i=>'Check '+(100+i));
  demo('test-record--explain','Test records and output coverage',
    ['Plan B06','Record V1','Retest V2','New device','Read the log','New codes',...codeLabels,'Coverage'],(k,s)=>{
      if(k<=2)return pair(lead('B06 checks the highest permitted request. An empty booking form accepts 1–6 seats. Enter 6, then submit.')+
        code(k===2?'// V2\nRETURN N >= 1 AND N <= 6':'// V1\nRETURN N >= 1 AND N < 6',k?1:[]),
        tag('Case B06 · preserve the first run')+
        table(['Version','Expected','Actual','Result'],[1,2].map(v=>['V'+v,'Accept',show(decision(v===2),k>=v),k>=v?result(v===2):'Pending']))+
        ask(k===0?'Predict the V1 outcome without changing the agreed expectation.':k===1?'The maximum fails. Which comparison needs repair?':'Why can the original failure and the successful retest both remain in the log?'));
      if(k<=4)return pair(lead('A parcel scale sends only whole readings from 5 to 50 g. The program accepts 5–25 g.')+scaleArt(26,k===4?1:0),
        tag('Check the input source first')+
        table(['Candidate','Can send?','Expected'],[5.5,25,26].map(n=>[n+' g',show(attainable(n)?'Yes':'No',k>3),show(weigh(n),k>3)]))+
        ask(k===3?'Which value cannot be used in this test setup?':'26 g can reach the program. Why would 5.5 g never exercise its rejection path?'));
      const ran=Math.min(k-5,10),n=99+ran,last=digits(n),expected=last%10;
      const all=range(10).map(i=>100+i),seen=all.slice(0,ran).map(v=>digits(v)%10);
      const fixed=s.check==='zero';
      return pair(pick('check',s.check||'rule',{rule:'Digit sum MOD 10',zero:'Always 0'},'Program',5)+
        lead('Collection codes run from 100 to 999. Add the digits and take the remainder on division by 10. Test 100 to 109, one per step.')+
        tag('Expected digits covered · '+seen.length+'/10')+
        '<div class="t12-digits">'+range(10).map(d=>`<b class="${seen.includes(d)?'seen':''}">${d}</b>`).join('')+'</div>'+
        (ran?note(`${n} gives ${String(n).split('').join(' + ')} = ${last}. ${last} MOD 10 gives ${expected}.`):'')+
        ask(k===16?'Ten distinct expected digits, only ten codes tested. Which other code could still fail?':ran<10?'Predict the next check digit. Which remainder is still missing?':'How many three-digit codes remain untested?'),
        small(['Code','Sum','Expected','Actual'],all.map((v,i)=>[hit(v,v===n),show(digits(v),ran>i),show(digits(v)%10,ran>i),show(fixed?0:digits(v)%10,ran>i,fixed&&digits(v)%10!==0)])));
    });
}
if(typeof module!=='undefined'&&module.exports)module.exports=registerTesting;
else registerTesting(window.S12);
