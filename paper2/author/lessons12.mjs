import {uploadRows,uploadDiagram} from './workshop12.mjs';

export default function lessons({S,lab,task}){
  const walk=(suffix='')=>({walk:true,suffix});
  return [
    S(4,'Program development life cycle',walk(),
      walk('design'),
      walk('coding'),
      walk('testing'),
      walk('maintenance'),
      walk('evidence'),
      walk('match'),
      {walk:true,id:'develop-waterfall'},
      {walk:true,id:'develop-iterations'},
      {walk:true,id:'develop-rad-choice'},
      walk('compare')),
    S(6,'Reading a structure chart',walk(),
      walk('headers')),
    S(8,'From a structure chart to pseudocode',walk(),
      walk('part2'),
      walk('orders'),
      lab(7,'Return to a single booking. Trace 3 seats at 12.50. Change receipt copies to 2. Which call repeats and which calculation runs only once?'),
      task(6),
      task(7)),
    S(10,'State-transition diagrams',walk(),
      lab(9,'Use submit, pay, pay, cancel. Predict the state after each event for 3 seats. Try 7 seats. Now test submit, cancel for 3 seats.'),
      walk('arrows'),
      task(10)),
    S(13,'Locate and correct an error',walk(),
      walk('watch'),
      lab(12,'Test 6 seats and retest the repair. Now choose Runtime and zero groups. Which expression cannot be evaluated?'),
      walk('repair')),
    S(16,'Testing before all modules are ready',walk(),
      walk('paths'),
      walk('stub'),
      lab(16,'Try TRUE and FALSE stubs with 0, 3, 6 and 7. Integration testing connects real modules. Switch to Real module and check the argument and the returned value.'),
      walk('connect')),
    S(18,'Choosing test data',walk(),
      walk('precision'),
      walk('stream'),
      task(18)),
    S(20,'Complete a test plan',walk(),
      lab(17,'For the default range 1–6, test 0 and 7 as invalid inputs. Compare both versions at 6. Then try 2–5 and predict the new neighbours.'),
      walk('scale')),
    S(22,'Alpha, beta and acceptance testing',walk(),
      task(22,'check')),
    S(24,'Types of maintenance',walk(),
      lab(23,'The limit rises from 6 to 8. Keep the request at 7 as you update the form, code and tests in stages. Which result is out of date? Then try 8.'),
      walk('cause')),
    S(26,'Amend a working program',walk(),
      task(25,'worked'),
      walk('patch'),
      task(26)),
    S(28,'Change a data format safely',walk(),
      walk('decode'),
      walk('join'))
  ];
}

export function refine(c){
  const group=name=>c.groups.find(g=>g.id==='develop-'+name);
  // State the inputs and rules even when the example is opened directly.
  group('module-control').worked.setup='Read two orders as (quantity, price, member) values. Try (3, 2.50, FALSE) and (2, 5.00, TRUE). Members pay 90% of the normal cost.';
  group('amend-interface').worked.setup='Read Limit, then Seats. The new call IsValid(Seats, Limit) must accept a positive quantity up to the supplied limit.';
  group('module-code').check.prompt='CalculateCharge returns Seats × Price. DisplayCharge must display the result once per order. What is displayed for Seats = 1 and Price = 0.00? Why must the call still run?';
  group('test-sequences').check.prompt='Sum all inputs before 99. For 3, 2, 4, 99 the expected result is 9 but the actual result is 4. Which statement may be in the wrong place? Give the shortest test for no data.';
  group('amend-baseline').check.prompt='The program must still total all seats and now also count bookings of at least three seats. Why would replacing Total ← Total + Seats with Total ← Total + 1 fail?';
  group('amend-count').check.prompt='Total counts all seats. GroupBookings counts requests for at least three seats. Both start at 0. Trace 3, 1, 1. How would resetting GroupBookings on each pass change the result?';
  const grid=(title,body,headers,...rows)=>({title,body,table:{headers,rows}});
  const explain=(name,map,...steps)=>{
    const g=group(name);
    g.steps=steps;
    g.stepMap={explain:map};
  };
  const example=(name,title,setup,first,second,conclusion)=>{
    group(name).worked={title,setup,steps:[first,second],conclusion};
  };
  explain('rad-choice',[1,1,2,2],
    grid('What fits inside two weeks?','A time box is a fixed development period. Agree a small working prototype that users can try within it.',
      ['When','Work','Evidence'],['Week 1','Reuse a booking form.','Staff try the picker.'],['Week 2','Change the picker.','Staff repeat the task.']),
    grid('Which work can run in parallel?','The deadline alone cannot tell you whether RAD will work. Ask who can try the prototype and which parts can be built separately.',
      ['Condition','Consequence'],['Agreed interfaces','A second team can build the report separately.'],['Staff unavailable','No prompt feedback on the new screen.'],['Modules ready','Test them together before release.']));
  group('state-events').check.prompt='Start in Draft with a valid request. Pay has no effect in Draft. Submit enters Pending and Cancel returns a Pending request to Draft. Trace Pay, Submit, Cancel. Give the state after each event.';
  group('state-guards').check={prompt:'A printer in Busy receives Start | Show wait and follows an arrow back to Busy. Identify the event, action and resulting state.',answer:'Start is the event. Showing the wait message is the action. The printer remains in Busy because this transition is a self-loop.'};
  const upload=group('state-guards').worked;
  upload.steps[0]=grid('Record every event','Read across each row. The guard on completion changes the path. Keep this table for your diagram.',
    ['Before','Event','After'],...uploadRows);
  upload.steps[1].table=upload.steps[0].table;
  upload.conclusionDiagram=uploadDiagram;

  explain('error-types',[1,1,1,2,2,3,4,4],
    grid('Match a failure to its cause','Use the earliest point where the program fails. Test a normal input after changing the failing case.',
      ['Evidence','Class','Correction'],['IF has no THEN','Syntax','Complete the header.'],['6 is wrongly refused','Logic','Include the limit.'],['Divide by zero','Run time','Guard the division.']),
    grid('Prevent a mistake or locate one?','A check can draw attention to a risk. It cannot decide what the user intended.',
      ['Technique','What it helps with'],['One named limit','Avoid conflicting copies of a value.'],['Indentation','Show which branch owns each statement.'],['Editor hint','Match arguments to parameters.'],['Breakpoint','Inspect values before use.']),
    {title:'Temporarily disable a line',body:'In a test copy, // makes the calculation a comment. The quoted version displays its text. Neither changes Total. Restore the corrected calculation before retesting.',
      code:'Total ← 4\n// Total ← Total + 1\nOUTPUT "Total ← Total + 1"\nOUTPUT Total'},
    grid('Find the first invalid operation','Check nested calls from the inside out. For an array, check both ends of each index range.',
      ['Given','Fault','Repair'],['Text "8"','"8" + 1','STR_TO_NUM("8") + 1'],['Columns 1 to 8','Read columns 0 to 7','Read 1 to 8.']));
  example('error-types','Investigate three reports','Bookings accept 1 to 6 seats. No bookings must produce "No data" instead of an average.',
    grid('Which type of fault occurred?','Use the evidence in each report independently.',
      ['Report','Evidence','Class'],['A','Translation stops at IF without THEN.','Syntax'],['B','6 seats are rejected.','Logic'],['C','Execution stops at division by zero.','Run time']),
    grid('Choose the first useful check','Choose a reproducible case for each report.',
      ['Report','Check'],['A','Read the whole IF block.'],['B','Inspect both comparisons for 6.'],['C','Watch the count before division.']),
    'Check the grammar, the failing decision or the operands according to the evidence.');
  explain('error-location',[1,1,1,2,2,2,3,4],
    grid('Which result first disagrees?','The specification includes 6. With Seats and Available both 6, trace the two tests separately.',
      ['Test','Observed','Required'],['Minimum','6 >= 1 → TRUE','6 >= 1 → TRUE'],['Maximum','6 < 6 → FALSE','6 <= 6 → TRUE'],['Combined','FALSE','TRUE']),
    grid('Pause before the suspect line','Set a breakpoint, step through one statement at a time and watch the values below. Fix the cause before repeating the test.',
      ['Symptom','Watch','Check'],['No progress','N on two visits','Is N updated?'],['Division fails','Denominator','Can it be 0?'],['Array failure','Index','Within bounds?']),
    {title:'Can the second test succeed?',body:'Any amount reaching the second test is at least 50. Try 12. It has already taken the first branch. Test the narrower range first if it needs its own rate.',
      code:'IF Amount < 50 THEN\n    Rate ← 5\nELSE\n    IF Amount < 20 THEN\n        Rate ← 2\n    ENDIF\nENDIF'},
    grid('Check the units','The rate 4 means four per hundred. A calculation can finish successfully while using the wrong unit.',
      ['Price','Calculation','Tax'],[30,'30 × 4',120],[30,'30 × 4 / 100','1.20']));
  group('error-location').summary.model='When the first branch handles every amount below 50, a later ELSE branch cannot receive an amount below 20.';
  example('error-location','Can any parcel reach the last branch?','A parcel number is a non-negative integer. Route it using Number MOD 3.',
    grid('List possible remainders','Predict what happens after 5. The pattern repeats every three numbers.',
      ['Number','0','1','2','3','4','5'],['Remainder','0','1','2','0','1','2']),
    {title:'Check every route',body:'The three labelled routes cover the entire set of possible remainders. No parcel reaches the review route.',
      code:'CASE OF Number MOD 3\n    0 : OUTPUT "A"\n    1 : OUTPUT "B"\n    2 : OUTPUT "C"\n    OTHERWISE : OUTPUT "Review"\nENDCASE'},
    'Establish the whole set of possible values before claiming a route is unreachable.');
  explain('manual-review',[1,1,1,1,2,3,4,5,6],
    {title:'Prepare for a walkthrough',body:'The author explains the code. Reviewers trace inputs 3, 2, 4. Total after each addition is 3, 2, 4. We expect 9 but get 4. Which line erases the earlier additions?',
      code:'FOR I ← 1 TO 3\n    Total ← 0\n    INPUT Seats\n    Total ← Total + Seats\nNEXT I\nOUTPUT Total'},
    grid('Record the old value before writing','Start with A = [2, 5, 4] and Total = 0. Add the current cell to Total. Store twice the new Total in that cell.',
      ['i','Old A[i]','Total','New A[i]'],[1,2,2,4],[2,5,7,14],[3,4,11,22]),
    grid('Keep the saved key during a shift','Insert B in order. D moves to the right before B fills the gap.',
      ['Step','Saved key','Array'],['Save','B','A D B'],['Shift','B','A D D'],['Insert','B','A B D']),
    grid('Leave unchanged values intact','A new loop visits 1, 3 and 5. Each CASE assignment updates the same variable, Colour. With no match at 3, Colour keeps its previous value.',
      ['Index','CASE action','Colour after this step'],[1,'Assign red','red'],[3,'No match','red'],[5,'Assign blue','blue']),
    grid('Read the next index before the write','A[1:2] starts as [2, 1]. Start at i = 1 and trace exactly two updates. Save A[i], add 3 to A[i], then use the saved value as the next index.',
      ['i','Saved','Updated array','Next i'],[1,2,'5, 1',2],[2,1,'5, 4',1]),
    grid('An index changes twice','A[1:3] starts as [2, 5, 4]. Double A[3], then move two places from 3 via 1 to 2. Subtract 1 before MOD and add 1 afterwards to keep indices in 1 to 3. Now read A[i].',
      ['Operation','i','A[2]','A[3]'],['Start',3,5,4],['Double A[i]',3,5,8],['Add 2 to i',5,5,8],['i ← ((i - 1) MOD 3) + 1',2,5,8]));
  explain('box-testing',[1,1,1,2],
    grid('Select tests using two sources','The two approaches can suggest the same input. Explain how you selected it and how you know the expected result.',
      ['Source','Approach','Case'],['Range 1 to 6','Black-box','6 must pass.'],['IF Paid','White-box','Try both Boolean values.'],['WHILE loop','White-box','Try zero, one and several passes.']),
    grid('Exercise two independent decisions','A large order adds 2. Premium seating adds 3. Can a test with both flags true expose a fault in the large-only case?',
      ['Large','Premium','Expected addition'],['No','No',0],['Yes','No',2],['No','Yes',3],['Yes','Yes',5]));

  const mass=group('test-sequences');
  mass.summary.model='For positive masses ending at 0, count items below 5 and those at least 5. The input 4, 5, 0 gives one in each group.';
  explain('test-sequences',[1,1,1,2,3,1,2],
    grid('Choose different paths','Count positive masses below 5 and masses of at least 5. Stop at 0. Every proposed sequence must end with the stop value.',
      ['Sequence','Purpose','Below 5','At least 5'],['0','No data',0,0],['4, 0','One light item',1,0],['5, 8, 0','Only heavier items',0,2]),
    grid('Could this reveal a reset?','A counter reset inside the loop can appear correct on a single item. Include several qualifying masses and one exception.',
      ['Sequence','Below 5','At least 5'],['4, 5, 0',1,1],['4, 4, 5, 0',2,1]),
    grid('Expose a poor starting minimum','In another routine, ignore words and stop at END. A minimum initialised to 999 can give a result that was never entered.',
      ['Input','Numbers','Expected minimum'],['1200, BLUE, 1100, END',2,1100],['BLUE, END',0,'No minimum']));
  example('test-sequences','Which entries are processed?','Count positive masses below 5 and masses of at least 5. Stop at 0. The queue contains 4, 5, 0, 3.',
    grid('Trace up to the marker','Only positive readings before 0 contribute. The final 3 is never read.',
      ['Input','Action','Below 5','At least 5'],[4,'Add to first',1,0],[5,'Add to second',1,1],[0,'Stop',1,1]),
    {title:'Choose a new behaviour',body:'Try 5, 5, 0. Both 5s belong in the second group. They test the inclusive threshold and repeated counting. The first group should stay at zero.'},
    'A complete test sequence has a purpose, the required terminator and a predicted result.');
  explain('test-record',[1,1,1,2,3],
    grid('Retain both versions of B06','B06 tests the upper booking limit of 6 seats. V1 is the original build. V2 is the corrected build. Use the same input and expected result for both.',
      ['Version','Expected','Actual','Result'],['V1','Accept','Reject','Fail'],['V2','Accept','Accept','Pass']),
    grid('Scale test · choose possible inputs','A separate plan tests a scale. It sends only whole grams from 5 to 50. The software accepts up to 25 g. Which readings can reach the software?',
      ['Candidate','Possible?','Expected'],['5.5 g','No','No reading'],['25 g','Yes','Accept'],['26 g','Yes','Reject']),
    grid('Code test · cover possible outputs','A third plan tests three-digit codes. Add the digits and take MOD 10 for the check digit. How do the ten inputs below cover all ten outputs while leaving many other codes untested?',
      ['Codes','Digit sums','Expected check digit'],['100 to 108','1 to 9','1 to 9 respectively'],['109','10','0']));
  group('alpha-beta').worked.steps[1]=grid('Reproduce the display fault','Place the complete booking reference on screen at both widths. Check it against the saved ID.',
    ['Width','Trial','After wrapping'],['320 px','Confirmed · B…','Confirmed\nB0173'],['1024 px','Confirmed · B0173','Confirmed · B0173']);
  explain('amend-count',[1,1,1,1,2],
    grid('Check both results','Count one booking per group of at least three. The total still includes every seat.',
      ['Seats','Total','Groups'],['3, 1, 1',5,1],['1, 1, 1',3,0],['3, 4, 6',13,3]),
    grid('Change a progress display','Another program must still import all 200 rows. Only the display changes. Updating every 50 rows gives 200 ÷ 50 = 4 updates. What changes if it updates every 10 rows?',
      ['Rows per update','Updates','Step size'],[50,4,'25%'],[10,20,'5%']));
  example('amend-count','One mark can count twice','A mark of at least 50 is a pass. At least 70 also earns a merit. Start both counts at zero.',
    {title:'Keep the two decisions independent',body:'An ELSE would prevent a merit from being counted in both groups.',
      code:'IF Mark >= 50 THEN\n    PassCount ← PassCount + 1\nENDIF\nIF Mark >= 70 THEN\n    MeritCount ← MeritCount + 1\nENDIF'},
    grid('Trace the four marks','Test the first qualifying value for each rule. Notice that 70 changes two counts.',
      ['Mark','Passes','Merits'],[49,0,0],[50,1,0],[69,2,0],[70,3,1]),
    'Use two independent tests when both results can change on the same input.');
  const api=group('amend-interface');
  explain('amend-interface',[1,1,1,1,2,2,3],
    {...api.steps[2],body:'Read the agreed limit first. Supply the quantity first in the function call. Match each argument to its role in the header.'},
    grid('Agree a message format','A sender transmits one line at a time. The receiver stops at END and treats a blank line as no reply. Both lines must now be valid data. What must each side change?',
      ['Risk','Change'],['An end marker occurs as data','Send a count or tag each line as data.'],['A blank could mean no reply','Use a separate status flag.'],['An endless wait','Return after a time limit so the caller can check for cancellation.']),
    grid('Read two lines starting at line 4','Skip three lines. Check EOF before every read, including skips. Return TRUE only after both requested lines are displayed.',
      ['File length','Skipped','Displayed','Result'],[2,'1–2','None','FALSE'],[4,'1–3','4','FALSE'],[5,'1–3','4, 5','TRUE']));
  api.worked.steps[0]=grid('Compare input order with call order','The first input sets Limit. The second sets Seats. The function requires Seats first.',
    ['Input','Call','Result'],['6, 6','IsValid(6, 6)','Accept'],['6, 7','IsValid(7, 6)','Reject'],['8, 7','IsValid(7, 8)','Accept'],['8, 9','IsValid(9, 8)','Reject']);
  explain('amend-record',[1,1,1,1,2,3,4,5,6],
    grid('Keep field boundaries','A comma can be part of a field. Store a two-digit length before each single-line text field, and test reading it back.',
      ['Text','Length','Stored'],['Empty','00','00'],['A,B','03','03A,B'],['99 letters','99','99 then all 99 letters']),
    grid('Restore the original types','For simple fields that cannot contain |, agree a field order and conversion rules. Decode the saved record A7|12|Y.',
      ['Field','Stored','Recovered'],['ID','A7','Text A7'],['Quantity','12','Integer 12'],['Active','Y','TRUE']),
    grid('Trace a file transformation','Here // always starts a comment. Remove leading spaces first, then the comment. Count and omit blank results.',
      ['Original','Trimmed','To write'],['  STOP//end','STOP//end','STOP'],['  //end','//end','Skip and count'],['GO','GO','GO']),
    grid('Fit a twelve-character title','If the text is too long, reserve three positions for dots. Keep whole words in the first nine. Here, use just the dots if no word fits.',
      ['Title','Displayed'],['Red sea','Red sea'],['Red sea sunset','Red sea...'],['International','...']),
    grid('Initialise a missing account file','New accounts begin at ID 100 with a zero balance. Preserve populated files and their allocation rules.',
      ['Before','Action'],['Missing','Create then write the first record.'],['Empty','Write the first record.'],['Has records','Allocate the next ID and append.']),
    grid('Choose fields for a hire reminder','Use only items still on loan. An item is overdue if its due date is before today. Which fields let the hire desk send a reminder?',
      ['Action','Data needed'],['Find overdue items','Due date or start date and hire duration'],['Send a reminder','Contact address'],['Identify the item','Equipment ID']));
}
