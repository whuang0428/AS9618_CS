function registerExpressions(api,models) {
  'use strict';
  const {walk,pick,code,table,split,tag,lead,ask,note,hit,esc}=api;
  const page=(id,...rest)=>walk('program-booking-'+id,...rest);
  const pair=(a,b,cls='')=>split(a,b,'ex11 '+cls);
  const yn=b=>b?'TRUE':'FALSE', money=v=>v.toFixed(2);
  const stamp=(label,value)=>`<div class="ex11-read"><small>`+esc(label)+'</small><samp>'+esc(value)+'</samp></div>';
  const screen=(...lines)=>stamp('OUTPUT',lines.join('\n'));
  const rule=s=>'<div class="ex11-rule">'+s+'</div>';
  const pine='#153f39',green='#176956',rust='#a3431e',wash='#dcebe0',dim='#6c8179',gold='#ffdfa1';
  const svg=(w,h,label,art)=>`<svg class="ex11-figure" role="img" viewBox="0 0 ${w} ${h}" aria-label="${esc(label)}">${art}</svg>`;
  const txt=(x,y,v,size=21,c=pine,anchor='middle')=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="${anchor}" font-size="${size}" font-weight="620">${esc(v)}</text>`;
  const path=(d,c=pine,w=2,fill='none')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="${fill}"/>`;

  function docket(n,k){
    return svg(490,118,`Box office, order 0072. ${n} seats at 12.50 each.`,
      path('M8 8H482V51a10 10 0 0 0 0 20V109H8V71a10 10 0 0 0 0-20Z',pine,2,'#fff5d8')+
      '<path d="M308 9v99" stroke="#9f7b46" stroke-width="2" stroke-dasharray="5 5"/>'+
      txt(29,41,'BOX OFFICE',20,pine,'start')+txt(279,41,'0072',24,k===5?rust:pine,'end')+
      txt(29,83,`${n} seats × 12.50`,28,k===1||k===6?rust:pine,'start')+
      txt(391,41,'TOTAL',18)+txt(391,85,k<7?'?':money(n*12.5),33,rust));
  }
  page('data','Variables and constants',['Read the order','Define Rate','Declare Code','Declare Seats','Declare Total','Store text','Store quantity','Calculate'],(k,s)=>{
    const n=Number(s.qty||3);
    const rows=[['Rate','Constant','12.50',1],['Code','STRING','"0072"',5],['Seats','INTEGER',n,6],['Total','REAL',money(n*12.5),7]];
    const msg=['The box office keeps one price for this show. Which order details can change?',
      'A constant keeps its value during a run. Use = in its definition. A literal is a value written directly in the program.',
      'DECLARE gives a variable a name and a type. It has no value yet. Why should Code be text?',
      'Seats counts whole tickets. Is an unassigned INTEGER the same as zero?',
      'Total can have a fractional part. Which names still need values?',
      'The assignment arrow stores the value on its right. STRING keeps both leading zeros.',
      'Read the two stored values for Seats * Rate. What should go into Total?',
      'A variable can change. Try another order. Which values change even though Rate stays fixed?'];
    return pair(pick('qty',n,{2:'2 seats',3:'3 seats'},'Order')+docket(n,k)+
      code(`CONSTANT Rate = 12.50\nDECLARE Code : STRING\nDECLARE Seats : INTEGER\nDECLARE Total : REAL\nCode ← "0072"\nSeats ← ${n}\nTotal ← Seats * Rate`,k-1),
      table(['Name','Kind or type','Stored'],rows.map(([a,b,v,at],i)=>[a,b,k<=i?'—':hit(k<at?'Unassigned':v,k===at||k===i+1)]))+
      (k===0?note('A dash means this name has not been introduced.'):k===7?rule(n+' × 12.50 = '+money(n*12.5)):'')+ask(msg[k]));
  });
  page('data--part2','Why use a named constant?',['First version','Counter','Web','Change the rate','Rebuild','Check both'],(k,s)=>{
    const copied=s.source==='repeat',next=k>=3,price=next?14:12.5,web=copied?12.5:price;
    const listing=copied?`CounterCost ← 2 * ${money(price)}\nWebCost ← 3 * 12.50`:
      `CONSTANT Rate = ${money(price)}\nCounterCost ← 2 * Rate\nWebCost ← 3 * Rate`;
    const bill=(where,n,r,ready)=>`<div class="ex11-bill"><b>${where}</b><div>${n} × ${money(r)}</div><strong>${ready?money(n*r):'?'}</strong></div>`;
    const focus=copied?[-1,0,1,0,0,1]:[-1,1,2,0,1,2];
    return pair(pick('source',s.source||'name',{name:'Named rate',repeat:'Repeated price'},'Source')+
      note(next?'New version · every ticket should cost 14.00':'First version · every ticket costs 12.50')+
      code(listing,focus[k]),
      '<div class="ex11-receipts">'+bill('Counter',2,price,next?k>=4:k>=1)+bill('Web',3,web,next?k===5:k>=2)+'</div>'+
      ask(['Two tickets at the counter, three online. Predict the first bill.',
        'What should the web customer pay?',
        'Both channels use the same price. The price will rise to 14.00. How many edits are needed?',
        'The old run has ended. Only the first line was edited. Check each use of the price.',
        'Will the web customer also pay the new rate?',
        copied?'Web still charges 37.50. The missed edit costs 4.50. Try the named rate.':
        'Rate names the ticket price. One definition updates both bills and avoids inconsistent prices. Try a missed edit.'][k]));
  });

  page('assignment','INPUT, assignment and OUTPUT',['Start','Prompt','Read','Copy','Evaluate','Replace','Display'],(k,s)=>{
    const n=Number(s.reply||3);
    const listing='OUTPUT "Enter seats"\nINPUT Seats\nSavedSeats ← Seats\nSeats ← Seats + 1\nOUTPUT Seats, " ", SavedSeats';
    return pair(note('Seats and SavedSeats are INTEGER variables.')+code(listing,[-1,0,1,2,3,3,4][k])+
      (k===4?rule(`Seats + 1 = ${n} + 1 = ${n+1}`):''),
      pick('reply',n,{3:'3',6:'6'},'Keyboard reply')+screen(k?'Enter seats':'',...(k===6?[`${n+1} ${n}`]:[]))+
      table(['Seats','SavedSeats'],[[hit(k>=2?k>=5?n+1:n:'—',k===2||k===5),hit(k>=3?n:'—',k===3) ]])+
      ask(['The clerk needs a prompt before typing. What will line 1 display?',
        'OUTPUT displays text. Which line waits for a reply?',
        'INPUT stored the typed number. What will line 3 copy?',
        'Read the current Seats on the right of the arrow first.',
        'The new value is ready. Which variable will be replaced?',
        'Predict the final line. The quoted space separates the two numbers.',
        'Only OUTPUT writes to this display. What did the user type, and which value stayed unchanged?'][k]));
  });
  page('assignment--experiment','Track two independent values',['Prepare','Declare','Assign','Copy','Update','Display'],(k,s)=>{
    const seats=Number(s.initial||3),increment=Number(s.add??1);
    const t=models.prepare('assignment',{seats,increment}),f=t.frames[k];
    const rows=t.frames.slice(1,k+1).map(r=>[r.line,...['Seats','SavedSeats'].map(name=>hit(r.variables[name]??'—',r.line===f.line&&r.line<5&&r.line>1&&(r.line===3)===(name==='SavedSeats')))]);
    return pair(pick('initial',seats,{3:'3',6:'6'},'Initial seats')+pick('add',increment,{0:'0',1:'1',2:'2'},'Extra seats')+
      code(t.code.join('\n'),k-1),
      table(['Line','Seats','SavedSeats'],rows.length?rows:[['—','—','—']])+screen(...f.output)+
      ask(['This program sets Seats directly. Which line supplies the starting value?',
        'Both are unassigned. What does line 2 store?',
        'Predict the value after the copy.',
        `Which column will line 4 write to? Evaluate ${seats} + ${increment} first.`,
        'Predict the display, including the separator.',
        'Try adding zero. Does equal output prove the two names share storage?'][k]));
  });

  function minutes(n,k){
    const hours=Math.floor(n/60),left=n%60;
    let art=txt(19,26,'Screening · minutes',21,pine,'start')+txt(505,26,n+' min',23,rust,'end');
    for(let i=0;i<3;i++){
      const x=21+162*i,len=Math.min(60,Math.max(0,n-60*i));
      art+=`<rect x="${x}" y="51" width="156" height="59" fill="#e0e6de"/>`;
      if(len)art+=`<rect x="${x}" y="51" width="${len*2.6}" height="59" fill="${k<1?dim:len===60?green:rust}"/>`;
      if(k>=1&&i<hours)art+=txt(x+78,88,'1 hour',21,'white');
      for(let j=1;j<6;j++)art+=path(`M${x+26*j} 110v-9`,'#fff',2);
      art+=txt(x,137,i*60,19);
    }
    art+=txt(501,137,180,19);
    if(k>=2)art+=txt(262,177,`${hours} whole hour${hours===1?'':'s'}  +  ${left} min`,23,rust);
    return svg(526,190,n+' minutes split into groups of 60',art);
  }
  page('arithmetic','Whole hours and leftover minutes',['Measure','DIV','MOD','Rebuild','Operator order','Brackets'],(k,s)=>{
    const n=Number(s.minutes||125),h=Math.floor(n/60),r=n%60;
    const formula=[n+' min',n+' DIV 60 = '+h,n+' MOD 60 = '+r,n+' = '+h+' × 60 + '+r];
    const questions=['Each block holds 60 minutes. How many blocks fill completely?',
      'DIV counts complete groups. How many minutes lie outside them?',
      'MOD gives the remainder. How can we recover the original number?',
      'The remainder must be less than 60. Compare 59 with 60. What resets?',
      'A separate calculation. Do the multiplication before the addition. What if we add first?',
      'Brackets make the addition happen first. For four tickets costing 3 each, which result includes a fee of 2 on every ticket?'];
    return pair(pick('minutes',n,{59:'59',60:'60',125:'125',180:'180'},'Minutes')+minutes(n,k)+
      (k>=3?rule(formula[3]):''),
      (k<4?code('Hours ← Minutes DIV 60\nLeft ← Minutes MOD 60',k-1)+
        rule(k===0?'Hours = ?     Left = ?':formula.slice(1,Math.min(3,k+1)).join('<br>')):
        table(['Expression','First step','Value'],[['2 + 3 * 4','2 + 12','14'],['(2 + 3) * 4',k===5?'5 * 4':'?',k===5?'20':'?']]))+ask(questions[k]));
  });
  page('arithmetic--part2','One fee or one per ticket?',['Read the rule','Multiply','Add once','Group first','Multiply again','Share the bill'],(k,s)=>{
    const n=Number(s.qty||3),a=n*12.5+2,b=n*14.5;
    const receipt=(per,ready,total)=>`<div class="ex11-bill"><b>${per?'Per ticket':'Per booking'}</b>${Array.from({length:n},()=>'<div>12.50 '+(per&&k>=3?'<em>+ 2.00</em>':'')+'</div>').join('')}<div>${!per&&k>=2?'<em>+ 2.00</em>':'&nbsp;'}</div><strong>${ready?money(total):'?'}</strong></div>`;
    const eq=[`${n} * 12.50 + 2.00`,`${money(n*12.5)} + 2.00`,money(a),
      `${n} * (12.50 + 2.00)`,`${n} * 14.50 = ${money(b)}`,`${money(a)} / 2 = ${money(a/2)}`];
    return pair(pick('qty',n,{1:'1',3:'3',4:'4'},'Tickets')+
      '<div class="ex11-receipts">'+receipt(false,k>=2,a)+receipt(true,k>=4,b)+'</div>',
      lead('Each ticket costs 12.50. A fee of 2.00 may apply to the booking or to each ticket.')+
      rule(eq[k])+ask(['Start with one fee per booking. Which operation comes first?',
        'How many times should 2.00 be added?',
        'Change the rule. Where would you put brackets to charge every ticket?',
        'One ticket now costs 14.50. How much is the whole order?',
        'Compare the fee lines. Two friends split the first bill equally. How much each?',
        'Use / for a share that may include a fraction. The divisor must be non-zero.'][k]));
  });


  const tests=[
    ['<','Fewer than',n=>n<6],['<=','At most',n=>n<=6],['=','Exactly',n=>n===6],
    ['<>','Any value except',n=>n!==6],['>=','At least',n=>n>=6],['>','More than',n=>n>6]
  ];
  function axis(n,accept,reveal){
    let body=path('M24 65H482',dim);
    for(let j=0;j<=7;j++){
      const x=29+j*64;
      const yes=reveal&&accept(j);
      body+=`<circle cx="${x}" cy="65" r="21" fill="${yes?green:'#fffdf6'}" stroke="${yes?green:dim}" stroke-width="2"/>`+
        txt(x,73,j,22,yes?'#fff':pine);
      if(n===j)body+=txt(x,21,'N',19,rust)+path(`M${x} 39l-9-12h18Z`,rust,1,rust);
    }
    body+=txt(253,119,reveal?'Filled positions pass the test':'Predict the passing positions',21);
    return svg(506,134,'Seat count test. Selected N = '+n,body);
  }
  page('comparisons','Comparisons and Boolean results',['Choose N','Less than','Inclusive bound','Equal','Not equal','At least','Greater than','Check the range','Combine with Paid','Outside the range'],(k,s)=>{
    const n=Number(s.n??6),paid=s.paid!=='no',fits=n>=1&&n<=6;
    const test=k<7?tests[Math.max(0,k-1)][2]:k===9?i=>i<1||i>6:i=>i>=1&&i<=6;
    const formula=k<7?'N '+tests[Math.max(0,k-1)][0]+' 6':k===9?'(N < 1) OR (N > 6)':'(N >= 1) AND (N <= 6)';
    let right;
    if(k<7){
      right=table(['Test','Meaning','Result'],tests.map(([op,word,fn],i)=>[
        hit('N '+esc(op)+' 6',i+1===k),word+' 6',i<k?hit(yn(fn(n)),i+1===k):'—']))+
        ask(['N counts requested seats. A comparison produces TRUE or FALSE. Does N pass the first test?',
          'Would adding equality change this result?',
          'Fits ← N <= 6 stores the Boolean result. What does the single = test?',
          'In a test, = compares values. Which operator reverses this result?',
          'Try N = 5 and N = 7. Both differ from 6. What about N = 6?',
          'At least includes the boundary. Will a strict greater-than test include it?',
          'Compare all six results for N = 6. Now require the count to lie between 1 and 6 inclusive.'][k]);
    }else{
      const lines='Fits ← (N >= 1) AND (N <= 6)\nConfirm ← Fits AND Paid\nOutside ← (N < 1) OR (N > 6)';
      const working=[`${yn(n>=1)} AND ${yn(n<=6)}`,`${yn(fits)} AND ${yn(paid)}`,`${yn(n<1)} OR ${yn(n>6)}`];
      right=code(lines,k-7)+rule(working[k-7]+' = '+yn([fits,fits&&paid,!fits][k-7]))+
        ask(['AND requires both comparisons to be TRUE. Can a request fit without being paid?',
          'Paid records payment. Confirm needs both a valid request and payment. Test an unpaid order.',
          'OR needs at least one TRUE input. Try 0, 6 and 7. When does Outside reverse Fits?'][k-7]);
    }
    return pair(pick('n',n,{0:'0',3:'3',5:'5',6:'6',7:'7'},'N',null)+
      (k===8?pick('paid',paid?'yes':'no',{yes:'TRUE',no:'FALSE'},'Paid',null):'')+
      tag(esc(formula))+axis(n,test,k>0),right);
  });

  const truthPairs=[[false,false],[false,true],[true,false],[true,true]];
  page('logic--experiment','When does a booking need attention?',['Read inputs','Lower bound','Upper bound','AND','Payment','Negate','OR','Display','Check all cases'],(k,s)=>{
    const seats=Number(s.qty??3),paid=s.paid!=='no',available=4;
    const trace=models.prepare('logic',{seats,available,paid:yn(paid)});
    const {Valid:v,Confirm:c,Attention:a}=trace.frames[8].variables;
    const controls=pick('qty',seats,{0:'0',3:'3',4:'4',5:'5'},'Seats',null)+
      pick('paid',paid?'yes':'no',{yes:'TRUE',no:'FALSE'},'Paid',null);
    if(k===8){
      const rows=truthPairs.map(([valid,p])=>[valid,p,valid&&p,!valid||!p].map(x=>hit(yn(x),v===valid&&p===paid)));
      return pair(controls+note('Available = 4. Valid means the request is between 1 and 4 seats inclusive.')+
        code('Confirm ← Valid AND Paid\nAttention ← (NOT Valid) OR (NOT Paid)',[0,1]),
        table(['Valid','Paid','Confirm','Attention'],rows)+
        ask('The highlighted row is this booking. Compare the last two columns. Why does Attention always equal NOT Confirm?'));
    }
    const labels=['Valid','Confirm','Attention'],body=trace.code.slice(5,8).join('\n');
    const work=['Seats >= 1',`${seats} >= 1  =  ${yn(seats>=1)}`,`${seats} <= ${available}  =  ${yn(seats<=available)}`,
      `${yn(seats>=1)} AND ${yn(seats<=available)}  =  ${yn(v)}`,
      `${yn(v)} AND ${yn(paid)}  =  ${yn(c)}`,`NOT ${yn(v)} = ${yn(!v)}<br>NOT ${yn(paid)} = ${yn(!paid)}`,
      `${yn(!v)} OR ${yn(!paid)}  =  ${yn(a)}`];
    return pair(controls+note('Four seats are available. Confirm only a valid, paid request.')+
      code(body,k===0||k===7?-1:k<=3?0:k===4?1:2),
      table(labels,[[v,c,a].map((value,i)=>k>=[3,4,6][i]?hit(yn(value),k===[3,4,6][i]):'—')])+
      (k===7?screen(...trace.frames[9].output):rule(work[k]))+
      ask(['Test the lower bound first. Does this request meet it?',
        'Now test the number requested against Available.',
        'Are both comparisons true?',
        'Use the first result and Paid. Will the booking be confirmed?',
        'NOT reverses a Boolean value. Reverse Valid and Paid separately.',
        'Is either reversed value TRUE?',
        'OR also accepts two TRUE inputs. Predict the three displayed values in table order.',
        'Is Attention the opposite of Confirm in every case? One run cannot prove this.'][k]));
  });

  page('comparisons--part3','Simplify a Boolean expression',['Read the rule','Negate','Test AND','Try both days','Simplify','Change AND to OR','A number test'],(k,s)=>{
    const member=s.member!=='no',free=s.free==='yes';
    if(k===6){
      const n=Number(s.num||5),even=n%2===0;
      return pair(pick('num',n,{4:'4',5:'5',6:'6'},'Seats',null)+
        code('Even ← (Seats MOD 2 = 0)',0)+
        rule(`${n} MOD 2 = ${n%2}`),
        table(['Seats','Remainder','Even'],[4,5,6].map(i=>[i,i%2,yn(i%2===0)].map(v=>hit(v,n===i))))+
        ask(`Even is ${yn(even)}. Evaluate MOD before comparing. What would NOT Even give?`));
    }
    const op=k===5?'OR':'AND';
    const program=k===5?'Waived ← (Member OR NOT Member)\n         AND FreeDay':'Waived ← (Member AND NOT Member)\n         OR FreeDay';
    const combine=(a,b)=>k===5?(a||!a)&&b:(a&&!a)||b;
    const tableView=k>=3?table(['Member','FreeDay','Inner','Waived'],truthPairs.map(([m,f])=>
      [m,f,k===5?m||!m:m&&!m,combine(m,f)].map(v=>hit(yn(v),m===member&&f===free))))+
      note('Inner = Member '+op+' NOT Member'):'';
    const proof=[`Member = ${yn(member)}`,`NOT ${yn(member)} = ${yn(!member)}`,`${yn(member)} AND ${yn(!member)} = FALSE`,
      `FALSE OR ${yn(free)} = ${yn(free)}`,'FALSE OR FreeDay = FreeDay','TRUE AND FreeDay = FreeDay'];
    return pair((k<5?note('Member indicates club membership. On FreeDay, nobody pays a fee.'):tag('Try a different rule'))+
      pick('member',member?'yes':'no',{yes:'TRUE',no:'FALSE'},'Member',null)+
      pick('free',free?'yes':'no',{yes:'TRUE',no:'FALSE'},'FreeDay',null)+code(program,k===0?-1:k<3?0:1),
      tableView+rule(proof[k])+ask(['Can membership and its opposite both hold?',
        'Combine Member with this reversed value.',
        'Change Member. Does the result of AND ever change?',
        'Compare Waived and FreeDay in every row. Which flag can be omitted?',
        'The two columns agree for all four inputs. What if the inner AND becomes OR?',
        'A flag OR its opposite is always TRUE. Which single flag still controls Waived?'][k]));
  });


  // Both branches rejoin at the OUTPUT after ENDIF. The inactive path stays visible.
  const arrow=(x,y,c)=>path(`M${x-5} ${y-10}l5 10 5-10Z`,c,1,c);
  function fork(k,yes,hasElse){
    const follow=(x,start,stop,on)=>{
      const color=on?rust:dim;
      return path(`M${x} ${start}V${stop-5}`,color,on?4:2)+arrow(x,stop,color);
    };
    const active=k>=1;
    const branch=(isYes,x,caption)=>{
      const action=isYes||hasElse,taken=active&&yes===isYes,stroke=taken?rust:dim;
      const join=isYes?238:262;
      return path(`M${isYes?130:370} 55H${x}`,stroke,taken?4:2)+
        txt(x,38,isYes?'Yes':'No',21,stroke)+
        follow(x,55,action?110:195,taken)+
        (action?path(`M${x-91} 110h199l-17 54H${x-108}Z`,stroke,2,taken&&k>=2?gold:wash)+
          txt(x,144,caption,19,pine)+path(`M${x} 164V195`,stroke,taken&&k>=3?4:2):
          txt(x-13,144,'Skip',19,dim,'end'))+
        path(`M${x} 195H${join}V210`,stroke,taken&&k>=3?4:2)+
        follow(join,210,224,taken&&k>=3);
    };
    return svg(500,289,'Check Seats against four. Both paths lead to Check complete.',
      path('M250 9L370 55L250 101L130 55Z',pine,2,k===1?gold:wash)+txt(250,62,'Seats ≤ 4?',21)+
      branch(true,116,'Seats available')+branch(false,384,'Not enough seats')+
      path('M128 224H394L372 277H106Z',pine,2,k===4?gold:wash)+txt(250,258,'Check complete',21));
  }
  page('if','IF with and without ELSE',['Read','Condition','Branch','Rejoin','After ENDIF'],(k,s)=>{
    const n=Number(s.req||5),hasElse=s.flag!=='off',yes=n<=4;
    const list=['IF Seats <= 4 THEN','    OUTPUT "Seats available"',...(hasElse?['ELSE','    OUTPUT "Not enough seats"']:[]),'ENDIF','OUTPUT "Check complete"'];
    const message=yes?'Seats available':hasElse?'Not enough seats':'';
    return pair(pick('req',n,{3:'3',4:'4',5:'5'},'Seats')+
      pick('flag',hasElse?'on':'off',{on:'With ELSE',off:'Without ELSE'},'')+fork(k,yes,hasElse),
      code(list.join('\n'),[-1,0,yes?1:hasElse?[2,3]:list.length-2,list.length-2,list.length-1][k])+
      screen(...(k>=2&&message?[message]:[]),...(k===4?['Check complete']:[]))+
      ask(['Four seats remain. A diamond is a test. Trace the Yes or No path for this positive request.',
        `${n} <= 4 gives ${yn(yes)}. Which OUTPUT will run next?`,
        message?'Which line comes after the two paths meet?':'No ELSE. The false path skips the message. Where does it rejoin?',
        'The branch has ended. Which message will appear on both paths?',
        'Change only the ELSE option. What does a request for 5 display now?'][k]),'ex11-path');
  });

  // Each highlighted test in the nested selection is reached by an executed line.
  function tree(k,n,availability){
    const enough=n<=availability,valid=n>=1;
    const test=(x,y,w,label,on)=>path(`M${x-w} ${y}l${w} -42 ${w} 42 -${w} 42Z`,pine,2,on?gold:wash)+txt(x,y+7,label,21);
    const edge=(d,x,y,t,on)=>{
      const c=on?rust:dim;
      return path(d,c,on?4:2)+arrow(x,y,c)+txt(x+14,y-15,t,19,c,'start');
    };
    return svg(502,278,'First reject non-positive counts. Only positive requests reach the capacity test.',
      test(195,50,100,'Seats < 1?',k===1)+
      edge('M95 50H66V227',66,231,'Yes',k>=1&&!valid)+
      edge('M295 50H307V93',307,97,'No',k>=1&&valid)+
      test(307,139,148,'Seats ≤ Available?',k===2&&valid)+
      edge('M159 139H148V201H228V227',228,231,'Yes',k>=2&&valid&&enough)+
      edge('M455 139H478V201H402V227',402,231,'No',k>=2&&valid&&!enough)+
      txt(66,262,'Invalid',21,k>=2&&!valid?rust:pine)+
      txt(228,262,'Accepted',21,k>=3&&valid&&enough?rust:pine)+
      txt(402,262,'Too many',21,k>=3&&valid&&!enough?rust:pine));
  }
  page('nested-if--experiment','Nested IF and the matching ELSE',['Request','Outer test','Inside ELSE','Output','Check the path'],(k,s)=>{
    const seats=Number(s.request??3),available=4;
    const t=models.prepare('selection',{seats,available}),tests=t.frames.map(f=>f.line);
    const inner=tests.includes(7),out=t.frames.find(f=>f.output.length>0);
    const focus=k===0?-1:k===1?0:k===2&&inner?[2,3]:k<4?out.line-4:inner?[7,8]:8;
    const sample=seats<=available;
    return pair(pick('request',seats,{0:'0',3:'3',4:'4',5:'5'},'Seats')+
      note('Available = 4. Trace the outer IF first.')+tree(k,seats,available),
      code(t.code.slice(3).map(line=>line.replaceAll('    ','  ')).join('\n'),focus)+
      screen(...(k>=3||k===2&&!inner?out.output:[]))+
      ask(['Does this request pass the first test?',
        `Seats < 1 is ${yn(!inner)}. Do we need to test capacity?`,
        inner?`Inside the outer ELSE, ${seats} <= 4 is ${yn(sample)}. Which branch runs?`:'The first OUTPUT runs. Both nested branches are skipped.',
        inner?'The inner ELSE belongs to the second IF. Which ENDIF closes that decision?':'Only one IF was tested. Which ENDIF closes it?',
        inner?'The two ENDIFs close the inner and outer tests. Compare 4 with 5.':'The outer ENDIF completes the decision. Was the inner comparison FALSE, or skipped?'][k]),'ex11-path');
  });

  function labelsGrid(clauses,domain,limit,n){
    const rule=(row,v)=>{
      const hit=clauses.findIndex(r=>r.test(v));
      const state=hit===row?'●':clauses[row].test(v)?'×':'·';
      return row<limit?state:'';
    };
    return table(['Label',...domain.map(i=>hit(i,n===i))],clauses.map(({name},row)=>[name,
      ...domain.map(v=>hit(rule(row,v),v===n&&row<limit&&rule(row,v)==='●'))]),'ex11-matrix');
  }
  page('if--part2','CASE and the first matching label',['Read the menu','First label','Range','Otherwise','Display','Overlap','All choices covered'],(k,s)=>{
    const choice=Number(s.choice??3);
    const broad=k===5,all=k===6,domain=[0,1,2,3,4];
    const clauses=[
      {name:broad?'1 TO 3':'1',test:n=>n===1||broad&&[2,3].includes(n),action:'Book'},
      {name:'2 TO 3',test:n=>n===2||n===3,action:'Edit'},
      ...(all?[0,4].map(value=>({name:String(value),test:n=>n===value,action:'Cancel'})):[]),
      {name:'OTHERWISE',test:()=>true,action:'Invalid'}
    ];
    const row=clauses.findIndex(c=>c.test(choice));
    const listing=['CASE OF Choice',...clauses.map(c=>`  ${c.name} : OUTPUT "${c.action}"`),'ENDCASE'];
    return pair(pick('choice',choice,{0:'0',1:'1',2:'2',3:'3',4:'4'},'Choice',null)+
      code(listing.join('\n'),k===0?0:k<4&&row+1<k?listing.length-1:Math.min(row+1,k))+
      screen(k>=4?clauses[row].action:''),
      note('This menu accepts integers 0 to 4. Read labels from top to bottom. Each column traces one input.')+
      labelsGrid(clauses,domain,k,choice)+
      note('● selected    · no match    × already taken')+
      ask(['CASE tests one value. Which choices match the first label?',
        'Once a label matches, skip the rest. Which values reach the next label?',
        'TO includes both ends. What is left for OTHERWISE?',
        'OTHERWISE handles the remaining values. Predict just one output for the selected column.',
        'Now widen the first label to 1 TO 3. What will happen to Edit?',
        'Book takes 2 and 3 first. The narrower Edit label cannot run. Now add Cancel for 0 and 4.',
        'No legal value reaches OTHERWISE. What would change if the menu also allowed 5?'][k]),'ex11-menu');
  });


  page('logic--worked','From one booking to all inputs',['One booking','Paid','Not paid','A different rule','Both values of Free','All inputs','Equivalent rule'],k=>{
    if(k<3){
      const paid=k!==2;
      return pair(tag('3 requested · 4 available')+code('Confirm ← (Seats <= Available) AND Paid',0),
        table(['Fits','Paid','Confirm'],[[yn(3<=4),'TRUE',k>=1?'TRUE':'?'],['TRUE','FALSE',k>=2?'FALSE':'?']])+
        rule(`(3 <= 4) AND ${yn(paid)}`)+ask(['What happens when Paid is TRUE?','Change Paid alone. Does the same request still qualify?',
          'One example cannot establish a general rule. Try simplifying an expression with a new flag.'][k]));
    }
    return pair(tag('Free and Paid are Boolean flags')+code('Result ← (Free OR NOT Free) AND Paid',0)+
      (k===6?rule('TRUE AND Paid = Paid'):''),
      table(['Free','NOT Free','OR','Paid','Result'],truthPairs.map(([f,p])=>[yn(f),yn(!f),k>=4?'TRUE':'?',hit(yn(p),k===6),k>=5?hit(yn((f||!f)&&p),k===6):'?']))+
      ask(['Test Free and its opposite in every row. Can their OR be FALSE?',
        'One of the two flags is always TRUE. What changes when you combine this result with Paid?',
        'Which input column matches Result in every row?',
        'If you simplified the rule to TRUE, which two rows would disprove it?'][k-3]));
  });
  page('nested-if--worked','Which tests actually run?',['Choose','Outer','Inner','Output','All requests','Independent tests','Use ELSE'],(k,s)=>{
    if(k>=5){
      const exclusive=k===6,n=Number(s.group||5);
      const source=exclusive?'IF Seats >= 5 THEN\n  OUTPUT "Large"\nELSE\n  IF Seats >= 3 THEN\n    OUTPUT "Group"\n  ENDIF\nENDIF':
        'IF Seats >= 3 THEN\n  OUTPUT "Group"\nENDIF\nIF Seats >= 5 THEN\n  OUTPUT "Large"\nENDIF';
      const result=exclusive?(n>=5?['Large']:n>=3?['Group']:[]):[...(n>=3?['Group']:[]),...(n>=5?['Large']:[])];
      return pair(pick('group',n,{2:'2',3:'3',5:'5'},'Seats',null)+code(source,exclusive?n>=5?1:n>=3?4:3:[...(n>=3?[1]:[]),...(n>=5?[4]:[])]),
        tag('New task · classify by group size')+screen(...result)+
        ask(exclusive?'The larger threshold is checked first. Can its success still reach the second OUTPUT?':
          'These IF statements are independent. Why do 5 seats produce two messages? How could ELSE help?'));
    }
    const cases=[[5,true],[4,false],[3,true]],selected=Number(s.case||0);
    const [n,paid]=cases[selected],fits=n<=4;
    const output=(qty,p)=>qty>4?'Not enough seats':p?'Confirmed':'Payment needed';
    return pair(pick('case',selected,{0:'5, TRUE',1:'4, FALSE',2:'3, TRUE'},'Seats, Paid')+
      code('IF Seats <= 4 THEN\n  IF Paid THEN\n    OUTPUT "Confirmed"\n  ELSE\n    OUTPUT "Payment needed"\n  ENDIF\nELSE\n  OUTPUT "Not enough seats"\nENDIF',
        [-1,0,fits?1:6,fits?paid?2:4:7,8][k]),
      table(['Seats','Paid','Test Paid?'],cases.map(([qty,p],i)=>[qty,yn(p),k===4||k>=2&&i===selected?(qty<=4?'Yes':'No'):'?'].map(v=>hit(v,i===selected))))+
      screen(...(k>=3?[output(n,paid)]:[]))+
      ask(['Four seats remain. Which comparison must run first?',
        'Do we need to inspect Paid?',
        fits?'The request fits. What does Paid select?':'The payment check is skipped. What will appear?',
        'How does the program treat a request for exactly four seats?',
        'Reading a flag and testing it are different actions. Which run skips the test?'][k]));
  });
}
if(typeof module!=='undefined'&&module.exports)module.exports=registerExpressions;
else registerExpressions(window.S11,window.Section11Models);
