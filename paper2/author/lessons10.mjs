import {evidence} from './evidence.mjs';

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

export default function lessons({S,lab,task}){
  const walk=(suffix='')=>({walk:true,suffix});
  return [
    S(4,'Choosing a data type',walk(),
      walk('literals')),
    S(6,'Declarations and storage',walk(),
      walk('results'),
      walk('save')),
    S(8,'Records and fields',walk(),
      lab(8,'Use this larger booking record. Set Paid to TRUE. Now try setting Seats to 2.5. Which other fields changed?'),
      task(7),
      task(8)),
    S(10,'Array bounds and indices',walk(),
      walk('indirect'),
      lab(10,'This array starts at 1. Read index 2 and overwrite it with 30. Test the lower and upper bounds and one index beyond each.')),
    S(12,'Traverse an array',walk(),
      walk('flow'),
      lab(12,'Add the five values. Change the visit order to reverse and compare the final sum. Why can the sum alone never recover the original order?'),
      walk('lookup')),
    S(14,'Counting matches and finding a maximum',walk(),
      walk('conditions'),
      walk('tie'),
      task(14)),
    S(17,'Two-dimensional arrays',walk(),
      lab(16,'Scores holds one score per team per round. The outer loop picks a row (team). The inner loop visits each column (round) in that row.'),
      walk('bounds'),
      walk('matrix'),
      walk('row')),
    S(19,'Linear search',walk(),
      lab(19,'Predict the index for target 3. Try 9, then trace the final test. Why is Values[6] never read?'),
      walk('search'),
      walk('first')),
    S(22,'Bubble sort',walk(),
      walk('swap'),
      walk('flags'),
      lab(21,'Use paired rows. Stop after one pass. Check both runners with time 6. Why do they stay in the same relative order?'),
      walk('bubble')),
    S(24,'Text files and persistence',walk()),
    S(27,'Read, transform and write',walk(),
      lab(26,'Open for READ. Check EOF before each read, including the blank line and the check after Ben. Close the file. Compare APPEND and WRITE using Reset between trials.'),
      walk('record'),
      walk('files')),
    S(29,'Abstract data types',walk(),
      walk('active'),
      task(28,'check')),
    S(31,'Stack operations',walk(),
      lab(31,'Push A, then B. Pop three times. Predict Top and the returned value at each step. What happens on the third pop?'),
      walk('convention')),
    S(34,'Circular queues',walk(),
      lab(33,'Enqueue A to E. Dequeue twice. Before adding F, predict the next write index. Check Front, Rear and Count afterwards.'),
      task(34,'check')),
    S(37,'Linked lists',walk(),
      lab(36,'Use position 2. Change Ben to Dara with Update. Go Back and choose Insert instead. Compare the links, number of active nodes and position of Ben.'),
      walk('ends')),
    S(39,'Free lists and pointer updates',walk(),
      walk('empty'),
      lab(39,'Insert Dara at position 2. Trace both chains, then delete position 2. Which links return to their original values? Try deleting position 1.')),
    S(42,'Choose and combine structures',walk(),
      {paperTask:{prompt:'A stack contains A, B, C from bottom to top. A queue is empty. Both can hold three items. Trace the two loops. Give the queue order after loop 1 and the new stack top after loop 2.',
        code:'WHILE NOT StackEmpty()\n    Item ← Pop()\n    CALL Enqueue(Item)\nENDWHILE\nWHILE NOT QueueEmpty()\n    Item ← Dequeue()\n    CALL Push(Item)\nENDWHILE',
        answer:'Loop 1 removes C first. The queue from front to rear is C, B, A. Loop 2 pushes C, then B, then A. The stack from bottom to top is C, B, A. Its new top is A.'},title:'Transfer items between two structures'},
      lab(42,'If a seat is taken, add the new applicant to the queue. Reject repeat requests. Each change, including joining the queue, adds one undo entry. Cancellation seats the first in line. Request seat 2 for Chen, Jo, then Jo again. How many undo entries? Cancel seat 2, then undo. Who waits?'),
      walk('rear'))
  ];
}
