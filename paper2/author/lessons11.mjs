import {evidence} from './evidence.mjs';

// Keep a task on the same screen as its evidence. Explanations stay closed during a prediction.
const check=(label,answer)=>`<div class="feedback"><details class="answer"><summary>${label}</summary><div>${answer}</div></details></div>`;
const scale=`<div class="split s11-time">
  <div><p>A screening lasts 125 minutes. Each complete hour uses 60 minutes. Drag the slider across 59 and 60. What resets?</p>
  <div class="s11-duration"><label>Minutes <output>125</output><input aria-label="Minutes" type="range" min="0" max="180" value="125"></label>
    <div class="s11-bars" aria-hidden="true"><i style="--fill:100%"></i><i style="--fill:100%"></i><i style="--fill:8.33%"></i></div>
    <div class="s11-ticks"><span>0</span><span>60</span><span>120</span><span>180</span></div>
    <div class="s11-time-picks">${[59,60,125].map(n=>`<button data-minutes="${n}">${n} min</button>`).join('')}</div>
  </div></div>
  <div><p>DIV counts complete groups. MOD gives the amount left over.</p>
    <div class="s11-results" aria-live="polite"><code>125 DIV 60 = 2</code><code>125 MOD 60 = 5</code><strong>125 = 2 × 60 + 5</strong></div>
    <p>Check the order of operations. Multiplication comes before addition unless brackets change the order.</p>
    ${check('Compare 2 + 3 * 4 with (2 + 3) * 4','2 + 12 gives 14. Doing the addition first gives 5 × 4, or 20.')}
  </div></div>`;
// The six pairs are visited in loop order. Multiple pairs may set the same flag.
const pairs=`<div class="split s11-pairs">
  <div><p>A parcel can include zero, one or two 2 kg packs and at most one extra pack. A is the mass from the 2 kg packs (0, 2 or 4 kg). B is the extra mass (0 or one pack). Find all possible totals.</p>
    <p class="copy"><strong>Reachable[0:8]</strong> starts entirely FALSE. The array index is a total mass in kilograms.</p>
    <figure class="program"><figcaption>Set a flag for each pair</figcaption><pre>FOR A ← 0 TO 4 STEP 2
    FOR B ← 0 TO <span data-b>4</span> STEP <span data-b>4</span>
        Reachable[A + B] ← TRUE
    NEXT B
NEXT A</pre></figure>
  </div>
  <div><label>Extra pack <select aria-label="Extra pack"><option value="4">4 kg</option><option value="3">3 kg</option></select></label>
    <table class="grid"><thead><tr><th>A + B</th><th>B = 0</th><th>B = <span data-b>4</span></th></tr></thead>
      <tbody>${[0,2,4].map(n=>`<tr><th scope="row">A = ${n}</th><td>·</td><td>·</td></tr>`).join('')}</tbody></table>
    <div class="s11-flags" aria-label="Reachable array">${Array.from({length:9},(_,i)=>`<span>${i}<b>F</b></span>`).join('')}</div>
    <p role="status">Which index will the first pair set?</p>
    <div class="s11-controls"><button data-pair="back" disabled>Back</button><button class="primary" data-pair="next">Next pair</button><button data-pair="reset">Reset</button></div>
    <noscript>With the 4 kg pack, the six sums are 0, 4, 2, 6, 4 and 8. Index 4 receives TRUE twice.</noscript>
  </div></div>`;

// Both programs consume one value per click. The first WHILE read is outside its body.
const twins=`<div class="s11-twins">
  <div class="s11-inputs"><label>Input stream <select>
    <option value="0,7,3,5">0, 7, 3, 5</option><option value="6,2">6, 2</option>
    <option value="8,1,6">8, 1, 6</option></select></label>
    <span>Accept the first integer from 1 to 6. Which reads count as loop passes?</span>
  </div>
  <div class="split">
    <section><figure class="program"><figcaption>Continue while invalid</figcaption><pre><span>INPUT N</span>
<span>WHILE (N &lt; 1) OR (N &gt; 6)</span>
<span>    INPUT N</span>
ENDWHILE</pre></figure>
      <p>Body reads <b data-count="while">0</b> <output>Test pending</output></p></section>
    <section><figure class="program"><figcaption>Stop when valid</figcaption><pre>REPEAT
<span>    INPUT N</span>
<span>UNTIL (N &gt;= 1) AND (N &lt;= 6)</span>
 </pre></figure>
      <p>Body reads <b data-count="repeat">0</b> <output>Test pending</output></p></section>
  </div>
  <div class="s11-inputs"><button data-twin="back" disabled>Back</button>
    <button data-twin="next" class="primary">Read next</button><button data-twin="reset">Reset</button>
    <span role="status">No values read yet.</span></div>
  <noscript>With 0, 7, 3 both accept 3. WHILE reads 0 before entering its body. REPEAT reads all three values inside.</noscript>
</div>`;

const stopChart=`<div class="split s11-stop">
  <div><p>Draw one exit for a zero and another for full storage. Both tests must guard the next input.</p>
    <p class="copy">Trace <b>2, 0, 5</b> and <b>2, 3, 4, 9</b>. Stop your pencil at the decision that ends each run.</p>
    ${check('Check the two paths','The first run takes the Yes path at Value = 0, leaving 5 unread. The second takes the Yes path at Count = 3, leaving 9 unread. Neither run writes outside A[1:3].')}
  </div>
  <figure class="drawing">
    <svg viewBox="0 0 580 494" role="img" aria-label="Start at count zero. Read a value and exit on zero. Otherwise increment Count, store the value and end if three values have been stored. Only the No path loops to input.">
      <defs><marker id="s11-tip" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path fill="#144c3d" d="M0 0L10 5L0 10Z"/></marker></defs>
      <g fill="#e6efd5" stroke="#144c3d" stroke-width="2.2">
        <rect x="170" y="4" width="150" height="38" rx="19"/>
        <rect x="141" y="65" width="208" height="38"/>
        <path d="M145 128H365L345 168H125Z"/>
        <path d="M245 192L367 230L245 268L123 230Z" fill="#ffefc2"/>
        <rect x="112" y="293" width="266" height="65"/>
        <path d="M245 388L367 426L245 464L123 426Z" fill="#ffefc2"/>
        <rect x="456" y="307" width="112" height="38" rx="19"/>
      </g>
      <g stroke="#144c3d" stroke-width="2.8" fill="none" marker-end="url(#s11-tip)">
        <path d="M245 42V64"/><path d="M245 103V127"/><path d="M245 168V191"/>
        <path d="M245 268V292"/><path d="M245 358V387"/>
        <path d="M367 230H512V306"/><path d="M367 426H512V346"/>
        <path d="M123 426H35V148H134"/>
      </g>
      <g font-size="21" fill="#142e26" text-anchor="middle">
        <text x="245" y="30">START</text><text x="245" y="91">Count ← 0</text>
        <text x="245" y="155">INPUT Value</text><text x="245" y="237">Value = 0</text>
        <text x="245" y="319">Count ← Count + 1</text><text x="245" y="345">A[Count] ← Value</text>
        <text x="245" y="433">Count = 3</text><text x="512" y="333">END</text>
        <text x="283" y="283">No</text><text x="78" y="416">No</text>
        <text x="420" y="220">Yes</text><text x="420" y="416">Yes</text>
      </g>
    </svg>
    <button class="enlarge">Enlarge diagram ⤢</button>
  </figure></div>`;

const draw=`<div class="split s11-random">
  <div><p>For this question <code>RAND(6)</code> gives a real number from 0 up to, but never including, 6. <code>INT</code> drops the fractional part of a non-negative number.</p>
    <figure class="program"><figcaption>Choose one of six desks</figcaption><pre>Desk ← INT(RAND(6)) + 1</pre></figure>
    <p class="copy">Predict the desk for 0.00, 2.75 and 5.99.</p>
  </div>
  <div class="s11-range">
    <b>RAND(6) · possible intervals</b>
    <div class="s11-intervals">${Array.from({length:6},(_,i)=>`<span>${i}</span>`).join('')}<i>6</i></div>
    <b>After INT</b><div>${[0,1,2,3,4,5].map(i=>`<span>${i}</span>`).join('')}</div>
    <b>After adding 1</b><div>${[1,2,3,4,5,6].map(i=>`<span>${i}</span>`).join('')}</div>
    ${check('Check the three calls','0.00 gives desk 1. 2.75 gives desk 3. 5.99 gives desk 6. The result cannot reach 7 because RAND(6) never gives 6.')}
  </div></div>`;


export default function lessons({S,table,note,compare,trace,lab,write,task,graphic,show}){
  const stages=(title,...panels)=>({title,panels});
  return [
    S(2,'Variables and constants',trace('A variable can change during a run. DECLARE gives it a name and type, with no starting value. A constant keeps its value. Define it with = and a literal, a value written directly in the program.',
      'CONSTANT Rate = 12.50\nDECLARE Code : STRING\nDECLARE Seats : INTEGER\nDECLARE Total : REAL\nCode ← "0072"\nSeats ← 3\nTotal ← Seats * Rate',
      table(['Name','Before line 5','After line 7'],['Rate','12.50','12.50'],['Code','Unassigned','"0072"'],['Seats','Unassigned','3'],['Total','Unassigned','37.50'])),
      trace('Sell two tickets at the counter and three online, all at the same rate. Rebuild with Rate = 14.00. Why change just one definition?',
        'CONSTANT Rate = 12.50\nCounterCost ← 2 * Rate\nWebCost ← 3 * Rate',
        table(['Example','Old build','New build'],['Counter','25.00','28.00'],['Web','37.50','42.00']),'One price used in two calculations'),
      task(2,'check')),
    S(4,'Input, assignment and output',trace('OUTPUT displays the prompt. INPUT stores the reply. The assignment on line 4 reads the old value of Seats before replacing it. What does line 5 display?',
      'OUTPUT "Enter seats"\nINPUT Seats\nSavedSeats ← Seats\nSeats ← Seats + 1\nOUTPUT Seats, " ", SavedSeats',
      table(['After line','Seats','SavedSeats'],['2','3','—'],['3','3','3'],['4','4','3'])),lab(3,'The prepared run sets Seats directly. Change the starting value to 6. Predict both outputs and check which variable changes.'),
      task(4)),
    S(6,'Expressions, DIV and MOD',{html:scale},
      {...compare('Three tickets cost 12.50 each. Read the fee rule before placing the brackets. Which rule adds the fee three times? Use / for a share that can include a fraction. Never divide by zero.',
        ['Rule','Calculation','Result'],['One fee per booking','3 * 12.50 + 2.00','39.50'],['One fee per ticket','3 * (12.50 + 2.00)','43.50'],['Share the first bill equally','39.50 / 2','19.75']),title:'Charge one fee or three?'}),
    S(8,'Boolean expressions',stages('Boolean expressions',
      compare('Read each row as a test on the number of seats. The arrow in Fits ← N <= 6 stores the result of the comparison. Which tests change at exactly 6?',
        ['Test','Meaning','N = 5','N = 6','N = 7'],['N < 6','Fewer than six','TRUE','FALSE','FALSE'],['N <= 6','At most six','TRUE','TRUE','FALSE'],['N = 6','Exactly six','FALSE','TRUE','FALSE'],['N <> 6','Anything except six','TRUE','FALSE','TRUE']),
      trace('Each comparison gives TRUE or FALSE. AND needs both tests to pass. OR needs at least one. Write each side of a range test in full. When is Outside TRUE?',
      'Fits ← (Seats >= 1) AND (Seats <= 6)\nConfirm ← Fits AND Paid\nOutside ← (Seats < 1) OR (Seats > 6)',
      table(['Seats','Paid','Fits','Confirm'],['0','TRUE','FALSE','FALSE'],['6','TRUE','TRUE','TRUE'],['3','FALSE','TRUE','FALSE']),'Combine two complete comparisons')),
      lab(8,'Available now sets the upper bound. Change Paid only. Then try Available + 1 seats. Is Attention always the opposite of Confirm?'),
      trace('Is the booking fee waived? Member means the buyer belongs to the club. FreeDay makes bookings free of fees for everyone. Can a flag and its opposite both be TRUE?',
        'Waived ← (Member AND NOT Member) OR FreeDay',
        table(['Member','NOT Member','Both true?','Waived if FreeDay','Waived otherwise'],['FALSE','TRUE','FALSE','TRUE','FALSE'],['TRUE','FALSE','FALSE','TRUE','FALSE']),'Simplify for every possible input'),
      {id:'program-logic-simplify',paperTask:{prompt:'A gate opens if (Busy AND NOT Busy) OR HasPass. Write a simpler expression. Give its result if Busy is TRUE and HasPass is FALSE.',answer:'HasPass. Busy AND NOT Busy is always FALSE. FALSE OR HasPass has the same value as HasPass. With this input the result is FALSE.'},title:'Use the expression, then simplify it'}),
    S(11,'IF, nested IF and CASE',stages('IF, nested IF and CASE',
      trace('For a positive request, choose one message. After ENDIF both paths continue. If ELSE and its message are removed, what does a request for 5 seats display?',
        'IF Seats <= 4 THEN\n    OUTPUT "Seats available"\nELSE\n    OUTPUT "Not enough seats"\nENDIF\nOUTPUT "Check complete"',
        table(['Seats','Inside IF','After ENDIF'],[3,'Seats available','Check complete'],[5,'Not enough seats','Check complete']),'Which lines always run?'),
      trace('If the request is below 1, the outer test handles it immediately. When can the inner comparison be skipped?',
      'IF Seats < 1 THEN\n    OUTPUT "Invalid request"\nELSE\n    IF Seats <= Available THEN\n        OUTPUT "Booking accepted"\n    ELSE\n        OUTPUT "Not enough seats"\n    ENDIF\nENDIF',
      table(['Seats','Available','Inner test'],['0','3','Skipped'],['3','3','TRUE'],['4','3','FALSE']),'A second decision inside ELSE')),
      lab(10,'Try 0, the available quantity and one more. Locate the ELSE that belongs to each IF.'),
      {...trace('CASE checks one expression against the labels in order. Only the first match runs. A broad range can hide a narrower one. Both ends are included. OTHERWISE handles any remaining values.',
        'CASE OF Choice\n    1 : OUTPUT "Book"\n    2 TO 3 : OUTPUT "Edit"\n    OTHERWISE : OUTPUT "Invalid"\nENDCASE',table(['Choice','Output'],['1','Book'],['3','Edit'],['0','Invalid']),'Read CASE labels in order'),id:'program-booking-if--part2'},
      {id:'program-case-overlap',title:'Can every branch run?',paperTask:{prompt:'Trace choices 1, 2, 3 and 4. Which output is unreachable? Explain how moving one label could repair the menu.',
        code:'CASE OF Choice\n    1 TO 3 : OUTPUT "A"\n    2 : OUTPUT "B"\n    OTHERWISE : OUTPUT "C"\nENDCASE',
        answer:'The outputs are A, A, A and C. Choice 2 matches 1 TO 3 first, so B cannot be displayed. Test 2 first or make the labels disjoint.'}},
      {id:'program-case-domain',title:'Can OTHERWISE ever run?',paperTask:{prompt:'Mode is guaranteed to be an integer from 1 to 4. Give every input that can reach each output. Now allow 0 as well. Which answer changes?',
        code:'CASE OF Mode\n    1 TO 2 : OUTPUT "Read"\n    3 TO 4 : OUTPUT "Write"\n    OTHERWISE : OUTPUT "Error"\nENDCASE',
        answer:'Read has 1 and 2. Write has 3 and 4. These cover every permitted value, so Error is unreachable. After the change, 0 reaches Error.'}}),
    S(14,'FOR bounds and STEP',trace('The control variable starts at the first bound. By default NEXT adds 1. The body runs while the value is still in range, including the last bound if reached.',
      'Total ← 0\nFOR I ← 1 TO 3\n    Total ← Total + I\nNEXT I\nOUTPUT Total',
      table(['I','Before addition','After'],['1','0','1'],['2','1','3'],['3','3','6'],['4','Stop','—'])),
      trace('STEP -2 subtracts two after each pass. A descending loop continues while I is at least the lower end. Is 1 ever added?',
        'Total ← 0\nFOR I ← 6 TO 1 STEP -2\n    Total ← Total + I\nNEXT I\nOUTPUT Total',
        table(['I','Total'],[6,6],[4,10],[2,12],[0,'Stop']),'Count down without overshooting'),
      lab(14,'Start at 6 with step −2. Compare end values 0 and 1. Record the body visits separately from the sum in the previous example.'),
      {...trace('For N = 3, read 3, 2, 4. For the last column, move line 1 inside FOR before INPUT. With N = 0, which version assigns Total before OUTPUT?',
        'Total ← 0\nFOR I ← 1 TO N\n    INPUT Seats\n    Total ← Total + Seats\nNEXT I\nOUTPUT Total',
        table(['Read','Reset once','Reset each pass'],[3,3,3],[2,5,2],[4,9,4]),'Where does a running total start?'),id:'program-running-total'},task(12,'check')),
    S(15,'Nested loops',trace('A cinema has two rows of three seats. Clear every booking flag. Each new row starts at column 1. Which seat follows [1, 3]?',
      'FOR R ← 1 TO 2\n    FOR C ← 1 TO 3\n        Taken[R, C] ← FALSE\n    NEXT C\nNEXT R',
      table(['Visit order','C = 1','C = 2','C = 3'],['R = 1','1st','2nd','3rd'],['R = 2','4th','5th','6th'])),
      lab(15,'Now output each coordinate. Pause on the first seat of the second row. How many visits are complete just before this output?'),
      trace('A parcel can include two 2 kg packs and one 4 kg pack. A possible total is an index. The flag stored there tells us whether that total can be made.',
        'DECLARE Reachable : ARRAY[0:8] OF BOOLEAN\nDECLARE I : INTEGER\nFOR I ← 0 TO 8\n    Reachable[I] ← FALSE\nNEXT I',
        table(['Index','Mass to check'],[0,'No packs'],[1,'One kilogram'],[8,'All packs']),'Set up a Boolean lookup table'),
      {id:'program-pair-sums',title:'Which totals can the two loops make?',html:pairs}),
    S(18,'Writing condition-controlled loops',trace('Zero signals the end of the input. WHILE tests before each pass. Read once before the test and again inside the loop. Which read lets the loop stop?',
      'Total ← 0\nINPUT Seats\nWHILE Seats <> 0\n    Total ← Total + Seats\n    INPUT Seats\nENDWHILE\nOUTPUT Total',
      table(['Read','Test','Total'],[3,'TRUE',3],[2,'TRUE',5],[4,'TRUE',9],[0,'FALSE',9])),
      lab(16,'Compare 3, 2, 4, 0 with 0 alone. Count the reads separately from the additions. What would happen if the read inside the loop were missing?'),
      {...trace('One booking now needs 1–6 seats. Zero means retry. REPEAT runs the body first. UNTIL stops on TRUE. Why must the first input always run?',
        'REPEAT\n    INPUT Seats\nUNTIL (Seats >= 1) AND (Seats <= 6)',table(['Input','UNTIL test','Action'],[0,'FALSE','Repeat'],[7,'FALSE','Repeat'],[3,'TRUE','Stop']),'REPEAT tests for exit'),id:'program-booking-while--part2'},
      lab(17,'Start with 6 alone. Try 0, 7, 3 next. At a TRUE test, how does UNTIL differ from WHILE?'),
      {id:'program-loop-equivalence',title:'Which loop runs more often?',html:twins}),
    S(19,'Justifying a loop choice',compare('Is the count fixed? If a condition controls the loop, decide whether to test it before or after the first pass.',
      ['Requirement','Loop','Reason'],['Process all 12 slots','FOR','The count is fixed.'],['Read a file that may be empty','WHILE','Test EOF before the first read.'],['Ask until an entry is valid','REPEAT','One attempt is always needed.'])),
    S(21,'Stop at the sentinel or capacity',trace('The stream supplies only positive integers and the end marker 0. Store up to three positive integers in A[1:3]. Stop on zero or when full. Count is the number already stored. Increase it before writing to the next position.',
      'Count ← 0\nREPEAT\n    INPUT Value\n    IF Value <> 0 THEN\n        Count ← Count + 1\n        A[Count] ← Value\n    ENDIF\nUNTIL (Count = 3) OR (Value = 0)',
      table(['Stream','Stored','Unread'],['0, 4','None','4'],['2, 0, 5','2','5'],['2, 3, 4, 9','2, 3, 4','9'])),
      {id:'program-capacity-flow',title:'Turn two exits into a flowchart',html:stopChart},
      {...compare('Count is how many readings we have stored. NextFree starts at 1 and names the next destination. Both describe the same array. Can NextFree be 4 even though A[4] does not exist?',
        ['A[1:3]','Count','NextFree','Read another?'],['·   ·   ·',0,1,'Yes'],['2   ·   ·',1,2,'Yes'],['2   3   ·',2,3,'Yes'],['2   3   4',3,4,'No. Stop before reading.']),id:'program-next-free',title:'Count stored or track the next space?'}),
    S(23,'Translate a design into code',note('Mark the repeated action and the decision in this design. For inputs 2, −1 and 3, should the final result be 2 or 5? Draft the loop before checking the next page.',show(22)),
      trace('The flowchart reads Value. FOR starts Index at 1, tests it against 3 and NEXT advances it on both paths. What would change to sum positive inputs?',
        'DECLARE Count, Index, Value : INTEGER\nCount ← 0\nFOR Index ← 1 TO 3\n    INPUT Value\n    IF Value > 0 THEN\n        Count ← Count + 1\n    ENDIF\nNEXT Index\nOUTPUT Count',
        graphic('count-positive.svg','Flowchart for counting positive requests among three inputs.'),'Preserve the input, branch and exit'),
      {...trace('Find the start, test and update of Index. Does a negative input still advance it?',
        'Count ← 0\nIndex ← 1\nWHILE Index <= 3\n    INPUT Value\n    IF Value > 0 THEN\n        Count ← Count + 1\n    ENDIF\n    Index ← Index + 1\nENDWHILE\nOUTPUT Count',
        graphic('count-positive.svg','Both branches rejoin before advancing the input index.'),'Follow the return path explicitly'),id:'program-flow-while'}),
    S(24,'Numeric functions and ranges',stages('Numeric functions and ranges',
      trace('Assign a student to desk 1–6 at random. The argument 6 tells RAND to return a REAL from 0 up to but excluding 6. INT drops the fraction. Why add 1?',
        'Roll ← RAND(6)\nWhole ← INT(Roll)\nDesk ← Whole + 1',
        table(['If Roll is 2.75','Value','Type'],['Roll','2.75','REAL'],['Whole',2,'INTEGER'],['Desk',3,'INTEGER']),'Read a function from the inside out'),
      {html:draw,title:'Where do the six intervals go?'},
      compare('To choose an integer from Low to High inclusive, count High − Low + 1 choices. INT produces a position starting at zero. Add Low to shift the result. Check both ends.',
        ['Required','Choices','Expression','First and last'],['4 to 9','9 − 4 + 1 = 6','INT(RAND(6)) + 4','0 + 4, 5 + 4'],['−4 to 4','4 − (−4) + 1 = 9','INT(RAND(9)) − 4','0 − 4, 8 − 4'])),task(24)),
    S(27,'String routines',trace('Positions start at 1 here. MID takes a starting position and a character count. RIGHT takes characters from the end. & joins strings. Keep digits as text to preserve leading zeroes.',
      'Code ← "ART0072"\nPart ← MID(Code, 4, 2)\nLabel ← "ID-" & RIGHT(Code, 4)\nOUTPUT LENGTH(Code), Part, Label',show(25)),
      lab(25,'Predict the result for start 4 and count 4. Reduce only the count to 2. Try mixed-case text and compare Part with TO_UPPER(Code).'),
      write('strings'),
      stages('Read a supplied interface',
        compare('Built-in functions come with the language. A library provides reusable routines. Using a tested library can save coding time. Read its interface to see what to supply and what comes back.',
          ['Routine','Input','Result'],['UCASE or LCASE','One CHAR', "UCASE('q') gives 'Q'"],['Library DAYINDEX(Date)','A DATE. Here Sunday is 1.','INTEGER from 1 to 7. Monday gives 2.']),
        compare('Check argument order, position numbering and result type. Work from the innermost call outwards. Here TAKE and LOW are defined by the question.',
          ['Rule','Call','Value'],['Convert a single CHAR.',"LCASE('Q'), UCASE('q')","'q', 'Q'"],['TAKE(Text, Count) gives the first Count characters.','TAKE("RED7", 2)','"RE"'],['LOW(Text) returns the text in lower case.','LOW(TAKE("RED7", 2))','"re"'])),
      task(27)),
    S(29,'Define and call a procedure',trace('A procedure is a named action. Defining it does not run it. Start in the main program, follow CALL, then resume immediately after the call.',
      'PROCEDURE Heading()\n    OUTPUT "School bookings"\nENDPROCEDURE\nCALL Heading()\nOUTPUT "Ready"',
      table(['Execution','Line','Display'],['Call','4','—'],['Inside','2','School bookings'],['Resume','5','Ready'])),
      trace('A parameter is a name in the header. An argument is the value or variable supplied by the caller. Match them by position and type. BYVAL supplies a copy.',
        'PROCEDURE Show(BYVAL Code : STRING, BYVAL N : INTEGER)\n    OUTPUT Code, " ", N\nENDPROCEDURE\nCALL Show("A4", 3)',
        table(['Parameter','Argument'],['Code : STRING','"A4"'],['N : INTEGER','3']),'Match the arguments to the header'),
      lab(30,'Trace the one-parameter procedure. Identify the value copied from Seats into Quantity, the output inside the procedure and the next output in the caller.'),
      {...trace('Each call creates a local Line. Line 3 clears it. To display AB on the second call, the caller can keep a shared string. When should it clear that string?',
        'PROCEDURE Append(BYVAL Part : STRING)\n    DECLARE Line : STRING\n    Line ← ""\n    Line ← Line & Part\n    OUTPUT Line\nENDPROCEDURE\nCALL Append("A")\nCALL Append("B")',
        table(['Call','Line at line 3','Displayed'],[1,'""','A'],[2,'""','B']),'How long does a local value last?'),id:'program-local-scope'}),
    S(31,'BYVAL and BYREF',compare('Add 3 to RunningTotal. BYVAL creates a local copy. BYREF makes RunningTotal another name for the caller’s Total. Which value will the caller display if it starts at 7?',
      ['Caller starts at 5','Inside after adding','Caller afterwards'],['BYVAL','8','5'],['BYREF','8','8']),
      lab(31,'Both runs use the same inputs. Pause after the addition. Which mode changes Total immediately? Could this affect a later loop test, even when the syntax is valid?'),
      {...trace('Keep Line in the caller. BYREF needs a writable variable. BYVAL can take an expression or a literal. Which argument can be replaced with "C"?',
        'PROCEDURE Append(BYREF Line : STRING,\n    BYVAL Part : STRING)\n    Line ← Line & Part\nENDPROCEDURE\nDECLARE Buffer : STRING\nBuffer ← ""\nCALL Append(Buffer, "A")\nCALL Append(Buffer, "B")\nOUTPUT Buffer',
        table(['Call','Buffer before','Buffer after'],[1,'""','"A"'],[2,'"A"','"AB"']),'Keep earlier text across calls'),id:'program-caller-storage'}),
    S(33,'Functions and return values',trace('The function header names the parameter N and the result type. Charge(3) supplies the argument 3. What does line 2 return? What does line 4 add before line 5 displays Due?',
      'FUNCTION Charge(N : INTEGER) RETURNS REAL\n    RETURN N * 12.50\nENDFUNCTION\nDue ← Charge(3) + 2.00\nOUTPUT Due',
      table(['Expression','Value'],['Charge(3)','37.50'],['Due','39.50'])),
      lab(32,'The price is now a second argument and there is no extra fee. Pause at RETURN, at the assignment and at OUTPUT. When does the screen change?'),
      write('func'),
      {...trace('Count every character except a lowercase a. Here MID returns one character as a STRING. The caller supplies "a" as the excluded text. When can you safely return the count?',
        'FUNCTION CountKept(Text, Skip : STRING)\n    RETURNS INTEGER\n    DECLARE I, Count : INTEGER\n    Count ← 0\n    FOR I ← 1 TO LENGTH(Text)\n        IF MID(Text, I, 1) <> Skip THEN\n            Count ← Count + 1\n        ENDIF\n    NEXT I\n    RETURN Count\nENDFUNCTION',
        table(['Text','a','b','A','a','b'],['Count',0,1,2,2,3]),'Change a string builder to a counter'),id:'program-count-kept'}),
    S(34,'Return at the right time',trace('Return TRUE as soon as one free place is found. One occupied place does not prove that all are occupied. Return FALSE after the last failed test.',
      'FUNCTION HasSpace() RETURNS BOOLEAN\n    DECLARE I : INTEGER\n    FOR I ← 1 TO 3\n        IF NOT Taken[I] THEN\n            RETURN TRUE\n        ENDIF\n    NEXT I\n    RETURN FALSE\nENDFUNCTION',
      table(['Taken[1:3]','Tests','Result'],['T, F, T','2','TRUE'],['T, T, T','3','FALSE'])),
      trace('Now use an array of booking records. A row has an empty Name exactly when Seats is zero. Testing Name alone finds unused rows. Store Jo’s two seats in the first free row, leaving later rows untouched. Put this fragment inside the search.',
        'IF Orders[I].Name = "" THEN\n    Orders[I].Name ← "Jo"\n    Orders[I].Seats ← 2\n    RETURN TRUE\nENDIF',
        table(['I','Name before','Name after','Seats after'],[1,'Mina','Mina',1],[2,'""','Jo',2],[3,'""','""',0]),'Update the selected record before returning')),
    S(37,'Efficient pseudocode',trace('Two actions use a repeated test. Combine them only if the first action leaves the condition unchanged. Could they still share a test if the first action reduced Seats?',
      'IF Seats >= 3 THEN\n    Groups ← Groups + 1\n    OUTPUT "Group booking"\nENDIF',
      table(['Earlier version','Condition'],['Count the group','Seats >= 3'],['Print the label','Seats >= 3'])),
      lab(36,'Compare 0, 1 and 3 copies. Count multiplications and outputs. What stops the improved version doing extra work for zero copies?'),
      trace('Use one pass for two independent calculations. With values 3, 1, 4, both the total and the maximum can be updated as each item is visited.',
        'Total ← 0\nLargest ← A[1]\nFOR I ← 1 TO 3\n    Total ← Total + A[I]\n    IF A[I] > Largest THEN\n        Largest ← A[I]\n    ENDIF\nNEXT I',
        table(['I','Total','Largest'],[1,3,3],[2,4,3],[3,8,4]),'Combine two array traversals'),
      {...compare('Which readings exceed the final mean? Try comparing immediately after each input. The second reading, 3, seems above average at first. What does the third value change?',
        ['Reading','Running mean','Above it?','Above final mean?'],['1st · 1',1,'No','No'],['2nd · 3',2,'Yes','No'],['3rd · 8',4,'Yes','Yes']),id:'program-final-mean',title:'When a second pass matters'}),
    S(40,'Building a complete program',note('Accept three orders of 1–6 seats. Invalid entries retry. Start Total and Groups at 0. Groups counts orders of at least three seats. Which values must survive a call?',show(40)),write('booking'),
      lab(40,'Return to a fixed limit of 6. Use the Seat inputs shown below. With inputs prepared, the program omits prompts. Which attempts trigger RecordBooking and NEXT? Predict both totals.'))
  ];
}

// Keep the original source step numbers for deep links. Standalone practice must supply its own inputs.
export function refine(c){
  const group=key=>c.groups.find(g=>g.id==='program-booking-'+key);
  // A shared objective can span different tasks. Keep each hint on its own task.
  const tip=(keys,en)=>keys.forEach(k=>{group(k).examTips=[{en}];});
  group('constants').examTips=[evidence['S11.02'][0]];
  tip(['data'],'Declare a type that supports the operations on the value. Keep leading zeros in text.');
  tip(['assignment'],'Trace the old value on the right before replacing the value on the left.');
  tip(['input-output'],'Distinguish a displayed prompt from the value read by INPUT.');
  tip(['for-bounds','for-step','running-total','nested-for'],'List the counter values using the given step. Mark the last reachable value and any output after NEXT.');
  tip(['while','repeat','loop-polarity'],'Trace the first test. Can execution skip the body? Show the read that makes the loop stop.');
  tip(['structured-english','flowchart'],'Read all three values. Count only positives. Both paths advance the index. Display the result once after the loop.');
  tip(['complete-design','complete-control'],'A rejected attempt must leave both totals unchanged. Trace the next attempt for the same booking.');
  tip(['function-interface'],'CountKept skips matches. A task asking for matches reverses this test. In both cases return the count after the traversal.');
  // State the inputs and rules even when the example is opened directly.
  group('input-output').worked.setup='Input 3 into Seats. Calculate Total at 12.50 per seat and display "Total:" followed by the amount.';
  group('flowchart').worked.setup='Start Index at 1 and Count at 0. While Index ≤ 3, read a value, count it if positive, then advance Index. Trace −2, 0, 5.';
  group('string-join').worked.setup='Split "ART0072" after the first three characters. Join the two pieces with a hyphen. How long is the new string?';
  group('shared-traversal').worked.setup='Stored requests are 3, 1, 4, 2, 3. Starting at zero, total all seats and count groups of at least three in one pass.';
  group('complete-control').worked.setup='Accept three bookings of 1 to 6 seats each. Count groups of at least three seats. Trace attempts 0, 1, 7, 6, 3.';
  group('complete-interfaces').worked.setup='Accept three requests of 1 to 6 seats. Groups need at least 3. Total and Groups start at 0. Try 0, 3, 7, 2, 4.';
  group('running-total').check.prompt='Total starts at 0. A loop runs from 1 TO Count and adds each request to Total. If Count is zero, what does OUTPUT Total display after the loop?';
  group('numeric-routines').check.prompt='RAND(4) gives a real value at least 0 and below 4. INT drops the fractional part. What are the smallest and largest results of INT(RAND(4)) + 2?';
  const grid=(headers,...rows)=>({headers,rows});
  const step=(key,n,body,table)=>{
    const g=group(key),old=g.steps[n-1];
    g.steps[n-1]={title:old.title,body,table};
  };
  const ask=(key,prompt,code)=>Object.assign(group(key).check,{prompt,code});
  const worked=key=>group(key).worked;
  const div=group('div-mod');
  div.check={prompt:'Pack 29 chairs in stacks of 8. Give 29 DIV 8 and 29 MOD 8. How can you check both answers?',answer:'29 DIV 8 is 3 and 29 MOD 8 is 5. Check that 3 × 8 + 5 = 29 and that 5 is smaller than 8.'};
  step('div-mod',4,'Add 20 to the 3 points already held. Each 7 earns one reward. Why would subtracting 7 once leave too many points?',
    grid(['Points','Rewards','Left'],['3 + 20','23 DIV 7 = 3','23 MOD 7 = 2']));
  step('div-mod',5,'Work on a copy. Take its last digit with MOD 10 before removing it with DIV 10. The sum of the digits is 12. Which step processes the zero?',
    grid(['Copy','MOD 10','Next copy'],[507,7,50],[50,0,5],[5,5,0]));
  step('div-mod',6,'New shop rule: each of two purchases earns one point. Start at 13, so the balance becomes 15. Redeem seven points per item while enough points and an unredeemed item remain. Stop as soon as either runs out.',
    grid(['Points','Items left','Rewards'],[15,2,0],[8,1,1],[1,0,2]));
  step('logic',5,'New task: three positive lengths can arrive in any order. For a right triangle, test A² = B² + C² OR B² = A² + C² OR C² = A² + B². Why do we need all three tests?',
    grid(['A','B','C','Longest','Equality'],[5,3,4,'A','25 = 9 + 16'],[3,5,4,'B','25 = 9 + 16'],[4,3,5,'C','25 = 16 + 9']));
  step('logic',6,'A(1, 1), B(4, 5) and C(4, 1) form a triangle. Square each coordinate difference, then add. These are already squared lengths. Does the largest equal the sum of the others?',
    grid(['Side','Horizontal','Vertical','Sum'],['AB','3 × 3','4 × 4',25],['AC','3 × 3','0 × 0',9],['BC','0 × 0','4 × 4',16]));
  ask('if','Trace a request for 4 seats. Which output changes if <= is replaced with <?',
    'Seats ← 4\nIF Seats <= 4 THEN\n    OUTPUT "Seats available"\nELSE\n    OUTPUT "Not enough seats"\nENDIF\nOUTPUT "Check complete"');
  const nested=group('nested-if');
  nested.steps[0].body='A separate check has already rejected quantities below 1. '+nested.steps[0].body;
  nested.worked.setup='Four seats remain. Test Paid only if the request fits. Try (5, TRUE), (4, FALSE) and (3, TRUE).';
  nested.worked.steps[0].table=grid(['Seats','Paid tested?','Display'],[5,'No','Not enough seats'],[4,'Yes','Payment needed'],[3,'Yes','Confirmed']);
  ask('nested-if','Which ELSE belongs to IF Paid? Give inputs that reach its output.',
    nested.steps[2].code.slice(nested.steps[2].code.indexOf('IF Seats')).replace('Available','4'));
  nested.check.answer='The first ELSE belongs to IF Paid. With Seats = 4 and Paid = FALSE the program displays Payment needed.';
  step('repeat',4,'Switch to sales. Here zero is a batch marker, not an invalid entry. The first zero starts batch 2. The second stops input. Each batch counts once when finding the mean, even if it contains several sales.',
    grid(['Input','First batch','Second batch'],[2,2,0],[3,5,0],['0 · switch',5,0],[9,5,9],['0 · finish',5,9],['Mean of batches','(5 + 9) / 2',7]));
  ask('repeat','Read a whole number until it is in the range 1 to 6 inclusive. How many passes are needed for 6? What goes wrong if the test is changed to Seats < 1 OR Seats > 6?',
    'REPEAT\n    INPUT Seats\nUNTIL (Seats >= 1) AND (Seats <= 6)');
  step('loop-polarity',4,'Tick is a clock in milliseconds. Save Start once. The 70-second interval ends at Start + 70000. Warn ten seconds earlier. Test >= because the clock can jump over the exact instant.',
    grid(['Elapsed (ms)','Action'],[59995,'Wait'],[60004,'Warn'],[70002,'Finish']));
  step('loop-polarity',5,'Set Warned to FALSE before polling. Each pass, give a warning only if the threshold is reached and Warned is still FALSE. Why does the next reading stay quiet?',
    grid(['Elapsed (ms)','Warned before','Action'],[60004,'FALSE','Warn, set TRUE'],[60008,'TRUE','Skip warning'],[70002,'TRUE','Finish']));
  const attempts=worked('attempt-limit');
  attempts.setup='Allow at most three entries. The code "open" succeeds. Compare x, y, open with x, y, z.';
  attempts.steps[1].table=grid(['Last input','Attempts','Success','Try again?'],['open',3,'TRUE','No'],['z',3,'FALSE','No']);
  ask('attempt-limit','Accept the password "open" or stop after three attempts. The loop increments Attempts after each input of Password. Write its UNTIL condition.');
  ask('capacity-sentinel','Count starts at 1 and points to the next free slot in A[1:3]. Why would stopping as soon as Count reaches 3 leave space unused?');
  step('capacity-sentinel',4,'New task. A four-cell log always has a first reading. Store it. Zero is ordinary data. Stop before storing any later reading that is no larger than the last stored one, or when full.',
    grid(['Read','Store?','Count'],[0,'First reading',1],[2,'2 > 0',2],[2,'Equal: stop',2],[9,'Unread',2]));
  group('capacity-sentinel').check.answer='Count = 3 means only cells 1 and 2 are full. Use cell 3, advance Count to 4 and stop before another input or write.';
  ask('structured-english','Trace 2, 3, −1. If line 1 moves immediately inside the FOR loop, what final count is displayed?',
    'Count ← 0\nFOR I ← 1 TO 3\n    INPUT N\n    IF N > 0 THEN\n        Count ← Count + 1\n    ENDIF\nNEXT I\nOUTPUT Count');
  ask('flowchart','What happens if line 6 moves inside the IF? Test a first value of 0 and then several more zeroes.',
    'WHILE Index <= 3\n    INPUT Value\n    IF Value > 0 THEN\n        Count ← Count + 1\n    ENDIF\n    Index ← Index + 1\nENDWHILE');
  group('flowchart').check.prompt+=' Start with Index = 1 and Count = 0.';
  step('numeric-routines',1,'Here RAND(6) supplies a REAL below 6 and INT takes the whole part of a non-negative number. Check the result of one call before passing it to the next.',
    grid(['Call','Type','Example'],['RAND(6)','REAL',2.75],['INT(2.75)','INTEGER',2]));
  step('numeric-routines',5,'Choose two different occupied desks. First check that at least two are occupied. Once the first draw succeeds, retry only the second draw.',
    grid(['Desk','1','2','3','4'],['Status','Used','Free','Used','Free']));
  step('numeric-routines',6,'Only desks 1 and 3 are occupied, one per person. Keep the first choice while rejecting duplicates and empty desks. Which draw completes the pair?',
    grid(['Draw','Reason','Kept'],[1,'Occupied','1'],[1,'Already used','1'],[2,'Empty','1'],[3,'New occupant','1, 3']));
  step('string-positions',4,'In "T|375|N", start after the first bar. Stop at the second bar. The field has 6 − 3 = 3 characters, so MID(Line, 3, 3) returns "375".',
    grid(['Position',1,2,3,4,5,6,7],['Text','T','|','3','7','5','|','N']));
  step('string-positions',5,'Read groups of three in "042,117,908". Skip one separator after each group. There is no final comma, so (LENGTH(Line) + 1) DIV 4 gives the number of groups.',
    grid(['Start','Count','Text'],[1,3,'042'],[5,3,'117'],[9,3,'908']));
  step('string-positions',6,'A double slash starts a comment. Inspect pairs from position 1 to LENGTH(Line) − 1. Stop at the first // and return the preceding text. Keep the whole line if no pair matches.',
    grid(['Line','Marker starts','Return'],['Ada//note',4,'Ada'],['//note',1,'""'],['A/B','No marker','A/B']));
  step('string-positions',7,'New task: remove leading spaces only. Check the index before reading. Start the result at the first non-space. Preserve internal and trailing spaces. Here · represents a space.',
    grid(['Input','First non-space','Return'],['··A·B·',3,'A·B·'],['···','None','""'],['""','None','""']));
  step('string-join',4,'Append one symbol per column. Use # on any outer edge and a dot inside. Start each row with empty text and output once after its inner loop.',
    grid(['Row','1 × 1','4 × 4'],[1,'#','####'],[2,'—','#..#'],[3,'—','#..#'],[4,'—','####']));
  step('string-join',5,'Keep the final two characters. For codes at least two characters long, append LENGTH(Code) − 2 stars, then RIGHT(Code, 2).',
    grid(['Code','Stars','Label'],['AB007',3,'***07'],['007',1,'*07'],['07',0,'07']));
  step('string-join',6,'Build a square of width N. For N = 1 output one symbol. Otherwise build the full top and bottom rows. Repeat the inner row N − 2 times.',
    grid(['Width','Top','Inner rows','Bottom'],[1,'#',0,'None'],[2,'##',0,'##'],[4,'####','2 × #..#','####']));
  step('string-join',7,'A display holds twelve characters. For longer labels reserve three positions for dots. Remove whole words until nine characters remain or fewer. Assume the first word fits.',
    grid(['Stage','Text','Length'],['Start','Blue Room West',14],['Trim','Blue Room',9],['Append','Blue Room...',12]));
  worked('supplied-interface').setup='Code = "HQB28", Limit = 8, Paid = TRUE. Evaluate TO_LOWER(MID(Code, 3, 1)), LENGTH(Code & "-X") >= Limit, Limit MOD 3 and Limit < 9 AND NOT Paid.';
  step('supplied-interface',4,'Here IS_NUM checks whether text represents a number. Check before converting. Before division, also test the converted divisor for zero.',
    grid(['Text','IS_NUM','STR_TO_NUM'],['"012"','TRUE','12'],['"0"','TRUE','0'],['"O"','FALSE','Do not call']));
  step('supplied-interface',5,'The supplied ASCII functions work with codes, while NUM_TO_STR writes the digits of a number. Count the characters in each output.',
    grid(['Expression','Value','Type'],["ASC('A')",'65','INTEGER'],['CHR(65)',"'A'",'CHAR'],['CHR(53)',"'5'",'CHAR'],['NUM_TO_STR(53)','"53"','STRING']));
  step('supplied-interface',6,'A tested routine can save coding time. Check its version, argument types and result convention. A weekday number has meaning only when the library specifies which day is 1.',
    grid(['Library','Sunday','Monday'],['Sunday first',1,2],['Monday first',7,1]));
  step('procedure',4,'A local variable belongs to one call and is available only within its module. The caller can keep a value across calls. Trace both statements with the same starting state.',
    grid(['After','Fresh local text','Caller buffer'],['Append A','A','A'],['Append B','B','AB']));
  step('procedure',5,'Keep a receipt buffer in the caller. Its capacity is five characters. If another item would overflow it, print the previous line first. At the end print the remaining text.',
    grid(['Input','Printed','Buffer'],['"ABC"','—','"ABC"'],['"DE"','—','"ABCDE"'],['"F"','ABCDE','"F"'],['End','F','""']));
  step('procedure',6,'In a clock Tick adds a second. At 60 seconds call NextMinute, at 60 minutes call NextHour and at 24 hours call NewDay. Which calls can Tick skip at 23:59:58?',
    grid(['Action','Hours','Minutes','Seconds'],['Start',23,59,59],['Carry second',23,60,0],['Carry minute',24,0,0],['Call NewDay',0,0,0]));
  const heading=group('procedure');
  heading.worked.setup='Run Heading twice. Follow each CALL back to its own next statement.';
  heading.worked.steps[0].code=heading.steps[2].code;
  heading.worked.steps[1].table=grid(['Call line','Output inside','Resume at'],[4,'School bookings','5 · First request'],[6,'School bookings','7 · Second request']);
  step('procedure-interface',5,'Display(FileName : STRING) shows a progress picture. Stage = Percent DIV 25 + 1 for 0–100. Join the stage number as text to form the filename. Write the call for 50%.',
    grid(['Percent','Stage','Filename'],[24,1,'Hall-1.bmp'],[25,2,'Hall-2.bmp'],[50,3,'Hall-3.bmp'],[100,5,'Hall-5.bmp']));
  step('procedure-interface',6,'Each row is a separate example. Display the text from Receive(). Unless it is STOP, put < > around the reply and call Send(Message : STRING, Port : INTEGER). Receiving STOP or sending <STOP> ends the exchange immediately.',
    grid(['Received','Reply','Call on port 2'],['Hi','OK','CALL Send("<OK>", 2)'],['Bye','STOP','CALL Send("<STOP>", 2)'],['STOP','None','No call']));
  ask('by-value','Seats holds 3. The header is PROCEDURE PreviewExtra(BYVAL Quantity : INTEGER). Can you use CALL PreviewExtra(Seats + 1)? Give the initial Quantity.');
  step('by-reference',5,'In this example a repeat visit within the same month and year earns 2 points. Other visits earn 1. Check the old date before overwriting it. What would reversing the order do?',
    grid(['Previous','Today','Add'],['3 May 2027','8 May 2027',2],['3 May 2026','8 May 2027',1],['3 April 2027','8 May 2027',1]));
  step('function-return',3,'Charge(3) can supply a value to an assignment or another expression. A procedure uses CALL. A function supplies its result directly where it is used.',
    grid(['Statement','Stored','Displayed'],['Total ← Charge(3)',37.5,'—'],['OUTPUT Charge(3) + 2.00','—',39.5]));
  const ratio=group('function-return').steps[3];
  ratio.body='Result holds OK (BOOLEAN) and Value (REAL). IS_NUM tests whether text is numeric. STR_TO_NUM converts it to a number. Check OK before using Value.';
  group('function-return').steps[4]={title:'Is this a valid zero?',body:'The function sets OK only after checking two numbers and a non-zero divisor. A caller must inspect OK before using Value.',
    table:grid(['A','B','OK','Value'],['"0"','"5"','TRUE','0.0'],['"5"','"0"','FALSE','0.0'],['"A"','"2"','FALSE','0.0'])};
  step('function-return',6,'In <ABCDhello>, two IDs precede the text. Select a field with CASE. For field 3, start at position 6 and exclude the last bracket by taking LENGTH(Message) − 6 characters.',
    grid(['Field','Positions','Result'],[1,'2–3','AB'],[2,'4–5','CD'],[3,'6–10','hello'],['Other','None','""']));
  group('function-interface').steps[0].body='This version takes Letter as CHAR. Here the question allows a comparison with the one-character STRING from MID. CountKept counts non-matches. GetNum asks for matches. Both return INTEGER.';
  step('function-interface',4,'Build a string from left to right. For each hyphen append a slash. Otherwise append the original character. Return the completed result only after the last position.',
    grid(['Read','A','-','B','-','C'],['So far','A','A/','A/B','A/B/','A/B/C']));
  step('function-interface',5,'Compare two versions of AddParity(Bits : STRING). Both return a STRING. The even version appends 1 if the count of ones is odd, otherwise 0. The odd version does the reverse.',
    grid(['Bits','Ones','Even result','Odd result'],['0100',1,'01001','01000'],['0110',2,'01100','01101']));
  step('function-interface',7,'New function Command(Label : STRING) returns text. Check for at least six characters and a ROOM or DESK prefix followed by a space, ignoring case. Keep the original suffix and use R or D for the command. Return empty text for invalid input.',
    grid(['Label','Prefix recognised?','Return'],['desk West','Yes','DWest'],['ROOM 2','Yes','R2'],['DESK','No suffix','""']));
  step('function-interface',6,'Check LENGTH before extracting a two-character suffix. Compare directly for an exact match. To ignore case, use the supplied TO_UPPER on both strings.',
    grid(['Text','Target','Exact?','Ignore case?'],['B7','b7','No','Yes'],['AB7','B7','Yes','Yes'],['7','B7','Too short','Too short']));
  ask('function-interface',"CountKept(Text : STRING, Letter : CHAR) counts every character except Letter. What should CountKept(\"\", 'a') return? What happens if Count is never initialised?");
  step('return-paths',4,'Match both the name and the event. An empty row need not be the last row. Where can a search for the first active Jo booking for Art stop?',
    grid(['Row','Name','Event','Active'],[1,'Jo','Art','FALSE'],[2,'""','—','—'],[3,'Jo','Art','TRUE'],[4,'Jo','Art','TRUE']));
  step('return-paths',5,'Li is now in a fifth row. For Jo’s active Art bookings, when can you confirm one match, at least two matches and finally the exact total?',
    grid(['Row','Name','Active for Art','Running count'],[1,'Jo','No',0],[2,'""','—',0],[3,'Jo','Yes',1],[4,'Jo','Yes',2],[5,'Li','Yes',2]));
  step('return-paths',7,'New room table. Convert the ticket key to an integer. Skip unused rows. Return the first room where Low ≤ Key ≤ High, or 0 if none. Try keys 20, 21 and 31.',
    grid(['Room','Low','High','In use?'],[1,10,20,'Yes'],[2,21,30,'No'],[3,21,30,'Yes']));
  step('return-paths',8,'New booking report. Skip blank IDs. First count active AB records. For a paid-seat report also require Art and payment. Count those records and sum their seats. Report no matches if the count is zero.',
    grid(['ID','Active','Event','Paid','Seats'],['AB1','Yes','Art','Yes',3],['AB2','Yes','Art','No',2],['CD3','Yes','Art','Yes',1]));
  worked('return-paths').setup='Names[1:3] is global. Return the first empty position, or 0 if full.';
  worked('return-paths').steps[0].body='Index is local to this call. The function finds a position. Only the caller changes a name.';
  step('repeated-decisions',5,'Matching halves score 5. A suffix of 000 scores 3. Three identical non-zero final digits score 2. Take the highest matching score. Why would saving the last match fail?',
    grid(['Code','Halves','000','Triple','Best'],['444444',5,'—',2,5],['123000','—',3,'—',3],['123456','—','—','—',0]));
  const decision=worked('repeated-decisions');
  decision.setup='A group uses at least 3 seats. Start the count at 0. Display the group message only for groups, then display the count for every input.';
  decision.steps[1].table=grid(['Seats','Display in order','Old tests','New tests'],[2,'0',2,1],[3,'Group booking, 1',2,1],[4,'Group booking, 1',2,1]);
  ask('repeated-decisions','For at least 3 seats, increment the group count and print a group message. Would replacing >= 3 with > 3 when combining the tests preserve this rule?');
  step('shared-traversal',6,'Test Index MOD 2, then add the value at that index to the correct total. For 8, 3, 1, 6 the totals tie. Which positions would change groups if you tested the values instead?',
    grid(['Index','A[Index]','Odd positions','Even positions'],[1,8,8,0],[2,3,8,3],[3,1,9,3],[4,6,9,9]));
  step('shared-traversal',7,'New check-digit rule: convert the integer to text, sum every digit and append the sum MOD 10. For 507 this gives 5072. New search: between 5070 and 5074, excluding both ends, find codes whose last two digits sum to 9.',
    grid(['Candidate','Last two digits','Keep?'],[5071,'7 + 1 = 8','No'],[5072,'7 + 2 = 9','Yes'],[5073,'7 + 3 = 10','No']));
  const calendar=group('complete-design').steps[3];
  calendar.title='New task: turn DDMMYYYY into a date';
  calendar.body='LEFT takes the first characters, as TAKE did earlier. STR_TO_NUM converts "28" to 28. SETDATE(day, month, year) takes three integers and returns the DATE 28 December 2027 here.';
  step('complete-design',6,'Find the third Sunday. DAYINDEX numbers Sunday 1 to Saturday 7, so the next Sunday is 8. From the first of the month, skip (8 − DAYINDEX(FirstDate)) MOD 7 days. MOD 7 turns 7 into 0 if today is Sunday. Then add 14 days.',
    grid(['Day 1','Skip','First Sunday','Third Sunday'],['Sunday',0,1,15],['Monday',6,7,21]));
  step('complete-design',7,'Return to adding six days. Read DAY, MONTH and YEAR. Look up the old month length before advancing the month. If the day exceeds the limit, carry into the next month. Return a DATE using SETDATE.',
    grid(['Start','Limit','After adding 6','Result'],['25 Dec 2027',31,31,'31 Dec 2027'],['28 Dec 2027',31,34,'3 Jan 2028']));
  step('complete-design',5,'Add six days to 28 December 2027. The calendar gives December 31 days and January 31 days. Subtract the old month length before advancing the month.',
    grid(['Operation','Day','Month','Year'],['Add six',34,12,2027],['Carry 31 days',3,13,2027],['Carry 12 months',3,1,2028]));
  step('complete-control',4,'For three digits then two letters, test length 5 before reading any positions. Convert the prefix only after all three digits pass. Test each letter separately.',
    grid(['Code','Length','Digits','Letters'],['12A','Fail','Skip','Skip'],['1X3AB','Pass','Fail','Skip'],['123A7','Pass','Pass','Fail'],['123AB','Pass','Pass','Pass']));
  step('complete-control',5,'New seven-character label. Check length first. Positions 1–3 must be digits forming 100–499 inclusive. IsLetter(C : CHAR) accepts A–Z or a–z at positions 4 and 5. The final two characters are unrestricted.',
    grid(['Label','Prefix','Letters','Result'],['123Ab#4',123,'A, b','Accept'],['099AB12',99,'Skip','Reject'],['125A312',125,'A, 3','Reject']));
  ask('complete-control','Accept three bookings of 1–6 seats. Report the seat total and the number of bookings with at least three seats. Predict the two outputs for 1, 1, 1 and for 6, 6, 6.');
  const desk=worked('complete-interfaces');
  desk.steps[2].body='Set Target ← INT(RAND(6)) + 4 once before the loop. Keep it fixed while reading new guesses. Give a direction only on an incorrect guess. Show success once after the loop.';
  desk.steps[2].table=grid(['Target','Guess','Message'],[7,9,'Go lower'],[7,4,'Go higher'],[7,7,'Success']);
  desk.steps[2].setup='New task: guess a desk row from 4 to 9. The program chooses a target once. Repeat guesses until a match.';
  desk.steps[2].title='A different task · find the fixed row';
}
