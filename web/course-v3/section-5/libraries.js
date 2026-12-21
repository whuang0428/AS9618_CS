(() => {
  'use strict';
  const slides = [];
  const unit = 3;
  const fact = (title, content) => '<div class="lib-fact"><h2>' + title + '</h2><p>' + content + '</p></div>';
  const ask = text => '<p class="lib-ask">' + text + '</p>';
  function slide(id, title, content) {
    slides.push({id, title, unit, ...content});
  }
  function table(headings, rows, className = '') {
    return '<table class="lib-table ' + className + '"><thead><tr>' + headings.map(h => '<th scope="col">' + h + '</th>').join('') +
      '</tr></thead><tbody>' + rows.map(([h, ...values]) => '<tr><th scope="row">' + h + '</th>' +
        values.map(value => '<td>' + value + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
  }

  slide('program-libraries', 'Program libraries', {
    visual:'<p>A program library supplies pre-written routines. A drawing app knows a square’s area but needs its side length.</p>',
    frames:[0,1,2].map(n=>({html:'<div class="square-call"><svg viewBox="0 0 230 180" role="img" aria-label="Square, area 81 square centimetres. Side '+(n?'9 cm':'unknown')+'.">'+
      '<rect x="47" y="35" width="136" height="136" fill="#eef5e4" stroke="#286150" stroke-width="3"/>'+
      '<g text-anchor="middle" font-size="24" fill="#1d493d"><text x="115" y="112">81 cm²</text><text x="115" y="25">'+(n?'9 cm':'? cm')+'</text></g></svg>'+
      table(['Drawing app','Value'],[
        ['Call','<code>SQRT(81)</code>'],['Return',n?'9':'Predict'],['Use',n===2?'Draw each side 9 cm long.':'—']
      ])+'</div>'+ask(['81 is the argument. Which non-negative value squares to 81?',
        'The library function returns 9. Who decides how to use it?',
        'The app uses the returned length. The function only calculated it.'][n])}))
  });

  const callRuns = new WeakMap();
  function callStages(area) {
    const valid = area >= 0;
    const side = valid ? Math.sqrt(area) : '—';
    const stages = [
      ['Read the caller', '—', '—', '—', '—', 'A variable is a named place for a value. The assignment arrow stores the value on its right in the name on its left.'],
      ['Read the input', area, '—', '—', '—', 'The caller has read Area. Predict whether its IF condition allows the call.'],
      ['Check Area ≥ 0', area, '—', '—', '—', valid ? 'The condition is true. Which argument will the caller send?' : 'The condition is false. Follow the ELSE branch.']
    ];
    if (valid) stages.push(
      ['Pass the argument', area, 'Input ' + area, '—', '—', 'The library function has received the argument. Predict its return value.'],
      ['Return the value', area, 'Returns ' + side, '—', '—', 'The function has finished. The caller still has to store the result.'],
      ['Store the result', area, 'Returns ' + side, side, '—', 'Side now holds the result. Which instruction will make it visible?'],
      ['Execute OUTPUT', area, 'Returns ' + side, side, side, 'The caller has displayed Side. Try area 0 or test the input check with −4.']
    );
    else stages.push(['Execute ELSE output', area, 'No call', '—', 'Invalid area', 'SQRT never received the negative value. The caller produced the message.']);
    return stages;
  }
  slide('library-call', 'Program libraries · call and return', {
    visual: '<p class="lib-reading">INPUT reads Area. For a negative area take ELSE. OUTPUT displays a value.</p><div class="lib-set"><label>Area (cm²) <select name="area"><option>81</option><option>0</option><option>-4</option></select></label></div>',
    frames: Array.from({length:7}, () => ({html:''})),
    mount(root, state) {
      state.area ??= 81;
      callRuns.set(root, state);
      const select = root.querySelector('select');
      select.value = String(state.area);
      select.onchange = () => {
        state.area = Number(select.value);
        root.dispatchEvent(new Event('restart-frames'));
      };
    },
    frameCount(root) { return callStages(callRuns.get(root).area).length; },
    onFrame(root, step) {
      const area = callRuns.get(root).area;
      const [action, input, exchange, stored, screen, prompt] = callStages(area)[step];
      const line = step === 0 ? -1 : step === 1 ? 0 : step === 2 ? 1 : area < 0 ? 5 : step === 6 ? 3 : 2;
      const code = ['INPUT Area','IF Area ≥ 0 THEN','  Side ← SQRT(Area)','  OUTPUT Side','ELSE','  OUTPUT "Invalid area"','ENDIF'];
      root.querySelector('.frame').innerHTML = '<div class="lib-call"><div class="lib-code" aria-label="Caller pseudocode">' +
        code.map((text, i) => '<div' + (line === i ? ' class="current" aria-current="step"' : '') + '><small>' + (i + 1) + '</small><code>' + text + '</code></div>').join('') +
        '</div><div class="lib-state"><h2>' + action + '</h2>' +
        table(['Location', 'Current value'], [['Area',input],['SQRT',exchange],['Side',stored],['Screen',screen]], 'lib-registers') +
        '</div></div>' + ask(prompt);
    }
  });

  slide('library-reuse', 'Program libraries · reusing tested routines', {
    visual: table(['Developer decision', 'Consequence'], [
      ['Import a tested square-root routine', 'Existing tests increase confidence. Calling SQRT saves coding and testing time.'],
      ['Share one documented routine', 'SQRT takes a non-negative number and returns a number. A library in another language needs a compatible interface so the app can pass the input and use the result.'],
      ['Read its documented inputs and result', 'SQRT(Area) is easy to read and can replace a calculation the developer cannot implement.'],
      ['Test the call inside the app', 'A library may be unsuitable, buggy or infected. Check its source and test that 81 cm² gives 9 cm.']
    ]) + ask('Explain one benefit of sharing the routine. Why should every app test it after an update?')
  });

  slide('library-selection', 'Program libraries · choosing a routine', {
    visual:'<p>A museum app must export maps that other programs can open as standard PNG images. Two routines are available.</p>' +
      table(['Evidence', 'SaveDraft', 'WritePNG'], [
        ['Documented format', 'A private format used by one editor', 'PNG as specified in the published standard'],
        ['Existing tests', 'Returns a file on the author’s computer', 'Output opens in independent PNG readers and passes the format tests']
      ], 'lib-compare'),
    frames:[{html:ask('Choose a routine. Cite one format requirement and one test result.')},
      {html:ask('WritePNG uses the required standard and passed tests with independent readers. Test the museum’s own maps too.')}]
  });

  slide('dll-sharing', 'Dynamic Link Library (DLL) files', {
    visual: '<p>A <strong>build</strong> prepares an application file that can run, called an executable. Two apps, Map and Guide, both need a routine called Label to print a room name.</p>' +
      table(['Installed file', 'Routine copied into each app', 'Routine in a separate DLL'], [
        ['Map app', 'Map code + Label code', 'Map code → calls Label'],
        ['Guide app', 'Guide code + Label code', 'Guide code → calls Label'],
        ['Room.dll', '—', 'One compiled copy of Label'],
      ], 'lib-compare') + ask('On disk, one DLL replaces two copies of Label. At run time, Map and Guide can share its read-only code in RAM. Loading it only on demand also saves RAM when neither app needs it.')
  });

  const latest = state => state === 2 ? 'Room 7' : 'Room7';
  const revisions = [
    {a:1,b:1,dll:1,edits:0,sharedEdits:0,caption:'The two systems start with version 1. Label(7) returns “Room7”. A correction should insert a space. Predict which file or files need updating.'},
    {a:2,b:1,dll:2,edits:1,sharedEdits:1,caption:'Apply one replacement per system. On the left, Map includes the corrected code. On the right, both apps will find the corrected routine in the one installed DLL.'},
    {a:2,b:2,dll:2,edits:2,sharedEdits:1,caption:'Replace Guide on the left. Both systems now give the corrected result on the next start. Count the application executables that had to be rebuilt.'}
  ];
  slide('dll-update', 'Dynamic Link Libraries · installing a correction', {
    visual:'<p>Both apps are closed. Replace one file per step. On relaunch, test room 7.</p>',
    frames:revisions.map(({a,b,dll,edits,sharedEdits,caption}) => ({
      html:table(['After replacement', 'Code inside apps', 'Code in Room.dll'], [
        ['Map will return', '<code>' + latest(a) + '</code>', '<code>' + latest(dll) + '</code>'],
        ['Guide will return', '<code>' + latest(b) + '</code>', '<code>' + latest(dll) + '</code>'],
        ['Routine version', 'Map v' + a + ' · Guide v' + b, 'Shared v' + dll],
        ['Files replaced', String(edits), String(sharedEdits)],
        ['Apps rebuilt', String(edits), '0']
      ], 'lib-compare lib-updates') + ask(caption)
    }))
  });

  slide('dll-interface', 'Dynamic Link Libraries · compatibility', {
    visual:'<p>The <strong>interface</strong> tells the caller the routine name, the inputs it accepts and the result to expect. Map still asks for <code>Label(7)</code>. Compare the two replacement files at each stage.</p>',
    frames:[
      ['Changed body only', 'Renamed routine', 'Label(number)', 'RoomName(number)', '—', '—', 'Check the names. On the next launch, which file can satisfy the call?'],
      ['Name found', 'Name missing', 'Label(number)', 'RoomName(number)', 'Ready to call', 'Lookup failed', 'Both files are called Room.dll. Only one still provides the name Map requests. Predict the result when Map tries to use it.'],
      ['Call completed', 'Name missing', 'Label(number)', 'RoomName(number)', 'Room 7', 'Lookup failed', 'For the renamed routine, restore a compatible DLL or change and rebuild Map to call the new name.']
    ].map(([left,right,one,two,got,missing,prompt]) => ({
      html:table(['Caller expects Label(number)', 'Compatible DLL', 'Renamed routine in DLL'], [
        ['Available name', '<code>'+one+'</code>', '<code>'+two+'</code>'],
        ['Status',left,right],['Result',got,missing]
      ], 'lib-compare') + ask(prompt)
    }))
  });

  slide('libraries-summary', 'Program libraries and DLLs · answer writing', {
    summary:true,kicker:'Answer writing',
    visual:table(['Command', 'Scoring statement'], [
      ['Define', 'A program library is a collection of pre-written routines that other programs can call.'],
      ['Explain reuse', 'Reusing tested routines saves development time. Check they meet the required standard.'],
      ['Explain file size', 'An executable is smaller because a Dynamic Link Library (DLL) stores compiled routines separately for calls at run time.'],
      ['Explain maintenance', 'An updated DLL with a compatible interface fixes bugs without rebuilding each app.'],
      ['Explain a drawback', 'A changed name can break the call. A changed calculation may still run but return the wrong result. Retest each caller.'],
      ['Explain sharing', 'Several apps can use one DLL. Sharing its read-only code in RAM can reduce duplication.']
    ], 'lib-summary') + ask('Explain two benefits. Link each property to its consequence.')
  });

  slide('maps-transfer', 'Two calls in a map app', {
    task:{marks:4,prompt:'At launch, a map app looks up Distance in an external DLL. This routine takes two stops and returns the distance in km. The app calls Distance(A, B), discards the result, then displays a variable called Fare that still holds 0. The correct distance is 8 km.\n\n(a) Explain why the screen shows 0. State a change to display the distance. [2]\n(b) The supplier replaces the DLL. It now exports only TripLength. The app is unchanged. Predict the next launch and give a remedy. [2]',
      points:['The app displays the old value of Fare. It never uses the value returned by Distance.','Store the return value and display it, or display the result of the call directly.','The old routine name is missing from the new library, so the existing call cannot be resolved.','Provide a compatible Distance entry point, or change the caller to use TripLength and rebuild it.'],
      sample:'Fare still holds 0 because the caller discarded the returned distance. Store Distance(A, B) in a variable and display that variable. The old app still requests Distance, which the replacement library no longer provides. Restore a library that provides Distance.'}
  });
  window.LibrarySlides = slides;
})();
