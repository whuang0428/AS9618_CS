function registerCharts(api,models) {
  'use strict';
  const {walk,pick,code,table,split,tag,lead,ask,note,hit,esc}=api;
  const page=(id,...args)=>walk('develop-'+id,...args);
  const pair=(a,b)=>split(a,b,'ch12');
  const full=(src,title='Full program')=>'<figure class="ch12-list"><button type="button" class="enlarge">'+title+' ⤢</button><template>'+code(src)+'</template></figure>';
  const charts={
    booking:'<img src="media/booking-structure.svg" alt="Booking modules with the parameter names, types and transfer directions.">',
    symbols:'<img src="media/structure-couples.svg" alt="Compare data, control and reference symbols.">',
    batch:'<img src="media/batch-orders.svg" alt="Batch controller, repeated order and conditional price functions with data and control couples.">',
    order:'<img src="media/order.svg" alt="ProcessOrder calls its reader, calculation and display for one order.">',
    states:'<img src="media/booking-states.svg" alt="All booking events, including explicit loops for ignored events.">',
    upload:'<img src="media/upload-states.svg" alt="Complete upload state diagram with Valid guards.">'
  };
  const chart=(key,label)=>'<figure class="ch12-list"><button type="button" class="enlarge">'+label+' ⤢</button><template>'+charts[key]+'</template></figure>';
  const yn=b=>b?'TRUE':'FALSE', money=n=>n.toFixed(2), dash='—', blank=(v,test)=>test?v:dash;
  const markRow=(t,i)=>t.map((r,j)=>r.map(x=>hit(x,j===i)));
  const ink='#154c3e',dim='#778f88',red='#a3451e',amber='#fbe1a9';
  const path=(d,on=false,arrow='')=>`<path d="${d}" stroke="${on?red:ink}" stroke-width="${on?4.5:2.8}" fill="none" ${arrow?'marker-end="url(#c12-'+arrow+(on?'-hot':'')+')"':''}/>`;
  const stem=d=>`<path d="${d}" stroke="${dim}" fill="none" stroke-width="2.8"/>`;
  const text=(x,y,str,bold=false,size=21)=>`<text x="${x}" y="${y}" fill="${bold?red:ink}" font-weight="${bold?700:540}" font-size="${size}">${esc(str)}</text>`;
  const circ=(x,y,r,fill=ink,on=false)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${on?red:ink}" stroke-width="${on?4:2.8}"/>`;
  const svg=(id,label,h,body,w=600)=>`<svg class="ch12-fig" role="img" aria-label="${esc(label)}" viewBox="0 0 ${w} ${h}">
    <defs>${[false,true].map(on=>`<marker id="c12-${id}${on?'-hot':''}" viewBox="0 0 10 10" markerWidth="13" markerHeight="13" refX="9" refY="5" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L10 5L0 10Z" fill="${on?red:ink}"/></marker>`).join('')}</defs>
    <g text-anchor="middle" font-family="Arial, sans-serif">${body}</g></svg>`;
  const mod=(x,y,name,on=false,w=184,h=48)=>`<rect x="${x-w/2}" y="${y}" width="${w}" height="${h}" rx="3" stroke="${on?red:ink}" stroke-width="${on?3.6:2.5}" fill="${on?amber:'#e6efdf'}"/>`+text(x,y+h/2+7,name,on);
  function transfer(id,x,y,label,dir,on=false,control=false) {
    const [a,b]=dir==='up'?[y+76,y]:[y,y+76];
    const lines=dir==='both'?path(`M${x} ${y+38}v-38`,on,id)+path(`M${x} ${y+38}v38`,on,id):path(`M${x} ${a}V${b}`,on,id);
    return lines+circ(x,dir==='both'?y+38:a,6.6,control?on?red:ink:'#fff',on)+text(x,y-18,label,on,20);
  }

  // A call line gives the hierarchy. Adjacent arrows describe individual transfers.
  const children=['ReadBooking','CalculateCharge','DisplayCharge'];
  function booking(id,level=4,active=-1,focus=-1,copies=false){
    const links=[[40,'Seats','up',1],[143,'Price','up',1],[210,'Seats','down',2],[267,'Price','down',2],[360,'Total','up',3],[452,'Total','down',4]];
    const offsets=[91,310,506];
    return svg(id,'BookingController calls the three children below. Open circles mark data. Arrowheads point to receivers.',level?319:334,
      stem('M300 57V90M91 90H506M91 90V239M310 90V239M506 90V239')+
      (focus>=0?path(`M300 57V90H${offsets[focus]}V239`,true):'')+
      mod(300,9,'BookingController',active===3,242)+
      children.map((name,i)=>mod(offsets[i],239,name,focus===i,[177,198,182][i])).join('')+
      (level?links.map(([x,l,d,n])=>n<=level?transfer(id,x,139,l,d,n===active):'').join(''):
        ['Get inputs','Work out cost','Print receipt'].map((v,i)=>text(offsets[i],317,v,focus===i)).join(''))+
      (copies?path('M478 178C478 140 534 140 534 178',active===4,id)+text(556,206,'Copies',active===4):''));
  }
  const bookSource=`PROCEDURE ReadBooking(BYREF Seats : INTEGER, BYREF Price : REAL)
  INPUT Seats
  INPUT Price
ENDPROCEDURE

FUNCTION CalculateCharge(BYVAL Quantity : INTEGER, BYVAL PriceEach : REAL) RETURNS REAL
  RETURN Quantity * PriceEach
ENDFUNCTION

PROCEDURE DisplayCharge(BYVAL Amount : REAL)
  OUTPUT Amount
ENDPROCEDURE

PROCEDURE BookingController()
  DECLARE Seats : INTEGER
  DECLARE Price, Total : REAL
  CALL ReadBooking(Seats, Price)
  Total ← CalculateCharge(Seats, Price)
  CALL DisplayCharge(Total)
ENDPROCEDURE

CALL BookingController()`;
  const seats=s=>+(s.seats||3);
  const seatPick=(s,j=0)=>pick('seats',seats(s),{1:'1',3:'3',6:'6'},'Seats at 12.50',j);
  page('module-responsibilities','Structure charts and data transfers',['Find one responsibility','Identify the caller','Read the inputs','Pass copies','Follow the return','Print a receipt'],(k,s)=>{
    const target=s.job||'print',child={input:0,rate:1,print:2}[target],n=seats(s),amount=money(n*12.5);
    return pair(booking('book',Math.max(0,k-1),k-1,[-1,child,0,1,-1,2][k])+
      (k===5?chart('booking','Chart with parameter types'):note(k<2?'Each box is a module, a named part with one job. A line joins a caller to its child.':'Open circle = data couple. The arrow points to the module receiving that value.')),
      (k<2?pick('job',target,{print:'Receipt layout',rate:'New discount',input:'Input device'},'Change')+lead('The cinema needs a charge on each receipt. The controller organises three jobs.')+
       (k?lead(hit(children[child])+' owns this change. Each child answers to BookingController. Their positions do not set an execution order.')+ask('Which values must the controller obtain first?'):ask('Which one module should change? Trace its line back to the caller.')):
       seatPick(s,2)+tag('One booking · validated inputs')+table(['Seats','Price','Total','Receipt'],[[n,'12.50',blank(amount,k>=4),blank(amount,k===5)]])+
       lead([,, 'ReadBooking writes Seats and Price into the parent’s variables by reference (BYREF).','CalculateCharge receives copies (BYVAL). It multiplies Quantity by PriceEach.',`${n} × 12.50 = ${amount}. The function returns this value to its caller. The caller stores it in Total.`,'DisplayCharge receives Total as Amount. OUTPUT prints it on the receipt.'][k])+
       ask([,,'Which child needs both values?', 'Who receives the product?', 'Has a receipt been printed yet?', 'Why is there no line between the calculation and display modules?'][k])));
  });

  page('module-responsibilities--headers','Structure charts from module headers',['Inspect the headers','Add a reference','Supply the seat','Return a flag','Check the update'],(k,s)=>{
    const vacant=s.seat!=='9',seat=vacant?4:9;
    const diagram=svg('header','PrintController uses Advance and IsFree. Follow the Ticket, Seat and Free transfers.',285,
      stem('M300 54V87H140V221M300 87H451V221')+
      mod(300,6,'PrintController',false,210)+mod(140,221,'Advance',k===1)+mod(451,221,'IsFree',k===2||k===3)+
      (k>0?transfer('header',90,130,'Ticket','both',k===1):text(90,173,'?'))+
      (k>1?transfer('header',400,130,'Seat','down',k===2):text(400,173,'?'))+
      (k>2?transfer('header',505,130,'Free','up',k===3,true):text(505,173,'?')));
    return pair(diagram+(k===4?chart('symbols','Data, control and reference symbols'):note('Open circle = data. Filled circle = control information, such as a flag that selects a path.')),
      pick('seat',String(seat),{4:'4 · vacant',9:'9 · taken'},'Seat')+
      code('PROCEDURE Advance(\n  BYREF Ticket : INTEGER)\nFUNCTION IsFree(\n  BYVAL Seat : INTEGER) RETURNS BOOLEAN', [[],[0,1],[2,3],[2,3],[]][k])+
      lead(['Advance adds 1 to the ticket serial number. IsFree checks the seat. A true result permits printing.','Advance reads Ticket and changes the same variable. Draw arrowheads at both ends.','Seat is an input to IsFree. Its value travels from the controller to the function.',`IsFree(${seat}) returns ${yn(vacant)}. Label the result Free. Its filled circle marks the control flag.`,`Advance changes Ticket from 81 to 82. Seat stays ${seat}. Free is ${yn(vacant)} so the printer ${vacant?'can':'cannot'} print.`][k])+
      ask(['Draw the three transfers. Which one goes both ways?','Where does Seat go?','Which result controls the printer?','Advance runs once from Ticket = 81. Which values change?','Which symbol would a numeric price use?'][k]));
  });

  const mainCode=bookSource.slice(bookSource.indexOf('PROCEDURE BookingController'));
  page('module-code','Structure chart to pseudocode',['Recognise the jobs','Declare the storage','Call the reader','Use a function','Pass the result','Start the controller'],(k,s)=>{
    const n=seats(s),amount=money(n*12.5),lines=mainCode.split('\n');
    const src=lines.slice(0,[1,3,4,5,7,9][k]).join('\n');
    return pair(booking('ctrl',4,[0,0,1,3,4,0][k],[-1,-1,0,1,2,-1][k])+seatPick(s)+(k===5?chart('booking','Full chart'):''),
      code(src,[0,[1,2],3,4,5,8][k])+
      lead(['Write the controller. The reader fills two variables, the function returns a price and the display procedure prints it.', 'Seats is a whole number. Price and Total may have fractional parts. Declare both as REAL.',`CALL runs the procedure. Its BYREF parameters fill Seats with ${n} and Price with 12.50.`,`A function belongs in an expression. Assign the returned ${amount} to Total before using it.`,`Pass Total as the display argument. This ends the definition. What starts a booking?`,`CALL starts the controller. Following these dependencies gives one output of ${amount} for this input.`][k])+
      (!k?ask('Which names and types does the parent need?'):k===5?full(bookSource):''));
  });

  const batchSource=`PROCEDURE ReadOrder(BYREF Quantity : INTEGER, BYREF UnitPrice : REAL, BYREF Member : BOOLEAN)
  INPUT Quantity
  INPUT UnitPrice
  INPUT Member
ENDPROCEDURE

FUNCTION StandardCost(Quantity : INTEGER, UnitPrice : REAL) RETURNS REAL
  RETURN Quantity * UnitPrice
ENDFUNCTION

FUNCTION MemberCost(Quantity : INTEGER, UnitPrice : REAL) RETURNS REAL
  RETURN Quantity * UnitPrice * 0.90
ENDFUNCTION

FUNCTION CalculateCost(Quantity : INTEGER, UnitPrice : REAL, Member : BOOLEAN) RETURNS REAL
  IF Member THEN
    RETURN MemberCost(Quantity, UnitPrice)
  ELSE
    RETURN StandardCost(Quantity, UnitPrice)
  ENDIF
ENDFUNCTION

PROCEDURE DisplayCost(BYVAL Cost : REAL)
  OUTPUT Cost
ENDPROCEDURE

PROCEDURE ProcessOrder()
  DECLARE Quantity : INTEGER
  DECLARE UnitPrice : REAL
  DECLARE Member : BOOLEAN
  DECLARE Cost : REAL
  CALL ReadOrder(Quantity, UnitPrice, Member)
  Cost ← CalculateCost(Quantity, UnitPrice, Member)
  CALL DisplayCost(Cost)
ENDPROCEDURE

PROCEDURE ProcessBatch()
  DECLARE OrderCount : INTEGER
  DECLARE Index : INTEGER
  INPUT OrderCount
  IF OrderCount = 0 THEN
    OUTPUT "No orders"
  ELSE
    FOR Index ← 1 TO OrderCount
      CALL ProcessOrder()
    NEXT Index
  ENDIF
ENDPROCEDURE

CALL ProcessBatch()`;

  function batchChart(id,on=-1,member=null){
    const selected=on===2&&member!=null, node=member?475:125;
    return svg(id,'A loop on ProcessOrder repeats it. CalculateCost selects one of StandardCost and MemberCost for each order.',403,
      stem('M300 47V109M300 155V182H100V211M300 182V211M300 182H500V211M300 257V278M279 295H125V346M321 295H475V346')+
      path('M263 89C263 43 337 43 337 89',on===0,id)+text(425,80,'OrderCount',on===0)+
      mod(300,4,'ProcessBatch',false,206,44)+mod(300,109,'ProcessOrder',on===0,206,46)+
      mod(100,211,'ReadOrder',false,172,46)+mod(300,211,'CalculateCost',on===1,188,46)+mod(500,211,'DisplayCost',false,172,46)+
      `<path d="M300 278l21 17-21 17-21-17Z" fill="${on===1?amber:'#e6efdf'}" stroke="${ink}" stroke-width="2.8"/>`+
      (selected?path(`M${member?321:279} 295H${node}V346`,true):'')+
      text(186,282,'Member = FALSE',selected&&!member,19)+text(411,282,'Member = TRUE',selected&&member,19)+
      mod(125,346,'StandardCost',selected&&!member,204,46)+mod(475,346,'MemberCost',selected&&member,204,46));
  }
  const which=s=>s.first!=='no';
  const memberPick=s=>pick('first',s.first||'yes',{yes:'Member',no:'Non-member'},'Order 1');
  const orderData=s=>[[3,2.5,which(s)],[2,5,!which(s)]];
  const whichCost=m=>m?'MemberCost':'StandardCost';
  const charge=([n,c,m])=>money(n*c*(m?0.9:1));
  page('module-code--part2','Repetition and selection of calls',['Two orders','Mark the loop','Read the diamond','First price','Second price','Check both calls'],(k,s)=>{
    const data=orderData(s),i=k===4?1:0,[n,c,m]=data[i];
    return pair(batchChart('batch',[-1,0,1,2,2,-1][k],m)+(k===5?chart('batch','Full chart with transfers'):note('The parent of a choice makes the decision.')),
      memberPick(s)+lead('A shop processes two orders, one from a member. Members pay 90% of the ordinary price.')+
      table(['Order','Units','Price','Member','Cost'],data.map(([q,r,v],j)=>[j+1,q,money(r),hit(yn(v),[3,4].includes(k)&&i===j),blank(charge(data[j]),k>=3+j)]))+
      (k===0?ask('Which call repeats? Which two calls are alternatives?'):k===1?lead('The curved arrow marks repetition. ProcessBatch calls ProcessOrder once for each order.'):k===2?lead('The diamond marks selection. CalculateCost checks the Boolean Member flag and calls just one price function.'):k===5?lead('Two orders. Each price function ran once. DisplayCost printed both results.'):lead(`${hit(whichCost(m))} returns ${n} × ${money(c)}${m?' × 0.90':''} = ${charge(data[i])}.`))+
      (k===5?full(batchSource):''));
  });

  const batchBody=batchSource.slice(batchSource.indexOf('  INPUT OrderCount')+2,batchSource.indexOf('\nENDPROCEDURE\n\nCALL ProcessBatch')).replaceAll('\n  ','\n');
  const count=s=>+(s.count??2);
  const batchLabels=s=>['Check the count',...(count(s)?Array.from({length:count(s)},(_,i)=>['Call '+(i+1),'Select a price','Display cost','Advance Index']).flat():['Write the message']),'End the batch'];
  page('module-code--orders','Pseudocode for repeated module calls',batchLabels,(k,s)=>{
    const times=count(s),data=orderData({}).slice(0,times),done=k===batchLabels(s).length-1;
    const j=Math.floor((k-1)/4),r=(k-1)%4;
    const calls=times?Math.min(times,j+1):0,index=times&&k?j+1+(r===3?1:0):dash;
    const selected=times&&k&&!done?data[j][2]:false;
    const row=done?7:!k?1:times?[5,5,5,6][r]:2;
    return pair(pick('count',times,{0:'0',1:'1',2:'2'},'OrderCount')+code(batchBody,row)+
      note('Inside ProcessBatch · OrderCount and Index are integers. The count cannot be negative.'),
      tag('ProcessOrder calls · '+calls+' / '+times)+
      table(['Index','Member','Calculation','Output'],times?data.map(([n,c,m],i)=>[hit(i+1,index===i+1),yn(m),blank(whichCost(m),k>=2+4*i),blank(charge(data[i]),k>=3+4*i)]):[[dash,dash,dash,blank('No orders',k>0)]])+
      (done?lead(times?`Index reaches ${times+1}. No further call can start. The controller has processed ${times} order${times===1?'':'s'}.`:'Only the count was read. The zero case consumed no order data.')+full(batchSource):
      !k?ask('Which path runs? Predict the number of calls and outputs.'):!times?lead('The zero branch prints “No orders”. No call or price calculation is needed.'):
      lead([`Call ${j+1} reads ${data[j][0]} units at ${money(data[j][1])} each. Which function runs?`,`${whichCost(selected)} returns ${charge(data[j])} to CalculateCost. The parent stores the result in Cost.`,`DisplayCost writes ${charge(data[j])}. Control returns to ProcessBatch.`,`NEXT advances Index to ${index}. Is it still within 1 to ${times}?`][r])));
  });

  const copies=s=>+(s.copies??2);
  const receiptLabels=s=>['Read one booking','Call CalculateCharge','Return','Store Total',...Array.from({length:copies(s)},(_,i)=>'Display copy '+(i+1)),'Exit the loop'];
  page('module-code--experiment','Procedure calls and function returns',receiptLabels,(k,s)=>{
    const n=copies(s),done=k===4+n,printed=Math.max(0,Math.min(k-3,n));
    const receipt=`CALL ReadBooking(Seats, Price)
Total ← CalculateCharge(Seats, Price)
FOR Copy ← 1 TO Copies
  CALL DisplayCharge(Total)
NEXT Copy`;
    return pair(booking('rcpt',4,done?0:[1,2,3,0,4][Math.min(k,4)],done?-1:[0,1,-1,-1,2][Math.min(k,4)],true)+
      pick('copies',n,{0:'0',1:'1',2:'2',3:'3'},'Receipt copies'),
      code(receipt,done?(n?4:2):[0,1,1,1,3][Math.min(k,4)])+
      table(['Seats','Price','Total','Printed'],[[3,'12.50',blank('37.50',k>=3),printed]])+
      (done?lead(`One calculation, ${printed} display calls. ${n?'Each copy shows 37.50.':'The loop starts at 1, beyond the upper limit 0. Nothing was printed.'}`):
      k>=4?lead(`Copy = ${printed}. The display receives the same Total. Receipt ${printed} shows 37.50.`):lead(['The reader filled two variables. Which part of this controller repeats?','Pass 3 and 12.50 by value to the function. Predict its return value.','RETURN sends 37.50 to the expression. The assignment has yet to store it.',`Total now holds 37.50. How many times will DisplayCharge run for Copies = ${n}?`][k])));
  });


  // State diagrams keep the source and destination nodes fixed across frames.
  const stateNode=(x,y,r,label,live=false)=>circ(x,y,r,live?amber:'#ecf2e6',live)+text(x,y+8,label,live,23);
  const start=(id,y,x)=>circ(14,y,7)+path('M22 '+y+'H'+x,false,id);
  function lamp(k,events){
    let lit=false;
    const log=events.slice(0,k).map(event=>{
      const from=lit?'On':'Off';
      lit=event==='Press'&&!lit;
      return [from,event,lit?'On':'Off'];
    });
    const used=(from,e)=>k>0&&log[k-1][0]===from&&log[k-1][1]===e;
    const body=`<g stroke="${ink}" stroke-width="3.5" stroke-linejoin="round">
      <path d="M273 112C271 94 253 86 253 60A47 47 0 1 1 347 60C347 86 329 94 327 112Z" fill="${lit?'#f9d45e':'#dfe8e1'}"/>
      <path d="M276 122H324M280 131H320M287 140H313M289 110V74L278 60L290 69L300 60L310 69L322 60L311 74V110" fill="none"/>
      ${lit?'<path d="M224 21l-20-13M228 60h-30M225 99l-21 13M376 21l20-13M372 60h30M375 99l21 13" stroke="#bf6c10"/>':''}
      </g>`;
    return [svg('lamp','Lamp '+(lit?'On':'Off')+'. Press toggles the lamp. Reset leads to Off from either state.',390,
      body+start('lamp',248,67)+
      path('M93 198C0 91 235 91 151 198',used('Off','Reset'),'lamp')+text(120,99,'Reset',used('Off','Reset'),24)+
      path('M168 213Q300 123 432 213',used('Off','Press'),'lamp')+text(300,199,'Press',used('Off','Press'),24)+
      path('M432 283Q300 380 168 283',used('On','Press'),'lamp')+text(300,363,'Press',used('On','Press'),24)+
      path('M420 248H180',used('On','Reset'),'lamp')+text(300,239,'Reset',used('On','Reset'),24)+
      stateNode(123,248,56,'Off',!lit)+stateNode(477,248,56,'On',lit)),log];
  }
  page('state-events','State-transition diagrams',['Begin in Off','First event','Second event','Third event','Read the path'],(k,s)=>{
    const events=s.run==='change'?['Press','Reset','Press']:['Press','Press','Reset'];
    const n=Math.min(k,events.length),[art,log]=lamp(n,events);
    return pair(art+note('Filled dot = start. Circle = state. A labelled arrow shows a possible transition.'),
      pick('run',s.run||'first',{first:'Press, Press, Reset',change:'Press, Reset, Press'},'Events')+
      (k?table(['Before','Event','After'],markRow(log,n-1)):lead('A state describes the lamp now. An event can trigger a transition. Press toggles the lamp and Reset turns it off.'))+
      (k<3?ask(`${n} / 3 events. Start in ${n?log[n-1][2]:'Off'}. Where does ${events[n]} lead?`):
        k===3?lead(log[2][0]===log[2][2]?'Reset follows a self-loop. The event occurred and the lamp stayed Off.':'The last Press starts in Off, so the lamp ends On.'):lead('A state diagram documents how a system responds to events over time. A structure chart shows which modules call others. Add a condition to an event to choose between two paths.')));
  });

  const eventsFor=s=>s.seq==='short'?['submit','cancel']:s.seq==='early'?['pay','submit','pay']:['submit','pay','pay','cancel'];
  const request=s=>+(s.request||3);
  function historyFor(s){
    let state='Draft';
    return eventsFor(s).map(event=>{
      const before=state,step=models.bookingTransition(before,event,request(s),6);
      state=step.state;
      const action=step.guard!=null?step.guard?'Show price':'Warn':state===before?'Ignored':event==='pay'?'Issue ticket':'Clear';
      return [before,event,state,action];
    });
  }
  function bookingStates(id,state,via){
    const used=(a,b)=>via&&via[0]===a&&via[2]===b&&via[3]!=='Ignored';
    return svg(id,'Booking in '+state+'. Draft may submit. Pending may pay or cancel. Confirmed may cancel.',408,
      start(id,204,52)+
      path('M78 158C-2 46 211 46 133 158',used('Draft','Draft'),id)+text(108,52,'submit [invalid]',used('Draft','Draft'),22)+
      path('M151 176Q297 51 436 162',used('Draft','Pending'),id)+text(295,97,'submit [valid]',used('Draft','Pending'),22)+
      path('M418 201H160',used('Pending','Draft'),id)+text(294,190,'cancel',used('Pending','Draft'),22)+
      path('M460 261L372 313',used('Pending','Confirmed'),id)+text(447,304,'pay',used('Pending','Confirmed'),22)+
      path('M240 331Q121 327 111 258',used('Confirmed','Draft'),id)+text(150,359,'cancel',used('Confirmed','Draft'),22)+
      stateNode(106,204,54,'Draft',state==='Draft')+stateNode(480,204,62,'Pending',state==='Pending')+stateNode(307,333,67,'Confirmed',state==='Confirmed'));
  }
  page('state-events--experiment','Guard conditions and event histories',s=>['Read the guard',...eventsFor(s).map((e,i)=>'Event '+(i+1)+' · '+e),'Check the record'],(k,s)=>{
    const rows=historyFor(s),n=Math.min(k,rows.length),last=rows[n-1],now=last?.[2]||'Draft';
    return pair(bookingStates('bst',now,last)+(k>rows.length?chart('states','All events, including ignored loops'):note('No arrow? Ignore the event. Invalid submission? Warn and stay in Draft.')),
      pick('request',request(s),{3:'3',6:'6',7:'7'},'Requested seats')+
      pick('seq',s.seq||'long',{long:'Full run',short:'Cancel early',early:'Pay first'},'Events')+
      (k?table(['Before','Event','After','Action'],markRow(rows.slice(0,n),n-1)):lead('Start in Draft. A guard is a condition on an arrow. Valid means 1–6 whole seats. Pending means waiting for payment.')+note(eventsFor(s).join(' · ')))+
      (k===0?ask('Check the first event. Which arrow can you take?'):k>rows.length?lead('Final state · '+now+'. A warning is an action on a self-loop. Ignoring an event performs no action.'):
       note(last[3]==='Ignored'?'No matching arrow. This event is ignored.':last[1]==='submit'?`${request(s)} seats · valid is ${yn(last[2]==='Pending')}. The event and guard determine the action.`:'The arrow leads to '+now+'.')+
       (n<rows.length?ask('From '+now+', what will '+rows[n][1]+' do?'):'')));
  });

  const machineRows=[['Idle','Start','Ready','Busy'],['Busy','Start','Wait','Busy'],['Busy','Finish','Done','Idle']];
  page('state-events--arrows','State diagrams from transition tables',['Identify states','First row','Add a self-loop','Complete the chart','Try the same event'],(k,s)=>{
    const b=s.second!=='finish',row=k===4?b?1:2:k-1;
    const edges=[['M166 178Q272 77 399 178',282,108],['M415 159C339 34 560 34 486 159',446,42],['M399 242Q272 348 166 242',281,332]];
    const n=Math.min(k,3);
    const art=svg('rows','An Idle machine receives Start. A second Start while Busy displays Wait.',360,start('rows',210,58)+
      stateNode(118,210,60,'Idle',k===4&&!b)+stateNode(449,210,63,'Busy',k===4&&b)+
      edges.slice(0,n).map(([d,x,y],i)=>path(d,i===row,'rows')+text(x,y,machineRows[i][1]+' | '+machineRows[i][2],i===row,24)).join(''));
    return pair(art+note('Circle = state · arrow label = event | output'),
      table(['From','Event','Output','To'],markRow(machineRows,row))+
      (k>=3?pick('second',s.second||'start',{start:'Start',finish:'Finish'},'After one Start',3):'')+
      lead(['A machine starts in Idle. Each row gives one possible move. Draw its arrow from the source to the destination.','Start from Idle displays Ready and enters Busy. Ready is an output.','A second Start in Busy displays Wait. Draw the arrow back to Busy.','Finish from Busy displays Done and returns to Idle.',b?'The second Start uses row 2. After both events the machine is Busy. Its outputs were Ready and Wait.':'Finish uses row 3. The final state is Idle and the outputs were Ready and Done.'][k])+
      (k===4?'':ask(['Where does the first arrow end?','Start occurs again. What changes?','Which row leads back to Idle?','Begin in Idle. Apply Start, then '+(b?'Start':'Finish')+'. Which rows apply?'][k])));
  });


  const rangeRule='Accept a whole number of seats from 1 to 6 inclusive.';
  const boolResult=b=>b?'Accepted':'Rejected';
  const checkSrc=(max='<',then=' THEN')=>`IF (Seats >= 1) AND (Seats ${max} 6)${then}
  OUTPUT "Accepted"
ELSE
  OUTPUT "Rejected"
ENDIF`;
  function marks(fixed,k){
    const numbers=[72,58,81],i=fixed?k:k?0:-1;
    return pair(code(`DECLARE Marks : ARRAY[1:3] OF INTEGER
FOR I ← ${fixed?'1 TO 3':'0 TO 2'}
  INPUT Marks[I]
NEXT I`,k===0?1:2)+
      note('Input stream · 72, 58, 81. The program must store all three scores.'),
      tag('Marks · valid indices 1–3')+
      '<div class="ch12-mem">'+[0,1,2,3].map(n=>`<span class="${n===i?'now ':''}${!n?'outside':''}"><b>${!n?'outside':blank(numbers[n-1],fixed&&n<=k)}</b>Index ${n}</span>`).join('')+'</div>'+
      (fixed?lead(`Use FOR I ← 1 TO 3. Store ${numbers[k-1]} at index ${k}. ${k===3?'NEXT advances I to 4, so the loop finishes.':'Which cell is next?'}`):
       !k?ask('Which cell would receive 72 on the first pass?'):lead('Run-time error. Execution reaches INPUT with I = 0. A checked array has no such cell. The program stops before storing a score.')+ask('Which two loop bounds must change?')));
  }
  const branchSrc=op=>`IF Seats ${op} 6 THEN
  OUTPUT "Fits"
ELSE
  IF Seats = 6 THEN
    OUTPUT "Exact fit"
  ENDIF
ENDIF`;
  const branchInfo=(n,fix)=>{const first=fix?n<6:n<=6;return [n,yn(first),first?'Skipped':yn(n===6),first?'Fits':n===6?'Exact fit':dash];};
  page('error-types','Syntax, run-time and logic errors',['Check a block','Read a diagnostic','Inspect the array','Attempt input','Write cell 1','Write cell 2','Write cell 3','Trace a branch','Inspect three paths','Retest the change'],(k,s)=>{
    if(k<2)return pair(code('IF Seats = 6\n  OUTPUT "Exact fit"\nENDIF',k?0:[])+
      note('This pseudocode requires THEN after each IF condition.'),
      tag('Cinema · six seats left')+lead('The program should print “Exact fit” for six seats.')+
      (!k?ask('Can translation finish? Check the header before trying an input.'):lead(hit('Syntax error')+' · the required THEN is missing. No statement runs. Check the surrounding block too. Close WHILE with ENDWHILE and FOR with NEXT.')+code('IF Seats = 6 THEN',0)));
    if(k<7)return marks(k>=4,k<4?k-2:k-3);
    const fixed=k===9,n=+(s.n||6);
    return pair(pick('n',n,{5:'5',6:'6',7:'7'},'Seats',7)+code(branchSrc(fixed?'<':'<='),k===7?[]:n===6&&fixed?[0,3,4]:[0,n===7?3:1])+
      note('Show “Fits” for 1–5, “Exact fit” for 6, and nothing above 6. Inputs are positive integers.'),
      (k===7?ask('Which line can run for '+n+' seats? Can the inner IF ever be true?'):table(['Seats','Outer IF','Inner IF','Output'],markRow([5,6,7].map(v=>branchInfo(v,fixed)),n-5))+
      (fixed?lead('Use &lt; 6 in the outer test. Now 6 reaches the inner test and prints “Exact fit”. The two adjacent cases still work.'):lead(hit('Logic error')+' · the program runs, but even 6 prints “Fits”. Only values above 6 can reach the inner IF, so its output is unreachable.')+ask('Which comparison needs changing?'))));
  });

  function watchTrace(s){
    const add=s.patch==='fixed'?1:0;
    const trace=[['Pause before line 2',1,1,[],'The program should print 1, then 2 and stop. A breakpoint pauses it before the loop test.']];
    let n=1,outputs=[];
    for(let i=0;i<2;i++){
      trace.push(['Test '+(i+1),1,n,[...outputs],`${n} ≤ 2 is TRUE. Enter the loop body.`]);
      outputs.push(n);
      trace.push(['Write '+n,2,n,[...outputs],`OUTPUT prints ${n}. What value will the update store?`]);
      const before=n;n+=add;
      trace.push(['Update N',3,n,[...outputs],`Line 4 stores ${before} + ${add} = ${n}. Check N before testing again.`]);
    }
    trace.push([add?'Exit':'Pause the run',1,n,outputs,add?'3 ≤ 2 is FALSE. The loop stops after two outputs.':'1 ≤ 2 is still TRUE. Pause here. Adding zero means the loop can never exit on its own.']);
    return trace;
  }
  page('error-types--watch','Breakpoints and a variable watch',s=>watchTrace(s).map(r=>r[0]),(k,s)=>{
    const trace=watchTrace(s),[,line,n,log,hint]=trace[k],fixed=s.patch==='fixed';
    return pair(pick('patch',s.patch||'fault',{fault:'N + 0',fixed:'N + 1'},'Restart with')+
      '<div class="ch12-editor">'+code('N ← 1\nWHILE N <= 2\n  OUTPUT N\n  N ← N + '+(fixed?1:0)+'\nENDWHILE',line)+'</div>'+
      note('Red dot · breakpoint. Highlight · paused line at the start, then the statement just executed.'),
      tag('Watch N · '+n)+table(['Update','Before','After'],[3,6].map((step,i)=>[i+1,blank(trace[step-1][2],k>=step-1),blank(trace[step][2],k>=step)]))+
      '<div class="ch12-console"><span>Output</span><samp>'+log.join('<br>')+'</samp></div>'+
      lead(hint)+(k===7?ask(fixed?'Which test first becomes false?':'Restart with N + 1. When does the test change?'):''));
  });

  function rangeTest(n,k,detail=false){
    const fix=k>=5,after=k>=6,lo=n>=1,hi=n<6,ok=n<=6,badVerdict=boolResult(lo&&hi),truth=boolResult(lo&&ok);
    const rows=[['Minimum',yn(lo),yn(lo)],['Maximum',yn(ok),yn(hi)],['Both (AND)',yn(lo&&ok),yn(lo&&hi)],['Decision',truth,badVerdict]];
    return pair(pick('input',n,{0:'0',5:'5',6:'6',7:'7'},'Seats')+
      code(checkSrc(fix?'<=':'<'),k===0?[]:[4,6].includes(k)?(lo&&(fix?ok:hi)?1:3):0)+
      note(rangeRule),
      tag((detail?'Check each comparison':'Version 1 · original run'))+
      table(['Check','Required','Original'],rows.map(([what,expected,actual],i)=>[what,blank(expected,k>i||i===3),hit(blank(actual,k>i),k>i&&actual!==expected)]))+
      (after?lead(`Version 2 output · ${hit(truth)}. ${n===6?'The original failure is fixed for 6. Check values on either side.':'Both versions agree here. Which input exposes the fault?'}`):
      lead(['First derive the required decision. Now trace the lower comparison.',`${n} ≥ 1 is ${yn(lo)}. Which upper limit is included?`,`${n} &lt; 6 is ${yn(hi)}. The requirement uses ${n} ≤ 6, which is ${yn(ok)}.`,`${yn(lo)} AND ${yn(hi)} is ${yn(lo&&hi)}. Predict the output.`,badVerdict===truth?'This case passes. At 6 the original rejects an allowed request. Which comparison excludes it?':'The first difference occurs in the upper comparison. Changing the output text would also affect correctly rejected cases.','Version 2 includes 6. Keep the lower test and both messages. Rerun the same input.'][k])));
  }
  const rangeSteps=['Predict','Lower bound','Upper bound','Combine tests','Compare output','Repair','Rerun'];
  page('error-location--experiment','Locating and retesting a logic error',rangeSteps,(k,s)=>rangeTest(+(s.input??6),k));

  const avgCode=`IF Count = 0 THEN
  OUTPUT "No data"
ELSE
  OUTPUT Total / Count
ENDIF`;
  page('error-types--repair','Type checks, division, precision and MOD',['Check types','Convert text','Test empty input','Guard division','Retest both','Compare real values','Apply the requirement','Check a remainder'],(k,s)=>{
    if(k<2)return pair(code(k?'N ← STR_TO_NUM("8") + 1\nOUTPUT "Next ", N\nOUTPUT "Next " & NUM_TO_STR(N)':'N ← "8" + 1\nOUTPUT "Next " & N',k?[0,2]:[])+
      note('N is an INTEGER. The + operator here needs numbers. The &amp; operator joins text.'),
      !k?ask('The input is the text "8". How can the program add one and then display Next 9?'):table(['Expression','Type','Value'],[['STR_TO_NUM("8")','Number',8],['8 + 1','Number',9],['NUM_TO_STR(N)','String','"9"']])+lead('Both print Next 9. A comma allows mixed types. Joining text to an integer with &amp; counts as a syntax error in the next paper. Convert N first.')+note('Check supplied headers too. If TO_UPPER and TO_LOWER take STRING, pass text to them.'));
    if(k<5)return pair(code(k===2?'OUTPUT Total / Count':avgCode,[[],[],0,1,3][k])+
      note('A score report needs the mean, or “No data” for zero scores. Count is a non-negative integer.'),
      table(['Total','Count','Expected','Observed'],[[0,0,'No data',blank('No data',k>=3)],[15,3,5,blank(5,k===4)]])+
      lead(['The old calculation reaches 0 / 0 and stops with a run-time error. Where should the check go?','Check Count before dividing. Rerun with 0. Only the message is displayed. Will a normal result still work?','15 / 3 gives 5 again. Repeat previously passing tests too. A new failure after a change is called a regression.'][k-2]));
    if(k===7)return pair(code('CASE OF Number MOD 3\n  0 : OUTPUT "A"\n  1 : OUTPUT "B"\n  2 : OUTPUT "C"\n  OTHERWISE OUTPUT "Check"\nENDCASE',5)+note('Number is a non-negative integer. MOD gives the remainder after whole-number division.'),table(['Number',0,1,2,3,4,5], [['Remainder',0,1,2,0,1,2]])+lead('All possible remainders are covered. OTHERWISE cannot run. A proof needs the whole range of results.')+ask('Which branch would become necessary if the divisor changed to 4?'));
    const value=s.value||'2.9999999',near=value==='2.9999999',delta=near?'0.0000001':'0.003';
    return pair(pick('value',value,{'2.9999999':'2.9999999','2.997':'2.997'},'Computed',5)+
      lead('Target · 3. A real number may be stored approximately. Check the requirement before declaring a fault.')+
      tag('Absolute difference · '+delta),
      k===5?ask('Do exact equality, rounding to two decimal places and a tolerance of 0.001 give the same verdict?'):
      table(['Rule','Comparison','Verdict'],[['Exact',value+' ≠ 3','Fail'],['2 places','3.00 = 3.00','Pass'],['Tolerance',delta+(near?' ≤ ':' > ')+'0.001',near?'Pass':'Fail']])+note('Round both values for a precision rule. For a tolerance, compare the absolute difference with the allowed maximum.'));
  });


  /* Additional examples for classroom revision. */
  page('module-responsibilities--explain','Decomposition by responsibility',['A single sale','Separate the jobs','Add a requirement','Refine a child'],(k,s)=>{
    const sms=s.detail==='sms',name=sms?'ReadPhone':'ReadEmail';
    return pair(svg('split','BookingController and its responsibilities. The input task can be decomposed again.',367,
      (k?stem('M300 54V86H100V116M300 86V116M300 86H500V116'):'')+mod(300,6,'BookingController',false,224)+
      (k?children.map((child,i)=>mod(100+i*200,116,child,i===0&&k>1)).join(''):'')+
      (k>2?stem('M100 164V237H311V288M100 237V288')+mod(100,288,'ReadSeats',true)+mod(311,288,name,true):'')),
      pick('detail',s.detail||'email',{email:'Email',sms:'Text message'},'New receipt')+
      lead('The cashier currently enters Seats and Price. The till calculates the charge and prints the amount.')+
      lead(['Which jobs could be assigned to different programmers?', 'Group related operations into a single purpose. Reading two inputs is one job.',`A ${sms?'text receipt needs a phone number':'digital receipt needs an email address'}. Which module should collect this detail?`,`ReadBooking now calls ReadSeats for the original booking details and ${name} for the new contact. The price calculation can stay unchanged.`][k])+
      (k===3?ask('How would this split into jobs work for a shop?')+chart('order','Compare a single order'):''));
  });

  page('module-code--explain','Procedure and function interfaces',['The reader','The calculation','The display','The caller'],(k,s)=>{
    const blocks=bookSource.split('\n\n'),n=seats(s);
    return pair(seatPick(s)+code(k<3?blocks[k]:mainCode)+full(bookSource),
      tag(['ReadBooking','CalculateCharge','DisplayCharge','BookingController'][k])+
      table(['Caller','Child name','Value'],[
        [['Seats','Seats',n],['Price','Price','12.50']],
        [['Seats','Quantity',n],['Price','PriceEach','12.50']],
        [['Total','Amount',money(n*12.5)]],
        [['Seats','Quantity',n],['Price','PriceEach','12.50'],['Total','Amount',money(n*12.5)]]
      ][k])+
      lead(['BYREF lets each INPUT write directly to a variable of the caller. A copy would lose the update.',`Match the parameters by position and type. RETURN sends ${money(n*12.5)} to the calling expression.`,'BYVAL supplies a copy. OUTPUT writes to the screen. The procedure supplies no function result.', 'Declare the caller’s variables before using them. CALL starts the controller after all the definitions.'][k]));
  });
  page('module-control--explain','Control couples and conditional calls',['Read the flag','Find the choice','Select a function'],(k,s)=>{
    const member=which(s);
    return pair(batchChart('conditional',k,member),
      memberPick(s)+
      code('IF Member THEN\n  RETURN MemberCost(Quantity, UnitPrice)\nELSE\n  RETURN StandardCost(Quantity, UnitPrice)\nENDIF',k===0?[]:k===1?0:member?1:3)+
      lead(['The controller passes the Boolean Member flag to CalculateCost. A filled circle marks this control couple.',`Member = ${yn(member)}. Which function will be called and which one skipped?`,`CalculateCost calls ${whichCost(member)} and returns its result. The unselected function runs zero times on this order.`][k])+full(batchSource));
  });
  page('module-control--worked','Two orders with different prices',['Read the first order','Select a price','Display cost','Read the second order','Select again','Display and finish'],(k,s)=>{
    const data=orderData({first:s.order==='reverse'?'yes':'no'}),i=k<3?0:1,[q,c,m]=data[i];
    return pair(batchChart('two',k%3===0?0:2,m),
      pick('order',s.order||'normal',{normal:'Standard',reverse:'Member'},'First price')+
      table(['Order','Units','Price','Member','Output'],data.map(([qty,p,b],j)=>[hit(j+1,i===j),qty,money(p),yn(b),blank(charge(data[j]),k>=2+j*3)]))+
      (k%3===0?ask('Which price function will receive '+q+' and '+money(c)+'?'):lead(k%3===1?`${whichCost(m)} returns ${q} × ${money(c)}${m?' × 0.90':''} = ${charge(data[i])}.`:`DisplayCost prints ${charge(data[i])}. ${i===0?'One order remains.':'Both calls have finished.'}`))+full(batchSource));
  });
  page('state-guards--explain','Guards, actions and destinations',['Read the condition','Try three seats','Try seven seats','Compare the actions'],(k,s)=>{
    const limit=+(s.limit||6),data=[3,7].map(n=>[n,models.bookingTransition('Draft','submit',n,limit).state]);
    const j=k<2?0:1,to=k?data[j][1]:'Draft';
    return pair(bookingStates('guards',to,k?['Draft','submit',to,'show']:null),
      pick('limit',limit,{6:'6',8:'8'},'Available')+
      lead(`Start each request in Draft. Submit is valid for 1 to ${limit} seats. A valid request shows a price. An invalid request displays a warning.`)+
      table(['Seats','Valid','Action','Next'],data.map(([n,end],i)=>[n,blank(yn(n<=limit),k>i),blank(n<=limit?'Show price':'Warn',k>i),blank(end,k>i)]))+
      (k<3?ask(k?'Which condition chose this path?':'Which rows will leave Draft?'):note('An action can occur even on a self-loop. A guard is checked before taking the transition.')));
  });
  page('state-guards--worked','State transitions during an upload',['Begin in Ready','Start','Progress','Completion fails','Retry','Completion succeeds'],(k,s)=>{
    const alt=s.repeat==='last',data=[['Ready','Start','Uploading'],['Uploading','Progress','Uploading'],['Uploading','Complete [invalid]','Error'],['Error','Retry','Uploading'],['Uploading','Complete [valid]','Ready']];
    const steps=alt?[0,2,3,1,4]:[0,1,2,3,4],current=steps[k-1],state=k?data[current][2]:'Ready';
    const edges=[['M165 157H399',282,142],['M440 105C378 25 569 25 506 105',473,29],['M446 238V289',337,274],['M500 289V238',547,271],['M399 191H165',282,218]];
    return pair(svg('upload','Upload · '+state,414,start('upload',174,43)+
      stateNode(104,174,61,'Ready',state==='Ready')+stateNode(473,174,76,'Uploading',state==='Uploading')+stateNode(473,343,60,'Error',state==='Error')+
      edges.map(([d,x,y],i)=>path(d,i===current,'upload')+text(x,y,data[i][1],i===current,21)).join('')),
      pick('repeat',s.repeat||'first',{first:'Before error',last:'After retry'},'Progress')+
      table(['Before','Event','After'],steps.map((v,i)=>[blank(data[v][0],i<=k),hit(data[v][1],i===k-1),blank(data[v][2],i<k)]))+
      (k<5?ask(`After ${k} events the upload is in ${state}. What path can ${data[steps[k]][1]} take?`):lead('Valid completion returns to Ready. Invalid completion entered Error. A new Start is now possible.')+chart('upload','Full chart with guard values')));
  });

  const reports=[
    ['Missing THEN',checkSrc('<=',''),'Translation stopped','Syntax','Complete the header. Check the end of the block too.'],
    ['Seat 6 rejected',checkSrc(),'Rejected for 6','Logic','Test both boundaries. Only the upper comparison excludes an allowed value.'],
    ['Empty average','OUTPUT Total / Groups','Division by zero','Run-time','Inspect Groups before division. Handle zero first and test a positive count.']
  ];
  const reportPick=s=>pick('report',s.report||'A',{A:'A',B:'B',C:'C'},'Report');
  const report=s=>reports[(s.report||'A').charCodeAt(0)-65];
  page('error-types--explain','Preventing and detecting errors',['Inspect the code','Locate the risk','Prevent the fault','Disable one statement','Check operands and bounds'],(k,s)=>{
    if(k===3)return pair(code('Total ← 4\n// Total ← Total + 1\nOUTPUT "Total ← Total + 1"\nOUTPUT Total',[1,2]),
      table(['Line','Effect','Total'],[[1,'Assign 4',4],[2,'Skip comment',4],[3,'Print the text',4],[4,'Print 4',4]])+
      ask('In the test copy, restore line 2 by removing //. What will line 4 print when you rerun it?'));
    if(k===4)return pair(code('OUTPUT STR_TO_NUM("8") + 1\nFOR Col ← 1 TO 8\n    OUTPUT Grid[Row, Col]\nNEXT Col',[0,1])+
      note('The column bounds are 1 to 8. Row is valid.'),
      table(['Check','Fault','Repair'],[['Operand','"8" + 1','Convert first, then add 1'],['Columns','0 to 7','1 to 8']])+
      ask('Evaluate the inner call first. Which column would a loop from 0 to 7 miss?'));
    const [,src,evidence,kind,fix]=report(s);
    return pair(reportPick(s)+code(src,k?0:[])+note(s.report==='C'?'No bookings means Groups = 0. Display No data in that case.':rangeRule),
      !k?ask('Which translator check or test would expose a problem?'):
      lead(hit(kind)+' · '+evidence)+lead(fix)+(k===2?note('Use meaningful names, small modules and consistent indentation. Define a limit once to avoid conflicting checks. Review interfaces and test boundaries.'):ask('How could a programmer reduce the chance of this mistake?')));
  });
  page('error-types--worked','Three failure reports',['Inspect one report','Identify its cause','Compare all three'],(k,s)=>{
    const [,src,evidence,kind,fix]=report(s);
    return pair(reportPick(s)+code(src)+note(s.report==='C'?'With no groups, output No data.':rangeRule),
      k===2?table(['Evidence','Class'],reports.map(r=>[r[2],r[3]]))+lead('The time of failure narrows the search. Tests still need independently predicted results.'):
      tag('Observed · '+evidence)+(k?lead(kind+' error. '+fix):ask('Did translation stop, did execution stop or did the result disagree with the rule?')));
  });
  page('error-location--explain','Tracing a decision against the specification',[...rangeSteps,'Inspect a watch','Find an unreachable rate','Check units'],(k,s)=>{
    if(k<7)return rangeTest(+(s.input??6),k,true);
    if(k===7)return pair(code('N ← 1\nWHILE N <= 5 DO\n    OUTPUT Value[N]\nENDWHILE',2)+
      note('Set a breakpoint on line 3. Value has indices 1 to 5.'),
      table(['Watch','Observation'],['First visit to line 3','Second visit to line 3'].map(label=>[label,hit('N = 1')]))+
      ask('Which update is missing?')+note('For a division failure watch the denominator for zero. For an array failure compare the index with both bounds.'));
    if(k===8)return pair(code('IF Amount < 50 THEN\n    Rate ← 5\nELSE\n    IF Amount < 20 THEN\n        Rate ← 2\n    ENDIF\nENDIF',[0,1]),
      table(['Amount','Below 50','Below 20','Rate'],[[12,'TRUE','Skipped',5],[50,'FALSE','FALSE','Unchanged']])+
      lead('Only amounts of 50 or more reach line 4. None can be below 20.')+
      ask('Test the narrower range first. Which rate will 12 receive?'));
    return pair(code('Price ← 30\nRate ← 4\nTax ← Price * Rate / 100',2)+note('Rate is a percentage. Four per hundred means 0.04 per unit.'),
      table(['Calculation','Tax'],[['30 × 4','120.00'],['30 × 4 / 100',hit('1.20')]])+
      ask('Both calculations run. How can you check the result against the units in the specification?'));
  });
  page('error-location--worked','Reachability in a CASE statement',['Check the divisor','Try 0','Try 1','Try 2','Try 3','Try 4','Try 5','Cover all remainders'],(k,s)=>{
    const d=+(s.divisor||3),values=[0,1,2,3,4,5],r=(k-1)%d;
    return pair(pick('divisor',d,{3:'3',4:'4'},'Divisor')+
      code(`CASE OF Number MOD ${d}
  0 : OUTPUT "A"
  1 : OUTPUT "B"
  2 : OUTPUT "C"
  OTHERWISE OUTPUT "Review"
ENDCASE`,!k?0:k===7?4:r+1)+
      note('Parcel numbers are non-negative integers. MOD gives the remainder. R stands for Review.'),
      table(['Number',...values],[['MOD '+d,...values.map(v=>hit(blank(v%d,v<k),v===k-1))],['Route',...values.map(v=>blank('ABC'[v%d]||'R',v<k))]])+
      (k===7?lead(d===3?'Only 0, 1 and 2 are possible. Every remainder has its own route. OTHERWISE cannot execute.':'R means Review. Remainder 3 reaches OTHERWISE, so that branch is necessary.'):ask('Predict the route for parcel '+k+'. Can any parcel reach Review?')));
  });
  page('error-retest--worked','Boundary checks after a repair',['Choose tests','Repeat the failure','Below minimum','Minimum','Below maximum','Above maximum','Evaluate evidence'],(k,s)=>{
    const inclusive=s.patch!=='wrong',inputs=[6,0,1,5,7],actual=n=>boolResult(n>=1&&(inclusive?n<=6:n<=7));
    return pair(pick('patch',s.patch||'right',{right:'≤ 6',wrong:'≤ 7'},'Patch')+
      code(checkSrc('<=').replace('<= 6','<= '+(inclusive?6:7)),0)+note(rangeRule)+
      note('Original failure · 6 was rejected. Repeat that case before checking adjacent values.'),
      table(['Seats','Expected','New run','Verdict'],inputs.map((n,i)=>{
        const expected=boolResult(n>=1&&n<=6);
        return [hit(n,i===k-1),expected,blank(actual(n),k>i),blank(expected===actual(n)?'Pass':'Fail',k>i)];
      }))+
      (k===6?lead(inclusive?'The failing case and nearby checks now pass. Other faults may still exist.':'Changing the limit to 7 fixes the old failure but breaks a previously passing test. This is a regression.'):ask('Which result would expose an upper bound set too high?')));
  });
}
if(typeof module!=='undefined'&&module.exports)module.exports=registerCharts;
else registerCharts(window.S12,window.Section12Models);
