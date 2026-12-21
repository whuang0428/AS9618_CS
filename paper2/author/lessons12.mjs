import {cyclePages} from './lifecycle.mjs';
import {hierarchy,lamp,boxes,record,headers,arrows,uploadRows,uploadDiagram,watch,scale} from './workshop12.mjs';

export default function lessons({S,table,note,compare,trace,lab,write,task,graphic,show}){
  const chart=graphic('booking-structure.svg','Booking controller, its three direct calls and the values passed in each direction.');
  const plans=graphic('batch-orders.svg','ProcessBatch repeats ProcessOrder. CalculateCost chooses one of two functions.');
  const panels=(title,...steps)=>({title,panels:steps});
  return [
    S(4,'Program development life cycle',...cyclePages.slice(0,5),
      {id:'develop-booking-requirement--evidence',...compare('The cinema also wants reminders. Sort the evidence by what it tells you. Which stage decides what customers need? Which chooses the stored fields?',
        ['Evidence','Activity','Stage'],['Staff interviews','Agree when a reminder is needed.','Analysis'],
        ['File layout','Choose the contact field, type and length.','Design'],
        ['Mail routine','Write instructions using a mail library.','Coding'],
        ['Test log','Compare the actual message with the expected one.','Testing'],
        ['New mail service','Adapt the released program and retest it.','Maintenance']),title:'What did the team produce?'},
      ...cyclePages.slice(5)),
    S(6,'Reading a structure chart',panels('Reading a structure chart',
      {title:'Who calls each module?',html:hierarchy},
      note('Follow the arrow beside each connection. The arrowhead points to the module receiving that value. A filled circle marks control information that can select a path.',
        graphic('structure-couples.svg','Data couple, control couple and two-way reference parameter.'),'Read the symbols beside the line'),
      note('Three seats cost 12.50 each. Find the two inputs, follow the 37.50 result back to the controller, then find the only child that needs that result.',
        chart,'Follow one booking through the chart')),
      {id:'develop-module-responsibilities--headers',...panels('Turn headers into a chart',
        {title:'Draw the missing transfers',html:headers(false)},
        {title:'Check the direction before the symbol',html:headers(true)})}),
    S(8,'From a structure chart to pseudocode',
      trace('ReadBooking fills two variables by reference. The function returns a total. The controller uses the result as the argument to DisplayCharge.',
        'CALL ReadBooking(Seats, Price)\nTotal ← CalculateCharge(Seats, Price)\nCALL DisplayCharge(Total)',chart),
      note('The loop mark means a call repeats. The diamond marks a choice. For two orders, one member and one non-member, how often will ProcessOrder, MemberCost and StandardCost run?',
        plans,'Selection and iteration on a structure chart'),
      {id:'develop-module-code--orders',...trace('The loop belongs to ProcessBatch. The membership test belongs to CalculateCost, inside the work for one order. Check zero orders as well.',
        'IF OrderCount > 0 THEN\n    FOR I ← 1 TO OrderCount\n        CALL ProcessOrder()\n    NEXT I\nELSE\n    OUTPUT "No orders"\nENDIF',
        table(['Calls','Two orders','Zero'],['ProcessOrder','2','0'],['MemberCost','1','0'],['StandardCost','1','0']),'Check which module repeats')},
      lab(7,'Return to a single booking. Trace 3 seats at 12.50. Change receipt copies to 2. Which call repeats and which calculation runs only once?'),
      task(6),task(7)),
    S(10,'State-transition diagrams',
      panels('State-transition diagrams',
        {title:'When does the state change?',html:lamp},
        note('Like Press, submit is an event. Like On, Pending is a state. A customer submits a Draft booking. If the condition (guard) [Valid] is true, the booking enters Pending to await payment. Paying confirms it. Where does an invalid request go?',
          graphic('booking-states.svg','Booking states, event labels and conditional transitions.'),'Choose a path from the current state'),
        {...compare('Some transitions also perform actions. Read the source state first, then the event and guard. Write the output separately from the destination state.',
          ['Current state','Event and guard','Action','Next state'],
          ['Draft','Submit [valid]','Show price','Pending'],['Draft','Submit [invalid]','Show warning','Draft'],['Pending','Pay','Issue ticket','Confirmed']),
          title:'A self-loop can still display a message'}),
      lab(9,'Use submit, pay, pay, cancel. Predict the state after each event for 3 seats. Try 7 seats. Now test submit, cancel for 3 seats.'),
      {id:'develop-state-events--arrows',title:'From a table to a state diagram',html:arrows},
      task(10)),
    S(13,'Locate and correct an error',
      panels('Locate and correct an error',
        {...compare('Start with what the program does. Does translation stop? Does execution fail? Or does the program finish with the wrong result?',
          ['Evidence','Class','One example'],['Breaks a language rule','Syntax','An IF is missing THEN.'],['Invalid operation during execution','Run-time','A calculation divides by zero.'],['Runs but breaks a requirement','Logic','A valid request is rejected.']),title:'What failed, and when?'},
        trace('Marks has three cells, numbered 1, 2 and 3. The programmer wants to store three scores. Locate the first operation that cannot work.',
          'DECLARE Marks : ARRAY[1:3] OF INTEGER\nFOR I ← 0 TO 2\n    INPUT Marks[I]\nNEXT I',
          table(['First pass','Index','Valid?'],['Original','0','No'],['FOR I ← 1 TO 3','1','Yes']),'Locate the first failing statement'),
        trace('The first branch already includes 6. The nested IF can run only when Seats exceeds 6. Can its condition ever be true? Give one change that preserves the exact-fit message.',
          'IF Seats <= 6 THEN\n    OUTPUT "Fits"\nELSE\n    IF Seats = 6 THEN\n        OUTPUT "Exact fit"\n    ENDIF\nENDIF',
          table(['Seats','Outer test','Inner test'],['5','TRUE','Skipped'],['6','TRUE','Skipped'],['7','FALSE','FALSE']),'Find an unreachable branch')),
      {id:'develop-error-types--watch',title:'Watch a loop at a breakpoint',html:watch},
      lab(12,'Test 6 seats and retest the repair. Now choose Runtime and zero groups. Which expression cannot be evaluated?'),
      {id:'develop-error-types--repair',...panels('Check a proposed repair',
        trace('Check three separate programs for type, empty input and precision. First convert the text "8" before adding. A comma separates OUTPUT items of different types. The & operator joins text.',
          'DECLARE N : INTEGER\nN ← STR_TO_NUM("8") + 1\nOUTPUT "Next ", N\nOUTPUT "Next " & NUM_TO_STR(N)',
          table(['Expression','Result'],['"8"','Text'],['STR_TO_NUM("8")','Number 8'],['8 + 1','Number 9']),'Check the types before combining values'),
        trace('An averaging program sums valid scores in Total and counts them in Count. With no scores, show "No data" to avoid division by zero. Retest both cases. If a previously working case now fails, that is a regression.',
          'IF Count = 0 THEN\n    OUTPUT "No data"\nELSE\n    OUTPUT Total / Count\nENDIF',
          table(['Total','Count','Expected'],[0,0,'No data'],[15,3,5]),'Protect the working path'),
        {...compare('A calculation gives 2.9999999 instead of 3. Floating-point values can be approximate. A correct test follows the precision in the requirement.',
          ['Requirement','How to compare','Outcome'],['Exactly 3','2.9999999 = 3','Fail'],['Two decimal places','Round both to 2 places','3.00 = 3.00'],['Tolerance of 0.001','Absolute difference ≤ 0.001','Pass']),title:'When is a near match acceptable?'})}),
    S(16,'Testing before all modules are ready',
      panels('Dry runs and walkthroughs',
        trace('Dry-run this program by hand. It should report the total for 2 and 3 seats. Record the values after each assignment. Where is the first booking lost?',
          'FOR I ← 1 TO 2\n    Total ← 0\n    INPUT Seats\n    Total ← Total + Seats\nNEXT I\nOUTPUT Total',
          table(['I','After reset','Seats','After addition'],['1','0','2','2'],['2','0','3','3']),'Dry run · find the first wrong value'),
        trace('In a walkthrough, the author explains the algorithm to reviewers. Ask why Total starts at zero and how often that line should run. Compare the second pass after the change.',
          'Total ← 0\nFOR I ← 1 TO 2\n    INPUT Seats\n    Total ← Total + Seats\nNEXT I\nOUTPUT Total',
          table(['I','Before addition','After addition'],['1','0','2'],['2','2','5']),'Walkthrough · question the reset')),
      {id:'develop-manual-review--paths',title:'Black-box and white-box testing',html:boxes},
      {id:'develop-manual-review--stub',...trace('A stub temporarily replaces an unfinished module. Keep the same interface and return a controlled value to test the caller. Which branch is impossible with this stub?',
        'FUNCTION ValidSeats(N : INTEGER) RETURNS BOOLEAN\n    RETURN TRUE\nENDFUNCTION\nIF ValidSeats(Seats) THEN\n    OUTPUT "Accepted"\nELSE\n    OUTPUT "Rejected"\nENDIF',
        table(['Seats','Required','Stub'],[0,'Rejected','Accepted'],[3,'Accepted','Accepted']),'Test the caller with a stub')},
      lab(16,'Try TRUE and FALSE stubs with 0, 3, 6 and 7. Integration testing connects real modules. Switch to Real module and check the argument and the returned value.'),
      {id:'develop-manual-review--connect',...trace('Integration testing checks how modules work together. Two modules can work in isolation yet fail together. The price per item is 5 and the discount is 1. Check the order of the arguments.',
        'FUNCTION Net(Price : REAL,\n             Discount : REAL) RETURNS REAL\n    RETURN Price - Discount\nENDFUNCTION\nOUTPUT Net(1, 5)',
        table(['Call','Price','Discount','Result'],['Net(1, 5)',1,5,-4],['Net(5, 1)',5,1,4]),'When two working modules fail together')}),
    S(18,'Choosing test data',
      compare('An integer from 1 to 6 is allowed. Contrast the valid extremes with the first invalid values. Give a specific input and the exact outcome.',
        ['Purpose','Value','Expected outcome'],['Normal','3','Accept'],['Extreme · valid endpoints','1 and 6','Accept both'],['Abnormal · just outside','0 and 7','Reject both'],['Invalid type if allowed by the input','"six"','Reject before the integer check']),
      {id:'develop-test-data--precision',...compare('Boundary tests use values at and just beside a limit. Look at the input precision. A length rule counts characters, even when all of them are digits.',
        ['Minimum','Just below · reject','At limit · accept','Just above · accept'],['1 whole seat','0','1','2'],['−5.0 °C (0.1 °C steps)','−5.1','−5.0','−4.9'],['2 characters','"7"','"07"','"007"']),title:'How close is the next possible input?'},
      {id:'develop-test-data--stream',...trace('A test of a loop needs a complete input sequence. This loop counts values below 5. The terminator is 0. What if the first input is 0?',
        'Count ← 0\nINPUT N\nWHILE N <> 0\n    IF N < 5 THEN\n        Count ← Count + 1\n    ENDIF\n    INPUT N\nENDWHILE\nOUTPUT Count',
        table(['Sequence','Path','Count'],['0','No data',0],['5, 9, 0','Never update',0],['4, 5, 2, 0','Both paths',2]),'Design a complete test sequence')},
      task(18)),
    S(20,'Complete a test plan',
      panels('Complete a test plan',
        {...compare('A test strategy sets priorities, methods and responsibilities. The customer must never lose a confirmed seat. Decide what to test before accepting the new release.',
          ['What to check','Method','Who'],['Quantity limits','Black-box tests at each limit','Tester'],['Payment and reservation','Integration tests with successful and failed payments','Development team'],['Meets the agreed rules','Acceptance tests against the specification','Customer']),title:'Plan the testing work'},
        {...compare('A test plan records individual cases. The booking rule accepts 1 to 6. Predict results before the run. Keep the failed case and rerun it after the change.',
          ['Version','Input','Expected','Actual','Outcome'],['1','3','Accept','Accept','Pass'],['1','6','Accept','Reject','Fail'],['2','6','Accept','Accept','Pass'],['2','7','Reject','Not run','Pending']),title:'Record a test and its retest'},
        {...compare('A new test plan checks two-digit collection codes. Add the digits and take MOD 3 to get the check digit. Try 12, 15 and 18 first. Could a program that always returns 0 pass? Compare the second set.',
          ['Codes','Digit sums','Expected check digits'],['12, 15, 18','3, 6, 9','0, 0, 0'],['12, 13, 14','3, 4, 5','0, 1, 2']),title:'Which set tests every possible remainder?'}),
      lab(17,'The tester can enter 0 and 7 although both are invalid bookings. Test the faulty and corrected upper limits. Now change the permitted range to 2–5 and predict the new neighbours.'),
      {id:'develop-test-strategy--scale',title:'Which inputs can the device send?',html:scale}),
    S(22,'Alpha, beta and acceptance testing',
      compare('The same booking app reaches three groups. Identify who is testing it, where they test it and the decision they make.',
        ['Stage','Who and where','Purpose'],['Alpha','Testers at the development site','Reproduce problems under controlled conditions.'],['Beta','Selected external users at their own cinemas','Report real-use issues for developers to fix.'],['Acceptance','The customer checking the delivered app','Decide whether the agreed requirements are met.']),
      task(22,'check')),
    S(24,'Types of maintenance',
      compare('After release, classify a change by the reason for it. Keep the ticket printer as the example in all three cases.',
        ['Type','Reason','Example'],['Corrective','Fix an existing fault','The printed price is wrong. Repair the calculation.'],['Adaptive','Respond to a changed environment','The replacement printer requires a different driver.'],['Perfective','Improve a working system','Print a batch of tickets more quickly.']),
      lab(23,'The limit rises from 6 to 8. Keep the request at 7 as you update the form, code and tests in stages. Which result is out of date? Then try 8.'),
      {id:'develop-maintenance-need--cause',...compare('A receipt must charge 8% tax. The programmer changes the same line in both cases. Explain the classification using what was true before the change.',
        ['Previous agreement','Old line','Why change?','Type'],['8% was already required','Tax ← Fee * 0.05','The original calculation was wrong.','Corrective'],['5% was correct until a law changed','Tax ← Fee * 0.05','The software must now comply with the new rate.','Adaptive']),title:'What triggered the change?'}),
    S(26,'Amend a working program',note('Each number is one booking. The cinema already totals all seats. It also wants a count of bookings for at least three seats. Which bookings count as groups? Predict both outputs.',show(26)),
      task(25,'worked'),write('patch'),task(26)),
    S(28,'Change a data format safely',
      panels('Change an interface and its callers',
        trace('The old call Fits(7) used a fixed limit of 6. With a limit of 8, the caller now writes Fits(7, 8). Which argument is the quantity? Choose a test that detects a body still using 6.',
          'FUNCTION Fits(Qty : INTEGER, Limit : INTEGER) RETURNS BOOLEAN\n    RETURN (Qty >= 1) AND (Qty <= Limit)\nENDFUNCTION\nOUTPUT Fits(7, 8)',
          table(['Call','Result'],['Fits(7, 6)','FALSE'],['Fits(7, 8)','TRUE'],['Fits(8, 7)','FALSE']),'Update the header, body and calls'),
        {...compare('A function and its caller agree on argument order. A file writer and reader must agree on field boundaries. Save two names, "A,B" and "Li". How can the reader recover both?',
          ['Stored text','How to read it','Risk'],['A,B,Li','Split at commas','Which comma is part of a name?'],['03A,B02Li','Read two length digits before each field','Old readers must be updated.']),title:'Agree how to find each field'}),
      {id:'develop-amend-interface--decode',title:'Read two fields from one record',html:record},
      {id:'develop-amend-interface--join',...compare('A stock file already contains an ID and a shelf code. Neither can contain |. Add two notes that can contain any printable character. How does the reader find the first length?',
        ['Part','Stored text','Reader action'],['Old fields','K2|A9','Read the ID and shelf code.'],['New boundary','|','Stop reading the shelf code here.'],['Note 1','03X|Y','Read 03 then take X|Y.'],['Note 2','00','Read 00 and take no characters.'],['Full new line','K2|A9|03X|Y00','Recover K2, A9, X|Y and an empty string.']),title:'Join the new fields to an existing record'})
  ];
}

// Keep the source-step correspondence when several prose screens become one trace.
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
