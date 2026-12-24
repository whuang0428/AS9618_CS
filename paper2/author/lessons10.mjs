import {evidence} from './evidence.mjs';
import models from '../labs/10/models.js';

// Render the same states as the editable experiments, with one decision per frame.
const pair=(a,b)=>`<div class="split s10-pair"><div>${a}</div><div>${b}</div></div>`;
const work=s=>`<pre class="s10-work">${s.replaceAll('&','&amp;').replaceAll('<','&lt;')}</pre>`;
const check=(title,answer)=>`<div class="feedback"><details class="answer"><summary>${title}</summary><div>${answer}</div></details></div>`;
const figure=(title,body,legend)=>`<figure class="exhibit"><figcaption>${title}</figcaption>${body}<small>${legend}</small></figure>`;
const panel=(title,html)=>({title,html});

function strip(data,first,active,labels={}){
  return `<div class="s10-strip">${data.map((v,i)=>`<div class="${active.includes(i)?'used':'unused'}"><small>${i+first}</small><b>${v??'·'}</b><em>${labels[i]||''}</em></div>`).join('')}</div>`;
}

function seatMap(){
  const cells=Array.from({length:12},(_,i)=>{
    const where=`${Math.floor(i/4)+1}, ${i%4+1}`;
    return `<button type="button" data-seat="${where}" aria-pressed="${i===6}" aria-label="Seat ${where}">${where}</button>`;
  });
  return pair(`Each cell holds a BOOLEAN. All seats start FALSE. Mark one seat TRUE to reserve it.${work('DECLARE Seats : ARRAY[1:3, 1:4] OF BOOLEAN')}
    <p>Find row 2, column 3. Predict what changes if you reverse the indices. Choose another seat to start a fresh example.</p>`,
    figure('Stage · front',`<div class="s10-seating">${cells.join('')}</div><output class="s10-location" aria-live="polite">Seats[2, 3] ← TRUE</output>`,'3 rows × 4 columns = 12 elements. Read the row first.'));
}

// Flowchart fragments have explicit branch labels and loop-back lines.
// Draw the second loop on its own so the reset at the join remains visible.
function flowPart(reverse){
  const start=reverse?5:1, test=reverse?'I ≥ 1':'I ≤ 5', io=reverse?'OUTPUT':'INPUT', op=reverse?'−':'+';
  const tip=reverse?'s10-output-tip':'s10-input-tip';
  const entry=reverse?'Continue from the input loop at connector A':'Start';
  const exit=reverse?'end':'follow connector A to the output loop';
  return `<figure class="drawing"><svg viewBox="0 0 460 384" role="img" aria-label="${entry}. Initialise I to ${start}. While ${test}, ${io} A[I] and change I by ${op} 1. On No, ${exit}.">
    <defs><marker id="${tip}" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path fill="#154c3e" d="M0 0L10 5L0 10Z"/></marker></defs>
    <g stroke="#154c3e" stroke-width="2.6" fill="#e2edda">
      ${reverse?'<circle cx="160" cy="27" r="21"/>':'<rect x="94" y="6" width="132" height="42" rx="21"/>'}
      <rect x="69" y="74" width="182" height="42"/>
      <path d="M160 146L264 188L160 230L56 188Z" fill="#f4e7b5"/>
      <path d="M62 258H278L258 302H42Z"/>
      <rect x="67" y="330" width="186" height="44"/>
      ${reverse?'<rect x="309" y="167" width="132" height="42" rx="21"/>':'<circle cx="375" cy="188" r="21"/>'}
    </g>
    <g stroke="#154c3e" stroke-width="2.6" fill="none" marker-end="url(#${tip})">
      <path d="M160 48V74"/><path d="M160 116V146"/>
      <path d="M160 230V258"/><path d="M160 302V330"/>
      <path d="M67 352H18V188H56"/><path d="M264 188H${reverse?309:354}"/>
    </g>
    <g text-anchor="middle" font-size="21" fill="#153b35">
      <text x="160" y="34">${reverse?'A':'START'}</text><text x="375" y="195">${reverse?'END':'A'}</text>
      ${reverse?'<text x="272" y="34" font-size="18">From input loop</text>':'<text x="375" y="236" font-size="18">To output loop</text>'}
      <text x="160" y="102">I ← ${start}</text><text x="160" y="195">${test}</text>
      <text x="198" y="251">Yes</text><text x="286" y="176">No</text>
      <text x="160" y="287">${io} A[I]</text><text x="160" y="359">I ← I ${op} 1</text>
    </g></svg><button class="enlarge">Enlarge loop ⤢</button></figure>`;
}

function transferLoops(){
  return {id:'booking-one-dimensional-choice--flow',title:'From FOR to a flowchart',panels:[false,true].map(reverse=>panel(
    reverse?'Second loop · output in reverse':'First loop · store each input',
    pair(reverse?`<p>The first loop leaves I at 6. Set it to 5 before reading the array. Visit one smaller index each time.</p>
      ${figure('Stored values',strip([8,3,5,3,1],1,[0,1,2,3,4],{4:'First'}),'What is printed before I reaches 0?')}${check('Check the output','1, 3, 5, 3, 8. The array has not changed.')}`:
      `<p>Draw one loop for input. Use a decision for the test. The return path must reach the test again after I changes.</p>
      ${figure('After two inputs',strip([8,3,null,null,null],1,[0,1],{2:'Next'}),'Predict the index after the fifth input.')}${check('Check the exit','I reaches 6. The test fails before any access to A[6].')}`,flowPart(reverse))))};
}

function stackPanels(){
  const empty=models.createStack(5), first=models.stackAction(empty,'push','A').state;
  const second=models.stackAction(first,'push','B').state, popped=models.stackAction(second,'pop').state;
  function view(state,title,text,code,tip){
    const stack=state.slots.map((v,i)=>`<div class="${i<=state.top?'used':'unused'}"><small>${i}</small><b>${v??'·'}</b><em>${i===state.top?'Top':i>state.top&&v?'Old value':''}</em></div>`).reverse().join('');
    return panel(title,pair(text+work(code),figure(`Top = ${state.top} · Count = ${state.top+1}`,`<div class="s10-column">${stack}</div>`,tip)));
  }
  return [
    view(first,'A stack · last in, first out (LIFO)','A stack adds and removes items at the top. Top is a pointer. It stores the index of the last occupied slot. An empty stack starts at −1 here.',
      'PUSH A\nTop ← 0\nStack[0] ← "A"','Where will a second push put B?'),
    view(second,'Push · check space before writing','This array has five slots, numbered 0 to 4. Refuse a push if Top is already 4. Otherwise increase Top before writing.',
      'Top ← Top + 1\nStack[Top] ← "B"','B arrived last. Which value must the next pop return?'),
    view(popped,'Pop · read before moving Top','If Top is −1, refuse the pop. Otherwise read the top value and decrease Top. The old B may remain in memory.',
      'Item ← Stack[Top]\nTop ← Top - 1\n// Item now holds "B"','Only A belongs to the stack. To replace it using stack operations, pop A and push its replacement.')
  ];
}
function queuePanels(){
  let before=models.createQueue(5,['X','Y','Z','A','B']);
  for(let i=0;i<3;i++)before=models.queueAction(before,'dequeue').state;
  const added=models.queueAction(before,'enqueue','C').state, served=models.queueAction(added,'dequeue').state;
  function view(state,title,text,code,tip){
    const order=models.queueIndices(state),labels={[state.front]:'Front',[state.rear]:'Rear'};
    return panel(title,pair(text+work(code),figure('Queue array · Count = '+state.count,
      strip(state.slots,0,order,labels)+`<p>Service order &nbsp; <b>${order.map(i=>state.slots[i]).join(', ')}</b></p>`,tip)));
  }
  return [
    view(before,'A queue · first in, first out (FIFO)','A queue serves the earliest arrival first. X, Y and Z have left. Front points to A, the next to leave. Here Rear points to B, the last arrival.',
      'Front = 3\nRear = 4\nCount = 2','The crossed-out slots are reusable. At which index can C join?'),
    view(added,'Enqueue · wrap around to index 0','If Count equals capacity, reject the insertion. Otherwise move Rear one place and store C. MOD gives the remainder after division, so (4 + 1) MOD 5 is 0.',
      'Rear ← (Rear + 1) MOD 5\nQueue[Rear] ← "C"\nCount ← Count + 1','Only the physical position wraps. Who is served next?'),
    view(served,'Dequeue · move Front','If Count is zero, do not remove anything. Otherwise read Front before moving it. A has left the queue.',
      'Item ← Queue[Front]\nFront ← (Front + 1) MOD 5\nCount ← Count - 1','If a separate edit is allowed, correct B to Bo at the front. The service order stays the same.')
  ];
}


function linkedPanels(withFree){
  const start=models.createLinked(), inserted=models.linkedAction(start,'insert',2,'Dara').state;
  const deleted=models.linkedAction(inserted,'delete',2).state;
  function nodes(s,marked=[]){
    const active=models.chain(s),free=models.chain(s,s.freeHead);
    const rows=s.slots.map(({data,next},i)=>`<tr class="${marked.includes(i)?'s10-marked':''}">
      <th scope="row">${i}</th><td>${active.includes(i)?data:'—'}</td>
      <td>${next}</td><td>${i===s.head?'Head':i===s.freeHead?'FreeHead':active.includes(i)?'Active':'Free'}</td>
    </tr>`).join('');
    const path=(list,label)=>`<div class="s10-chain"><b>${label}</b>${list.map(i=>`<span>${i}</span>`).join('')}<em>−1</em></div>`;
    return `<div class="s10-nodes"><table class="grid"><thead><tr><th>Index</th><th>Data</th><th>Next</th><th>List</th></tr></thead><tbody>${rows}</tbody></table>
      ${path(active,'Head')}${withFree?path(free,'FreeHead'):''}</div>`;
  }
  if(!withFree)return [
    panel('Linked lists · find the first node',pair(
      `<p>Each node stores data and a link to the next node. The link is an array index. Head tells us which node comes first.</p>
      ${work('Head = 2\nData[2] = "Asha"\nNext[2] = 0')}<p>Row 2 holds Asha. Who comes next? Follow Next until −1, the end marker.</p>`,nodes(start,[2]))),
    panel('Position and physical index',pair(
      `<p>Asha, Ben and Chen occupy slots 2, 0 and 4. The second item lives at index 0. To edit Ben’s name, change only that data field.</p>
      ${work('Data[0] ← "Bo"')}<p>To insert a new name you need an unused slot. FreeHead points to the first available one.</p>`,nodes(models.linkedAction(start,'update',2,'Bo').state,[0])))
  ];
  return [
    panel('Two chains share one array',pair(
      `<p>Head starts the active list. FreeHead starts a second list of unused slots. Both end at −1. A free slot may still contain old data.</p>
        ${work('Head = 2\nFreeHead = 1')}<p>Insert Dara after Asha. Which slot is available? Who should follow Dara?</p>`,nodes(start))),
    panel('Allocate before overwriting the link',pair(
      `<p>Check FreeHead first. If it is −1, there is no room. Otherwise save the free slot and its successor before writing the new node.</p>
        ${work('New ← FreeHead\nFreeHead ← Next[New]')}<p>Read the highlighted row before the change. New becomes 1 and FreeHead becomes 3.</p>`,nodes(start,[1]))),
    panel('Link the new node into the list',pair(
      `<p>First give Dara the link from Asha to Ben. Then make Asha point to Dara. The existing names stay in their slots.</p>
        ${work('Data[1] ← "Dara"\nNext[1] ← Next[2]\nNext[2] ← 1')}<p>Why would reversing the last two lines create a loop?</p>`,nodes(inserted,[1,2]))),
    panel('Remove Dara · table after deletion',pair(
      `<p>Before deletion, Next[1] was 0 (Ben). Copy it to Next[2] to link Asha to Ben. Only then reuse slot 1 for the free list.</p>
        ${work('Next[2] ← Next[1]\nNext[1] ← FreeHead\nFreeHead ← 1')}<p>If the first node leaves, update Head instead. In exam question E083 you can look back at the original arrows. In code, save any link you still need before overwriting it.</p>`,nodes(deleted,[1,2])))
  ];
}

// Give supplementary examples their own input data so a deep link works without the previous page.
export function refine(c){
  const group=n=>c.groups[n-1];
  // A syllabus objective can cover several structures. Keep each hint with its example.
  for(const n of [12,13,14])group(n).examTips=[evidence['S10.04'][1]];
  const [firstMatch,sortRows]=evidence['S10.06'];
  for(const n of [18,19])group(n).examTips=[firstMatch];
  for(const n of [20,21,22])group(n).examTips=[sortRows];
  const [queueOrder,stackOrder]=evidence['S10.09'];
  const [push,enqueue,insert,follow]=evidence['S10.10'];
  for(const n of [30,31])group(n).examTips=[stackOrder,push];
  for(const n of [32,33,34])group(n).examTips=[queueOrder,enqueue];
  for(const n of [35,36,37,39])group(n).examTips=[follow,insert];
  group(38).examTips=[push,enqueue];
  group(7).worked.setup='A booking record already stores Name, Seats and Paid. Add a field for a price per seat that can include cents.';
  group(9).worked.setup='Request[1:5] holds 8, 3, 5, 3, 1. Index is 4. Compare Request[Index - 1] with Request[Index] - 1.';
  group(9).worked.steps[1].table={headers:['Expression','Index used','Result'],rows:[['Request[Index - 1]',3,5],['Request[Index] - 1',4,'3 − 1 = 2']]};
  group(11).worked.setup='Read 8, 3, 5, 3, 1. One program outputs only the total. The other must later display the third value.';
  group(21).worked.setup='Sort [8, 3, 5, 1] into ascending order. Start Last at 4. After each pass reduce Last by 1 and stop if no swaps occurred.';
  group(21).worked.steps[0].table={headers:['Pass','Values after the pass','Last'],rows:[[1,'3, 5, 1, 8',3],[2,'3, 1, 5, 8',2],[3,'1, 3, 5, 8',1]]};
  group(21).worked.steps[0].body='Trace the shrinking region. Each pass fixes its largest remaining value at the right.';
  group(26).worked.setup='A file contains three lines. Reopen it in WRITE mode, write "Cy", close it, then count the lines in READ mode.';
  group(39).worked.setup='Before allocation, Head = 3 and FreeHead = 1. Active 3 → 0 → 2 → −1. Free 1 → 4 → −1. Insert Break after Workshop, then delete it.';
  for(const [i,links] of [[0,[2,4,-1,0,-1]],[1,[1,2,-1,0,-1]],[2,[2,4,-1,0,-1]]]){
    const caption=['Reserved 1 · FreeHead = 4','Active 3 → 0 → 1 → 2 · FreeHead = 4','Active 3 → 0 → 2 · FreeHead = 1'][i];
    group(39).worked.steps[i].table={caption,headers:['Slot','Data','Next'],rows:links.map((next,j)=>[j,['Workshop',['Reserved','Break','Free'][i],'Questions','Welcome','Free'][j],next])};
  }
  group(8).check.prompt='The record Booking has fields Name and Paid. Display its name, then set its payment state to TRUE.';
  group(25).check.prompt='Count starts at zero. A program reads one line and adds one to Count while NOT EOF holds. What does OUTPUT Count display for an empty file?';
  group(33).check.prompt='A circular queue uses indices 0 to 4. Front points to the next item to serve and Rear to the last arrival. Front = 4, Rear = 1, Count = 3. Which indices are active in queue order?';
  group(37).check.prompt='An empty list uses −1 as its null pointer. Insert its first node at index 4. What must Head and Next[4] become?';
  group(40).check.prompt='Occupied stores a seating grid. Bookings is a one-based array of records with a Name field. Write expressions for seat (Row, Seat) and the name of the second booking.';
  group(41).check.prompt='A stack holds A, B, C from bottom to top. Pop each item into an empty queue, then dequeue each item back onto the stack. Does the queue reverse its own arrivals? Explain.';
  const edit=(n,i,body,headers,rows,worked=false)=>{
    const step=(worked?group(n).worked:group(n)).steps[i-1];
    Object.assign(step,{body,table:{headers,rows}});
  };
  edit(4,5,'Visit is Monday, 4 January 2027. This task numbers Sunday as 1. Day of the month and weekday index answer different questions. Use the weekday index to select a name from an array in the same order.',
    ['Call','Result'],[['DAY(Visit)','4'],['MONTH(Visit)','1'],['YEAR(Visit)','2027'],['DAYINDEX(Visit)','2 · Monday']]);
  edit(18,4,'Search ascending IDs for 42. Stop at the first larger key only if all later keys must also be larger. In an unsorted register you may have to continue.',
    ['IDs','Read','Stop'],[['41, 42, 43','41, 42','Match'],['41, 43, 44','41, 43','Passed 42'],['41, 43, 42','41, 43, 42','Match']]);
  edit(18,5,'The shortcut Row ← ID − 40 assumes consecutive IDs starting at 41. Check the bounds and verify the ID before using an indexed result.',
    ['Find 43','Row 3 holds','Correct row'],[['41, 42, 43',43,3],['41, 43, 44',44,2]]);
  group(18).steps.push({
    title:'Extension · when a sorted list allows binary search',
    body:'Only if the task permits it, use the middle key of an ordered range. Here the keys are 4, 8, 11, 19, 25. Mid = (Low + High) DIV 2 uses the whole-number quotient. Discard the half that cannot contain the target.',
    table:{headers:['Target','Range','Mid','Decision'],rows:[
      [19,'1–5','3 · key 11','Low ← 4'],[19,'4–5','4 · key 19','Found at 4'],
      [17,'1–5','3 · key 11','Low ← 4'],[17,'4–5','4 · key 19','High ← 3. Empty range.']
    ]}
  });
  group(21).summary.model='For 1, 3, 5, 8, none of the three comparisons requires a swap. Stop after that complete pass.';
  group(22).check.prompt='Rows (speed, sensor) start as (40, 7) and (10, 3). After sorting only column 1, the first row becomes (10, 7). What was lost?';
  edit(23,4,'The text A03|12|Y is a stored record. Split at each separator and convert fields before calculating with them. A later program must use the same layout.',
    ['Saved text','Field','Restored value'],[['A03','ID','"A03"'],['12','Seats','12 · INTEGER'],['Y','Active','TRUE · BOOLEAN']]);
  edit(23,5,'Choose the format before writing. A separator must be excluded from field data unless an escaping rule is agreed.',
    ['Format','Example','Cost'],[['One field per line','A03 then 12','More reads'],['Fixed width','A030012','Padding'],['Separated','A03|12','Reserve |']]);
  edit(24,4,'New file format. Each line holds a four-digit customer ID and a booking count. Read the last ID and close the file before reopening for APPEND. Start at 0001 for an empty register. Create a missing file with WRITE.',
    ['Register line','ID','Bookings'],[['0097,1','0097',1],['0098,3','0098',3]]);
  edit(24,5,group(24).steps[4].body,
    ['Serial','File name'],[[3,'Desk-3.txt'],[4,'Desk-4.txt']]);
  edit(24,6,'Convert the serial number to text and add leading zeros until the suffix is three characters long. Open and close each new file separately.',
    ['Serial','Suffix','Full name'],[[9,'009','Hall.009'],[10,'010','Hall.010'],[98,'098','Hall.098']]);
  edit(24,7,'Return to the register. The last ID represents 98. Increment it for each new customer, show the ID and append a new line. New customers have no bookings yet. Close after both writes.',
    ['Action','Last line'],[['Before','0098,3'],['Append','0099,0'],['Append','0100,0']]);
  edit(25,4,'Keep the last three lines. After each read assign X ← Y, then Y ← Z, then Z ← Line. Reversing the order would copy the newest line into all three variables.',
    ['Read','X','Y','Z'],[['Start','""','""','""'],['A','""','""','A'],['B','""','A','B'],['C','A','B','C'],['D','B','C','D']]);
  edit(25,5,'For a group starting at line 4, skip three lines and read three. Check EOF before each read. The original three-line file ends too early. Try this longer file.',
    ['Lines','Values','Action'],[['1–3','A, B, C','Skip'],[4,'D','Keep'],[5,'E','Keep'],[6,'F','Keep']]);
  edit(25,6,'Now search sorted ticket codes for A15. Stop at a match, a larger code or EOF. Why can we skip the third line?',
    ['Line','Code','Action'],[[1,'A12','Continue'],[2,'A16','Stop'],[3,'A19','Unread']]);
  edit(26,4,'Insert key 4 into an ordered copy. Write it once before the first larger key, then copy that key too. If still missing at EOF, write 4 last. Close both files.',
    ['Read key','Write keys','Inserted'],[[2,2,'FALSE'],[5,'4 then 5','TRUE'],[8,8,'TRUE'],['EOF','—','TRUE']]);
  edit(26,5,'New file. Each record starts with a unique key from 1 to 50. Place each line in its numbered slot and add 4,Cy. Write occupied slots in order. Why would a huge range waste memory?',
    ['Input','Slot','Output order'],[['5,Bo',5,3],['2,Ada',2,1],['4,Cy',4,2]]);
  edit(26,6,'New fixed-width file. Replace RED with BLU only for ID A1. Copy each description from position 6 and keep every other line intact. How many records change?',
    ['ID (1–2)','Code (3–5)','Description','Write'],[['A1','RED','Bag','A1BLUBag'],['A2','RED','Hat','A2REDHat']]);
  edit(26,7,'Clean each note. TrimLeft(text) returns text without leading spaces. BeforeHash(text) returns everything before #, or all the text if there is no #. Write only non-empty results to a fresh file. Count kept and removed lines separately.',
    ['Line','TrimLeft','BeforeHash','Action'],[['"  #test"','#test','""','Remove'],['"  Jo#OK"','Jo#OK','Jo','Keep']]);
  edit(27,4,'Select only B rows. Every read advances the source line. Only a match advances the result count. To print the count first in one pass, store the matching rows.',
    ['Line','Room','Results so far'],[[1,'B',1],[2,'A',1],[3,'B',2]]);
  edit(27,5,'For sorted room codes, report the old group on a change. At EOF report the final group, unless the file was empty.',
    ['Read','Current group','Output'],[['A','A × 1','—'],['A','A × 2','—'],['C','C × 1','A, 2'],['EOF','—','C, 1']]);
  edit(27,6,'For interleaved hours, initialise counts at indices 0 to 23 to zero. Convert each hour to an integer index. At EOF print the non-zero counts in order.',
    ['Hour text','Count[8]','Count[9]'],[['08',1,0],['09',1,1],['08',2,1]]);
  edit(27,7,'Return to rooms. Start the report with the requested room B. Read ID, name and room on each line. Print a matching ID and name and increment Count. Always report the final count, even for no matches.',
    ['ID','Name','Room','Report'],[[12,'Jo','B','12 Jo'],[14,'Ali','A','—']]);
  edit(27,8,'Desk A sends each name to desk B through port 4. The file supplies the name. The program adds <, destination, sender and >. Call Send(message, port). At EOF close the file and send END as the final payload.',
    ['Payload','Message','Port'],[['Jo','<BAJo>',4],['Ali','<BAAli>',4],['END','<BAEND>',4]]);
  edit(27,9,'Receive and write data until the reserved marker arrives. Count only data characters. The marker closes the transfer and is never written.',
    ['Received','Lines saved','Characters'],[['Jo',1,2],['Ali',2,5],['END',2,5]]);
  edit(27,10,'A real line may say END. Prefix all data with D and remove exactly that first D when decoding. END alone is the control message.',
    ['Source','Sent','Receiver'],[['Blank','D','Save empty line'],['END','DEND','Save END'],['D','DD','Save D'],['No more lines','END','Stop']]);
  edit(31,4,'Now use Stack[1:8]. Top marks the last occupied cell. For this array, 0 is outside the lower bound. Check the stated convention before using Top.',
    ['State','Occupied cells','Top'],[['Empty','None',0],['After push','1',1],['Full','1–8',8]]);
  edit(31,5,'Cells 1 to 3 use a next-free pointer. Check Count before each operation. A full stack has SP = 4, outside the array. Decrease SP before a valid pop.',
    ['Operation','Cell used','SP after','Count'],[['Start','—',1,0],['Push A',1,2,1],['Push B',2,3,2],['Push C',3,4,3],['Pop C',3,3,2]]);
  edit(31,7,'A checked push can return a Boolean success flag. For a pop that returns a record, test Exists before using the returned Data.',
    ['Operation','Result','State'],[['Push when full','FALSE','Unchanged'],['Pop when empty','Exists = FALSE','Unchanged'],['Pop B','Exists = TRUE','B removed']]);
  edit(31,8,'The stack grows from address 20 to 26. Top = 23. Count 23 − 20 + 1 = 4 possible pops or 26 − 23 = 3 possible pushes. Which address becomes Top after one pop?',
    ['Address','Contents','State'],[['24–26','—','Free'],[23,'D','Top'],[22,'C','Active'],[21,'B','Active'],[20,'A','Bottom']]);
  edit(34,2,'An authorised edit changes B to Bo in cell 4. A dequeue then reads Bo, advances Front and reduces Count. Rear remains 1 throughout.',
    ['After','Order','Front','Count'],[['Start','B, C, D',4,3],['Edit','Bo, C, D',4,3],['Dequeue','C, D',0,2]],true);
  group(35).worked.setup='Head = 3. Read Data at each visited index, then follow Next. Stop at −1.';
  for(const i of [1,2])edit(35,i,group(35).worked.steps[i-1].body,
    ['Index','Data','Next'],[[0,'Workshop',2],[1,'Unused','−1'],[2,'Questions','−1'],[3,'Welcome',0]],true);
  edit(36,2,'After insertion, a rename would change Data at 0 only. Which links must stay fixed? Keep the original name for the next step.',
    ['Index','Data','Next'],[[3,'Welcome',0],[0,'Workshop',1],[1,'Break',2],[2,'Questions','−1']]);
  edit(36,3,'Bypass Break by copying Next[1] to Next[0]. Starting at Head = 3, check that Questions is still reachable. Release slot 1 for reuse.',
    ['Index','Before','After'],[[3,'Welcome → 0','Welcome → 0'],[0,'Workshop → 1','Workshop → 2'],[1,'Break → 2','Free'],[2,'Questions → −1','Questions → −1']]);
  edit(36,4,'Insert 7 in ascending order. Follow links from index 4. Stop before the first key greater than 7, keeping Previous one step behind Current. Link the new node to 3 before changing Next[1].',
    ['Previous','Current','Key','Action'],[['−1',4,2,'Move'],[4,1,5,'Move'],[1,3,9,'Stop']]);
  edit(38,2,'Now leave one free cell in each array, indexed 0 to 4. Push X by advancing Top and writing. For the queue, Front = 1. Advance Rear with wrap, write X, then increase Count.',
    ['Operation','Before','After'],[['Push','Top = 3','Top = 4, cell 4 holds X'],['Enqueue','Rear = 4, Count = 4','Rear = 0, Count = 5']]);
  edit(40,4,'New record format. Each booking has a text ID and a seat count. Group both fields in one record type. A single index selects the booking and the field name selects the fact.',
    ['Index','ID · STRING','Seats · INTEGER'],[[1,'B12',3],[2,'B15',1]]);
  edit(40,5,'An empty ID can mark an unused row if valid IDs are never empty. Alternatively store a single string per row. Split the fields and convert the count back to an integer before arithmetic.',
    ['ID','Seats','String'],[['B12',3,'B12|3'],['""',0,'Unused']]);
  edit(40,6,'The venue now uses a numeric ID and adds a name and room. Bookings holds records of this new type. Zero seats marks an unused row. For active rows, test Bookings[I].Seats >= Low AND Bookings[I].Seats <= High.',
    ['Field','Type','Bookings[1]'],[['Number','INTEGER',12],['Name','STRING','Jo'],['Room','STRING','B'],['Seats','INTEGER',3]]);
  edit(40,7,'Save one active record as 12|Jo|B|3. Reload all four fields into the same indexed record before moving on. Convert numeric fields before arithmetic.',
    ['Text','Field','Type'],[['12','Number','INTEGER'],['Jo','Name','STRING'],['B','Room','STRING'],['3','Seats','INTEGER']]);
  edit(41,5,'Stack cells 1 to 3 start with A, B, C. Top marks the last item. Queue cells 1 to 3 start empty. Rear marks the next free slot and wraps from 3 to 1. Stop when Top reaches 0.',
    ['Moved','Top','Rear','Queue'],[['—',3,1,'Empty'],['C',2,2,'C'],['B',1,3,'C, B'],['A',0,1,'C, B, A']]);
}

function lookup(){
  const flags=[true,false,true,true,false,true,false];
  const cells=flags.map((v,i)=>`<button type="button" data-score="${i}" aria-pressed="false" aria-label="Test score ${i} · ${v?'TRUE':'FALSE'}"><small>${i}</small><b>${v?'T':'F'}</b></button>`).join('');
  return {id:'booking-one-dimensional-choice--lookup',title:'Use a value as an index',html:pair(
    `<p>A game can award 0, 2, 3 or 5 points. Initialise every cell to FALSE, then set the four possible scores to TRUE. This makes a lookup table.</p>
    ${work('DECLARE Allowed : ARRAY[0:6] OF BOOLEAN\nDECLARE Score : INTEGER\n// Flags set as shown\nINPUT Score\nIF (Score >= 0) AND (Score <= 6) THEN\n    OUTPUT Allowed[Score]\nELSE\n    OUTPUT "Outside range"\nENDIF')}`,
    figure('Allowed · T = TRUE, F = FALSE',`<div class="s10-lookup">
      <div>${cells}</div>
      <p>Choose a score. Try 4, then 8. Can the program read both cells?</p>
      <button type="button" data-score="-1">Try −1</button>
      <button type="button" data-score="8">Try 8</button>
      <button type="button" data-score="reset">Reset</button>
      <output aria-live="polite">Pick a score to test.</output></div>`,
      'Check the range before indexing. A valid index may still hold FALSE.'))};
}

export default function lessons({S,table,note,compare,trace,lab,write,task,show}){
  return [
    S(4,'Choosing a data type',compare('Choose a type that fits every allowed value. A code can look like a number. What would happen to the first two digits of "0072" if you stored it as an integer?',
      ['Example','Type','Use'],['3','INTEGER','Count whole seats.'],['12.50','REAL','Calculate a price with a fractional part.'],["'C'",'CHAR','Store a single row letter.'],['"0072"','STRING','Keep the leading zeros in an ID.'],['FALSE','BOOLEAN','Record whether a ticket is paid for.'],['09/04/2027','DATE','9 April 2027 in dd/mm/yyyy. April has only 30 days.']),
      {id:'booking-number-types--literals',title:'Read the literal or evaluate the expression?',...compare(
        'A literal is a value written directly in code. Look at the quotes before doing any calculation. A negative count fits INTEGER, but the booking rules may still reject it.',
        ['Code','Type','Reason'],["'7'",'CHAR','Single quotes surround one character.'],['"7"','STRING','Double quotes enclose text, even one character.'],['6 / 2','REAL','Ordinary division gives a real result.'],['6 > 2','BOOLEAN','The comparison gives TRUE.'],['"6 > 2"','STRING','The expression inside the quotes is text.'],['"09/04/2027"','STRING','A quoted date is text.'])}),
    S(6,'Declarations and storage',trace('DECLARE gives a variable a name and a type. Assignment stores a value. To use a count after the program ends, save it in a file.',
      'DECLARE Seats : INTEGER\nSeats ← 3\nSeats ← Seats + 1\nOUTPUT Seats',table(['After line','Seats','Effect'],['1','—','No value assigned yet'],['2','3','Store the first value'],['3','4','Read 3, add 1, replace 3'],['4','4','Display 4'])),
      {id:'booking-declare-and-update--results',...trace('Copy keeps the old seat count. IsFree records whether the cost is zero. Which type can hold each result?',
        'DECLARE Seats, Copy : INTEGER\nDECLARE Price, Cost : REAL\nDECLARE IsFree : BOOLEAN\nSeats ← 3\nCopy ← Seats\nSeats ← Seats + 1\nPrice ← 2.50\nCost ← Seats * Price\nIsFree ← (Cost = 0)\nOUTPUT Copy, Seats',
        table(['Variable','Final value','Type'],['Seats',4,'INTEGER'],['Copy',3,'INTEGER'],['Cost','10.00','REAL'],['IsFree','FALSE','BOOLEAN']),'Which variables change?')},
      {id:'booking-declare-and-update--save',title:'What should still be available tomorrow?',html:pair(
        `<p>One variable keeps only the latest name. An array stores all three. Each position number is an index. Jo is at index 2.</p>
         ${figure('Names · working array',strip(['Mina','Jo','Sam'],1,[0,1,2]),'Names : ARRAY[1:3] OF STRING. Indices run from 1 to 3. What happens at shutdown?')}`,
        `<p>Writing each name to a file on secondary storage lets a later run recover it.</p>
         ${figure('Register.txt · saved lines','<div class="editor"><span>1</span>Mina<br><span>2</span>Jo<br><span>3</span>Sam</div>','OUTPUT displays a name. WRITEFILE saves it in the open file.')}`)}),
    S(8,'Records and fields',{panels:[
      trace('A record groups related fields under one name. TYPE defines their layout. A flag records whether a condition holds. Here Paid is TRUE if payment has arrived.',
        'TYPE BookingType\n    DECLARE Code : STRING\n    DECLARE Seats : INTEGER\n    DECLARE Paid : BOOLEAN\nENDTYPE',
        table(['Field','Example','Type'],['Code','"0072"','STRING'],['Seats','3','INTEGER'],['Paid','FALSE','BOOLEAN']),'Define a record type'),
      trace('DECLARE creates a record variable of this type. Use a dot to select one field. When payment arrives, which line changes Paid without touching the code or quantity?',
        'DECLARE Order : BookingType\nOrder.Code ← "0072"\nOrder.Seats ← 3\nOrder.Paid ← FALSE\nOrder.Paid ← TRUE',
        table(['Field','After line 4','After line 5'],['Order.Code','"0072"','"0072"'],['Order.Seats','3','3'],['Order.Paid','FALSE','TRUE']),'Store one booking'),
      trace('Continue with the paid order for 3 seats. Assigning a whole record copies each field’s current value. Changing Order later leaves the copy unchanged.',
        'DECLARE Saved : BookingType\nSaved ← Order\nOrder.Seats ← 4',
        table(['After','Order.Seats','Saved.Seats'],['Copy the order',3,3],['Change Order',4,3]),'Copy a record before editing it')
      ]},
      lab(8,'Use this larger booking record. Set Paid to TRUE. Now try setting Seats to 2.5. Which other fields changed?'),
      task(7),task(8)),
    S(10,'Array bounds and indices',{panels:[
      panel('One array · five positions',pair(
        `A one-dimensional (1D) array stores elements of the same type. One index selects a position. Both bounds count, so 7 − 3 + 1 gives five positions.
         ${work('DECLARE A : ARRAY[3:7] OF INTEGER\nOUTPUT A[4]')}`,
        figure('A · stored values',strip([8,3,5,3,1],3,[0,1,2,3,4],{1:'Read'}),'A[4] holds 3. Which other index holds the same value?'))),
      trace('A record selects a named field. An array selects a numbered position. The two orders below are already filled. Select the booking first and the field second.',
        'DECLARE Orders : ARRAY[1:2] OF BookingType\nOrders[2].Seats ← 4\nOUTPUT Orders[2].Code',
        table(['Index','Code','Seats','Paid'],['1','"0072"','3','TRUE'],['2','"0073"','4','FALSE']),'Select a record, then a field')
      ]},
      {id:'booking-array-elements--indirect',title:'Which element changes?',panels:[
        panel('Read an index from the array',pair(
          `Use a new array A[1:3] containing 3, 1, 2. I starts at 1. Read A[I] before changing I. Which value replaces I?${work('I ← 1\nI ← A[I]\nA[I] ← 9')}`,
          figure('Before reading A[I]',strip([3,1,2],1,[0,1,2],{0:'I = 1'}),'Predict which cell will receive 9.'))),
        panel('Recalculate the index before writing',pair(
          `A[1] gave 3. I now holds 3, so the final statement replaces A[3].${work('I ← 3\nA[3] ← 9')}`,
          figure('After the last assignment',strip([3,1,9],1,[0,1,2],{2:'I = 3'}),'A[1] is still 3. Only the selected element changes.')))
      ]},
      lab(10,'This array starts at 1. Read index 2 and overwrite it with 30. Test the lower and upper bounds and one index beyond each.')),
    S(12,'Traverse an array',trace('Traverse this 1D array by visiting each index in turn. Read five numbers once. To print them in reverse, start at the last index and reduce it by one each pass.',
      'FOR I ← 1 TO 5\n    INPUT A[I]\nNEXT I\nFOR I ← 5 TO 1 STEP -1\n    OUTPUT A[I]\nNEXT I',
      table(['Index','1','2','3','4','5'],['A[I]','8','3','5','3','1'],['Visit','5th','4th','3rd','2nd','1st'])),transferLoops(),
      lab(12,'Add the five values. Change the visit order to reverse and compare the final sum. Why can the sum alone never recover the original order?'),
      lookup()),
    S(14,'Counting matches and finding a maximum',{panels:[
      trace('For readings of at least five, count how many qualify and add their values. An item worth 8 adds one to Count and eight to Total.',
        'Count ← 0\nTotal ← 0\nFOR I ← 1 TO 5\n    IF A[I] >= 5 THEN\n        Count ← Count + 1\n        Total ← Total + A[I]\n    ENDIF\nNEXT I',
        table(['Value','Count','Total'],[8,1,8],[3,1,8],[5,2,13],[3,2,13],[1,2,13]),'Count items or add values?'),
      trace('Best holds a position in A[1:4]. Would A[0] exist? If we stored the largest value instead, why would an initial value of 0 fail for these readings?',
        'Best ← 1\nFOR I ← 2 TO 4\n    IF A[I] > A[Best] THEN\n        Best ← I\n    ENDIF\nNEXT I\nOUTPUT Best, A[Best]',
        table(['I','A[I]','Best index','Largest'],[1,'−4',1,'−4'],[2,'−8',1,'−4'],[3,'−2',3,'−2'],[4,'−6',3,'−2']),'Keep the index of the maximum')
      ]},
      {id:'booking-count-matches--conditions',...trace('MOD gives the remainder. I MOD 2 = 0 tests an even position. Put the two allowed values in one OR group so the position test applies to both.',
        'Count ← 0\nFOR I ← 1 TO 5\n    IF (I MOD 2 = 0) AND\n       ((A[I] = 3) OR (A[I] = 5)) THEN\n        Count ← Count + 1\n    ENDIF\nNEXT I',
        table(['I','A[I]','Even I?','Count'],[1,8,'No',0],[2,3,'Yes',1],[3,5,'No',1],[4,3,'Yes',2],[5,1,'No',2]),'Test the position and the value')},
      {id:'booking-count-matches--tie',...trace('For a minimum, reverse the comparison. Try the last 3. Is it smaller than the first 3? Which position would survive if you used <= instead?',
        'Best ← 1\nFOR I ← 2 TO 3\n    IF A[I] < A[Best] THEN\n        Best ← I\n    ENDIF\nNEXT I',
        table(['I','A[I]','Best with <','Best with <='],[1,8,1,1],[2,3,2,2],[3,3,2,3]),'First or last minimum?')},task(14)),
    S(17,'Two-dimensional arrays',{html:seatMap()},
      lab(16,'Scores holds one score per team per round. The outer loop picks a row (team). The inner loop visits each column (round) in that row.'),
      {id:'booking-two-dimensional-choice--bounds',...compare('Write one pair of bounds for each index. Count both endpoints of each range separately, then multiply the two counts.',
        ['Grid','Rows','Columns','Cells'],['Seats[1:3, 1:4]','3 − 1 + 1 = 3','4 − 1 + 1 = 4','12'],['Grid[0:1, 0:2]','1 − 0 + 1 = 2','2 − 0 + 1 = 3','6']),title:'Count cells from the bounds'},
      write('matrix'),
      {id:'booking-two-dimensional-choice--row',title:'Count rows or count cells?',panels:[
        trace('Count rows containing "Art" in either column. Read both cells before deciding. Two matches on the same row still add only one.',
          'Count ← 0\nFOR R ← 1 TO 3\n    IF (Choice[R, 1] = "Art") OR\n       (Choice[R, 2] = "Art") THEN\n        Count ← Count + 1\n    ENDIF\nNEXT R',
          table(['Row','Col 1','Col 2','Count'],[1,'Art','Art',1],[2,'PE','Music',1],[3,'Music','Art',2]),'One decision per row'),
        trace('New score grid. Find the mean of scores above 10 in each column. Start Sum and Count at zero for each column. What will column 2 output?',
          'FOR C ← 1 TO 2\n    Sum ← 0\n    Count ← 0\n    FOR R ← 1 TO 3\n        IF Scores[R, C] > 10 THEN\n            Sum ← Sum + Scores[R, C]\n            Count ← Count + 1\n        ENDIF\n    NEXT R\n    IF Count > 0 THEN\n        OUTPUT Sum / Count\n    ELSE\n        OUTPUT "No scores"\n    ENDIF\nNEXT C',
          table(['Row','Col 1','Col 2','Sum, Count for col 1'],[1,6,2,'0, 0'],[2,13,6,'13, 1'],[3,18,8,'31, 2'],['Mean','15.5','?','31 / 2']),'Choose the right denominator')
      ]}),
    S(19,'Linear search',note('Compare elements from index 1 until a match or the end. Return −1 for a miss. In unsorted data, a larger value cannot rule out a match later. Binary search needs sorted data so a middle value can rule out half the list.',
      show(18)),lab(19,'Predict the index for target 3. Try 9, then trace the final test. Why is Values[6] never read?'),write('search'),
      {id:'booking-linear-search-method--first',...trace('This FOR loop scans four cells. Found now stores the index, as Position did in WHILE. RETURN sends that index back. Which IF protects the first match? How many cells are read?',
        'Found ← -1\nFOR I ← 1 TO 4\n    IF A[I] = 3 THEN\n        IF Found = -1 THEN\n            Found ← I\n        ENDIF\n    ENDIF\nNEXT I\nRETURN Found',
        table(['I','A[I]','Found'],[1,8,'−1'],[2,3,2],[3,5,2],[4,3,2]),'Remembering a match or stopping early?')}),
    S(22,'Bubble sort',note('Start at the top and compare adjacent rows in order. Move the larger time down with its runner’s ID. Which two rows should swap first?',
      table(['Position','Time','Runner ID'],['1','6','A'],['2','2','B'],['3','6','C'],['4','1','D'])),
      {id:'booking-bubble-pass--swap',...trace('Save the original left value before copying the right one. Trace the temporary duplicate in the middle row. What would be lost without Temp?',
        'Temp ← A[1]\nA[1] ← A[2]\nA[2] ← Temp',
        table(['Line','A[1]','A[2]','Temp'],['Start',6,2,'—'],[1,6,2,6],[2,2,2,6],[3,2,6,6]),'How does one swap work?')},
      {id:'booking-bubble-pass--flags',...compare('CALL Rank() runs the sorting procedure. One pass compares rows 1–2, 2–3, then 3–4. Reset one flag per pass. Trace Swapped first. NoSwaps is an alternative. REPEAT checks UNTIL after the pass.',
        ['Event','Swapped','NoSwaps'],['Before comparisons','FALSE','TRUE'],['Any swap','TRUE','FALSE'],['An ordered pair','Keep current value','Keep current value'],['Stop after no swaps','UNTIL NOT Swapped','UNTIL NoSwaps']), title:'What does the flag mean?'},
      lab(21,'Use paired rows. Stop after one pass. Check both runners with time 6. Why do they stay in the same relative order?'),
      write('bubble')),
    S(24,'Text files and persistence',{panels:[
      compare('A file keeps data after a program ends. Start each example with an identical copy of Names.txt containing Ada and Bo on separate lines.',
        ['Open mode','Action','Stored lines after closing'],['READ','Read the first line into Name.','Ada, Bo'],['WRITE','Write Cy as one new line.','Cy'],['APPEND','Write Cy as one new line.','Ada, Bo, Cy']),
      trace('WRITE replaces old contents as soon as the file is opened. APPEND starts at the end. Both modes use WRITEFILE. What would be lost if we reopened the file for WRITE on each pass?',
        'OPENFILE "Names.txt" FOR APPEND\nWRITEFILE "Names.txt", "Cy"\nCLOSEFILE "Names.txt"',
        table(['Line','Before','After'],[1,'Ada','Ada'],[2,'Bo','Bo'],[3,'—','Cy']),'Add a line and keep the earlier names')
      ]}),
    S(27,'Read, transform and write',{panels:[
      panel('A blank line still counts', pair(
        `<p>EOF means end of file. EOF is TRUE when no more lines can be read. The middle line here contains an empty string.</p>
        ${check('How many reads are possible?','Three. The blank line is read as "". Ben comes after it.')}`,
        figure('Names.txt', '<div class="editor"><span>1</span>Asha<br><span>2</span><br><span>3</span>Ben</div>', 'The line numbers are guides. They are not part of the text.'))),
      trace('Test EOF before reading. READFILE replaces Name with the next line and advances the read position. An empty file skips the entire loop.',
        'DECLARE Name : STRING\nOPENFILE "Names.txt" FOR READ\nWHILE NOT EOF("Names.txt")\n    READFILE "Names.txt", Name\n    OUTPUT Name\nENDWHILE\nCLOSEFILE "Names.txt"',
        table(['Next line','EOF','Read into Name'],[1,'FALSE','"Asha"'],[2,'FALSE','""'],[3,'FALSE','"Ben"'],['None','TRUE','No read']),'Follow the file position'),
      {...compare('A sends each line of Names.txt to B, then the reserved message <END> at EOF. B writes a new copy. B cannot open A’s file to check EOF. A blocking receive waits for a message.',
        ['Received','Receiver action'],['Asha','Write the line.'],['Empty string','Write a blank line.'],['Ben','Write the line.'],['<END>','Close the file. Omit the marker.'],['Delay at any stage','Wait or retry after a timeout.']),title:'How does a receiver know when to stop?'}
      ]},lab(26,'Open for READ. Check EOF before each read, including the blank line and the check after Ben. Close the file. Compare APPEND and WRITE using Reset between trials.'),
      {id:'booking-file-read-eof--record',title:'One record, several lines',html:pair(
        `<p>Each booking occupies two lines. Use OUTPUT to preview one joined line on screen. To save it later use WRITEFILE. The &amp; operator joins strings. Reserve | for the separator.</p>
        ${figure('Bookings.txt','<div class="editor"><span>1</span>Mina<br><span>2</span>A3<br><span>3</span>Jo</div>','Jo has no seat code. Can we read another line?')}`,
        `<p>The file is open for reading. Run this body while NOT EOF("Bookings.txt"). Check again before the second read.</p>
        ${work('READFILE "Bookings.txt", Name\nIF NOT EOF("Bookings.txt") THEN\n    READFILE "Bookings.txt", Seat\n    OUTPUT Name & "|" & Seat\nELSE\n    OUTPUT "Missing seat"\nENDIF')}
        ${check('Check both passes','First pair gives Mina|A3. After reading Jo, EOF is TRUE. Report the missing seat without reading again.')}`)},
      write('files')),
    S(29,'Abstract data types',compare('An abstract data type (ADT) defines data and allowed operations. Each linked list node holds data and a link to the next node. In A → B, inserting C after A gives A → C → B. Try the separate actions below.',
      ['Structure','Add both','Remove one','Result'],['Stack','Push A, push B','Pop','B · newest first'],['Queue','Enqueue A, enqueue B','Dequeue','A · oldest first'],['Linked list','A → B','Here, remove the first node','A · B becomes first']),
      {id:'booking-adt-contract--active',title:'Stored values and active items',html:pair(
        `<p>A stack stores five letters. Its top pointer marks the last active item. Popping E, D and C changes the pointer but need not clear the cells.</p>
        ${check('How many items remain?','Two. B is the next item to leave. New items may reuse the other three cells.')}`,
        figure('Before · Top = 4',strip(['A','B','C','D','E'],0,[0,1,2,3,4],{4:'Top'})+'<p>After three pops</p>'+strip(['A','B','C','D','E'],0,[0,1],{1:'Top'}),'Crossed-out letters are old data. The capacity is still five.'))},
      task(28,'check')),
    S(31,'Stack operations',{panels:stackPanels()},
      lab(31,'Push A, then B. Pop three times. Predict Top and the returned value at each step. What happens on the third pop?'),
      {id:'booking-stack-behaviour--convention',...compare('The stack uses cells 1 to 3. A and B occupy 1 and 2. Both versions push C into cell 3. Which version must move its pointer before it can read C back?',
        ['Same stack','Top = last item','SP = next free'],['A, B','Top = 2','SP = 3'],['Push C','Increase to 3, then write.','Write, then increase to 4.'],['Full','Top = 3','SP = 4'],['Pop C','Read, then decrease to 2.','Decrease to 3, then read.'],['Empty after B and A leave','Top = 0','SP = 1']),title:'What does the stack pointer mark?'}),
    S(34,'Circular queues',{panels:queuePanels()},
      lab(33,'Enqueue A to E. Dequeue twice. Before adding F, predict the next write index. Check Front, Rear and Count afterwards.'),
      task(34,'check')),
    S(37,'Linked lists',{panels:linkedPanels(false)},
      lab(36,'Use position 2. Change Ben to Dara with Update. Go Back and choose Insert instead. Compare the links, number of active nodes and position of Ben.'),
      {id:'booking-linked-nodes--ends',title:'First, last or only node?',panels:[
        panel('Insert at the head',pair(`<p>Fresh list. Start at 2 (Asha) → 0 (Ben) → −1. Slot 1 holds Dara. Give Dara the old Head before changing Head itself.</p>${work('Next[1] ← Head\nHead ← 1')}`,
          figure('Follow indices from Head',strip(['Ben','Dara','Asha'],0,[0,1,2],{0:'Next −1',1:'Next 2',2:'Next 0'}),'Start at 1. Which node is now last?'))),
        trace('Reset to a one-node list, 2 → −1. Append the allocated node 4, then remove the head twice. Never read Data[−1].',
          'Next[4] ← -1\nNext[2] ← 4\n// Remove first node twice\nHead ← Next[Head]\nHead ← Next[Head]',
          table(['After','Head','Active order'],['Start',2,'2'],['Append',2,'2, 4'],['Remove',4,'4'],['Remove','−1','Empty']),'Append and remove the final item')
      ]}),
    S(39,'Free lists and pointer updates',{panels:linkedPanels(true)},
      {id:'booking-implementation-guards--empty',...trace('With slots 1 to 4, zero can mark the end. Initially all four nodes are free. Link each to the next and end the last link explicitly. Why would zero be unsafe with slots 0 to 3?',
        'Head ← 0\nFreeHead ← 1\nFOR I ← 1 TO 3\n    Next[I] ← I + 1\nNEXT I\nNext[4] ← 0',
        table(['Index','Next','Member'],[1,2,'First free'],[2,3,'Free'],[3,4,'Free'],[4,0,'Last free']),'Build the first free list')},
      lab(39,'Insert Dara at position 2. Trace both chains, then delete position 2. Which links return to their original values? Try deleting position 1.')),
    S(42,'Choose and combine structures',compare('Choose from the operation the system needs. If data moves between structures, write down the order after every removal.',
      ['Task','Choice','Reason'],['Find a seat','2D array','Row and column identify one place.'],['Wait for a seat','Queue','Serve the earliest request first.'],['Undo a change','Stack','Reverse the most recent action first.'],['Reorder events','Linked list','Redirect links to change the sequence.']),
      {paperTask:{prompt:'A stack contains A, B, C from bottom to top. A queue is empty. Both can hold three items. Trace the two loops. Give the queue order after loop 1 and the new stack top after loop 2.',
        code:'WHILE NOT StackEmpty()\n    Item ← Pop()\n    CALL Enqueue(Item)\nENDWHILE\nWHILE NOT QueueEmpty()\n    Item ← Dequeue()\n    CALL Push(Item)\nENDWHILE',
        answer:'Loop 1 removes C first. The queue from front to rear is C, B, A. Loop 2 pushes C, then B, then A. The stack from bottom to top is C, B, A. Its new top is A.'},title:'Transfer items between two structures'},
      lab(42,'If a seat is taken, add the new applicant to the queue. Reject repeat requests. Each change, including joining the queue, adds one undo entry. Cancellation seats the first in line. Request seat 2 for Chen, Jo, then Jo again. How many undo entries? Cancel seat 2, then undo. Who waits?'),
      {id:'booking-combine-indexed--rear',title:'Read the pointer convention',html:pair(
        `<p>A and B occupy slots 0 and 1. There is space for C. Two programs use the name Rear differently. Which line writes C?</p>
        ${figure('Same contents in both queues',strip(['A','B',null,null],0,[0,1]),'In both examples C belongs in slot 2.')}`,
        `<p>Rear points to the last item.</p>${work('Rear ← 1\nRear ← Rear + 1\nQueue[Rear] ← "C"')}<p>Rear points to the next free slot.</p>${work('Rear ← 2\nQueue[Rear] ← "C"\nRear ← Rear + 1')}`)})
  ];
}

