function registerDesk(S9) {
  'use strict';
  const {walk,pick,code,table,lead,ask,note,hit,esc}=S9;
  const price=2500;
  const cash=cents=>(cents/100).toFixed(2);
  const truth=ok=>ok?'TRUE':'FALSE';
  const pair=(left,right,kind='')=>'<div class="dk-pair '+kind+'"><div>'+left+'</div><div>'+right+'</div></div>';
  const big=value=>'<p class="dk-result">'+value+'</p>';
  const small=value=>'<div class="dk-label">'+value+'</div>';
  const choices=(...items)=>'<div class="dk-choices">'+items.join('')+'</div>';
  const tap=(key,value,label,active,go,cls='')=>'<button type="button" class="'+cls+'" data-pick="'+key+'" data-value="'+value+
    '" aria-pressed="'+active+'"'+(go==null?'':' data-go="'+go+'"')+'>'+label+'</button>';
  const svg=(w,h,label,body,cls='')=>'<svg class="dk-art '+cls+'" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+label+'">'+body+'</svg>';
  const text=(x,y,t,cls='')=>'<text x="'+x+'" y="'+y+'" class="'+cls+'" text-anchor="middle">'+t+'</text>';
  const barcode='<span class="dk-bars" aria-hidden="true"></span>';

  // Each chair is a seat. The group need not sit together. Highlighting is a trial, not a sale.
  function theatre(free,needed=0,show=''){
    const seats=Array.from({length:8},(_,i)=>{
      const taken=i>=free, chosen=!taken&&i<needed, tone=taken?'#cdd4cf':chosen?'#f6ba60':'#cee7da';
      const edge=taken?'#70837c':chosen?'#944422':'#2a6b57';
      return '<g transform="translate('+(18+i*43+(i>=4?17:0))+' 49)" stroke="'+edge+'" stroke-width="1.55">'+
        '<path d="M4 24V9Q4 2 11 2H23Q30 2 30 9V24" fill="'+tone+'"/>'+
        '<rect x="3" y="22" width="28" height="13" rx="5" fill="'+tone+'"/>'+
        '<rect x="0" y="17" width="5" height="16" rx="2" fill="'+edge+'"/><rect x="29" y="17" width="5" height="16" rx="2" fill="'+edge+'"/>'+
        '<path d="M8 35v5m18-5v5" stroke-width="3"/>'+
        (taken?'<path d="M12 8L22 18M22 8L12 18" stroke="#475851" stroke-width="2.6"/>':'')+
        '<g stroke="none">'+text(17,57,i+1,'dk-seat-id')+'</g></g>';
    }).join('');
    return svg(389,116,(show?'Show '+show+'. ':'')+free+' free seats.'+(needed?' Testing '+needed+' seats.':''),
      '<path d="M51 2H338L327 26Q195 46 62 26Z" fill="#174c40"/>'+
      text(194,22,show?'SHOW '+show:'STAGE','dk-white')+seats,'dk-theatre');
  }
  const products={
    seats:{needed:['quantity','seats'],job:'One show. Can Mina’s group fit? They can sit apart and pay later.',
      how:'Compare the request with free seats. Payment has no effect on capacity.',result:'3 ≤ 8 · Yes, they fit.'},
    bill:{needed:['quantity','price'],job:'Find the basic cost of Mina’s tickets before discounts.',
      how:'Multiply the number of tickets by the unit price. The poster colour cannot change the bill.'},
    poster:{needed:['event','colour','price'],job:'Reprint the poster with the event name, background colour and advertised price.',
      how:'Use the title, blue background and price. A customer’s order has no place on a public poster.'}
  };
  const ticketFacts=[
    ['event','Event name','School concert'],['buyer','Customer','Mina'],['email','Email','mina@example.com'],
    ['quantity','Tickets requested','3'],['price','Ticket price','$25.00'],['seats','Seats available','8'],
    ['method','Payment method','Card'],['colour','Poster colour','Blue']
  ];
  const ticketHeader=(title,number)=>'<header><b>'+title+'</b>'+barcode+'<span>№ '+number+'</span></header>';
  function ticket(n,s,model){
    return '<div class="dk-ticket">'+ticketHeader('Ticket desk','014')+'<div class="dk-facts">'+
      ticketFacts.map(([key,name,value])=>{
        const selected=s[key]==='1', needed=model.needed.includes(key);
        const state=n?(needed?' dk-keep':' dk-drop'):'';
        return tap(key,selected?'0':'1','<i aria-hidden="true">'+(selected?'✓':'')+'</i><span>'+name+
          '</span><strong>'+value+'</strong>'+(n?'<small>'+(needed?'Keep':'Omit')+'</small>':''),selected,0,'dk-fact'+state);
      }).join('')+'</div></div>';
  }
  function poster(){
    return svg(400,121,'Blue school concert poster, tickets $25',
      '<rect x="0" y="2" width="400" height="117" rx="4" fill="#245483"/>'+
      '<path d="M0 72Q59 116 112 73T228 72T344 72T460 72V119H0Z" fill="#3178ab"/>'+
      '<circle cx="337" cy="60" r="42" fill="#f6bf6e"/>'+
      text(337,70,'$25','dk-fee')+text(146,66,'School concert','dk-poster-title'));
  }
  walk('s9-u01','Abstraction',['Choose','Check fields','Apply model'],(n,s)=>{
    const key=s.task||'seats', model=products[key];
    const chosen=ticketFacts.filter(([k])=>s[k]==='1').map(([k])=>k);
    const missing=model.needed.filter(f=>!chosen.includes(f)),extra=chosen.filter(k=>!model.needed.includes(k));
    const evidence=key==='seats'?(n===1?'':theatre(8,n===2?3:0)):n<2?'':key==='poster'?poster():
      '<div class="dk-lineitem"><span>Basic price</span><b>3 × $25.00</b><strong>$75.00</strong></div>';
    const verdict=chosen.length===0?'Check the marked fields against your prediction.':
      missing.length||extra.length?missing.length+' needed fields missing · '+extra.length+' extra.':'Your selection keeps exactly the facts this task needs.';
    return pair(ticket(n,s,model),
      pick('task',key,{seats:'Seats',bill:'Cost',poster:'Poster'},'Task')+
      (n===2?'':lead(model.job))+evidence+
      (!n?ask('Select the facts the program needs on the ticket. Give a reason for each choice.')+
        note('Each field holds one fact. A module is part of a program. Focus on its job.'):
       n===1?ask(verdict)+note(model.how)+ask('Use just the retained facts. What should the module produce?'):
       (key==='seats'?big(model.result):'')+
       '<p class="dk-rule"><b>Abstraction</b> keeps relevant facts and removes detail a task does not need. A simpler model is easier to design and implement.</p>'+
       ask('Change tasks. Which facts matter now?')+
       '<small>Definition · 9618/23 M/J 2023 Q7(a)(i) · 1 mark<br>Advantage · 9618/21 M/J 2024 Q7(a)(i) · 1 mark</small>'),'dk-ticket-grid');
  });

  walk('s9-u02','Abstract models · venue or performance?',['Choose','Use total','Check show'],(n,s)=>{
    const show=s.show||'A', amount=Number(s.tickets||2), free=show==='A'?8:0;
    const aggregate=amount<=8, specific=amount<=free;
    const test=(available,ok)=>amount+' ≤ '+available+' ? '+truth(ok)+' · '+(ok?'Accept':'Reject');
    return pair('<div class="dk-house">'+['A','B'].map(id=>'<div class="'+(id===show?'dk-requested':'')+'">'+
      theatre(id==='A'?8:0,n===2&&id===show&&specific?amount:0,id)+'<b>'+(id==='A'?8:0)+' free</b></div>').join('')+
      '<div class="dk-sum"><span>All performances</span><b>8 free</b></div></div>',
      choices(pick('show',show,{A:'A',B:'B'},'Show'),pick('tickets',String(amount),{1:'1',2:'2',8:'8',9:'9'},'Tickets'))+
      lead('The group can sit apart. Everyone must attend show '+show+'.')+
      small('One venue total')+big(n?test(8,aggregate):'8 free · enough?')+
      (n===2?small('One record for show '+show)+big(test(free,specific))+
        ask(aggregate!==specific?'A venue total can accept a request for a full show. It hides which seats belong to each show.':
          amount>8?'Both reject 9. Try 2 for B to expose the difference.':'Both agree for A. Switch to B and try the same request.')+
        note('Store two fields in each record, ShowID and FreeSeats. Each field holds one fact.'):
        ask(n?'Does the total tell us how many seats belong to '+show+'?':'Predict the decision using just the total. Then check the requested row.')));
  });

  const identifiers=[
    ['Buyer','Customer name','"Mina"','STRING','A name can contain several characters. CHAR stores one.'],
    ['Quantity','Number of tickets','3','INTEGER','Tickets are counted in whole numbers.'],
    ['TicketPrice','Price of one ticket','25.00','REAL','Prices may include cents, even if this one ends in .00.'],
    ['HasPaid','Paid in full?','FALSE','BOOLEAN','Payment is either complete or incomplete.']
  ];
  walk('s9-u03','Identifier tables',['Inspect','Check type','Complete table'],(n,s)=>{
    const index=Number(s.fact||0),[name,meaning,value,type,why]=identifiers[index];
    const answer=s['type'+index];
    const question=lead('An algorithm gives precise steps to solve a problem. To bill Mina, read the quantity, multiply by the price and display the cost.');
    if(n===2)return question+table(['Purpose','Identifier','Example','Data type'],
      identifiers.map(([id,label,v,t])=>[label,hit(id,id===name),v,t]),'dk-types')+
      ask('An identifier names a data item. Choose a meaningful name and a type that fits every permitted value.')+
      note('Mina has not paid, so HasPaid is FALSE. A price such as 25.50 needs a fractional part. A single seat row letter, such as A, could use CHAR.');
    return question+pair('<div class="dk-ticket dk-order">'+ticketHeader('Bill details','014')+
      identifiers.map(([,label,v],i)=>tap('fact',i,'<span>'+label+'</span><strong>'+v+'</strong>',index===i,0,'dk-item')).join('')+'</div>',
      small('Choose a detail on the bill')+big(meaning+' · '+value)+
      note(n?'One possible identifier is <b>'+name+'</b>.':'An identifier names a data item. Suggest a meaningful name before choosing its type.')+
      pick('type'+index,answer||'',{STRING:'STRING',CHAR:'CHAR',INTEGER:'INTEGER',REAL:'REAL',BOOLEAN:'BOOLEAN'},'Type',1)+
      (n?ask((answer?answer===type?'Correct. ':'Try '+type+'. ':'Use '+type+'. ')+why):ask('Which type would let us store every valid value?')));
  });
  const stub=(name,count,selected)=>'<div class="dk-stub'+(selected?' dk-current':'')+'"><strong>'+name+'</strong>'+barcode+
    '<span>'+count+' tickets</span></div>';
  walk('s9-u03--values','Variables and constants',['Declare','Initialise','First sale','Next sale'],(n,s)=>{
    const order=s.first||'mina', mina=order==='mina';
    const sales=mina?[['Mina',3],['Arun',2]]:[['Arun',2],['Mina',3]];
    const [[first,a],[second,b]]=sales;
    return pair(pick('first',order,{mina:'Mina',arun:'Arun'},'First buyer')+
      '<div class="dk-stubs">'+sales.map(([name,q],i)=>stub(name,q,n===i+2)).join('')+'</div>'+
      code('CONSTANT TicketPrice = 25.00\nDECLARE Quantity, TicketsSold : INTEGER\nTicketsSold ← 0\nINPUT Quantity\nTicketsSold ← TicketsSold + Quantity',n===0?[0,1]:n===1?2:[3,4]),
      small('One run · two sales')+table(['After','TicketPrice','Quantity','TicketsSold'],[
        ['Declare','25.00','—','—'],['Set up','25.00','—','0'],[first,'25.00',a,'0 + '+a+' = '+a],[second,'25.00',b,a+' + '+b+' = 5']
      ].map((r,i)=>r.map((v,j)=>i>n&&j?'·':hit(v,i===n))),'dk-ledger')+
      note('DECLARE gives a variable a name and type. ← stores a value. Repeat lines 4–5 for each sale. A dash means unset, a dot means a later step.')+
      ask(['Does declaring a variable give it a value? What should the sales count start at?',
        'Start the count at zero. What will the first sale put in Quantity and TicketsSold?',
        'Repeat lines 4 and 5 for the next sale. Which value will be replaced, and which will grow?',
        'A constant stays fixed during a run. Variables can change. Quantity holds the latest input and TicketsSold keeps a running count.'][n]));
  });

  // Keep the customer display independent of the store. Only OUTPUT writes to it.
  function display(rows,capacity=1,label='Customer display'){
    return '<div class="dk-terminal"><div class="dk-bezel"><i></i>'+label+'</div><samp aria-live="polite" class="dk-screen'+
      (capacity>1?' dk-tall':'')+'">'+(rows.length?rows.map(v=>'<span>'+esc(String(v))+'</span>').join(''):
      '<span class="dk-cursor" aria-label="Blank screen"></span>')+'</samp></div>';
  }
  const memory=(rows,changed='')=>'<dl class="dk-memory">'+rows.map(([id,val])=>'<div'+(id===changed?' class="dk-write"':'')+
    '><dt>'+id+'</dt><dd>'+(val==null?'<span>No value</span>':val)+'</dd></div>').join('')+'</dl>';
  const amount=q=>pick('qty',String(q),{1:'1',2:'2',3:'3',4:'4'},'Quantity');
  const eligibility=student=>pick('student',student,{yes:'TRUE',no:'FALSE'},'Student');
  const read='INPUT Quantity',assign='Total ← Quantity * 25.00',output='OUTPUT Total';
  const run=(controls,lines,current,prompt,view,help)=>pair(controls+code(lines.join('\n'),current)+ask(prompt),
    small('Program memory')+view+note(help),'dk-run');

  walk('s9-u04','Sequence and assignment',['Predict','Declare Quantity','Declare Total','Read','Assign','Display'],(n,s)=>{
    const q=Number(s.qty||2),total=cash(q*price);
    const lines=['DECLARE Quantity : INTEGER','DECLARE Total : REAL',read,assign,output];
    const vars=[];
    if(n>=1)vars.push(['Quantity',n>=3?q:null]);
    if(n>=2)vars.push(['Total',n>=4?total:null]);
    return run(amount(q),lines,n?n-1:[],[
      'The buyer wants '+q+' ticket'+(q===1?'':'s')+'. Predict the final amount. When will it first appear?',
      'The name and type are known. Has Quantity received a number yet?',
      'Both variables now exist. Which one will get the buyer’s input?',
      'Read the right side of line 4. What value should replace the empty Total?',
      'Total now holds '+total+'. Is that amount visible to the customer?',
      'Which line stored the answer? Which line displayed it?'
    ][n],'<div class="dk-register">'+(vars.length?memory(vars,n===3?'Quantity':n===4?'Total':''):small('No variables declared yet'))+'</div>'+
      display(n===5?[total]:[]),[
      'Pseudocode describes an algorithm for a person to follow. In a sequence, run each instruction in order.',
      'DECLARE gives a variable a name and type. INTEGER allows whole numbers.',
      'REAL allows fractional prices. Neither declaration sets an initial value.',
      'INPUT stores the buyer’s entry in Quantity. The * operator multiplies by the price per ticket.',
      'Assignment first evaluates '+q+' × 25.00. The ← symbol stores the result in the variable on the left.',
      'OUTPUT reads Total and displays its value. Both stored values stay the same.'
    ][n]);
  });

  walk('s9-u04--experiment','Input, assignment and output',['Arrange','Read input','Run line 2','Check line 3'],(n,s)=>{
    const q=Number(s.qty||3),order=s.order||'normal',bad=order==='early',total=cash(q*price);
    const stored=!bad&&n>=2,stopped=bad&&n>=2;
    return run(choices(amount(q),pick('order',order,{normal:'Calculate first',early:'Output first'},'Order')),
      bad?[read,output,assign]:[read,assign,output],n?stopped?1:n-1:[],
      !n?'The variables are already declared. Will this order let the customer see a price?':
      n===1?'What will line 2 try to read? Is that value available?':
      stopped?n===2?'Stop here. Can the program reach line 3 in this run?':'Repair the order. Select Calculate first and run the same input.':
      n===2?'The calculation is complete. What is still missing from the screen?':
      'Move OUTPUT before the assignment. Predict what will go wrong.',
      memory([['Quantity',n?q:null],['Total',stored?total:null]],n===1?'Quantity':stored&&n===2?'Total':'')+
      display(n===3&&stored?[total]:[]),
      stopped?'<b>Stopped at line 2.</b> Total has no value to display. '+(n===3?'Line 3 is never executed. Set Total before reading it.':'An unassigned variable cannot be assumed to hold zero.'):
      n===3?'Line 2 stored '+total+'. Only line 3 sent it to the screen.':'Use the same input in both orders. Watch memory and the screen separately.');
  });

  walk('s9-u04--output','OUTPUT · text, variables and expressions',['Predict','Read','Assign','Print text','Print both','Print product'],(n,s)=>{
    const q=Number(s.qty||3),total=q*price/100;
    const lines=[read,assign,'OUTPUT "Total"','OUTPUT "Total", Total','OUTPUT Quantity * 25.00'];
    return run(amount(q),lines,n?n-1:[],[
      'Predict the three lines on the display. Which ones will contain a number?',
      'Will the calculation on line 2 write anything to the display?',
      'Line 3 uses quotation marks. Will the customer see a word or a number?',
      'Line 4 uses Total twice. What will the second occurrence contribute?',
      'Line 5 does its own calculation. Does it also change the stored Total?',
      'Why do lines 4 and 5 end with the same number?'
    ][n],memory([['Quantity',n?q:null],['Total',n>=2?cash(total*100):null]],n===1?'Quantity':n===2?'Total':'')+
      display(['Total','Total '+total,total].slice(0,Math.max(0,n-2)),3),
      ['This display omits trailing decimal zeros. Each OUTPUT starts a new line.',
       'INPUT reads the quantity. The screen is still blank.',
       'Assignment updates memory. No OUTPUT has run yet.',
       'A quoted string is literal text. The quotation marks themselves do not appear.',
       'The quoted text supplies the label. The unquoted identifier supplies its stored value.',
       'OUTPUT can evaluate an expression and display its result in one statement. There is no assignment on line 5.'][n]);
  });

  function ruler(cm,converted){
    let ticks='';
    for(let i=0;i<=40;i++){
      const x=24+10*i;
      ticks+='<path d="M'+x+' 75v'+(i%10===0?28:i%5===0?21:11)+'" stroke="#416355" stroke-width="1.6"/>';
      if(i%10===0)ticks+=text(x,126,converted?i*5:i/20);
    }
    const end=24+2*cm;
    return svg(448,155,'Measure '+(converted?cm+' centimetres':cm/100+' metres'),
      '<path d="M24 40H'+end+'V66H24Z" fill="#337d75"/><path d="M24 40H'+end+'" stroke="#195847" stroke-width="3"/>'+
      '<rect x="9" y="75" width="430" height="60" rx="5" fill="#fce5b1"/>'+ticks+
      '<path d="M'+end+' 29V111" stroke="#a44824" stroke-width="3"/>'+
      text(Math.min(end,394),21,(converted?cm+' cm':(cm/100).toFixed(2)+' m'),'dk-mark'),'dk-ruler');
  }
  walk('s9-u05','Structured English to pseudocode',['Declare','Read','Convert','Display'],(n,s)=>{
    const cm=Number(s.cm||125),m=(cm/100).toFixed(2);
    return pair(lead('Read a length in metres, convert it to centimetres and display the result once.')+
      code('DECLARE Metres, Cm : REAL\nINPUT Metres\nCm ← Metres '+(n<2?'___':'*')+' 100\nOUTPUT Cm',n)+
      ask(['Which statement will read the length? Which variable will hold it?',
        'Metres holds '+m+'. There are 100 cm in one metre. Should we multiply or divide?',
        m+' × 100 = '+cm+'. Which statement will display this value?',
        'The length is unchanged. To display metres instead, which calculation would you remove and what would you output?'][n])+
      note('Pseudocode expresses an algorithm in a standard form. Match each action to a statement.'),
      pick('cm',String(cm),{75:'0.75 m',125:'1.25 m',150:'1.50 m',200:'2.00 m'},'Length')+
      ruler(cm,n>=2)+memory([['Metres',n?m:null],['Cm',n>=2?cm:null]],n===1?'Metres':n===2?'Cm':'')+
      display(n===3?[cm]:[],1,'Output · cm'));
  });

  const discountLines=['IF Student THEN','    Total ← Subtotal * 0.90','ELSE','    Total ← Subtotal','ENDIF',output];
  walk('s9-u06','Selection with IF',['Predict','Test','Choose branch','Rejoin','Display'],(n,s)=>{
    const student=s.student||'yes',ok=student==='yes',total=cash(ok?4500:5000);
    return run(eligibility(student),discountLines,[[],0,ok?1:[2,3],4,5][n],[
      'Two tickets cost 50.00. Students get 10% off. Which assignment will run?',
      'Student is '+truth(ok)+'. Which value will be stored in Total?',
      ok?'Why does multiplying by 0.90 leave the right amount?':'Why does Total keep the full price?',
      'Both branches reach ENDIF. How many amounts will be displayed?',
      'Switch Student and trace the other path. Which line is common to both?'
    ][n],memory([['Subtotal','50.00'],['Student',truth(ok)],['Total',n>=2?total:null]],n===2?'Total':'')+
      display(n===4?[total]:[]),[
      'Selection uses a condition to choose which instructions to execute.',
      'IF tests a Boolean value. TRUE selects THEN. FALSE selects ELSE.',
      ok?'Pay 90% of 50.00. Store 45.00 and skip the ELSE branch.':'Copy Subtotal into Total. The discount instruction is skipped.',
      'The selection ends here. The instruction after ENDIF runs in both cases.',
      'The same OUTPUT displays 45.00 for a student or 50.00 for another buyer.'
    ][n]);
  });

  walk('s9-u06--experiment','Selection · IF without ELSE',['Predict','Read','Set price','Read Student','Test','Trace path','Check Total','Display'],(n,s)=>{
    const q=Number(s.qty||2),student=s.student||'yes',ok=student==='yes',full=cash(price*q),total=cash((ok?2250:price)*q);
    return run(choices(amount(q),eligibility(student)),
      [read,assign,'INPUT Student','IF Student THEN','    Total ← Total * 0.90','ENDIF',output],
      [[],0,1,2,3,ok?4:[3,5],5,6][n],[
        'There is no ELSE here. If Student is FALSE, will Total have a value?',
        'Which line sets the price for every buyer?',
        'The full price is already in memory. What input is still needed?',
        'Student is '+truth(ok)+'. Predict whether Total will be replaced.',
        'If the condition is FALSE, where will execution resume?',
        ok?'The assignment reads the old Total first. What amount has it now stored?':'Which amount survived when we skipped line 5?',
        'At ENDIF, which line last wrote to Total? Predict the customer display.',
        'Keep the quantity fixed and switch Student. Why does this version work without ELSE?'
      ][n],
      memory([['Quantity',n?q:null],['Total',n>=5?total:n>=2?full:null],['Student',n>=3?truth(ok):null]],
        n===1?'Quantity':n===2||n===5&&ok?'Total':n===3?'Student':'')+display(n===7?[total]:[]),
      n<4?'Trace the full price before testing eligibility.':n===4?'Only a TRUE test executes line 5.':
      ok?'Line 5 replaces '+full+' with '+total+'. A FALSE test would leave the full price from line 2 in place.':
        'Line 2 already stored '+full+'. FALSE skips the discount and leaves this value in Total.');
  });

  walk('s9-u06--equal','Selection · testing equality',['Predict','Test','Display','Compare tests'],(n,s)=>{
    const paid=Number(s.paid||4500),test=s.test||'inclusive',inclusive=test==='inclusive',op=inclusive?'>=':'>';
    const result=inclusive?paid>=4500:paid>4500;
    const controls=choices(pick('paid',String(paid),{4499:'44.99',4500:'45.00',4501:'45.01'},'Paid'),
      pick('test',test,{strict:'&gt;',inclusive:'&gt;='},'Test'));
    const lines='IF Paid '+op+' Total THEN\n    OUTPUT "Paid"\nELSE\n    OUTPUT "Too little"\nENDIF';
    const comparison=table(['Paid','Total','Paid &gt; Total','Paid &gt;= Total'],[4499,4500,4501].map(v=>
      [cash(v),'45.00',truth(v>4500),truth(v>=4500)].map(item=>hit(item,v===4500))),'dk-tests');
    return pair(controls+code(lines,n===0?[]:n===1?0:result?1:[2,3])+
      ask(['The bill is 45.00. Should an exact payment be accepted? Predict this program’s message.',
        cash(paid)+' '+esc(op)+' 45.00 is '+truth(result)+'. Which output will run?',
        paid===4500&&!inclusive?'The full amount was paid. Why did the program reject it?':'Try both tests at exactly 45.00. Which one accepts payment in full?',
        'Which input exposes the difference? Why would testing 44.99 and 45.01 alone miss it?'][n]),
      (n===3?comparison:small('Payment desk')+memory([['Total','45.00'],['Paid',cash(paid)]])+
        big(n?cash(paid)+' '+esc(op)+' 45.00 · '+truth(result):'Which branch?'))+
      display(n>=2?[result?'Paid':'Too little']:[])+
      note(n===3?'Use HasPaid ← Paid &gt;= Total. The Boolean is TRUE when the amount is greater than or equal to the bill.':
        'Paid is the amount received (REAL). HasPaid is a Boolean that records whether the payment covers the bill.'));
  });
}
if(typeof module!=='undefined'&&module.exports)module.exports=registerDesk;
else registerDesk(window.S9);
