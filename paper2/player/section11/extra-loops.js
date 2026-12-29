function registerExtraLoops(api) {
  'use strict';
  const {walk,pick,split,code,table,hit,ask,note}=api;
  const show=v=>v==null?'—':String(v).replace(/^-/,'−');
  const bool=v=>v?'TRUE':'FALSE';
  const read=(name,v)=>`<div class="lp11-read"><small>${name}</small><samp>${show(v)}</samp></div>`;
  const strip=(xs,n,label)=>`<div class="lp11-stream"><b>${label}</b>${xs.map((v,i)=>`<span class="${i===n-1?'here':i<n?'past':''}">${show(v)}</span>`).join('')}</div>`;
  const cols=(left,right)=>split(left,right,'lp11 eLoop');
  const register=(id,title,run)=>walk('program-booking-'+id,title,s=>run(s).labels,(k,s)=>run(s).draw(k));
  const seq=n=>Array.from({length:n},(_,i)=>i);

  register('for-bounds--worked','Where should the final message go?',({mode='edit'})=>{
    const inside=mode==='in', start=mode==='original'?1:2,end=start===1?3:5;
    const xs=seq(end-start+1).map(i=>i+start);
    const out='OUTPUT "All slots complete"';
    const src=`FOR Index ← ${start} TO ${end}\n    OUTPUT Index\n${inside?'    '+out+'\nNEXT Index':'NEXT Index\n'+out}`;
    const frames=[{label:'Predict',line:0,log:[],n:0,m:0}];
    let n=0,m=0;
    const append=(label,line,val)=>frames.push({label,line,log:[...frames.at(-1).log,val],n,m});
    for(const i of xs){
      n++;append('Index '+i,1,i);
      if(inside){m++;append('Message '+m,2,'All slots complete');}
    }
    if(!inside){m++;append('Final message',3,'All slots complete');}
    return {labels:frames.map(f=>f.label),draw(k){
      const f=frames[k];
      return cols(pick('mode',mode,{original:'1 to 3',edit:'2 to 5',in:'2 to 5 · inside'},'Range')+
        code(src,f.line)+read('Numbers · Messages',f.n+' · '+f.m),
        `<figure class="lp11-paper"><figcaption>Output</figcaption><div class="el-log ${inside?'el-all':''}">${f.log.map((v,i)=>`<samp>${hit(v,i===f.log.length-1)}</samp>`).join('')}</div></figure>`+
        ask(!k?'How often will each OUTPUT run? Compare the position of NEXT.':k===frames.length-1?
          `${end} − ${start} + 1 = ${xs.length} visits. ${inside?'Both outputs repeat on every visit.':'Only the message runs once after the last visit.'}`:
          'Which statement runs before the next pass?'));
    }};
  });

  register('nested-for--worked','How many seat totals can the venue offer?',({tables='2'})=>{
    const small=seq(+tables+1).map(i=>2*i),large=[0,4,8];
    const pairs=small.flatMap(a=>large.map(b=>[a,b]));
    const src=`DECLARE Possible : ARRAY[0:12] OF BOOLEAN
DECLARE Index, Small, Large : INTEGER
FOR Index ← 0 TO 12
    Possible[Index] ← FALSE
NEXT Index
FOR Small ← 0 TO ${small.at(-1)} STEP 2
    FOR Large ← 0 TO 8 STEP 4
        Possible[Small + Large] ← TRUE
    NEXT Large
NEXT Small`;
    return {labels:['Clear all flags',...pairs.map(([a,b])=>a+' + '+b)],draw(k){
      const totals=pairs.slice(0,k).map(([a,b])=>a+b);
      const last=totals.at(-1),repeat=totals.indexOf(last)<k-1;
      const matrix=small.map((a,i)=>[a,...large.map((b,j)=>hit(i*3+j<k?a+b:'·',i*3+j===k-1))]);
      const flags=seq(13).map(n=>`<div class="${n===last?'here':totals.includes(n)?'yes':''}"><small>${n}</small><b>${totals.includes(n)?'T':'F'}</b></div>`).join('');
      return cols(pick('tables',tables,{1:'One',2:'Two'},'Small tables available')+
        code(src,k?[5,6,7]:[2,3,4]),note('Each small table seats 2. Each of the two large tables seats 4. Either type can be absent.')+
        table(['Small + Large',...large],matrix)+`<div class="lp11-flags">${flags}</div>`+
        read('Pairs · Distinct totals',k+' · '+new Set(totals).size)+
        ask(!k?'Start with every flag FALSE. Why include 0?':repeat?`${last} was already TRUE. Find the earlier pair with the same sum.`:
          `Mark Possible[${last}] TRUE. ${k===pairs.length?'Why are all the odd totals missing?':'Which sum comes next?'}`));
    }};
  });

  function sentinel(sensor){
    register(sensor?'loop-choice--worked':'while--prepare',sensor?'Why use WHILE for this sensor?':'What makes a value a sentinel?',({run='usual'})=>{
      const stop=sensor?-999:0,valid=sensor?[3,0,-2]:[3,2,4];
      const xs=run==='first'?[stop]:[...valid,stop];
      const variable=sensor?'Reading':'Seats';
      const src=`INPUT ${variable}
WHILE ${variable} <> ${stop}
    OUTPUT ${variable}
    INPUT ${variable}
ENDWHILE`;
      const labels=['Before input',...xs.map(x=>'Read '+show(x))];
      return {labels,draw(k){
        const done=k===xs.length;
        const trace=xs.slice(0,k).map((x,i)=>[show(x),bool(x!==stop),x===stop?'Exit':'Output '+show(x)].map(t=>hit(t,i===k-1)));
        return cols(pick('run',run,{usual:'Data first',first:'Marker first'},'Stream')+
          strip(xs,k,variable)+code(src,k?[k===1?0:3,1,...(done?[]:[2])]:-1)+
          note(sensor?'The sensor sends an unknown number of readings. Only −999 marks the end.':'Only positive requests count here. A sentinel marks the end of input. Here it is 0.'),
          table([variable,'Continue?', 'Action'],trace)+read('Processed',Math.min(k,xs.length-1))+
          ask(!k?`What if the first value is ${show(stop)}?`:!done?(sensor&&xs[k-1]===0?'Zero is an ordinary reading here. Which value stops this loop?':'Read the next value before testing again. Could it be the marker?'):
            sensor?'WHILE tests before processing, so even a first marker is excluded. A fixed count could miss a reading or ask for another after the end.':
            'The marker is read and tested. It never reaches OUTPUT. A different task could allow 0 as ordinary data.'));
      }};
    });
  }
  sentinel(false);
  sentinel(true);


  register('attempt-limit--worked','Does the last attempt succeed?',({run='late'})=>{
    const xs={late:['x','y','open'],fail:['x','y','z'],early:['open','y','z']}[run];
    const readCount=xs.includes('open')?xs.indexOf('open')+1:3;
    const src=`Attempts ← 0
Password ← ""
WHILE (Password <> "open") AND
      (Attempts < 3)
    INPUT Password
    Attempts ← Attempts + 1
ENDWHILE
OUTPUT Password = "open", Attempts`;
    const labels=['First test',...seq(readCount).map(i=>'Attempt '+(i+1)),'Report'];
    return {labels,draw(k){
      const n=Math.min(k,readCount),success=xs[n-1]==='open',report=k>n;
      const rows=seq(n+1).map(i=>{
        const wrong=xs[i-1]!=='open',room=i<3;
        return [i,bool(wrong),bool(room),wrong&&room?'Yes':'No'].map(x=>hit(x,n===i&&!report));
      });
      return cols(pick('run',run,{late:'Third',fail:'Never',early:'First'},'Success')+
        code(src,report?7:!k?[0,1,2,3]:[2,3,4,5]),
        strip(xs,n,'Inputs')+table(['Tries','Wrong?','Left?','Retry?'],rows)+
        read('Success · Attempts',report?bool(success)+' · '+n:null)+
        ask(!k?'The loop allows three tries. What must be true to ask for another?':n<readCount?'The code is wrong AND another try remains. Count each try only after its input.':
          success?(n===3?'Both conditions are FALSE. The third try succeeded. Compare the run with no success.':'Success ends the loop immediately. The other two inputs remain unread.'):
          'The code is still wrong. The attempt limit alone prevents a fourth input.'));
    }};
  });

  register('flowchart--worked','Do both loops follow the same path?',({loop='while'})=>{
    const xs=[-2,0,5],explicit=loop==='while';
    const src=`Count ← 0
${explicit?'Index ← 1\nWHILE Index <= 3':'FOR Index ← 1 TO 3'}
    INPUT Value
    IF Value > 0 THEN
        Count ← Count + 1
    ENDIF
${explicit?'    Index ← Index + 1\nENDWHILE':'NEXT Index'}
OUTPUT Count`;
    const offset=explicit?1:0;
    return {labels:['Initialise','Negative value','Zero','Positive value','Exit test','Output'],draw(k){
      const n=Math.min(k,3);
      const rows=xs.slice(0,n).map((v,i)=>[show(v),bool(v>0),i+2,xs.slice(0,i+1).filter(x=>x>0).length].map(x=>hit(x,k===i+1)));
      const lit=!k?[0,1]:k===4?[1+offset]:k===5?[7+2*offset]:
        [2+offset,3+offset,...(xs[k-1]>0?[4+offset]:[]),6+offset];
      return cols(pick('loop',loop,{while:'WHILE',for:'FOR'},'Loop',null)+code(src,lit),
        strip(xs,n,'Inputs')+table(['Value','Positive?','Next index','Count'],rows)+
        read('Output',k===5?1:null)+ask(!k?'Start with Index = 1 and Count = 0. Switch loops at any step to compare paths.':k===4?'The next counter value, 4, exceeds 3. Is a fourth input read?':
          k===5?'Both versions read three values and display 1. NEXT handles the advance that WHILE needs explicitly.':
          xs[k-1]>0?'Both counters advance. Where do the two branches rejoin?':'The test is FALSE. The index still advances. What would happen if it advanced only on TRUE?'));
    }};
  });
}
if(typeof module!=='undefined'&&module.exports)module.exports=registerExtraLoops;
else registerExtraLoops(window.S11);
