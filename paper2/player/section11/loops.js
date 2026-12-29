function registerLoops(api,models) {
  'use strict';
  const {walk,pick,code,table,split,tag,lead,ask,note,hit,esc}=api;
  const panel=(left,right,cls='')=>split(left,right,'lp11 '+cls);
  const range=n=>Array.from({length:n},(_,i)=>i);
  const dash='—', show=v=>v==null?dash:typeof v==='boolean'?String(v).toUpperCase():String(v).replace(/^-/, '−');
  const out=(label,v)=>`<div class="lp11-read"><small>${label}</small><samp>${show(v)}</samp></div>`;
  const stream=(values,n,heading='Input stream')=>`<div class="lp11-stream"><b>${heading}</b>${values.map((v,i)=>`<span class="${i<n-1?'past':i===n-1?'here':''}">${show(v)}</span>`).join('')}</div>`;
  const pair=(list,idx=-1)=>table(list[0],list.slice(1).map((row,i)=>row.map(v=>hit(show(v),idx===i))),'lp11-trace');
  // Traces are functions of the selected data. Replaying, jumping or reversing never consumes fresh input.
  function sequence(id,title,make,draw){
    let key,data;
    const get=s=>{
      const k=JSON.stringify(s);
      if(k!==key){data=make(s);key=k;}
      return data;
    };
    walk('program-'+id,title,s=>get(s).frames.map(f=>f.label),(k,s)=>{
      const d=get(s);return draw(d.frames[k],d,k,s);
    });
  }
  function model(key,inputs,names){
    const d=models.prepare(key,inputs);
    return {...d,frames:d.frames.slice(0,-1).map(f=>({...f,label:names[f.line]||'Predict'}))};
  }
  const pine='#154c3e',mint='#dcebe0',rust='#a44824',gold='#fbe1a9';
  const svg=(w,h,label,body,cls='')=>`<svg class="lp11-graphic ${cls}" role="img" aria-label="${esc(label)}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  const text=(x,y,t,col=pine,size=20)=>`<text x="${x}" y="${y}" fill="${col}" text-anchor="middle" font-size="${size}" font-weight="600">${esc(t)}</text>`;

  // The arithmetic progression is drawn to scale. A rejected candidate is outside the shaded range.
  function line(start,end,step,index,used){
    const next=start+used.length*step;
    const lo=Math.min(start,end,next),hi=Math.max(start,end,next);
    const px=n=>hi===lo?232:34+(n-lo)*396/(hi-lo);
    const a=Math.min(px(start),px(end)),b=Math.max(px(start),px(end));
    const inside=step>0?start<=end:start>=end;
    let body=(inside?`<rect x="${a-16}" width="${b-a+32}" y="60" height="38" rx="16" fill="${mint}"/>`:'')+
      '<path d="M16 79H448" stroke="#80978c" stroke-width="2"/>';
    const points=index==null?[]:used.concat(index===used.at(-1)?[]:[index]);
    for(let i=1;i<points.length;i++){
      const x=px(points[i-1]),y=px(points[i]);
      body+=`<path d="M${x} 60Q${(x+y)/2} 18 ${y} 58" fill="none" stroke="${rust}" stroke-width="2.6"/><path d="M${y} 58l${-Math.sign(step)*12} -5l${Math.sign(step)*10} -7Z" fill="${rust}"/>`;
    }
    for(let i=lo;i<=hi;i++){
      const current=i===index;
      body+=`<circle cx="${px(i)}" cy="79" r="${current?14:used.includes(i)?9:4}" fill="${current?rust:used.includes(i)?pine:'#8a9e91'}"/>`;
      if(current)body+=text(px(i),85,'I','white',17);
      body+=text(px(i),121,show(i),current?rust:pine,22);
    }
    body+=text(232,21,inside?`Step ${step>0?'+':''}${show(step)}   ·   shaded range ${show(start)} to ${show(end)}`:'Start already outside the range',pine,19);
    return svg(464,131,'Counter '+show(index)+'. Values used: '+used.join(', '),body);
  }
  function addition(desc){
    sequence('booking-for-bounds'+(desc?'--part2':''),desc?'FOR with a negative STEP':'FOR and inclusive bounds',s=>{
      const start=desc?6:Number(s.first||1),end=desc?Number(s.limit??1):3,step=desc?-2:1;
      let i=start,total=0;
      const frames=[],used=[],test=()=>step>0?i<=end:i>=end;
      const add=(label,row,msg)=>frames.push({label,row,msg,total,i,used:used.slice()});
      add('Initialise',0,desc?'Start at 6 and subtract 2 each time. Must the counter land on the end value?':'NEXT adds 1 when STEP is omitted. Predict which counter values will reach the body.');
      while(test()){
        add('Test '+i,1,`${i} ${desc?'≥':'≤'} ${end} is TRUE. What will be added?`);
        total+=i;used.push(i);add('Add '+i,2,`${total-i} + ${i} = ${total}. Which value will be tested next?`);
        i+=step;add('Advance',3,`Test ${show(i)} before using it. Does it still fit the bound?`);
      }
      add('Leave the loop',1,`${show(i)} ${desc?'≥':'≤'} ${end} is FALSE. Do not add ${show(i)}.`);
      add('Output',4,desc?(end?'The counter jumps from 2 to 0. It never visits 1.':'Adding 0 changes the visit count but leaves the total unchanged.'):
        start===4?'The first test failed. The body ran zero times.':'A value equal to the end bound is included. The following test stops the loop.');
      return {frames,start,end,step};
    },(f,d,k,s)=>panel(
      (desc?pick('limit',String(d.end),{1:'End 1',0:'End 0'},'Count down'):pick('first',String(d.start),{1:'1 to 3',3:'3 to 3',4:'4 to 3'},'Range'))+
      code(`Total ← 0\nFOR I ← ${d.start} TO ${d.end}${desc?' STEP -2':''}\n    Total ← Total + I\nNEXT I\nOUTPUT Total`,f.row)+
      out('Output',f.row===4?f.total:null),
      line(d.start,d.end,d.step,k?f.i:null,f.used)+out('Values added',f.used.join(' + ')||dash)+
      out('Passes · Total',f.used.length+' · '+f.total)+ask(f.msg)));
  }
  addition(false);addition(true);
  sequence('booking-for-step--experiment','FOR visits and stopping values',s=>{
    const [start,end,step]=({odd:[6,1,-2],even:[6,0,-2],up:[1,6,2],empty:[1,6,-2]})[s.mode||'odd'];
    return model('for',{start,end,step},['','Declare','Set Visits','Test','Output Index','Count visit','Advance','Output Visits']);
  },(f,d,k,s)=>{
    const {start,end,step}=d.inputs,visits=f.output.slice(0,f.line===7?-1:undefined).map(Number);
    return panel(pick('mode',s.mode||'odd',{odd:'6 to 1',even:'6 to 0',up:'1 to 6 (+2)',empty:'1 to 6 (−2)'},'')+
      code(d.code.join('\n'),f.line-1),
      line(start,end,step,f.variables.Index,visits)+out('Index output',visits.map(show).join('  ')||dash)+out('Visits',f.variables.Visits)+
      ask(f.line===7?'Last output = '+f.output.at(-1)+'. Compare the visit count for end values 0 and 1.':esc(f.explanation.replace('Index','Index'))));
  });
  sequence('running-total','Initialising a running total',s=>{
    const data=[3,2,4].slice(0,Number(s.n??3)),frames=[];
    let once=0,inside=null;
    const add=(label,n,row,tip)=>frames.push({label,n,row,tip,once,inside});
    add('Initialise',0,0,'Compare moving line 1 inside the loop, just before INPUT. Which total has a value now?');
    for(let i=0;i<data.length;i++){
      inside=0;add('Reset inside',i,1,'The second program clears its total at the start of every pass.');
      add('Input '+data[i],i+1,2,'Add the same input to both totals. Will they still agree?');
      inside+=data[i];once+=data[i];add('Accumulate',i+1,3,'The first program keeps the previous sum. The second keeps only the latest reading.');
    }
    add('Output',data.length,5,data.length?'Why might a one-input test miss the fault? Try three inputs.':'No pass ran. Only the first program can output a defined total, 0.');
    return {data,frames};
  },(f,d)=>panel(pick('n',String(d.data.length),{3:'3 inputs',1:'1 input',0:'0 inputs'},'N')+
    code('Total ← 0\nFOR I ← 1 TO N\n    INPUT Seats\n    Total ← Total + Seats\nNEXT I\nOUTPUT Total',f.row),
    stream(d.data,f.n,'Seats')+
    pair([['Total','Reset once','Reset inside'],...d.frames.filter(r=>r===d.frames[0]||r.row===3&&r.n<=f.n-(f.row===2?1:0)).map(r=>[r.n?'After '+r.n:'Before',r.once,r.inside])])+
    out('Now · once / inside',f.once+' / '+(f.inside??'unset'))+ask(f.tip)));

  // Each seat has a stable physical address, separate from its visit number.
  function seats(rows,cols,r,c,n,clear){
    const cell=(i,j)=>{
      const ord=(i-1)*cols+j,done=ord<=n,active=i===r&&j===c;
      return `<span class="lp11-chair ${done?'done':''} ${active?'here':''}">${done?(clear?'F':ord):clear?'T':'·'}</span>`;
    };
    return `<figure class="lp11-theatre"><figcaption>SCREEN</figcaption><div style="grid-template-columns:2em repeat(${cols},1fr)"><i></i>${range(cols).map(j=>'<b>C'+(j+1)+'</b>').join('')}${range(rows).map(i=>'<b>R'+(i+1)+'</b>'+range(cols).map(j=>cell(i+1,j+1)).join('')).join('')}</div></figure>`;
  }
  sequence('booking-nested-for','Nested FOR loops and seat coordinates',s=>{
    const [rows,cols]=s.size==='tall'?[3,2]:[2,3],frames=[];
    let n=0;
    const add=(label,r,c,row,tip)=>frames.push({label,r,c,row,n,tip});
    add('Before clearing',null,null,-1,'All seats start taken (T). Which flag should change first?');
    for(let r=1;r<=rows;r++){
      add('Row '+r,r,null,0,'The inner loop starts at column 1 for each row.');
      for(let c=1;c<=cols;c++){
        add('Locate '+r+', '+c,r,c,1,'Which seat will change from TRUE to FALSE?');
        n++;add('Clear '+r+', '+c,r,c,2,c<cols?'NEXT C moves along the current row.':r<rows?'This row is complete. Which column starts the next row?':'Which two loop tests must fail before control leaves the grid?');
      }
    }
    add('Complete',rows+1,cols+1,4,`${rows} rows × ${cols} columns. All ${n} flags are now FALSE.`);
    return {frames,rows,cols};
  },(f,d,k,s)=>panel(pick('size',s.size||'wide',{wide:'2 × 3',tall:'3 × 2'},'Rows × columns')+
    code(`FOR R ← 1 TO ${d.rows}\n    FOR C ← 1 TO ${d.cols}\n        Taken[R, C] ← FALSE\n    NEXT C\nNEXT R`,f.row)+
    out('Cleared',f.n+' / '+d.rows*d.cols),seats(d.rows,d.cols,f.r,f.c,f.n,true)+ask(f.tip)));
  sequence('booking-nested-for--experiment','Nested FOR and the inner loop restart',s=>{
    const [rows,cols]=s.size==='one'?[1,3]:s.size==='tall'?[3,2]:[2,3];
    return model('nested',{rows,cols},['','Declare','Initialise','Outer test','Inner test','Output pair','Count','Next column','Next row','Output count']);
  },(f,d,k,s)=>{
    const {Row:r,Column:c,Count:n}=f.variables;
    const printed=f.output.slice(0,f.line===9?-1:undefined);
    return panel(pick('size',s.size||'wide',{wide:'2 × 3',tall:'3 × 2',one:'1 × 3'},'Grid')+code(d.code.join('\n'),f.line-1)+
      out('Row · Column · Count',[r,c,n].map(show).join(' · ')),
      seats(d.inputs.rows,d.inputs.cols,r,c,printed.length,false)+out('Last output',f.output.at(-1))+
      ask(f.line===4&&r===2&&c===1?'The inner loop has restarted at 1. Which pair will follow the first '+n+' outputs?':esc(f.explanation)));
  });
  function flags(vals,hot){
    return `<div class="lp11-flags">${vals.map((v,i)=>`<div class="${v===true?'yes':''} ${i===hot?'here':''}"><small>${i}</small><b>${v==null?'?':v?'T':'F'}</b></div>`).join('')}</div>`;
  }
  sequence('booking-nested-for--part3','Initialising a Boolean lookup array',s=>{
    const max=s.pack==='3'?7:8;
    const frames=[{label:'Allocate',row:[0,1],i:null,tip:'The index is a mass in kg. A question mark means the flag is unassigned.'}];
    for(let i=0;i<=max;i++)frames.push({label:'Clear index '+i,row:3,i,tip:i===0?'No packs weigh 0 kg. Index 0 still needs its own flag.':i===max?'Every flag now starts FALSE. Which pairs should set flags to TRUE?':'Advance one index. Have you cleared the upper bound yet?'});
    return {max,frames};
  },(f,d,k,s)=>panel(pick('pack',s.pack||'4',{4:'4 kg',3:'3 kg'},'One extra pack')+
    code(`DECLARE Reachable : ARRAY[0:${d.max}] OF BOOLEAN\nDECLARE I : INTEGER\nFOR I ← 0 TO ${d.max}\n    Reachable[I] ← FALSE\nNEXT I`,f.row),
    lead(`Up to two 2 kg packs and one ${d.max-4} kg pack. Which masses are possible?`)+
    out('Indices',`0 to ${d.max}   ·   ${d.max+1} flags`)+flags(range(d.max+1).map(i=>i<k?false:null),f.i)+ask(f.tip)));
  sequence('pair-sums','Nested loops and reachable totals',s=>{
    const b=Number(s.pack||4),vals=Array(9).fill(false),sums=[];
    const frames=[{label:'Start',vals:vals.slice(),sums:[],tip:'Take 0, 1 or 2 packs of 2 kg and at most one extra pack. All nine flags start FALSE.'}];
    for(let a=0;a<=4;a+=2)for(const extra of [0,b]){
      const sum=a+extra,again=vals[sum];
      vals[sum]=true;sums.push(sum);
      frames.push({label:`${a} + ${extra}`,sum,vals:vals.slice(),sums:sums.slice(),tip:
        again?`Index ${sum} was already TRUE. A second pair gives the same total.`:`${a} + ${extra} = ${sum} kg. Set Reachable[${sum}] to TRUE.`});
    }
    frames.push({label:'Count distinct totals',vals,sums,tip:`Six pairs produce ${new Set(sums).size} distinct totals. Which indices never changed?`});
    return {frames,b};
  },(f,d,k)=>panel(pick('pack',String(d.b),{4:'4 kg',3:'3 kg'},'Extra pack B')+
    code(`FOR A ← 0 TO 4 STEP 2\n    FOR B ← 0 TO ${d.b} STEP ${d.b}\n        Reachable[A + B] ← TRUE\n    NEXT B\nNEXT A`,k===0?-1:k===7?4:2)+
    note('A and B are masses in kg. Keep indices 0 to 8 for both runs.'),
    table(['A + B','B = 0','B = '+d.b],[0,2,4].map((a,i)=>['A = '+a,...[0,1].map(j=>hit(f.sums[2*i+j]??'·',k===2*i+j+1))]))+
    flags(f.vals,f.sum)+ask(f.tip)));


  // Input, test and body operations have distinct positions on the timeline.
  const whileData={seats:[3,2,4,0],first:[0],early:[3,0,4]};
  const attempts={mixed:[0,7,3],first:[6],lower:[8,1,6]};
  const inputMenu=(key,run,choices,caption='Inputs')=>pick(key,run,Object.fromEntries(Object.entries(choices).map(([k,v])=>[k,v.join(', ')])),caption);
  const truth=v=>v?'TRUE':'FALSE';
  const valid=v=>v>=1&&v<=6;
  function scale(value){
    const level=n=>36+n*47;
    let art=`<rect x="60" width="282" y="6" height="66" rx="14" fill="${mint}"/>`+
      text(201,29,'1 to 6 inclusive',pine,18);
    for(let v=0;v<=8;v++){
      const x=level(v);
      if(v===value)art+=`<circle cx="${x}" cy="52" r="19" fill="${valid(v)?pine:rust}"/>`;
      art+=text(x,59,v,v===value?'white':valid(v)?pine:rust,21);
    }
    return svg(448,84,'Accepted range 1 to 6. Current value '+show(value),art);
  }
  sequence('booking-while','WHILE and the sentinel read',s=>{
    const values=whileData[s.run||'seats'],frames=[],rows=[];
    let total=0;
    const add=(label,row,n,tip)=>frames.push({label,row,n,tip,total,rows:rows.map(r=>r.slice())});
    add('Initialise',0,0,'Add requests up to the end marker 0. Which instruction supplies the first value for the test?');
    for(const [i,x] of values.entries()){
      rows.push([x,null,total]);
      add(i?'Read again':'First read',i?4:1,i+1,i?'Test this fresh value before adding.':'The first INPUT runs before the loop. Can the body run zero times?');
      rows.at(-1)[1]=x!==0;
      add('Test '+x,2,i+1,x?'TRUE enters the body. Predict Total.':'FALSE skips the body. Do we need another input?');
      if(!x)break;
      total+=x;rows.at(-1)[2]=total;
      add('Add '+x,3,i+1,'Without the next INPUT, Seats would never change. What would the next test say?');
    }
    add('Output',6,rows.length,'The sentinel was read but never added. '+(values.length-rows.length)+' input(s) remain unread.');
    return {values,frames};
  },(f,d,k,s)=>panel(inputMenu('run',s.run||'seats',whileData)+
    code('Total ← 0\nINPUT Seats\nWHILE Seats <> 0\n    Total ← Total + Seats\n    INPUT Seats\nENDWHILE\nOUTPUT Total',f.row)+out('Output',f.row===6?f.total:null),
    stream(d.values,f.n)+pair([['Seats','Seats ≠ 0','Total'],...f.rows],f.n-1)+ask(f.tip)));
  sequence('booking-while--experiment','WHILE tests, reads and additions',s=>{
    const values=whileData[s.run||'seats'];
    return model('while',{requests:values.join(',')},['','Declare','Initialise','First read','Test','Add','Read again','Loop back','Display']);
  },(f,d,k,s)=>{
    const seen=d.frames.slice(0,k+1),count=line=>seen.filter(t=>t.line===line).length;
    return panel(inputMenu('run',s.run||'seats',whileData)+code(d.code.join('\n'),f.line-1),
      stream(d.inputStream,f.consumed)+out('Seats · Total',[f.variables.Seats,f.variables.Total].map(show).join(' · '))+
      pair([['Reads','Tests','Additions'],[f.consumed,count(4),count(5)]],0)+out('Output',f.output[0])+
      ask(f.line===8?`${f.consumed} reads, ${count(5)} additions. Why is one read outside the body?`:esc(f.explanation)));
  });
  sequence('booking-while--part2','REPEAT and the exit test',s=>{
    const values=attempts[s.run||'mixed'],frames=[];
    let n=0;
    const add=(label,row,tip)=>frames.push({label,row,tip,n});
    add('Begin',0,'A booking needs 1 to 6 seats. Here a zero means “try again”. Which line must execute at least once?');
    for(const v of values){
      n++;
      add('Read '+v,1,'Check both bounds. Is this value allowed?');
      add('Check both bounds',2,`${truth(v>=1)} AND ${truth(v<=6)} = ${truth(valid(v))}. ${valid(v)?'TRUE ends the loop.':'FALSE sends control back to INPUT.'}`);
      if(valid(v))break;
    }
    add('Accept',-1,'The first valid value is retained. No further input is requested.');
    return {values,frames};
  },(f,d,k,s)=>{
    const v=d.values[f.n-1],checked=f.row===2||f.row===-1;
    return panel(inputMenu('run',s.run||'mixed',attempts)+code('REPEAT\n    INPUT Seats\nUNTIL (Seats >= 1) AND (Seats <= 6)',f.row)+stream(d.values,f.n),
      scale(v)+pair([['Seats','≥ 1','≤ 6'],[v,checked?v>=1:null,checked?v<=6:null]])+
      out('UNTIL',checked?valid(v):null)+ask(f.tip));
  });
  sequence('booking-repeat--experiment','REPEAT validation and output',s=>{
    const values=attempts[s.run||'first'];
    return model('repeat',{attempts:values.join(',')},['','Declare','Begin pass','Read','Exit test','Display']);
  },(f,d,k,s)=>{
    const checked=d.frames.slice(0,k+1).filter(t=>t.line===4);
    return panel(inputMenu('run',s.run||'first',attempts)+code(d.code.join('\n'),f.line-1)+stream(d.inputStream,f.consumed),
      scale(f.variables.Seats)+pair([['Attempt','Seats','UNTIL','Action'],...checked.map(({variables:{Seats:v}},i)=>[i+1,v,valid(v),valid(v)?'Exit':'Retry'])],f.line===4?checked.length-1:-1)+
      out('Output',f.output[0])+ask(f.line===5?'TRUE ends REPEAT. How does WHILE react to a TRUE continuation test?':esc(f.explanation)));
  });
  const comparisons={mix:[0,7,3,5],first:[6,2],low:[8,1,6]};
  sequence('loop-equivalence','WHILE and REPEAT on the same inputs',s=>{
    const values=comparisons[s.run||'mix'],frames=[];
    let n=0;
    const add=(label,test,tip)=>frames.push({label,n,test,tip});
    add('Predict',false,'Accept the first integer from 1 to 6. Will both programs read the same values?');
    for(const v of values){
      n++;
      add('Read '+v,false,n===1?'WHILE reads once outside its body. REPEAT is already inside.':'Both loops read the next candidate. Predict each test.');
      add('Test '+v,true,valid(v)?`Both accept ${v}. ${values.length-n} value(s) remain unread. Compare the body counts.`:'WHILE continues on TRUE. REPEAT retries on FALSE. Both need another value.');
      if(valid(v))break;
    }
    return {frames,values};
  },(f,d,k,s)=>{
    const v=d.values[f.n-1],end=f.test&&valid(v);
    const rule=pre=>f.test?(truth(pre?!end:end)+(end?' · exit':' · read again')):'pending';
    return panel(inputMenu('run',s.run||'mix',comparisons,'')+
      tag('Continue while invalid')+
      code('INPUT N\nWHILE (N < 1) OR (N > 6)\n    INPUT N\nENDWHILE',!k?-1:f.test?1:f.n===1?0:2)+
      tag('Stop when valid')+
      code('REPEAT\n    INPUT N\nUNTIL (N >= 1) AND (N <= 6)',!k?-1:f.test?2:1),
      stream(d.values,f.n)+table(['','WHILE','REPEAT'],[
        ['All reads',f.n,f.n],['Body reads',Math.max(0,f.n-1),f.n],['Test',rule(true),rule(false)]
      ])+ask(f.tip),'lp11-twins');
  });
  const choices={
    slots:['All 12 slots','Inspect each slot in a rack of twelve.','FOR I ← 1 TO 12\n    OUTPUT Rack[I]\nNEXT I','FOR','The number of visits is known. Each index is used once.'],
    file:['Empty file','Read every line. The file could be empty.','WHILE NOT EOF("List.txt")\n    READFILE "List.txt", Line\nENDWHILE','WHILE','The count is unknown. Test before reading so an empty file needs zero passes.'],
    entry:['Seat request','Ask for a valid request from 1 to 6.','REPEAT\n    INPUT N\nUNTIL (N >= 1) AND (N <= 6)','REPEAT','The number of retries is unknown, and at least one input is required.'],
    stop:['End marker','Read until 0 appears. The first value might be 0.','INPUT N\nWHILE N <> 0\n    OUTPUT N\n    INPUT N\nENDWHILE','WHILE','The count is unknown. Test each value before processing it. REPEAT can also work if it guards the marker.']
  };
  sequence('booking-loop-choice','Justifying a loop choice',s=>{
    const key=s.job||'slots',v=choices[key],frames=[];
    const add=(label,n,row,tip)=>frames.push({label,n,row,tip});
    add('Requirement',0,-1,'How many passes are guaranteed? Decide where a test must go.');
    add('Choose',0,-1,'Give the loop name and a reason tied to the task. Check the code next.');
    if(key==='slots'){
      for(let i=1;i<=12;i++)add('Inspect '+i,i,1,i===12?'All twelve slots have been visited.':'The next index is known.');
    }else if(key==='file')add('Test EOF',1,0,'EOF is TRUE as soon as the file opens. How many lines can be read?');
    else if(key==='entry'){
      add('Try 7',1,2,'7 fails the upper bound. Control returns to INPUT.');
      add('Try 2',2,2,'2 is accepted. The test follows the input.');
    }else{
      add('Read 5',1,0,'5 passes the continuation test.');
      add('Process 5',1,2,'One value processed. The next read supplies the new test value.');
      add('Read 0',2,1,'0 fails the continuation test. No further output is made.');
    }
    add('Justify',frames.at(-1).n,-1,v[4]);
    return {frames,key,v};
  },(f,d,k)=>{
    const proof=d.key==='slots'?`<div class="lp11-rack">${range(12).map(j=>`<span class="${j<f.n?'used':''}">${j+1}</span>`).join('')}</div>`+out('Visited',f.n+' / 12'):
      d.key==='file'?`<figure class="lp11-paper"><figcaption>List.txt</figcaption>0 lines</figure>`+out('Lines read',f.n?'0':dash):
      stream(d.key==='entry'?[7,2]:[5,0,9],f.n)+out(d.key==='entry'?'Attempts':'Processed',d.key==='entry'?f.n:k>=3?1:0);
    return panel(pick('job',d.key,Object.fromEntries(Object.entries(choices).map(([key,v])=>[key,v[0]])),'')+
      lead(d.v[1])+(k>=2?code(d.v[2],f.row):note('Choose FOR, WHILE or REPEAT.')),
      proof+(k?out('Choice',d.v[3]):'')+ask(f.tip));
  });


  // Markers are local to the slide, including in Full reading.
  function symbolSet(id,current,edge){
    const arrowId='lp11-'+id;
    const defs=[pine,rust].map((tone,i)=>`<marker id="${arrowId}-${i}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10Z" fill="${tone}"/></marker>`).join('');
    const path=(i,d)=>`<path d="${d}" stroke="${edge===i?rust:pine}" stroke-width="${edge===i?4:2}" fill="none" marker-end="url(#${arrowId}-${Number(edge===i)})"/>`;
    const shape=(i,d,x,y,caption,type='work',size=20)=>{
      const fill=i===current?gold:type==='test'?'#f8f3de':mint;
      const stroke=i===current?rust:pine;
      return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${i===current?3:1.8}"/>`+text(x,y,caption,pine,size);
    };
    const oval=(i,x,y,w,label)=>`<rect x="${x-w/2}" y="${y-17}" width="${w}" height="34" rx="17" fill="${i===current?gold:mint}" stroke="${i===current?rust:pine}" stroke-width="2"/>`+text(x,y+7,label);
    const branch=(i,x,y,answer)=>text(x,y,answer,edge===i?rust:pine,19);
    return {defs:`<defs>${defs}</defs>`,path,shape,oval,branch};
  }
  const limits={early:[2,0,5],full:[2,3,4,9],first:[0,4]};
  const arrayRow=(items,hot)=>`<div class="lp11-array">${range(3).map(i=>`<div class="${hot===i+1?'here':''}"><small>A[${i+1}]</small><b>${items[i]??'·'}</b></div>`).join('')}</div>`;
  function storage(d,f){
    return stream(d.values,f.n)+arrayRow(f.cells,f.active)+out('Count · Unread',f.count+' · '+(d.values.slice(f.n).join(', ')||'none'));
  }
  const capMenu=s=>inputMenu('run',s.run||'early',limits,'Stream');
  function capChart(f){
    const {defs,path,shape,oval,branch}=symbolSet('capacity',f.node,f.incoming);
    const shapes=oval(0,201,20,110,'START')+
      shape(1,'M108 54H294V88H108Z',201,78,'Count ← 0')+
      shape(2,'M119 107H303L283 145H99Z',201,133,'INPUT Value')+
      shape(3,'M201 163L314 198L201 233L88 198Z',201,204,'Value = 0?','test')+
      shape(4,'M88 254H314V289H88Z',201,278,'Count ← Count + 1')+
      shape(5,'M88 307H314V342H88Z',201,331,'A[Count] ← Value')+
      shape(6,'M201 361L314 396L201 431L88 396Z',201,403,'Count = 3?','test')+
      oval(7,415,296,82,'END');
    const paths=['M201 37V53','M201 88V106','M201 145V162','M201 233V253','M201 289V306','M201 342V360','M314 198H415V278','M314 396H415V314','M88 396H18V126H108'].map((p,i)=>path(i,p)).join('');
    return svg(462,437,'Stop on zero before storing. Otherwise advance Count, store the value and check capacity before reading again.',
      defs+shapes+paths+branch(3,235,249,'No')+branch(6,363,188,'Yes')+branch(7,364,386,'Yes')+branch(8,56,386,'No'),'lp11-flow');
  }
  function capSteps(s,asChart){
    const values=limits[s.run||'early'],frames=[],cells=[];
    let n=0,count=0;
    const add=(label,node,incoming,row,tip,active)=>frames.push({label,node,incoming,row,tip,active,n,count,cells:cells.slice()});
    add('Start',0,-1,-1,'Store up to three positive inputs in A[1:3]. Stop on 0 or when full. Which value will remain unread?');
    add('Initialise',1,0,0,'Count records how many slots have been filled. What is the first valid index?');
    let stopped=false;
    for(const value of values){
      n++;
      add('Read '+value,2,n===1?1:8,2,'Test the value before deciding whether to store it.');
      stopped=value===0;
      add('Test input',3,2,3,asChart?`${value} = 0 is ${truth(stopped)}. Follow the ${stopped?'Yes':'No'} branch.`:
        `${value} ≠ 0 is ${truth(!stopped)}. ${stopped?'Skip both assignments.':'Which index should be used?'}`);
      if(stopped)break;
      count++;
      add('Advance Count',4,3,4,'The index has advanced. The write has not happened yet.',count);
      cells.push(value);
      add('Store '+value,5,4,5,'Check the capacity before asking for any more input.',count);
      add('Test capacity',6,5,7,count===3?'Three slots are occupied. Which route avoids reading a fourth value?':'There is still space. Trace the return path to INPUT.');
      if(count===3)break;
    }
    add('Stop',7,stopped?6:7,7,stopped?'Zero was read and left out of the array. The next value stays unread.':'The third write filled the array. No fourth input was requested.');
    return {values,frames};
  }
  sequence('booking-attempt-limit','REPEAT with two exit conditions',s=>capSteps(s,false),(f,d,k,s)=>panel(
    capMenu(s)+code('Count ← 0\nREPEAT\n    INPUT Value\n    IF Value <> 0 THEN\n        Count ← Count + 1\n        A[Count] ← Value\n    ENDIF\nUNTIL (Count = 3) OR (Value = 0)',f.row),
    storage(d,f)+out('Exit test',f.row===7?truth(f.count===3)+' OR '+truth(d.values[f.n-1]===0):'pending')+ask(f.tip)));
  sequence('capacity-flow','Flowchart for two stopping conditions',s=>capSteps(s,true),(f,d,k,s)=>panel(
    capChart(f),capMenu(s)+storage(d,f)+ask(f.tip),'lp11-flowpage'));
  sequence('next-free','Count and the next free index',s=>{
    const values=limits[s.run||'full'],frames=[],cells=[];
    const add=(label,n,tip)=>frames.push({label,n,tip,cells:cells.slice()});
    add('Empty array',0,'Both programs use A[1:3]. One counts occupied cells. The other points at the next space.');
    let n=0;
    for(const v of values){
      n++;
      if(!v){add('Sentinel',n,'Zero stops both versions before either writes a value.');break;}
      cells.push(v);add('Store '+v,n,cells.length===3?'NextFree is 4. There is no A[4]. The full test must run before another read.':'Which index would each program write next?');
      if(cells.length===3)break;
    }
    add('Compare',n,'NextFree = Count + 1 for this one-based array. If the sentinel is read, both stop regardless of free space.');
    return {values,frames};
  },(f,d,k,s)=>{
    const count=f.cells.length;
    return panel(inputMenu('run',s.run||'full',limits,'Stream')+
      tag('Count starts at 0')+code('Count ← Count + 1\nA[Count] ← Value',k&&k<=count?[0,1]:-1)+
      tag('NextFree starts at 1')+code('A[NextFree] ← Value\nNextFree ← NextFree + 1',k&&k<=count?[0,1]:-1),
      stream(d.values,f.n)+arrayRow(f.cells,k<=count?k:null)+
      pair([['Count','NextFree','Full?'],...range(count+1).map(i=>[i,i+1,i===3])],count)+ask(f.tip));
  });

  // Three representations of one algorithm. Follow identical input through the design and both loop forms.
  const objectives={count:'Count positives',sum:'Sum positives'};
  const triples={mixed:[2,-1,3],zero:[0,-1,0]};
  function design(s,mode){
    const sum=s.goal==='sum',name=sum?'Total':'Count',op=sum?'Value':'1',values=triples[s.run||'mixed'];
    const body=`${name} ← ${name} + ${op}`;
    const frames=[];
    const pre=mode==='while',formal=mode!=='english';
    let i=1,value=null,a=0,read=0;
    const add=(label,node,edge,row,tip)=>frames.push({label,node,edge,row,tip,i,value,a,read});
    add('Plan',0,-1,formal?0:-1,formal?'Declare all three variables as INTEGER. Find both tests in the pseudocode.':'Which statements repeat? Predict the result before stepping through the design.');
    add('Initialise',1,0,pre?[1,2]:formal?1:0,'Start at zero. What must stay outside the repeated part?');
    for(const v of values){
      if(formal)add('Test '+i,2,i===1?1:8,pre?3:2,`Index = ${i}. The test is TRUE. Which input is next?`);
      value=v;read++;
      add('Input '+show(v),3,2,pre?4:formal?3:1,'Read one value. Does it pass the positive test?');
      add('Test sign',4,3,pre?5:formal?4:2,v>0?`Yes. Add ${sum?'the value':'one'} to ${name}.`:'No. Skip the addition. Does the index still advance?');
      if(v>0){
        a+=sum?v:1;
        add('Update '+name,5,4,pre?6:formal?5:3,`${name} is now ${a}. The index must advance on either branch.`);
      }
      i++;
      add('Advance index',6,v>0?6:5,pre?8:formal?7:1,formal?
        (pre?'Index advances outside IF. Trace the return to the WHILE test.':'NEXT advances Index on both paths. Check the FOR bound again.'):
        (i>3?'All three values have been checked. What should appear on the screen?':'The same rule applies to the next input.'));
    }
    if(formal)add('Leave loop',2,8,pre?3:2,'Index is 4. The test is FALSE, so INPUT cannot run again.');
    add('Output',7,7,pre?10:formal?8:4,pre?
      'If the update were inside IF, a rejected input would leave Index unchanged.':'Change the task between counting and summing. Which assignment changes?');
    if(formal)add('End',8,9,-1,pre?'Compare the explicit Index update with NEXT Index in the FOR version.':
      'If the task also asks for a prompt, place OUTPUT "Enter a value" just before INPUT, inside the loop.');
    return {frames,values,name,body,sum};
  }
  const goalPick=s=>pick('goal',s.goal||'count',objectives,'');
  sequence('booking-structured-english','Structured English and iteration',s=>design(s,'english'),(f,d,k,s)=>{
    const parts=[`Set ${d.name} to zero.`,'Read three integers in turn.','For each integer, if it is positive,',
      d.sum?'add the integer to Total.':'increase Count by one.',`After all three inputs, display ${d.name}.`];
    return panel(goalPick(s)+`<ol class="lp11-plan">${parts.map((p,i)=>`<li class="${f.row===i?'now':''}">${p}</li>`).join('')}</ol>`+
      note('The indented lines belong to the repeated action.'),
      stream(d.values,f.read)+table(['Input','Positive?',d.name],d.values.map((v,i)=>{
        const read=f.read>i,test=read&&(f.read>i+1||f.node!==3),done=read&&(f.read>i+1||f.node>=5);
        const subtotal=d.values.slice(0,i+1).reduce((n,x)=>n+(x>0?(d.sum?x:1):0),0);
        return [hit(show(v),read&&f.read===i+1),test?truth(v>0):dash,done?subtotal:dash];
      }))+out('Output',f.node===7?f.a:null)+ask(f.tip));
  });
  function designChart(f,d,mode){
    const {defs,path,shape,oval,branch}=symbolSet(mode,f.node,f.edge);
    const forms=oval(0,197,20,104,'START')+
      shape(1,'M66 54H328V88H66Z',197,77,`${d.name} ← 0, Index ← 1`,'work',19)+
      shape(2,'M197 105L305 139L197 173L89 139Z',197,146,'Index ≤ 3?','test')+
      shape(3,'M119 191H293L275 227H101Z',197,216,'INPUT Value')+
      shape(4,'M197 245L305 279L197 313L89 279Z',197,286,'Value > 0?','test')+
      shape(5,'M77 331H317V365H77Z',197,354,d.body,'work',19)+
      shape(6,'M77 382H317V416H77Z',197,406,'Index ← Index + 1')+
      shape(7,'M347 191H509L491 227H329Z',419,215,`OUTPUT ${d.name}`,'work',17)+
      oval(8,419,262,94,'END');
    const paths=['M197 37V53','M197 88V104','M197 173V190','M197 227V244','M197 313V330','M89 279H47V399H76',
      'M197 365V381','M305 139H419V190','M197 416V435H14V139H88','M419 227V244'].map((p,i)=>path(i,p)).join('');
    return svg(516,447,'Count or sum three positive inputs. The No branch from the sign test goes straight to the index update.',
      defs+forms+paths+branch(2,229,188,'Yes')+branch(4,229,327,'Yes')+branch(5,65,267,'No')+branch(7,363,128,'No'),'lp11-flow');
  }
  for(const mode of ['for','while']){
    const pre=mode==='while';
    sequence(pre?'flow-while':'booking-structured-english--part2',pre?'Flowchart to WHILE':'Flowchart to FOR',s=>design(s,mode),(f,d,k,s)=>{
      const lines=[`DECLARE ${d.name}, Index, Value : INTEGER`,`${d.name} ← 0`,
        ...(pre?['Index ← 1','WHILE Index <= 3']:['FOR Index ← 1 TO 3']),
        '    INPUT Value','    IF Value > 0 THEN','        '+d.body,'    ENDIF',
        ...(pre?['    Index ← Index + 1','ENDWHILE']:['NEXT Index']),`OUTPUT ${d.name}`];
      const readout=`${show(k?f.i:null)} · ${show(f.value)} · ${show(k?f.a:null)}`;
      return panel(designChart(f,d,mode),
        goalPick(s)+code(lines.join('\n'),f.row)+out(`Index · Value · ${d.name}`,readout)+ask(f.tip),'lp11-flowpage lp11-design');
    });
  }
}
if(typeof module!=='undefined'&&module.exports)module.exports=registerLoops;
else registerLoops(window.S11,window.Section11Models);
