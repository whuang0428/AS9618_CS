import {evidence} from './evidence.mjs';
import {surveyFlow} from './illustrations.mjs';

// Position numbers match the original syllabus groups. A lab occupies one
// teaching slot and links to a separately addressable full experiment.
export default function lessons({S,lab,task}){
  const demo=id=>({id,walk:true});
  const check=position=>task(position,'check');
  return [
    S(2,'Abstraction',demo('s9-u01'),
      {...demo('s9-u02'),afterPaper:true},{...check(2),afterPaper:true}),
    S(3,'Identifier tables',demo('s9-u03'),demo('s9-u03--values')),
    S(4,'Sequence and assignment',demo('s9-u04'),
      lab(4,'Enter 3. We omit the declarations. Which statement stores 75.00? Which displays it? Move OUTPUT before the calculation. What goes wrong?'),demo('s9-u04--output')),
    S(5,'Structured English to pseudocode',demo('s9-u05')),
    S(6,'Selection with IF',demo('s9-u06'),
      lab(6,'Try the same two tickets twice, changing only Student. This version sets Total to the full price first. Why does it work without ELSE?'),demo('s9-u06--equal')),
    S(7,'Flowchart symbols',demo('s9-u07'),demo('s9-u07--part2')),
    S(9,'Compound conditions',demo('s9-u08'),
      lab(8,'Try quantity 0 with AND, then OR. Which comparison stays true? Try NOT on the whole AND expression. What does TRUE mean now?'),demo('s9-u08--gates')),
    S(11,'Counting and totalling',demo('s9-u10'),
      lab(10,'Trace 2, 1, 3, 2. How many inputs and outputs occur? Now move Total ← 0 inside the loop. Which earlier inputs are lost?'),
      lab(11,'Try 2, −1, 3. Track all inputs read. Matches counts only positive inputs. Total adds only those inputs. Otherwise skip both assignments. What changes at −1?'),
      demo('s9-u10--accumulate')),
    S(13,'WHILE and REPEAT',demo('s9-u12'),
      lab(12,'Try 2, 1, 0 and then 0 alone. Count how often each INPUT runs. Why is there one before the loop and another inside?'),demo('s9-u12--part3'),
      lab(13,'Try 3 alone, then 0, −2, 3. Compare the number of attempts. What would happen if the exit comparison were reversed?'),check(13)),
    S(14,'Convert between representations',demo('s9-u14'),
      lab(14,'Use 2, 1, 3. Here WHILE makes the FOR counter explicit. Locate the initial index, its update and the final failed test, then trace the output.'),check(14)),
    S(15,'Two stopping conditions',demo('s9-u15'),demo('s9-u15--part2')),
    S(16,'Decomposition',demo('s9-u16'),demo('s9-u16--part2'),
      lab(16,'The caller is the part asking for the calculation. RETURN gives it a value to use. Switch to Only display and check whether Charge receives 45.00.')),
    S(17,'Stepwise refinement',demo('s9-u17'),
      lab(17,'Leave the shop rewards extension until after E074. Start with Complete the payment. Check the outline, then select Programmable operations. Remove a required update. Can the programmer still tell what happens to the stock?'),
      {id:'s9-u17--words',title:'Write a refinement in words',paperTask:{
        prompt:'A club takes four donations. Count those worth at least 5 dollars. Display the count after the last donation. Outline five steps in words. Check your steps with 3, 5, 7, 2.',
        answer:'1. Set the count to zero.\n2. Read the next donation.\n3. If the donation is at least 5 dollars, increase the count by one.\n4. Repeat steps 2 and 3 until four donations have been read.\n5. Display the count once. The example gives 2.'}}),
    S(18,'Test a complete transaction',demo('s9-u18'),
      lab(18,'Keep Student selected. Compare exact payment with one cent short. Then request 9 places. Which two paths leave 8 places available?'),check(18)),
    S(19,'Rate bands',demo('s9-u19'),demo('s9-u19--units')),
    S(20,'Design an algorithm from a brief',demo('s9-u20'),demo('s9-u20--part2'),
      demo('s9-u20--part3'),demo('s9-u20--mean'),check(20))
  ];
}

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

const arrow=(id,d,route='')=>`<path d="M${d}" class="s9-arrow" marker-end="url(#${id})" ${route?`data-route="${route}"`:''}/>`;
const sign=(x,y,text)=>`<text x="${x}" y="${y}">${text}</text>`;
const diamond=(x,y,w,label,id='')=>`<g transform="translate(${x} ${y})" ${id?`data-route="${id}"`:''}><path class="diamond" d="M0 -32L${w} 0L0 32L-${w} 0Z"/>${sign(0,6,label)}</g>`;
const io=(x,y,text,route='')=>`<g transform="translate(${x} ${y})" ${route?`data-route="${route}"`:''}><path class="io" d="M-74 -18H86L74 18H-86Z"/>${sign(0,6,text)}</g>`;
const terminal=(x,y,text)=>`<g transform="translate(${x} ${y})"><rect x="-55" y="-16" width="110" height="32" rx="16"/>${sign(0,6,text)}</g>`;
const heightChart=`<svg viewBox="0 0 510 360" role="img" aria-label="Height decision at 120 centimetres. Both paths lead to End." class="s9-rule">
  <defs><marker id="height-tip" markerWidth="5" markerHeight="5" refX="5" refY="2.5" orient="auto"><path d="M0 0L5 2.5L0 5Z" fill="#154c3e"/></marker></defs>
  ${terminal(255,22,'Start')}${arrow('height-tip','255 38V65')}${io(255,83,'INPUT Height')}
  ${arrow('height-tip','255 101V135')}${diamond(255,167,118,'Height &gt;= 120')}
  ${arrow('height-tip','137 167H112V226')}${sign(85,185,'Yes')}${io(112,244,'OUTPUT "Enter"')}
  ${arrow('height-tip','373 167H398V226')}${sign(425,185,'No')}${io(398,244,'OUTPUT "Wait"')}
  ${arrow('height-tip','112 262V298H255V318')}${arrow('height-tip','398 262V298H255')}${terminal(255,334,'End')}
</svg>`;
