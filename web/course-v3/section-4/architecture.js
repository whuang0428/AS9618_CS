(() => {
  'use strict';
  const slides = [];
  const models = window.Section4Models;
  const display = value => value == null ? '—' : String(value);
  const table = (headers, rows) => '<table class="ar-table' + (headers.length > 2 ? ' ar-wide' : '') + '"><thead><tr>' +
    headers.map(h => '<th scope="col">' + h + '</th>').join('') + '</tr></thead><tbody>' +
    rows.map(row => '<tr>' + row.map((cell,i) => i ? '<td data-heading="' + headers[i] + '">' + cell + '</td>' : '<th scope="row">' + cell + '</th>').join('') + '</tr>').join('') + '</tbody></table>';
  const callout = text => '<p class="ar-prompt">' + text + '</p>';
  const formula = text => '<div class="ar-formula">' + text + '</div>';
  const plain = (unit,id,title,visual) => slides.push({unit,id,title,visual});
  function summary(unit,id,title,headers,rows,example,diagram) {
    const answer=table(headers,rows)+callout(example);
    const visual=diagram?'<div class="ar-summary-pair">'+diagram+'<div>'+answer+'</div></div>':answer;
    slides.push({unit,id,title,summary:true,kicker:'Answer writing',visual});
  }
  function exercise(unit,id,title,marks,prompt,points,sample) {
    slides.push({unit,id,title,task:{marks,prompt,points,sample}});
  }
  // The deck owns the step number. A parameter change restarts the same fixed diagram.
  function experiment(unit,id,title,steps,fields,draw,sharedRun) {
    const runs = new WeakMap();
    const frames = state => Array.from({length:typeof steps === 'function' ? steps(state) : steps}, () => ({html:''}));
    slides.push({
      unit,id,title,sharedRun,
      visual:fields.length ? '<div class="ar-settings"></div>' : '',
      frames:frames({}),
      mount(root,state) {
        for (const [key,,values] of fields) state[key] ??= values[0][0];
        if (typeof steps === 'function') this.frames = frames(state);
        runs.set(root,state);
        if (!fields.length) return;
        const controls = root.querySelector('.ar-settings');
        controls.innerHTML = fields.map(([key,label,values]) => '<label>' + label +
          ' <select name="' + key + '">' + values.map(([value,caption]) => '<option value="' + value + '">' + caption + '</option>').join('') +
          '</select></label>').join('');
        for (const input of controls.querySelectorAll('select')) input.value = state[input.name];
        controls.addEventListener('change', e => {
          state[e.target.name] = e.target.value;
          root.dispatchEvent(new Event('restart-frames'));
        });
      },
      onFrame(root,step) {
        root.querySelector('.frame').innerHTML = draw(step,runs.get(root));
      }
    });
  }
  function modelFrames(type,config) {
    const state = models.createLab(type);
    Object.assign(state.config, config);
    return models.frames(state);
  }
  const photo = (file,alt,text,marks='') => '<figure class="ar-photo"><a class="ar-image ar-zoom" href="media/' + file +
    '" aria-label="Enlarge photograph: ' + alt + '"><img src="media/' + file + '" alt="' + alt + '">' + marks +
    '<span class="ar-enlarge">Enlarge</span></a><figcaption>' + text + '</figcaption></figure>';
  const socketLabel = (name,file,alt) => '<a class="ar-thumb ar-zoom" href="media/' + file +
    '" aria-label="Enlarge ' + name + ' photograph"><img src="media/' + file + '" alt="' + alt + '"></a>' + name;
  const pin = (x,y,n) => '<b class="ar-pin" style="left:' + x + '%;top:' + y + '%">' + n + '</b>';
  const art = (visual,title,body,predict='') => '<div class="ar-pair"><div>' + visual + '</div><div class="ar-copy"><h2>' +
    title + '</h2><p>' + body + '</p>' + (predict ? callout(predict) : '') + '</div></div>';
  function words(memory,selected) {
    return '<table class="ar-memory"><thead><tr><th>Address</th><th>Word</th></tr></thead><tbody>' +
      Object.entries(memory).map(([address,value]) => '<tr' + (String(selected) === address ? ' class="ar-on"' : '') +
        '><td>' + address + '</td><td>' + display(value) + '</td></tr>').join('') + '</tbody></table>';
  }

  function pairedReadings(heading,columns,rows,selected) {
    return '<div class="ar-readings"><h3>'+heading+'</h3><table><thead><tr>'+
      columns.map(label=>'<th scope="col">'+label+'</th>').join('')+'</tr></thead><tbody>'+
      rows.map(([label,...values],i)=>'<tr'+(i===selected?' class="ar-on"':'')+'><th scope="row">'+label+'</th>'+
        values.map(value=>'<td>'+display(value)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  }
  experiment(1,'stored-program','Von Neumann architecture and stored programs',4,[],step=>{
    const a=models.programMemory({operation:'ADD'}), b=models.programMemory({operation:'SUB'});
    const memory=pairedReadings('Main memory',['Address','Run A','Run B'],
      Object.keys(a).map(address=>[address,a[address],b[address]]),[null,1,5,null][step]);
    const cpu=pairedReadings('Inside the CPU',['Register','Run A','Run B'],[
      ['CIR · instruction',step?a[1]:null,step?b[1]:null],
      ['MDR · word',step>=2?a[5]:step?a[1]:null,step>=2?b[5]:step?b[1]:null],
      ['ACC · accumulator',step===3?a[4]+a[5]:a[4],step===3?b[4]-b[5]:b[4]]
    ],step-1);
    const details=[
      ['One memory for instructions and data','Both runs use data at addresses 4 and 5 and store the result at 6. Instructions are at 0–3. LDD 4 → read the word at 4 (18). Which instruction makes A add and B subtract?'],
      ['Fetch the instruction at address 1','In the CPU, the opcode ADD or SUB names the operation. Its operand 5 names a location in the same memory. Which number will the CPU read?'],
      ['Read the data at address 5','Both runs read 24. The accumulator holds the working value, 18. Predict its new value in each run.'],
      ['Execute the stored instruction','Run A adds 24 to 18. Run B subtracts 24 from 18. Changing one stored instruction changes the task while the CPU and the two data words stay the same.']
    ];
    return '<div class="ar-program-pair">'+memory+'<div>'+cpu+'<h2>'+details[step][0]+'</h2><p>'+details[step][1]+'</p></div></div>';
  });
  plain(1,'eniac','Programming the original ENIAC',
    art(photo('eniac-national-archives-594262.jpg','Two ENIAC programmers work at a row of panels with patch cables and switches.',
      'Original ENIAC · US National Archives, photograph 594262',pin(44,60,'1')+pin(88,27,'2')),
      'Find the physical program','Follow a patch cable (1) to a panel. The programmers connected units and set panel switches (2) to determine the operations and their order.',
      'How would you change the calculation on the stored-program machine? Load a different sequence of instructions into memory.'));

  experiment(1,'address-and-contents','Registers for an address, a word and a result',4,[],step=>{
    const memory=pairedReadings('Main memory',['Address','Run A','Run B'],[[5,24,31],[6,10,10]],step?0:null);
    const registers=pairedReadings('CPU registers',['Register','Run A','Run B'],[
      ['MAR',step>0?5:null,step>0?5:null],
      ['MDR',step>1?24:null,step>1?31:null],
      ['ACC',step>2?24:null,step>2?31:null]
    ],step-1);
    const labels=['Select a location','Copy the address into MAR','Copy the contents into MDR','Load the working register'];
    const notes=['A register is a small, fast store inside the CPU. Both runs read location 5. What stays the same, the address or the word read?',
      'Find the Memory Address Register (MAR). It selects location 5 in both runs. Which two words will return?',
      'The Memory Data Register (MDR) holds the word returned by memory. Check that both original words are still there.',
      'The accumulator (ACC) receives a copy from MDR. The data differ, but MAR still holds the same address in both runs.'];
    return '<div class="ar-program-pair">'+memory+registers+'</div><h2>'+labels[step]+'</h2>'+callout(notes[step]);
  });
  plain(1,'register-roles','General-purpose and special-purpose registers',
    table(['Register','What the CPU keeps there','How its use can change'],[
      ['General-purpose R1','A temporary value chosen by a program.','Real CPUs may have several. Many instructions can use R1 for a total or count.'],
      ['Special-purpose PC','Program Counter: address of the next instruction to fetch.','It tracks execution state. A jump changes the address, but the role stays fixed.'],
      ['Special-purpose CIR','Current Instruction Register: instruction being decoded and executed.','It retains the instruction even when MDR is reused to fetch its data.']
    ])+callout('In the basic model (4.1), ACC is special-purpose. It receives results from the Arithmetic and Logic Unit (ALU). The example instruction set (4.2–4.3) gives programs one general-purpose register, ACC, for working values. Which model does the question use?'));
  experiment(1,'index-status','Index register and status register',4,[],step=>{
    const list={40:11,41:17,42:25};
    const read=ix=>[ix,step>=1?40+ix:null,step>=2?list[40+ix]:null,step>=3?Number(list[40+ix]===17):null];
    const left=read(1),right=read(2);
    const memory=pairedReadings('List in memory',['Address','Word'],Object.entries(list));
    const registers=pairedReadings('CPU registers and selected address',['Reading','Run A','Run B'],
      ['IX · offset','40 + IX','ACC · item','Z · equal to 17?'].map((label,i)=>[label,left[i],right[i]]),step);
    const lines=[
      'The index register (IX) holds an offset. This list starts at address 40. Add IX to 40 to find the address for each run.',
      'Use the two calculated addresses to look up the words. Predict the values that will enter ACC.',
      'Compare each item with 17. In which run would subtracting 17 for the comparison give zero?',
      'The status register (SR) stores flag bits. Arithmetic or logic can set or clear them. Here equality sets Z and a difference clears it. A conditional jump tests Z to choose the next instruction.'
    ];
    return '<div class="ar-program-pair">'+memory+registers+'</div>'+callout(lines[step]);
  });

  summary(1,'register-summary','Describing and comparing CPU registers',
    ['Register','Name what it holds and how the CPU uses it'],[
      ['PC / CIR','PC holds the address of the next instruction to fetch. CIR holds the current instruction during decoding and execution.'],
      ['MAR / MDR','MAR selects the memory location. MDR temporarily holds the instruction or data word being read or written there.'],
      ['ACC / IX / SR','ACC holds ALU results, a special purpose in 4.1. It is the sole general-purpose register in the example instruction set. IX holds an offset. SR holds condition flags.'],
      ['Compare the roles','A program can use a general-purpose register for different temporary values. A special-purpose register has an assigned job and is used by specific operations.']
    ],'“MAR holds 5, the address being read. MDR receives 24, the contents of that address.” Giving the purpose explains what each number represents.');

  const loc = {PC:[10,8],CIR:[161,8],CU:[312,8],MAR:[10,87],MDR:[161,87],ALU:[312,87],CLOCK:[10,166,68],IX:[88,166,42],SR:[161,166],ACC:[312,166]};
  function controlSignal(frame) {
    if (frame.links.includes('dataMdr')) return 'READ';
    if (frame.links.includes('mdrData')) return 'WRITE';
    return frame.links.includes('cuControl') ? frame.bus : null;
  }
  function arrowHead(id,colour) {
    return '<defs><marker id="'+id+'" viewBox="0 0 8 8" refX="8" refY="4" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0 L8 4 L0 8Z" fill="'+colour+'"/></marker></defs>';
  }
  function chip(frame) {
    const active = new Set(frame.active);
    const {links,cir}=frame;
    const signal=controlSignal(frame);
    if (signal || links.includes('clockCu')) active.add('CU');
    const operand=String(cir).split(' ')[1]?.replace('#','');
    const operation=links.includes('ixAlu')?operand+' + '+frame.ix:
      links.includes('cirAlu')?frame.acc+' − '+operand:
      links.includes('mdrAlu')?frame.previousAcc+(cir.startsWith('ADD')?' + ':' − ')+frame.mdr:'—';
    const val={PC:frame.pc,CIR:cir,CU:links.includes('cirCu')?cir.split(' ')[0]:signal,MAR:frame.mar,MDR:frame.mdr,ALU:operation,IX:frame.ix,SR:frame.flags?.zero == null?'—':'Z = '+Number(frame.flags.zero),ACC:frame.acc};
    // End each path on its destination. The ALU takes inputs above and returns results below.
    const routes = {
      pcMar:'M70 60 V87', mdrCir:'M221 87 V60', cirCu:'M281 34 H312', cirMar:'M192 60 V73 H95 V87',
      mdrAcc:'M248 139 V152 H342 V166', accMdr:'M342 166 V152 H248 V139', mdrAlu:'M252 87 V73 H342 V87',
      accAlu:'M432 192 H445 V73 H402 V87', aluAcc:'M389 139 V166', aluSr:'M343 139 V152 H263 V166',
      clockCu:'M35 166 V155 H146 V74 H404 V60', incPC:'M44 8 V-3 H100 V8',
      ixAlu:'M130 192 H146 V158 H445 V73 H402 V87', cirAlu:'M252 60 V73 H342 V87',
      aluMar:'M372 139 V149 H64 V139'
    };
    const paths=links.filter(name=>routes[name]).map(name=>'<path data-link="'+name+'" d="'+routes[name]+'" class="ar-wire" marker-end="url(#arch-head)"/>').join('');
    const parts=Object.entries(loc).map(([key,[x,y,width=120]])=>{
      const shape=key==='ALU'?'<path class="ar-unit" d="M0 0H50L60 8L70 0H120V30L102 52H18L0 30Z"/>':
        '<rect width="'+width+'" height="52" rx="'+(key==='CU'?14:3)+'"/>';
      const reading=key==='CLOCK'?'<path class="ar-pulse" d="M8 43H16V29H28V43H40V29H52V43H60"/>':
        '<text class="ar-value" x="'+width/2+'" y="43">'+display(val[key])+'</text>';
      return '<g transform="translate('+x+' '+y+')" data-part="'+key+'" class="'+(active.has(key)?'ar-active':'')+'">'+shape+
        '<text x="'+width/2+'" y="21">'+(key==='CLOCK'?'Clock':key)+'</text>'+reading+'</g>';
    }).join('');
    return '<svg class="ar-chip" viewBox="0 -8 452 233" aria-label="CPU register values and active connections" role="img">'+arrowHead('arch-head','#8a421a')+parts+paths+'</svg>';
  }
  function selectedAddress(frame) {
    // Keep the selected address visible while PC advances or MDR gets the word to write.
    return frame.links.some(link=>['marAddress','incPC','accMdr','cuControl','dataMdr','mdrData'].includes(link)) ? frame.mar : null;
  }
  function busLines(address,signal,word) {
    const labels={out:'From CPU',in:'To CPU',both:'Either direction'};
    function lane(name,value,short) {
      const live=value!=null;
      const direction=!live && name!=='Address'?'both':
        name==='Data' && signal==='READ'?'in':'out';
      const label=short?'<span>'+name+'</span><abbr title="'+name+'">'+short+'</abbr>':name;
      return '<div class="ar-lane'+(live?' ar-live':'')+'"><small>'+label+'</small><b>'+display(value)+
        '</b><i class="'+direction+'" role="img" aria-label="'+labels[direction]+'"></i></div>';
    }
    return lane('Address',address,'Addr')+lane('Control',signal,'Ctrl')+lane('Data',word);
  }
  function buses(frame) {
    const transferring=frame.links.includes('dataMdr') || frame.links.includes('mdrData');
    return '<div class="ar-buses">'+busLines(selectedAddress(frame),controlSignal(frame),transferring?frame.mdr:null)+'</div>';
  }
  function cycleStage(frame) {
    // The same memory read occurs during fetch and execution. Only fetch has numbered RTN steps.
    if (frame.notation!=null) return 'Fetch';
    if (frame.links.includes('cirCu')) return 'Decode';
    if (frame.boundary) return frame.halted?'Return to OS':'Check interrupts';
    return 'Execute';
  }
  function cycleHeading(phase) {
    const stages=['Fetch','Decode','Execute'];
    const label=stages.includes(phase)?stages.map(name=>name===phase?
      '<strong aria-current="step">'+name+'</strong>':name).join(' → '):phase;
    return '<h3 class="ar-cycle" data-stage="'+phase+'">CPU · '+label+'</h3>';
  }
  function machine(frame,phase=cycleStage(frame)) {
    return '<div class="ar-machine"><div class="ar-cpu">'+cycleHeading(phase)+chip(frame)+'</div>'+buses(frame)+
      '<div class="ar-store"><h3>IAS <small>main memory</small></h3>'+words(frame.memory,selectedAddress(frame))+'</div></div>';
  }
  function componentDiagram(step) {
    const memory=models.programMemory({operation:'ADD'});
    const address=[null,4,5][step], word=step?memory[address]:null;
    const acc=['—',memory[4],memory[4]+' → '+(memory[4]+memory[5])][step];
    const alt = [
      'The CPU sends addresses to main memory outside the CPU. Instructions and data share this memory. Control and data can travel in either direction.',
      'MAR selects address 4. The CU sends READ. The word 18 travels from memory to MDR and then ACC.',
      'The CU decodes ADD 5 from CIR. MAR selects address 5. The word 24 enters MDR. The ALU adds 18 and 24 and returns 42 to ACC.'
    ][step];
    const colour=step?'#8a421a':'#687f71';
    const wire=(link,path,both=false)=>`<path data-link="${link}" d="${path}" marker-end="url(#component-head)"${both?' marker-start="url(#component-head)"':''}/>`;
    const register=(x,y,name,value)=>`<g transform="translate(${x} ${y})" data-part="${name}">
      <rect width="76" height="44" fill="#fffdf5" stroke="#687f71" stroke-width="2"/>
      <text x="38" y="18">${name}</text><text x="38" y="37">${display(value)}</text></g>`;
    const rows=[0,1,4,5].map((addr,i)=>`<g transform="translate(310 ${91+28*i})">
      ${address===addr?'<rect x="1" y="1" width="116" height="26" fill="#deeea4"/>':''}
      <text x="23" y="20">${addr}</text><text x="82" y="20">${memory[addr]}</text></g>`).join('');
    return `<svg class="ar-component-diagram" viewBox="0 0 442 292" role="img" aria-label="${alt}"
        text-anchor="middle" fill="#213d34" font-family="system-ui" font-size="16" font-weight="600">
      ${arrowHead('component-head',colour)}
      <g fill="#fffdf5" stroke="#687f71" stroke-width="2">
        <rect x="4" y="4" width="214" height="284" rx="10" fill="#f0f4ea"/>
        <rect data-part="IAS" x="300" y="27" width="138" height="186" rx="10" fill="#f0f4ea"/>
        <rect x="310" y="63" width="118" height="140"/>
        <path d="M310 91H428 M310 119H428 M310 147H428 M310 175H428 M356 63V203" fill="none"/>
        <path data-part="ALU" d="M43 216H100L112 226L124 216H181L154 265H70Z" fill="#d7e9cd"/>
        <path data-part="CLOCK" d="M26 112H38V96H54V112H70V96H86V112H100" stroke="#356f61" stroke-linecap="round" fill="none"/>
      </g>
      <text x="111" y="26">CPU</text>
      ${register(24,35,'CIR',step?memory[step-1]:null)}
      ${register(128,35,'MAR',address)}
      <text x="63" y="133">Clock</text>
      ${register(128,92,'CU',step?'READ':null)}
      ${register(24,151,'ACC',acc)}
      ${register(128,151,'MDR',word)}
      <text x="112" y="245">ALU</text>
      ${step===2?'<text x="112" y="261">18 + 24</text>':''}
      <text x="369" y="55">IAS · RAM</text>
      <text x="333" y="83">Addr.</text><text x="392" y="83">Word</text>
      ${rows}
      <text x="259" y="48">Address</text>
      <text x="259" y="105">Control</text>
      <text x="259" y="164">Data</text>
      ${step?`<g fill="${colour}"><text x="259" y="77">${address}</text><text x="259" y="134">READ</text>
        <text x="259" y="193">Read ${word}</text></g>`:''}
      <g fill="none" stroke="${colour}" stroke-width="2.5" stroke-linejoin="round">
        ${wire('marAddress','M204 57H300')}
        ${wire('cuControl','M204 114H300',!step)}
        ${wire('dataMdr','M300 173H204',!step)}
        ${step?wire('cirMar','M100 51H128')+wire('cirCu','M100 68H114V102H128')+wire('clockCu','M100 112H108V123H128'):''}
        ${step===1?wire('mdrAcc','M128 173H100'):''}
        ${step===2?wire('accAlu','M62 195V216')+wire('mdrAlu','M161 195V216')+wire('aluAcc','M112 265V276H14V173H24'):''}
      </g>
    </svg>`;
  }
  experiment(1,'cpu-components','Control unit, ALU, clock and immediate access store',3,[],step=>{
    const overview=table(['Part','Role in ADD 5'],[
      ['Control unit (CU)','Fetch via the address in PC. Decode ADD 5 in CIR and request a read from address 5.'],
      ['Immediate access store (IAS)','Main memory holds instructions and data. Location 5 supplies 24.'],
      ['Arithmetic and logic unit (ALU)','Add 24 to the previous 18. Store 42 in ACC. The ALU also compares values and performs logic.'],
      ['System clock','Time operations with regular pulses. One instruction can take several cycles.']
    ]);
    const notes=[
      '<h2>Storage or calculation?</h2><p>The accumulator (ACC) holds a working value. The arithmetic and logic unit (ALU) processes it.</p>'+callout('Find the CPU boundary. Is main memory inside or outside it?'),
      '<h2>LDD 4 · load a word</h2><p>MAR selects address 4 in the immediate access store (IAS). The data bus carries 18 to MDR. ACC takes a copy from MDR. RAM keeps the original.</p>'+callout('ADD 5 comes next. Which number will be added to 18?'),
      overview
    ];
    return '<div class="ar-component-layout">'+componentDiagram(step)+'<div>'+notes[step]+'</div></div>';
  });

  function busTransaction(kind,frame) {
    const record=(label,value)=>'<div><small>'+label+'</small><b>'+display(value)+'</b></div>';
    const ports=record('MAR',frame.mar)+record('CU',controlSignal(frame))+record('MDR',frame.mdr);
    const memory=Object.entries(frame.memory).map(([address,value])=>record('IAS['+address+']',value)).join('');
    return '<div class="ar-transaction" data-access="'+kind+'"><div class="ar-bus-chip"><h3>CPU · '+frame.cir+' · ACC '+frame.acc+'</h3>'+
      '<div>'+ports+'</div></div>'+buses(frame)+'<div class="ar-bus-store"><h3>Main memory</h3><div>'+memory+'</div></div></div>';
  }
  experiment(1,'system-buses','Address, data and control buses',6,[],step=>{
    const reads=modelFrames('busCycle',{access:'read'}), writes=modelFrames('busCycle',{access:'write'});
    const read=reads[step<2?step:step-1];
    const write=step===5 ? {...writes[4],links:[]} : writes[step];
    const notes=[
      'A bus is a group of signal lines. Grey arrows show possible directions. Brown arrows show the current transfer. Which address will each instruction select?',
      'Each MAR selects a location over the address bus. The write also needs a word to send. Where is that word now?',
      'For STO, ACC copies 42 to MDR. Check that location 6 still holds 0. Which control signal will each operation need?',
      'The control unit sends READ or WRITE. Point to the source of the data in each example. Which way will the word travel?',
      'READ copies 24 into MDR. WRITE copies 42 into memory. Which instruction still has an addition to perform?',
      'The ALU adds 18 and 24 to give 42 in ACC. The write has already finished. Both examples keep the original word at address 5.'
    ];
    return '<div class="ar-bus-pair">'+busTransaction('read',read)+busTransaction('write',write)+'</div>'+callout(notes[step]);
  });
  plain(1,'control-signals','Control signals and status flags',
    table(['Signal or flag','Who sets it?','What does the receiver do?'],[
      ['READ / WRITE','The CU sends the appropriate command on the control bus.','Memory supplies or stores the addressed word.'],
      ['Interrupt request','A device signals the CPU. Its request sets a flag in the interrupt register.','The CPU checks for pending work. Control lines can carry signals in either direction.'],
      ['Zero flag','A comparison in this example sets Z to 1 for equal values and clears it to 0 for unequal values.','The CPU can check Z. A jump on equality then changes which instruction it fetches next.']
    ])+callout('Clock pulses on the control bus synchronise components. On a pulse the CU can issue READ. Status flags stay inside the CPU.'));
  experiment(1,'peripheral-transfer','System buses in a peripheral transfer',7,[],step=>{
    const read=step>0 && step<=3,write=step>=4;
    const memory={40:65,41:66},copy=step>=3?memory[40]:'—',buffer=step===6?copy:'—';
    const pins=(selected,address,control,received)=>'<div class="ar-cable">'+
      busLines(selected?address:null,selected && step%3!==1?control:null,received?copy:null)+'</div>';
    const printer='<svg viewBox="0 0 98 86" class="ar-printer" aria-hidden="true">'+
      '<g fill="#fffef8" stroke="#305744" stroke-width="2.5"><path d="M20 32V3H78V32"/>'+
      '<rect x="4" y="25" width="90" height="40" rx="6" fill="#9ebdaa"/><path d="M14 53H84V64H14Z" fill="#234737"/>'+
      '<path d="M21 57H77L83 81H15Z"/><circle cx="80" cy="37" r="4" fill="'+(step===6?'#ffe72c':'#e5ede5')+'"/></g></svg>';
    return '<div class="ar-transfer"><div class="ar-smallcpu"><h3>CPU · MDR '+copy+'</h3></div>'+
      '<section>'+pins(read,40,'READ',step===3)+'<div class="ar-store"><h3>RAM</h3>'+words(memory,read?40:null)+'</div></section>'+
      '<section>'+pins(write,80,'WRITE',step===6)+'<div class="ar-store"><h3>Printer · 80</h3><div class="ar-tray">'+printer+
      '<div>Buffer'+cells([buffer],step===6?[0]:[])+'</div></div></div></section></div>'+
      callout(['Our example gives the printer interface address 80. The printer is slower than the CPU. Which address selects the first byte shown in RAM?',
        'The CPU selects RAM location 40. Does the CPU need to read or write at this address?',
        'The CPU requests a read. Which word will the data bus carry?',
        'MDR receives 65 from RAM. The printer buffer is still empty. Which address selects the printer?',
        'The CPU selects the printer interface and keeps the byte in MDR. Which control signal will send it to the printer?',
        'The CPU issues WRITE. Predict the value that will enter the print buffer.',
        'The CPU writes 65 to the printer interface. The buffer holds it until the printer is ready, so the CPU can continue other work.'][step]);
  });
  summary(1,'architecture-summary','Registers, components and buses in an answer',
    ['Question','Details to write'],[
      ['Describe stored program','Instructions and data occupy the same main memory. The CPU reads and executes the stored instructions. Loading new instructions changes its task.'],
      ['Describe cooperation','Clock pulses time each step. The CU coordinates transfers with control signals. The ALU performs arithmetic and logic. The IAS holds current instructions and data in fast, volatile RAM.'],
      ['Explain a transfer','Give the source, the bus and the destination. Name the control signal and the value or address on each bus.']
    ],'For a write: “MAR selects location 6 on the address bus. The CU issues WRITE on the control bus. MDR holds 42. The data bus carries it to memory.”');
  exercise(1,'lab-scores','A score recorder',3,'A processor stores the score 73 at location 28. State what MAR and MDR must hold before the write. Name the bus that carries 73 and give its direction.',
    ['MAR holds address 28.','MDR holds the value 73.','The data bus carries 73 from the CPU to main memory.'],
    'MAR holds 28 and MDR holds 73. The score travels from the CPU to memory on the data bus.');

  function cells(values,highlight,tag='') {
    return '<div class="ar-cells">'+values.map((v,i)=>'<span'+(highlight?.includes(i)?' class="ar-on"':'')+'>'+v+'</span>').join('')+'</div>'+tag;
  }
  const pixelValues = [10,20,30,40];
  function pixelRow(step, width) {
    const adds = Math.min(step, pixelValues.length / width);
    const count = adds * width;
    const pixels = pixelValues.map((start, index) => {
      const updated = index < count;
      const value = updated ? start + 5 : start;
      const current = updated && index >= (step - 1) * width;
      return '<div class="pf-pixel' + (current ? ' pf-current' : '') + '">' +
        '<b style="background:rgb(' + value + ' ' + value + ' ' + value + ')">' + value + '</b>' +
        '<span>' + (updated ? '+5' : '—') + '</span></div>';
    }).join('');
    const name = width === 1 ? 'Scalar' : 'Vector';
    const units = width === 1 ? '1 pixel' : '4 pixels';
    return '<div class="pf-pixels" data-width="' + width + '"><div class="pf-method"><strong>' +
      name + '</strong><span>' + units + ' per add</span></div>' + pixels +
      '<div class="pf-total"><b>' + adds + '</b><span>' + (count === 4 ? 'Done' : count + '/4 pixels') + '</span></div></div>';
  }
  experiment(2,'processor-type','Processor type and work per instruction',5,[],step=>{
    const hints = [
      'This processor can add to one pixel (scalar) or four at once (vector). Which pixels will change first?',
      'One vector add has finished all four pixels. Which value will the second scalar add change?',
      'The second scalar add changed 20 to 25. Predict the next value in the scalar row.',
      'One pixel remains in the scalar row. How many more adds does each row need?',
      'Same result, four scalar adds or one vector add. Total time also depends on memory access and the time per instruction.'
    ];
    return '<div class="pf-demo"><h2>Add 5 to the brightness of each pixel</h2>' +
      '<p>Each step runs one add instruction in each unfinished row.</p>' +
      '<div class="pf-pixels pf-head"><span>Start</span>' +
      pixelValues.map(value=>'<b>' + value + '</b>').join('') + '<span>Adds</span></div>' +
      pixelRow(step,1) + pixelRow(step,4) + callout(hints[step]) + '</div>';
  });

  const coreTimes = [0,20,40,60,64,80,100];
  function timeline(label, jobs, time) {
    let start = 0;
    const tracks = jobs.map(([name,duration,kind])=>{
      const elapsed = Math.max(0,Math.min(duration,time-start));
      start += duration;
      if (!elapsed) return '';
      const text = elapsed >= 15 ? name : '';
      return '<span class="pf-segment '+kind+'" title="'+name+' · '+elapsed+' of '+duration+'" style="width:'+elapsed+'%">' + text + '</span>';
    }).join('');
    return '<div class="pf-schedule"><span>'+label+'</span><div class="pf-track">'+tracks+'</div></div>';
  }
  experiment(2,'processor-cores','Processor cores and parallel work',coreTimes.length,[],step=>{
    const time = coreTimes[step];
    const key = ['Key',20,'key'];
    const wait = ['Wait',20,'wait'];
    const pages = ['A','B','C','D'].map(name=>[name,20,'work']);
    const join = ['Combine',4,'join'];
    const serial = [key,...pages];
    const explanations = [
      'A core runs an instruction sequence. Every page needs the key. What can the second core do while the first prepares it?',
      'The key is ready. Separate pages can run in parallel. If B needs the result of A, which page must run first?',
      'The independent pair has completed A and C. Which pages can the two cores start next?',
      'Both cores have marked their pages. In this model, combining their scores takes four extra time units. When will the job finish?',
      'The orange segments show the cost of combining results. The independent job is done. The other jobs are still on C.',
      'Each serial track has finished C. Which core must wait if D needs the result of C?',
      'Independent pages take 20 + 40 + 4 = 64 units on two cores. Dependencies keep the other job at 100. Shared memory can also make cores wait.'
    ];
    return '<div class="pf-demo pf-cores"><h2>One key, four pages · time ' + time + ' / 100</h2>' +
      '<p>Mark a four-page test. Preparing the answer key takes 20 time units. Marking each page takes 20.</p>' +
      '<div class="pf-axis"><span>Time</span><div>' + [0,20,40,60,80,100].map(n=>'<span>'+n+'</span>').join('') + '</div></div>' +
      timeline('One core',serial,time) +
      '<strong>Two cores · independent pages'+(time>=64?' · done at 64':'')+'</strong>' +
      timeline('Core 1',[key,pages[0],pages[1],join],time) +
      timeline('Core 2',[wait,pages[2],pages[3],join],time) +
      '<strong>Two cores · each page needs the previous result</strong>' +
      timeline('Core 1',serial,time) + timeline('Core 2',[wait,['Idle',80,'wait']],time) +
      callout(explanations[step])+'</div>';
  });

  function transferRow(width, step) {
    const chunks = width / 32;
    const transfers = Math.min(step,8/chunks);
    const sent = transfers * chunks;
    const block = Array.from({length:8},(_,index)=>{
      let state = '';
      if (index < sent) state = index >= (step-1)*chunks ? 'pf-new' : 'pf-sent';
      return '<span class="' + state + '">' + (index+1) + '</span>';
    }).join('');
    return '<div class="pf-bus" data-bus="'+width+'"><b>'+width+'-bit bus</b><div class="pf-tiles">'+block+'</div>' +
      '<span><b>' + transfers + (transfers === 1 ? ' transfer' : ' transfers') + '</b> · ' + sent*32 +
      ' bits' + (sent === 8 ? ' · done' : '') + '</span></div>';
  }
  experiment(2,'bus-width','Data-bus width and transfer count',9,[],step=>{
    let reason = 'How many tiles can each bus carry in its first transfer?';
    if (step > 0 && step < 4) reason = 'The outlined tiles just arrived. Predict the next tile numbers on each bus.';
    if (step >= 4 && step < 8) reason = 'The 64-bit bus has finished. How many transfers does the 32-bit bus still need?';
    if (step === 8) reason = '256 ÷ 32 = 8 transfers. 256 ÷ 64 = 4 transfers. At the same transfer rate the wider bus moves this block in half the time.';
    return '<div class="pf-demo"><h2><span class="pf-unit">Bits per transfer</span>Move a 256-bit block</h2>' +
      '<p>Each tile holds 32 bits. Each step allows one transfer on each bus that still has data to send.</p>' +
      transferRow(32,step)+transferRow(64,step)+callout(reason)+'</div>';
  });
  experiment(2,'address-bus-width','Address-bus width and memory locations',4,[],step=>{
    const row = width => {
      const maximum = 2**width-1;
      const reading = ['Which addresses fit?', 'First address = 0', 'Address = 255',
        '0–'+maximum+' · '+(maximum+1)+' bytes'][step];
      const number = [null,0,255,maximum][step];
      const digits = number == null ? '?'.repeat(width) : models.binary(number,width);
      const bits = [...digits].map((bit,i)=>'<span class="'+(width===9 && i===0?'pf-extra':'')+'">'+bit+'</span>').join('');
      return '<div class="pf-address"><b>'+width+' lines</b><div>'+bits+'</div><span>'+reading+'</span></div>';
    };
    return '<div class="pf-demo"><h2><span class="pf-unit">Addressable locations</span>One byte per address</h2>' +
      '<p>Each address line carries one bit. The extra bit has place value 256.</p>' +
      row(8)+row(9)+callout([
        'Set every line to 0. Which location will both buses select?',
        'Now set just the eight rightmost lines to 1. What is the largest address on the 8-line bus?',
        'The eight low bits already give 255. What does changing the extra bit to 1 add to this address?',
        'Eight lines select 2⁸ = 256 locations. Nine select 2⁹ = 512. Address lines select a location. Data lines carry its contents.'
      ][step])+'</div>';
  });

  function clockRow(ghz, cycles) {
    const cycleWidth = 100/ghz;
    const time = cycles/ghz;
    const ticks = Array.from({length:7},(_,i)=>'<path d="M'+(100*i)+' 4v51"/>').join('');
    // Each completed cycle includes its closing rising edge.
    const pulses = Array.from({length:6*ghz},(_,i)=>
      '<path class="'+(i<cycles?'pf-ticked':'pf-future')+'" d="M'+(i*cycleWidth)+' 17h'+(cycleWidth/2)+'v31h'+(cycleWidth/2)+'v-31"/>').join('');
    return '<div class="pf-clock" data-ghz="'+ghz+'"><b>'+ghz+' GHz</b>' +
      '<svg viewBox="-3 0 606 61" role="img" aria-label="'+cycles+' cycles in '+time+' nanoseconds"><g class="pf-grid">'+ticks+'</g>'+
      '<path d="M0 48V17" stroke="'+(cycles?'#20523c':'#96a39a')+'"/>'+pulses+
      '<path class="pf-elapsed" d="M0 7H'+(time*100)+'"/></svg><strong>'+time+' ns</strong></div>';
  }
  experiment(2,'clock-speed','System clock frequency and elapsed time',7,[],step=>{
    const note = step === 0 ? 'One cycle runs from one rising edge to the next. How many cycles fit in one nanosecond on each row?' :
      step === 6 ? 'Six clock cycles take 6 ns at 1 GHz and 3 ns at 2 GHz. One instruction can take several clock cycles. With fixed cycles per instruction and no other delays, doubling the clock speed doubles the instruction rate.' :
      'One cycle takes 1 ns at 1 GHz and 0.5 ns at 2 GHz. Predict the next two elapsed times.';
    return '<div class="pf-demo"><h2>Run the same six cycles · ' + step + ' of 6 complete</h2>' +
      '<p>1 GHz means a billion cycles per second. One nanosecond (ns) is a billionth of a second.</p>' +
      clockRow(1,step)+clockRow(2,step)+
      '<div class="pf-clock pf-scale"><span></span><div>'+[0,1,2,3,4,5,6].map(n=>'<span>'+n+'</span>').join('')+'</div><span>ns</span></div>'+
      callout(note)+'</div>';
  });

  function cacheRow(capacity, requests, step) {
    const slots = [];
    const history = [];
    for (const word of requests.slice(0,step)) {
      const hit = slots.includes(word);
      history.push(hit ? 'Hit' : 'Miss');
      if (!hit) {
        if (slots.length === capacity) slots.shift();
        slots.push(word);
      }
    }
    const mainReads = history.filter(x=>x==='Miss').length;
    const contents = Array.from({length:capacity},(_,i)=>'<b>'+(slots[i]||'—')+'</b>').join('');
    const log = requests.map((word,i)=>'<span class="'+(history[i]||'')+'">'+(history[i]||'·')+'</span>').join('');
    return '<div class="pf-requests" data-slots="'+capacity+'"><div><b>'+capacity+(capacity===1?' slot':' slots')+'</b>' +
      '<div class="pf-slots">'+contents+'</div></div>'+log+'<strong>'+mainReads+'</strong></div>';
  }
  experiment(2,'cache-memory','Cache hits and misses',5,
    [['stream','CPU requests',[['AABA','A A B A'],['ABCD','A B C D']]]],(step,{stream})=>{
      const requests = [...stream];
      const why = step===4 ? (stream==='AABA' ?
        'The last A was still in the two-slot cache. Keeping it saved one slower main-memory read.' :
        'Each request needs a new word. Both caches read main memory four times. Extra space helps when a word is reused.') :
        'The next request is '+requests[step]+'. Which cache already holds it? Which will need a main-memory read?';
      return '<div class="pf-demo"><p>Fast cache near the CPU holds reused instructions and data. Hits use copies. Misses fetch from RAM.</p>' +
        '<div class="pf-requests pf-labels"><b>Cache now</b>' +
        requests.map((v,i)=>'<b class="'+(i===step?'pf-next':'')+'">'+v+'</b>').join('')+'<b>RAM reads</b></div>'+
        cacheRow(1,requests,step)+cacheRow(2,requests,step)+callout(why)+'</div>';
    });
  summary(2,'performance-summary','Explaining processor performance',
    ['Factor','How to link the property to the workload'],[
      ['Processor type / cores','One vector add can replace four scalar adds. Independent tasks can share work across cores. Sequential software leaves extra cores idle.'],
      ['Parallel costs','Communication and shared memory can delay cores. Excess heat can damage components.'],
      ['Clock / data bus','More cycles per second shorten a fixed calculation. A wider bus needs fewer transfers.'],
      ['Cache / RAM','A larger cache can save slower RAM reads on reuse. More address lines select more locations. More RAM keeps more applications resident, reducing disk access.']
    ],'A waits for B’s calculation. In deadlock, each keeps a device the other needs. Which wait could a faster clock shorten? A graphics processing unit (GPU) brightens many pixels at once. Compare a scalar core.');
  exercise(2,'lab-perf','Two proposed upgrades',4,'A job reads each 192-bit record once. All records arrive at the same transfer rate. Upgrade A changes the data bus from 32 to 64 bits. Upgrade B adds a second core. Each calculation needs the previous result. Calculate both transfer counts and explain which upgrade has a clear benefit here.',
    ['192 ÷ 32 = 6 transfers.','192 ÷ 64 = 3 transfers.','Upgrade A cuts the transfers for each record at the given rate.','The calculations are dependent, so the second core cannot run them in parallel.'],
    'At 32 bits a record needs six transfers. At 64 bits it needs three. A reduces transfer time. The calculations must run in sequence, so B cannot split this part across two cores.');
  const usbPhoto=photo('usb-standard-a-type-c-receptacles.jpg','Rectangular USB Standard-A socket and rounded USB Type-C socket at the same scale.','1 · Standard-A, offset tongue     2 · Type-C, reversible plug',pin(11,63,'1')+pin(88,54,'2'));
  const hdmiPhoto=photo('hdmi-type-a-socket-front-d-kuru.jpg','HDMI Type A socket with HDMI marking at the side.','HDMI Type A socket · marked on the device',pin(11,49,'1'));
  const plugPhoto=photo('hdmi-type-a-plug-front-d-kuru.jpg','Front of an HDMI cable plug with tapered corners and two contact rows.','Matching plug · tapered shell and contact rows');
  const vgaPhoto=photo('vga-socket-duncan-lithgow.jpg','Blue VGA socket, with three rows of five holes and two screw posts.','VGA socket · 15 positions in three rows',pin(79,58,'1'));
  experiment(2,'usb-connection','Universal Serial Bus (USB)',4,[],step=>{
    const titles=['Match the plug to the socket','The host detects attachment','The device identifies itself','The operating system loads a driver'];
    const paragraphs=[
      'USB can power a peripheral such as a keyboard. Serial data travel one bit at a time per lane. USB 2.0 is half-duplex. SuperSpeed USB uses separate paths for simultaneous transmission and reception (full-duplex).',
      'The host computer detects a voltage change when you plug in the keyboard. A driver is software that lets the host communicate with a device.',
      'The host asks the device for its vendor ID, product ID and functions. A keyboard and a headset can have the same plug but report different IDs.',
      'The OS matches the IDs against its device list and loads a suitable driver. The computer can now receive key reports from the keyboard.'
    ];
    return art(usbPhoto,titles[step],paragraphs[step],['Which socket will take a reversible plug? Shape alone does not tell you the data rate.',
      'Can the host already tell which driver is needed just from the shape of the plug?','Predict what the operating system can choose using that information.',
      'Use one sentence each for detection, identification and setup.'][step]);
  });
  plain(2,'hdmi-connection','High-Definition Multimedia Interface (HDMI)',
    '<div class="ar-photos">'+hdmiPhoto+plugPhoto+'</div><p>HDMI has high bandwidth for high-resolution screens. A single cable streams digital audio and uncompressed video. Check resolution and refresh rate at both ends.</p><p>With Transition-Minimized Differential Signalling (TMDS), the receiver compares two wires. Equal interference raises both voltages, e.g. 3.0 and 2.6 V become 3.1 and 2.7 V. The difference stays 0.4 V.</p>');
  plain(2,'vga-connection','Video Graphics Array (VGA)',
    art(vgaPhoto,'Follow picture and sound separately','The source sends analogue red, green and blue signals and timing signals to the display. The metal posts (1) can hold the cable screws. Sound needs a separate path.',
      'An old projector accepts only VGA. A laptop offers only HDMI. The picture needs a compatible digital-to-analogue converter. Where will you send the sound?'));
  summary(2,'ports-summary','Choosing USB, HDMI or VGA',
    ['Connection','What it carries','Use the device requirement'],[
      [socketLabel('USB','usb-standard-a-type-c-receptacles.jpg','Standard-A and Type-C sockets'),'Serial digital data and power. USB 2.0 takes turns. SuperSpeed can send and receive together.','Device IDs help select a driver. For playback timing, a headset can follow the USB clock (synchronous) or an independent clock (asynchronous).'],
      [socketLabel('HDMI','hdmi-type-a-socket-front-d-kuru.jpg','HDMI Type A socket'),'Digital picture and sound on one cable.','A compatible display can receive the picture and its soundtrack together. Digital transmission avoids an analogue conversion.'],
      [socketLabel('VGA','vga-socket-duncan-lithgow.jpg','VGA socket with three rows of five holes'),'Analogue picture with timing signals.','Use a compatible analogue display. Connect speakers separately for sound.']
    ],'DisplayPort also carries digital video and audio. Use USB for reading and writing an optical drive. A disc player can send a film to a TV over HDMI.');
  exercise(2,'lab-ports','Screening in an archive',3,'An archive has a playback unit with VGA output and a projector with only VGA input. The audience needs narration. A USB keypad controls playback. Describe the three connections or signal paths.',
    ['Use VGA between the playback unit and the projector for analogue video.','Send narration to speakers through a separate audio path.','Use USB between the keypad and the playback unit for key reports.'],
    'The VGA cable carries the analogue picture to the projector. I connect the audio output to speakers separately. The USB keypad sends the playback commands to the host.');

  plain(3,'rtn-notation','Reading register transfer notation',
    table(['Notation','Read from right to left'],[
      ['MAR ← [PC]','Copy the contents of PC into MAR. The arrow points to the destination. PC keeps its value.'],
      ['PC ← [PC] + 1','Read the old PC, add one, then store the result in PC. Here each instruction occupies one memory location.'],
      ['MDR ← [[MAR]]','The inner [MAR] gives the address. The outer brackets read the contents of memory at that address.'],
      ['CIR ← [MDR]','Copy the word in MDR into CIR. The control unit can now decode the retained instruction.']
    ])+callout('If MAR contains 5 and location 5 contains 24, then [MAR] gives 5 and [[MAR]] gives 24.'));
  const fetchRtn=['Point to the location that will supply the next instruction.','MAR ← [PC]','PC ← [PC] + 1','MDR ← [[MAR]]','CIR ← [MDR]','CU decodes the opcode and identifies the operand.'];
  // Each page reads the same program trace, meeting at the selected decode.
  // Locate this boundary by instruction address, including the earlier LDD for address 1.
  function programTrace({start='0',operation='ADD',pair='0'}) {
    const trace=modelFrames('fetch',{operation,pair:Number(pair)});
    const decode=trace.findIndex(f=>f.current===Number(start) && f.links.includes('cirCu'));
    return {trace,decode};
  }
  experiment(3,'fetch-cycle','Fetch and decode',fetchRtn.length,
    [['start','Inspect fetch',[['0','Address 0 · first fetch'],['1','Address 1 · following fetch']]]],(step,state)=>{
      const {trace,decode}=programTrace(state);
      const f=trace[decode-(fetchRtn.length-1)+step];
      const details=[
        'Find PC and read the word at that address. Where will the CPU put the address before it requests the word?',
        'MAR now holds this instruction address. Predict which register should advance while MAR keeps its value.',
        'PC already points to the following instruction. Read the selected memory word before advancing.',
        'The control unit issues READ. Memory places the instruction on the data bus and MDR receives it. Which register will retain the instruction?',
        'The instruction is safe in CIR. A later operand read can reuse MDR.',
        'The CU identifies the operation and the address in the instruction. Execution will use these fields.'
      ];
      return machine(f,step===0?'Fetch':cycleStage(f))+formula(fetchRtn[step])+'<p>'+details[step]+'</p>';
    },'processor-cycle');
  function executionReading(f) {
    const [opcode,operand]=f.cir.split(' ');
    if (f.notation!=null) return [fetchRtn[f.notation+1],[
      'Read the selected address in MAR. Which register must move on to the next instruction?',
      'The address in MAR is still the one being read. Predict the next word to enter MDR.',
      'Memory supplies the instruction on the data bus. Which register will hold it while MDR is reused?',
      'The instruction has reached CIR. Point to the operation the CU must decode.'
    ][f.notation]];
    if (f.links.includes('cirCu')) {
      if (opcode==='END') return ['Decode · END','The control unit recognises the end of the program. Will it fetch the data at address 4 as another instruction?'];
      return ['Decode · '+f.cir,'The operand names the '+(opcode==='STO'?'destination':'data')+' address. Which value must enter MAR?'];
    }
    if (f.links.includes('cirMar')) return ['MAR ← '+operand,opcode==='STO'?
      'The destination is selected. Which value must be copied to MDR before WRITE?':
      'The address selects the data. Predict the value memory will return.'];
    if (f.links.includes('dataMdr')) return ['MDR ← [[MAR]]',opcode==='LDD'?
      'MDR now holds the data word. Which register receives it next?':
      'MDR holds the second number. Predict the ALU result and the zero flag.'];
    if (f.links.includes('mdrAcc')) return ['ACC ← [MDR]','ACC holds the first number. Compare it with the original word at address 4.'];
    if (f.links.includes('aluAcc')) return ['ACC ← [ACC] '+(opcode==='ADD'?'+':'−')+' [MDR]',
      'The ALU gives '+f.acc+'. The zero flag is '+Number(f.flags.zero)+'. Check that location 6 still holds 0.'];
    if (f.links.includes('accMdr')) return ['MDR ← [ACC]','MDR holds the result. Which memory location will receive it on WRITE?'];
    if (f.links.includes('mdrData')) return ['[[MAR]] ← [MDR]',f.mdr===0?
      'WRITE sends 0 to location 6. The data bus shows the transfer even though the old word was also 0.':
      'WRITE sends '+f.mdr+' to location 6. Check the word in memory before the next fetch.'];
    if (f.halted) return f.boundary ?
      ['Program complete · IAS[6] = '+f.memory[6],'The two data words stay at 4 and 5. Run the program again with a different arithmetic instruction or data pair.']:
      ['Execute · END','Control returns to the operating system. Instruction fetching for this program stops.'];
    return ['Instruction complete · '+f.cir,'At this boundary the CPU checks for interrupts. None is pending here. Which word does PC select next?'];
  }
  experiment(3,'execute-cycle','Load, calculate and store',state=>{
    const {trace,decode}=programTrace(state);
    return trace.length-decode;
  },
    [['operation','Arithmetic instruction',[['ADD','ADD 5'],['SUB','SUB 5']]],['pair','Data at 4 and 5',[['0','18 and 24'],['2','8 and 8']]]],(step,state)=>{
      const {trace,decode}=programTrace(state);
      const f=trace[decode+step];
      const [rtn,detail]=executionReading(f);
      const entry=state.start==null ? 'Replay from address 0' : 'Continue from address '+state.start;
      return machine({...f,previousAcc:trace[decode+step-1].acc})+formula(step ? rtn : entry+' · '+rtn)+'<p>'+detail+'</p>';
    },'processor-cycle');
  slides.at(-1).checkpoints = state => {
    const {trace,decode}=programTrace(state);
    // Select the new instruction at fetch, but keep the jump target at its decoded state.
    let first=0;
    return trace.slice(decode).flatMap((f,i)=>{
      if(f.notation===0) first=i;
      return f.links.includes('cirCu') ? [[i,f.cir,first]] : [];
    });
  };
  function flowArrows(marker) {
    return (from,to,d)=>`<path data-flow="${from}-${to}" d="${d}" marker-end="url(#${marker})"/>`;
  }
  function cycleDiagram() {
    const flow=flowArrows('cycle-head');
    return `<svg class="ar-cycle-diagram" viewBox="0 0 468 454" role="img"
        aria-label="Fetch, decode and execute. END returns control to the operating system. Otherwise check for an eligible interrupt. In this example, handle any accepted interrupt before fetching the next instruction of the same program.">
      ${arrowHead('cycle-head','#305744')}
      <g stroke="#507561" stroke-width="2">
        <g fill="#e3efbc">
          <rect data-node="start" x="60" y="4" width="138" height="34" rx="17"/>
          <rect data-node="return" x="284" y="239" width="156" height="42" rx="21"/>
        </g>
        <g fill="#eef4ec">
          <rect data-node="fetch" x="43" y="55" width="172" height="38"/>
          <rect data-node="decode" x="43" y="112" width="172" height="38"/>
          <rect data-node="execute" x="43" y="169" width="172" height="38"/>
          <rect data-node="service" x="284" y="325" width="156" height="92"/>
          <path d="M294 325V417 M430 325V417"/>
        </g>
        <g fill="#fcf0d5">
          <path data-node="end" d="M129 224L235 260L129 296L23 260Z"/>
          <path data-node="interrupt" d="M129 327L237 371L129 415L21 371Z"/>
        </g>
      </g>
      <g fill="none" stroke="#305744" stroke-width="2.5" stroke-linejoin="round">
        ${flow('start','fetch','M129 38V55')}
        ${flow('fetch','decode','M129 93V112')}
        ${flow('decode','execute','M129 150V169')}
        ${flow('execute','end','M129 207V224')}
        ${flow('end','return','M235 260H284')}
        ${flow('end','interrupt','M129 296V327')}
        ${flow('interrupt','service','M237 371H284')}
        ${flow('interrupt','fetch','M129 415V444H7V74H43')}
        ${flow('service','fetch','M440 371H460V74H215')}
      </g>
      <g text-anchor="middle" fill="#213d34" font-family="system-ui" font-size="20" font-weight="650">
        <text x="129" y="28">Start</text>
        <text x="129" y="81">Fetch</text>
        <text x="129" y="138">Decode</text>
        <text x="129" y="195">Execute</text>
        <text x="129" y="256">END</text><text x="129" y="277">executed?</text>
        <text x="362" y="267">Return to OS</text>
        <text x="129" y="367">Interrupt</text><text x="129" y="389">accepted?</text>
        <text x="362" y="365">Handle</text><text x="362" y="390">interrupt</text>
        <g font-size="18" fill="#854219">
          <text x="258" y="251">Yes</text><text x="153" y="318">No</text>
          <text x="259" y="362">Yes</text><text x="153" y="436">No</text>
        </g>
      </g>
    </svg>`;
  }
  summary(3,'fetch-summary','Writing a fetch–execute answer',
    ['Stage','Register transfer or action'],[
      ['Fetch','MAR ← [PC], then PC ← [PC] + 1. MAR keeps the current address.<br>MDR ← [[MAR]], then CIR ← [MDR].'],
      ['Decode','The control unit decodes the opcode in CIR and identifies any operand.'],
      ['Execute','The CU sends control signals. For ADD 5, read location 5 into MDR. The ALU performs the addition. ACC ← [ACC] + [MDR].'],
      ['Next fetch','END returns control to the operating system (OS). Otherwise check for interrupts before fetching from the address in PC.']
    ],'The double lines mark a predefined process. Here the CPU saves the registers, runs one interrupt service routine (ISR) and restores the program. No other request is pending.',cycleDiagram());
  exercise(3,'lab-cycle','A program starting at 70',4,'PC holds 70. Location 70 holds LDD 16 and location 16 holds 9. After fetch, give PC, CIR and the contents of MDR. Then say how MDR and ACC change when the load executes.',
    ['PC becomes 71.','CIR holds LDD 16.','MDR holds the fetched instruction LDD 16 at the end of fetch.','Executing the load reads 9 into MDR and copies 9 into ACC.'],
    'After fetch, PC is 71, CIR is LDD 16 and MDR still holds LDD 16. Execution reads location 16 into MDR, replacing the instruction there with 9. ACC receives 9.');

  const eventDetails={
    disk:[['Disk read in progress','Class average','Waiting for photo'],['Block ready','Class average','Waiting for photo'],['Completion recorded','Disk handler','Ready'],['Buffer holds photo','Class average resumes','Ready']],
    timer:[['Timer counting','Task A','Task B ready'],['Time slice expired','Task A','Task B ready'],['Timer acknowledged','Timer handler','Scheduler chooses B'],['Next slice starts','Task B','A saved for later']],
    keyboard:[['Keyboard detached','Document editor','No input'],['Keyboard attached','Document editor','Connection pending'],['Change recorded','USB handler','Setup requested'],['Device identified','OS configures driver','Keyboard available']]
  };
  experiment(4,'interrupt-events','Why a processor uses interrupts',5,
    [['event','Event',[['disk','Disk read completes'],['timer','Timer expires'],['keyboard','Keyboard attached']]]],(step,{event})=>{
      if (step===4) {
        return table(['Event','Who responds?','What can run next?'],[
          ['Disk read finishes','The disk handler records that the photo is ready.','The average calculation can resume. The photo viewer can run when scheduled.'],
          ['Time slice ends','A time slice is one task’s allotted CPU time. The timer signals its end.','The OS scheduler can run ready task B and keep A’s state for later.'],
          ['Keyboard connects','The USB handler records the change. The OS arranges the device driver.','After setup, applications can receive key reports from the new device.']
        ])+callout('Which example changes the running task? Which two involve input devices or storage?');
      }
      const stage=eventDetails[event][step];
      const eventNames={disk:'Disk controller',timer:'Hardware timer',keyboard:'USB controller'};
      const descriptions={
        disk:['Two programs share one CPU. A viewer waits for a photo. Instead of repeatedly checking the disk (polling), the CPU calculates a class average for a grade book.',
          'The disk signals that the requested data is in a buffer, a temporary store. The main instruction is still running.',
          'At an instruction boundary the CPU accepts the request. The handler marks the viewer ready. The OS decides when it runs.',
          'The interrupted calculation can resume. The viewer can use its photo buffer when it next receives CPU time.'],
        timer:['Task A is running for its allocated time slice. The timer measures the interval.',
          'The timer raises a request when the slice expires. The current instruction finishes.',
          'The CPU saves A’s context before the timer handler runs. The handler records the event and the OS scheduler selects the next task.',
          'The OS restores B’s context for this slice. A keeps its own saved state for a later turn.'],
        keyboard:['An editor runs while the USB controller monitors its ports.',
          'An attached keyboard triggers an electrical change. Its controller signals the event to the CPU.',
          'The short service routine records the change. Longer identification and driver work can follow later.',
          'The OS identifies the device and prepares a suitable driver. Later key reports can reach an application.']
      };
      return '<div class="ar-event-log">'+table(['Time',eventNames[event],'On CPU','Application / OS'],
        eventDetails[event].slice(0,step+1).map((r,i)=>['t'+i,...r]))+'</div>'+
        '<h2>'+stage[0]+'</h2><p>'+descriptions[event][step]+'</p>'+callout(step===0?'Predict who can be doing useful work while the device is busy.':step===1?'Point to the request. Has the current program already stopped?':step===2?'Which task or instruction can run after the handler?':'Changing the event changes the reason for service.');
    });
  plain(4,'interrupt-sources','Hardware and software interrupt sources',
    table(['Source','Event','Useful response'],[
      ['Input/output hardware','A controller receives a key or completes a disk transfer.','Service new data or record completion while other work can proceed between events.'],
      ['Timer hardware','A programmed interval ends.','Run timekeeping or allow the OS to schedule another task.'],
      ['Running software','A program requests input. A run-time fault might involve division by zero, a memory bounds violation or a buffer overflow.','Run the appropriate system service or exception handler. Fault handling depends on the system.']
    ])+callout('Identify the source by what caused the request. A program can request a service even while all external devices are idle.'));
  experiment(4,'interrupt-priority','Pending, enabled and priority',3,[],step=>{
    const requests=[['Enabled','Pending'],['Enabled','Absent'],['Masked','Absent'],['Masked','Pending']];
    const rows=requests.map(([disk,alarm])=>{
      const eligible=[];
      if (alarm==='Pending') eligible.push('Alarm');
      if (disk==='Enabled') eligible.push('Disk');
      return [disk,alarm,step>=1?eligible.join(' + ')||'None':'?',step>=2?eligible[0]||'Main task':'?'];
    });
    return '<div class="ar-priorities"><p>A request sets a pending flag in the interrupt register. Here the disk is always pending and the alarm always enabled.</p>'+
      formula('Priority    Alarm 3  >  Disk 2  >  Main 1')+
      '<table><thead><tr><th>Disk enabled?</th><th>Alarm pending?</th><th>Eligible</th><th>CPU next</th></tr></thead><tbody>'+
      rows.map(row=>'<tr>'+row.map((value,i)=>'<td'+(step && i===step+1?' class="ar-on"':'')+'>'+value+'</td>').join('')+'</tr>').join('')+
      '</tbody></table></div>'+callout([
        'Each row is independent. Row 1 has two pending, enabled requests. Check both conditions before comparing priorities. Masked means disabled.',
        'Compare the two middle rows. Which change prevents the disk from being served? Predict the highest-priority eligible request in each row.',
        'Serve the alarm first if both qualify. Masking the disk leaves its request pending. If neither qualifies, continue the main task.'
      ][step]);
  });
  function contextView(frame,step) {
    const reg=(title,s)=>'<div class="ar-context"><h3>'+title+'</h3><dl><dt>PC</dt><dd>'+display(s?.pc)+'</dd><dt>ACC</dt><dd>'+display(s?.acc)+'</dd><dt>Zero flag</dt><dd>'+
      (s?Number(s.flags.zero):'—')+'</dd></dl></div>';
    // PC holds the return address during the check and save. No instruction is fetched then.
    const selected=step<3?frame.current:step===3?5:step>=6 && step<=8?frame.pc:step===9?6:null;
    const request=frame.pending?'Pending':step===5||step===6?'Accepted':step>=7?'Serviced':'—';
    const previous=interruptSnapshots[step-1];
    const saving=frame.saved && !previous?.saved, restoring=previous?.saved && !frame.saved;
    const transfer=saving || restoring?
      '<svg class="ar-stack-transfer" viewBox="0 0 36 12" role="img" aria-label="'+(saving?'Save CPU registers on the stack':'Restore CPU registers from the stack')+'">'+
      arrowHead('stack-head','#8a421a')+'<path d="'+(saving?'M0 6H36':'M36 6H0')+'" stroke="#8a421a" stroke-width="2" marker-end="url(#stack-head)"/></svg>':'';
    return '<div class="ar-context-grid"><div class="ar-stack-pair">'+reg('CPU now',frame)+transfer+reg('Stack now',frame.saved)+'</div>'+
      '<div class="ar-store"><h3>Main memory</h3>'+words({1:'ADD 5',2:'STO 6',3:'END',5:frame.memory[5],6:frame.memory[6],200:'ISR entry',201:'ISR return'},selected)+'</div></div>'+
      '<div class="ar-status"><span>Disk request <b>'+request+'</b></span><span>Operand read <b>'+(step===3?frame.memory[5]:'—')+'</b></span>'+
      '<span>Result in memory[6] <b>'+frame.memory[6]+'</b></span></div>';
  }
  const interruptSnapshots=modelFrames('interrupt',{event:'disk',arrival:'during'});
  // Separate the completed fetch from the arrival of the device request.
  interruptSnapshots.splice(1,0,modelFrames('interrupt',{event:'disk',arrival:'manual'})[1]);
  experiment(4,'interrupt-context','Interrupt service routine and return',interruptSnapshots.length,[],step=>{
    const f=interruptSnapshots[step];
    const notes=[
      'The disk is still busy. The main program is about to add the word at address 5 to the 18 in ACC.',
      'The CPU has fetched ADD 5. PC points to address 2. The disk has yet to request service.',
      'The disk raises a request during ADD 5. Which instruction must finish before the CPU can accept it?',
      'The operand is 24. Predict ACC after adding it to 18. The device request remains pending.',
      'The CPU checks the interrupt register. The disk request is enabled and outranks the main program. Which values must be saved?',
      'The CPU saves PC, ACC and the flag on the stack, a last-in, first-out store. PC = 2 is the return address. Lower priorities are masked.',
      'PC holds the start address of the disk interrupt service routine (ISR). Find the saved return address on the stack.',
      'The ISR acknowledges the disk event. The CPU checks again. No higher-priority request is pending. Which ACC and flag values must it restore?',
      'The CPU pops the saved values off the stack to restore PC, ACC and the flag. It re-enables lower priorities. What will it fetch at address 2?',
      'The resumed program stores 42 at location 6. PC now selects END. Which value will remain in memory?',
      'The program stops after END. It stores 42 at location 6 even though the handler used ACC for its own work.'
    ];
    const title=step===2?'Disk request arrives':f.title;
    return contextView(f,step)+'<h2>'+title+'</h2><p>'+notes[step]+'</p>';
  });
  function interruptDiagram() {
    const flow=flowArrows('interrupt-head');
    return `<svg class="ar-cycle-diagram" viewBox="0 0 500 462" role="img"
        aria-label="After the instruction, check the interrupt register. If no request qualifies, fetch the next instruction. Otherwise save the context once. Select and run the appropriate ISR, then check again. Service any eligible higher-priority request before restoring the context, re-enabling lower priorities and fetching the next instruction.">
      ${arrowHead('interrupt-head','#305744')}
      <g stroke="#507561" stroke-width="2">
        <g fill="#e3efbc">
          <rect data-node="boundary" x="9" y="4" width="214" height="40" rx="20"/>
          <rect data-node="fetch" x="294" y="4" width="180" height="40" rx="20"/>
        </g>
        <g fill="#eef4ec">
          <rect data-node="check" x="9" y="63" width="214" height="58"/>
          <rect data-node="save" x="9" y="262" width="214" height="40"/>
          <rect data-node="select" x="9" y="321" width="214" height="58"/>
          <rect data-node="service" x="9" y="398" width="214" height="58"/>
          <rect data-node="restore" x="277" y="160" width="214" height="52"/>
          <rect data-node="enable" x="277" y="63" width="214" height="58"/>
        </g>
        <g fill="#fcf0d5">
          <path data-node="eligible" d="M116 140L226 186L116 232L6 186Z"/>
          <path data-node="higher" d="M384 302L494 350L384 398L274 350Z"/>
        </g>
      </g>
      <g fill="none" stroke="#305744" stroke-width="2.5" stroke-linejoin="round">
        ${flow('boundary','check','M116 44V63')}
        ${flow('check','eligible','M116 121V140')}
        ${flow('eligible','fetch','M226 186H250V24H294')}
        ${flow('eligible','save','M116 232V262')}
        ${flow('save','select','M116 302V321')}
        ${flow('select','service','M116 379V398')}
        ${flow('service','higher','M223 427H384V398')}
        ${flow('higher','select','M274 350H223')}
        ${flow('higher','restore','M384 302V212')}
        ${flow('restore','enable','M384 160V121')}
        ${flow('enable','fetch','M384 63V44')}
      </g>
      <g text-anchor="middle" fill="#213d34" font-family="system-ui" font-size="20" font-weight="650">
        <text x="116" y="31">Instruction ends</text>
        <text x="116" y="88">Check interrupt</text><text x="116" y="110">register</text>
        <text x="116" y="182">Eligible</text><text x="116" y="204">request?</text>
        <text x="116" y="289">Push state to stack</text>
        <text x="116" y="346">Select ISR</text><text x="116" y="368">PC ← ISR address</text>
        <text x="116" y="423">Run ISR</text><text x="116" y="445">Clear request</text>
        <text x="384" y="346" font-size="18">Higher-priority</text><text x="384" y="368">request?</text>
        <text x="384" y="193">Restore state</text>
        <text x="384" y="88">Re-enable lower</text><text x="384" y="110">priorities</text>
        <text x="384" y="31">Next fetch</text>
        <g font-size="18" fill="#854219">
          <text x="142" y="253">Yes</text><text x="230" y="172">No</text>
          <text x="249" y="340">Yes</text><text x="407" y="264">No</text>
        </g>
      </g>
    </svg>`;
  }
  summary(4,'interrupt-summary','Explaining interrupt handling and resumption',
    ['Stage','Device interrupt in a running program'],[
      ['Check','Finish the instruction. Check pending requests in the interrupt register for source, enable bit and priority. Masked requests stay pending.'],
      ['Accept','Choose the highest-priority eligible request. Save PC, ACC and flags on the stack. Load PC with the address of the interrupt service routine (ISR).'],
      ['Recheck','After the ISR acknowledges the device, check for an eligible higher-priority request. If one exists, service it and check again.'],
      ['Resume','Otherwise restore the saved state, re-enable the lower priorities masked during service and fetch from the restored PC.']
    ],'A printer can signal completion while the CPU does other work. The CPU need not keep polling the printer.',interruptDiagram());
  exercise(4,'lab-interrupt','A temperature logger',4,'A keyboard request arrives while the logger executes at address 50. The next instruction is at 51. After the instruction, ACC holds 7. An eligible keyboard handler changes ACC to 32. Explain when the CPU can accept the request, what must be saved, and what it resumes with.',
    ['Finish the current instruction and check the eligible request at the boundary.','Save the return PC of 51 and the required register state, including ACC = 7.','Run the keyboard service routine.','Restore the state, including ACC = 7, and resume at address 51.'],
    'The CPU finishes the instruction at 50 and accepts the eligible request at the boundary. It saves PC 51, ACC 7 and the other required state, then runs the keyboard ISR. After service it restores that state, so the logger continues at 51 with ACC equal to 7.');
  function indexedReading(frame) {
    if (frame.notation!=null) return fetchRtn[frame.notation+1];
    if (frame.links.includes('cirCu')) return 'Decode · '+frame.cir;
    const operand=frame.cir.split(' ')[1]?.replace('#','');
    if (frame.links.includes('ixAlu')) return 'MAR ← '+operand+' + [IX]';
    if (frame.links.includes('dataMdr')) return 'MDR ← [[MAR]]';
    if (frame.links.includes('mdrAcc')) return 'ACC ← [MDR]';
    if (frame.links.includes('aluSr')) return 'Compare [ACC] with '+operand;
    return 'PC = '+frame.pc+' · IX = '+frame.ix;
  }
  window.ProcessorMachine=(frame,indexed=false)=>{
    if (!indexed) return machine(frame);
    return machine(frame,frame.links.length?cycleStage(frame):'Fetch')+formula(indexedReading(frame));
  };
  window.ArchitectureSlides=slides;
})();
