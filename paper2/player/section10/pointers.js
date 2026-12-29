function registerPointers(api,models) {
  'use strict';
  const {walk,pick,code,table,split,tag,lead,ask,note,hit,esc}=api;
  const M=models;
  const page=(id,...args)=>walk('booking-'+id,...args);
  const pair=(a,b,cls='')=>split(a,b,'p10-view '+cls);
  const ink='#153f39',leaf='#19685c',wash='#e1eee4',rust='#a34422',gold='#ffdfa0',mute='#61766f',rule='#9db5aa';
  const nfmt=n=>String(n).replace(/^-/, '−');
  const txt=(x,y,v,size=21,c=ink,b=600,anchor='middle')=>
    `<text x="${x}" y="${y}" fill="${c}" font-size="${size}" font-weight="${b}" text-anchor="${anchor}">${esc(nfmt(v))}</text>`;
  const line=(x,y,u,v,c=ink,w=2)=>`<path d="M${x} ${y} L${u} ${v}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
  const box=(x,y,w,h,fill=wash,stroke=leaf,r=5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>`;
  const arrow=(x,y,u,v,c=rust)=>{
    const a=Math.atan2(v-y,u-x),dx=10*Math.cos(a),dy=10*Math.sin(a);
    return line(x,y,u,v,c,2.3)+`<path d="M${u} ${v} l${-dx+dy*.52} ${-dy-dx*.52} l${-dy*1.04} ${dx*1.04}Z" fill="${c}"/>`;
  };
  const svg=(w,h,alt,inside)=>`<svg class="p10-art" role="img" aria-label="${esc(alt)}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${inside}</svg>`;
  const row=(title,content)=>`<div class="p10-line"><b>${title}</b><strong>${content}</strong></div>`;
  const terminal=(v)=>v==null?'?':v===-1?'−1':v;
  const stack=(slots,top,{low=0,pointer='Top',here=top,active=top,focus=-1,caption='Stack',action=''}={})=>{
    const high=low+slots.length-1,y=i=>68+51*(high-i);
    const h=y(low-1)+27;
    let out=txt(64,27,'Index',18,mute)+txt(184,27,caption,20)+txt(363,27,action,19,rust);
    slots.forEach((v,i)=>{
      const j=low+i,used=j<=active,sel=j===focus,old=!used&&v!=null;
      out+=txt(64,y(j)+7,j,21,sel?rust:ink)+box(108,y(j)-23,152,46,sel?gold:used?leaf:'#f3f5ef',sel?rust:used?leaf:rule)+
        txt(184,y(j)+8,v??'·',25,sel?ink:used?'white':mute,700);
      if(old)out+=line(161,y(j),207,y(j),rust,2);
    });
    if(here>high)out+=txt(343,58,pointer+' = '+here,21,rust)+txt(343,86,'outside',17,mute);
    else out+=arrow(302,y(here),265,y(here))+txt(313,y(here)+7,pointer+' = '+nfmt(here),21,rust,700,'start');
    if(here<low)out+=txt(183,y(here)+7,'empty',20,mute);
    else out+=txt(186,y(low-1)+6,'Bottom at '+low,18,mute);
    return svg(438,h,caption+'. '+pointer+' = '+here+'. Active from bottom: '+(slots.slice(0,Math.max(0,active-low+1)).join(', ')||'none'),out);
  };

  page('stack-behaviour','Stack operations',['Empty','Check space','Move Top','Write A','Check space','Move Top','Write B','Check Pop','Read B','Release slot'],k=>{
    const top=k<2?-1:k<5?0:k<9?1:0;
    const vals=[k>=3?'A':null,k>=6?'B':null,null,null,null];
    const prompt=[
      'A stack adds and removes at one end. Push A, then B, then Pop. Which letter will come back first?',
      'Top = −1, so there is space. Where must Top point before the write?',
      'Slot 0 is reserved. The value has yet to be stored.',
      'TRUE means the push succeeded. A full stack rejects the push with FALSE. Predict the first check before pushing B.',
      'Top is 0. Is it safe to advance one place?',
      'Top points to slot 1. Which cell must keep its value?',
      'B arrived last. Pop removes the top item. Which index should it read?',
      'The stack contains items. Should we move Top before or after reading?',
      'Item holds B. Which pointer change will release its slot?',
      'Pop returns B. Only A is active. To replace A using stack operations, pop it and push its replacement.'
    ][k];
    const action=k===0?'Start':k<4?'Push A':k<7?'Push B':'Pop';
    const program=k===0?'Top ← -1':k<7?'IF Top = 4 THEN\n    RETURN FALSE\nENDIF\nTop ← Top + 1\nStack[Top] ← "'+(k<4?'A':'B')+'"\nRETURN TRUE':
      'IF Top = -1 THEN\n    OUTPUT "Empty"\nELSE\n    Item ← Stack[Top]\n    Top ← Top - 1\n    RETURN Item\nENDIF';
    return pair(stack(vals,top,{focus:[-1,-1,0,0,0,1,1,1,1,0][k],active:k===2||k===5?top-1:top,action}),
      tag('Last in, first out (LIFO)')+
      lead(k<7?'Bottom stays at index 0. Top marks the last occupied index after a push. Top = 4 means full.':'An empty stack has Top = −1. Check before reading. A crossed-out value is outside the stack.')+
      code(program,[0,0,3,[4,5],0,3,[4,5],0,3,[4,5]][k])+ask(prompt));
  });

  const trial=s=>s.run==='full'?['Push A','Push B','Push C','Pop']:['Push A','Push B','Pop','Pop','Pop'];
  page('stack-array--experiment','What survives a rejected operation?',s=>['Reset',...trial(s)],(k,s)=>{
    const full=s.run==='full',ops=trial(s),capacity=full?2:5;
    let st=M.createStack(capacity);
    const trace=[['Start','−1','—']];
    for(const op of ops.slice(0,k)){
      const r=M.stackAction(st,op==='Pop'?'pop':'push',op.at(-1));
      st=r.state;
      trace.push([op,terminal(st.top),r.ok?op==='Pop'?st.output:'TRUE':hit(full?'Overflow':'Underflow')]);
    }
    return pair(stack(st.slots,st.top,{action:ops[k-1]||'Ready'})+
      row('Active count',st.top+1),
      pick('run',s.run||'empty',{empty:'5 slots · pop',full:'2 slots · push'},'Test')+
      note('Top starts at −1. Each step attempts one operation. A crossed-out value is stale.')+
      table(['Operation','Top','Result'],trace,'p10-compact')+
      ask(k<ops.length?'Next: '+ops[k]+'. Predict the result and Top.':full?'Push C failed. Why did Pop still return B?':'The third Pop failed. Why is it unsafe to read Stack[−1]?'));
  });

  page('stack-behaviour--convention','What does the stack pointer mark?',['Compare','First action','Complete push','Begin pop','Return C','Pop B','Pop A'],k=>{
    const left=[2,3,3,3,2,1,0][k],right=[3,3,4,3,3,2,1][k],active=[2,2,3,3,2,1,0][k];
    const view=(last)=>{
      const p=last?left:right;
      const steps=last?['Push C','Top ← Top + 1','Stack[Top] ← "C"','Item ← Stack[Top]','Top ← Top - 1','Read 2, then Top ← 1','Read 1, then Top ← 0']:
        ['Push C','Stack[SP] ← "C"','SP ← SP + 1','SP ← SP - 1','Item ← Stack[SP]','SP ← 2, then read 2','SP ← 1, then read 1'];
      return tag(last?'Top marks the last item':'SP marks the next free slot')+
        stack(['A','B',k>=(last?2:1)?'C':null],p,{low:1,pointer:last?'Top':'SP',active:k===1&&!last?3:active,focus:k>=1&&k<=4?3:-1})+
        code(steps[k],0);
    };
    return pair(view(true),view(false),'p10-twin')+ask([
      'Cells 1 to 3. Both stacks have space for C. Which pointer must advance before the write?',
      'One program has reserved cell 3. The other has written C. Finish both pushes.',
      'Both are full. SP = 4 is outside the array. Which program must decrease its pointer before reading C?',
      'The left program has read C. The right program has moved SP. Finish each pop.',
      'Both returned C. Now remove B in one complete Pop from each stack.',
      'Both returned B. Predict the two empty pointer values after one more Pop.',
      'Both returned A. Empty means Top = 0 here, or SP = 1. Neither program may pop again.'
    ][k]);
  });

  // Clockwise cells remain fixed, even as the service order crosses index zero.
  function wheel(st,order=M.queueIndices(st),changed=-1){
    const {front,rear,slots,count}=st;
    const xy=(i,r)=>[224+r*Math.sin(i*Math.PI*.4),193-r*Math.cos(i*Math.PI*.4)];
    let out=`<circle cx="224" cy="193" r="124" fill="none" stroke="#dae5dc" stroke-width="19"/>`;
    for(let i=0;i<5;i++){
      const [x,y]=xy(i,124),active=order.includes(i),sel=changed===i,stale=!active&&slots[i]!=null&&!sel;
      const [a,b]=xy(i+.41,124),[c,d]=xy(i+.56,124);
      out+=arrow(a,b,c,d,leaf)+box(x-43,y-30,86,60,sel?gold:active?leaf:'#f4f7f0',sel?rust:active?leaf:rule,16)+
        txt(x-25,y-8,i,17,active&&!sel?'#d6efdd':mute)+txt(x+6,y+12,slots[i]??'·',25,sel?ink:active?'white':mute,700);
      if(stale)out+=line(x-11,y+4,x+23,y+4,rust);
      const label=[front===i?'Front':'',rear===i?'Rear':''].filter(Boolean).join(' / ');
      if(label){
        const dx=i===1?69:i===4?-69:0,dy=i===0?-45:i===1||i===4?-37:56;
        out+=txt(x+dx,y+dy,label,19,rust,700);
      }
    }
    out+=txt(224,182,'Count',19,mute)+txt(224,222,count,38,ink,700);
    return svg(448,376,'Clockwise queue, Front '+front+', Rear '+rear+', Count '+count,out);
  }
  const orderText=(st,indices=M.queueIndices(st))=>indices.map(i=>st.slots[i]).join('  ·  ')||'Empty';

  page('queue-behaviour','Circular queues',['Service order','Check space','Move Rear','Write C','Count C','Check queue','Read A','Move Front','Release A','Edit B'],k=>{
    const st={slots:[k<3?'X':'C','Y','Z','A',k<9?'B':'Bo'],front:k<7?3:4,rear:k<2?4:0,count:k<4||k>=8?2:3};
    const indices=k<4?[3,4]:k<8?[3,4,0]:[4,0];
    const script=k<=4?'IF Count < 5 THEN\n    Rear ← (Rear + 1) MOD 5\n    Queue[Rear] ← "C"\n    Count ← Count + 1\nENDIF':
      'IF Count > 0 THEN\n    Item ← Queue[Front]\n    Front ← (Front + 1) MOD 5\n    Count ← Count - 1\nENDIF';
    const text=[
      'X, Y and Z have left. Front marks the next departure. Rear marks the last arrival. Where can C join?',
      'Count = 2, so C can join. MOD gives the remainder after division. What is (4 + 1) MOD 5?',
      'Rear wraps from 4 to 0. X is stale. What should overwrite it?',
      'C is stored. Which counter still needs to change?',
      'Three items are waiting. Who should leave first, even though C has the smallest index?',
      'Count is positive. Which index should we read?',
      'Item holds A. Advance Front one position clockwise.',
      'Front is now 4. Reduce Count to finish removing A.',
      'B is next. The desk allows a name correction from B to Bo. Which pointers should move?',
      'Only the data changed. Front, Rear and Count keep their values. Bo still leaves before C.'
    ];
    return pair(wheel(st,indices,[null,null,null,0,0,null,3,null,null,4][k]),
      tag('First in, first out (FIFO)')+
      row(k===3||k===7?'Order before count update':'Service order',orderText(st,indices))+
      (k===0?lead('Enqueue adds at the rear. Dequeue removes from the front. Follow indices clockwise. Crossed-out cells can be reused.'):
       k===9?code('Queue[Front] ← "Bo"',0):code(script,[0,0,1,2,3,0,1,2,3][k]))+
      ask(text[k]));
  });

  const events=s=>[...'ABCDE',...(s.test==='full'?['F']:['−','−','F','G'])];
  page('queue-circular-array--experiment','When does Rear wrap?',s=>['Empty',...events(s).map(v=>v==='−'?'Dequeue':'Add '+v)],(k,s)=>{
    let st=M.createQueue(5),last;
    const ops=events(s);
    for(const item of ops.slice(0,k)){
      last=M.queueAction(st,item==='−'?'dequeue':'enqueue',item);
      st=last.state;
    }
    return pair(wheel(st),pick('test',s.test||'wrap',{wrap:'Serve two first',full:'Keep all five'},'Before F')+
      lead('Add A to E in order. Front starts at 0. Rear starts at −1 and moves before writing.')+
      row('Front · Rear · Count',[st.front,st.rear,st.count].map(nfmt).join('  ·  '))+
      row('Service order',orderText(st))+
      note(!last?'No operations yet. Refuse a dequeue when Count is zero.':!last.ok?'Overflow. Count is already 5. No pointer or value changed.':
        ops[k-1]==='−'?'Served '+st.output+'. The crossed-out cell is now free.':'Stored '+ops[k-1]+' at index '+st.rear+'.')+
      ask(k<ops.length?(ops[k]==='−'?'Dequeue next. Who leaves, and where will Front point?':'Enqueue '+ops[k]+' next. Is there space? If so, predict the index.'):
        'Which test distinguishes a full queue from an empty one?'));
  });

  // The small badges are physical addresses. The order across the page is
  // computed from links. A slot between chains is shown separately in memory.
  function chain(st,opts={}){
    const {free=false,focus=-2,limit=99,caption='',stop=-1}=opts;
    const first=free?st.freeHead:st.head;
    const path=[];
    let i=first;
    while(i!==stop&&path.length<limit&&i!=null){
      if(path.includes(i))throw Error('Cycle at '+i);
      path.push(i); i=st.slots[i].next;
    }
    const mark=free?rust:leaf,root=free?'FreeHead':'Head';
    const w=path.length>3?570:465;
    let body=txt(4,22,caption||root+' = '+terminal(first),21,mark,700,'start');
    if(caption)body+=txt(w-4,22,root+' = '+terminal(first),20,mark,650,'end');
    const y=65;
    for(const [j,index] of path.entries()){
      const x=4+125*j,cell=st.slots[index],sel=index===focus;
      body+=txt(x+50,y-11,'['+index+']',19,sel?rust:ink)+
        box(x,y,100,47,sel?gold:free?'#fbf1e1':wash,sel?rust:mark,6)+line(x+69,y,x+69,y+47,mark,1.5)+
        txt(x+34,y+30,free?'free':cell.data||'—',20,ink)+txt(x+84,y+30,terminal(cell.next),18,mark)+
        arrow(x+101,y+23,x+122,y+23,mark);
    }
    const x=4+path.length*125;
    body+=txt(x+27,95,i===stop?'end':i==null?'?':'…',20,mark);
    if(!path.length)body+=txt(88,95,'(empty)',20,mute,500,'start');
    return svg(w,119,root+' path: '+path.join(', ')+(i===stop?', end':', continue'),body);
  }
  function memory(st,focus=-2,free=false,stop=-1,low=0){
    const take=first=>{
      const arr=[];
      while(first!==stop&&first!=null){
        if(arr.includes(first))throw Error('Cycle at '+first);
        arr.push(first);first=st.slots[first].next;
      }
      return arr;
    };
    const active=take(st.head),available=take(st.freeHead);
    const rows=st.slots.map((cell,i)=>{
      if(i<low)return null;
      const vals=[i,cell.data??'—',terminal(cell.next)];
      if(free)vals.push(active.includes(i)?'Active':available.includes(i)?'Free':'Held');
      return vals.map(value=>hit(value,focus===i));
    }).filter(Boolean);
    return table(['Index','Data','Next',...(free?['List']:[])],rows,'p10-memory');
  }
  page('linked-nodes','Following a linked list',['Locate Head','Read Asha','Follow 0','Follow 4','Stop','Edit'],k=>{
    const st=M.createLinked();
    if(k===5)st.slots[0].data='Bo';
    const focus=[-2,2,0,4,-2,0][k];
    return pair(memory(st,focus)+note('Physical memory, in index order. Each node has a data field and a Next link.'),
      chain(st,{focus,limit:Math.min(k,3)})+
      code(['P ← Head','OUTPUT Data[2]','P ← Next[2]    // 0','P ← Next[0]    // 4','P ← Next[4]    // -1','Data[0] ← "Bo"'][k],0)+
      lead(['Head is the index of the first node. Each link gives the index to visit next. The value −1 marks the end.',
        'Asha occupies row 2. Her Next field holds 0. Zero is a valid index here.',
        'Ben is second, even though his index is the smallest.',
        'Chen is third. The last link holds −1, outside the array.',
        'Stop before reading Data[−1]. A name correction changes a data field only.',
        'Bo replaces Ben in row 0. The order of indices is still 2, 0, 4.'
      ][k])+
      ask(['Which name comes first?','Who follows Asha?','Which row comes next?','Can you follow the final link?','Change Ben to Bo. Which row must you write?','Would inserting a new name also leave every link unchanged?'][k]));
  });

  page('linked-middle-operations--experiment','Update or insert at a position?',['Same list','Locate position','Prepare Dara','Link Dara','Compare'],(k,s)=>{
    const pos=s.pos==='3'?3:2,st=M.createLinked(),order=M.chain(st),old=order[pos-1],prev=order[pos-2];
    const update=k>=2?M.linkedAction(st,'update',pos,'Dara').state:st;
    const insert=k>=3?M.linkedAction(st,'insert',pos,'Dara').state:st;
    const who=st.slots[old].data;
    return pair(chain(update,{caption:'Update',focus:k?old:-2})+chain(insert,{caption:'Insert',focus:k>=3?1:k===1?old:-2})+
      note('Each node shows Data | Next. The number above it is its physical index.'),
      pick('pos',String(pos),{2:'Position 2',3:'Position 3'},'Dara')+
      row('Active items · update / insert',M.chain(update).length+' / '+M.chain(insert).length)+
      (k?code(['','Current ← Next['+prev+']',
        'Data['+old+'] ← "Dara"  // update\nData[1] ← "Dara"  // insert\nNext[1] ← '+old,
        'Next['+prev+'] ← 1    // insert',
        'Data['+old+'] = "Dara"   // update\nData['+old+'] = "'+who+'"   // insert'][k]):'')+
      ask(['Both operations target the same logical position. Which name is there now?',
        who+' is at index '+old+'. Which operation needs another slot?',
        'Dara is ready in a newly allocated slot. Which existing link will bring her into the lower list?',
        'Trace both lists. Where is '+who+' in each one?',
        'Update replaces '+who+'. Insert keeps '+who+' at index '+old+', now in position '+(pos+1)+'.'][k]));
  });

  page('linked-nodes--ends','First, last or only node?',['Start','Give Dara a link','Change Head','Fresh list','Mark last','Append','Remove first','Remove last','Try again'],k=>{
    const st=M.createLinked(),first=k<3;
    st.slots[1].data='Dara';
    st.slots[1].next=k===0?null:2;
    st.slots[0].next=-1;
    st.slots[2].next=first?0:k<5?-1:4;
    st.head=first?(k===2?1:2):k<6?2:k===6?4:-1;
    const program=['Head = 2','Next[1] ← Head','Head ← 1','Head = 2','Next[4] ← -1','Next[2] ← 4','Head ← Next[Head]','Head ← Next[Head]','IF Head = -1 THEN\n    OUTPUT "Empty"\nENDIF'][k];
    return pair(chain(st,{focus:[2,2,1,2,2,4,4,-2,-2][k]})+
      (k<2?row('Allocated slot 1','Dara | '+(k===0?'?':'2')):k===3||k===4?row('Allocated slot 4','Chen | '+(k===4?'−1':'?')):'')+
      row('Nodes reachable from Head',M.chain(st).length),
      tag(first?'Insert at the head':'Append, then remove from the head')+
      lead(first?'Start with Asha and Ben. Slot 1 is reserved for Dara, who must come first.':'New list. Asha is the only initial node. Append Chen at index 4. Each removal here unlinks one node.')+
      code(program,0)+
      ask(['Which index must follow Dara?','Dara points to Asha. Is Dara reachable from Head yet?',
        'Dara is first. Why is Ben still last?','What link must a new last node contain?',
        'Chen now points to the end. Which link needs to change?',
        'Removing the first node means copying its Next into Head. Predict the new Head.',
        'One node remains. Where will Head point when Chen leaves?',
        'Head is −1. What must a further removal check?',
        'Stop. An empty list has no first node to read.'][k]));
  });

  function allocation(k){
    const st=M.createLinked();
    if(k>=3)st.freeHead=3;
    if(k>=4)st.slots[1].data='Dara';
    if(k>=5)st.slots[1].next=0;
    if(k>=6)st.slots[2].next=1;
    if(k>=7)st.slots[2].next=0;
    if(k>=8)st.slots[1].next=3;
    if(k>=9)st.freeHead=1;
    return st;
  }
  page('implementation-guards','Two lists in one array',['Two chains','Check space','Save slot','Advance FreeHead','Store Dara','Save successor','Insert','Bypass','Restore link','Release'],k=>{
    const st=allocation(k),focus=[-2,1,1,3,1,1,2,2,1,1][k];
    const step=['Head = 2     FreeHead = 1','FreeHead = -1     // FALSE','New ← FreeHead','FreeHead ← Next[New]','Data[New] ← "Dara"','Next[1] ← Next[2]','Next[2] ← 1','Next[2] ← Next[1]','Next[1] ← FreeHead','FreeHead ← 1'][k];
    return pair(memory(st,focus,true)+note(k>=9?'Old data can remain in a free slot. Its link now belongs to the free list.':'Held means detached from both lists. The node is still available to this operation.'),
      chain(st,{focus})+chain(st,{focus,free:true})+code(step,0)+
      ask(['Head starts the active list. FreeHead starts the unused slots. Insert Dara after Asha. Is there room?',
        'If FreeHead is −1, reject insertion. Which slot can we take here?',
        'New = 1. Before overwriting its link, how do we keep the rest of the free list?',
        'FreeHead is now 3. If you move FreeHead later, save the old link before changing it.',
        'Dara must precede Ben. Which link still leads to Ben?',
        'Dara points to Ben. Reversing these two link writes would make Dara point to herself. How do we connect Asha?',
        'Now remove Dara. Which link must we copy before reusing her slot?',
        'Asha points to Ben again. Which free node should follow slot 1?',
        'Slot 1 now points to 3. How can the allocator find it?',
        'Both chains are restored. Trace them from their heads and check that every slot belongs to exactly one.'][k]),'p10-links');
  });

  page('implementation-guards--empty','Build the first free list',['Choose null','Set Head','Set FreeHead','First link','Second link','Third link','End marker'],(k,s)=>{
    const low=s.start==='0'?0:1,last=low+3,end=low-1;
    const slots=Array.from({length:low+4},(_,i)=>({data:null,next:k>=3+i-low?i===last?end:i+1:null}));
    const st={head:k>0?end:null,freeHead:k>1?low:null,slots};
    const source='Head ← '+end+'\nFreeHead ← '+low+'\nFOR I ← '+low+' TO '+(last-1)+'\n    Next[I] ← I + 1\nNEXT I\nNext['+last+'] ← '+end;
    const current=k>=3?low+k-3:-2;
    return pair(pick('start',String(low),{1:'1 to 4',0:'0 to 3'},'Index range')+
      memory(st,current,false,end,low)+
      (k>1?chain(st,{free:true,stop:end,focus:current}):note('All four slots are unused. A question mark means the link is not set yet.')),
      tag('Null marker = '+terminal(end))+code(source,[[],0,1,[2,3],[3,4],[3,4],5][k])+
      ask(['A null marker must lie outside the array. Can 0 be used with these indices?',
        'The active list is empty. Which slot should start the free list?',
        'Each loop step sets one link. Which index follows the first slot?',
        'Follow the free list. Where does the next link go?',
        'One iteration remains. Why does the loop stop before index '+last+'?',
        'The last node has no successor. What value should replace the question mark?',
        'Trace all four slots to null. Change the range and check where the chain must end.'][k]));
  });

  page('linked-free-list--experiment','Recovering a slot after deletion',['Start','Insert Dara','Delete','Reuse'],(k,s)=>{
    const pos=s.which==='head'?1:2;
    let st=M.createLinked();
    if(k>=1)st=M.linkedAction(st,'insert',2,'Dara').state;
    if(k>=2)st=M.linkedAction(st,'delete',pos).state;
    if(k>=3)st=M.linkedAction(st,'insert',1,'Eli').state;
    const focus=k===0?-2:k===1?1:pos===1?2:1;
    return pair(memory(st,focus,true)+note('Each step completes one list operation. Follow Next until −1.'),
      pick('which',s.which||'second',{second:'Dara at 2',head:'Asha at 1'},'Delete position')+
      chain(st,{focus})+chain(st,{free:true,focus})+
      ask(['Insert Dara at position 2. Which free index will she use?',
        pos===1?'Delete Asha. Which pointer replaces the first node?':'Delete Dara. Predict both chains after returning her slot.',
        'Slot '+focus+' is free. Insert Eli first. Where will the new data go?',
        'Eli takes slot '+focus+'. Check Head and FreeHead. Why did no existing names move?'][k]),'p10-links');
  });

  const chair=(x,y,label,selected=false,occupied=false)=>{
    const c=selected?rust:occupied?leaf:rule;
    return box(x+8,y,68,52,selected?gold:occupied?leaf:wash,c,12)+
      box(x+6,y+48,72,13,c,c,5)+box(x,y+28,8,30,c,c,3)+box(x+76,y+28,8,30,c,c,3)+
      txt(x+42,y+32,label,19,selected?ink:occupied?'white':mute);
  };

  function hall(s){
    const row=Number(s.row||2),col=Number(s.col||3);
    let out='';
    for(let j=1;j<=4;j++)out+=txt(j*98+13,34,j);
    for(let i=1;i<=3;i++){
      out+=txt(40,i*88+9,i,20);
      for(let j=1;j<=4;j++){
        const selected=i===row&&j===col;
        const value=[['—','Lia','Sam','—'],['—','Bo','Eli','—'],['Jo','—','—','Kai']][i-1][j-1];
        out+=chair(j*98-29,i*88-26,value,selected,value!=='—');
      }
    }
    return svg(470,314,'Seat map, row '+row+', column '+col,out)+
      pick('row',String(row),{1:'1',2:'2',3:'3'},'Row',null)+pick('col',String(col),{1:'1',2:'2',3:'3',4:'4'},'Column',null);
  }
  page('combine-indexed','Which operation matters?', ['Find a seat','Serve in order','Undo a change','Reorder a show','Transfer one item','Check both ends'],(k,s)=>{
    const queue=M.createQueue(5,['Lia','Bo','Jo']);
    const shows=M.createLinked(['Talk','Demo','Quiz']);
    const moved=M.linkedAction(shows,'insert',2,'Film').state;
    const data=k===0?hall(s):
      k===1?wheel(queue):
      k===2?stack(['Book','Edit','Cancel'],2,{caption:'Changes'}):
      k===3?chain(shows,{caption:'Before'})+chain(moved,{caption:'After',focus:1}):
      stack(['Lia','Bo'],k===4?1:0,{caption:'Names'})+row('Queue · capacity 2',k===4?'Empty':'Bo at front');
    const explanations=[
      ['Direct access','Read row and column together. In this two-dimensional array, a dash marks a free seat.',
        'Name ← Seats['+(s.row||2)+', '+(s.col||3)+']','Read the highlighted seat. Change just the column. If the seat is taken, how can we serve requests fairly?'],
      ['Queue · earliest request first','Lia arrived before Bo and Jo. The desk must give the next available seat to the first person waiting.',
        'Name ← Dequeue()','Which name leaves? If the last seat change was a mistake, which change should we reverse?'],
      ['Stack · newest change first','To undo a cancellation, retrieve the most recent change. In a real system keep enough old data to restore it.',
        'Change ← Pop()','Which change will be on top after this Pop? How could we insert a film into a running order?'],
      ['Linked list · change the links','Insert Film after Talk. Demo stays at index 0 even though its position changes from second to third.',
        'Next[1] ← Next[2]\nNext[2] ← 1','Which existing link changed? Which structures would let us send names out newest first and serve them in arrival order?'],
      ['Transfer · stack to queue','Start with two names on a stack. The empty queue has room for both. Record the value of a Pop once, then enqueue that same value.',
        'Item ← Pop()\nCALL Enqueue(Item)','Predict the new stack top and the queue front after one complete transfer.'],
      ['One transfer complete','Lia is now on top. Bo is at the front. Repeat while the stack has items and the queue has room.',
        'Stack empty?  FALSE\nQueue full?   FALSE','Which name would join the queue next? Which name would reach the front first?']
    ][k];
    return pair(data,tag(explanations[0])+lead(explanations[1])+code(explanations[2])+ask(explanations[3]));
  });

  const actions=s=>[['book','Chen'],['book','Jo'],['book',s.repeat==='new'?'Dee':'Jo'],['cancel'],['undo']];
  const seatDesk=st=>{
    const seats=st.seats.map((name,i)=>txt(64+100*i,27,i+1,20,i===1?rust:ink)+chair(22+100*i,43,name||'—',i===1,!!name)).join('');
    const wait=st.waiting.map((name,i)=>box(22+98*i,173,90,42,i?wash:leaf)+txt(67+98*i,201,name,20,i?ink:'white')).join('');
    let saved=txt(22,256,'Undo stack',20,ink,650,'start');
    for(let i=0;i<4;i++){
      const rec=st.undo[i],y=372-i*34;
      saved+=box(27,y,280,31,rec?i===st.undo.length-1?gold:wash:'#f6f7ef',rec?leaf:rule,4);
      if(rec)saved+=txt(39,y+22,'2: '+(rec.seats[1]||'—')+'     |     Wait: '+(rec.waiting.join(', ')||'—'),18,ink,550,'start');
      if(i===st.undo.length-1)saved+=arrow(345,y+15,312,y+15)+txt(355,y+22,'Top',19,rust,700,'start');
    }
    return svg(428,408,'Seats, waiting order and '+st.undo.length+' undo entries',seats+
      txt(22,150,'Waiting queue · front at left',20,ink,650,'start')+
      (wait||txt(22,199,'Empty',19,mute,500,'start'))+saved);
  };
  page('complete-outcome--experiment','One request, three structures',s=>['Start','Book Chen','Add Jo',s.repeat==='new'?'Try Dee':'Try Jo again','Cancel','Undo'],(k,s)=>{
    let st=M.createBooking();
    for(const [action,name] of actions(s).slice(0,k))st=M.bookingAction(st,action,2,name).state;
    const more=s.repeat==='new';
    return pair(seatDesk(st),
      pick('repeat',s.repeat||'same',{same:'Jo again',new:'Dee'},'Third request')+
      lead(['Use seat 2 for every request. A dash means free. Save the old seats and queue as a snapshot before each successful change.',
        'Chen takes seat 2. A new applicant for an occupied seat will wait for the next vacancy.',
        'Jo joins the queue. Reject a request from anyone already seated or waiting.',
        more?'Dee joins behind Jo. A cancellation gives the seat to the person at the front.':'Jo is already waiting. A rejected request leaves all three structures unchanged. A cancellation seats the person at the front.',
        'Chen leaves. Jo takes seat 2. Undo pops the latest snapshot and restores the seats and waiting order together.',
        'Chen has seat 2 again. The whole queue is restored. Each stack entry shows the old seat 2 and waiting list.'][k])+
      row('Undo entries',st.undo.length)+row('Waiting order',st.waiting.join(' · ')||'Empty')+
      ask(['Chen requests seat 2. Which state should we save?',
        'Jo requests seat 2. What must the second snapshot contain?',
        'Will '+(more?'Dee':'Jo')+' create a third undo entry?',
        'Cancel seat 2. Predict the new occupant and queue front.',
        'Undo the cancellation. Who is seated? Who waits?',
        'Change the third request. Why does the number of saved states change?'][k]),'p10-desk');
  });

  function rearView(name,arr,idx,front,active,focus){
    let out=txt(12,26,name,21,ink,650,'start');
    for(let i=0;i<4;i++){
      const x=i*100+20,live=active.includes(i),on=i===focus;
      out+=txt(x+43,61,i,18,mute)+box(x,73,86,50,on?gold:live?leaf:wash,on?rust:leaf,7)+
        txt(x+43,106,arr[i]||'·',23,on?ink:live?'white':ink);
      if(i===front||i===idx){
        const both=i===front&&i===idx;
        out+=arrow(x+43,143,x+43,125)+txt(x+43,165,both?'Both':i===front?'Front':'Rear',19,rust,700);
      }
    }
    return svg(430,173,name+', Front '+front+', Rear '+idx,out);
  }
  page('combine-indexed--rear','Read the pointer convention',['Read the rules','First action','Second action','Count the arrival','Check the loops'],(k,s)=>{
    const wrap=s.mode==='wrap',front=wrap?2:0,last=front+1,write=(last+1)%4;
    const view=next=>{
      const rear=next?(k<2?write:(write+1)%4):k?write:last;
      const slots=Array(4).fill(null);
      slots[front]='A'; slots[last]='B';
      const stored=k>=(next?1:2);
      if(stored)slots[write]='C';
      const act=[front,last,...(stored?[write]:[])];
      const move='Rear ← (Rear + 1) MOD 4',store='Queue[Rear] ← "C"';
      return rearView(next?'Rear marks the next free slot':'Rear marks the last item',slots,rear,front,act,k>0&&k<=2?write:-1)+
        code((next?[store,move]:[move,store]).concat('Count ← Count + 1').join('\n'),k>0&&k<=3?k-1:[]);
    };
    return `<div class="p10-toolbar">${pick('mode',s.mode||'straight',{straight:'0 and 1',wrap:'2 and 3'},'A and B at')}${row('Count in both',k<3?2:3)}</div>`+
      pair(view(false),view(true),'p10-twin')+
      ask(['Each queue has room for C. Predict the write index and which program must move Rear first.',
        'The left pointer moved. The right queue already contains C. Which action remains in each?',
        'Both wrote C at index '+write+'. Do their Rear values agree? Finish by updating Count.',
        'Both serve A, then B, then C. Which test will stop a transfer out of this queue?',
        'Repeat until the source is empty. Check destination space. For each transfer, update both structures and their pointers using the given conventions.'][k]);
  });
}
if(typeof module!=='undefined'&&module.exports)module.exports=registerPointers;
else registerPointers(window.S10,window.S10Models);
