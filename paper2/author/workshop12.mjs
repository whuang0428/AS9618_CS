// Small, self-contained classroom diagrams. The full simulator follows the first example.
const branch=(name,x,y)=>`<rect x="${x-100}" y="${y}" width="200" height="54" rx="3" fill="#e4f0dd" stroke="#20604c" stroke-width="2"/><text x="${x}" y="${y+34}">${name}</text>`;
export const hierarchy=`<div class="split">
 <div><p>A module is a named part of a program with one job. A structure chart shows which module calls which others.</p>
 <p class="copy">The controller organises a booking. Which module should change if the cinema wants a different receipt layout?</p></div>
 <figure class="drawing"><svg viewBox="0 0 660 250" role="img" aria-label="BookingController calls ReadBooking, CalculateCharge and DisplayCharge directly. The children do not call each other.">
 <g text-anchor="middle" font-size="22" fill="#154c3e"><path d="M330 66V111H110V156M330 111V156M330 111H550V156" stroke="#154c3e" stroke-width="3" fill="none"/>
 ${branch('BookingController',330,12)}${branch('ReadBooking',110,156)}${branch('CalculateCharge',330,156)}${branch('DisplayCharge',550,156)}
 <g font-size="19"><text x="110" y="238">Get inputs</text><text x="330" y="238">Work out cost</text><text x="550" y="238">Print receipt</text></g></g></svg>
 <button class="enlarge">Enlarge diagram ⤢</button></figure></div>
 <div class="feedback"><details class="answer"><summary>Check the call</summary><div>Change DisplayCharge. BookingController calls it with a total. CalculateCharge still works out the price.</div></details></div>`;

export const lamp=`<div class="s12-switch"><div>
 <p>A <b>state</b> describes the system now. An <b>event</b> can cause a change called a <b>transition</b>.</p>
 <p>Start with the lamp off. Predict the result of <b>Press, Press, Reset</b>. Which event leaves the state unchanged?</p>
 <div class="s12-tools"><button data-event="Press" class="primary">Press</button><button data-event="Reset">Reset</button><button data-event="Clear">Start again</button></div>
 <p role="status">Start in Off.</p></div>
 <div><svg viewBox="0 0 500 340" role="img" aria-label="Off and On are the states. Press toggles the lamp. Reset always ends in Off.">
 <defs><marker id="s12-lamp-tip" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#195043"/></marker></defs>
 <g stroke="#174c3e" stroke-width="4" stroke-linejoin="round">
 <path class="bulb" d="M224 99C224 82 205 77 205 51A45 45 0 1 1 295 51C295 77 276 82 276 99Z"/>
 <path d="M226 107H274M229 115H271M236 123H264" fill="none"/>
 <path d="M234 57L242 67L250 57L258 67L266 57M242 67V96M258 67V96" fill="none"/>
 <circle cx="19" cy="225" r="7" fill="#195043"/>
 <circle class="off" cx="124" cy="225" r="53"/><circle class="on" cx="386" cy="225" r="53"/>
 <g fill="none" marker-end="url(#s12-lamp-tip)">
 <path d="M29 225H70"/><path data-arc="OffPress" d="M157 183Q255 132 353 183"/>
 <path data-arc="OnPress" d="M353 267Q255 320 157 267"/>
 <path data-arc="OnReset" d="M332 225H178"/>
 <path data-arc="OffReset" d="M94 181C26 80 220 80 151 179"/></g></g>
 <g text-anchor="middle" font-size="22" fill="#173e35"><text x="124" y="233">Off</text><text x="386" y="233">On</text>
 <text x="255" y="149">Press</text><text x="255" y="321">Press</text><text x="255" y="215">Reset</text><text x="124" y="95">Reset</text></g></svg>
 <small>Filled dot · start &nbsp;&nbsp; Ring · state &nbsp;&nbsp; Arrow · transition</small></div></div>`;

export const boxes=`<div class="s12-boxes">
 <p>The specification accepts whole numbers from 1 to 6. Try 3 and 7. Then inspect the code and find a test that exposes the fault.</p>
 <div class="split"><div>
 <h3>Black-box testing</h3><p>Choose inputs from the specification. Predict each result without looking at the code.</p>
 <div class="s12-tools">${[0,1,3,6,7].map(n=>`<button data-probe="${n}" aria-label="Test ${n} seats">${n}</button>`).join('')}<button data-clear>Clear</button></div>
 <p role="status">No inputs tested yet.</p></div>
 <div><h3>White-box testing</h3><p>Inspect the implementation and choose inputs to exercise different paths.</p>
 <details><summary>Inspect the code and branch coverage</summary>
 <pre>IF (Seats &gt;= 1) AND (Seats &lt; 6) THEN
    OUTPUT "Accept"
ELSE
    OUTPUT "Reject"
ENDIF</pre><p data-paths>0 / 2 branches reached</p></details></div></div>
 <div class="feedback"><details class="answer"><summary>Can both branches run while a fault survives?</summary><div>Yes. 3 takes the first path and 7 takes the second. Both pass. Test 6 as well. It should be accepted but the comparison excludes it.</div></details></div></div>`;

export const record=`<div class="s12-record"><p>Two text fields may both contain commas. Splitting <code>A,B,Li</code> at every comma creates three pieces. Keep the comma inside the first field.</p>
 <div class="s12-tools"><label>Field 1 <input value="A,B" maxlength="10" spellcheck="false"></label><label>Field 2 <input value="Li" maxlength="10" spellcheck="false"></label><button data-restart>Reset</button></div>
 <div class="s12-strip" aria-label="Stored record"><code>03</code><code>A,B</code><code>02</code><code>Li</code></div>
 <div class="s12-tools"><button data-back disabled>Back</button><button data-read class="primary">Read next</button><span data-position>0 / 4</span></div>
 <p role="status">Each two-digit length tells the reader how many characters to take next.</p>
 <small>This format allows 00 to 99 characters per field. In this demo, use up to ten printable ASCII characters. Try an empty field and a field starting with a digit.</small></div>`;


// Use the same two interfaces for the drawing task and its worked answer.
export function headers(answer){
  const id=answer?'s12-result':'s12-blank';
  return `<div class="split s12-headers"><div>
    <p>A ticket machine uses Ticket for the serial number and Seat for the chosen seat number. Free tells it whether it can print.</p>
    <pre>PROCEDURE Advance(
    BYREF Ticket : INTEGER)

FUNCTION IsFree(
    Seat : INTEGER) RETURNS BOOLEAN</pre>
    <p>${answer?'Advance reads and updates its Ticket parameter. IsFree receives Seat and returns the Boolean flag Free.':'Advance adds 1 to Ticket. IsFree checks Seat. Draw an arrow for each parameter and the result. Which transfer goes both ways?'}</p></div>
    <figure class="drawing"><svg viewBox="0 0 560 310" role="img" aria-label="${answer?'Advance receives and updates Ticket. IsFree receives Seat and returns a Boolean control value.':'PrintController calls Advance and IsFree. Add the missing transfers.'}">
    <g text-anchor="middle" font-size="22" fill="#154c3e">
    <path d="M280 66V100H136V240M280 100H425V240" stroke="#718176" stroke-width="3" fill="none"/>
    ${branch('PrintController',280,12)}${branch('Advance',136,240)}${branch('IsFree',425,240)}
    ${answer?`<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="#154c3e"/></marker></defs>
    <g stroke="#154c3e" stroke-width="3"><path d="M107 126V216" marker-start="url(#${id})" marker-end="url(#${id})"/><circle cx="107" cy="171" r="8" fill="white"/>
    <path d="M395 133V216" marker-end="url(#${id})"/><path d="M455 208V126" marker-end="url(#${id})"/>
    <circle cx="395" cy="133" r="8" fill="white"/><circle cx="455" cy="208" r="8"/></g>
    <text x="59" y="179">Ticket</text><text x="351" y="179">Seat</text><text x="511" y="165">Free?</text><text x="511" y="190" font-size="17">Boolean</text>`:
    '<text x="100" y="180">?</text><text x="390" y="180">?</text><text x="460" y="180">?</text>'}
    </g></svg><button class="enlarge">Enlarge diagram ⤢</button></figure></div>`;
}

// Each row of a table describes one transition, not necessarily the next event in a trace.
const transitions=[
  ['Idle','Start','Ready','Busy','M174 172Q264 78 354 172',264,117],
  ['Busy','Start','Wait','Busy','M362 164C282 29 542 29 462 164',412,47],
  ['Busy','Finish','Done','Idle','M354 232Q264 326 174 232',264,306]
];
export const arrows=`<div class="s12-arrows split"><div>
  <p>Draw one arrow per row. Label it <b>event | output</b>. The dot marks the initial state.</p>
  <table class="grid"><thead><tr><th>From</th><th>Event</th><th>Output</th><th>To</th></tr></thead><tbody>
  ${transitions.map(([from,event,out,to])=>`<tr><th>${from}</th><td>${event}</td><td>${out}</td><td>${to}</td></tr>`).join('')}</tbody></table>
  <div class="s12-tools"><button data-prev-row disabled>Back</button><button data-next-row class="primary">Draw next</button><button data-clear-rows>Reset</button></div>
  <p role="status">0 / 3 · Predict the destination of Start from Idle.</p></div>
  <div><svg viewBox="0 0 530 330" role="img" aria-label="Two machine states. Add the three labelled transitions from the table.">
  <defs><marker id="s12-row-tip" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#154c3e"/></marker></defs>
  <g text-anchor="middle" font-size="23" fill="#154c3e">
  <circle cx="12" cy="202" r="8"/><path d="M20 202H57" stroke="#154c3e" stroke-width="3" marker-end="url(#s12-row-tip)"/>
  <circle cx="118" cy="202" r="60" fill="#e4f0dd" stroke="#154c3e" stroke-width="3"/><text x="118" y="210">Idle</text>
  <circle cx="412" cy="202" r="60" fill="#e4f0dd" stroke="#154c3e" stroke-width="3"/><text x="412" y="210">Busy</text>
  ${transitions.map(([,event,out,,path,x,y])=>`<g data-edge><path d="${path}" marker-end="url(#s12-row-tip)" fill="none" stroke="#154c3e" stroke-width="3"/><text x="${x}" y="${y}">${event} | ${out}</text></g>`).join('')}
  </g></svg><small>The table lists possible moves. To trace a sequence, start each event in the previous event’s destination.</small></div></div>`;

// These five events form one trace through the larger upload model.
const uploadEdges=[
  ['Ready','Start','Uploading','M165 130 H382',270,115],
  ['Uploading','Progress','Uploading','M434 81 C388 19 548 19 500 81',468,26],
  ['Uploading','Complete [invalid]','Error','M515 196 V319',398,255],
  ['Error','Retry','Uploading','M564 319 V196',603,247],
  ['Uploading','Complete [valid]','Ready','M382 160 H165',270,191]
];
export const uploadRows=uploadEdges.map(([from,event,to])=>[from,event,to]);
export const uploadDiagram=`<svg viewBox="0 0 650 405" role="img" aria-label="Start in Ready. Start enters Uploading, Progress keeps it there. Invalid completion enters Error. Retry returns to Uploading. Valid completion returns to Ready.">
  <defs><marker id="s12-upload-tip" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#154c3e"/></marker></defs>
  <g text-anchor="middle" font-size="23" fill="#154c3e">
  <circle cx="13" cy="145" r="8"/><path d="M21 145H48" marker-end="url(#s12-upload-tip)" stroke="#154c3e" stroke-width="3"/>
  <g stroke="#154c3e" fill="#e4f0dd" stroke-width="3">
  <rect x="50" y="109" width="115" height="72" rx="26"/>
  <rect x="382" y="81" width="211" height="115" rx="35"/>
  <rect x="455" y="319" width="154" height="72" rx="26"/>
  </g>
  <text x="108" y="153">Ready</text><text x="488" y="149">Uploading</text><text x="532" y="364">Error</text>
  ${uploadEdges.map(([,event,,path,x,y])=>`<path d="${path}" marker-end="url(#s12-upload-tip)" fill="none" stroke="#154c3e" stroke-width="3"/><text x="${x}" y="${y}">${event}</text>`).join('')}
  </g></svg>`;

export const watch=`<div class="split s12-watch"><div>
  <p>The program should print 1, then 2 and stop. A breakpoint pauses it before line 2. Step through and watch <code>N</code>.</p>
  <div class="program"><pre>${['N ← 1','WHILE N &lt;= 2','    OUTPUT N','    N ← N + 0','ENDWHILE'].map((line,i)=>`<span class="line"><i>${i+1}</i><code>${line}</code></span>`).join('')}</pre></div>
  <div class="s12-tools"><button data-step-back disabled>Back</button><button data-step-code class="primary">Step</button><button data-patch-code>Fix and restart</button><button data-watch-reset>Reset</button></div></div>
  <div><table class="grid"><thead><tr><th>Watch</th><th>Current value</th></tr></thead><tbody>
  <tr><th>N</th><td data-n>1</td></tr><tr><th>Output</th><td data-log>—</td></tr></tbody></table>
  <p role="status">Paused at the loop test. Predict the next output.</p>
  <noscript>Adding zero leaves N at 1, so the condition never becomes false. Add 1 instead and check that N reaches 3.</noscript></div></div>`;

export const scale=`<div class="split s12-scale"><div><p>An attainable input is one the scale can send. It sends <b>whole grams from 5 to 50</b>. The program accepts 5 to 25 g inclusive. Which attainable readings will it reject?</p>
  <div class="s12-tools">${[4,5,5.5,12,25,26,50].map(v=>`<button data-grams="${v}" aria-pressed="false">${v} g</button>`).join('')}<button data-tare>Reset</button></div>
  <p role="status">Pick a candidate. Predict the reading first, then the program decision.</p></div>
  <div><svg viewBox="0 0 480 260" role="img" aria-label="Parcel scale. Only whole readings between 5 and 50 grams can reach the program.">
  <g stroke="#154c3e" stroke-width="4" stroke-linejoin="round">
  <path fill="#eedcaf" d="M143 37H289V143H143Z"/><path fill="#d7b780" d="M289 37L338 9V115L289 143Z"/>
  <path fill="#f3e8c9" d="M143 37L192 9H338L289 37Z"/><path d="M199 72V37L248 9H283L234 37V72Z" fill="#bc944d" stroke-width="2"/>
  <rect x="78" y="143" width="324" height="15" rx="6" fill="#769284"/>
  <path d="M97 159H383L410 242H70Z" fill="#d1ded1"/>
  <rect x="135" y="172" width="210" height="54" rx="6" fill="#153c35"/></g>
  <text x="240" y="209" font-size="30" fill="#d8ed83" text-anchor="middle" font-family="monospace" data-reading>—</text>
  </svg><small>Write one row for each test. Include a category, a possible reading and an expected result.</small></div></div>`;
