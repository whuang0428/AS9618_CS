import {readFileSync} from 'node:fs';
import api from '../player/section11/lesson.js';
import models from '../labs/11/models.js';
import expressions from '../player/section11/expressions.js';
import loops from '../player/section11/loops.js';
import routines from '../player/section11/routines.js';
import calls from '../player/section11/calls.js';
import extraStart from '../player/section11/extra-start.js';
import extraLoops from '../player/section11/extra-loops.js';
import extraCalls from '../player/section11/extra-calls.js';

for(const register of [expressions,loops,routines,calls,extraStart,extraLoops,extraCalls])register(api,models);

export {api};
export const opening=readFileSync(new URL('../player/section11/opening.html',import.meta.url),'utf8');
const units=["expressions","loops","routines","calls","extra-start","extra-loops","extra-calls"];
export const styles=['classroom.css',...units.map(name=>name+'.css')];
export const scripts=['viewer.js','lesson.js',...units.map(name=>name+'.js')];
// The time conversion has its own lab in Extras, outside the main sequence.
export const labs={'program-booking-arithmetic':'program-booking-div-mod--experiment'};
export const notes={
  'program-booking-data--part2':"program-booking-constants",
  'program-booking-assignment':"program-booking-input-output",
  'program-booking-arithmetic':"program-booking-div-mod",
  'program-booking-comparisons--part3':"program-booking-logic",
  'program-booking-if--part2':"program-booking-case",
  'program-booking-for-bounds--part2':"program-booking-for-step",
  'program-running-total':"program-booking-running-total",
  'program-pair-sums':"program-booking-nested-for",
  'program-booking-while--part2':"program-booking-repeat",
  'program-loop-equivalence':"program-booking-loop-polarity",
  'program-capacity-flow':"program-booking-capacity-sentinel",
  'program-next-free':"program-booking-capacity-sentinel",
  'program-booking-structured-english--part2':"program-booking-flowchart",
  'program-flow-while':"program-booking-flowchart",
  'program-booking-string-positions--strings':"program-booking-string-join",
  'program-booking-string-positions--part4':"program-booking-supplied-interface",
  'program-booking-procedure--part2':"program-booking-procedure-interface",
  'program-local-scope':"program-booking-procedure",
  'program-caller-storage':"program-booking-by-reference",
  'program-booking-function-return--func':"program-booking-function-interface",
  'program-count-kept':"program-booking-function-interface",
  'program-booking-repeated-decisions--part3':"program-booking-shared-traversal",
  'program-final-mean':"program-booking-shared-traversal",
  'program-booking-complete-design--booking':"program-booking-complete-control"
};

export const checkpoints={
  'program-booking-constants--check':["A limit fixed for one run","Check the symbol used in a constant definition. Decide which value must stay fixed during this run.",
    grid("Mark up the listing",["Statement","Correction or reason"],[["CONSTANT Limit ← 6",""],["Limit ← 7",""]])],
  'program-booking-input-output--transfer':["Weeks into days","Trace the order at the keyboard and on screen. A prompt is output even when it asks for input.",
    grid("Trace one run on paper",["Event","What appears or is typed?"],[["Prompt",""],["Keyboard","2"],["Result",""]])],
  'program-logic-simplify':["A gate with two signals","Give Busy each possible value. Can it and its opposite be true in the same row?",
    grid("Check all input pairs",["Busy","HasPass","Gate"],[["TRUE","TRUE",""],["TRUE","FALSE",""],["FALSE","TRUE",""],["FALSE","FALSE",""]])],
  'program-case-overlap':["The four menu choices","Mark the first matching label for each choice. Ask what happens to the tests below it.",
    grid("Trace before changing the order",["Choice","First match","Output"],[["1","",""],["2","",""],["3","",""],["4","",""]])],
  'program-case-domain':["Which modes can reach each output?","Keep the permitted input domain separate from the set of written labels. Check only the added value on the second run.",
    grid("Write the input sets on paper",["Output","Modes 1–4","Modes 0–4"],[["Read","",""],["Write","",""],["Error","",""]])],
  'program-booking-for-bounds--check':["Two short loops","For each loop, test the initial value against its inclusive upper bound before counting any work.",
    grid("Default STEP is +1",["Start","End","Values visited"],[["3","3",""],["3","2",""]])],
  'program-booking-numeric-routines--transfer':["Program the spinner","How many equal intervals are needed? Transform the first and last integer positions using the same formula.",
    `<figure class="spinner11">
      <svg viewBox="0 0 260 226" role="img" aria-label="Four equal sectors labelled 4, 6, 8 and 10">
      <circle cx="130" cy="112" r="99" fill="#e0ecdf" stroke="#295c50" stroke-width="2"/>
      <path d="M130 112V13A99 99 0 0 1 229 112H130V211A99 99 0 0 1 31 112Z" fill="#f7dca1"/>
      <path d="M130 13V211M31 112H229" stroke="#295c50" stroke-width="2"/>
      <g font-size="28" font-weight="bold" fill="#18493e" text-anchor="middle">
      <text x="173" y="77">4</text>
      <text x="173" y="163">6</text>
      <text x="87" y="163">8</text>
      <text x="87" y="77">10</text></g>
      <circle cx="130" cy="112" r="9" fill="#18493e"/>
      <path d="M124 112L130 30L136 112Z" fill="#a2401c"/></svg>
      <figcaption>Four equally likely results</figcaption></figure>`],
  'program-booking-supplied-interface--transfer':["Follow the new specification","Write down the start position specified here. Evaluate the inner call before using its result as an argument.",
    grid("Mark the positions on paper",["Letter","F","R","O","G"],[["Index","","","",""]])]
};
function grid(label,cols,rows){
  const headers=cols.map(value=>`<th scope="col">${api.esc(value)}</th>`).join('');
  const body=rows.map(row=>`<tr${row.includes('')?' class="paper-grid"':''}>${row.map(v=>`<td>${api.esc(v)}</td>`).join('')}</tr>`).join('');
  return `<table class="x11-table"><caption>${api.esc(label)}</caption><thead><tr>${headers}</tr></thead><tbody>${body}</tbody></table>`;
}

// Short worked examples sit next to the definition, above the existing model response.
const examples={
  'program-booking-data':"DECLARE Seats : INTEGER\nSeats ← 3\n1 ≤ Seats ≤ 6       TRUE",
  'program-booking-constants':"CONSTANT BookingFee = 2.50\n2 seats  25.00 + 2.50\n3 seats  37.50 + 2.50",
  'program-booking-assignment':"              Seats    Copy\nCopy ← Seats     3       3\nSeats ← Seats+1  4       3",
  'program-booking-input-output':"Keyboard       3\nSeats × 12.50  37.5\nScreen         Total 37.5",
  'program-booking-arithmetic':"3 × 12.50 + 2.00    39.50\n3 × (12.50 + 2.00)  43.50",
  'program-booking-div-mod':["125 minutes",["60","60","5"],["hour 1","hour 2","left"],[2]],
  'program-booking-comparisons':"Seats  Available   <     <=\n  5        6       T      T\n  6        6       F      T\n  7        6       F      F",
  'program-booking-logic':"Free   NOT Free   OR\n  T       F        T\n  F       T        T",
  'program-booking-if':"IF Seats > Available THEN\n    OUTPUT \"Too many\"\nENDIF\nOUTPUT \"Check complete\"",
  'program-booking-nested-if':"Fits    Paid test   Result\n  F     skipped     Refuse\n  T     FALSE       Hold\n  T     TRUE        Confirm",
  'program-booking-case':"Size   1 TO 8    3 TO 5\n  4    matches   skipped\n  7    matches   skipped",
  'program-booking-for-bounds':["Index · 2 TO 5",["2","3","4","5","6"],["1","2","3","4","stop"],[4]],
  'program-booking-running-total':["Running total",["0","3","5","9"],["start","+3","+2","+4"],[3]],
  'program-booking-for-step':["Index · STEP −3",["8","5","2","−1"],["1","2","3","stop"],[3]],
  'program-booking-nested-for':"Total    Large seats\n          0    4    8\nSmall 0   0    4    8\n      2   2    6   10\n      4   4    8   12",
  'program-booking-while':["Requests · stop at 0",["3","2","4","0"],["add","add","add","stop"],[3]],
  'program-booking-repeat':["Accept 1 to 6",["0","7","3"],["retry","retry","exit"],[2]],
  'program-booking-loop-polarity':"Input  Continue?  Exit?\n  0       T         F\n  7       T         F\n  3       F         T",
  'program-booking-loop-choice':"First reading = stop marker\nWHILE      0 body executions\nREPEAT     1 execution minimum",
  'program-booking-attempt-limit':"Attempts   Correct   Result\n   3        TRUE      Pass\n   3        FALSE     Fail",
  'program-booking-capacity-sentinel':"Capacity 3 · sentinel 0\nInput     7   0   9   5\nStored    7   —   —\nUnread            9   5",
  'program-booking-structured-english':["Count positive inputs",["0","0","1"],["−2","0","5"],[2]],
  'program-booking-flowchart':"Input     Positive?   Count\n −2          No         0\n  0          No         0\n  5          Yes        1",
  'program-booking-numeric-routines':"RAND(6)     INT    Desk\n 0.000        0       1\n 2.750        2       3\n 5.999        5       6",
  'program-booking-string-positions':["MID(Code, 4, 4)",["A","R","T","0","0","7","2"],["1","2","3","4","5","6","7"],[3,4,5,6]],
  'program-booking-string-join':["Length · 3 + 1 + 4",["A","R","T","-","0","0","7","2"],["1","2","3","4","5","6","7","8"],[3]],
  'program-booking-supplied-interface':"TO_LOWER(MID(\"HQB28\", 2, 1))\nTO_LOWER(\"Q\")\n\"q\"",
  'program-booking-procedure':"PROCEDURE Heading()\n    OUTPUT \"Bookings\"\nENDPROCEDURE\nCALL Heading()\nCALL Heading()",
  'program-booking-procedure-interface':"Argument     Parameter\nAttendee     Name  = \"Mina\"\nRequested    Seats = 3",
  'program-booking-by-value':"             Caller    Copy\nOn entry        3        3\nAfter +2        3        5\nOn return       3        —",
  'program-booking-by-reference':"Row and its reference share\none location.\nBefore  Row  3\nAfter   Row  6",
  'program-booking-function-return':"Total ← Charge(3)\nTotal ← 37.5\nOUTPUT Total",
  'program-booking-function-interface':["CountKept · omit lowercase a",["a","b","A","a","b"],["0","1","2","2","3"],[1,2,4]],
  'program-booking-return-paths':["First empty position",["A","—","B","—"],["1","2","3","4"],[1]],
  'program-booking-repeated-decisions':"IF Seats >= 3 THEN\n    Groups ← Groups + 1\n    OUTPUT \"Group\"\nENDIF",
  'program-booking-invariant':"Amount ← 3 * 12.50\nFOR I ← 1 TO 3\n    OUTPUT Amount\nNEXT I",
  'program-booking-shared-traversal':"Read one value per index\nTotal ← Total + Seats\nIF Seats >= 3 THEN\n    Groups ← Groups + 1\nENDIF",
  'program-booking-complete-design':["Accepted quantities",["0","3","7","2","4"],["retry","1","retry","2","3"],[1,3,4]],
  'program-booking-complete-control':["Three accepted bookings",["0","1","7","6","3"],["retry","1","retry","2","3"],[1,3,4]],
  'program-booking-complete-interfaces':"ValidSeats(3)   TRUE\nRecordBooking(3, Total)\nTotal           0 to 3"
};
export function summary(g){
  const facts=g.summary.rows.map(([key,body])=>`<dt>${api.esc(key)}</dt><dd>${api.esc(body)}</dd>`).join('');
  const example=examples[g.id];
  if(!example)return `<dl>${facts}</dl><aside>`;
  const sample=typeof example==='string'?`<pre>${api.esc(example)}</pre>`:strip(...example);
  return `<dl>${facts}</dl><aside><figure class="mini11">${sample}</figure>`;
}
function strip(name,values,positions,selected){
  const cells=values.map((v,i)=>`<span class="${selected.includes(i)?'hot':''}"><small>${api.esc(positions[i])}</small>${api.esc(v)}</span>`);
  return `<figcaption>${api.esc(name)}</figcaption><samp>${cells.join('')}</samp>`;
}
