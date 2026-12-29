function registerDesign(S9,section9Models) {
  'use strict';
  const {walk,pick,code,table,tag,lead,ask,note,hit} = S9;
  const {modules,payment,ticket,parking,money} = section9Models;
  const page = (id,title,labels,draw) =>
    walk('s9-u'+id,title,labels,(n,s={})=>'<div class="d9">'+draw(n,s)+'</div>');
  const side = (a,b,style='') => '<div class="d9-sides '+style+'"><div>'+a+'</div><div>'+b+'</div></div>';
  const tools = (...a) => '<div class="d9-tools">'+a.join('')+'</div>';
  const choice = (s,key,initial,items,label) => pick(key,s[key]||initial,items,label);
  const val = (x,show=true) => show?'<b class="d9-value">'+x+'</b>':'<span class="d9-blank">?</span>';
  const svg = (w,h,alt,body,style='') =>
    '<svg class="d9-art '+style+'" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+alt+'">'+body+'</svg>';
  const text = (x,y,t,size=19,color='#153e35') =>
    '<text x="'+x+'" y="'+y+'" font-size="'+size+'" text-anchor="middle" font-weight="600" fill="'+color+'">'+t+'</text>';
  const slip = (heading,items,footer='') => '<div class="d9-slip"><div>'+heading+'</div>'+
    items.map(([label,value])=>'<p><span>'+label+'</span>'+value+'</p>').join('')+
    (footer?'<strong>'+footer+'</strong>':'')+'</div>';
  const seats = free => '<div class="d9-seats" role="img" aria-label="'+free+' of eight seats available">'+
    Array.from({length:8},(_,i)=>'<span class="'+(i<8-free?'d9-sold':'')+'">'+(i<8-free?'×':i+1)+'</span>').join('')+
    '</div><div class="d9-under">'+free+' free places · × booked</div>';
  const studentPick=s=>choice(s,'student','yes',{yes:'Student',no:'Standard'},'Ticket');
  const priceText='Each ticket costs 25.00. A student pays 90% of the subtotal.';

  // A structure chart connects the whole task to its parts. It has no control arrows.
  function structure(job) {
    const jobs=[['Read','request'],['Check','seats'],['Issue','tickets']];
    return svg(450,193,'Book tickets consists of Read request, Check seats and Issue tickets.',
      '<path d="M225 54V93H75V126 M225 93H375V126 M225 93V126" stroke="#498072" stroke-width="2.5" fill="none"/>'+
      '<rect x="124" y="1" width="202" height="54" fill="#154c3e"/>'+text(225,36,'Book tickets',23,'white')+
      jobs.map(([verb,noun],i)=>{
        const x=75+i*150,active=i===job;
        return (active?'<path d="M225 55V93H'+x+'V126" fill="none" stroke="#a44824" stroke-width="5"/>':'')+
          '<rect x="'+(x-66)+'" y="126" width="132" height="64" fill="'+(active?'#d8ed83':'#eff4e7')+
          '" stroke="'+(active?'#154c3e':'#74998d')+'" stroke-width="2"/>'+text(x,152,verb,22)+text(x,177,noun,22);
      }).join(''));
  }
  page('16','Decomposition',['Inspect','Split task','Test module','Change stock'],(n,s)=>{
    const requested=s.job||'stock';
    const examples={
      stock:[1,'decide whether two places are available','Check seats compares the requested quantity with the free places.'],
      read:[0,'collect the number of tickets wanted','Read request obtains Quantity from the buyer.'],
      issue:[2,'record a confirmed sale','Issue tickets records the sale and supplies the tickets after payment succeeds.']
    };
    const [owner,job,reason]=examples[requested];
    const free=n===3?0:8;
    return lead('<b>Decomposition</b> breaks a problem into smaller tasks. Each module has a specific job.')+
      side(structure(n?owner:-1)+note('Read from the parent to its parts. The lines show membership, not execution order.'),
        tag('Concert desk · request for two')+seats(free)+
        (n<2?choice(s,'job','stock',{read:'Quantity',stock:'Availability',issue:'Sale'},'Need'):
          '<div class="d9-math">CheckSeats(2, '+free+') = '+val(free?'TRUE':'FALSE')+'</div>')+
        [ask('Which module must '+job+'? What does it need?'),
         lead(reason)+ask('Could we test the stock check before writing the payment code?'),
         ask('Test CheckSeats on its own. What happens if all eight seats are booked?'),
         lead('The same request now fails. We can develop, test and repair each module separately.')][n]);
  });

  page('16--part2','Give each module one job',['Order','Check seats','Calculate charge','Take payment'],(n,s)=>{
    const student=s.student!=='no';
    const run=ticket({student,paid:'50.00'}),due=money(run.totalCents);
    const operations=[
      ['CheckSeats','2 requested · 8 free','TRUE'],
      ['CalculateCharge',student?'2 × 25.00 × 0.90':'2 × 25.00',due],
      ['TakePayment','50.00 paid · '+(n>=2?due:'?')+' due',money(run.changeCents)+' change']
    ];
    return tools(studentPick(s),note(priceText))+
      side('<ol class="d9-log">'+operations.map(([name,args,out],i)=>
        '<li class="'+(i+1===n?'d9-now':'')+'"><strong>'+name+'</strong><span>'+args+'</span>'+val(out,i<n)+'</li>').join('')+'</ol>',
        slip('School concert · 2 tickets',[
          ['Free at start','8'],['Charge',val(due,n>=2)],['Change',val(money(run.changeCents),n===3)]],
          n===3?'Confirmed · 6 places left':'Payment pending')+
        [ask('What should each module receive? Write one result for each.'),
         ask('The request fits. What amount must the calculation give back to the desk?'),
         lead('A <b>function</b> returns a value to its caller. Payment can now use Charge.')+ask('What change is due?'),
         lead('A <b>procedure</b> can perform an action, such as printing this receipt. Name the module and describe its specific job.')][n],
        'd9-even');
  });

  page('16--experiment','Modules · return or display?',['Predict','Call','Calculate','Finish module','Use charge'],(n,s)=>{
    const mode=s.mode||'return',student=s.student!=='no',q=+(s.qty||2);
    const run=modules({quantity:q,student,mode}), returns=run.validInterface;
    const result=money(Math.round(run.frames.at(-1).variables.Result*100));
    const current=n>=3,display=current&&!returns;
    return tools(choice(s,'mode','return',{return:'RETURN',display:'Only display'},'Last line'),
       choice(s,'qty','2',{2:'2',3:'3'},'Tickets'),studentPick(s))+
      side(tag('Caller · ticket desk')+code('Charge ← CalculateCharge('+q+', '+(student?'TRUE':'FALSE')+', 25.00)',n===1||n===4?0:[])+
        tag('Inside CalculateCharge')+
        code('Result ← Quantity * TicketPrice\nIF Student THEN\n    Result ← Result * 0.90\nENDIF\n'+(returns?'RETURN':'OUTPUT')+' Result',
          n===2?(student?[0,1,2]:[0,1]):n===3?4:[]),
        tag('Module memory')+register('Result',n>=2?result:'—')+
        tag('Caller memory')+register('Charge',current&&returns?result:'—')+
        '<div class="d9-screen">Display <strong>'+(display?result:'blank')+'</strong></div>'+
        note('— means no value has been assigned.'))+
      [ask('Where will the number appear? Predict Result, Charge and the display.'),
       ask('The caller supplies three values. Which calculation uses the student flag?'),
       ask('The module has calculated '+result+'. Has the caller received it yet?'),
       ask('Can payment use Charge now? Check the caller memory.'),
       lead(returns?'RETURN supplies a number to the caller. The desk can use Charge for payment and a receipt.':
         'OUTPUT only displays the number. The assignment needs a return value, so the caller cannot use Charge.')][n];
    function register(name,value) {
      return '<div class="d9-register">'+name+val(value)+'</div>';
    }
  });

  // Refinement keeps the responsibility fixed while resolving a vague instruction.
  page('17','Stepwise refinement',['Goal','Outline','Specify test','Refine success','Refine failure'],(n,s)=>{
    const paid=s.paid||'50.00',test=payment({paid}),ok=test.outcome==='confirmed';
    const steps=[
      'Read the amount paid.',
      n>=2?'Check whether Paid is at least Total.':'Check the payment.',
      n>=3?'If sufficient, subtract Total from Paid. Reduce PlacesLeft by Quantity. Confirm and display change and remaining places.':'Handle success.',
      n>=4?'Otherwise report insufficient payment. Keep the stock unchanged.':'Handle failure.'
    ];
    return lead('Decomposition assigns the payment job. <b>Stepwise refinement</b> expands it until every action is precise enough to program.')+
      side(tag('Goal · complete the payment')+
        (n?'<ol class="d9-words">'+steps.map((t,i)=>'<li class="'+(n===i+1?'d9-now':'')+'">'+t+'</li>').join('')+'</ol>':
          '<p class="d9-quotation">“Deal with the payment.”</p>'+note('Which inputs, decisions and outputs are missing?')),
        choice(s,'paid','50.00',{'50.00':'50.00','45.00':'45.00','44.99':'44.99'},'Paid')+
        slip('2 tickets · 8 places free',[
          ['Total','45.00'],['Paid',val(paid)],['Enough?',val(ok?'Yes':'No',n>=2)]],
          n===4?(ok?'Change '+money(section9Models.cents(paid)-4500)+' · 6 left':'Insufficient payment · 8 left'):'')+
        [ask('Write the first outline in words. What must it check?'),
         ask('Would an exact payment pass? Replace “check” with a precise rule.'),
         ask('What must change on success? Give both calculations.'),
         ask('What should someone who pays too little see? What stays the same?'),
         note('Test each branch. Try 45.00 and 44.99. Do your instructions give an unambiguous result?')][n]);
  });

  page('17--experiment','Stepwise refinement · complete the rules',['Inspect','Find gap','Repair','Run','Write in words'],(n,s)=>{
    const gap=s.gap||'stock',paid=s.paid||'50.00',test=payment({paid});
    const ok=test.outcome==='confirmed';
    const [index,missing,why]={
      test:[1,'IF payment is suitable THEN','Would 45.00 be enough? State which side includes equality.'],
      stock:[3,'    Update the seats','Increase or decrease? Say how many seats to remove.'],
      output:[4,'    Report success','What exactly must the buyer see on success?']
    }[gap];
    const lines=test.code.map(line=>line.text);
    if(n<2)lines[index]=missing;
    return tools(choice(s,'gap','stock',{stock:'Update',test:'Condition',output:'Output'},'Hide one rule'),
      choice(s,'paid','50.00',{'50.00':'50.00','45.00':'45.00','44.99':'44.99'},'Paid'))+
      side(tag(n<2?'Payment outline · one vague instruction':'Programmable operations')+
        code(lines.join('\n'),n===0?[]:n<3?index:ok?[1,2,3,4]:[1,5,6]),
        tag('One payment · total 45.00 for 2')+seats(n>=3&&ok?6:8)+
        [ask('Which instruction still requires a guess? Rewrite it before checking.'),
         ask(why),ask('Predict the output and stock. When can the update run?'),
         lead('Output · '+test.frames.at(-1).output.join(' '))+note('Change is Paid − Total. The sale uses two places only on success.'),
         lead('<b>Refining a repeated task in words</b>')+
          note('State the initial values. Name the next input, the exact test and the update. Say when repetition ends and when to display the final result.')][n]);
  });

  const trials=[
    {quantity:2,paid:'45.00'},{quantity:2,paid:'44.99'},{quantity:9}
  ];
  page('18','Test a complete transaction',['Predict','Exact payment','One cent short','Too many seats'],n=>{
    const row=trials[Math.max(0,n-1)],run=ticket(row);
    return lead('Start each student order with <b>8 free places</b>. '+priceText)+
      side(tag('Three independent requests')+
        table(['Tickets','Offered','Change','Left'],trials.map((input,i)=>{
          const t=ticket(input);
          return [hit(String(input.quantity),n===i+1),input.paid||'Do not ask',
            val(t.outcome==='confirmed'?money(t.changeCents):'None',i<n),val(t.placesLeft,i<n)];
        }),'d9-test')+
        [ask('For each order, predict when the desk stops. Which actions must it skip?'),
         ask('An exact payment is enough. Which result will change if the student pays one cent less?'),
         ask('The desk has already displayed the bill. If nine tickets are requested, should it even calculate a bill?'),
         ask('Two tests left eight places free. Which test reached the payment step?')][n],
        slip('Concert desk · '+(n?'request '+n:'test plan'),[
          ['Quantity',row.quantity],['Price per ticket','25.00'],
          ['Student total',n===3?'Not calculated':val(money(4500),n>0)],
          ['Payment read',n===3?'Skipped':val(row.paid,n>0)]
        ],n?run.frames.at(-1).output.at(-1):'Awaiting test')+seats(n?run.placesLeft:8),'d9-even');
  });

  function branchDiagram(n,available,paid) {
    const fill=b=>b?'#d8ed83':'#fffef9';
    const path=(d,on)=>'<path d="M'+d+'" stroke="'+(on?'#a44824':'#738f87')+'" stroke-width="'+(on?3.5:2)+'" fill="none" marker-end="url(#d9-tip)"/>';
    const io=(x,y,w,t,on)=>'<path d="M'+(x-w/2+9)+' '+(y-16)+'h'+(w-9)+'l-9 32h-'+(w-9)+'z" fill="'+fill(on)+'" stroke="#154c3e" stroke-width="1.6"/>'+text(x,y+6,t,17);
    const test=(cy,label,on)=>'<path d="M127 '+(cy-33)+'l118 33 -118 33 -118 -33Z" fill="'+fill(on)+'" stroke="#154c3e" stroke-width="1.7"/>'+text(127,cy+6,label,17);
    const valid=n>0&&available,confirm=n>=3&&paid,report=n===4;
    const terminal=(x,y,word)=>'<rect x="'+(x-40)+'" y="'+(y-13)+'" width="80" height="26" rx="13" fill="#154c3e"/>'+text(x,y+6,word,16,'white');
    return svg(447,511,'Decision trace after reading quantity. If unavailable, report and stop. Otherwise price the tickets and read payment. Only sufficient payment confirms the sale.',
      '<defs><marker id="d9-tip" markerWidth="5" markerHeight="5" refX="4.7" refY="2.5" orient="auto"><path d="M0 0L5 2.5L0 5Z" fill="#154c3e"/></marker></defs>'+
      '<g transform="translate(0 42)">'+terminal(127,-27,'Start')+path('127 -14V2',true)+
      io(127,18,228,'Read quantity Q, stock S',true)+path('127 34V55',n>=1)+
      test(88,'1 ≤ Q AND Q ≤ S',n>=1)+
      path('245 88H293',n>0&&!available)+text(266,79,'No',16)+
      io(357,88,136,'Unavailable',n>0&&!available)+
      path('127 121V151',valid)+text(151,141,'Yes',16)+
      io(127,167,218,'Read student status.',valid&&n>=2)+
      path('127 183V198',valid&&n>=2)+
      '<rect x="14" y="198" width="226" height="32" fill="'+fill(n>=2&&available)+'" stroke="#154c3e" stroke-width="1.6"/>'+
      text(127,220,'Calculate total.',17)+
      path('127 230V245',valid&&n>=2)+'<g transform="translate(0 33)">'+io(127,228,248,'Show total. Read payment.',n>=2&&available)+
      path('127 244V255',n>=3&&available)+test(288,'Paid ≥ Total',n>=3&&available)+
      path('245 288H289',n>=3&&available&&!paid)+text(266,279,'No',16)+
      io(357,288,136,'Insufficient',n>=3&&available&&!paid)+
      path('127 321V343',confirm)+text(151,337,'Yes',16)+
      '<rect x="4" y="344" width="246" height="40" fill="'+fill(confirm&&report)+'" stroke="#154c3e" stroke-width="1.6"/>'+
      text(127,360,'Change ← Paid − Total',16)+text(127,378,'S ← S − Q',16)+
      path('250 364H287',confirm&&report)+io(357,364,138,'Confirm sale',confirm&&report)+
      path('421 288H440V420H398',n>=3&&available&&!paid)+
      path('357 380V407',confirm&&report)+terminal(357,420,'End')+'</g>'+
      path('357 104V127',n>0&&!available)+terminal(357,140,'End')+'</g>','d9-flow');
  }
  page('18--experiment','Tracing a complete transaction',['Predict','Check seats','Price','Test payment','Audit'],(n,s)=>{
    const quantity=+(s.qty||2),student=s.student!=='no',valid=quantity>=1&&quantity<=8;
    const full=quantity*(student?2250:2500),paid=money(Math.max(0,full+({exact:0,short:-1,extra:500}[s.offer||'exact'])));
    const result=ticket({quantity,student,paid}),ok=result.outcome==='confirmed';
    return side(branchDiagram(n,valid,ok),
      tools(choice(s,'qty','2',{1:'1',2:'2',8:'8',9:'9'},'Q'),studentPick(s))+
      (valid?choice(s,'offer','exact',{exact:'Exact',short:'0.01 short',extra:'5.00 extra'},'Offer'):
        note('No payment details are needed for this test.'))+
      note('8 places · 25.00 each · 10% student discount.')+
      '<div class="d9-register">Total '+val(valid?money(full):'Skipped',n>=2)+' Paid '+val(valid?paid:'Skipped',n>=3)+'</div>'+
      seats(n>=4?result.placesLeft:8)+
      [ask('Which inputs will the program read? Trace the path before revealing it.'),
       valid?ask('The quantity fits. What total must be shown before reading Paid?'):lead('Unavailable. The desk stops before asking about the discount or payment.'),
       valid?ask('The bill is shown. Will the payment cover it?'):note('Student and Paid are both unread. There is no bill.'),
       valid?lead(paid+(ok?' ≥ ':' &lt; ')+money(full)+'. Predict the output and the new stock.'):note('Neither payment branch is visited.'),
       lead('Output · '+result.frames.at(-1).output.join(' · '))+note(ok?'After confirmation, read change and places left.':'The stored stock is unchanged. Which test stopped the sale?')][n],
      'd9-trace');
  });

  // Use tenths of an hour for positioning: the 3.0 / 3.1 boundary stays visible.
  function meter(duration,n) {
    const h=Number(duration),{whole,rate}=parking(h),valid=n>=1;
    const label=valid?'Rate '+rate+' per whole hour':'What is the rate?';
    const x=24+h*106;
    return svg(580,212,'The stay is '+h.toFixed(1)+' hours. The rate changes only when the duration exceeds three hours.',
      '<rect x="24" y="12" width="318" height="40" fill="'+(valid&&rate===2?'#d8ed83':'#e1ede4')+'"/>'+
      '<rect x="342" y="12" width="212" height="40" fill="'+(valid&&rate===3?'#f3bc80':'#f3e4d2')+'"/>'+
      text(182,39,'Up to 3 h · rate 2',22)+text(448,39,'Over 3 h · rate 3',21)+
      '<path d="M342 7V143" stroke="#88412d" stroke-width="2" stroke-dasharray="5 4"/>'+
      '<path d="M24 89H554" stroke="#a2baad" stroke-width="6"/><path d="M24 89H'+x+'" stroke="#176964" stroke-width="7"/>'+
      Array.from({length:51},(_,i)=>'<path d="M'+(24+i*10.6)+' 96v'+(i%10?5:12)+'" stroke="#3c6554" stroke-width="1.5"/>'+
        (i%10?'':text(24+i*10.6,132,i/10,21))).join('')+
      '<circle cx="'+x+'" cy="89" r="8" stroke="#fff" stroke-width="2" fill="#a44824"/>'+
      text(Math.min(x,541),77,h.toFixed(1)+' h',21,'#99421e')+
      Array.from({length:5},(_,i)=>{
        const width=Math.min(1,Math.max(0,h-i))*99;
        return '<rect x="'+(27+i*106)+'" y="152" width="99" height="49" fill="#edf1e8" stroke="#a5b6a8"/>'+
          '<rect x="'+(27+i*106)+'" y="152" width="'+width+'" height="49" fill="'+
          (n>=2&&i>=whole?'#e7bc9f':valid&&rate===3?'#face94':'#b8dcbd')+'"/>'+
          (n>=2&&i<whole?text(76+i*106,184,n===3?rate:'1 h',23):'')+
          (n>=2&&i===whole&&width?'<path d="M'+(28+i*106)+' 197l'+Math.max(width-2,0)+' -40" stroke="#a44824" stroke-width="3"/>':'');
      }).join(''),'d9-meter')+note(n>=2?'Each complete hour gets the same rate. The part-hour is discarded.':label);
  }
  page('19','Refine a rule with bands',['Set hours','Select rate','Keep whole hours','Print bill'],(n,s)=>{
    const hours=Number(s.duration||3.5),{whole,rate,fee}=parking(hours);
    const duration=hours.toFixed(1);
    return lead('Parking costs 2 per complete hour for stays up to 3 hours. Longer stays cost 3 for <b>every</b> complete hour.')+
      side(meter(hours,n)+
        '<label class="d9-range">Hours parked <input type="range" data-pick="duration" data-go="0" min="1" max="5" step="0.1" value="'+duration+'"><output>'+duration+'</output></label>'+
        pick('duration',duration,{'2.9':'2.9','3.0':'3.0','3.1':'3.1','3.5':'3.5'},'Quick test'),
        slip('Parking · pay on exit',[
          ['Measured time',duration+' h'],['Rate per hour',val(rate,n>=1)],
          ['Whole hours',val(whole,n>=2)],['Fee',val(whole+' × '+rate+' = '+fee,n===3)]
        ])+
        [ask('Does the original time exceed 3 hours? Predict the rate first.'),
         ask(duration+(hours>3?' &gt; ':' ≤ ')+'3.0 selects rate '+rate+'. How many complete hours remain?'),
         ask('INT('+duration+') = '+whole+'. What should be charged for all '+whole+' complete hours?'),
         lead('Read the time, select one band, discard the fraction, multiply and display the fee. Compare 3.0 with 3.5 hours.')][n]);
  });

  function comparisonBars(n,early) {
    const rows=[2.9,3,3.1];
    return '<div class="d9-bars">'+rows.map(h=>{
      const {whole,rate,fee,early:wrong}=parking(h);
      const r=early?(whole>3?3:2):rate,f=early?wrong:fee;
      return '<div><strong>'+h.toFixed(1)+' h</strong>'+
        '<div class="d9-costs">'+(n>=2?'<div class="d9-fill" style="width:'+f/9*100+'%">'+
          Array.from({length:whole},()=>'<b class="'+(r===3?'d9-rate3':'')+'">'+r+'</b>').join('')+'</div>':
          '<span>'+ (n===1?whole+' complete hours':'?')+'</span>')+'</div>'+
        val(f,n>=2)+'</div>';
    }).join('')+'<div><i>Fee</i><div class="d9-ticks"><span>0</span><span>3</span><span>6</span><span>9</span></div></div></div>';
  }
  page('19--units','Rate bands · when to use INT',['Compare','Count units','Calculate','Check order'],(n,s)=>{
    const early=s.order==='wrong';
    return tools(choice(s,'order','correct',{correct:'Original time',wrong:'Whole hours'},'Select rate using'),
      note('Up to 3 h · rate 2. Over 3 h · rate 3.'))+
      side(tag('Parking fees · one segment per charged hour')+comparisonBars(n,early),
        tag(early?'Test an alternative order':'Test the original rule')+
        code((early?'Whole ← INT(Hours)\nIF Whole > 3 THEN':'IF Hours > 3 THEN')+
          '\n    Rate ← 3\nELSE\n    Rate ← 2\nENDIF\n'+(early?'':'Whole ← INT(Hours)\n')+
          'OUTPUT Whole * Rate',n===3?(early?[0,1]:[0,5]):n===2?6:[]))+
      [ask('Predict the three fees. Which two stays have the same number of complete hours?'),
       ask('INT discards the fraction here. Both 3.0 and 3.1 contain three complete hours. Must they cost the same?'),
       ask('Check the bar for 3.1 hours against the sign. Which value chose the rate?'),
       lead('At 3.1 h the original time selects 3, so the fee is 9. Taking INT first selects 2 and charges only 6. Equality at 3.0 belongs to the lower band.')][n];
  });

  // A device number stays visible in its slot even after a successful hire.
  const devices = left =>
    svg(420,113,left+' devices available out of five.',
      '<path d="M6 91H414" stroke="#7b9c88" stroke-width="3"/>'+
      Array.from({length:5},(_,i)=>{
        const available=i>=5-left,x=i*82+19;
        return '<g transform="translate('+x+' 3)"><rect width="55" height="81" rx="8" fill="'+(available?'#184e40':'none')+
          '" stroke="'+(available?'#184e40':'#869d92')+'" stroke-width="2" '+(!available?'stroke-dasharray="5 5"':'')+'/>'+
          (available?'<rect x="5" y="6" width="45" height="62" rx="3" fill="#d4e9c9"/><circle cx="28" cy="74" r="3" fill="#edf4d6"/>'+
            text(28,44,i+1,24):text(28,44,i+1,21,'#64736b'))+text(28,109,available?'In':'Out',17)+'</g>';
      }).join(''),'d9-devices');
  const requests=(lastPaid=21)=>{
    let stock=5,successes=0;
    return [[2,20],[4,null],[3,lastPaid]].map(([qty,paid],i)=>{
      const before=stock,valid=qty>=1&&qty<=stock;
      const charge=valid?qty*4+10:null,ok=valid&&paid>=charge;
      if(ok){ stock-=qty; successes++; }
      return {i:i+1,qty,paid,before,valid,charge,ok,stock,successes};
    });
  };
  const hireRules='Start with 5 devices. Process three requests in order. Charge 4.00 per device plus 10.00 once per hire.';
  const ledger=(rows,seen)=>table(['No.','Qty','Paid','Left','Hires'],rows.map(r=>[
    hit(String(r.i),r.i===seen),r.qty,r.paid===null?'—':r.paid.toFixed(2),val(r.stock,r.i<=seen),val(r.successes,r.i<=seen)
  ]),'d9-test');
  page('20','Design an algorithm from a brief',['Read brief','Initialise','Check request','Find charge','Record hire'],n=>{
    const r=requests()[0];
    return lead(hireRules+' Display the number of successful hires after the last request.')+
      side(tag('Equipment desk · available stock')+devices(n===4?r.stock:5)+
        '<div class="d9-register">DevicesLeft '+val(n===4?3:5,n>=1)+' Successes '+val(n===4?1:0,n>=1)+'</div>'+
        note('Keep both whole-number counts between requests. Start them only once.'),
        slip('Request 1 of 3',[
          ['Quantity','2 devices'],['Available?',val('1 ≤ 2 ≤ 5',n>=2)],
          ['Charge',val('2 × 4.00 + 10.00 = 18.00',n>=3)],['Paid',val('20.00',n===4)]
        ],n===4?'Confirmed · 2.00 change':'')+
        [ask('Which two values must the desk remember when the next person arrives?'),
         ask('Require a positive request that fits stock. Can we offer two devices?'),
         ask('Show the charge before reading the payment. How often should we add 10.00?'),
         ask('If the buyer offers 20.00, which two values should change?'),
         lead('Only a successful payment changes stock and the count. What if the next buyer requests four?')][n],'d9-even');
  });

  page('20--part2','Place the loop and the stock check',['Predict','Start once','Request 1','Request 2','Request 3','Finish'],n=>{
    const rows=requests(),r=rows[Math.max(0,Math.min(n-2,2))];
    const tests=['DevicesLeft ← 5','Successes ← 0','FOR I ← 1 TO 3','    INPUT Quantity',
      '    IF (Quantity >= 1) AND','       (Quantity <= DevicesLeft) THEN',
      '        // Charge and check payment','    ELSE','        OUTPUT "Unavailable"','    ENDIF','NEXT I','OUTPUT Successes'];
    return side(code(tests.join('\n'),[[],[0,1], [2,3,4,5,6],[3,4,5,7,8],[3,4,5,6],[10,11]][n]),
      tag('Three requests · 5 devices at the start')+
      table(['No.','Quantity','Stock test'],rows.map(v=>[v.i,v.qty,v.i<n?hit(v.qty+' ≤ '+v.before+' · '+(v.valid?'Pass':'Fail'),v.i===r.i&&n<5):'—']),'d9-test')+
      [ask('Which statements must run once? Where should the success count be displayed?'),
       ask('FOR visits 1, 2 and 3. Predict the first test.'),
       lead('Request 1 pays 20.00 for a charge of 18.00. After the hire only three devices remain.'),
       ask('Four exceed the three remaining. Payment is skipped. Why must the loop still continue?'),
       ask('The last buyer requests all three remaining devices. Does passing this test guarantee payment?'),
       lead('Output the count once, after NEXT. Replace the comment with a payment test and the two updates. Check the next page.')][n]+
      note('Quantity is read afresh. A failed request leaves both stored counts unchanged.'));
  });

  page('20--part3','Track what survives each request',['Predict','Request 1','Request 2','Request 3','Output'],(n,s)=>{
    const rows=requests(+(s.amount||21)),last=rows[2],r=rows[Math.max(0,Math.min(2,n-1))];
    const inner='Charge ← Quantity * 4.00 + 10.00\nOUTPUT Charge\nINPUT Paid\nIF Paid >= Charge THEN\n    DevicesLeft ← DevicesLeft - Quantity\n    Successes ← Successes + 1\n    OUTPUT "Confirmed", Paid - Charge\nELSE\n    OUTPUT "Insufficient payment"\nENDIF';
    return tools(choice(s,'amount','21',{21:'21.00',22:'22.00',25:'25.00'},'Last payment'),note('Start with 5 devices and 0 hires. Only valid quantities reach this code.'))+
      side(tag(n===2?'Skipped · insufficient stock':'Inside the valid branch')+code(inner,n===1||n===3?(r.ok?[3,4,5,6]:[3,7,8]):[]),
        devices(n?r.stock:5)+ledger(rows,n)+
        [ask('The first request is for two. Predict the charge, change and stock.'),
         ask('18.00 due. Change 2.00. Can four devices be supplied next?'),
         lead('Unavailable. No price or payment is needed. Request 3 fits. What must it pay?'),
         lead('3 × 4.00 + 10.00 = 22.00. '+(last.ok?'Confirmed. Change '+(last.paid-22).toFixed(2)+'.':'Insufficient payment. Both counts stay unchanged.')),
         lead('Final output · '+val(last.successes)+' successful '+(last.successes===1?'hire':'hires')+'. '+last.stock+' devices remain. Try another last payment.')][n]);
  });

  page('20--mean','Conditional means · test the count',['Inspect','Select','Accumulate','Check count','Output'],(n,s)=>{
    const values=({some:[4,0,5],none:[0,-1],one:[-1,4,0]})[s.set||'some'];
    const kept=values.filter(v=>v>0),sum=kept.reduce((a,b)=>a+b,0),count=kept.length;
    const marks=values.map((v,i)=>{
      const yes=v>0,x=30+i*117,y=137-20*v;
      return '<g transform="translate('+x+' 0)">'+
        '<rect x="22" y="'+Math.min(137,y)+'" width="56" height="'+Math.max(2,Math.abs(20*v))+'" fill="'+
          (n&&yes?'#176964':n?'#c6734d':'#8fa99e')+'"/>'+
        text(50,v<0?178:y-8,v,21)+text(50,206,n?(yes?'Add':'Skip'):'Read '+(i+1),18)+'</g>';
    }).join('');
    return tools(choice(s,'set','some',{some:'4, 0, 5',none:'0, −1',one:'−1, 4, 0'},'Readings'),
      note('Average positive readings only. Start Total and Count at zero.'))+
      side(svg(390,213,'Readings relative to zero. Only values above zero qualify.',
        '<path d="M18 37H382 M18 57H382 M18 77H382 M18 97H382 M18 117H382 M18 157H382" stroke="#c7d5cd"/>'+
        '<path d="M18 137H382" stroke="#284d40" stroke-width="2"/>'+text(8,143,0,16)+marks,'d9-readings')+
        '<div class="d9-register">Total '+val(sum,n>=2)+' Count '+val(count,n>=2)+'</div>',
        tag('After the last reading')+
        code('IF Count > 0 THEN\n    OUTPUT Total / Count\nELSE\n    OUTPUT "No readings"\nENDIF',n<3?[]:n===3?0:count?1:[2,3])+
        [ask('Which inputs should change both the total and the count?'),
         ask('Add a qualifying reading to Total. Add one to Count. What will each hold?'),
         ask('Which value is the denominator? Can the program divide safely?'),
         ask(count?'Count is positive. Calculate the mean.':'Count is zero. Which output avoids division?'),
         lead(count?'Output · '+sum+' ÷ '+count+' = '+val(sum/count)+'. Try the set with no positive readings.':
           'Output · “No readings”. Division is skipped. Where would you display Count if both paths needed it?')][n],'d9-even');
  });
}
if(typeof module!=='undefined'&&module.exports)module.exports=registerDesign;
else registerDesign(window.S9,window.Section9Models);
