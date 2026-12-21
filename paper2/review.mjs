// Review stays a separate lesson. Its original questions and checks are registered in s93.
const table = (headers, rows) => ({headers, rows});
const step = (title, body, extra) => ({title, body, ...extra});
const summary = (title,rows,model,transfer,answer) => ({title,rows,model,transfer,answer});
const counts = table(['Weight / kg','At least 2?','At most 5?','Accepted'],[
  ['1.9','No','Yes','0'],['2.0','Yes','Yes','1'],['5.0','Yes','Yes','2'],['5.1','Yes','No','2']]);
const sequence = [8,3,5,3,1];
const trace = table(['Hours read','Return value','Total before','Total after'],[
  [2,6,0,6],[1,3,6,9],[0,'No call',9,9]]);
const patches = table(['Seats','Old rule 1–6','New rule 1–8','What this tests'],[
  [0,'Reject','Reject','Lower guard'],[6,'Accept','Accept','Existing user'],[7,'Reject','Accept','New range'],[8,'Reject','Accept','New limit'],[9,'Reject','Reject','First too large']]);
const data = [
  {
    question:'Which parcels count?',
    observe:'A conveyor reports four masses in kilograms. A counter must accept masses from 2 to 5 inclusive. Sketch a decision for one parcel before you add a loop.',
    stimulus:{title:'Scale readings / kg',items:['1.9','2.0','5.0','5.1']},
    prerequisite:step('Identify the output','Count parcels, not kilograms. A mass may be fractional. A count is a whole number.'),
    steps:[step('Decide what to keep','The parcel label and route do not affect this decision. Keep the current mass, a count and the position in the input stream.',{table:table(['Identifier','Type','Purpose'],[['Weight','REAL','Current mass in kg'],['Accepted','INTEGER','Number in range'],['Index','INTEGER','Reading number']])}),
      step('Use both comparisons','A parcel must pass both tests. Try 1.9 against OR. Although too light, it satisfies the upper test. AND rules it out.',{code:'(Weight >= 2.0) AND (Weight <= 5.0)'})],
    solution:[step('Put the counter outside the loop','Start at zero once. Only the increment belongs inside the decision.'),step('Trace the endpoints','At 5.0 the count becomes 2. Reading the final parcel leaves that count unchanged.',{table:counts})],
    summary:summary('Model a counting algorithm',[['State','Declare a counter and initialise it once before the loop.'],['Decision','Translate both boundaries and test the values on each side.'],['Output','Display the completed count after the last input.']],
      'Test (Weight >= 2) AND (Weight <= 5). From count 0, skip 1.9, count 2.0 and 5.0, then skip 5.1. Final count: 2.',
      'Draw a flowchart to read three temperatures and count those strictly outside 15 to 25 inclusive. Check it on 15, 26, 25.',
      'Start with Count and I at 0. While I < 3, read T. If T < 15 OR T > 25, increment Count. Rejoin both paths, increment I and return to the loop test. Output Count and stop after three readings. Output 1.')
  },
  {
    question:'Can the booking desk recover the original order?',
    observe:'A request number can occur twice. Locate the first 3. Then sort a copy in ascending order. What would be lost if the only list were overwritten?',
    stimulus:{title:'Request[1:5]',table:table(['Index',1,2,3,4,5],[['Value',...sequence]])},
    prerequisite:step('Distinguish position from content','The index is a location. The integer stored there is a seat request.'),
    steps:[step('Read until the first match','Compare positions 1 and 2. Stop at 2. The same value occurs at position 4 but the first match is already known.',{table:table(['Index','Value','Action'],[[1,8,'Continue'],[2,3,'Return 2']])}),
      step('Keep the original sequence','Copy each value to a second array before sorting. If a request has an owner ID, move the whole pair at every swap.',{table:table(['Array',1,2,3,4,5],[['Original',...sequence],['Sorted',1,3,3,5,8]])})],
    solution:[step('Trace one full pass','Compare adjacent values from left to right. The largest moves to the last position. Sort a copy to keep the original order. The sorted values alone cannot restore it.',{table:table(['Swap','1','2','3','4','5'],[['Start',...sequence],['1, 2',3,8,5,3,1],['2, 3',3,5,8,3,1],['3, 4',3,5,3,8,1],['4, 5',3,5,3,1,8]])}),
      step('Match the access rule','Append a record to preserve earlier log entries. Use a queue to serve requests in arrival order and a stack to undo the most recent change first.',{setup:'The desk also needs a permanent log, first-come service and undo. Which operation does each need?'})],
    summary:summary('Choose a structure and trace it',[['Search','Stop at the required match or after the last valid index.'],['Sort','Swap related fields together and shrink the unsorted region.'],['Storage','Check EOF before reading. APPEND preserves previous records.']],
      'Original: 8, 3, 5, 3, 1. Sorted copy: 1, 3, 3, 5, 8. The first 3 was at index 2 and the other at 4. Overwriting the original loses arrival order.',
      'A queue receives Jo, Pia and Ken. Serve one person, then add Li. Give the logical order. Explain how an undo history for the two latest actions differs.',
      'Pia, Ken, Li. A stack undoes adding Li before it reverses serving Jo. Store the previous state needed by each undo.')
  },
  {
    question:'Where does the returned value go?',
    examTips:[{en:'Parking: Hours can change on each pass. Calculate Charge(Hours) inside the loop. Move a call outside only if its result stays fixed and repeated calls have no required effects.'}],
    observe:'Charge(Hours) returns an INTEGER fee of 3 per hour. AddCharge(Amount, BYREF Total) adds it to Total, initially 0. Stop at 0 hours. Sketch the calls. Which variable keeps its value?',
    stimulus:{title:'Session lengths',items:['2 hours','1 hour','0 ends the stream']},
    prerequisite:step('Read the interface','Charge returns a value. AddCharge changes the caller’s Total through a reference parameter.'),
    steps:[step('Evaluate the function first','For two hours, Charge returns 6. This replaces the function call in the argument list.',{code:'CALL AddCharge(Charge(Hours), Total)'}),
      step('Follow the reference','Amount receives a copy. The formal parameter Total names the caller’s location, so an assignment there persists.',{table:trace})],
    solution:[step('Check the first read','If the first input is 0, neither subroutine runs. The final output is still defined.'),step('Account for each value','Each non-zero input contributes once. The two charges are 6 and 3. The only displayed value is 9.',{table:trace})],
    summary:summary('Combine functions and procedures',[['Return','Use a function value in an expression or argument.'],['Update','Use a reference parameter when an assignment must affect the caller.'],['Stop','A pre-condition loop can execute its body zero times.']],
      'CALL AddCharge(Charge(Hours), Total). Two hours return 6 and Total becomes 6. One hour returns 3 and Total becomes 9. Amount is local. BYREF keeps the change in the caller. At 0 the WHILE loop stops without another call.',
      'Write a function that returns twice its INTEGER argument. Use it inside a loop to total 3, 4, −1, stopping at −1. Include the initial read.',
      'FUNCTION Double(N : INTEGER) RETURNS INTEGER\n    RETURN 2 * N\nENDFUNCTION\nDECLARE X, Sum : INTEGER\nSum ← 0\nINPUT X\nWHILE X <> -1\n    Sum ← Sum + Double(X)\n    INPUT X\nENDWHILE\nOUTPUT Sum\nOutput for this stream = 14.')
  },
  {
    question:'When can a passing test be misleading?',
    observe:'A customer raises the maximum number of seats from 6 to 8. The old tests all pass. Decide which evidence would show whether the change really works.',
    stimulus:{title:'Change request 08',items:['Existing lower limit 1','New upper limit 8','Keep the calculation for existing bookings']},
    prerequisite:step('Start with the approved requirement','Specify expected results independently of the code. A test that repeats an old assumption can miss a new requirement.'),
    steps:[step('Locate the change','Compare the input form, validation function and test plan. Enter 7 to separate the old and new rules.',{table:patches}),
      step('Check unchanged behaviour','Retest existing bookings at 1 and 6 and compare charges. Passing new boundary tests alone cannot demonstrate that earlier prices still work.')],
    solution:[step('Find the failing layer','The form admits 7. The function still returns FALSE. A stub returning TRUE would hide the fault.',{code:'RETURN (Seats >= 1) AND (Seats <= 6)'}),
      step('Update the rule and the evidence','Change the upper limit to 8. Update the expected outcomes for 7 and 8. Run the test again with the actual function.',{table:patches})],
    summary:summary('Design tests for a change',[['Baseline','Keep tests for unchanged requirements.'],['Boundaries','Choose values on either side of each limit and give expected results.'],['Retest','Run the modified system, record actual results and investigate differences.']],
      'Seven separates the two versions. Six checks that an existing valid booking still works.',
      'A sensor now accepts integer readings from −2 to 3. The old range was 0 to 3. Give six boundary tests with expected results and name a regression check.',
      '−3 reject, −2 accept, −1 accept, 2 accept, 3 accept, 4 reject. Re-run an original 0 reading and compare the stored value with the original expected value.')
  }
];
export function prepareReview(chapter) {
  for (const [i,g] of chapter.groups.entries()) {
    const {solution,...content}=data[i];
    const program=g.example?.steps.find(([k])=>k==='Pseudocode')?.[1];
    Object.assign(g,content,{worked:{
      title:g.example?.title||'Diagnose the booking change',setup:g.example?.steps[0]?.[0]==='Requirements'?g.example.steps[0][1]:content.question,
      steps:solution.map((s,n)=>n===0&&program?{...s,code:program}:s),conclusion:g.trap
    }});
  }
}
