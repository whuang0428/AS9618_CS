(() => {
  'use strict';
  const {binary, signed, bitResult, frames: modelFrames} = window.Section4Models;
  const emptyFrames = n => Array.from({length:n}, () => ({html:''}));
  const byte = n => binary(n, 8);
  const task = (id, title, prompt, marks, points, sample) =>
    ({id, title, unit:7, task:{prompt, marks, points, sample}});
  const table = (heads, rows) => '<table class="bit-table"><thead><tr>' +
    heads.map(t => '<th>' + t + '</th>').join('') + '</tr></thead><tbody>' +
    rows.map(row => '<tr>' + row.map(t => '<td>' + t + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
  const summary = (id, title, visual) => ({id,title,unit:7,summary:true,kicker:'Answer writing',visual});
  function select(label, name, choices, current) {
    return '<label>' + label + ' <select data-bit-setting="' + name + '">' +
      choices.map(([value, text]) => '<option value="' + value + '"' + (String(current) === String(value) ? ' selected' : '') + '>' + text + '</option>').join('') +
      '</select></label>';
  }
  function experiment(id, title, initial, count, controls, draw) {
    const slide = {id,title,unit:7,visual:'<div class="bit-controls"></div>',frames:emptyFrames(count(initial))};
    slide.mount = (root, saved) => {
      const config = saved.config ||= {...initial};
      const panel = root.querySelector('.bit-controls');
      slide.frames = emptyFrames(count(config));
      const settings = () => { panel.innerHTML = controls(config); };
      settings();
      panel.onchange = event => {
        const key = event.target.dataset.bitSetting;
        if (!key) return;
        config[key] = typeof initial[key] === 'number' ? Number(event.target.value) : event.target.value;
        slide.frames = emptyFrames(count(config));
        root.dispatchEvent(new Event('restart-frames'));
      };
      slide.onFrame = (_, frame) => {root.querySelector('.frame').innerHTML = draw(config, frame);};
    };
    return slide;
  }

  const words = [[52,'00110100'],[150,'10010110'],[151,'10010111'],[64,'01000000'],[5,'00000101']];
  const familyName = {logical:'Logical', arithmetic:'Arithmetic', cyclic:'Cyclic'};
  const shifts = {logical:['LSL','LSR'], arithmetic:['ASL','ASR'], cyclic:['ROL','ROR']};
  function shiftImage(original, operation, show) {
    const left = ['LSL','ASL','ROL'].includes(operation);
    const wrap = operation === 'ROL' || operation === 'ROR';
    const sign = operation === 'ASR';
    const result = bitResult(original,operation);
    const edge = left ? 0 : 7, entry = 7-edge;
    const x = i => 51+i*45;
    const box = (i,y,v,edgeBit) => '<rect x="'+(x(i)-17)+'" y="'+(y-16)+'" width="34" height="32" rx="5" class="'+(edgeBit ? 'edge-box' : 'bit-box')+'"/><text x="'+x(i)+'" y="'+(y+1)+'" class="digit">'+v+'</text>';
    const wire = (d, accent=false) => '<path d="'+d+'" class="bit-wire'+(accent?' accented':'')+'" marker-end="url(#'+(accent?'amber-tip':'bit-tip')+')"/>';
    const marker = (id,colour) => '<marker id="'+id+'" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L6 3L0 6z" fill="'+colour+'"/></marker>';
    const input = byte(original);
    let wires = '';
    if (show) {
      for(let i=0;i<8;i++) {
        if (i===edge) continue;
        wires+=wire('M'+x(i)+' 60 L'+x(i+(left?-1:1))+' 110');
      }
      if(wrap) {
        wires+=wire('M'+x(edge)+' 60 V79 H'+x(entry)+' V110',true);
      } else {
        wires+=wire('M'+x(edge)+' 60 L'+(left?14:404)+' 80',true);
        wires+=sign ? wire('M'+x(entry)+' 60 V110',true)
          : wire('M'+(left?404:14)+' 85 L'+x(entry)+' 110',true);
      }
    }
    return '<svg class="bit-routing" viewBox="0 0 418 155" role="img" aria-label="Eight bit positions before and after one shift. Input '+input+'. '+(show?'Result '+result.bits:'Predict the result')+'">'+
      '<defs>'+marker('bit-tip','#3f6656')+marker('amber-tip','#9a4e18')+'</defs>'+
      [...input].map((v,i)=>'<text class="bit-index" x="'+x(i)+'" y="13">b'+(7-i)+'</text>'+box(i,43,v,i===edge)).join('')+
      wires+[...result.bits].map((v,i)=>box(i,130,show?v:'?',i===entry)).join('')+'</svg>';
  }
  function shiftLab(family, word, direction) {
    return experiment(family+'-shifts',familyName[family]+' shifts',{word,direction,count:1},s=>s.count+1,
      s=> select('Starting byte','word',words,s.word)+select('Direction','direction',[['left','Left'],['right','Right']],s.direction)+select('Places','count',[[1,'1'],[2,'2']],s.count),
      (s,step)=>{
        const left = s.direction === 'left';
        const op = shifts[family][left?0:1];
        const result = bitResult(s.word,op,step);
        const before = step ? bitResult(s.word,op,step-1).result : s.word;
        const edge = left ? 'left' : 'right', other = left ? 'right' : 'left';
        let rule = 'The '+edge+' edge bit leaves the byte. Zero enters at the '+other+' edge.';
        if (family==='cyclic') rule = 'The '+edge+' edge bit travels back into the '+other+' edge.';
        if (op==='ASR') rule = 'The rightmost bit leaves. Copy the old sign bit (b7) into the new b7.';
        let readings='';
        let meaning = 'Read the source row. Write all eight bits you predict after one move.';
        if (step) {
          const history = Array.from({length:step+1},(_,i)=>bitResult(s.word,op,i).result);
          if (family!=='cyclic') {
            const values=family==='arithmetic'?history.map(signed):history;
            readings=table([family==='arithmetic'?'Signed (8-bit two’s complement)':'Unsigned','Start',...Array.from({length:s.count},(_,i)=>'Move '+(i+1))],
              [['Value',...values,...Array(s.count-step).fill('?')]]);
          }
          if (family==='arithmetic') {
            if (left) meaning='The intended product is '+signed(s.word)*2**step+'. '+(result.overflow?'Overflow: it lies outside −128 to 127.':'It fits in eight signed bits.');
            else meaning=s.word===151 && step===1 ? '−128 + 16 + 4 + 2 + 1 = −105. Divide by 2 to get −52.5, then round down to −53.' : 'Each move divides by two and rounds down.';
          } else if (family==='logical') meaning='Bits that leave the byte are lost.';
          else meaning='The new '+other+' edge contains the old '+edge+' edge bit. Count the ones in each row.';
        }
        return '<div class="bit-shift"><div>'+shiftImage(before,op,step>0)+'</div><div><h2>'+ (step?'Move '+step+' of '+s.count:'Predict the edge bits')+'</h2><p>'+rule+'</p>'+readings+'<p class="bit-reading">'+meaning+'</p>'+
          (family==='logical'?'<code>'+op+' #'+s.count+'</code>':'')+'</div></div>';
      });
  }

  function markedBits(bits, bit) {
    const index = 7-bit;
    return '<code class="bit-pattern">'+bits.slice(0,index)+'<mark>'+bits[index]+'</mark>'+bits.slice(index+1)+'</code>';
  }
  const shiftComparison = experiment('shift-comparison','Six shifts of the same byte',{word:150},()=>3,
    s=>select('Starting byte','word',words,s.word),
    (s,step)=>{
      const rows=[];
      for (const [family,operations] of Object.entries(shifts)) {
        operations.forEach((op,i)=>{
          const row=[familyName[family]+(i===0?' left':' right')];
          for (let move=1;move<=2;move++) {
            const output = move<=step ? bitResult(s.word,op,move).bits : '????????';
            row.push(markedBits(output,i===0?0:7));
          }
          rows.push(row);
        });
      }
      const notes=[
        'Logical shifts and arithmetic left insert 0. Cyclic shifts wrap. Predict each marked bit.',
        'Compare the first six results. Shift each result one more place in the same direction.',
        'Compare the three right shifts. Zero enters, the sign is copied, or the outgoing bit wraps around.'
      ];
      return '<div class="bit-compare">'+table(['Shift','After 1 move','After 2 moves'],rows)+'</div><p class="bit-reading">'+notes[step]+'</p>';
    });

  function strip(caption, digits) {
    return '<div class="byte-strip"><b>'+caption+'</b><div>'+[...digits].map(b=>'<span>'+b+'</span>').join('')+'</div></div>';
  }
  const maskLab = experiment('build-mask','Bit masks for AND, OR and XOR',{bit:3,word:161},()=>4,
    s=>select('Target','bit',[[1,'Bit 1'],[3,'Bit 3'],[5,'Bit 5']],s.bit)+
      select('Starting byte','word',[[161,'10100001'],[171,'10101011']],s.word),
    (s,step)=>{
      const selected=1<<s.bit;
      const actions=[['Set','OR',selected],['Clear','AND',255^selected],['Toggle','XOR',selected],['Test','AND',selected]];
      const rows=actions.map(([goal,op,mask])=>{
        const maskBits=[...byte(mask)].map((bit,i)=>step>=2 || (step===1 && i===7-s.bit) ? bit : '?').join('');
        const output=step===3?bitResult(s.word,op,1,mask).bits:'????????';
        return [goal+' · '+op,markedBits(maskBits,s.bit),markedBits(output,s.bit)];
      });
      const notes=[
        'Use the same ACC each time. Choose 0 or 1 for each highlighted mask bit. For Clear, which AND input gives 0 for either ACC bit?',
        'OR with 1 sets the bit. AND with 0 clears it. XOR with 1 flips it. AND with 1 copies it for a test.',
        'To preserve the other bits, use 0 for OR and XOR, or 1 for AND. For a test, clear every other bit in the copy. Predict the four results.',
        'The test gives '+(s.word & selected)+'. A nonzero result means bit '+s.bit+' was set. Try 10101011 with target 3. OR 1 keeps that 1 while XOR 1 flips it to 0.'
      ];
      return '<div class="bit-compare mask-overview"><p>ACC in '+markedBits(byte(s.word),s.bit)+'</p>'+
        table(['Goal','Mask','ACC out'],rows)+'</div><p class="bit-reading">'+notes[step]+'</p>';
    });
  const operandLab = experiment('bit-operands','Immediate and memory operands in a mask',{op:'XOR'},()=>3,
    s=>select('Instruction','op',[['AND','AND'],['OR','OR'],['XOR','XOR']],s.op),
    (s,step)=>{
      const run=(operand,source,mask)=>'<section><h2><code>'+s.op+' '+operand+'</code> · '+source+'</h2>'+
        strip('ACC in',byte(170))+strip('Mask',step?byte(mask):'????????')+
        strip('ACC out',step===2?bitResult(170,s.op,1,mask).bits:'????????')+'</section>';
      const notes=[
        'Both runs start from the same ACC. Which mask comes from memory? Predict the two operand bytes.',
        '15 selects the word at address 15. Literal masks use # for denary, B for binary or &amp; for hexadecimal. Align the columns and apply '+s.op+'.',
        'Compare the results. Each run changes only its copy of ACC. Memory[15] still holds 11110000.'
      ];
      return '<div class="mask-example"><p>Memory[15] = <code>11110000</code></p><p><code>#15 = B00001111 = &amp;0F</code></p></div>'+
        '<div class="operand-pair">'+run('15','Direct',240)+run('#15','Immediate',15)+'</div>'+
        '<p class="bit-reading">'+notes[step]+'</p>';
    });

  function lampGraphic(on,desk) {
    const drawing=desk?
      '<path d="M-18 0H21 M-3 -2L-20 -28L2 -50" fill="none" stroke="#355949" stroke-width="5"/><path d="M-2 -51Q13 -62 27 -37L-2 -33Z" fill="#406659"/>':
      '<path d="M-19 0H19 M0 -2V-29" stroke="#355949" stroke-width="5"/><path d="M-22 -29L-14 -55H14L22 -29Z" fill="#406659"/>';
    const x=desk?12:0,y=desk?-34:-28;
    return (on?'<path d="M'+x+' '+y+'l-30 27h60z" fill="#ffdf68"/>':'')+
      '<circle cx="'+x+'" cy="'+y+'" r="6" fill="'+(on?'#ffbc13':'#a6b4aa')+'"/>'+drawing;
  }
  function lightCircuit(f) {
    const transfer=f.phase==='read'?'READ':f.written?'WRITE':'Idle';
    const data=transfer==='Idle'?'—':byte(f.device);
    const row=(name,value,y)=>{
      const digits=value==null?'————————':byte(value);
      return '<g data-byte="'+name+'" transform="translate(6 '+y+')">'+[...digits].map((bit,i)=>
        '<g transform="translate('+i*28+' 0)"><rect width="28" height="31" class="'+(i>=6?'output-bit':'')+'"/>'+
          '<text x="14" y="23">'+bit+'</text></g>').join('')+'</g>';
    };
    const lines=Array.from({length:8},(_,i)=>{
      const x=20+28*i;
      return '<text class="pin" x="'+x+'" y="36">b'+(7-i)+'</text><path d="M'+x+' 70V127"/>'+
        (transfer==='Idle'?'':'<path d="M'+(x-5)+' 97l5 '+(f.written?7:-7)+' 5 '+(f.written?-7:7)+'"/>');
    }).join('');
    const lamp=(desk,on)=>'<g data-pin="'+(desk?1:0)+'" class="'+(on?'powered':'')+'"><path d="'+
      (desk?'M188 158V193H276V165H330':'M230 142H252V63H330')+'"/>'+
      '<g transform="translate(330 '+(desk?165:63)+')">'+lampGraphic(on,desk)+
      '<text y="23">'+(desk?'Desk · b1':'Bedside · b0')+'</text><text class="lamp-state" y="42">'+(on?'ON':'OFF')+'</text></g></g>';
    return '<svg class="lamp-scenes" viewBox="0 0 400 213" role="img" aria-label="ACC '+(f.acc==null?'unset':byte(f.acc))+
      '. Control signal '+transfer+'. Data bus '+data+'. Interface at 900 holds '+byte(f.device)+'. Desk light '+(f.deskOn?'on':'off')+'. Bedside light '+(f.bedsideOn?'on':'off')+'.">'+
      '<text x="118" y="15">CPU · ACC</text><g data-bus="'+transfer+'">'+lines+'</g>'+
      row('acc',f.acc,39)+row('port',f.device,127)+'<text x="87" y="180">Interface 900</text>'+
      lamp(true,f.deskOn)+lamp(false,f.bedsideOn)+'</svg>'+
      '<div class="lamp-note"><p class="bit-instruction"><code>'+(f.phase==='start'?'Initial state':f.instruction)+'</code> '+(f.phase==='start'?'Which lamp is on?':f.title)+'</p>'+
      '<p>Control signal <b>'+transfer+'</b> · Data bus <b>'+data+'</b></p><p class="bit-reading">'+(f.phase==='start'?
        'Trace b1 and b0 from the interface to the lamps. Will reading a copy into ACC change either light?':f.message.replaceAll(';','.'))+'</p></div>';
  }
  const lightFrames = s => modelFrames({type:'deviceControl',config:{control:s.control,desk:s.desk,repeats:s.control==='toggle'?2:1}});
  const lights=experiment('device-lights','Monitoring and controlling two lights',{control:'on',desk:'off'},s=>lightFrames(s).length,
    s=>select('Action','control',[['on','Set desk bit'],['toggle','Toggle twice'],['check','Test desk bit'],['off','Clear desk bit']],s.control)+
      select('Desk starts','desk',[['off','Off'],['on','On']],s.desk),
    (s,step)=>'<div class="device-bench">'+lightCircuit(lightFrames(s)[step])+'</div>');
  function safetyTrace(open) {
    const initial = open ? 25 : 9;
    const status = initial & 16;
    const trace = [
      ['Before the read',null,initial],
      ['LDD 510',initial,initial],
      ['AND #16',status,initial],
      ['CMP #0',status,initial,status?'Unequal':'Equal'],
      ['JPE DONE',status,initial,status?'Next: LDD 510':'Jump to DONE']
    ];
    if (status) trace.push(
      ['LDD 510',initial,initial],
      ['AND &amp;F7',initial & 247,initial],
      ['STO 510',initial & 247,initial & 247]);
    const last = trace[trace.length-1];
    trace.push(['DONE: END',last[1],last[2],open?'Finished':'Finished · no write']);
    return trace;
  }
  function heaterPanel(open,trace,step) {
      const [instruction,acc,port,effect]=trace[Math.min(step,trace.length-1)];
      const hot=Boolean(port&8);
      const schematic='<svg class="safety-wiring" viewBox="0 0 340 131" role="img" aria-label="Cover '+(open?'open, bit 4 is 1':'closed, bit 4 is 0')+'. Heater '+(hot?'on':'off')+'.">'+
        '<g fill="none" stroke="#537867" stroke-width="3"><circle cx="42" cy="54" r="4"/><circle cx="82" cy="54" r="4"/><path d="M46 53 L80 '+(open?'34':'53')+' M86 54H151V78"/>'+
        '<path d="M166 78V55H223"/><rect x="223" y="33" width="89" height="42" rx="6"/></g>'+
        '<path d="M230 54h8l5-11 8 22 8-22 8 22 8-22 8 22 7-11h15" fill="none" stroke="'+(hot?'#b15418':'#76837a')+'" stroke-width="4"/>'+
        '<text x="64" y="22">Cover '+(open?'open':'closed')+'</text><text x="266" y="22">Heater '+(hot?'ON':'OFF')+'</text>'+
        '<rect x="70" y="79" width="190" height="45" rx="6" fill="#ebf2df" stroke="#617f6f"/><text x="165" y="98">Interface · 510</text>'+
        '<text x="165" y="117">b4 = '+Number(open)+' · b3 = '+Number(hot)+'</text></svg>';
      return '<section class="'+(open?'cover-open':'cover-closed')+'">'+schematic+
        '<p class="heater-values">ACC <code>'+(acc===null?'—':byte(acc))+'</code> &nbsp; [510] <code>'+byte(port)+'</code></p>'+
        '<p class="heater-action"><code>'+instruction+'</code> '+(effect||'')+'</p></section>';
  }
  const openTrace=safetyTrace(true), closedTrace=safetyTrace(false);
  const coverLab={
    id:'interlock',title:'Testing a switch before changing an output',unit:7,
    frames:[
      'Bit 4 reports an open cover. Bit 3 powers the heater. Turn off only the heater if the cover is open. Which byte will each run read?',
      'Each run reads its own interface at address 510. AND #16 will keep only bit 4. Predict each result.',
      'Compare the masked copies in ACC. Do the heaters still receive power?',
      'CMP #0 tests whether the masked value is zero. Which run will jump to DONE on equality?',
      'The closed-cover run jumps straight to END. The open-cover run needs its other settings back. Where are they?',
      'LDD 510 recovers all settings in the open-cover run. The closed-cover run has finished.',
      'AND &amp;F7 clears bit 3 in ACC. Which instruction will send this change to the heater?',
      'STO 510 writes the open-cover byte. Check bit 0 in both interfaces. It must stay at 1.',
      'Both runs have finished. Trace the first difference in control flow back to the value of bit 4.'
    ].map((note,step)=>({html:'<div class="safety-bench">'+heaterPanel(true,openTrace,step)+heaterPanel(false,closedTrace,step)+
      '</div><p class="bit-reading">'+note+'</p>'}))
  };
  const bitSlides = [
    shiftLab('logical',52,'left'),shiftLab('arithmetic',151,'right'),shiftLab('cyclic',150,'left'),shiftComparison,
    summary('shift-summary','How to show a binary shift',
      table(['One-place move','New left edge on a right shift','New right edge on a left shift'],[
        ['Logical','0','0'],['Arithmetic · two’s complement','Copy the old sign bit','0. Check the signed range.'],
        ['Cyclic','Wrap the old rightmost bit','Wrap the old leftmost bit']])+
      '<p>LSR #n shifts ACC right n places, discards low bits and inserts zeros on the left. LSL #n shifts left, discards high bits and inserts zeros on the right.</p>'+
      '<p>Arithmetic right shifts of 11111011 (−5) give 11111101 (−3), then 11111110 (−2). For a cyclic shift, draw where the outgoing bit re-enters.</p>'),
    task('radio-byte','Two moves in a radio register','Start each operation from 11000001. Give the 8-bit results of a logical right shift by two, an arithmetic right shift by two, and a cyclic right shift by two. Explain the incoming bits.',4,
      ['Logical: 00110000.','Arithmetic: 11110000.','Cyclic: 01110000.','Explain zero fill, sign extension and wrapping of the two departing bits.'],
      'Logical gives 00110000 because two zeros enter. Arithmetic gives 11110000 because the sign bit is 1. Cyclic gives 01110000 because the low two bits, 01, wrap to the left.'),
    maskLab,operandLab,
    summary('mask-summary','How to choose and explain a mask',
      table(['Goal','Mask at target / elsewhere','Worked instruction'],[
        ['Test bit 3','AND · 1 / 0','AND #8 gives 0 or 8.'],['Set bit 3, preserve the rest','OR · 1 / 0','OR &08'],['Clear bit 3, preserve the rest','AND · 0 / 1','AND B11110111'],['Toggle bit 3, preserve the rest','XOR · 1 / 0','XOR #8']])+
      '<p>AND #0 clears ACC. CMP #0 checks that every bit is clear. OR #8 then sets only bit 3. How would you leave only bit 6 on?</p>'+
      '<p>Only bit 0 has odd weight. AND #1 isolates it, then CMP #1 tests for an odd integer. OR #1 forces an odd value while preserving every other bit.</p>'),
    lights,coverLab,
    summary('device-mask-summary','How to explain monitoring and control',
      '<p><b>Monitor.</b> Read a copy, isolate the required status bit with AND, then interpret zero or nonzero. A bit 5 test can return 32 when the bit is set.</p>'+
      '<p><b>Control.</b> Read the current interface byte, OR a one-bit mask into the copy, then store the updated byte. The device responds to the write. If a previous AND removed other bits from the copy, reload the interface before updating it.</p>'+
      '<p><b>Example.</b> A fan enable uses bit 5. OR &20 sets it. Every zero in the mask preserves another setting. Repeating the update keeps the fan enabled.</p>'),
    task('pump-status','A pump controller','At address 620, bit 6 means ready. If it is 1, set bit 2 to enable the pump and preserve all other bits. If it is 0, do not write to the port. Start with 01000001. Give the masked ready reading, the final byte when the pump is enabled and the instruction sequence. Show what happens if the starting byte is 00000001.',5,
      ['Test with AND B01000000. The first reading gives 01000000.','Compare with zero and skip the write on zero.','Reload the interface after the test to recover the unrelated bits.','Set bit 2 with OR #4 and STO 620. The final byte is 01000101.','With ready clear, the program reaches END without writing. 00000001 remains.'],
      'LDD 620\nAND B01000000\nCMP #0\nJPE DONE\nLDD 620\nOR #4\nSTO 620\nDONE: END\nThe ready reading is 01000000. The write stores 01000101. The second input skips the update and keeps 00000001.')
  ];
  window.BitSlides = bitSlides;
})();
