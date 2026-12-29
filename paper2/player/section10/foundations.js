function registerFoundations(api) {
  'use strict';
  const {walk,pick,code,table,split,tag,lead,ask,note,hit,esc}=api;
  const page=(key,...args)=>walk('booking-'+key,...args);
  const pair=(a,b)=>split(a,b,'f10-duo');
  const big=x=>'<div class="f10-readout">'+x+'</div>';
  const screen=x=>'<div class="f10-screen"><span>OUTPUT</span><samp>'+x+'</samp></div>';
  const blank='—', nums=[8,3,5,3,1];
  const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  const cells=(values,base,pos,marks={},seen=[])=>`<div class="f10-array">${values.map((v,i)=>{
    const idx=base+i;
    return `<div class="${idx===pos?'f10-on':seen.includes(idx)?'f10-past':''}"><span>${idx}</span><b>${v??'·'}</b><em>${marks[idx]||''}</em></div>`;
  }).join('')}</div>`;
  const selectIndex=(name,first,end,value)=>pick(name,value,Object.fromEntries(seq(end-first+1,i=>[i+first,i+first])),'Index');
  const memory=(pairs,i)=>`<dl class="f10-memory">${pairs.map(([k,v],j)=>`<div class="${j===i?'f10-change':''}"><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
  const ticket=[
    ['Seats','3','INTEGER','Count whole seats. A negative integer fits the type but would break the booking rule.'],
    ['Unit price','12.50','REAL','A price can include cents. Three tickets cost 3 × 12.50 = 37.50.'],
    ['Row',"'C'",'CHAR','One letter identifies the row. CHAR holds one character.'],
    ['Booking ID','"0072"','STRING','Keep the sequence of characters. As an INTEGER, 0072 becomes 72 and loses two zeros.'],
    ['Paid','FALSE','BOOLEAN','A payment flag has two states. FALSE means unpaid. When payment arrives, set it to TRUE.'],
    ['Show date','09/04/2027','DATE','Use a calendar date for 9 April 2027 (dd/mm/yyyy). Text can contain 31/04/2027, but April has only 30 days.']
  ];
  page('number-types','Choosing a data type',['Read the ticket',...ticket.map(r=>r[0])],(k,s)=>{
    const asNumber=s.id==='number',i=k-1;
    const show=`<figure class="f10-ticket"><figcaption>School concert <i>Admit group</i></figcaption>
      ${ticket.map(([label,val,t],j)=>`<div class="${i===j?'f10-change':''}"><span>${label}</span><b>${val}</b><strong>${j<k?t:''}</strong></div>`).join('')}
      <footer><span></span>Hall A</footer></figure>`;
    const test=pick('id',s.id||'text',{text:'STRING',number:'INTEGER'},'Store ID as',null);
    return pair(show,(k===4?'':lead('A booking clerk must keep the exact ID and calculate a bill. A data type tells us which values a field can hold.'))+
      (k?tag(ticket[i][0]+' · '+ticket[i][2])+note(ticket[i][3]):'')+
      (i===3?test+big(asNumber?'“72” ≠ “0072”':'“0072” = “0072”')+note('Compare the printed ID with the original four characters.'):'')+
      ask(k===0?'Which values are used in calculations? Which ones must keep every character?':k===6?'Would a code for two row letters still fit CHAR?':`Which type fits “${ticket[k][0]}”? What must the program do with it?`));
  });
  const tokens=[
    ["'7'",'CHAR','Single quotes mark one character.'],
    ['"7"','STRING','Double quotes mark text, even when there is just one character.'],
    ['6 / 2','REAL','Ordinary division gives a real result, even here where the value is 3.0.'],
    ['6 > 2','BOOLEAN','Evaluate the comparison. The result is TRUE.'],
    ['"6 > 2"','STRING','Keep the characters inside the quotes. No comparison runs.'],
    ['"09/04/2027"','STRING','The quotation marks make this text. Its appearance alone cannot give it the DATE type.']
  ];
  page('number-types--literals','Read the quotes before calculating',['Inspect',...tokens.map(t=>t[0])],(k,s)=>{
    const j=Math.min(k,tokens.length-1),key='literal'+j,chosen=s[key];
    return pair(table(['Code','Result type'],tokens.map(([t,r],i)=>[hit(esc(t),i===j&&k<6),i<k?r:'…'])),
      (k?note('Line '+k+' · '+tokens[k-1][2]):lead('A literal is a value written directly in code. An expression can combine values with an operator.'))+
      (k===6?ask('Remove the quotes from “6 > 2”. Which operation will the computer perform?'):
        big(esc(tokens[j][0]))+ask('What type would the result have?')+pick(key,chosen,{CHAR:'CHAR',STRING:'STRING',BOOLEAN:'BOOLEAN',INTEGER:'INTEGER',REAL:'REAL',DATE:'DATE'},'',null)+
        (chosen?note(chosen===tokens[j][1]?'Yes. '+tokens[j][2]:'Try again. Check the quotation marks and any operator outside them.'):'')
      ));
  });

  page('declare-and-update','A variable changes in place',['Read','Declare','Set','Evaluate','Replace','Display'],(k,s)=>{
    const v=Number(s.seats||3);
    return pair(code(`DECLARE Seats : INTEGER\nSeats ← ${v}\nSeats ← Seats + 1\nOUTPUT Seats`,[-1,0,1,2,2,3][k])+
      pick('seats',v,{3:'3',8:'8'},'First value'),
      tag('Working memory')+memory([['Seats',k<1?'Undeclared':k<2?'Unassigned':k<4?v:v+1]],k===2||k===4?0:-1)+
      (k===3?big(v+' + 1 = '+(v+1)):'')+screen(k===5?v+1:'')+
      ask(['DECLARE gives a variable a name and type. Does it give Seats a value?','The arrow stores the value on its right in the variable on its left. What will Seats hold?','Read Seats on the right first. What is the new value?','The calculation is ready. Which value is still in memory?','The assignment replaced the previous value. Predict the screen.','OUTPUT displays the stored count. The memory value stays the same.'][k]));
  });
  page('declare-and-update--results','Which variables change?',['Declare','Seats','Copy','Increase','Price','Multiply','Compare','Display'],(k,s)=>{
    const price=Number(s.price??2.5),cost=4*price;
    const lines=`DECLARE Seats, Copy : INTEGER
DECLARE Price, Cost : REAL
DECLARE IsFree : BOOLEAN
Seats ← 3
Copy ← Seats
Seats ← Seats + 1
Price ← ${price.toFixed(2)}
Cost ← Seats * Price
IsFree ← (Cost = 0)
OUTPUT Copy, Seats`;
    const data=[['Seats',k<1?blank:k<3?3:4],['Copy',k<2?blank:3],['Price',k<4?blank:price.toFixed(2)],['Cost',k<5?blank:cost.toFixed(2)],['IsFree',k<6?blank:cost?'FALSE':'TRUE']];
    return pair(code(lines,k?k+2:[0,1,2])+pick('price',price,{'2.5':'2.50',0:'0.00'},'Unit price'),
      memory(data,[-1,0,1,0,2,3,4,-1][k])+screen(k===7?'3   4':'')+
      ask(['A dash means no value yet. Which names store whole numbers?','Which value will Copy receive?','When Seats increases, will Copy also change?','Copy still holds 3. Only Seats was assigned.','Use the current seat count and unit price. What is Cost?','IsFree tests whether Cost equals zero. Predict TRUE or FALSE.','What does the last line display, and in what order?','Change the unit price and trace again. Which values depend on Price?'][k]));
  });
  const guests=['Mina','Jo','Sam'];
  page('declare-and-update--save','What survives shutdown?',['Start','Mina','Jo','Sam','First name','Second name','Third name','Finish','Shut down','Reopen'],(k,s)=>{
    const save=s.mode!=='show',off=k>=8,n=Math.min(3,k),written=Math.max(0,Math.min(3,k-3));
    const file=`<div class="f10-file"><b>Register.txt</b><i>${k===9?'Open for READ':k<4||k>=7?'Closed':save?'Open for WRITE':'Closed'}</i>${guests.map((name,i)=>`<div><span>${i+1}</span>${save&&i<written?name:''}</div>`).join('')}</div>`;
    return pair(tag(off?'First run ended':'Working memory')+memory([['Name',off||!n?blank:guests[n-1]]])+
      code('DECLARE Names : ARRAY[1:3] OF STRING')+cells(guests.map((v,i)=>off||i>=n?null:v),1,!off&&k<4?k:0)+
      note(off?'The variable and array from the first run are gone.':'One variable holds the latest name. An array keeps several values of one type. Its position number is an index.'),
      pick('mode',s.mode||'save',{save:'Save to file',show:'Display only'},'')+
      file+(save?note('A FILE on secondary storage can keep data between runs.'):screen(guests.slice(0,off?0:written).join('  ')))+
      (k>=4&&k<=6?code(save?`WRITEFILE "Register.txt", Names[${written}]`:`OUTPUT Names[${written}]`):'')+
      ask(k<3?'Mina, Jo and Sam arrive in that order. Who will occupy index 2?':k===3?'Which names can you still retrieve using only Name?':k<=7?'Which names will a later run be able to read from the file?':k===8?'Start a new run and open the file. What do you expect?':save?'All three lines remain. Which line contains Jo?':'The file is empty. OUTPUT only showed names on screen.'));
  });


  const fields=['Code','Seats','Paid'],types=['STRING','INTEGER','BOOLEAN'];
  page('record-definition','One record, three fields',['Layout','Declare','Code','Seats','Flag','Paid','Copy','Edit','Read'],(k,s)=>{
    const q=Number(s.qty||4);
    const before=['"0072"',3,'TRUE'];
    const lines=`DECLARE Order : BookingType
Order.Code ← "0072"
Order.Seats ← 3
Order.Paid ← FALSE
Order.Paid ← TRUE
DECLARE Saved : BookingType
Saved ← Order
Order.Seats ← ${q}
OUTPUT Saved.Seats`;
    const layout='TYPE BookingType\n    DECLARE Code : STRING\n    DECLARE Seats : INTEGER\n    DECLARE Paid : BOOLEAN\nENDTYPE';
    const grid=table(['Field','Type',...(k?['Order']:[]),...(k>=6?['Saved']:[])],fields.map((f,i)=>{
      let x=k<2+i?blank:i===1&&k>=7?q:i===2&&k===4?'FALSE':before[i];
      return [f,types[i],...(k?[hit(x,[2,3,4][i]===k||i===2&&k===5||i===1&&k===7)]:[]),...(k>=6?[before[i]]:[])];
    }));
    return pair(code(k?lines:layout,k===6?[5,6]:k>6?k:k-1)+(k>=6?pick('qty',q,{4:'4',7:'7'},'New quantity',6):''),
      grid+(k===8?screen('3'):'')+
      lead(['A record groups related fields under one identifier. TYPE defines their layout, including the data type of each field.','DECLARE creates a record variable. The dot in Order.Code selects one field.','The ID keeps both leading zeros.','Seats holds a whole number. Paid is a flag that records whether payment has arrived.','The order is unpaid.','Only Paid changed to TRUE.','A whole-record assignment copies every current value.','Editing Order leaves Saved untouched.','Read a field using the record name, a dot and the field name.'][k])+
      ask(['Which fields can hold a number, text or a truth value?','Where should the booking ID go?','Which field receives the quantity?','Which flag value means unpaid?','Payment arrives. Which field should change?','What will Saved contain after copying Order?','Predict both seat counts after the edit.','Which count will be displayed?','How would you display the new quantity instead?'][k]));
  });
  page('record-fields--experiment','Check the type before changing a field',['Choose','Read','Test','Result'],(k,s)=>{
    const earlier=s.edit==='earlier',paid=earlier||s.edit==='paid'||!s.edit,fail=s.edit==='fraction',i=paid?2:1,v=paid?'TRUE':fail?'2.5':'4';
    const data=[['Name','STRING','"Asha"'],['Seats','INTEGER','2'],['Paid','BOOLEAN',earlier?'TRUE':'FALSE'],['Category','CHAR',"'S'"],['Price','REAL','7.5']];
    const field=data[i][0],old=data[i][2];
    const now=earlier?'FALSE':'TRUE';
    const edit=paid?`PaidNow ← ${now}\nBooking.Paid ← Booking.Paid OR PaidNow`:`Booking.Seats ← ${v}`;
    const test=paid?`OR is true when either input is true. What does ${old} OR ${now} give?`:
      fail?'A fraction cannot be stored as INTEGER. Will any field change?':'The type matches. Which fields should stay the same?';
    const result=earlier?'TRUE OR FALSE is TRUE. A day without another payment does not undo the earlier one.':
      fail?'Rejected. The original two seats remain. Try a whole number.':
      `Only ${field} changed. The screen still shows the earlier value. Use INPUT Booking.${field} to read a new value into this field.`;
    return pair(tag('Booking · a larger record')+table(['Field','Declared type','Stored'],data.map(([f,t,x],j)=>[hit(f,j===i&&k>0),hit(t,j===i&&k===2),hit(i===j&&k===3&&!fail?v:x,i===j&&k===3)])),
      pick('edit',s.edit||'paid',{paid:'Pay now',earlier:'Paid earlier',fraction:'2.5 seats',whole:'4 seats'},'')+
      code(`OUTPUT Booking.${field}\n${edit}`,k===0?-1:k===1?0:paid&&k===3?2:1)+screen(k?old:'')+
      ask(['Read the selected field before editing it. What will line 1 display?',paid?'A new payment sets PaidNow to TRUE. What if the booking was paid for yesterday?':`Can ${data[i][1]} hold ${v}?`,test,result][k]));
  });
  page('array-elements','Indices, bounds and elements',['Count','Index','Read','Records','Select','Write','Read code'],(k,s)=>{
    if(k<3){
      const i=Number(s.idx||4),v=nums[i-3];
      return pair(lead('A one-dimensional (1D) array stores elements of one type. A single index selects one element.')+
        code(`DECLARE A : ARRAY[3:7] OF INTEGER\nOUTPUT A[${i}]`,k===0?0:1)+selectIndex('idx',3,7,i),
        tag('A · index above each value')+cells(nums,3,k?i:0,{3:'Lower',7:'Upper'})+
        (k?big('7 − 3 + 1 = 5 elements'):'')+(k===2?screen(v):'')+
        ask(k===0?'Count both bounds. How many elements fit between 3 and 7 inclusive?':k===1?`Which value is at index ${i}?`:'Indices identify positions. Can two different indices store the same value?'));
    }
    const i=Number(s.order||2),a=[['"0072"',3,'TRUE'],['"0073"',2,'FALSE']];
    if(k>=5)a[i-1][1]=4;
    return pair(code(`DECLARE Orders : ARRAY[1:2] OF BookingType
// Both records have now been filled
Orders[${i}].Seats ← 4
OUTPUT Orders[${i}].Code`,k===3?0:k===6?3:2)+pick('order',i,{1:1,2:2},'Order index',3)+note('Each array element is one record. Select a position, then a field. A loop can visit every record by changing just the index.'),
      table(['Index',...fields],a.map((r,j)=>[hit(j+1,k>=4&&i===j+1),...r.map((x,l)=>hit(x,i===j+1&&(k===4||k===5&&l===1||k===6&&l===0)))]))+
      (k===6?screen(a[i-1][0]):'')+ask(['Which row is selected?','Which field receives 4?','Which code will the program display?','The row changed in one place. Why did the code stay the same?'][k-3]));
  });
  page('array-elements--indirect','Read an index before writing',['Set I','Read','Replace I','Locate','Write'],(k,s)=>{
    const v=[3,1,2],start=Number(s.start||1),next=v[start-1],i=k<2?start:next;
    if(k===4)v[i-1]=9;
    return pair(lead('A new array A[1:3] holds 3, 1, 2. This time the value read from A becomes the next index.')+code(`I ← ${start}\nI ← A[I]\nA[I] ← 9`,[0,1,1,2,2][k])+pick('start',start,{1:1,2:2,3:3},'Start I'),
      memory([['I',i]])+cells(v,1,k===1||k>=3?i:null,{[i]:'I'})+
      (k?big(k<3?`A[${start}] = ${next}`:`A[${i}] ← 9`):'')+ask(['Which element will line 2 read?',`A[${i}] contains ${next}. What will be stored in I?`,'Evaluate the new subscript. Which element receives 9?','Check the old value before replacing it.',`Only A[${i}] changed. What happens if you start with a different I?`][k]));
  });
  page('array-bounds--experiment','Check the index before access',['Predict','Guard','Read?','Write?'],(k,s)=>{
    const i=Number(s.idx??2),ok=i>=1&&i<=5,v=nums.slice();
    if(ok&&k===3)v[i-1]=30;
    return pair(code(`DECLARE A : ARRAY[1:5] OF INTEGER
// Five values already stored
IF (${i} >= 1) AND (${i} <= 5) THEN
    OUTPUT A[${i}]
    A[${i}] ← 30
ENDIF`,k===0?-1:k===1?2:ok?k+1:5)+selectIndex('idx',0,6,i),
      cells(v,1,k&&ok?i:0,{1:'Lower',5:'Upper'})+
      (k?big(`1 ≤ ${i} ≤ 5 · ${ok?'TRUE':'FALSE'}`):'')+screen(k>=2&&ok?nums[i-1]:'')+
      ask(!k?'An index is a position number. Does this position exist?':!ok?'Outside the bounds. Both read and write are skipped. Try the nearest bound.':k===1?'Which value will appear?':k===2?'What will change after the write?':'The screen keeps the old value. Test 0, 1, 5 and 6.'));
  });
  const traverse='FOR I ← 1 TO 5\n    INPUT A[I]\nNEXT I\nFOR I ← 5 TO 1 STEP -1\n    OUTPUT A[I]\nNEXT I';
  const run=(input,written,printed,pos)=>tag('A[1:5] · INTEGER')+
    cells(input.map((v,i)=>i<written?v:null),1,pos,pos>=1&&pos<=5?{[pos]:'I'}:{})+
    screen(input.slice().reverse().slice(0,printed).join('   '));
  page('one-dimensional-choice','Store once, display in reverse',['Read the task',...seq(5,i=>'Input '+(i+1)),'Reset I',...seq(5,i=>'Output '+(i+1)),'Finish'],(k,s)=>{
    const values=s.set==='second'?[7,1,4,2,6]:nums;
    const pos=k<6?k:k<12?Math.min(5,12-k):0;
    return pair(code(traverse,!k?[]:k<6?[0,1,2]:k===6?3:k===12?5:[3,4,5])+
      pick('set',s.set||'first',{first:'8, 3, 5, 3, 1',second:'7, 1, 4, 2, 6'},'Input')+
      note('Traverse a 1D array by visiting each index in turn. One step shows one complete pass through the loop body.'),
      run(values,Math.min(k,5),Math.max(0,Math.min(k-6,5)),pos)+
      ask(k===0?'Read five integers once. A single variable loses earlier values. How can we display all five in reverse?':k<5?`Stored ${k} of 5. Where will the next input go?`:k===5?'All five are stored. Which index must the second loop start at?':k===6?'STEP -1 visits one smaller index each time. What is printed first?':k<11?'Which element will be displayed next?':k===11?'Five values displayed. Would another access be safe?':'The loop ends after index 1. The stored order is unchanged.'));
  });


  // Trace two connected, independently testable loops. An I/O operation
  // happens only after a successful test. An update never accesses A.
  function chart(out,node) {
    const test=out?'I ≥ 1':'I ≤ 5',io=out?'OUTPUT':'INPUT';
    const from=out?'A':'START',to=out?'END':'A';
    const tip='f10-arrow';
    const fill=i=>node===i?'#f9d58d':'#eef4e7';
    const label=(x,y,text)=>`<text x="${x}" y="${y}">${text}</text>`;
    return `<svg class="f10-chart" role="img" aria-label="${from}. Start I at ${out?5:1}. Test ${test}. On Yes, ${io} A[I], change I by ${out?'minus':'plus'} one and test again. On No, go to ${to}." viewBox="0 0 420 394">
      <defs><marker id="${tip}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path fill="#154c3e" d="M0 0L10 5L0 10Z"/></marker></defs>
      <g stroke="#154c3e" stroke-width="2.5">
        ${out?`<circle fill="${fill(0)}" cx="160" cy="27" r="21"/>`:`<rect fill="${fill(0)}" x="94" y="6" width="132" height="42" rx="21"/>`}
        <rect fill="${fill(1)}" x="69" y="74" width="182" height="42"/>
        <path fill="${fill(2)}" d="M160 143L264 187L160 231L56 187Z"/>
        <path fill="${fill(3)}" d="M62 258H278L258 302H42Z"/>
        <rect fill="${fill(4)}" x="67" y="332" width="186" height="44"/>
        ${out?`<rect fill="${fill(5)}" x="309" y="166" width="104" height="42" rx="21"/>`:`<circle fill="${fill(5)}" cx="361" cy="187" r="21"/>`}
      </g>
      <g stroke="#154c3e" stroke-width="2.6" fill="none" marker-end="url(#${tip})">
        <path d="M160 48V74"/><path d="M160 116V143"/>
        <path d="M160 231V258"/><path d="M160 302V332"/>
        <path d="M67 354H18V187H56"/><path d="M264 187H${out?309:340}"/>
      </g>
      <g text-anchor="middle" font-size="21" fill="#153b35" font-family="Arial,sans-serif">
        ${label(160,34,from)}${label(361,194,to)}
        ${label(160,102,'I ← '+(out?5:1))}${label(160,194,test+'?')}
        ${label(199,251,'Yes') + label(286,173,'No')}
        ${label(160,288,io+' A[I]')}${label(160,361,'I ← I '+(out?'−':'+')+' 1')}
      </g></svg>`;
  }
  const trace=[{node:-1,label:'Draw on paper',out:false,i:null,reads:0,writes:0,prompt:'Draw two loops on paper. Use a diamond for a test and a parallelogram for input or output. Where should each loop return after updating I?'}];
  for(const out of [false,true]){
    let i=out?6:null,reads=out?5:0,writes=0;
    const add=(node,label,prompt)=>trace.push({node,label,prompt,out,i,reads,writes});
    add(0,out?'From A':'Start',out?'A joins the two flowcharts. Reset the index before accessing the array again.':'Check the return path. After updating I, it leads back to the test, so the starting value is set only once.');
    const inc=out?-1:1;
    i=out?5:1;
    add(1,'Set I',`The ${out?'last':'first'} position is ${i}. Which condition keeps I within the bounds?`);
    for(let j=0;j<5;j++){
      add(2,'Test '+i,`${i} ${out?'≥ 1':'≤ 5'} is true. Follow Yes. ${out?'Predict the value to display.':'Which position will receive the next number?'}`);
      if(out)writes++;else reads++;
      add(3,(out?'Output ':'Input ')+i,`${out?'Displayed':'Stored'} ${nums[i-1]}. What will I become after the update?`);
      i+=inc;
      add(4,'Update I','Follow the return path to the test. Will the loop body run again?');
    }
    add(2,'Exit test',`${i} ${out?'≥ 1':'≤ 5'} is false. Follow No before any access to A[${i}].`);
    add(5,out?'End':'Join A',out?'The last output is 8. The loop stops with I = 0. Compare the stored order with the screen.':'I is now 6. Continue at connector A. Which index is safe for the first output?');
  }
  page('one-dimensional-choice--flow','From FOR to a flowchart',trace.map(t=>t.node<0?t.label:(t.out?'2 · ':'1 · ')+t.label),k=>{
    const {node,out,prompt,i,reads,writes}=trace[k];
    return pair(k?chart(out,node):code(traverse),
      tag(out?'2 · Display in reverse':'1 · Read 8, 3, 5, 3, 1')+
      memory([['I',i??blank],[out?'Displayed':'Stored',out?writes:reads]],node===3?1:node===4||node===1?0:-1)+
      run(nums,reads,writes,i)+ask(prompt));
  });
  const signed=[-4,7,0,-2,5];
  const visits=['Predict',...seq(5,j=>'Visit '+(j+1))];
  page('array-traversal--experiment','The same total in either direction',visits,(k,s)=>{
    const reverse=s.order==='back',order=seq(5,i=>reverse?5-i:i+1);
    let sum=0;
    const rows=order.map((i,j)=>{
      sum+=j<k?signed[i-1]:0;
      return [hit(i,j===k-1),j<k?signed[i-1]:blank,j<k?hit(sum,j===k-1):blank];
    });
    return pair(pick('order',s.order||'forward',{forward:'Forward',back:'Reverse'},'Visit')+
      code(`Total ← 0\nFOR I ← ${reverse?'5 TO 1 STEP -1':'1 TO 5'}\n    Total ← Total + A[I]\nNEXT I`,k?2:0)+
      note('New data in A[1:5]. Total is an accumulator. Start at zero and add one element per visit.')+
      cells(signed,1,order[k-1],{},order.slice(0,k)),
      table(['I','A[I]','Total'],rows)+
      ask(k===5?'Both orders give 6. Can you tell which number came first from that total alone?':`Total is ${sum}. What will it be after visiting index ${order[k]}?`));
  });
  const scores=[0,2,3,5];
  page('one-dimensional-choice--lookup','Use a score as an index',['Clear flags',...scores.map(x=>'Allow '+x),'Input','Range check','Result'],(k,s)=>{
    const v=Number(s.score??4),valid=v>=0&&v<=6;
    const flags=seq(7,i=>scores.slice(0,k).includes(i)?'T':'F');
    const test=`INPUT Score
IF (Score >= 0) AND (Score <= 6) THEN
    OUTPUT Allowed[Score]
ELSE
    OUTPUT "Outside range"
ENDIF`;
    const setup='DECLARE Allowed : ARRAY[0:6] OF BOOLEAN\nFOR I ← 0 TO 6\n    Allowed[I] ← FALSE\nNEXT I\n'+scores.map(v=>'Allowed['+v+'] ← TRUE').join('\n');
    const pos=k<=4?scores[k-1]:k===7&&valid?v:null;
    return pair(k<5?code(setup,k?k+3:[1,2,3]):code(test,k===5?0:k===6?1:valid?2:4),
      tag('Allowed · T = TRUE, F = FALSE')+cells(flags,0,pos)+
      (k<5?lead('A game awards 0, 2, 3 or 5 points. The score itself is the index in this lookup table.'):pick('score',v,{0:0,2:2,4:4,5:5,6:6,8:8,'-1':'−1'},'Score',5)+
        (k>=6?note(`0 ≤ ${v} ≤ 6 is ${valid?'TRUE':'FALSE'}.`):'')+screen(k===7?valid?scores.includes(v)?'TRUE':'FALSE':'Outside range':''))+
      ask(k<4?`Which flag must change to allow ${scores[k]}?`:k===4?'Which in-range scores still have FALSE?':k===5?'Can this score be used as an index?':k===6?valid?'Look up the flag at this position. What will appear?':'No such element exists. Which output is safe?':'Try 4 and 8. Which case reads the array?'));
  });

  const maxData=[-4,-8,-2,-6];
  page('count-matches','Count items, add values or keep an index',[...visits,'Change task','Set Best','Compare 2','Compare 3','Compare 4','Display'],(k,s)=>{
    if(k<=5){
      const limit=Number(s.limit||5);
      let count=0,sum=0;
      const rows=nums.map((v,j)=>{
        const yes=v>=limit;
        if(yes&&j<k){count++;sum+=v;}
        return [j+1,v,...(j<k?[yes?'Yes':'No',hit(count,k===j+1),hit(sum,k===j+1)]:[blank,blank,blank])];
      });
      return pair(code(`Count ← 0\nTotal ← 0\nFOR I ← 1 TO 5\n    IF A[I] >= ${limit} THEN\n        Count ← Count + 1\n        Total ← Total + A[I]\n    ENDIF\nNEXT I`,k===0?[0,1]:nums[k-1]>=limit?[3,4,5]:3)+
        pick('limit',limit,{5:5,3:3,9:9},'At least'),
        table(['I','A[I]','Pass?','Count','Total'],rows)+
        ask(k===5?`${count} readings qualify. Their sum is ${sum}. Why do these quantities differ in meaning?`:`Count is ${count}. Total is ${sum}. Will ${nums[k]} pass? Predict both updates.`));
    }
    let best=null;
    const rows=maxData.map((v,i)=>{
      if(k>=7+i){
        if(i===0||v>maxData[best])best=i;
        return [hit(i+1,k===7+i),v,best+1,maxData[best]];
      }
      return [i+1,v,blank,blank];
    });
    return pair(code('Best ← 1\nFOR I ← 2 TO 4\n    IF A[I] > A[Best] THEN\n        Best ← I\n    ENDIF\nNEXT I\nOUTPUT Best, A[Best]',k===6?-1:k===7?0:k===11?6:best===k-7?[2,3]:2)+
      note('New task. Find the largest reading in A[1:4]. Best stores its index. Start with the first element because every value here is negative.'),
      table(['I','A[I]','Best','Largest'],rows)+screen(k===11?'3   -2':'')+
      ask(k===6?'Why would a starting maximum of 0 fail?':k<10?`What will Best hold after position ${k-5}?`:k===10?'What is the difference between Best and A[Best]?':'Index 3 contains −2. The maximum is a value in the array.'));
  });

  page('count-matches--conditions','Test both position and value',visits,(k,s)=>{
    const wrong=s.rule==='wrong';
    const check=wrong?'((I MOD 2 = 0) AND (A[I] = 3))\n       OR (A[I] = 5)':'(I MOD 2 = 0) AND\n       ((A[I] = 3) OR (A[I] = 5))';
    let count=0;
    const rows=nums.map((v,j)=>{
      const even=(j+1)%2===0,passed=(even&&(v===3||v===5))||(wrong&&v===5);
      if(j<k&&passed)count++;
      return [hit(j+1,j===k-1),v,...(j<k?[even?'Yes':'No',passed?'Yes':'No',hit(count,j===k-1)]:[blank,blank,blank])];
    });
    return pair(lead('Count even positions holding 3 or 5. MOD gives the remainder, so I MOD 2 = 0 tests the index.')+
      code(`Count ← 0\nFOR I ← 1 TO 5\n    IF ${check} THEN\n        Count ← Count + 1\n    ENDIF\nNEXT I`,!k?0:rows[k-1][3]==='Yes'?[2,3,4]:[2,3])+
      pick('rule',s.rule||'right',{right:'Group OR',wrong:'Move OR outside'},''),
      table(['I','A[I]','Even I?','Pass?','Count'],rows)+
      ask(k===5?wrong?'Index 3 slipped through. This version accepts 5 anywhere, giving 3 matches.':'Only positions 2 and 4 pass. Move OR outside. What will happen at position 3?':`Before visiting index ${k+1}, predict whether the IF condition holds.`));
  });
  page('count-matches--tie','First or last minimum?',['Predict','Set Best','Compare 2','Compare 3','Compare rules'],(k,s)=>{
    const last=s.test==='last',done=k>=3,op=last?'<=':'<';
    const best=k===0?null:k===1?1:last&&done?3:2;
    return pair(lead('A new array A[1:3] holds 8, 3, 3. Keep the index of the smallest value. Change the comparison to decide which tie survives.')+
      code(`Best ← 1\nFOR I ← 2 TO 3\n    IF A[I] ${op} A[Best] THEN\n        Best ← I\n    ENDIF\nNEXT I`,k===0||k===4?-1:k===1?0:k===2||last?[2,3]:2)+
      pick('test',s.test||'first',{first:'&lt;',last:'&lt;='},'Comparison'),
      cells([8,3,3],1,done?3:k,{[best]:'Best'})+
      (k===4?table(['Test','Final Best','Minimum'],[['&lt;',2,3],['&lt;=',3,3]]):big(k===0?'Best = ?':'Best = '+best))+
      ask(['Where must the search begin?','Is 3 smaller than the current minimum of 8?',`Will 3 ${esc(op)} 3 pass? Predict the final index.`,last?'Equality passed. What would a strict test keep?':'Equality failed. What if equality were allowed?','A strict test keeps the first minimum. Which rule keeps the last?'][k]));
  });
}
if(typeof module!=='undefined'&&module.exports)module.exports=registerFoundations;
else registerFoundations(window.S10);
