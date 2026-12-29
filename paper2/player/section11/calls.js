function registerCalls(api,models) {
  'use strict';
  const {walk,pick,code,table,split,tag,lead,ask,note,hit,esc}=api;
  const page=(id,...args)=>walk('program-'+id,...args);
  const pair=(a,b,cls='')=>split(a,b,'ca11 '+cls);
  const dash='—',tf=b=>b?'TRUE':'FALSE',fmt=n=>n==null?dash:typeof n==='boolean'?tf(n):esc(n);
  const money=n=>Number(n).toFixed(2);
  const indices=n=>Array.from({length:n},(_,i)=>i);
  const seq=(name,items)=>'<div class="ca11-seq"><span>'+name+'</span>'+items.map(([key,val,on])=>'<div class="'+(on?'on':'')+'"><small>'+key+'</small><b>'+fmt(val)+'</b></div>').join('')+'</div>';
  const line=(name,val,on=false)=>'<div class="ca11-line'+(on?' on':'')+'"><b>'+name+'</b><samp>'+fmt(val)+'</samp></div>';
  const screen=v=>'<div class="ca11-screen"><span>OUTPUT</span><samp>'+fmt(Array.isArray(v)?v.join('  ·  ')||dash:v)+'</samp></div>';
  const full=(src,title='Full listing')=>'<figure class="ca11-list"><button type="button" class="enlarge">'+title+' ⤢</button><template>'+code(src)+'</template></figure>';
  const active=(val,at)=>at?hit(fmt(val)):fmt(val);
  const masked=(src,lines)=>src.split('\n').map((row,i)=>lines.includes(i+1)?row.match(/^ */)[0]+'________________':row).join('\n');
  const panel=(text,focus,offset=0)=>code(text,focus).replace(/data-number="(\d+)"/g,(_,n)=>'data-number="'+(+n+offset)+'"');
  const stack=(name,inside,caller,locals,returnTo)=>'<div class="ca11-stack">'+tag('Call stack · top first')+
    (inside?'<div class="ca11-frame on"><b>'+name+'</b><samp>'+esc(locals)+'</samp></div>':'')+
    '<div class="ca11-frame'+(inside?'':' on')+'"><b>Main</b><samp>'+esc(caller)+'</samp></div></div>'+
    (inside?note('Main is paused. Resume at '+returnTo+'.'):'');
  const svg=(w,h,label,content)=>`<svg role="img" viewBox="0 0 ${w} ${h}" aria-label="${esc(label)}" xmlns="http://www.w3.org/2000/svg">${content}</svg>`;
  const pine='#155a50',ink='#153b35',rust='#9b4324',muted='#486960',hot='#fcdfa5',pale='#e0eee4';
  const text=(x,y,value,size=18,fill=ink,align='middle')=>`<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" font-weight="600" text-anchor="${align}">${esc(value)}</text>`;
  const path=(d,c=pine,w=2)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const rect=(x,y,w,h,fill,c=pine)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" stroke="${c}" stroke-width="1.6" fill="${fill}"/>`;
  const choices=(state,id,value,items,label)=>pick(id,state[id]||value,items,label);
  const labels=trace=>s=>trace(s).map(f=>f.label);
  const frame=(label,at,fields={})=>({label,at,...fields});

  page('booking-procedure','Define once, call when needed',s=>s.run==='no'?['Definition','Skip comment','Write Ready']:['Definition','Find main','Enter Heading','Write heading','Resume','Write Ready'],(k,s)=>{
    const run=s.run!=='no';
    if(!run&&k===2)k=5;
    const src='PROCEDURE Heading()\n    OUTPUT "School bookings"\nENDPROCEDURE\n'+(run?'CALL Heading()':'// CALL Heading()')+'\nOUTPUT "Ready"';
    const inside=run&&(k===2||k===3);
    const output=[...(run&&k>=3?['School bookings']:[]),...(k>=5?['Ready']:[])];
    return pair(code(src,[[],3,0,1,2,4][k])+
      note('A procedure is a named action. Its definition runs only when called.'),
      choices(s,'run','yes',{yes:'Call Heading',no:'Omit the call'},'Main')+
      stack('Heading',inside,inside?'Resume at line 5':k===5?'Done':k===0?'Start':run&&k===1?'Line 4':'Line 5','No parameters','line 5')+
      screen(output)+ask(!run?(k<5?'Line 4 is a comment. Does anything enter the stack above Main?':'Only Ready appears. Which line would run Heading?'):
        ['Where does execution begin?','Which statement must wait for Heading to finish?','Which line writes to the display?','What stays on the display after Heading ends?','The top frame is gone. Where will execution continue?','Which output belongs to the caller?'][k]));
  });

  page('booking-procedure--part2','Match arguments by position',s=>['Read the call','Bind first','Bind second','Check the call',...(s.order==='bad'?[]:['Run Show'])],(k,s)=>{
    const wrong=s.order==='bad',args=wrong?['3','"A4"']:['"A4"','3'];
    const rows=[['Code','STRING'],['N','INTEGER']].map(([p,t],i)=>[i+1,active(args[i],k===i+1),p,t,k>i?(wrong?'×':'✓'):dash]);
    const src='PROCEDURE Show(BYVAL Code : STRING,\n    BYVAL N : INTEGER)\n    OUTPUT Code, " ", N\nENDPROCEDURE\nCALL Show('+args.join(', ')+')';
    return pair(code(src,[4,0,1,4,wrong?4:2][k])+note('An argument is supplied at the call. A parameter is named in the header. BYVAL copies its argument.'),
      choices(s,'order','ok',{ok:'"A4", 3',bad:'3, "A4"'},'Arguments')+
      table(['#','Argument','Name','Type','Fits'],rows)+screen(k===4&&!wrong?'A4 3':dash)+
      ask(k<3?['Which argument must be a string?','What is the type of the second argument?','Does each argument match its own parameter?'][k]:
        wrong?'Both types are present, but their positions are wrong. Fix the call before running it.':k===3?'Both types match. What will line 3 print?':'Would swapping the arguments still be valid?'));
  });

  page('booking-by-value--experiment','Passing a value to ShowBooking',
    ['Predict','Declare','Read Seats','Call','Copy','Output','Exit','Resume','Finish'],(k,s)=>{
      const run=models.prepare('procedure',{seats:+(s.seats||3)}),f=run.frames[k],v=f.variables;
      const inside=v['local.Quantity']!=null;
      return pair(code(run.code.join('\n'),f.line-1)+choices(s,'seats','3',{0:'0',3:'3',5:'5'},'Input Seats'),
        stack('ShowBooking',inside,'Seats = '+fmt(v.Seats),'Quantity = '+fmt(v['local.Quantity']),'line 7')+
        screen(f.output)+note(f.explanation)+ask(k===8?'Which name has disappeared? Is Seats still available?':f.predict));
    });

  page('local-scope','A fresh local variable on every call',['Two calls','Create Line','Initialise','Append A','Output','Leave','Create again','Initialise','Append again','Output','Return'],(k,s)=>{
    const second=s.part||'B',inside=(k>0&&k<5)||(k>5&&k<10),j=k%5;
    const part=k>=6?second:'A';
    const src='PROCEDURE Append(BYVAL Part : STRING)\n    DECLARE Line : STRING\n    Line ← ""\n    Line ← Line & Part\n    OUTPUT Line\nENDPROCEDURE\nCALL Append("A")\nCALL Append("'+second+'")';
    const output=[...(k>=4?['A']:[]),...(k>=9?[second]:[])];
    return pair(code(src,[6,1,2,3,4,7,1,2,3,4,5][k])+choices(s,'part','B',{A:'"A"',B:'"B"'},'Second call'),
      stack('Append',inside,inside?'Call '+(k<5?1:2):k===10?'Done':'Next call '+(k<5?1:2),
        'Part = "'+part+'"   Line = '+(j===1?'unset':j===2?'""':'"'+part+'"'),k<5?'line 8':'the end of Main')+
      screen(output)+ask(k<2?'When is Line first given a value?':k<4?'Will the caller retain this local string?':k<6?'What happens to Line as the call finishes?':k<9?'This call has its own Line. Does it still contain A?':'Each call starts afresh. Where should we keep a running string instead?'));
  });

  // Labels point directly at memory cells. A reference adds a name, never a second copy.
  function alias(total,inside,updated){
    const v=total+(updated?3:0);
    const cell=(x,y,n,here=false)=>rect(x,y,68,41,here?hot:pale)+text(x+34,y+28,n,24);
    const arrow=(x,y)=>path(`M${x-9} ${y-5}l9 5 -9 5`,rust,2.5);
    let a=text(3,22,'BYVAL',19,pine,'start')+text(239,22,'BYREF',19,pine,'start')+
      text(3,61,'Total',18,ink,'start')+text(239,61,'Total',18,ink,'start')+
      cell(148,35,total)+cell(381,35,v,inside&&updated)+path('M227 7V143','#b6c7b9',1);
    if(inside)a+=text(3,123,'RunningTotal',17,ink,'start')+text(239,123,'RunningTotal',17,ink,'start')+
      cell(148,97,v,updated)+path('M350 117H366V55H379',rust,2.5)+arrow(379,55);
    return svg(456,inside?154:89,'BYVAL Total '+total+', BYREF Total '+v+(inside?'. RunningTotal '+v+' in both calls.':''),a);
  }
  page('booking-by-value','BYVAL and BYREF: where is the write?',['Caller','Bind names','Add three','Return','Compare output'],(k,s)=>{
    const start=+(s.total||5),inside=k===1||k===2;
    return pair(alias(start,inside,k>=2)+note(inside?'Each numbered cell stores a value. In BYREF two names share the same cell.':'The caller owns Total. The procedure uses the name RunningTotal.'),
      choices(s,'total','5',{5:'5',7:'7'},'Initial Total')+
      code('CALL AddSeats(3, Total)\n// Inside the procedure\nRunningTotal ← RunningTotal + 3\n// Back in Main\nOUTPUT Total',[[],0,2,3,4][k])+
      (k===4?table(['Caller prints','BYVAL','BYREF'],[['Total',start,start+3]]):'')+
      ask(['How many cells will each call need for the total?','Which cells receive the result?','Both calls see '+(start+3)+' inside. Has the caller changed in both?','Local names have ended. Which changes survive?','Can BYREF be used to pass a fixed literal as the total?'][k]));
  });


  page('booking-by-reference--experiment','One call, two parameter modes',
    ['Predict','Declare','Read Total','Read Seats','Call','Bind','Write','Exit','Output','Use Total again'],(k,s)=>{
      const q=+(s.seats||3),runs=['BYVAL','BYREF'].map(mode=>models.prepare('reference',{mode,seats:q,total:5}));
      const a=runs[0].frames[k],b=runs[1].frames[k];
      const row=(name,key,when)=>[name,...[a,b].map(f=>active(f.variables[key],k===when))];
      const rows=[row('Seats','Seats',3),row('Total','Total',6),row('Quantity','local.Quantity',5),row('RunningTotal','local.RunningTotal',6),
        ['OUTPUT',... [a,b].map(f=>fmt(f.output[0]))]];
      if(k===9)rows.push(['After + 1',...[a,b].map(f=>hit(f.variables.Total+1))]);
      const src=runs[1].code.join('\n');
      return pair(choices(s,'seats','3',{0:'0',3:'3'},'Seats')+
        code('CALL AddSeats(Seats, Total)\nRunningTotal ← RunningTotal + Quantity\nOUTPUT Total'+(k===9?'\nTotal ← Total + 1':''),[[],[],[],[],0,0,1,[],2,3][k])+
        note('Line 2 runs inside AddSeats. Quantity takes a copy of Seats in both runs.')+
        full(runs[0].code.join('\n')+'\n\n// Alternative program\n'+src,'Both programs'),
        table(['Storage','BYVAL','BYREF'],rows)+ask([
          'Total starts at 5. Which parameter must refer to Total to keep the change?',
          'Main declares Seats and Total. Do either of the local names exist yet?',
          'Read the quantity next. Which variable will hold it?',
          'Match the two arguments to Quantity and RunningTotal.',
          'Which parameter can write into the caller’s Total?',
          'Both read 5. Where will the sum be stored?',
          q?'The write changes the BYREF caller immediately. Which value will be printed?':'Both write 5. Does equal output prove the modes are interchangeable?',
          'Local names have gone. Compare the caller values.',
          'Suppose Main now increments Total. What happens to each sequence?',
          'Both programs can be syntactically valid. An unintended write can still alter a loop’s next test.'
        ][k]));
    });

  page('caller-storage','Keep earlier text across calls',['Declare','Initialise','First call','Append A','Leave','Second call','Append again','Leave','Output'],(k,s)=>{
    const c=s.letter||'B',inside=[2,3,5,6].includes(k);
    const value=k===0?null:k<3?'':k<6?'A':'A'+c;
    const src='PROCEDURE Append(BYREF Line : STRING,\n    BYVAL Part : STRING)\n    Line ← Line & Part\nENDPROCEDURE\nDECLARE Buffer : STRING\nBuffer ← ""\nCALL Append(Buffer, "A")\nCALL Append(Buffer, "'+c+'")\nOUTPUT Buffer';
    return pair(code(src,[4,5,6,2,3,7,2,3,8][k]),
      choices(s,'letter','B',{B:'"B"',C:'"C"'},'Second Part')+
      line(inside?'Buffer = Line':'Buffer',value==null?'unset':'"'+value+'"',k===3||k===6)+
      seq('Characters',[['1',value?.[0],k===3],['2',value?.[1],k===6]])+
      (inside?line('Part · BYVAL','"'+(k<4?'A':c)+'"'):screen(k===8?value:dash))+
      ask(k<2?'Main clears Buffer once. Why before both calls?':k<5?'Line is another name for Buffer. What survives the call?':k<8?'Can we supply a literal for Line? BYREF needs a writable variable.':'Why can Part accept a literal or an expression by value?'));
  });

  page('booking-function-return','Use a returned value in an expression',['Read the header','Evaluate call','Bind N','Return','Substitute','Assign','Display'],(k,s)=>{
    const n=+(s.n||3),subtotal=n*12.5,due=subtotal+2;
    const src='FUNCTION Charge(N : INTEGER) RETURNS REAL\n    RETURN N * 12.50\nENDFUNCTION\nDue ← Charge('+n+') + 2.00\nOUTPUT Due';
    const expr=k<2?'Charge('+n+') + 2.00':k<4?n+' × 12.50 + 2.00':k===4?money(subtotal)+' + 2.00':money(due);
    return pair(code(src,[0,3,0,1,3,3,4][k])+note('Charge returns a REAL. The caller adds a fixed fee of 2.00.'),
      choices(s,'n','3',{0:'0',3:'3',4:'4'},'Argument')+
      line('Expression',expr)+line('Returned',k>=3?money(subtotal):dash,k===3)+
      line('Due',k>=5?money(due):dash,k===5)+screen(k===6?money(due):dash)+
      ask(['Which part gives the result type?','Which part must be evaluated first?','What does N hold?','Has anything appeared on the screen?','What value will be assigned to Due?','Which statement displays the stored value?','What would change if the fee were removed?'][k]));
  });

  page('booking-function-return--experiment','RETURN and OUTPUT at different times',
    ['Predict','Declare Seats','Declare amounts','Read Seats','Read Price','Call','Bind','Return','Assign','Output','Compare'],(k,s)=>{
      const run=models.prepare('function',{price:+(s.price||12.5)}),f=run.frames[k],v=f.variables;
      const amount=n=>n==null?dash:money(n);
      return pair(code(run.code.join('\n'),f.line-1)+full(run.code.join('\n')),
        choices(s,'price','12.5',{'12.5':'12.50','8':'8.00','0':'0.00'},'Unit price')+
        table(['Caller','Value','Parameter','Copy'],[
          ['Seats',fmt(v.Seats),'Quantity',fmt(v['local.Quantity'])],
          ['Price',amount(v.Price),'PriceEach',amount(v['local.PriceEach'])]])+
        line('Returned',amount(f.returnValue),k===7)+line('Total',amount(v.Total),k===8)+
        screen(f.output.length?amount(+f.output[0]):dash)+
        ask(k<5?'Three seats, no extra fee. Which argument carries the price?':k===7?'Charge has returned. Has Main stored the value yet?':k===8?'Total now holds the result. What remains to be done?':k>=9?'Can a caller use the result of OUTPUT in a calculation?':f.predict));
    });

  // A character strip retains its one-based positions even when the result is empty.
  const compact=[
    'FUNCTION Compact(Text : STRING) RETURNS STRING','    DECLARE I : INTEGER','    DECLARE Result : STRING',
    '    Result ← ""','    FOR I ← 1 TO LENGTH(Text)','        IF MID(Text, I, 1) <> " " THEN',
    '            Result ← Result & MID(Text, I, 1)','        ENDIF','    NEXT I','    RETURN Result','ENDFUNCTION'
  ].join('\n');
  const countSrc=[
    'FUNCTION CountKept(Text, Skip : STRING)','    RETURNS INTEGER','    DECLARE I, Count : INTEGER',
    '    Count ← 0','    FOR I ← 1 TO LENGTH(Text)','        IF MID(Text, I, 1) <> Skip THEN',
    '            Count ← Count + 1','        ENDIF','    NEXT I','    RETURN Count','ENDFUNCTION'
  ].join('\n');
  function filterTrace(count,s){
    const word=count?(s.test==='none'?'aaa':s.test==='empty'?'':'abAab'):(s.test==='none'?'   ':s.test==='empty'?'':'a B ');
    const skip=count?'a':' ',frames=[];
    let result=count?0:'';
    const add=(title,at,i=-1,prompt='')=>frames.push(frame(title,at,{i,word,result,prompt}));
    if(!count){
      add('Interface',0,-1,'What must Compact return for an empty string?');
      add('Write three lines',-1,-1,'Write the filter, append and return statements on paper. Keep the original case.');
    }else add('Adapt the interface',0,-1,'Keep every character except lowercase a. Which result type do we need?');
    add('Initialise',3,-1,'What happens if LENGTH(Text) is zero?');
    for(const [i,c] of Array.from(word).entries()){
      add('Read '+(i+1),5,i,count?'Is the character different from "a"?':'Is this a space?');
      if(c!==skip){
        result=count?result+1:result+c;
        add((count?'Count ':'Append ')+(i+1),6,i,'What must be preserved on the next iteration?');
      }else add('Skip '+(i+1),8,i,'The result stays unchanged. Which position comes next?');
    }
    add('Finish loop',4,-1,'No positions remain. Where must RETURN go?');
    add('Return',9,-1,count?'To count matches instead, which comparison would change?':'Why would an early RETURN miss later characters?');
    return frames;
  }
  function renderFilter(count,k,s){
    const {word,i,at,result,prompt}=filterTrace(count,s)[k],src=count?countSrc:compact;
    const gap=!count&&k===1,clean=count?result:'"'+result+'"';
    const listing=gap?masked(src,[6,7,10]):src;
    const strip=word?seq('Text',Array.from(word,(v,j)=>[j+1,v===' '?'␣':v,j===i])):line('Text','""');
    return pair((k===0?code(src.split('\n').slice(0,3).join('\n'),0)+
      lead(count?'CountKept receives two strings. Skip is "a". The one-character STRING "A" must still count.':'Compact removes spaces, preserving every other character in order. Return one STRING.'):
      panel(listing.split('\n').slice(3,10).map(t=>t.slice(4)).join('\n'),at-3,3))+
      (k>(count?0:1)?full(src):''),
      choices(s,'test','normal',{normal:count?'abAab':'a␣B␣',none:count?'aaa':'Spaces',empty:'Empty'},'Text')+
      strip+note(count?'MID(Text, I, 1) returns a one-character STRING.':'␣ represents one space. MID uses positions starting at 1.')+
      line(count?'Count':'Result',at>=3?clean:dash,at===6)+line('Returned',at===9?clean:dash,at===9)+ask(prompt));
  }
  for(const count of [false,true])page(count?'count-kept':'booking-function-return--func',count?'Count characters that pass the test':'Return a complete string',
    labels(s=>filterTrace(count,s)),(k,s)=>renderFilter(count,k,s));


  const findSrc='FUNCTION HasSpace() RETURNS BOOLEAN\n    DECLARE I : INTEGER\n    FOR I ← 1 TO 3\n        IF NOT Taken[I] THEN\n            RETURN TRUE\n        ENDIF\n    NEXT I\n    RETURN FALSE\nENDFUNCTION';
  function seatTrace(s){
    const taken={first:[false,true,true],middle:[true,false,true],last:[true,true,false],full:[true,true,true]}[s.seats||'middle'];
    const out=[frame('Inspect',0,{i:-1,tests:0,taken})];
    for(const [i,b] of taken.entries()){
      out.push(frame('Test '+(i+1),3,{i,tests:i+1,taken}));
      if(!b){out.push(frame('Return TRUE',4,{i,tests:i+1,taken,value:true}));return out;}
      out.push(frame('Advance',6,{i,tests:i+1,taken}));
    }
    out.push(frame('Return FALSE',7,{i:-1,tests:3,taken,value:false}));
    return out;
  }
  function seats(taken,here,tests){
    let art='';
    taken.forEach((t,i)=>{
      const x=i*128+8;
      art+=text(x+56,21,'['+(i+1)+']',19)+rect(x+16,37,80,49,t?pine:'#fafbf7')+
        rect(x+9,67,94,22,t?pine:'#fafbf7')+path('M'+(x+13)+' 90v11M'+(x+98)+' 90v11',pine,5)+
        text(x+56,65,t?'TRUE':'FALSE',17,t?'#fff':ink)+
        text(x+56,124,i>=tests?'unread':t?'occupied':'free',17,i>=tests?muted:t?ink:rust);
      if(i===here)art+=path('M'+(x+5)+' 31h102v74H'+(x+5)+'Z',rust,3);
    });
    return svg(386,130,'Taken: '+taken.map(tf).join(', ')+'. Tests: '+tests,art);
  }
  page('booking-return-paths','Return at the right time',labels(seatTrace),(k,s)=>{
    const f=seatTrace(s)[k];
    return pair(code(findSrc,f.at)+note('Taken is a shared array. TRUE means occupied. HasSpace asks whether any seat is free.'),
      choices(s,'seats','middle',{first:'1',middle:'2',last:'3',full:'None'},'Free seat')+
      seats(f.taken,f.i,f.tests)+line('Tests',f.tests)+line('Returned',f.value,f.value!=null)+
      ask(f.value===true?'One free seat proves the result. Which positions were never read?':
        f.value===false?'Why was it necessary to test every seat?':
        f.at===3?('NOT '+tf(f.taken[f.i])+' is '+tf(!f.taken[f.i])+'. Can the function return yet?'):
        'Can a single occupied seat prove that the whole row is full?'));
  });

  const reserve='FUNCTION Reserve() RETURNS BOOLEAN\n    DECLARE I : INTEGER\n    FOR I ← 1 TO 3\n        IF Orders[I].Name = "" THEN\n            Orders[I].Name ← "Jo"\n            Orders[I].Seats ← 2\n            RETURN TRUE\n        ENDIF\n    NEXT I\n    RETURN FALSE\nENDFUNCTION';
  function recordTrace(s){
    const rows=[['Mina',1],s.busy==='full'?['Eva',4]:['',0],s.busy==='full'?['Lee',2]:['',0]];
    const frames=[];
    const add=(name,at,i=-1,ret=null)=>frames.push(frame(name,at,{values:rows.map(r=>r.slice()),i,ret}));
    add('Read the records',2);
    for(const [i,row] of rows.entries()){
      add('Test record '+(i+1),3,i);
      if(!row[0]){
        row[0]='Jo';add('Write Name',4,i);
        row[1]=2;add('Write Seats',5,i);
        add('Return TRUE',6,i,true);return frames;
      }
    }
    add('Return FALSE',9,-1,false);return frames;
  }
  page('booking-return-paths--part2','Update one record before returning',labels(recordTrace),(k,s)=>{
    const f=recordTrace(s)[k];
    return pair(code(reserve,f.at)+full(reserve),
      choices(s,'busy','free',{free:'Two free',full:'All full'},'Orders')+
      table(['I','Name','Seats'],f.values.map(([name,n],i)=>[active(i+1,i===f.i),active('"'+name+'"',i===f.i&&[3,4].includes(f.at)),active(n,i===f.i&&f.at===5)]))+
      line('Returned',f.ret,f.ret!=null)+
      note('Before the search, an empty Name means zero seats. Find the first unused row for Jo.')+
      ask(f.at===4?'A half-written record. Why would returning here lose data?':f.ret===true?'Which field writes used the same index? Why leave later slots alone?':
        f.ret===false?'Every name was occupied. Which rows changed?':
        f.at===5?'Both fields are stored. What should Reserve return now?':
        f.i===2?'No empty name was found. What should Reserve return?':'What is the next field access?'));
  });

  page('booking-repeated-decisions','Can two tests become one?',['Two versions','First test','First action','Decide again','Compare output'],(k,s)=>{
    const reduce=s.action==='reduce',action=reduce?'Seats ← Seats - 1':'Groups ← Groups + 1';
    const same=k<2||!reduce,n=same?3:2;
    const src=['IF Seats >= 3 THEN','    '+action,'ENDIF','IF Seats >= 3 THEN','    OUTPUT "Group booking"','ENDIF'];
    const once=[...src.slice(0,2),...src.slice(4)];
    const yes=k===4?'Group booking':dash;
    return pair(tag('Repeated test')+code(src.join('\n'),[[],0,1,3,same?4:5][k])+
      tag('Share one test')+code(once.join('\n'),[[],0,1,[],2][k]),
      choices(s,'action','count',{count:'Count group',reduce:'Reduce seats'},'Action')+
      table(['State','Twice','Once'],[
        ['Seats',n,n],['Groups',k>=2&&!reduce?1:0,k>=2&&!reduce?1:0],
        ['Tests',k===0?0:k>=3?2:1,k===0?0:1],
        ['Last result',k===0?dash:k<3?'TRUE':tf(n>=3),k>0?'TRUE':dash],
        ['OUTPUT',same?yes:dash,yes]])+
      ask(['Seats starts at 3. Could both actions share one decision?','Both tests pass on entry. What changes next?',
        'Does the first action affect the expression Seats >= 3?',
        'Only the first version tests again. Will the displays match?',
        reduce?'The second test rejects 2. Removing it changes the output, even though both versions store the same values.':'One fewer test gives the same output. Try reducing Seats instead.'][k]));
  });

  // Each program has its own instruction pointer. Wait at the exit of the shorter run.
  function prices(s){
    const run=models.prepare('efficiency',{copies:+(s.n||3)});
    const a=run.frames.filter(f=>f.line>=7&&f.line<=10),b=run.frames.filter(f=>f.line>=12&&f.line<=17);
    const limit=Math.max(a.length,b.length);
    return indices(limit+1).map(k=>({
      label:k? k===limit?'Compare totals':'Instruction '+k:'Fixed inputs',
      a:a[Math.min(a.length,k)-1],b:b[Math.min(b.length,k)-1],p:k>=a.length,q:k>=b.length,
      prefix:a.at(-1).output.length,src:run.code
    }));
  }
  page('booking-invariant--experiment','Move a fixed calculation outside the loop',labels(prices),(k,s)=>{
    const f=prices(s)[k];
    const run=(v,before,after,done,offset)=>{
      const key=offset?'Improved multiplications':'Original multiplications';
      const out=v?.output.slice(offset?f.prefix:0)||[];
      const src=f.src.slice(before-1,after).map(t=>t.replace(/OriginalCost/g,'Cost').replace(/^ {4}/,'  ')).join('\n');
      return tag((offset?'Calculate once':'Recalculate')+(done?' · done':''))+
        panel(src,(v?.line||0)-before,before-1)+
        line('Multiplies',v?.metrics[key]??0,v?.line===(offset?13:8))+
        line('Receipts',out.map(x=>money(+x)).join(' · ')||dash);
    };
    const a=run(f.a,7,10,f.p,false),b=run(f.b,12,17,f.q,true);
    return '<div class="ca11 ca11-race">'+choices(s,'n','3',{0:'0',1:'1',3:'3'},'Copies · 3 seats × 12.50')+
      pair(a,b,'ca11-two')+
      ask(f.p&&f.q?('The receipts agree. '+(s.n==='0'?'Which guard prevented an unnecessary product?':'How many multiplications did we save? Try zero copies.')):
        'Advance both programs by one instruction. Which one can reuse Cost?')+'</div>';
  });

  page('booking-repeated-decisions--part3','One traversal, two calculations',['Set up','Visit 1','Visit 2','Visit 3','Compare passes'],(k,s)=>{
    const a=s.values==='neg'?[-3,-1,-4]:[3,1,4];
    const src='Total ← 0\nLargest ← A[1]\nFOR I ← 1 TO 3\n    Total ← Total + A[I]\n    IF A[I] > Largest THEN\n        Largest ← A[I]\n    ENDIF\nNEXT I';
    let total=0,largest=a[0];
    const rows=a.map((v,i)=>{
      total+=v;largest=Math.max(largest,v);
      return [i+1,v,...[total,largest].map(n=>k>i?active(n,k===i+1):dash)];
    });
    return pair(code(src,k===0?[0,1]:k===4?7:[3,4,...(a[k-1]>Math.max(...a.slice(0,Math.max(k-1,1)))?[5]:[])])+
      note('Initialise Largest from the first value. Both calculations can use the current element.'),
      choices(s,'values','pos',{pos:'3, 1, 4',neg:'−3, −1, −4'},'A')+
      table(['I','A[I]','Total','Largest'],rows)+
      line('Combined visits',Math.min(k,3))+(k===4?line('Two separate passes','3 + 3 = 6'):'')+
      ask(k===4?'Would it work to count values above the final mean in the same pass?':k===3?'How many visits would two separate loops need?':'Which of the two quantities must change on the next visit?'));
  });

  page('final-mean','When a second pass matters',['Predict','Read 1','Read 3','Read last','Compare with final mean'],(k,s)=>{
    const values=[1,3,Number(s.last||8)];
    const n=Math.min(k,3),means=values.map((_,i)=>values.slice(0,i+1).reduce((a,b)=>a+b,0)/(i+1));
    let art=path('M32 138H436','#9aada6');
    for(let i=0;i<=8;i+=2)art+=text(14,144-15*i,i,16,muted);
    values.forEach((v,i)=>{
      const x=94+i*133;
      if(i<n)art+=rect(x-28,138-15*v,56,15*v,k===4&&v>means[2]?hot:pale);
      art+=text(x,162,'A['+(i+1)+']'+(i<n?' = '+v:''),17,ink);
    });
    if(n)art+=path('M32 '+(138-means[n-1]*15)+'H436',rust,3);
    const rows=values.map((v,i)=>[v,n>i?means[i]:dash,n>i?tf(v>means[i]):dash,k===4?active(tf(v>means[2]),i===1):dash]);
    return pair(svg(449,171,'Running mean and the readings seen so far',art)+
      line(n===3?'Final mean':'Running mean',n?means[n-1]:dash)+
      choices(s,'last','8',{8:'8',2:'2'},'Last value')+note('The orange line moves as new values arrive. Compare each reading with the final line.'),
      table(['Value','Mean so far','Above it?','Above final?'],rows)+
      ask(['Can we decide before reading all three values?','What might change the mean?','3 exceeds 2. Must it exceed the final mean?', 'Now revisit 3. Is the earlier conclusion still valid?','A second pass checks the stored values against one fixed mean. Change only the last input.'][k]));
  });


  function design(s){
    const n=Number(s.q||4),valid=n>=1&&n<=6;
    const steps=[frame('Read brief',0),frame('Request',1),frame('Check',2),frame('Decide',3)];
    if(valid){
      steps.push(frame('Bind two references',4),frame('Add seats',5),frame('Test group size',6));
      if(n>=3)steps.push(frame('Count the group',7));
      steps.push(frame('Return to caller',8));
    }else steps.push(frame('Request again',9));
    return steps.map(f=>({...f,n,valid}));
  }
  page('booking-complete-design','Design the booking program',labels(design),(k,s)=>{
    const {n,valid,at}=design(s)[k];
    const inside=at>=4&&at<8,recorded=at===8;
    const src='FOR I ← 1 TO 3\n    REPEAT\n        INPUT Seats\n    UNTIL ValidSeats(Seats)\n    CALL RecordBooking(Seats, Total, Groups)\nNEXT I';
    return pair(lead('Accept three orders of 1–6 seats. Retry invalid entries. Count orders of at least three seats as groups.')+
      code(src,[0,2,3,3,4,4,4,4,5,1][at])+
      seq('Orders',[1,2,3].map(i=>[i,i===1&&recorded?n:dash,i===1&&!recorded])),
      choices(s,'q','4',{0:'0',2:'2',4:'4',7:'7'},'First input')+
      line('ValidSeats('+(at?n:'…')+')',at>=3?valid:dash,at===3)+
      (inside?tag('RecordBooking · Q = '+n):tag('Main program'))+
      line('Total · seats',valid&&at>=5?n:0,at===5)+line('Groups · orders',valid&&n>=3&&at>=7?1:0,at===7)+
      ask(['Why are there two loops?', 'Which routine must supply a Boolean?',
        'Is '+n+' within both bounds?',valid?'The inner loop ends. Which routine can now change both totals?':'Should an invalid attempt consume an order?',
        'Q is copied. The two counters are shared by reference. Which changes first?',
        'We counted seats. How many groups can a single order add?',
        n>=3?'Q is at least 3. Add how many groups?':'This booking is too small for the group count. Where do we resume?',
        'Why must the caller keep both updated values?','One booking is complete. Which slot is next?',
        'Repeat inside slot 1. Neither total has changed. Try 4.'][at]));
  });

  const mainBooking='DECLARE I, Seats, Total, Groups : INTEGER\nTotal ← 0\nGroups ← 0\nFOR I ← 1 TO 3\n    REPEAT\n        OUTPUT "Seats required?"\n        INPUT Seats\n    UNTIL ValidSeats(Seats)\n    CALL RecordBooking(Seats, Total, Groups)\nNEXT I\nOUTPUT Total, ", ", Groups';
  const helpers='FUNCTION ValidSeats(Q : INTEGER) RETURNS BOOLEAN\n    RETURN (Q >= 1) AND (Q <= 6)\nENDFUNCTION\nPROCEDURE RecordBooking(BYVAL Q : INTEGER,\n    BYREF Total : INTEGER, BYREF Groups : INTEGER)\n    Total ← Total + Q\n    IF Q >= 3 THEN\n        Groups ← Groups + 1\n    ENDIF\nENDPROCEDURE';
  const variant='FUNCTION Fits(Q : INTEGER, Max : INTEGER) RETURNS BOOLEAN\n    RETURN (Q >= 1) AND (Q <= Max)\nENDFUNCTION\nDECLARE Seats, Limit : INTEGER\nLimit ← INT(RAND(5)) + 2\nREPEAT\n    OUTPUT "Choose 1 to ", Limit, " seats"\n    INPUT Seats\nUNTIL Fits(Seats, Limit)';
  const example=[0,3,7,2,4,6];
  function history(used){
    let total=0,groups=0,slot=1;
    const rows=example.slice(0,used).map((q,i)=>{
      const valid=q>=1&&q<=6,now=slot;
      if(valid){total+=q;if(q>=3)groups++;slot++;}
      return [now,q,tf(valid),total,groups].map(n=>active(n,i===used-1));
    });
    return table(['Slot','Input','Valid','Total','Groups'],rows);
  }
  page('booking-complete-design--booking','Separate attempts from bookings',
    ['Brief','Write caller','Check caller','Write routines','Check routines','Try 0','Try 3','Try 7','Try 2','Try 4','Draw a limit','First request','Retry','Exit'],(k,s)=>{
      const brief=lead('Accept three bookings. Prompt until each has 1–6 seats. Use a function to validate and a procedure to update the seat total and group count.');
      if(k===0)return pair(brief+ask('Which actions must run on every attempt? What must run only after a valid input?'),
        seq('Attempts',example.map((v,i)=>[i+1,v,false]))+
        seq('Bookings',[1,2,3].map(i=>[i,dash,false]))+
        note('Each order of three or more seats counts as one group. Display both totals after the third booking.'));
      if(k<5){
        const draft=k===1||k===3,main=k<=2,src=main?mainBooking:helpers,blanks=main?[8,9]:[2,6,7,8];
        return pair(code(draft?masked(src,blanks):src,blanks.map(n=>n-1)),
          tag(draft?'Write the missing lines on paper':main?'Check the caller':'Check both routines')+
          (main?brief:note('ValidSeats returns a BOOLEAN. Q is a copy. The two BYREF counters must survive the call.'))+
          ask(['','Where should validation finish? Inputs 0 and 3 must cause only one update.',
            'Why must the call be outside REPEAT but inside FOR?',
            'Write the inclusive range test. How many seats and how many groups does a request for 4 add?',
            'Why do we add Q to Total but just 1 to Groups?'][k])+
          (k===4?full(helpers+'\n\n'+mainBooking):''));
      }
      if(k<10){
        const valid=example[k-5]!==0&&example[k-5]!==7;
        return pair(panel(mainBooking.split('\n').slice(3).join('\n'),k===9?7:valid?4:1,3)+full(helpers+'\n\n'+mainBooking),
          seq('Input',example.map((v,i)=>[i+1,v,i===k-5]))+history(k-4)+
          ask(['0 fails validation. Does the slot advance?','3 is accepted. What does the next 7 do?',
            '7 is rejected. Which slot receives 2?','Two orders have been accepted. How many seats remain to be counted?',
            'The third order completes the program. Why is the 6 unread?'][k-5]));
      }
      const draw=Number(s.draw||'2.7'),limit=Math.floor(draw)+2,vals=[limit+1,limit];
      return pair(code(variant,k===10?4:k===11?7:8)+full(variant,'Variant listing'),
        pick('draw',s.draw||'2.7',{'0':'0','2.7':'2.7','4.99':'4.99'},'RAND(5)',10)+
        note('New rule for one order. RAND(5) gives a REAL from 0 up to, but excluding, 5. Draw once. Keep Limit fixed.')+
        line('INT('+draw+') + 2',limit,true)+
        (k>10?table(['Attempt','Seats','Limit','Fits'],vals.slice(0,k===13?2:1).map((v,i)=>[i+1,v,limit,k===11?dash:tf(v<=limit)])):'')+
        ask(['Why can Limit only be 2 to 6?','Will the first input be accepted?','Retry with '+limit+'. Why keep the same limit?',
          'For three orders, put the draw inside FOR but before REPEAT. When should we display success?'][k-10]));
    });

  const streams={normal:'0, 3, 7, 2, 4, 6',edges:'1, 3, 6',small:'2, 1, 2'};
  const programs=Object.fromEntries(Object.entries(streams).map(([key,attempts])=>[key,models.prepare('booking',{count:3,attempts})]));
  const program=s=>programs[s.run||'normal'];
  const actionNames=['','Bind Quantity','Return validity','','Bind counters','Add seats','Test group','Add one group','End test','Return to Main','Declare','Clear Total','Clear Groups','Check slot','Repeat','Read Seats','Check validity','Record booking','Next slot','Display totals'];
  page('booking-complete-interfaces--experiment','Follow the complete program',s=>program(s).frames.map((f,i)=>
    f.line===16&&f.returnValue!=null?'Use '+tf(f.returnValue):f.line?actionNames[f.line]:i?'Finish':'Predict'),(k,s)=>{
    const run=program(s),f=run.frames[k],v=f.variables,L=f.line;
    const start=L==null||L>=10?(L&&L<=12?10:13):L<=3?1:4;
    const end={1:3,4:9,10:13,13:19}[start];
    const src=run.code.slice(start-1,end).join('\n');
    const local=v['local.Quantity'];
    const who=start===1?'ValidSeats':start===4?'RecordBooking':'Main';
    const p=run.inputStream.map((value,i)=>[i+1,value,i===f.consumed-1]);
    const slots=run.frames.slice(0,k+1).filter(g=>g.line===9).map(g=>g.variables.Seats);
    const next=f.consumed<run.inputStream.length?run.inputStream[f.consumed]:'none';
    return pair(tag(who+(local==null?'':' · Quantity = '+local))+
      panel(src,L-start,start-1)+full(run.code.join('\n'))+
      choices(s,'run','normal',{normal:'Retries',edges:'Limits',small:'Small'},'Inputs'),
      seq('Input',p)+seq('Booked',[1,2,3].map((n,i)=>[n,slots[i],v.Index===n&&!slots[i]]))+
      table(['Index','Seats','Total','Groups'],[[v.Index,v.Seats,v.Total,v.Groups].map((val,i)=>active(val,[13,15,5,7][i]===L))])+
      (L===19||f.complete?screen(f.output):line('Return value',f.returnValue,f.returnValue!=null))+
      note(k===0?'Three orders, 1–6 seats. These inputs are prepared, so the prompt is omitted.':f.complete?'Next unread input: '+next+'.':f.explanation)+
      ask(f.complete?'How many attempts produced these three orders?':k===0?'Which attempts will trigger RecordBooking?':f.predict),'ca11-program');
    });
}
if(typeof module!=='undefined'&&module.exports)module.exports=registerCalls;
else registerCalls(window.S11,window.Section11Models);
