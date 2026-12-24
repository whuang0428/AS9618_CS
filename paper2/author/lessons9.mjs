import {evidence} from './evidence.mjs';
import {surveyFlow} from './illustrations.mjs';

// These two flowcharts use real branch paths. Only the selected decisions change in the first one.
const arrow=(id,d,route='')=>`<path d="M${d}" class="s9-arrow" marker-end="url(#${id})" ${route?`data-route="${route}"`:''}/>`;
const figure=(id,w,h,alt,body)=>`<figure class="drawing"><svg viewBox="0 0 ${w} ${h}" class="s9-rule" role="img" aria-label="${alt}">
  <defs><marker id="${id}" markerWidth="5" markerHeight="5" refX="5" refY="2.5" orient="auto"><path d="M0 0L5 2.5L0 5Z" fill="#154c3e"/></marker></defs>
  ${body}</svg><button class="enlarge">Enlarge diagram ⤢</button></figure>`;
const sign=(x,y,text)=>`<text x="${x}" y="${y}">${text}</text>`;
const diamond=(x,y,w,label,id='')=>`<g transform="translate(${x} ${y})" ${id?`data-route="${id}"`:''}><path class="diamond" d="M0 -32L${w} 0L0 32L-${w} 0Z"/>${sign(0,6,label)}</g>`;
const io=(x,y,text,route='')=>`<g transform="translate(${x} ${y})" ${route?`data-route="${route}"`:''}><path class="io" d="M-74 -18H86L74 18H-86Z"/>${sign(0,6,text)}</g>`;
const terminal=(x,y,text)=>`<g transform="translate(${x} ${y})"><rect x="-55" y="-16" width="110" height="32" rx="16"/>${sign(0,6,text)}</g>`;

const symbols=figure('s9-symbol-arrow',480,290,'A terminator starts or ends a path. INPUT Temperature uses a parallelogram. A calculation uses a rectangle. Temperature below zero is a decision with Yes and No exits.',`
  ${terminal(113,22,'START')}${sign(351,28,'Terminator · start or end')}
  <path class="io" d="M22 56H222L204 98H4Z"/>${sign(113,83,'INPUT Temperature')}${sign(351,83,'Parallelogram · input or output')}
  <rect x="10" y="112" width="206" height="42"/>${sign(113,139,'Cm ← Metres * 100')}${sign(351,139,'Rectangle · processing')}
  <path class="diamond" d="M113 163L223 209L113 255L3 209Z"/>${sign(113,215,'Temperature &lt; 0')}${sign(351,215,'Diamond · Yes or No decision')}
  ${arrow('s9-symbol-arrow','65 272H161')}${sign(351,278,'Direction of flow')}`);

function gatePaths(){
  const path=(d,route)=>arrow('s9-gate-arrow',d,route);
  return figure('s9-gate-arrow',545,370,'Flowchart extract. The first test can stop the rider. Only a Yes reaches the second height test.',`
    ${io(266,25,'INPUT Height')}${path('266 43V76','first')}
    ${diamond(266,108,115,'Height &gt;= 140','first')}
    ${path('151 108H97V167','stop')}${sign(120,98,'No')}
    ${io(97,185,'OUTPUT "Stop"','stop')}
    ${path('266 140V204','second')}${sign(292,177,'Yes')}
    ${diamond(266,236,115,'Height &gt;= 100','second')}
    ${path('381 236H445V317','adult')}${sign(410,226,'No')}
    ${io(445,335,'OUTPUT "Adult"','adult')}
    ${path('266 268V317','solo')}${sign(292,296,'Yes')}
    ${io(266,335,'OUTPUT "Solo"','solo')}`);
}
const gates=`<div class="split s9-gates"><div>
  <p>Use whole centimetres. Below 100, stop. From 100 to 139, ride with an adult. From 140, ride alone.</p>
  <div class="s9-choices"><label>Height (cm) <select>${[99,100,120,139,140].map(n=>`<option${n===120?' selected':''}>${n}</option>`).join('')}</select></label>
  <button type="button" class="primary" data-gate="run">Trace</button></div>
  <p role="status">Predict the message for 120. Does the second decision run?</p>
  <div class="s9-choices"><button type="button" data-gate="swap">Swap the tests</button><button type="button" data-gate="reset">Reset</button></div>
  <noscript>The first test blocks 120. Check 100 first, then check 140 on the Yes branch.</noscript>
</div>${gatePaths()}</div>`;

function markerPaths(){
  const path=d=>arrow('s9-count-arrow',d);
  return figure('s9-count-arrow',514,470,'Read until minus one. Initialise Count. Read again until 99, counting each intervening value. Output the count.',`
    ${terminal(196,18,'START')}${path('196 34V53')}
    ${io(196,71,'INPUT Value')}${path('196 89V107')}
    ${diamond(196,139,96,'Value = −1')}${path('100 139H30V71H116')}${sign(66,129,'No')}
    ${path('196 171V191')}${sign(227,186,'Yes')}
    <rect x="120" y="191" width="152" height="34"/>${sign(196,214,'Count ← 0')}
    ${path('196 225V245')}${io(196,263,'INPUT Value')}
    ${path('196 281V301')}${diamond(196,333,96,'Value = 99')}
    ${path('292 333H339')}${sign(313,322,'No')}
    <rect x="339" y="309" width="169" height="48"/>${sign(424,339,'Count ← Count + 1')}
    ${path('424 309V263H276')}
    ${path('196 365V382')}${sign(227,380,'Yes')}${io(196,400,'OUTPUT Count')}
    ${path('196 418V436')}${terminal(196,452,'END')}`);
}
const markers=`<div class="split s9-markers"><div>
   <p>Put a finger on each input symbol in turn. What happens at the first 99?</p>
   <div class="s9-stream"><b>99</b><b>−1</b><b>8</b><b>99</b></div>
   <p>The upper loop waits for −1. Only the lower loop can change Count. Every return path must reach a new input.</p>
   <div class="feedback"><details class="answer"><summary>Check this run and the shortest run</summary><div>The first 99 is ignored. Only 8 is counted, so the output is 1. With −1 followed by 99, the output is 0.</div></details></div>
</div>${markerPaths()}</div>`;
const bands=`<div class="split s9-parking"><div>
  <p>Parking costs 2 per complete hour for stays up to 3 hours. Above 3 hours the rate is 3 for <b>every</b> complete hour.</p>
  <p>Compare 3.0 with 3.5 hours. Which part of the bill changes?</p>
  <label>Hours parked <output>3.5</output>
    <input type="range" min="1" max="5" value="3.5" step="0.1" aria-label="Hours parked">
  </label>
  <div class="s9-choices"><button type="button" class="primary" data-bill="show">Check fee</button><button type="button" data-bill="reset">Reset</button></div>
</div><div class="s9-meter">
  <div>Full duration <b>3.5 h</b></div>
  <div class="s9-hours" aria-hidden="true">${[1,2,3,4,5].map(n=>`<span><i style="width:${n<=3?100:n===4?50:0}%"></i><b>${n} h</b></span>`).join('')}</div>
  <p>How many whole hours? Which rate?</p>
  <output aria-live="polite">Choose the rate using the original time. Then discard the fraction.</output>
  <noscript>3.5 hours selects 3 per hour. Three whole hours cost 9. Taking whole hours first would give 6.</noscript>
</div></div>`;

export default function lessons({S,table,note,compare,trace,lab,write,task,graphic,show}){
  return [
    S(2,'Abstraction',{special:'abstraction'},
      {afterPaper:true,id:'s9-u02',title:'Can one total answer both requests?',html:performances},
      {...task(2,'check'),afterPaper:true}),
    S(3,'Identifier tables',compare('An algorithm is a sequence of precise steps to solve a problem. To bill Mina, read the quantity, multiply by 25.00 and display the price. She wants 3 tickets and has not paid. Give each variable a name (identifier) and a type.',
      ['Example','Purpose','Identifier','Data type'],['"Mina"','Buyer’s name (text)','Buyer','STRING'],['3','Number of tickets (whole)','Quantity','INTEGER'],['25.00','Price per ticket (may include cents)','TicketPrice','REAL'],['FALSE','Is the bill paid in full?','HasPaid','BOOLEAN']),
      {...compare('A variable can change value. Declaring its type alone gives it no initial value. A constant stays fixed during a run. Write CONSTANT TicketPrice = 25.00 to name this fixed price.',
        ['Identifier','Before sales','Mina buys 3','Arun buys 2'],['TicketPrice · constant','25.00','25.00','25.00'],['Quantity · input','No value yet','3','2'],['TicketsSold · running count','Set to 0','0 + 3 = 3','3 + 2 = 5']),
        id:'s9-u03--values',title:'Which values can change?'}),
    S(4,'Sequence and assignment',trace('Pseudocode describes an algorithm for a person to follow. Read in order. DECLARE gives a name and type. The buyer enters 2. The * multiplies by 25.00 per ticket. ← stores the result. OUTPUT displays it.',
      'DECLARE Quantity : INTEGER\nDECLARE Total : REAL\nINPUT Quantity\nTotal ← Quantity * 25.00\nOUTPUT Total',
      table(['Line','Quantity','Total','Output'],['3','2','—','—'],['4','2','50.00','—'],['5','2','50.00','50.00'])),
      lab(4,'Enter 3. We omit the declarations. Which statement stores 75.00? Which displays it? Move OUTPUT before the calculation. What goes wrong?'),
      {...compare('A quoted string is literal text. An unquoted identifier stands for its stored value. One statement can process data and also display the result.',
        ['Statement','What it does','Screen'],['INPUT Quantity','Read 3','—'],['Total ← Quantity * 25.00','Store the product','—'],['OUTPUT "Total"','Display the literal text','Total'],['OUTPUT "Total", Total','Display the label and the stored value','Total 75'],['OUTPUT Quantity * 25.00','Multiply and display','75']),
        id:'s9-u04--output',title:'What will the customer actually see?'}),
    S(5,'From instructions to pseudocode',trace('Pseudocode expresses the steps of an algorithm in a standard form. Read a length in metres. Convert it to centimetres. Display the result once. Match each verb to a statement.',
      'DECLARE Metres, Cm : REAL\nINPUT Metres\nCm ← Metres * 100\nOUTPUT Cm',table(['Action','Test data'],['Read','1.25 m'],['Multiply','1.25 × 100'],['Display','125']))),
    S(6,'Selection with IF',trace('Back at the ticket desk, Subtotal already holds 50.00 for two tickets. Student tells us whether the buyer qualifies for 10% off. IF selects THEN for TRUE, ELSE for FALSE. Both paths reach OUTPUT.',
      'IF Student THEN\n    Total ← Subtotal * 0.90\nELSE\n    Total ← Subtotal\nENDIF\nOUTPUT Total',table(['Subtotal','Student','Output'],['50.00','TRUE','45.00'],['50.00','FALSE','50.00'])),
      lab(6,'Try the same two tickets twice, changing only Student. This version sets Total to the full price first. Why does it work without ELSE?'),
      {...trace('Paid is the amount received (REAL). HasPaid records whether it covers Total (BOOLEAN). Here >= means greater than or equal to. Which test accepts exact payment?',
        'IF Paid >= Total THEN\n    OUTPUT "Paid"\nELSE\n    OUTPUT "Too little"\nENDIF',table(['Paid','Total','Paid > Total','Paid >= Total'],['44.99','45','FALSE','FALSE'],['45.00','45','FALSE','TRUE'],['45.01','45','TRUE','TRUE'])),
        id:'s9-u06--equal',title:'Which branch includes equality?'}),
    S(7,'Drawing a decision',{html:`<div class="split"><div><p>A sensor measures temperature. The program tests whether it is below zero and displays a message. Sketch the symbols for these actions. Which one needs two exits?</p>
      <p>The rectangle shows the earlier metres calculation. Does this temperature test need a calculation?</p></div>${symbols}</div>`},
      note('Use a diamond for the condition. Label both exits. Show exactly one output on each possible path. Trace 0 and −1 to check where zero goes.',
      graphic('cold.svg','Flowchart for a temperature test with Frost and Clear outputs.'),'Trace both paths')),
    S(9,'Compound conditions',trace('A quantity must be at least 1 and no more than 8. AND needs both tests to be true. OR needs at least one. NOT reverses the result.',
      'Fits ← (Quantity >= 1) AND (Quantity <= 8)\nReject ← (Quantity < 1) OR (Quantity > 8)',
      table(['Quantity','>= 1','<= 8','Fits'],['0','No','Yes','FALSE'],['1','Yes','Yes','TRUE'],['8','Yes','Yes','TRUE'],['9','Yes','No','FALSE'])),
      lab(8,'Try quantity 0 with AND, then OR. Which comparison stays true? Try NOT on the whole AND expression. What does TRUE mean now?'),
      {id:'s9-u08--gates',title:'Can a test make the middle range unreachable?',html:gates}),
    S(11,'Counting and totalling',trace('Iteration repeats instructions. Here FOR gives Index the values 1 to 4. On each pass, read the old Total, add Quantity, then replace Total.',
      'Total ← 0\nFOR Index ← 1 TO 4\n    INPUT Quantity\n    Total ← Total + Quantity\nNEXT Index\nOUTPUT Total',
      table(['Index','Quantity','New total'],['1','2','0 + 2 = 2'],['2','1','2 + 1 = 3'],['3','3','3 + 3 = 6'],['4','2','6 + 2 = 8'])),
      lab(10,'Trace 2, 1, 3, 2. How many inputs and outputs occur? Now move Total ← 0 inside the loop. Which earlier inputs are lost?'),
      lab(11,'Try 2, −1, 3. Track all inputs read. Matches counts only positive inputs. Total adds only those inputs. Otherwise skip both assignments. What changes at −1?'),
      write('accumulate')),
    S(13,'WHILE and REPEAT',trace('Read non-negative quantities. Zero is a sentinel, a value reserved to end the input. WHILE tests before adding. It repeats while its condition is true.',
      'Total ← 0\nINPUT Quantity\nWHILE Quantity > 0\n    Total ← Total + Quantity\n    INPUT Quantity\nENDWHILE\nOUTPUT Total',
      table(['Inputs','Additions','Output'],['2, 1, 0','2','3'],['0','0','0'])),
      lab(12,'Try 2, 1, 0 and then 0 alone. Count how often each INPUT runs. Why is there one before the loop and another inside?'),
      trace('REPEAT runs the body once before checking its UNTIL condition. It stops on TRUE. Here 0 is invalid and must trigger another attempt.',
        'REPEAT\n    INPUT Quantity\nUNTIL Quantity > 0\nOUTPUT Quantity',table(['Input','Exit test','Action'],['0','FALSE','Repeat'],['−2','FALSE','Repeat'],['3','TRUE','Display 3']),'REPEAT tests after the input'),
      lab(13,'Try 3 alone, then 0, −2, 3. Compare the number of attempts. What would happen if the exit comparison were reversed?'),
      task(13,'check')),
    S(14,'Convert between representations',trace('Structured English says to start at zero, add three quantities and display the total. In the chart I is Index and Q is Quantity. Find the start and test for FOR, then the increment for NEXT.',
      'Total ← 0\nFOR I ← 1 TO 3\n    INPUT Q\n    Total ← Total + Q\nNEXT I\nOUTPUT Total',graphic('sumThree.svg','Count-controlled loop to add three inputs.')),
      lab(14,'Use 2, 1, 3. Here WHILE makes the FOR counter explicit. Locate the initial index, its update and the final failed test, then trace the output.'),task(14,'check')),
    S(15,'Two stopping conditions',trace('Ignore readings until −1 arrives. Then count readings up to, but excluding, 99. The symbol <> means “not equal to”.',
      'REPEAT\n    INPUT Value\nUNTIL Value = -1\nCount ← 0\nINPUT Value\nWHILE Value <> 99\n    Count ← Count + 1\n    INPUT Value\nENDWHILE\nOUTPUT Count',
      table(['Input','Phase','Count'],['99','Waiting','—'],['−1','Start','0'],['8','Collect','1'],['99','Stop','1'])),
      {title:'Plan the two loops',html:markers}),
    S(16,'Decomposition',note('Decomposition breaks a problem into smaller sub-problems. Each module handles one job. Read this chart from the parent task to its three parts. Which job needs the current stock?',
      {special:'modules'}),
      {...compare('Now charge for the tickets. A function returns a value the caller can use. A procedure can carry out an action, such as displaying a receipt. What must the calculation return so payment can continue?',
        ['Module','Responsibility','Example result'],['CheckSeats','Compare Quantity with PlacesLeft.','2 fits within 8'],['CalculateCharge','Apply the discount to the subtotal.','2 × 25.00 × 0.90 = 45.00'],['TakePayment','Check Paid against Charge and find change.','50.00 pays 45.00 with 5.00 change']),title:'Give each module one job'},
      lab(16,'The caller is the part asking for the calculation. RETURN gives it a value to use. Switch to Only display and check whether Charge receives 45.00.')),
    S(17,'Stepwise refinement',compare('Decomposition gives each module a job. Refinement expands one job into precise steps. Repeat until a programmer could implement each action without guessing a rule.',
      ['Level','Refine “complete payment”'],['Goal','Complete the sale.'],['Outline','Read the payment, check it and report the result.'],['Exact test','Compare Paid with Total. An exact payment is enough.'],['Success','Find Paid − Total. Reduce PlacesLeft by Quantity and confirm.'],['Failure','Report insufficient payment. Leave PlacesLeft unchanged.']),
      lab(17,'Start with Complete the payment. Check the outline, then select Programmable operations. Remove a required update. Can the programmer still tell what happens to the stock?'),
      {id:'s9-u17--words',title:'Write a refinement in words',paperTask:{
        prompt:'A club takes four donations. Count those worth at least 5 dollars. Display the count after the last donation. Outline five steps in words. Check your steps with 3, 5, 7, 2.',
        answer:'1. Set the count to zero.\n2. Read the next donation.\n3. If the donation is at least 5 dollars, increase the count by one.\n4. Repeat steps 2 and 3 until four donations have been read.\n5. Display the count once. The example gives 2.'}}),
    S(18,'Test a complete transaction',note('Reset to eight free seats for each row. Each ticket costs 25.00. A student pays 90% of the subtotal. Check the quantity before asking for payment. Predict the change and remaining places.',
      table(['Student request','Amount paid','What to check'],['2 tickets','45.00','Exact payment'],['2 tickets','44.99','One cent short'],['9 tickets','Do not ask','Too many seats'])) ,
      lab(18,'Keep Student selected. Compare exact payment with one cent short. Then request 9 places. Which two paths leave 8 places available?'),
      task(18,'check')),
    S(19,'Refine a rule with bands',{html:bands},
      {...compare('Discarding a fraction means keeping only complete units. Use the original time to select the rate. Test equality before deciding which branch owns a limit.',
        ['Hours','Whole hours','Rate per hour','Bill'],['2.9',2,2,4],['3.0',3,2,6],['3.1',3,3,9]),
        id:'s9-u19--units',title:'Why does 0.1 hour change the rate?'}),
    S(20,'Design an algorithm from a brief',note('A hire desk starts with five devices. Handle three requests in sequence, carrying stock forward. Display the number of successful hires. Which step changes stock?',
      table(['Requirement','Design decision'],['3 requests','Count-controlled outer loop'],['1 to stock available','Only valid orders reach payment.'],['4 per unit + 10 per order','Display the charge before reading Paid.'],['Insufficient payment','Keep both stock and the success count unchanged.'])),
      trace('Initialise the long-term values once. Each request has its own Quantity. On paper, replace the comment with a check and the two actions that update the saved values.',
        'DevicesLeft ← 5\nSuccesses ← 0\nFOR I ← 1 TO 3\n    INPUT Quantity\n    IF (Quantity >= 1) AND (Quantity <= DevicesLeft) THEN\n        // Charge and check payment\n    ELSE\n        OUTPUT "Unavailable"\n    ENDIF\nNEXT I\nOUTPUT Successes',
        table(['Request','Quantity','Paid'],[1,2,'20.00'],[2,4,'—'],[3,3,'21.00']),'Place the loop and the stock check'),
      trace('Insert this inside the valid branch. Start with 5 devices. The first hire costs 18.00, leaving 2.00 change. Which test prevents the second request from reaching this code?',
        'Charge ← Quantity * 4.00 + 10.00\nOUTPUT Charge\nINPUT Paid\nIF Paid >= Charge THEN\n    DevicesLeft ← DevicesLeft - Quantity\n    Successes ← Successes + 1\n    OUTPUT "Confirmed", Paid - Charge\nELSE\n    OUTPUT "Insufficient payment"\nENDIF',
        table(['Quantity','Payment','Left','Hires'],['2','20.00',3,1],['4','Unavailable',3,1],['3','21.00',3,1]),'Track what survives each request'),
      {...trace('Average only positive readings. Count is the number of positive readings. You cannot divide by zero. Which two values contribute to 9? Why is there no mean for 0, −1?',
        'IF Count > 0 THEN\n    OUTPUT Total / Count\nELSE\n    OUTPUT "No readings"\nENDIF',table(['Readings','Total','Count','Result'],['4, 0, 5',9,2,'4.5'],['0, −1',0,0,'No readings'])),
        id:'s9-u20--mean',title:'What if no readings qualify?'},
      task(20,'check'))
  ];
}


// E067 assesses the choice of fields. Change the task after the paper, then test the new model.
const performances=`<div class="split s9-shows">
  <div><p>There are two performances. Can a group of two attend the show it wants?</p>
    <p>Each <b>field</b> stores a fact, such as the show ID or free seats. Compare the request with that show’s free seats. We assume the group can sit apart.</p>
    <div class="s9-choices"><label>Show <select name="show"><option>A</option><option>B</option></select></label>
    <label>Tickets <select name="tickets">${[1,2,8,9].map(n=>`<option${n===2?' selected':''}>${n}</option>`).join('')}</select></label></div>
    <button data-seat="check" class="primary">Test both models</button> <button data-seat="reset">Reset</button>
  </div><div>
    <figure><figcaption>One record per performance</figcaption>
    ${['A','B'].map((id,i)=>`<div class="s9-performance" data-show="${id}"><strong>${id}</strong><span aria-hidden="true">${Array.from({length:8},()=>`<i>${i?'×':''}</i>`).join('')}</span><b>${i?0:8} free</b></div>`).join('')}
    <figcaption>One total for the venue <strong>8 free</strong></figcaption></figure>
    <div role="status">Predict the result for A. Now try B. What information does the total lose?</div>
    <noscript>Only A has space for two. A single total of eight would also accept B by mistake.</noscript>
  </div></div>`;

export function refine(c){
  const unit=i=>c.groups[i-1];
  // Introduce the loop-specific scoring points only with the loop examples.
  for(const i of [4,5])unit(i).examTips=[evidence['S9.05'][0]];
  unit(10).examTips=[evidence['S9.05'][1],evidence['S9.06'][0]];
  unit(11).examTips=evidence['S9.06'];
  const steps=(i,items,map)=>{
    unit(i).steps=items;
    unit(i).stepMap={explain:map};
  };
  const example=(i,title,setup,items,conclusion,map)=>{
    unit(i).worked={title,setup,steps:items,conclusion};
    unit(i).stepMap={...unit(i).stepMap,worked:map};
  };
  const grid=(headers,...rows)=>({headers,rows});
  // A change of purpose must change either the rule or the retained facts.
  steps(1,[
    {title:'Give a method another person could follow',body:'An algorithm specifies operations in order. “Sell tickets” leaves the method open. What can a volunteer actually do?',table:grid(['Action','Trial'],['Read the number','3'],['Multiply by the unit price','3 × 25.00'],['Display the bill','75.00'])},
    {title:'Keep facts that can change the result',body:'For a receipt, changing blue to red leaves the bill unchanged. For a poster, the same colour matters. Justify each choice by naming its use.',table:grid(['Task','Keep','Why'],['Calculate a bill','Quantity and price','Find the product'],['Print a poster','Colour, title and price','Match the advertised design'])},
    {title:'Separate data from actions',body:'A customer cancels two seats. Which facts identify the booking? Which operations change the data?',table:grid(['Retained fact','Action'],['Booking ID','Find the booking'],['Seats booked','Add 2 back to the free seats'],['Contact number','Send a confirmation'])}
  ],[1,1,2,2,3,3,3]);
  unit(1).experimentPrompt='Choose basic cost. Which two facts are essential? Keep your selection, switch to the poster task and predict what is missing.';
  unit(2).experimentPrompt='Request two seats. Select quantity and free places only. Check, then add the show ID. Why do requests for A and B now give different decisions?';
  example(2,'What the model cannot tell us','Show C has five free seats. Each trial starts with all five free.',[
    {title:'Match each request to its show',body:'Compare the request with the correct row. Do we also know where the seats are?',table:grid(['Show','Request','Fits?'],['C',4,'Yes, 4 ≤ 5'],['C',6,'No, 6 > 5'])},
    {title:'Test the limit of this model',body:'A group of four wants to sit together. A count of five cannot distinguish these two rows. To answer the new question, record seat positions.',table:grid(['Row · × means taken','Free','Four together?'],['○ ○ ○ ○ ○ × × ×',5,'Yes'],['○ × ○ × ○ × ○ ○',5,'No'])}
  ],'A model can answer only questions supported by the details it keeps.',[1,1,2]);
  unit(3).check.prompt='Quantity has been entered as type 3 and purpose INTEGER. Correct both columns. Does declaring the type also set Quantity to zero?';
  unit(3).summary.model='Paid is a REAL amount. HasPaid is a BOOLEAN flag. With 44.99 received for a 45.00 bill, Paid is 44.99 and HasPaid is FALSE.';
  example(4,'Which way round is the subtraction?','The bill is 75.00. The buyer pays 100.00.',[
    {title:'Store each input before using it',body:'Trace each line in order. Which variable is written on the third line?',code:'INPUT Cost\nINPUT Paid\nChange ← Paid - Cost\nOUTPUT Change'},
    {title:'Check the sign using the meaning of change',body:'Change is the money returned to the buyer. Exact payment returns zero. A negative result for overpayment exposes the reversed subtraction.',table:grid(['Paid','Paid − Cost','Cost − Paid'],['100.00','25.00','−25.00'],['75.00','0.00','0.00'])}
  ],'Subtract the amount due from the payment. Display the stored result.',[1,2,2]);
  // Students see a new diagram when checking their own drawing.
  unit(7).challenge.answerFlow=surveyFlow;
  unit(7).check={
    prompt:'Draw a flowchart to read Height in cm. Display “Enter” for 120 or more, otherwise “Wait”. End after one message. Write the same rule in pseudocode.',
    answer:'119 must give Wait. Both 120 and 121 give Enter.',
    solutions:[{type:'diagram',html:heightChart},{type:'code',text:'INPUT Height\nIF Height >= 120 THEN\n    OUTPUT "Enter"\nELSE\n    OUTPUT "Wait"\nENDIF'}]
  };
  steps(7,[
    {title:'Find the path that rejoins',body:'Put common operations after the branches meet. For the student route, change the price. The other route must still reach the single output.',code:'Total ← Subtotal\nIF Student THEN\n    Total ← Subtotal * 0.90\nENDIF\nOUTPUT Total'},
    {title:'Does every visit count as a success?',body:'New task. Stop once two customers have each requested one ticket. Count every visit in Attempts. Add 1 to Singles only for one ticket. Both paths reach the same test. Is Singles now 2?',table:grid(['Request','Attempts','Singles','Stop?'],[2,1,0,'No'],[1,2,1,'No'],[1,3,2,'Yes'])},
    {title:'Keep the maximum and the total separately',body:'New task. Find the maximum and mean of three readings. Start Best at the first reading. Replace it only for a larger value. Both paths must add the reading to Total.',table:grid(['Reading','Best','Total'],[3,3,3],[8,8,11],[5,8,16],['Mean','—','16 / 3 ≈ 5.33'])}
  ],[1,1,1,1,2,3]);
  steps(8,[
    {title:'Try to break the rule',body:'Which operator rejects both 0 and 9? The lower and upper bounds must hold together. Use NOT around the complete valid test to reject a quantity.',table:grid(['Q','Q ≥ 1','Q ≤ 8','AND','OR'],[0,'F','T','F','T'],[1,'T','T','T','T'],[8,'T','T','T','T'],[9,'T','F','F','T'])},
    {title:'Simplify one part at a time',body:'P OR NOT P is always TRUE. In (P OR NOT P) AND Ready, only Ready can change the answer.',table:grid(['P','NOT P','P OR NOT P'],['TRUE','FALSE','TRUE'],['FALSE','TRUE','TRUE'])},
    {title:'Turn arithmetic into a truth value',body:'MOD gives the remainder after division. Seven divided by two leaves one. Test the comparison before applying OR.',table:grid(['N','N MOD 2 = 0','Staff','Result with OR'],[7,'FALSE','FALSE','FALSE'],[7,'FALSE','TRUE','TRUE'],[8,'TRUE','FALSE','TRUE'])}
  ],[1,1,1,1,2,3]);
  unit(9).check.prompt='Eight seats remain. The buyer requests two seats but pays only 40.00 of the 45.00 due. The program subtracts Quantity from PlacesLeft before testing Paid >= Total. What goes wrong? Where should the update go?';
  unit(9).experimentPrompt='First request 0 tickets. Which inputs does the program skip? Change only the quantity to 2 and find the first statement that was previously skipped.';
  steps(11,[
    {title:'Read the headings first',body:'The same statement can have more than one role. A function is a named block that returns a value. Here Qualifies returns TRUE or FALSE.',table:grid(['Statement','Control structure','Other action'],['IF Qualifies(Value) THEN','Selection','Call the function'],['WHILE More() DO','Iteration','Call the function'],['Total ← Total + Value','None','Calculate and store'])},
    {title:'Recognise parts of a larger structure',body:'CASE selects one alternative. For a ticket menu, 1 selects Adult, 2 selects Child. OTHERWISE runs only if no label matches. What happens for 3?',table:grid(['Fragment','Belongs to','Why'],['UNTIL Done','REPEAT loop','Tests whether to stop'],['CASE OF Choice','Selection','1 Adult, 2 Child'],['OTHERWISE','CASE selection','Show menu again'],['INPUT Value','Input','Reads a supplied value'])}
  ],[1,1,1,1,1,2]);
  unit(12).check.prompt='Trace the code with 0, then with 4 followed by 0. If you remove the second INPUT, which run stops and which keeps repeating?';
  unit(12).check.code='Total ← 0\nINPUT Quantity\nWHILE Quantity > 0\n    Total ← Total + Quantity\n    INPUT Quantity\nENDWHILE\nOUTPUT Total';
  unit(13).check.prompt='Prompt for an integer until it is positive, then display it. Use WHILE. Where do the first and later inputs go?';
  steps(14,[
    {title:'Translate a repetition into an update',body:'Build a string of N copies of K. The empty string starts with no characters. The & operator joins text. Which statement guarantees the loop ends?',code:'Result ← ""\nWHILE N > 0\n    Result ← Result & "K"\n    N ← N - 1\nENDWHILE\nOUTPUT Result'},
    {title:'Check the exit path too',body:'For N = 2 follow the same test three times. If N starts at zero, the program still reaches OUTPUT and displays an empty string.',table:grid(['N before test','N > 0','Result after action'],[2,'TRUE','K'],[1,'TRUE','KK'],[0,'FALSE','Output KK'])},
    {title:'Track a position separately from a value',body:'Number the readings from 1. Start with the first reading as Best. Whenever a smaller value appears, save both the new value and its position. Which column answers “where”?',table:grid(['Position','Reading','Best','Position of best'],[1,8,8,1],[2,3,3,2],[3,6,3,2])},
    {title:'A count can differ from a position',body:'For each non-empty name, display it and add one to Count. Always move to the next position, even on the blank entry. Output Count after the loop.',table:grid(['Position','Name','Count','Name displayed'],[1,'Min',1,'Min'],[2,'""',1,'—'],[3,'Kai',2,'Kai'])}
  ],[1,1,1,1,2,2,3,4]);
  steps(15,[
    {title:'When does a marker count as data?',body:'Wait for −1. Then count values until 99. While waiting, 99 has no special role. Once counting starts, another −1 is ordinary data.',table:grid(['Read','Phase','Action'],[99,'Wait','Ignore'],['−1','Wait','Start'],['−1','Collect','Count 1'],[99,'Collect','Stop'])},
    {title:'Add a limit on storage',body:'New task, no start marker. Store inputs from slot 1. Stop before storing 99 or as soon as all three slots are full. To display in reverse, start at the last filled slot.',table:grid(['Input stream','Stored','Next free','Unread'],['99, 4','None',1,'4'],['8, 2, 99','8, 2',3,'None'],['8, 2, 6, 4','8, 2, 6',4,'4'])},
    {title:'Stop as soon as a limit is exceeded',body:'Now scan a production line. Replace the storage limit with a fault limit. Move on after a good item or an allowed fault. Stop on the third fault.',table:grid(['Result','Faults','Action'],['Bad',1,'Continue'],['Good',1,'Continue'],['Bad',2,'Continue'],['Bad',3,'Stop'])}
  ],[1,1,1,1,2,3,3]);
  unit(15).check.prompt='Wait for the first 27. Sum all later values up to but excluding the first 0 after that 27. Draw a flowchart and trace 27, 0 and then 0, 27, 27, 0. Which 27 is added?';
  // Reuse the worked diagram with separate SVG ids for this second copy.
  const sentinel=c.lessons.flatMap(l=>l.pastPaperQuestions).find(p=>p.id==='E071').solution.find(a=>a.name==='sentinel-flow');
  unit(15).check.solutions=[{type:'diagram',html:sentinel.html.replaceAll('paper-E071-','sum-check-')}];
  unit(15).experimentPrompt='After the paper, trace 0, 5, 27, 4, 27, 0. Point to the input that starts the sum and the later input that adds 27.';
  steps(16,[
    {title:'Give a module a test of its own',body:'CheckPlaces receives the request and the free seats. You can test it before payment is written. Which single module should change when a discount changes?',table:grid(['Module','Input','Result'],['CheckPlaces','2 requested, 0 free','FALSE'],['CalculateCharge','2 at 25, student','45.00'],['CompletePayment','50 paid, 45 due','5.00 change'])},
    {title:'Follow the data across the split',body:'A school cancels an event. Use the order ID to follow one notification. If no message arrives, which intermediate result would you inspect first?',table:grid(['Module','Uses','Supplies'],['FindOrders','Event code','Order IDs'],['GetContact','Order ID','Address'],['MakeNotice','Event and time','Message'],['SendNotice','Address and message','Delivery status'])},
    {title:'Test a shared calculation once',body:'Two desks call the same price routine. Change a price rule in one place. Save each stage’s output so you can isolate a fault.',table:grid(['Stage','Expected','Actual'],['Pricing','45.00','45.00'],['Change from 50','5.00','0.00'])}
  ],[1,1,1,1,1,2,3]);
  unit(17).check.answer='Outline: read quantity and student status, calculate the normal price, apply the discount if it is due, then display the charge.\nINPUT Quantity\nINPUT Student\nTotal ← Quantity * 25.00\nIF Student THEN\n    Total ← Total * 0.90\nENDIF\nOUTPUT Total';
  unit(18).check.prompt='Read Quantity and PlacesLeft. Reject requests outside 1 to PlacesLeft. Otherwise read Student, apply 10% off the 25.00 ticket price for students and display the bill. Read Paid. If sufficient, confirm and show change and new stock. Otherwise report insufficient payment. Write pseudocode. Trace (1, 1, FALSE, 25.00) and (0, 8).';
  unit(19).experimentPrompt='After the paper, select Award shop reward points. Compare 100.00 and 100.50. Select programmable operations and test what happens when you discard the fraction before choosing the rate.';
  unit(19).check.prompt='For amounts below 10 award 5 points per whole dollar. From 10 to 100 inclusive award 7. Above 100 award 10. Use one rate for the entire purchase. Give a five-step refinement in words, then calculate the points for 10.00 and 100.00.';
  example(19,'What happens either side of a rate change?','A venue awards 2 points per complete hour up to 6 hours, then 4 per complete hour for the whole visit if it lasts longer.',[
    {title:'Choose the rate before taking whole hours',body:'Which two visits have the same number of whole hours? Compare the original duration with 6 before dropping the fraction.',table:grid(['Duration','Rate','Whole hours','Points'],[5.9,2,5,10],[6,2,6,12],[6.1,4,6,24])}
  ],'The last two visits both contain six full hours. The extra fraction changes the rate.',[1,1,1]);
}

const heightChart=`<svg viewBox="0 0 510 360" role="img" aria-label="Height decision at 120 centimetres. Both paths lead to End." class="s9-rule">
  <defs><marker id="height-tip" markerWidth="5" markerHeight="5" refX="5" refY="2.5" orient="auto"><path d="M0 0L5 2.5L0 5Z" fill="#154c3e"/></marker></defs>
  ${terminal(255,22,'Start')}${arrow('height-tip','255 38V65')}${io(255,83,'INPUT Height')}
  ${arrow('height-tip','255 101V135')}${diamond(255,167,118,'Height &gt;= 120')}
  ${arrow('height-tip','137 167H112V226')}${sign(85,185,'Yes')}${io(112,244,'OUTPUT "Enter"')}
  ${arrow('height-tip','373 167H398V226')}${sign(425,185,'No')}${io(398,244,'OUTPUT "Wait"')}
  ${arrow('height-tip','112 262V298H255V318')}${arrow('height-tip','398 262V298H255')}${terminal(255,334,'End')}
</svg>`;
