function registerExtraCalls(api) {
  'use strict';
  const {walk,pick,code,table,split,tag,note,ask,hit}=api;
  const example=(id,...a)=>walk('program-booking-'+id+'--worked',...a);
  const pair=(a,b)=>split(a,b,'excall11 ca11');
  const ruler=items=>'<div class="xc-ruler">'+items.map(([v,c,label])=>'<div class="'+(c||'')+'"><b>'+v+'</b><small>'+label+'</small></div>').join('')+'</div>';
  const full=src=>'<figure class="ca11-list"><button type="button" class="enlarge">Full listing ⤢</button><template>'+code(src)+'</template></figure>';
  const range=n=>Array.from({length:n},(_,i)=>i);
  const shown=(v,on)=>on?v:'—';

  example('procedure','Where will Heading return?',['First call','Write heading','Resume at 5','Second call','Write again','Resume at 7'],(k,s)=>{
    const swapped=s.order==='swap',a=swapped?'Second':'First',b=swapped?'First':'Second';
    const msg=['School bookings',a+' request','School bookings',b+' request'];
    const src=`PROCEDURE Heading()
  OUTPUT "School bookings"
ENDPROCEDURE
CALL Heading()
OUTPUT "${msg[1]}"
CALL Heading()
OUTPUT "${msg[3]}"`;
    return pair(pick('order',s.order||'normal',{normal:'First, second',swap:'Second, first'},'Requests')+code(src,[3,1,4,5,1,6][k]),
      tag('Saved return address')+table(['CALL','Body','Resume'],[4,6].slice(0,k<3?1:2).map((n,i)=>[n,hit('Line 2',k===i*3+1),hit('Line '+(n+1),k===i*3+2)]))+
      tag('Output stream')+table(['Line','Text'],msg.map((v,i)=>[[2,5,2,7][i],shown(v,k>=[1,2,4,5][i])]))+
      ask(k===5?'Did swapping the messages change the return addresses?':'Does line 2 know which statement comes next?'));
  });

  example('by-reference','Why did the row counter jump?',['Start at 3','Bind N','Double N','Print label','Return','Advance Row'],(k,s)=>{
    const mode=s.mode||'BYREF',shared=mode==='BYREF';
    const row=k===5?(shared?7:4):shared&&k>=2?6:3;
    const src=`PROCEDURE Label(${mode} N : INTEGER)
  N ← 2 * N
  OUTPUT N
ENDPROCEDURE
Row ← 3
CALL Label(Row)
Row ← Row + 1`;
    return pair(pick('mode',mode,{BYREF:'BYREF',BYVAL:'BYVAL'},'Pass Row')+code(src,[4,5,1,2,3,6][k]),
      tag('Storage during the call')+table(['Location','Names','Value'],[
        ['Main',shared&&k>0&&k<4?'Row, N':'Row',hit(row,k===5||shared&&k===2)],
        ['Local',shown('N',!shared&&k>0&&k<4),shown(k===1?3:6,!shared&&k>0&&k<4)],
        ['Output','Label',shown(6,k>=3)]])+
      ruler(range(6).map(i=>[i+3,row===i+3?'now':k===5&&shared&&i>0&&i<4?'gap':'',i===0?'start':i+3===row?'Row':'']))+
      ask(k<5?'Which location holds 6? What will the caller increment?':shared?'Rows 4–6 were skipped. Can valid syntax cause a logic error?':'Row reaches 4. A separate local result would protect Row too.'));
  });

  const seats=s=>s.data==='full'?['Mina','Ben','Kit']:['Mina','',''];
  const tests=s=>seats(s).includes('')?2:3;
  example('return-paths','Find first, then write',s=>['Call FirstFree',...range(tests(s)).map(i=>'Inspect '+(i+1)),'Return','Guard','Finish'],(k,s)=>{
    const a=seats(s),n=tests(s),pos=a.indexOf('')+1,finish=k===n+3;
    const fn=`FUNCTION FirstFree() RETURNS INTEGER
  DECLARE Index : INTEGER
  FOR Index ← 1 TO 3
    IF Names[Index] = "" THEN
      RETURN Index
    ENDIF
  NEXT Index
  RETURN 0
ENDFUNCTION`;
    const main=`Position ← FirstFree()
IF Position <> 0 THEN
  Names[Position] ← "Jo"
ENDIF
OUTPUT Position`;
    const src='DECLARE Names : ARRAY[1:3] OF STRING\n'+fn+'\nDECLARE Position : INTEGER\n'+a.map((v,i)=>`Names[${i+1}] ← "${v}"`).join('\n')+'\n'+main;
    return pair(pick('data',s.data||'space',{space:'Two free',full:'Full'},'Names')+
      (k&&k<=n+1?code(fn,k<=n?3:pos?4:7):code(main,k===0?0:finish?pos?[2,4]:4:1))+full(src),
      tag('Global Names')+table(['Index','Name','Empty test'],a.map((v,i)=>[hit(i+1,i===k-1),hit('"'+(finish&&pos===i+1?'Jo':v)+'"',finish&&pos===i+1),shown(v?'FALSE':'TRUE',k>i&&i<n)]))+
      note('Position = '+shown(pos,k>n)+' · OUTPUT '+shown(pos,finish))+
      ask(finish?'Only the caller can write here. How would a function that updates the record itself report success?':'Is 0 an array index here? When can the search stop?'));
  });

  example('complete-control','Outside, endpoint or group?',['Mark boundaries','Reject 0','Accept 1','Reject 7','Accept 6','Final booking','Report'],(k,s)=>{
    const a=[0,1,7,6,Number(s.last||3)],idx=k-1;
    let slot=1,total=0,groups=0;
    const rows=a.map((v,i)=>{
      const valid=v>=1&&v<=6,j=slot;
      if(valid){slot++;total+=v;groups+=Number(v>=3)}
      return [shown(j,i<k),hit(v,i===idx),shown(valid?'Accept':'Retry',i<k),shown(total,i<k),shown(groups,i<k)];
    });
    return pair(pick('last',s.last||'3',{'2':'2','3':'3'},'Final attempt')+
      ruler(range(8).map(i=>[i,a[idx]===i?'now':i===0||i===7?'bad':'',i===0||i===7?'×':i>=3?'G':'✓']))+
      note('✓ Accept · G Accept and count a group · × Retry')+
      code('UNTIL (Seats >= 1) AND (Seats <= 6)\nTotal ← Total + Seats\nIF Seats >= 3 THEN\n  Groups ← Groups + 1\nENDIF',!k||k===6?[]:[0,7].includes(a[idx])?0:a[idx]>=3?[0,1,2,3]:[0,1,2]),
      tag('Three accepted bookings')+table(['Slot','Try','Action','Total','Groups'],rows)+
      (k===6?note('OUTPUT '+hit(total+', '+groups)+' after the outer loop.'):ask('Does this attempt advance the slot? Which threshold affects Groups?')));
  });

  example('complete-interfaces','Retry the input, keep the right state',['Reject 0','Accept 3','Record and finish','Draw a row','First guess','Second guess','Match','Success'],(k,s)=>{
    const r=s.draw||'3.2',target=Math.floor(Number(r))+4;
    const guesses=[target===9?8:9,target===4?5:4,target];
    const src=`Target ← INT(RAND(6)) + 4
REPEAT
  INPUT Guess
  IF Guess > Target THEN
    OUTPUT "Go lower"
  ENDIF
  IF Guess < Target THEN
    OUTPUT "Go higher"
  ENDIF
UNTIL Guess = Target
OUTPUT "Success"`;
    if(k<3)return pair(tag('Accept three bookings of 1–6 seats')+
      code('REPEAT\n  INPUT Seats\nUNTIL ValidSeats(Seats)\nCALL RecordBooking(Seats, Total, Groups)',k===2?3:2)+
      note('ValidSeats returns a decision. RecordBooking changes Total and Groups, counting a group for 3 or more.'),
      table(['Try','Valid','Total','Groups'],[ [0,'FALSE',0,0],[3,'TRUE',3,1],[7,'FALSE',3,1],[2,'TRUE',5,1],[4,'TRUE',9,2] ].map(([v,b,t,g],i)=>[v,shown(b,k===2||i<=k),shown(t,k===2||!i),shown(g,k===2||!i)]))+
      ask(k===2?'OUTPUT 9, 2. For a guessing task, which value must stay fixed across attempts?':'When is RecordBooking allowed to run?'));
    const i=k-4,g=guesses[i];
    return pair(pick('draw',r,{'0.1':'0.1','3.2':'3.2','5.9':'5.9'},'RAND(6)',3)+
      code(src,k===3?0:k===6?9:k===7?10:g>target?[3,4]:[6,7]),
      tag('Guess a fixed desk row · 4 to 9')+
      ruler(range(6).map(j=>[j+4,j+4===target?'now':'',g===j+4?'Guess':j+4===target?'Target':'']))+
      table(['Target','Guess','Inside loop'],guesses.map((v,j)=>[target,shown(v,j<=i),shown(v===target?'No message':v>target?'Go lower':'Go higher',j<=i)]))+
      (k===7?note('After the loop · '+hit('Success')+' appears once.'):ask(k===3?'INT('+r+') + 4 = '+target+'. Where should the random draw go?':'Which comparison is true? Does a match need a direction?')));
  });
}
if(typeof module!=='undefined'&&module.exports)module.exports=registerExtraCalls;
else registerExtraCalls(window.S11);
