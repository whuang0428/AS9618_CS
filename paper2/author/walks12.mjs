import {readFileSync} from 'node:fs';
import api from '../player/section12/lesson.js';
import models from '../labs/12/models.js';
import lifecycle from '../player/section12/lifecycle.js';
import charts from '../player/section12/charts.js';
import testing from '../player/section12/testing.js';
import amend from '../player/section12/amend.js';

for(const register of [lifecycle,charts,testing,amend])register(api,models);

export {api};
export const opening=readFileSync(new URL('../player/section12/opening.html',import.meta.url),'utf8');
const units=["lifecycle","charts","testing","amend"];
export const styles=['classroom.css',...units.map(name=>name+'.css')];
export const scripts=['viewer.js','lesson.js',...units.map(name=>name+'.js')];
// The life cycle lab has always had its own entry in Extras.
export const labs={'develop-booking-requirement':'develop-booking-requirement--experiment'};
export const notes={
  'develop-booking-requirement--compare':"develop-rad-choice",
  'develop-module-responsibilities--headers':"develop-module-data",
  'develop-module-code--part2':"develop-module-control",
  'develop-module-code--orders':"develop-module-control",
  'develop-state-events--arrows':"develop-state-guards",
  'develop-error-types--watch':"develop-error-location",
  'develop-error-types--repair':"develop-error-retest",
  'develop-manual-review--paths':"develop-box-testing",
  'develop-manual-review--stub':"develop-integration-stubs",
  'develop-manual-review--connect':"develop-integration-stubs",
  'develop-test-data--stream':"develop-test-sequences",
  'develop-test-strategy':"develop-test-record",
  'develop-test-strategy--scale':"develop-test-record",
  'develop-maintenance-need':"develop-maintenance-types",
  'develop-maintenance-need--cause':"develop-maintenance-types",
  'develop-amend-baseline--patch':"develop-amend-count",
  'develop-amend-interface--decode':"develop-amend-record",
  'develop-amend-interface--join':"develop-amend-record"
};

export const checkpoints={
  'develop-module-data--transfer':["A controller for circle areas","Look at each argument and each return value. Mark the receiving end of each connection, including the one written through a reference.",
    grid("Draw an arrow for each value",["Module","Value","Direction"],[["ReadRadius","Radius",""],["Area","Radius",""],["Area","Result",""],["Display","Result",""]])],
  'develop-module-code--transfer':["A square on the screen","Which module supplies Side? Use CALL for a procedure. Make sure the value returned by a function is stored before it is displayed.",
    grid("Write each line on paper",["Run","Pseudocode"],[["Header and locals",""],["Read",""],["Calculate",""],["Display",""],["End and start",""]])],
  'develop-state-guards--transfer':["The station turnstile","For each tap, decide which condition is true. A message does not have to change the state. Assume no output unless specified.",
    grid("Complete the transition table",["From","Event [guard]","Output","To"],[["Locked","Tap","",""],["Locked","Tap","",""],["Unlocked","Push","",""]])],
  'develop-test-sequences--transfer':["Temperature readings","Build the shortest complete sequence for each purpose. Which value ends the run before another reading can be counted?",
    grid("Write the complete input in each case",["Test","Readings","Count"],[["Stop at once","",""],["Zero","",""],["Repeated negative","",""]])],
  'develop-acceptance--check':["The last theatre seat","Record the starting stock. Keep the stock left by the first transaction for the next customer. Who decides whether the agreed rule is met?",
    grid("Write the test and name the stage",["Request","Start","Expected","Left"],[["1","1","",""],["2","","",""]])],
  'develop-amend-count--transfer':["Counting large orders","Test each rule on its own for the same quantity. Does an order stop satisfying the first rule once it also satisfies the second?",
    grid("Trace both counts on paper",["Units","At least 10","At least 20"],[["Start","0","0"],["20","",""],["9","",""],["10","",""],["22","",""]])]
};
function grid(label,cols,rows){
  const headers=cols.map(value=>`<th scope="col">${api.esc(value)}</th>`).join('');
  const body=rows.map(row=>`<tr${row.includes('')?' class="paper-grid"':''}>${row.map(v=>`<td>${api.esc(v)}</td>`).join('')}</tr>`).join('');
  return `<table class="x12-table"><caption>${api.esc(label)}</caption><thead><tr>${headers}</tr></thead><tbody>${body}</tbody></table>`;
}

// Short worked examples sit next to the definition, above the existing model response.
const examples={
  'develop-booking-requirement':"1 ≤ Seats ≤ 6\nTrial at 6    Expect  Accept\n              Actual  Reject",
  'develop-waterfall':"Price rule agreed    Week 1\nDiscount requested   Week 8\nRevisit rule, code and tests",
  'develop-iterations':["User review after each version",["Reject","Explain","Retry"],["v1","v2","v3"],[2]],
  'develop-rad-choice':"Prototype 1    Try booking\nStaff feedback Show seats left\nPrototype 2    Try revised form",
  'develop-module-responsibilities':"Booking controller\n ├─ ReadBooking\n ├─ CalculateCharge\n └─ DisplayCharge",
  'develop-module-data':"Caller        CalculateCharge\n  3, 12.50    → inputs\n  37.50       ← result",
  'develop-module-code':"Total ← CalculateCharge(3, 12.50)\nCALL DisplayCharge(Total)",
  'develop-module-control':"Per order      Member    Charge\n3 × 2.50        FALSE     7.50\n2 × 5.00        TRUE      9.00",
  'develop-state-events':"Submit, then Pay   Confirmed\nPay again          Confirmed\nNo second payment",
  'develop-state-guards':"Uploading   complete [NOT Valid]\nError       retry\nUploading   complete [Valid]",
  'develop-error-types':"Total / Bookings\nBookings = 0   Division fails\nBookings > 0   Calculate mean",
  'develop-error-location':"Mass < 50    Taken for 20\nELSE         Mass ≥ 50 here\nMass < 30    Impossible here",
  'develop-error-retest':["Upper limit 6 · after repair",["Yes","Yes","No"],["5","6","7"],[1]],
  'develop-manual-review':"Seats      2    3    6\nRunning    2    5   11\nReset      2    3    6",
  'develop-box-testing':"Input        3     7     6\nSeats < 6    T     F     F\nRequired     T     F     T",
  'develop-integration-stubs':"Request      0   3   6   7\nStub         T   T   T   T\nReal         F   T   T   F",
  'develop-test-data':["Accept whole numbers 1–6",["No","Yes","Yes","Yes","No"],["0","1","3","6","7"],[1,3]],
  'develop-test-sequences':"Mass         4   5   0\nBelow 5      1   1   stop\nAt least 5   0   1   stop",
  'develop-test-strategy':"Unit          Price calculation\nIntegration   Booking + stock\nAcceptance    Agreed seat limit",
  'develop-test-record':"Scale      5–50 g\nRule       5–25 g\nProbe      26 g    Expect reject",
  'develop-alpha-beta':"320 px   Confirmed · B…\nFixed    Confirmed\n         B0173",
  'develop-acceptance':"Signed rule   Up to 6\nCustomer run  6 rejected\nDecision      Withhold approval",
  'develop-maintenance-need':"Limit     Form   Code   Test\nOld         6      6      6\nPartial     8      8      6",
  'develop-maintenance-types':"New driver     print(ID, Qty)\nOld call       print(ID)\nAdapted call   print(ID, 1)",
  'develop-amend-baseline':"Seats      2   3    6\nTotal      2   5   11\nGroups     0   1    2",
  'develop-amend-count':"Mark     49   50   69   70\nPass      0    1    2    3\nMerit     0    0    0    1",
  'develop-amend-interface':"Fits(7, 6)   FALSE\nFits(7, 8)   TRUE\nFits(8, 7)   FALSE",
  'develop-amend-record':["Read exactly the stated length",["03","A|B","02","xy"],["length","field 1","length","field 2"],[0,2]]
};
export function summary(g){
  const facts=g.summary.rows.map(([key,body])=>`<dt>${api.esc(key)}</dt><dd>${api.esc(body)}</dd>`).join('');
  const example=examples[g.id];
  if(!example)return `<dl>${facts}</dl><aside>`;
  const sample=typeof example==='string'?`<pre>${api.esc(example)}</pre>`:strip(...example);
  return `<dl>${facts}</dl><aside><figure class="mini12">${sample}</figure>`;
}
function strip(name,values,positions,selected){
  const cells=values.map((v,i)=>`<span class="${selected.includes(i)?'hot':''}"><small>${api.esc(positions[i])}</small>${api.esc(v)}</span>`);
  return `<figcaption>${api.esc(name)}</figcaption><samp>${cells.join('')}</samp>`;
}
