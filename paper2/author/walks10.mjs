import {readFileSync} from 'node:fs';
import api from '../player/section10/lesson.js';
import models from '../labs/10/models.js';
import foundations from '../player/section10/foundations.js';
import algorithms from '../player/section10/algorithms.js';
import files from '../player/section10/files.js';
import pointers from '../player/section10/pointers.js';
import moreFoundations from '../player/section10/more-foundations.js';
import moreAlgorithms from '../player/section10/more-algorithms.js';
import moreStructures from '../player/section10/more-structures.js';

for(const register of [foundations,algorithms,files,pointers,moreFoundations,moreAlgorithms,moreStructures])register(api,models);

export {api};
export const opening=readFileSync(new URL('../player/section10/opening.html',import.meta.url),'utf8');
const units=["foundations","algorithms","files","pointers","more-foundations","more-algorithms","more-structures"];
export const styles=['classroom.css',...units.map(name=>name+'.css')];
export const scripts=['viewer.js','lesson.js',...units.map(name=>name+'.js')];
export const notes={
  'booking-number-types--literals':"booking-text-types",
  'booking-declare-and-update--results':"booking-boolean-state",
  'booking-declare-and-update--save':"booking-working-and-saved-data",
  'booking-one-dimensional-choice--flow':"booking-array-traversal",
  'booking-count-matches--tie':"booking-find-extremes",
  'booking-two-dimensional-choice--matrix':"booking-grid-totals-and-conditions",
  'booking-two-dimensional-choice--row':"booking-grid-totals-and-conditions",
  'booking-linear-search-method--search':"booking-linear-search-code",
  'booking-bubble-pass--flags':"booking-bubble-complete",
  'booking-bubble-pass--bubble':"booking-sort-paired-rows",
  'booking-file-persistence':"booking-file-write-and-append",
  'booking-file-read-eof--record':"booking-file-transform",
  'booking-file-read-eof--files':"booking-file-transform",
  'booking-adt-contract--active':"booking-adt-representation",
  'booking-stack-array--experiment':"booking-stack-behaviour",
  'booking-linked-nodes--ends':"booking-linked-ends",
  'booking-implementation-guards--empty':"booking-linked-free-list",
  'booking-combine-indexed--rear':"booking-combine-access-rules"
};

export const checkpoints={
  'booking-record-definition--transfer':["A roof sensor","Check the type of each field against the readings. Is Roof a type name or an instance?",
    grid("Roof · sample reading",["ID","Temperature","Working"],[["\"R04\"","−2.7","TRUE"]])],
  'booking-record-fields--transfer':["Watering log","Test both the old flag and the new input. If the plant was already watered, can a dry day undo that?",
    grid("Plant · field values",["Field","Before","After"],[["Height","9.5",""],["Watered","FALSE",""]])],
  'booking-find-extremes--transfer':["The fastest time","Use the given lower bound. Track the winning index at both occurrences of the minimum.",
    grid("Trace on paper",["Index","Time","Best index"],[["2","7",""],["3","4",""],["4","4",""],["5","8",""]])],
  'booking-adt-contract--check':["A clinic waiting list","State the rule for joining and for serving. Use your example to distinguish arrival order from ID order.",
    grid("Example arrivals · use these or choose your own",["First","Second","Third"],[["P8","P2","P5"]])],
  'booking-queue-lifecycle--check':["A request at capacity","Compare Count with capacity before writing. After serving, identify the first unserved item.",
    grid("Complete on paper",["Event","Front","Rear","Count"],[["Start","2","1","4"],["Request","","",""],["Serve","","",""]])],
  'booking-combine-indexed--part2':["Transfer items between two structures","Keep a separate trace for each structure. Mark the end used for every insertion and removal."]
};
function grid(label,cols,rows){
  const headers=cols.map(value=>`<th scope="col">${api.esc(value)}</th>`).join('');
  const body=rows.map(row=>`<tr${row.includes('')?' class="paper-grid"':''}>${row.map(v=>`<td>${api.esc(v)}</td>`).join('')}</tr>`).join('');
  return `<table class="x10-table"><caption>${api.esc(label)}</caption><thead><tr>${headers}</tr></thead><tbody>${body}</tbody></table>`;
}

// Short worked examples sit next to the definition, above the existing model response.
const examples={
  'booking-number-types':"Seats = 3        3 whole seats\nMass  = 20.4     kg",
  'booking-text-types':"STRING    \"0072\"    4 characters\nINTEGER   72        2 digits",
  'booking-boolean-state':"Confirmed ← TRUE\nIF Confirmed THEN\n    OUTPUT \"Booked\"\nENDIF",
  'booking-calendar-date':"DD  MM  YYYY\n06  11  2027     valid\n31  11  2027     November ends on 30",
  'booking-declare-and-update':"DECLARE Seats : INTEGER\nSeats ← 3\nSeats ← Seats + 1    // now 4",
  'booking-working-and-saved-data':["Names in the running program",["Mina","Jo","Sam"],1,[]],
  'booking-record-definition':"TYPE BookingType\n  DECLARE Name : STRING\n  DECLARE Seats : INTEGER\n  DECLARE Paid : BOOLEAN\n  DECLARE Price : REAL\nENDTYPE",
  'booking-record-fields':"Booking.Name     Mina    Mina\nBooking.Seats       3       4",
  'booking-array-elements':["Request[Index − 1] · Index = 4",["6","8","5","1"],1,[3]],
  'booking-array-bounds':["Names[3:5]",["Mina","Jo","Sam"],3,[3,5]],
  'booking-one-dimensional-choice':["Request · total 20",["6","8","5","1"],1,[3]],
  'booking-array-traversal':["Read right to left, starting at 5",["8","3","5","3","1"],1,[5]],
  'booking-count-matches':["Test position 3",["8","3","5","3","1"],1,[3]],
  'booking-find-extremes':["A[Best]",["−4","−8","−2","−6"],1,[3]],
  'booking-two-dimensional-choice':"         Column\n          0    1    2    3\nRow  0    ·    ·    ·    ·\n     1    ·    ·    ·    ·\n     2    ·    ·    ·    ×",
  'booking-nested-traversal':["Second row · total 8",["3","0","5"],1,[1]],
  'booking-grid-totals-and-conditions':"Row            4\nArt entries    2\n4 MOD 2        0",
  'booking-linear-search-method':["First 3 · stop after two reads",["8","3","5","3","1"],1,[2]],
  'booking-linear-search-code':"Index    Within 1…5?    Read?\n    5    TRUE           Yes\n    6    FALSE          No",
  'booking-bubble-pass':["After one ascending pass",["3","5","1","8"],1,[4]],
  'booking-bubble-complete':["3 comparisons · 0 swaps",["1","3","5","8"],1,[]],
  'booking-sort-paired-rows':"Before       After\n40   7       10   3\n10   3       40   7",
  'booking-file-persistence':"OPENFILE \"Reg.txt\" FOR WRITE\nWRITEFILE \"Reg.txt\", \"Mina\"\nCLOSEFILE \"Reg.txt\"",
  'booking-file-write-and-append':"Add Sam     WRITE    APPEND\nLine 1       Sam      Mina\nLine 2                Jo\nLine 3                Sam",
  'booking-file-read-eof':"Test     EOF       READFILE\n  1      FALSE     \"Ada\"\n  2      FALSE     \"\"\n  3      FALSE     \"Bo\"\n  4      TRUE      —",
  'booking-file-round-trip':"Before WRITE     Mina, Jo\nAfter opening    0 lines\nAfter saving Sam 1 line",
  'booking-file-transform':"Line 1    Mina|Art|A3\nLine 2    Jo|Music|B2",
  'booking-adt-contract':"Add in order     A   B   C\nStack · Pop              C\nQueue · Dequeue  A",
  'booking-adt-representation':["Only 0 and 1 are active",["A","B","<s>C</s>","<s>D</s>","<s>E</s>"],0,[0,1]],
  'booking-stack-behaviour':"Top       D  ← next pop\n          B\nBottom    A",
  'booking-queue-behaviour':"Front    B   C   D    Rear",
  'booking-queue-circular-array':"Rear ← (Rear + 1) MOD 5\n       (4 + 1) MOD 5 = 0",
  'booking-queue-lifecycle':"Operation      Front\nEdit item 4      4\nDequeue          0",
  'booking-linked-nodes':"Visit   Index   Data\n  1       3     Welcome\n  2       0     Workshop\n  3       2     Questions",
  'booking-linked-middle-operations':"Next[1] ← Next[0]    // 2\nNext[0] ← 1",
  'booking-linked-ends':"Head ← Next[2]       // −1\nEmpty ← Head = -1",
  'booking-implementation-guards':"Top = −1\nActive count = 0\nPop refused",
  'booking-linked-free-list':"Next[0] ← Next[1]   // 2\nNext[1] ← FreeHead  // 4\nFreeHead ← 1",
  'booking-combine-indexed':"Bookings[1].Name    \"Mina\"\nBookings[2].Name    \"Jo\"\nBookings[2].Paid    TRUE",
  'booking-combine-access-rules':"Stack · top first    C   B   A\nQueue · front first  C   B   A",
  'booking-complete-outcome':"Undo        Seat        Waiting\nStart       Mina        Jo\nFirst       Mina        —\nSecond      Free        —"
};
export function summary(g){
  const facts=g.summary.rows.map(([key,body])=>`<dt>${api.esc(key)}</dt><dd>${api.esc(body)}</dd>`).join('');
  const example=examples[g.id];
  if(!example)return `<dl>${facts}</dl><aside>`;
  const sample=typeof example==='string'?`<pre>${api.esc(example)}</pre>`:strip(...example);
  return `<dl>${facts}</dl><aside><figure class="mini10">${sample}</figure>`;
}
function strip(name,values,start,selected){
  const cells=values.map((v,i)=>`<span class="${selected.includes(start+i)?'hot':''}"><small>${start+i}</small>${v}</span>`);
  return `<figcaption>${api.esc(name)}</figcaption><samp>${cells.join('')}</samp>`;
}
