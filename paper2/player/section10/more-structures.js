function registerMoreStructures(api,models) {
  'use strict';
  const {walk,code,table,lead,tag,ask,hit,note,esc,split}=api;
  const M=models;
  const example=(key,title,labels,render)=>walk('booking-'+key+'--worked',title,labels,render);
  const pair=(a,b)=>split(a,b,'mx10-show');
  const val=n=>n===-1?'−1':n;
  const pine='#154c3e',sea='#247365',rust='#a34422',gold='#ffdda0',wash='#e6eee5',grey='#60746d';
  const graphic=(h,description,body)=>`<svg class="mx10-art" role="img" aria-label="${esc(description)}" viewBox="0 0 480 ${h}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
  const text=(x,y,v,c=pine,sz=22,at='middle')=>`<text x="${x}" y="${y}" text-anchor="${at}" fill="${c}" font-size="${sz}" font-weight="600">${esc(val(v))}</text>`;
  const rect=(x,y,w,h,c=wash)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${c}" stroke="${c===gold?rust:sea}" stroke-width="1.5"/>`;
  const row=(name,result)=>`<div class="mx10-result"><span>${name}</span><b>${result}</b></div>`;
  const strip=(title,list,which=0)=>`<div class="mx10-strip"><strong>${title}</strong>${list.length?list.map((v,i)=>`<b class="${i===which?'next':''}">${v}</b>`).join(''):'<span>Empty</span>'}</div>`;
  const stack=(data,low=0,capacity=5)=>{
    const top=low+data.length-1,pos=i=>54+(low+capacity-1-i)*46;
    let art=text(71,24,'Index',grey,19)+text(197,24,'Stack',pine,20);
    for(let i=low;i<low+capacity;i++){
      const v=data[i-low];
      art+=text(71,pos(i)+7,i,grey,20)+rect(122,pos(i)-20,150,40,i===top?gold:v?sea:wash)+text(197,pos(i)+8,v||'·',i===top||!v?pine:'white',24);
    }
    art+=text(366,pos(top)+7,'← Top = '+val(top),rust,21);
    if(!data.length)art+=text(197,pos(top)+7,'empty',grey,18);
    return graphic(pos(low-1)+22,'Bottom to top: '+(data.join(', ')||'empty')+'. Top '+top,art);
  };

  walk('booking-adt-contract--explain','One set of data, two rules',['Define','Add A','Add B','Add C','Try D','Remove','Remove','Remove','Try again'],k=>{
    const added='ABC'.slice(0,Math.min(3,k)).split(''),removed=Math.min(3,Math.max(0,k-4));
    const fifo=added.slice(removed),lifo=added.slice(0,added.length-removed);
    return pair(
      strip('First arrival',fifo)+strip('Last action',lifo,lifo.length-1)+
      row('Served','ABC'.slice(0,removed).split('').join(', ')||'—')+
      row('Undone','CBA'.slice(0,removed).split('').join(', ')||'—')+
      note('Both hold three items at most. Gold marks the next item to leave.'),
      tag('Abstract data type (ADT)')+
      lead(k<3?'An ADT defines a collection of data and the operations allowed on it. It leaves the storage method open.':
        k===4?'Both refuse D. Rejecting an addition to a full collection must leave every existing item in place.':
        'Serve the earliest waiting request. Undo the latest completed action. Each removal follows its own rule.')+
      ask(['Add A, B and C in that order to both collections. Will Remove always return the same item?',
        'A has arrived. Who leaves next in each collection?',
        'After B arrives, which rule puts B first?',
        'Both collections are full. What should an attempt to add D do?',
        'Now remove one item from each collection. Predict both values.',
        'A was served and C was undone. Which two values leave next?',
        'Both returned B. Predict the last pair.',
        'Both are empty. Can another removal return a value?',
        'Both refuse removal. No item is returned and neither state changes.'][k]));
  });

  function pileTrial(key,title,ops,boundary){
    example(key,title,['Empty',...ops.map(v=>v?'Push '+v:'Pop')],k=>{
      let st=M.createStack(5),last;
      const removed=[];
      for(const v of ops.slice(0,k)){
        last=M.stackAction(st,v?'push':'pop',v);
        st=last.state;
        if(last.ok&&!v)removed.push(st.output);
      }
      const done=ops[k-1],data=st.slots.slice(0,st.top+1);
      return pair(stack(data)+row('Popped in order',removed.join(' · ')||'—'),
        tag(boundary?'Indices 0 to 4':'Only the current top can leave')+
        lead(!k?(boundary?'Try six pushes, then six pops. Each step attempts one operation.':'From empty, push A, B and C. Pop once, then push D. Finally empty the stack.') :
          !last.ok?(done?'Overflow. The push failed. All five values and Top are unchanged.':'Underflow. No item was returned. Top stays at −1.'):
          done?'Pushed '+done+' into cell '+st.top+'.':'Pop returned '+last.state.output+'. Top is now '+val(st.top)+'.')+
        row('Attempts',k+' / '+ops.length)+row('Active count',data.length)+
        ask(k<ops.length?'Next: '+(ops[k]?'Push '+ops[k]:'Pop')+'. Predict the result and the new Top.':
          boundary?'Compare the last success with the next rejected attempt at each limit.':'C had already left before D arrived. Why did D leave before B?'));
    });
  }
  pileTrial('stack-behaviour','Push, pop and add another action',['A','B','C','','D','','',''],false);
  pileTrial('implementation-guards','Test both boundaries of a stack',[...'ABCDEF','','','','','',''],true);

  example('queue-lifecycle','Follow a queue across index zero',['Inspect','Read 4','Read 0','Read 1','Edit','Dequeue'],k=>{
    const q={slots:['C','D','X','Y',k>=4?'Bo':'B'],front:k===5?0:4,count:k===5?2:3,rear:1};
    const active=M.queueIndices(q);
    const seen=active.slice(0,k);
    let art=`<circle cx="240" cy="178" r="119" fill="none" stroke="#bbcfc0" stroke-width="9"/>`;
    for(let i=0;i<5;i++){
      const x=240+119*Math.sin(i*Math.PI*2/5),y=178-119*Math.cos(i*Math.PI*2/5);
      art+=rect(x-43,y-28,86,56,seen.includes(i)?gold:wash)+text(x-25,y-6,i,grey,16)+text(x+8,y+12,q.slots[i],pine,24);
      if(i===q.front||i===q.rear)art+=text(x,y+(i===0?-37:55),i===q.front?'Front':'Rear',rust,19);
      if(k>=3&&!active.includes(i))art+=`<path d="M${x-14} ${y+5}h43" stroke="${rust}" stroke-width="2"/>`;
    }
    const path=k===0?'—':seen.map(i=>q.slots[i]).join(', ');
    return pair(graphic(336,'Clockwise queue, Front '+q.front+', Rear 1, Count '+q.count,art+text(240,183,'Count '+q.count))+
      row('In service order',path),
      lead('Indices 0 to 4 run clockwise. Front marks the next item to serve. Rear marks the last arrival. Two labels are already stale at the start.')+
      row('Front · Rear · Count',q.front+' · 1 · '+q.count)+
      (k===4?code('Queue[Front] ← "Bo"'):k===5?code('Item ← Queue[Front]\nFront ← (Front + 1) MOD 5\nCount ← Count - 1'):'')+
      ask(['Start at Front. How many labels should you read?','B is first. Which cell follows index 4?','C is next. Where will the trace stop?',
        'B, C and D are active. Correct B to Bo without changing service order. Which field changes?',
        'The correction leaves both pointers unchanged. Dequeue once. What is returned?',
        'Bo leaves. C is next. Old labels in cells 2, 3 and 4 are outside the active queue.'][k]));
  });

  // The workshop schedule uses the same slots for all three exercises.
  function schedule(key,title,steps,mode){
    example(key,title,steps.map(step=>step[0]),k=>{
      const tracing=mode==='read',pool=mode==='free';
      const stage=tracing?0:pool?k:k===0?0:k+2;
      const names=['Workshop',stage>=3?'Break':'—','Questions','Welcome','—'];
      const next=[stage===5?1:2,stage>=4&&stage<7?2:pool?4:-1,-1,0,-1];
      const free=stage>=2&&stage<8?4:1;
      const path=start=>{
        const ids=[];
        for(let i=start;i!==-1;i=next[i])ids.push(i);
        return ids;
      };
      const active=path(3),unused=path(free),focus=steps[k][2];
      const data=names.slice(0,pool?5:4).map((u,i)=>[i,u,val(next[i]),active.includes(i)?'Active':pool&&unused.includes(i)?'Free':!pool&&stage===0?'Unused':'Held'].map(v=>hit(v,i===focus)));
      const trace=tracing?active.slice(0,k):active;
      const chain=(label,items,freeList=false)=>`<div class="mx10-chain"><strong>${label}</strong>${items.map(i=>`<span class="${focus===i?'now':''}">[${i}] ${freeList?'free':names[i]}</span>`).join('')}<i>${tracing&&k<3?'…':'−1'}</i></div>`;
      return pair(memory(data,pool)+note('Physical indices stay fixed. Head = 3. The chain ends at −1.'),
        chain('Head',trace)+(pool?chain('FreeHead',unused,true):'')+
        code(steps[k][1],0)+ask(steps[k][3]));
    });
  }
  const memory=(rows,pool)=>table(['Index','Data','Next',pool?'List':'State'],rows,'mx10-mem');
  schedule('linked-nodes','Read the programme in logical order',[
    ['Start','P ← Head',-1,'Head is 3. Read Data at each visited index before following Next. Which event comes first?'],
    ['First node','P ← Next[3]    // 0',3,'Welcome is first. What is stored at index 0?'],
    ['Second node','P ← Next[0]    // 2',0,'Workshop is second. Where does its link lead?'],
    ['Third node','P ← Next[2]    // -1',2,'Questions is last. Stop at −1. The links determine the order, even though the physical indices are 3, 0 and 2.']
  ],'read');
  const insert=[
    ['Store','Data[1] ← "Break"',1,'Slot 1 is reserved for Break. Which item must still follow it?'],
    ['Save successor','Next[1] ← Next[0]',1,'Break points to Questions. The old chain still works. How can Workshop reach Break?'],
    ['Connect','Next[0] ← 1',0,'The active indices are 3, 0, 1, 2. The new node needed its successor before Workshop’s link changed. No other data moved.']
  ];
  schedule('linked-middle-operations','Preserve the successor during insertion',[
    ['Before','Head = 3',0,'Use unused slot 1. Insert Break after Workshop at slot 0. Where does Workshop currently point?'],...insert
  ],'insert');
  schedule('linked-free-list','Insert Break and return its slot',[
    ['Before','Head = 3     FreeHead = 1',-1,'Insert Break after Workshop. Which free slot will you use?'],
    ['Reserve','NewNode ← FreeHead',1,'NewNode is 1. Where is the rest of the free list?'],
    ['Advance','FreeHead ← Next[NewNode]',4,'FreeHead now points to 4. Slot 1 is held outside both lists.'],
    ...insert,
    ['Bypass','Next[0] ← Next[1]',0,'Workshop reaches Questions again. Which link must the released slot hold?'],
    ['Restore link','Next[1] ← FreeHead',1,'Slot 1 links to 4. How do we make it available again?'],
    ['Release','FreeHead ← 1',1,'Both original chains are restored. The remaining Break text belongs to a free slot.']
  ],'free');

  example('combine-indexed','Interpret one updated field',['Empty','Read Mina','Set Paid','Read Jo','Set Paid','Payment','Output 1','Output 2','Output 3','Output 4'],k=>{
    const names=['Mina','Jo'];
    const output=['Mina','FALSE','Jo','TRUE'].slice(0,Math.max(0,k-5));
    const lines=['INPUT Bookings[1].Name','Bookings[1].Paid ← FALSE','INPUT Bookings[2].Name','Bookings[2].Paid ← FALSE','Bookings[2].Paid ← TRUE'];
    const program=k<=5?lines.slice(0,k||1):['OUTPUT Bookings[1].Name','OUTPUT Bookings[1].Paid','OUTPUT Bookings[2].Name','OUTPUT Bookings[2].Paid'];
    const selection=[0,1,2,3,4,4,1,2,3,4][k];
    const rows=names.map((name,i)=>[i+1,hit(k>2*i?name:'—',selection===2*i+1),
      hit(k<2*i+2?'—':i===1&&k>=5?'TRUE':'FALSE',selection===2*i+2)]);
    return pair(tag('Bookings[1:2]')+table(['Index','Name · STRING','Paid · BOOLEAN'],rows)+
      note('A dash indicates that the field has not yet been assigned.')+
      (k>=6?tag('Output')+`<pre class="mx10-out">${output.join('\n')}</pre>`:''),
      lead('Enter Mina, then Jo. Initialise both payment flags to FALSE. Only Jo has now paid.')+
      code(program.join('\n'),k>5?k-6:k-1)+
      ask(['Which two fields belong to one record?','Which payment flag should we initialise first?',
        'Where will Jo’s name go?','What is the initial value of Jo’s payment flag?',
        'Write the assignment that records Jo’s payment.','Which field changed? Predict the four lines of output.',
        'What is Mina’s payment status?','Whose record comes next?','Which value will appear on the last line?',
        'The index selects a booking. The field name selects a fact about that booking.'][k]));
  });

  walk('booking-combine-access-rules--explain','Choose and combine access rules',
    ['Rules','Pop','Enqueue','Pop','Enqueue','Pop','Enqueue','Dequeue','Push','Dequeue','Push','Dequeue','Push'],k=>{
      const st=['A','B','C'],queue=Array(3).fill(null);
      let item=null,front=1,rear=1,count=0;
      for(let step=1;step<=k;step++){
        if(step<=6){
          if(step%2)item=st.pop();
          else{queue[rear-1]=item;rear=rear%3+1;item=null;count++;}
        }else if(step%2){
          item=queue[front-1];front=front%3+1;count--;
        }else{st.push(item);item=null;}
      }
      const order=Array.from({length:count},(_,i)=>(front-1+i)%3);
      const arr=graphic(106,'Queue from front: '+order.map(i=>queue[i]).join(', '),
        queue.map((v,i)=>{
          const x=105+i*125,enabled=order.includes(i);
          return text(x,22,i+1,grey,19)+rect(x-53,34,106,42,enabled?sea:wash)+text(x,62,enabled?v:'·',enabled?'white':grey,23)+
            text(x,99,[i===front-1?'Front':'',i===rear-1?'Rear':''].filter(Boolean).join(' / '),rust,18);
        }).join(''));
      const action=!k?'Both arrays use indices 1 to 3. Top marks the last item. Rear marks the next insertion slot. Both queue pointers wrap from 3 to 1.':
        k<=6?k%2?'Pop reads the current top, then decreases Top. Write the item at Rear before advancing Rear.':
        'Enqueue stored the item and advanced Rear. Queue order follows the original pop sequence.':
        k%2?'Dequeue read the front, then advanced Front. Push must increase Top before writing.':
        'Push advanced Top and stored the item. Each pair of steps transfers one item.';
      const prompt=!k?'Transfer all three names to the queue and back. Which item leaves first?':
        k===6?'The stack is empty. The queue is full. Which name will be pushed first?':
        k===12?'All three are back. The queue preserved arrival order, so the stack now reads C, B, A from bottom to top.':
        item?'Where will '+item+' be stored?':k<6?'Can the stack supply another item? Which one?':'What does the queue supply next?';
      return pair(stack(st,1,3)+arr,
        (k===0?note('Queue waiting requests in arrival order. Stack undo entries newest first. Use linked nodes to insert an event after a known event.'):'')+
        row('Held item',item||'—')+row('Queue count',count)+
        row('From front',order.map(i=>queue[i]).join(' · ')||'Empty')+
        lead(action)+ask(prompt));
    });

  example('complete-outcome','Undo two different successful changes',['Seats','Book Mina','Queue Jo','Repeat Jo','Undo once','Undo twice'],k=>{
    let current=M.createBooking();
    const ops=[['book','Mina'],['book','Jo'],['book','Jo'],['undo'],['undo']];
    for(const [action,name] of ops.slice(0,k))current=M.bookingAction(current,action,2,name).state;
    const seatRow=graphic(118,'Seats 1 to 4. Seat 2 is '+(current.seats[1]||'free'),
      current.seats.map((v,i)=>{
        const x=64+117*i;
        return text(x,23,i+1,grey,19)+rect(x-43,36,86,61,i===1?gold:v?sea:wash)+
          rect(x-50,88,100,15,sea)+text(x,71,v||'Free',i===1||!v?pine:'white');
      }).join(''));
    const undo=current.undo.map((old,i)=>[i+1,old.seats[1]||'Free',old.waiting.join(', ')||'Empty']).reverse();
    return pair(seatRow+row('Waiting queue',current.waiting.join(', ')||'Empty')+
      tag('Undo stack · newest first')+
      table(['Entry','Old seat 2','Old queue'],undo.length?undo:[['—','—','—']])+
      note('Each saved state contains the full seat array and waiting queue. Other seats stay unchanged.'),
      lead(['Seats use a one-dimensional array from 1 to 4. Save the previous state before every successful change.',
        'Mina takes seat 2. Jo requests the same seat. An occupied seat sends the new applicant to the queue.',
        'Jo joins the queue. Repeated requests by anyone already waiting or seated are rejected.',
        'Jo applied again. The request failed. No third state was saved.',
        'The first Undo removes Jo’s waiting entry. Mina still has seat 2.',
        'The second Undo restores the state before Mina’s assignment. Seat 2 is free.'][k])+
      row('Undo entries',current.undo.length)+
      ask(['Mina requests seat 2. What state goes on the stack?','What should we save before Jo joins?',
        'What happens if Jo requests seat 2 again?','Undo once. Will Mina lose her seat?',
        'Undo again. Which state is restored?','Why would automatic promotion be wrong for this Undo?'][k]));
  });
}
if(typeof module!=='undefined'&&module.exports)module.exports=registerMoreStructures;
else registerMoreStructures(window.S10,window.S10Models);
