/* One-bit memory experiments. Each teaching step freezes a gate transition or a charge level. */
(() => {
  'use strict';

  const nor = (a, b) => Number(!(a || b));
  const text = (x, y, value, style = '', attrs = '') =>
    `<text x="${x}" y="${y}" class="mc-text ${style}" ${attrs}>${value}</text>`;
  const path = (d, style) => `<path d="${d}" class="${style}"/>`;
  const circle = (x, y, r, style) => `<circle cx="${x}" cy="${y}" r="${r}" class="${style}"/>`;
  const svg = (viewBox, description, contents) =>
    `<svg class="mc-diagram" role="img" aria-label="${description}" viewBox="${viewBox}">${contents}</svg>`;
  const wire = (name, level, d) =>
    `<path d="${d}" class="mc-wire" data-mc-wire="${name}" data-level="${level}"/>`;
  const signal = (x, y, value) =>
    `<g class="mc-signal" data-level="${value}"><rect x="${x-10}" y="${y-14}" width="20" height="20" rx="4"/>${text(x,y+1,value,'mc-digit')}</g>`;
  const power = on => `<strong class="mc-power"><i class="${on?'on':''}"></i>Gate power ${on?'ON':'OFF'}</strong>`;

  function gate(x, y, name, highlighted) {
    return `<g transform="translate(${x} ${y})" class="mc-gate ${highlighted?'mc-highlight':''}">`+
      path('M0 -23 Q28 -26 49 0 Q30 24 0 23 Q11 0 0 -23Z','mc-gate-body')+
      circle(54,0,5,'mc-bubble')+text(23,6,name,'mc-gate-id')+'</g>';
  }
  function switchAt(y, closed, name) {
    return path(`M9 ${y}H25 M25 ${y}L50 ${closed?y:y-13}`,'mc-switch')+
      circle(25,y,2.7,'mc-pin')+circle(52,y,2.7,'mc-pin')+
      text(10,y-21,name,'mc-start');
  }

  function latchDiagram({s,r,x,q,focus}) {
    let circuit = wire('s',s,'M52 100H135') + switchAt(100,s,'Set (S)')+
      wire('r',r,'M52 171H218V145H244') + switchAt(171,r,'Reset (R)')+
      wire('x',x,'M189 89H215V123H244') +
      wire('q',q,'M298 134H359') +
      wire('feedback',q,'M325 134V37H106V78H135');
    circuit += path('M221 33L213 37L221 41','mc-direction')+
      circle(325,134,3.5,'mc-junction')+
      gate(130,89,'A',focus==='a')+gate(239,134,'B',focus==='b');
    circuit += text(211,25,'Feedback from Q','mc-label')+
      text(203,68,'X','mc-label')+text(309,112,'Q','mc-label')+
      signal(82,87,s)+signal(116,163,r)+signal(119,65,q)+
      signal(203,85,x)+signal(309,129,q);
    circuit += `<g data-mc-lamp data-level="${q}">`+circle(373,134,14,'mc-lamp')+
      path('M364 125L382 143 M364 143L382 125','mc-filament')+'</g>'+
      path('M373 148V163 M364 163H382 M367 168H379 M370 173H376','mc-ground')+
      text(371,198,q?'Lamp ON':'Lamp OFF','mc-lamp-label');
    return svg('0 0 410 205',`Set ${s}, reset ${r}. Gate A output X ${x}, gate B output Q ${q}. The feedback wire takes Q to gate A. Lamp ${q?'on':'off'}.`,circuit);
  }

  const zero = {s:0,r:0,x:1,q:0};
  // Freeze after each gate responds. The two stored nodes are complementary once settled.
  function evaluateGate(previous, inputs, which) {
    const state = {...previous,...inputs};
    if (which==='a') state.x=nor(state.s,state.q);
    if (which==='b') state.q=nor(state.x,state.r);
    return state;
  }
  const aFalls=evaluateGate(zero,{s:1},'a');
  const set=evaluateGate(aFalls,{},'b');
  const holdOne={...set,s:0};
  const qFalls=evaluateGate(holdOne,{r:1},'b');
  const cleared=evaluateGate(qFalls,{},'a');
  const trace=[
    { ...zero, title:'Start with a stored 0',
      note:'Press a switch for a high input (1). Release it for a low input (0). Q is the stored bit and drives the lamp. What will Set = 1 do to A?' },
    { ...aFalls, focus:'a', pending:'b', title:'Press Set and follow gate A',
      note:'Set rises to 1, so A changes X to 0. Pause before B responds. Trace X to B. With Reset also at 0, what will B output?' },
    { ...set, focus:'b', title:'Follow gate B and the return wire',
      note:'B now has two 0 inputs, so Q rises to 1. Follow that 1 back to A. Predict the lamp after releasing Set.' },
    { ...holdOne, title:'Release Set and hold 1',
      note:'The returning 1 keeps A at 0. With Reset at 0, this 0 keeps B at 1. Each output sustains the other while powered. No periodic refresh is needed.' },
    { ...qFalls, focus:'b', pending:'a', title:'Press Reset and follow gate B',
      note:'Reset rises to 1, so B changes Q to 0. Pause before A responds. Follow the feedback wire. What will two 0 inputs make A output?' },
    { ...cleared, focus:'a', title:'Follow gate A back to B',
      note:'A now outputs 1. Trace it into B and predict what B will output when Reset returns to 0.' },
    { ...zero, title:'Release Reset and hold 0',
      note:'Q = 0 and Set = 0 keep A at 1. This 1 keeps B at 0. Both switches are released again. The same powered loop can hold either bit without a periodic rewrite.' },
    { ...zero, title:'Try both stored states',
      note:'Press Set, then release both switches. Read Q. Repeat with Reset. With the same released inputs, how can the lamp show two different results?' }
  ];
  function gateReading(id, inputs, outputName, output, waiting) {
    const current = waiting ? `was ${output}` : `= ${output}`;
    return `<div class="mc-reading"><b>NOR ${id}</b><span>${inputs}</span><strong>${outputName} ${current}</strong></div>`+
      (waiting?`<small class="mc-pending">Gate ${id} responds next.</small>`:'');
  }
  function experimentControls(state) {
    const button=(name, label, selected)=>
      `<button type="button" data-mc-input="${name}" aria-pressed="${selected}">${label}</button>`;
    return '<div class="mc-inputs">'+button('set','Press Set',!!state.s)+
      button('release','Release both',!state.s&&!state.r)+button('reset','Press Reset',!!state.r)+'</div>';
  }
  function drawLatch(root, index) {
    const frame=trace[index];
    const manual=index===trace.length-1;
    const state=manual?root.mcExperiment.latch:frame;
    const out=root.querySelector('.frame');
    out.innerHTML=`<div class="mc-bar"><h2>${frame.title}</h2>${manual?experimentControls(state):''}${power(true)}</div>`+
      `<div class="mc-latch-layout"><figure>${latchDiagram(state)}<figcaption>This two-NOR latch models the flip-flop principle in SRAM. It has two stable states. When settled, X is the opposite of Q.</figcaption></figure>`+
      '<div class="mc-inspect"><p><b>NOR rule</b> &nbsp;Only two 0 inputs give a 1 output.</p>'+
      gateReading('A',`S ${state.s} &nbsp;·&nbsp; Q ${state.q}`,'X',state.x,frame.pending==='a')+
      gateReading('B',`X ${state.x} &nbsp;·&nbsp; R ${state.r}`,'Q',state.q,frame.pending==='b')+
      `<p class="mc-note">${frame.note}</p></div></div>`;
  }
  const latchSlide={
    id:'sram-dram-cells',unit:3,title:'How static RAM (SRAM) holds a bit',
    frames:trace.map(()=>({html:''})),onFrame:drawLatch,
    mount(root, experiment) {
      experiment.latch ??= {...zero};
      root.mcExperiment=experiment;
      const change=event=>{
        const button=event.target.closest('[data-mc-input]');
        if (!button) return;
        const command=button.dataset.mcInput;
        const inputs={s:Number(command==='set'),r:Number(command==='reset')};
        const first=command==='reset'?'b':'a';
        const intermediate=evaluateGate(experiment.latch,inputs,first);
        experiment.latch=evaluateGate(intermediate,{},first==='a'?'b':'a');
        drawLatch(root,trace.length-1);
        root.querySelector(`[data-mc-input="${command}"]`).focus({preventScroll:true});
      };
      root.addEventListener('click',change);
      return ()=>{root.removeEventListener('click',change);delete root.mcExperiment;};
    }
  };

  function inverter(x, y, flipped) {
    return `<g transform="translate(${x} ${y}) scale(${flipped?-1:1} 1)">`+
      path('M-18 -16L12 0L-18 16Z','mc-gate-body')+circle(17,0,4.5,'mc-bubble')+'</g>';
  }
  function sramCore(powered) {
    const q=powered?1:'?',other=powered?0:'?';
    let drawing=wire('q',q,'M173 39H221V101H154')+
      wire('x',other,'M114 101H59V39H133')+
      inverter(151,39,false)+inverter(136,101,true);
    drawing+=circle(208,39,3,'mc-junction')+text(193,29,'Q = '+q,'mc-label')+
      text(88,125,'X = '+other,'mc-label')+
      path('M80 35L88 39L80 43 M191 97L183 101L191 105','mc-direction')+
      text(140,152,'Two cross-coupled inverters','mc-label');
    return svg('0 0 280 165',`Cross-coupled inverter feedback loop. Q = ${q}. X = ${other}.`,drawing);
  }
  function dramCapacitor(charge, mode) {
    const off=charge===null;
    const closed=mode==='refresh';
    const gaugeHeight=off?0:charge*.74;
    let drawing=text(15,18,'Access switch','mc-start')+path('M16 53H39 M65 53H116V77','mc-copper')+
      path(`M39 53L64 ${closed?53:41}`,'mc-switch')+circle(39,53,3,'mc-pin')+circle(65,53,3,'mc-pin')+
      path('M91 77H142 M91 87H142 M116 87V120 M105 120H127 M108 125H124 M111 130H121','mc-copper')+
      text(58,74,closed?'Closed':'Open','mc-small')+text(110,151,'Capacitor','mc-label');
    if(closed) drawing+=path('M77 49L84 53L77 57','mc-charge-arrow');
    const dots=off?0:Math.round(charge/20);
    for(let i=0;i<dots;i++) drawing+=circle(98+i*9,69,2.7,'mc-charge-dot');
    drawing+='<rect x="181" y="38" width="29" height="74" rx="3" class="mc-gauge"/>'+
      `<rect data-mc-charge data-level="${off?'unknown':charge}" x="183" y="${112-gaugeHeight}" width="25" height="${gaugeHeight}" class="mc-gauge-fill"/>`+
      text(194,28,off?'—':charge+'%','mc-number')+
      path('M174 75H221','mc-threshold')+text(225,80,'50%','mc-start')+
      text(208,129,'Charge level','mc-small');
    return svg('0 0 280 165',off?'Unpowered DRAM cell, charge unreadable.':`Capacitor at ${charge}% of the model charge. Read threshold 50%.`,drawing);
  }
  const refreshSteps=[
    ['Just after writing 1','A typical SRAM cell uses two inverters. Each produces the opposite of its input. Access transistors connect the bit lines during a write. The isolated loop then holds the bit. DRAM stores 1 here by charging a capacitor.'],
    ['Wait with the power on','Follow Q around the powered SRAM loop. Its two outputs still reinforce each other. The isolated DRAM capacitor is leaking charge. Will it stay above the marked line?'],
    ['A DRAM refresh is due',''],
    ['Let another interval pass','Compare the SRAM output with the DRAM charge. Switch refresh off and repeat. Only a charge above the threshold can still be trusted to represent the original 1.'],
    ['Disconnect the power','The SRAM gates stop driving each other and DRAM refresh stops. Neither cell can guarantee the stored bit after loss of power.']
  ];
  function drawRefresh(root,index) {
    const enabled=root.mcExperiment.refresh==='on';
    const charge=(enabled?[100,61,100,61,null]:[100,61,33,15,null])[index];
    const on=charge!==null;
    const mode=index===2 && enabled?'refresh':'hold';
    const readout=on?(charge>50?'1':'Unreliable'):'Lost';
    const dramStatus=on?(mode==='refresh'?'Sense and restore':index===0?'Write complete':'Charge leaks'):'Power OFF';
    const note=index===2?(enabled?
      'The refresh circuit senses the still-readable bit and restores the charge to 100%. Compare with refresh disabled at the same time.':
      'The refresh was skipped. The original 1 has fallen below the 50% threshold, while the powered SRAM loop still holds its 1.'):refreshSteps[index][1];
    root.querySelector('.frame').innerHTML=`<div class="mc-bar"><h2>${refreshSteps[index][0]}</h2>${power(on)}</div>`+
      `<div class="mc-compare"><figure><div class="mc-header"><b>Static RAM (SRAM)</b><span>Bit <strong data-mc-sram>${on?'1':'Lost'}</strong></span></div>${sramCore(on)}<figcaption>${on?'Access transistors off. Powered feedback holds 1.':'Feedback inactive. Both nodes are undriven.'}</figcaption></figure>`+
      `<figure><div class="mc-header"><b>Dynamic RAM (DRAM)</b><span>Bit <strong data-mc-dram>${readout}</strong></span></div>${dramCapacitor(charge,mode)}<figcaption>${dramStatus}. Charge levels and times are illustrative.</figcaption></figure></div>`+
      `<p class="mc-note">${note}</p>`;
    root.dataset.mcStep=index;
  }
  const refreshSlide={
    id:'sram-dram-refresh',unit:3,title:'SRAM and DRAM between writes',
    visual:'<label class="mc-refresh">DRAM refresh during this run <select name="refresh"><option value="on">Enabled</option><option value="off">Disabled</option></select></label>',
    frames:refreshSteps.map(()=>({html:''})),onFrame:drawRefresh,
    mount(root,experiment) {
      experiment.refresh ??= 'on';
      root.mcExperiment=experiment;
      const select=root.querySelector('[name="refresh"]');
      select.value=experiment.refresh;
      select.onchange=()=>{
        experiment.refresh=select.value;
        drawRefresh(root,Number(root.dataset.mcStep));
      };
      return ()=>{select.onchange=null;delete root.mcExperiment;};
    }
  };
  window.MemoryCellSlides=[latchSlide,refreshSlide];
})();
