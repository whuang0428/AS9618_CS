(() => {
  'use strict';
  const slides = [];
  const model = window.Section4Models;
  const safe = value => String(value ?? '—').replace(/[&<>"']/g, c =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const word = n => n.toString(2).padStart(8, '0');
  const h = (unit,id,title,visual) => slides.push({unit,id,title,visual:'<div class="asm" data-topic="'+id+'">'+visual+'</div>'});
  const prompt = text => '<p class="asm-predict">'+safe(text)+'</p>';
  const caption = text => '<p class="asm-caption">'+safe(text)+'</p>';
  function table(headers, rows, active=-1) {
    return '<table class="asm-grid"><thead><tr>'+headers.map(x=>'<th scope="col">'+safe(x)+'</th>').join('')+
      '</tr></thead><tbody>'+rows.map((cells,index)=>'<tr'+(index===active?' class="asm-active"':'')+'>'+cells.map(cell=>'<td>'+safe(cell)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
  }
  function review(unit,id,title,headers,rows,answer,diagram) {
    const explanation=table(headers,rows)+'<p class="asm-example"><b>Worked answer</b> '+safe(answer)+'</p>';
    h(unit,id,title,diagram?'<div class="ar-summary-pair">'+diagram+'<div>'+explanation+'</div></div>':explanation);
  }
  function task(unit,id,title,marks,question,points,sample,questionHtml='') {
    slides.push({unit,id,title,task:{marks,prompt:question,questionHtml,points,sample}});
  }
  function modelFrames(type, config) {
    const state=model.createLab(type);
    Object.assign(state.config,config);
    return model.frames(state);
  }
  function readings(rows,active=-1){
    return '<table class="asm-grid asm-readings"><tbody>'+rows.map(([label,value],index)=>
      '<tr'+(index===active?' class="asm-active"':'')+'><th scope="row">'+safe(label)+'</th><td>'+safe(value)+'</td></tr>').join('')+'</tbody></table>';
  }
  function lab(unit,id,title,settings,states,draw) {
    const contexts=new WeakMap();
    const initial = Object.fromEntries(settings.map(s=>[s.key,s.values[0][0]]));
    const length = count => Array.from({length:count},()=>({html:''}));
    const slide = {id,unit,title,frames:length(states(initial).length),
      visual:'<div class="asm-options"></div>',
      mount(root,memory) {
        const config=Object.assign({},initial,memory);
        const options=root.querySelector('.asm-options');
        for(const {key,label,values} of settings){
          const wrapper=document.createElement('label');
          wrapper.textContent=label+' ';
          const select=document.createElement('select');
          values.forEach(([value,name])=>select.add(new Option(name,String(value))));
          select.value=String(config[key]);
          select.addEventListener('change',()=>{
            config[key]=values[select.selectedIndex][0]; memory[key]=config[key];
            rebuild();
            root.dispatchEvent(new CustomEvent('restart-frames',{bubbles:true}));
          });
          wrapper.append(select); options.append(wrapper);
        }
        function rebuild(){
          const snapshots=states(config);
          contexts.set(root,snapshots);
          slide.frames.splice(0,slide.frames.length,...length(snapshots.length));
        }
        rebuild();
      },
      onFrame(root,i){
        const states=contexts.get(root);
        root.querySelector('.frame').innerHTML='<div class="asm">'+draw(states[i],i,states)+'</div>';
      }
    };
    slides.push(slide);
  }
  const setting=(key,label,values)=>({key,label,values});
  const binaryFields=(opcode,operand)=>'<div class="asm-encoding"><div><small>Opcode · 8 bits</small><code>'+safe(opcode)+'</code></div><div><small>Operand · 8 bits</small><code>'+safe(operand)+'</code></div></div>';

  lab(5,'assembly-machine','Assembly language and machine code',[],
    ()=>[0,1,2],
    step=>'<p class="asm-line"><code>LDD PRICE</code> · The mnemonic LDD means “load from memory”. PRICE is a label naming a location.</p>'+
      '<p>The assembler translates this instruction into a 16-bit word. This example CPU uses 00000001 for LDD.</p>'+
      '<div class="asm-fields">'+table(['PRICE at','Opcode · 8 bits','Operand · 8 bits'],[4,14].map(address=>
        [address,step>=1?'00000001':'????????',step>=2?word(address):'????????']))+'</div>'+
      prompt(['Compare the two locations. If PRICE moves, which field changes?','The operation is the same in both cases. Write each address using eight bits.','Only the address field changes. Each copy of LDD PRICE produces one machine instruction for the CPU to execute.'][step]));

  lab(5,'assembly-labels','Instruction and data labels',[],()=>[0,1,2],step=>
    '<div class="asm-split"><div><h2>Program memory</h2>'+
    table(['Address','Label','Source'],[[0,'START','LDD FIRST'],[1,'—','END'],[2,'FIRST',18]])+'</div>'+
    '<div><h2>Instruction at START</h2>'+readings([['Source','LDD FIRST'],['Resolved instruction',step?'LDD 2':'LDD ?'],['ACC after load',step===2?18:'?']],step)+'</div></div>'+
    prompt(['FIRST is a symbolic address. Which number belongs in the instruction?','The assembler resolves FIRST to absolute address 2. Which value will the CPU read from address 2?','LDD 2 reads memory[2] = 18. The instruction contains an address. ACC receives the data at that address.'][step]));

  lab(5,'two-pass-assembler','Two-pass assembler and forward references',
    [setting('origin','First address',[[0,'0'],[10,'10']]),setting('pair','Data words',[[0,'18 and 24'],[1,'7 and 9']])],
    config=>{
      const reference = modelFrames('assembler',{...config,origin:config.origin===0?10:0});
      const trace=modelFrames('assembler',config).map((frame,i)=>({...frame,reference:reference[i]}));
      const pass2=trace.findIndex(frame=>frame.pass===2);
      trace.splice(pass2,0,{...trace[pass2-1],row:-1,recall:true});
      return trace;
    },
    (f,i)=>{
      const source=f.source.map(([name,op,arg],row)=>{
        const statement=(name?name+': ':'')+(op==='DATA'?'':op+(arg!==''?' '+arg:''));
        const emitted=f.output[row];
        return '<tr'+(f.row===row?' class="asm-active"':'')+'><td>'+safe(f.origin+row)+'</td><td>'+safe(statement)+'</td><td>'+(op==='DATA'?arg:'—')+'</td><td class="asm-object">'+
          (emitted?safe(emitted.word.slice(0,8)+' '+emitted.word.slice(8)):'—')+'</td></tr>';
      }).join('');
      const reference=f.reference;
      const operandRow=f.row;
      const [definition,op,arg]=f.source[operandRow] || [];
      const lookup=f.pass===2 && Object.hasOwn(f.symbols,arg);
      const operands=lookup?'<div class="asm-operands"><b>'+safe(f.source[operandRow].slice(1).join(' '))+' · operand bits</b>'+
        [f,reference].map(run=>'<span>Start '+run.origin+' <code>'+run.output[operandRow].word.slice(8)+'</code></span>').join('')+'</div>':'';
      const labels=['START','FIRST','SECOND','TOTAL'];
      const compare=f.recall || f.pass===2;
      const activeSymbol=f.pass===1?definition:lookup?arg:null;
      const symbols=table(compare?['Label','Start '+f.origin,'Start '+reference.origin]:['Label','Address'],
        labels.map(label=>compare?[label,f.recall?'?':f.symbols[label],f.recall?'?':reference.symbols[label]]:[label,f.symbols[label]]),
        labels.indexOf(activeSymbol));
      return '<div class="asm-passline"><b>'+safe(f.recall?'Pause · rebuild both columns':f.pass?'Pass '+f.pass:'Before translation')+'</b></div>'+
        '<div class="asm-split asm-listing"><table class="asm-grid asm-code"><thead><tr><th>Addr.</th><th>Source</th><th>Data</th><th>Object word</th></tr></thead><tbody>'+source+'</tbody></table>'+
        '<div class="asm-lookup"><h2>Symbol addresses</h2>'+symbols+operands+'</div></div>'+
        prompt(i===0?'LDD uses FIRST before we reach its definition. Where will pass 1 find its address?':
          f.recall?'Write each label address. Does relocation change the data?':
          op==='END' && f.pass===1?'END stops the program when it runs. The assembler still reads the data definitions below it.':
          op==='END'?'END has no operand. The assembler emits opcode 255 and fills the unused field with zeros.':
          f.pass===1 && !definition?op+' takes one word. It uses '+arg+' here. Where is '+arg+' defined?':
          f.message);
    });

  slides.at(-1).checkpoints=()=>[[0,'Pass 1'],[8,'Recall'],[9,'Pass 2']];

  const figure='media/assembly-two-pass.svg';
  const diagramSlice=(top,height,style,label)=>
    '<svg class="'+style+'" viewBox="0 '+top+' 820 '+height+'" role="img" aria-label="'+safe(label)+'"><image width="820" height="1400" href="'+figure+'"/></svg>';
  const slices=[
    [0,354,'Pass 1','This example starts at 0 and uses 18 and 24. Each line takes one word, so FIRST names address 4.'],
    [360,190,'Pass 2','Reread LDD FIRST. The symbol table gives address 4. Encode LDD 4 at address 0 and store 18 at address 4.'],
    [548,157,'Relocation','Assemble again at origin 10. LDD now uses address 14. The data word there still holds 18.']
  ];
  const phoneFigure = [
    table(['Labelled line','Symbol','Address'],[['START: LDD FIRST','START',0],['FIRST: 18','FIRST',4],['SECOND: 24','SECOND',5],['TOTAL: 0','TOTAL',6]],1),
    '<p><code>LDD FIRST → LDD 4</code></p>'+binaryFields('00000001','00000100'),
    table(['Origin','Instruction','Stored value'],[[0,'LDD 4',18],[10,'LDD 14',18]])
  ];
  slides.push({unit:5,id:'assembler-worked-figure',title:'Two-pass assembler worked example',frames:slices.map(([top,height,name,note],index)=>({
    html:'<div class="asm">'+diagramSlice(top,height,'asm-original',name+'. '+note)+
      '<div class="asm-phone-figure"><h2>'+safe(name)+'</h2>'+phoneFigure[index]+'</div>'+
      caption(note)+'<a class="asm-source" href="'+figure+'" target="_blank" rel="noopener">Open the complete worked diagram ↗</a></div>'
  }))});
  review(5,'two-pass-summary','How to explain a two-pass assembler',['Stage','What to write'],[
    ['Pass 1','Read each line, remove extra spaces and record each label and its address in the symbol table. Here each instruction or data word takes one address.'],
    ['Pass 2','Read the source again. Look up opcodes in the instruction table and symbolic operands in the completed symbol table. Emit machine instructions and data words as object code.'],
    ['Forward reference','LDD uses FIRST before its definition. Pass 1 finds its address, so pass 2 can encode the instruction.']
  ],'At origin 10, FIRST names address 14. The assembler encodes LDD 14 even though the value at that address is 18.',
  diagramSlice(720,680,'ar-cycle-diagram','Pass 1 records labels and advances the address until no source lines remain. Pass 2 restarts at the first line, resolves symbolic operands and emits a word for each line, including data after END.'));
  task(5,'assembly-relocate-task','A recorder starts at address 30',4,
    'Each line occupies one word. Write the symbol table and the two 8-bit fields of the first instruction. Explain what changes if the same program begins at address 40.',
    ['START = 30 and LEVEL = 32.','Encode LDD as 00000001 and 32 as 00100000.','At origin 40, LEVEL moves to 42 and START moves to 40.','The first instruction now uses address 42. The declared value at LEVEL stays 9.'],
    'START = 30, LEVEL = 32. The first word is 00000001 00100000. At origin 40 the two label addresses become 40 and 42, so the operand field becomes 00101010. LEVEL still contains 9.',
    '<pre class="asm-prompt-code">START: LDD LEVEL\n       END\nLEVEL: 9</pre><p>This machine encodes LDD as 00000001.</p>');

  function sourceListing(f){
    const rows=f.source.map((line,index)=>{
      const address=f.origin+index, next=!f.halted && address===f.pc, last=address===f.current;
      const visits=f.rows.flatMap((pc,i)=>pc===address?[i+1]:[]);
      const mark=next?'Next':last?'Last':'';
      return '<tr class="'+(next?'asm-next':last?'asm-last':'')+'"><td>'+address+'</td><td><code>'+safe(line)+'</code>'+(f.search && mark?' · '+mark:'')+'</td>'+
        '<td>'+visits.join(', ')+'</td>'+(f.search?'':'<td>'+mark+'</td>')+'</tr>';
    });
    return '<table class="asm-grid asm-lines"><thead><tr><th>Addr.</th><th>Instruction</th><th>Execution no.</th>'+(f.search?'':'<th>Trace</th>')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table>';
  }
  function traceView(f,i){
    const reason=i===0?f.predict:f.reason;
    const state=[['Next PC',f.halted?'Finished':f.pc],['ACC',f.acc]];
    if(f.ix!=null) state.push(['IX',f.ix]);
    if(f.compare!==undefined) state.push(['Equal?',f.compare===null?'—':f.compare?'Yes':'No']);
    if(f.output!==undefined) state.push(['Screen',f.output||'—']);
    const storage=f.data && !(f.search && f.summary)?'<div class="asm-data">'+table(Object.keys(f.data).map(k=>'M['+k+']'),[Object.values(f.data)])+'</div>':'';
    return '<div class="asm-split"><div><h2>Program memory</h2>'+sourceListing(f)+'</div>'+
      '<div class="asm-state"><h2>Processor state</h2>'+table(state.map(pair=>pair[0]),[state.map(pair=>pair[1])])+storage+
      (f.summary || prompt(reason||'Predict which instruction will execute next.'))+'</div></div>';
  }
  // Small, bounded classroom listings. Record one snapshot after every executed
  // instruction so changing an input, tracing back and branching all agree.
  function runProgram({source,origin=0,acc=0,ix,data={},input,showCompare=false,predict,outputDevice=false}){
    const mem={...data};
    let pc=origin, compare=null,output='',current=null,halted=false;
    const rows=[],frames=[];
    function add(reason){
      frames.push({source,origin,current,pc,acc,ix,compare:showCompare?compare:undefined,output:outputDevice?output:undefined,
        data:Object.keys(mem).length?{...mem}:null,rows:[...rows],halted,predict,reason});
    }
    add();
    while(!halted && rows.length<45){
      current=pc;
      const [op,arg]=source[pc-origin].split(' ');
      pc++;
      const immediate=arg?.startsWith('#');
      const val=immediate?Number(arg.slice(1)):mem[arg];
      let reason;
      switch(op){
        case 'LDM': acc=val; reason='The operand supplies '+acc+' directly to ACC.'; break;
        case 'LDR': ix=val; reason='Write '+ix+' into IX. Read ACC to check which register changed.'; break;
        case 'LDD': acc=mem[arg]; reason='Read address '+arg+' and copy its contents, '+acc+', into ACC.'; break;
        case 'LDX': {const addr=Number(arg)+ix;acc=mem[addr];reason='Select address '+arg+' + '+ix+' = '+addr+'. Its contents, '+acc+', enter ACC.';break;}
        case 'STO': mem[arg]=acc; reason='Write '+acc+' at address '+arg+'. ACC keeps its value.'; break;
        case 'ADD': acc+=val; reason='Add '+(immediate?'the immediate value ':'the value read from '+arg+', ')+val+'. ACC now holds '+acc+'.'; break;
        case 'MOV': ix=acc; reason='Copy '+acc+' from ACC to IX. Both registers now contain the same number.'; break;
        case 'INC': if(arg==='ACC')acc++;else ix++; reason='Increase '+arg+' only. Read both register values.'; break;
        case 'CMP': compare=acc===val; reason='Compare ACC ('+acc+') with '+val+'. Record '+(compare?'True':'False')+' and keep ACC.'; break;
        case 'JPE': if(compare)pc=Number(arg); reason='Last comparison: '+(compare?'True. Take the jump.':'False. Continue in sequence.')+' Next PC = '+pc+'.'; break;
        case 'JMP': pc=Number(arg); reason='Jump unconditionally to '+pc+'. The saved comparison does not control JMP.'; break;
        case 'IN': acc=input.charCodeAt(0); reason='Read '+input+' and put its ASCII code '+acc+' in ACC.'; break;
        case 'OUT': output+=String.fromCharCode(acc); reason='Output the character encoded by ACC: '+output.at(-1)+'.'; break;
        case 'END': halted=true; reason='Return control to the operating system.'; break;
        default: throw new Error('Unknown instruction: '+op);
      }
      rows.push(current);add(reason);
    }
    if(!halted)throw new Error('Classroom example did not terminate');
    return frames;
  }
  lab(6,'immediate-arithmetic','Immediate loads and arithmetic',
    [setting('n','Number to add',[[2,'2'],[5,'5']])],
    c=>runProgram({source:['LDM #18','ADD #'+c.n,'END'],predict:'ACC starts at 0. Here #n gives the denary value itself. LDM loads it into ACC. ADD adds it to ACC. Predict each value.'}),traceView);
  // A finished run stays on its last snapshot while the longer path continues.
  function pairedTraces(id,title,labels,runs,notes,context=''){
    const steps=Math.max(...runs.map(run=>run.length));
    lab(6,id,title,[],()=>Array.from({length:steps},(_,i)=>runs.map(run=>run[Math.min(i,run.length-1)])),
      (pair,i)=>{
        const first=pair[0];
        const listing=first.source.map((op,row)=>{
          const address=row+first.origin;
          const columns=pair.map(f=>{
            const active=!f.halted && f.pc===address;
            const mark=active?'<span class="asm-arrow" aria-label="'+(f.read?'Current instruction':'Next instruction')+'">→ </span>':'';
            return '<td'+(active?' class="asm-next"':'')+'>'+mark+safe(f.source[row])+'</td>';
          });
          return '<tr><td>'+address+'</td>'+columns.join('')+'</tr>';
        });
        const row=(name,read)=>[name,...pair.map(read)];
        const rows=[
          row('Just done',(f,j)=>i>=runs[j].length?'Finished':f.read || (f.current==null?'—':f.current+' · '+f.source[f.current-f.origin])),
          row('ACC',f=>f.acc)
        ];
        if(first.ix!=null) rows.push(row('IX',f=>f.ix));
        if(first.compare!==undefined) rows.push(row('Equal?',f=>f.compare==null?'—':f.compare?'Yes':'No'));
        if(first.output!==undefined) rows.push(row('Screen',f=>f.output||'—'));
        rows.push(row('Next PC',f=>f.halted?'Finished':f.read?'CMI in progress':f.pc));
        return '<div class="asm-split asm-pair"><div class="asm-program"><table class="asm-grid"><thead><tr><th>Address</th><th>'+safe(labels[0])+
          '</th><th>'+safe(labels[1])+'</th></tr></thead><tbody>'+listing.join('')+'</tbody></table></div>'+
          '<div class="asm-runs">'+context+table(['State',...labels],rows)+prompt(notes[i])+'</div></div>';
      });
  }
  pairedTraces('acc-ix','ACC and the index register',['INC IX','INC ACC'],
    ['IX','ACC'].map(reg=>runProgram({source:['LDR #2','LDM #7','MOV IX','INC '+reg,'INC ACC','END'],ix:0})),[
      'LDR #n loads n into IX. LDM #n loads n into ACC. Predict both values before MOV IX.',
      'LDR loads 2 into IX. What will LDM #7 change?',
      'ACC holds 7. MOV IX copies ACC into IX. Will ACC change?',
      'ACC and IX both hold 7. INC adds one to its named register. Predict which register reaches 8 in each run.',
      'Which register stayed at 7 in each run? Now predict the effect of INC ACC in both runs.',
      'Both runs incremented ACC at line 4. What is the final difference between their registers?',
      'END returns control to the operating system. In one run each register increased once. In the other ACC increased twice.'
    ]);
  pairedTraces('compare-branch','Compare instructions and conditional jumps',['Start 18','Start 19'],
    [18,19].map(n=>runProgram({source:['LDM #'+n,'CMP #18','JPE 4','ADD #1','END'],showCompare:true})),[
      'Which starting value equals 18? Find the instruction that adds one.',
      'CMP tests equality and keeps ACC unchanged. Predict the two comparison results.',
      'JPE jumps on equality. Which run will skip the addition? Predict each next PC after JPE 4.',
      'One run jumps to 4. The other continues at 3. Point to the instruction each will execute next.',
      'The first run has ended. The second has just added 1 and still needs to execute END.',
      'Trace the two paths. Only the unequal case executed ADD #1, so it finishes with ACC = 20.'
    ]);
  function countdownView(f,i){
    return traceView({...f,compare:f.comparison,ix:undefined,output:undefined,rows:f.rows.map(r=>r.address),
      predict:'DEC ACC subtracts one from ACC. JPN jumps on a false comparison. How often will the CPU visit address 21?',
      reason:f.message},i);
  }
  lab(6,'assembly-loop','Conditional jumps in a countdown',
    [setting('count','Starting count',[[2,'2'],[1,'1'],[3,'3']])],
    c=>modelFrames('trace',{...c,program:'countdown'}),countdownView);
  pairedTraces('character-io','Character input and output',['Key B','Key A'],
    ['B','A'].map(input=>runProgram({source:['IN','ADD #1','OUT','END'],input,outputDevice:true})),[
      'IN reads one character and stores its ASCII code in ACC. Which number will each key supply?',
      'ACC holds a number. The screen is still blank. Add one to each number.',
      'OUT displays the character with the code held in ACC. Predict both characters.',
      'The screen changes only when OUT runs. Check that ACC keeps its number.',
      'END returns control to the operating system. The screen shows a character in each run.'
    ],caption('Uppercase ASCII letters have consecutive codes from A = 65 to Z = 90. B = 66, C = 67.'));
  // Follow operand resolution, not physical buses. M[a] means the word at address a.
  function addressPath(mode,step,stages){
    const labels=[];
    const body=stages.map(([kind,title,value,at],index)=>{
      const current=step===at, shown=step>=at?value:'?';
      labels.push(title+' '+shown);
      const arrow=index && step>=at?'<i class="asm-transfer"></i>':'';
      return '<div data-part="'+kind+'"'+(current?' class="asm-current"':'')+'>'+arrow+
        '<small>'+safe(title)+'</small><code>'+safe(shown)+'</code></div>';
    }).join('');
    return '<div class="asm-path" data-mode="'+mode+'" role="img" aria-label="'+safe(labels.join(' → '))+'">'+body+'</div>';
  }
  const memoryStage=(address,value,at)=>['memory','M['+(address??'?')+']',value,at];
  const accumulator=value=>['register','ACC',value,3];
  function ramRows(memory,selected,pointer){
    return '<table class="asm-grid asm-memory"><thead><tr><th>Address</th><th>Stored word</th><th>Read</th></tr></thead><tbody>'+
      Object.entries(memory).map(([a,v])=>'<tr'+(Number(a)===selected?' class="asm-active"':'')+'><td>'+a+'</td><td>'+v+'</td><td>'+
        (Number(a)===selected?(pointer?'Address':'Data'):'')+'</td></tr>').join('')+'</tbody></table>';
  }
  function dataWords(memory){
    return Object.fromEntries(Object.entries(memory).filter(([a])=>Number(a)>=300&&Number(a)<=302));
  }
  lab(6,'immediate-direct','Immediate and direct addressing',
    [setting('variant','Operand pair',[[0,'#18 and 300'],[1,'#24 and 301'],[2,'#42 and 302'],[3,'#18 and 301']])],
    ({variant})=>{
      const direct=modelFrames('addressing',{mode:'direct',variant:variant===3?1:variant});
      const immediate=modelFrames('addressing',{mode:'immediate',variant:variant===3?0:variant});
      return direct.map((frame,i)=>[immediate[i],frame]);
    },
    ([literal,address],i)=>{
      const value=literal.operand, location=address.operand;
      const notes=[
        'Unlike the earlier 8-bit address field, this model allows wider addresses. Both instructions are fetched. Which needs no data read?',
        'The # prefix gives a denary literal. The bare number selects a memory location. Predict the data word there.',
        'Only LDD reads data memory. Which values will the two instructions copy into ACC?',
        'LDM uses '+value+' directly. LDD reads memory['+location+'] = '+address.acc+'. Compare the two results and try another operand pair.'
      ];
      return '<div class="asm-paths">'+
        addressPath('immediate',i,[['operand','Immediate','LDM #'+value,0],accumulator(literal.acc)])+
        addressPath('direct',i,[['operand','Direct','LDD '+location,0],memoryStage(address.effective,address.memory[location],2),accumulator(address.acc)])+
        '</div><div class="asm-split"><div>'+table(['Step','Immediate','Direct'],[
        ['Instruction','LDM #'+value,'LDD '+location],
        ['Use operand',i?'Value '+value:'?',i?'Address '+location:'?'],
        ['Data read',i>=2?'None':'—',i>=2?address.memory[address.address]:'—'],
        ['ACC',literal.acc,address.acc]
      ],i)+'</div><div><h2>Data memory · M[address]</h2>'+ramRows(dataWords(address.memory),i===2?address.address:null,false)+'</div></div>'+prompt(notes[i]);
    });
  function addressView(f,i){
    const pointer=f.mode==='indirect';
    const selected=pointer?f.pointer:f.effective;
    const sum=f.operand+' + '+f.ix;
    const source=pointer?
      '<h2>Pointer words</h2>'+ramRows(Object.fromEntries(Object.entries(f.memory).filter(([a])=>Number(a)>=310)),i===1?f.operand:null,true):
      '<h2>Address calculation</h2>'+readings([['Base address',f.operand],['IX · offset',f.ix],['Base + IX',i?f.operand+'+'+f.ix+'='+selected:'?']],i===1?2:-1);
    const path=addressPath(f.mode,i,[
      ['operand',pointer?'Indirect':'Indexed',(pointer?'LDI ':'LDX ')+f.operand,0],
      pointer?memoryStage(f.operand,f.pointer,1):['sum','Base + IX',sum,1],
      memoryStage(selected,f.memory[selected],2),accumulator(f.acc)
    ]);
    const notes=pointer?[
      'The operand locates a pointer. A pointer holds an address. What is stored at '+f.operand+'?',
      'Read 1 returned the address '+f.pointer+'. What data word will the second read return?',
      'Read 2 retrieved the data word at '+selected+'. Which value should enter ACC?',
      'The first read supplied an address. The second supplied the value '+f.acc+', now in ACC.'
    ]:[
      'The operand supplies the base address. Add the offset held in IX. Which location does this select?',
      f.operand+' + '+f.ix+' = '+selected+'. Look up that address. Predict the word it holds.',
      'Read the data at the calculated address. Which value will enter ACC?',
      'ACC now holds '+f.acc+'. Change IX and predict which value the same instruction will load.'
    ];
    return path+'<div class="asm-datapath"><div>'+source+'</div>'+
      '<div><h2>Data memory</h2>'+ramRows(dataWords(f.memory),i===2?f.address:null,false)+'</div>'+
      '<div><h2>Processor</h2>'+readings([[pointer?'Read 1 · address':'Effective address',selected??'?'],[pointer?'Read 2 · data':'Data word',i>=2?f.memory[f.address]:'?'],['ACC',f.acc??'Pending']],i-1)+'</div></div>'+
      prompt(notes[i]);
  }
  lab(6,'indirect-address','Indirect addressing and pointers',
    [setting('variant','Pointer location',[[0,'310'],[1,'311'],[2,'312']])],
    c=>modelFrames('addressing',{...c,mode:'indirect'}),addressView);
  lab(6,'indexed-address','Indexed addressing and the effective address',
    [setting('variant','IX · offset',[[0,'2'],[1,'3'],[2,'4']])],c=>modelFrames('addressing',{...c,mode:'indexed'}),addressView);
  lab(6,'score-index','Indexed addressing in an array',
    [setting('offset','IX loaded by LDR',[[0,'0'],[1,'1']])],
    c=>runProgram({source:['LDR #'+c.offset,'LDX 400','LDX 400','INC IX','LDX 400','END'],ix:0,data:{400:72,401:85,402:68},
      predict:'The scores occupy consecutive words. Predict both reads before INC IX. Which instruction moves to the next score?'}),traceView);
  lab(6,'relative-address','Relative addressing with a signed offset',
    [setting('offset','Signed offset',[[-4,'−4'],[3,'+3'],[0,'0']])],
    c=>[0,1,2,3].map(step=>({...c,step})),
    ({offset,step})=>{
      const base=101, addr=base+offset, sum=base+(offset<0?' − ':' + ')+Math.abs(offset);
      const words={97:52,101:38,104:16};
      const program={97:'LDD 8',101:'ADD #1',104:'OUT'};
      const notes=[
        'Compare two separate programs. Both use 101 as the reference. Which address does the signed offset select?',
        sum+' = '+addr+'. Which program needs to read a data word at this address?',
        'The load reads data. The branch updates PC and leaves ACC unchanged. Which instruction will be fetched next?',
        'The load puts '+words[addr]+' into ACC. The branch selects address '+addr+' for the next fetch of '+program[addr]+'.'
      ];
      return '<div class="asm-paths">'+
        addressPath('relative-load',step,[['sum','Load · base',sum,0],memoryStage(step?addr:null,words[addr],2),accumulator(words[addr])])+
        addressPath('relative-branch',step,[['sum','Branch · PC',sum,0],['register','PC',addr,2],['fetch','Next fetch',program[addr],3]])+
        '</div><div class="asm-split"><div>'+table(['Step','Load','Branch'],[
        ['Reference','Base = '+base,'PC after fetch = '+base],['Target address',step?addr:'?',step?addr:'?'],
        ['At the target',step>=2?'Read '+words[addr]:'—',step>=2?'PC ← '+addr:'—'],
        ['Result',step===3?'ACC ← '+words[addr]:'—',step===3?'Fetch '+program[addr]:'—']
      ],step)+'</div><div><h2>Two separate memory maps</h2>'+table(['Address','Load program','Branch program'],
        Object.keys(words).map(a=>[a,words[a],program[a]]))+'</div></div>'+prompt(notes[step]);
    });
  review(6,'addressing-summary','Five addressing modes compared',['Mode','How to find the operand or target','Example transfer'],[
    ['Immediate','LDM #18 supplies a literal. No extra data read is needed.','ACC ← 18'],
    ['Direct','LDD 300 uses the operand as the data address.','ACC ← M[300]'],
    ['Indirect','LDI 310 reads a pointer at 310, then reads the word at that address.','ACC ← M[M[310]]'],
    ['Indexed','LDX 298 adds the contents of IX to the base before reading memory. IX stays unchanged.','ACC ← M[298 + [IX]]'],
    ['Relative','Add the signed offset to the stated base. A load reads the word there. A branch puts the target address in PC.','ACC ← M[101 − 4]']
  ],'M[a] means the word at address a. If M[310] = 300 and M[300] = 18, LDI 310 takes two reads to load 18. LDD 300 loads the same value in one read.');
  task(6,'archive-records','Locating three archive records',4,
    'An archive processor starts with IX = 2. Give ACC after each independent load. Then give the address reached by a relative branch whose stated PC base is 90 and whose offset is −3.',
    ['LDM #8 loads 8.','LDI 80 uses M[80] = 83 as the address and loads M[83] = 9.','LDX 80 reads address 82 and loads 83.','90 − 3 gives target address 87.'],
    'The three ACC values are 8, 9 and 83. LDI follows the stored address. LDX adds IX to 80. The relative branch sets PC to 87.',
    '<pre class="asm-prompt-code">Address     80   81   82   83\nStored word 83    8   83    9\n\nLDM #8      LDI 80      LDX 80</pre>');
  h(6,'data-instructions','Data movement instructions',
    table(['Instruction form','Example','What changes'],[
      ['LDM #n','LDM #18','ACC receives the denary literal.'],['LDD address','LDD PRICE','ACC receives the addressed word.'],
      ['LDI address','LDI 310','Follow a pointer, then load the data word into ACC.'],['LDX address','LDX 298','Add IX to the base. Load the word at that address into ACC.'],
      ['LDR #n','LDR #2','IX receives the denary literal.'],['MOV register','MOV IX','Copy ACC into IX. ACC keeps its value.'],
      ['STO address','STO TOTAL','Copy ACC to the addressed word.']
    ])+caption('An absolute address is a number. A symbolic address is a label for a location. This model has one general-purpose register (ACC) and one index register (IX).'));
  lab(6,'arithmetic-io-instructions','Arithmetic and input/output instructions',[],()=>[0,1,2,3],step=>{
    if(step===3) return table(['Instruction','Before','After'],[
      ['IN','Key A pressed','ACC = 65 (ASCII)'],
      ['INC ACC','ACC = 65','ACC = 66'],
      ['OUT','ACC = 66','Screen displays B. ACC stays 66.'],
      ['DEC IX','IX = 2','IX = 1. ACC stays 66.']
    ])+prompt('Which operations use a character device? Which change a named register by one?');
    return '<div class="asm-subtract"><b>Start each run with ACC = 30 and memory[10] = 4.</b>'+
      table(['Instruction','Operand source','Calculation','ACC after'],[
        ['SUB 10',step?'Memory[10]':'?',step?'30 − 4':'?',step===2?'26':'?'],
        ['SUB #10',step?'Literal 10':'?',step?'30 − 10':'?',step===2?'20':'?']
      ])+'</div>'+prompt(['Which instruction reads memory? Predict both operands.',
        'Calculate both results. Which result would stay the same if memory[10] changed?',
        'ADD and SUB accept denary (#), binary (B) and hexadecimal (&) literals. ADD #10, ADD B00001010 and ADD &0A all add ten. ADD 10 adds the stored word.'][step]);
  });
  h(6,'branch-instructions','Compare and jump instructions',
    table(['Form','Example','Effect'],[
      ['CMP address / CMP #n','CMP 40, CMP #9','Test equality of ACC with a memory word or a denary literal. Preserve ACC.'],
      ['CMI address','CMI 340','Read the pointer at 340, then compare ACC with the word it points to.'],
      ['JPE / JPN address','JPE FOUND, JPN 21','Use the last comparison. JPE jumps on true, JPN jumps on false. Otherwise continue in sequence.'],
      ['JMP address','JMP AGAIN','Put the target address into PC regardless of the last comparison.'],
      ['END','END','Return control to the operating system.']
    ])+caption('Compare and branch are separate operations. A branch selects the next instruction address.'));
  review(6,'instruction-groups-summary','How to classify assembly instructions',['Group','Question to ask','One valid example'],[
    ['Data movement','Which register or memory word receives a copy?','STO 320'],
    ['Input and output','Does a character enter or leave the processor?','OUT'],
    ['Arithmetic','Which number changes?','DEC IX'],
    ['Compare','Are two values tested for equality?','CMP #7'],
    ['Unconditional or conditional control','Which address will execute next?','JMP LOOP or JPE MATCH']
  ],'“JPE MATCH is a conditional instruction. It transfers control to MATCH only if the preceding comparison was true.” When a question supplies a program, select an example from its listing.');

  function indexedLoadAndComparison(){
    const frames=modelFrames('registerFlow',{});
    const decode=frames.findIndex(frame=>frame.links.includes('cirCu'));
    const decoded=frames[decode];
    frames.splice(decode,1,
      {...decoded,links:['mdrCir'],active:['MDR','CIR'],message:'Copy LDX 4 into CIR. Which kind of load will the control unit identify?'},
      {...decoded,notation:null,links:['cirCu'],active:['CIR','CU'],message:'The control unit decodes an indexed load. Add the operand 4 to IX to predict the address.'});
    const compared=frames.pop();
    const loaded=frames.at(-1);
    const next=loaded.memory[loaded.pc];
    function transfer(links,active,change,message,notation=null){
      frames.push({...frames.at(-1),links,active,...change,message,notation});
    }
    transfer(['pcMar','marAddress'],['PC','MAR'],{mar:loaded.pc,address:loaded.pc},'LDX is complete. No interrupt is pending. MAR selects the next instruction. What will happen to PC?',0);
    transfer(['clockCu','incPC'],['CLOCK','PC'],{pc:loaded.pc+1},'MAR still selects address 1. Predict the instruction that will enter MDR.',1);
    transfer(['cuControl','dataMdr'],['CU','MDR'],{mdr:next},'MDR has received the new instruction. CIR still holds LDX 4.',2);
    transfer(['mdrCir'],['CIR','MDR'],{cir:next},'CIR now holds CMP #42. Which value will be compared with ACC?',3);
    transfer(['cirCu'],['CIR','CU'],{},'The control unit decodes an immediate comparison. Predict the zero flag before the ALU compares the values.');
    frames.push({...compared,links:[...compared.links,'cirAlu'],active:[...compared.active,'CIR'],message:'ACC and the literal both equal 42. The ALU sets the zero flag to 1. ACC and IX keep their values.'});
    return frames;
  }
  lab(6,'indexed-register-flow','An indexed load through the CPU registers',[],
    indexedLoadAndComparison,
    (f,i)=>window.ProcessorMachine(f,true)+
       prompt(i===0?'IX = 2. When LDX 4 runs, which address will MAR hold and which value will ACC receive?':f.message));
  slides.at(-1).checkpoints=()=>[[0,'Fetch & decode'],[6,'Index'],[9,'Compare']];
  function indirectComparison(input){
    const [initial,readKey,...rest]=modelFrames('trace',{input,program:'branch'});
    const pointer=readKey.memory[340];
    // The two memory reads belong to CMI. Keep its comparison pending until both complete.
    return [initial,readKey,{...readKey,read:'M[340] = '+pointer},
      {...readKey,read:'M['+pointer+'] = '+readKey.memory[pointer]},...rest]
      .map(f=>({...f,compare:f.comparison,ix:undefined}));
  }
  pairedTraces('indirect-compare','Tracing a comparison through a pointer',['Key A','Key B'],
    ['A','B'].map(indirectComparison),[
      'Both runs use the same memory. IN reads A (65) or B (66). Predict ACC.',
      'CMI 340 compares indirectly. Which address does the first read supply?',
      'The word at 340 points to 341. Predict the data word at 341.',
      'Read 2 gives 65. Which ACC matches it? Predict both comparison results.',
      'JPN jumps on a false comparison. Which run will jump to 186?',
      'The paths have separated. Read each next PC before the next step.',
      'One run added 1. The other loaded 63, the ASCII code for a question mark.',
      'Key A reached CMP #66. Key B already reached OUT. Follow their next PCs.',
      'Key B has finished. Key A jumps directly to OUT. What character will it display?',
      'Both characters are visible. Which run skipped the instruction at 186?',
      'Key A reached OUT with 66 and printed B. Key B reached OUT with 63 and printed a question mark.'
    ],caption('Memory[340] = 341 · Memory[341] = 65'));
  const searchKeys=[['K','K · ASCII 75'],['I','I · ASCII 73']];
  function indexedSearch({input}){
    const runs=searchKeys.map(([key])=>runProgram({
      origin:10,source:['LDR #0','IN','STO 60','LDX 70','CMP 60','JPE 18','INC IX','JMP 13','OUT','END'],
      ix:0,input:key,data:{60:0,70:73,71:75},showCompare:true,outputDevice:true,
      predict:'The input is always in this two-item list. STO saves the key at 60. Which entry matches it?'}));
    const selected=runs[searchKeys.findIndex(([key])=>key===input)];
    for (const [i,f] of selected.entries()) {
      f.search=true;
      if (f.current===16) {
        f.reason='IX changes from '+selected[i-1].ix+' to '+f.ix+'. Next LDX address?';
      } else if (f.current===13) {
        const before=selected[i-1].ix;
        f.reason='Prior IX '+before+' · Effective address 70 + '+before+' = '+(70+before)+'. Match M[60]?';
      }
    }
    selected.at(-1).summary=table(['Key','LDX addresses','Final IX'],runs.map((run,i)=>{
      const addresses=run.filter(f=>f.current===13).map(f=>70+f.ix);
      return [searchKeys[i][0],addresses.join(', '),run.at(-1).ix];
    }))+prompt('A missing key would take IX to 2 and read past the list at 72. Where should a bounds check stop the search?');
    return selected;
  }
  lab(6,'indexed-search','Tracing an indexed search loop',
    [setting('input','Keyboard input',searchKeys)],indexedSearch,traceView);
  slides.at(-1).checkpoints=({input='K'})=>indexedSearch({input}).flatMap((f,i)=>
    i===0?[[0,'Start']]:f.current===13?[[i,'Read '+(f.ix+1)]]:f.current===18?[[i,'Output']]:[]);
  review(6,'trace-summary','How to complete a trace table',['At each row','What to record'],[
    ['Follow the PC','Record each executed address, including repeat visits after a jump.'],
    ['Resolve the operand','Resolve literals, addresses, pointers and indices. Record writes so later reads use the new data.'],
    ['Keep the state','Update only the destination. Follow the paper’s rules for unchanged cells.'],
    ['Compare, branch, output','Use the comparison to select the next PC. For OUT, convert the ASCII code in ACC to a character.']
  ],'With memory[20] = 3, AGAIN: LDD 20, CMP #3, JPN AGAIN, END stops at END. A failed comparison would repeat the same state forever. Predict the effect of replacing LDD 20 with LDM #20.');
  task(6,'parcel-trace','A parcel label printer',4,
    'The keyboard supplies D (ASCII 68). The field at address 80 initially contains 0. Trace the executed addresses, the stored value, and the displayed character. Then predict the display if the input is E (69).',
    ['For D the executed addresses are 0, 1, 2, 3, 5, 6.','STO saves 68 at address 80.','D is displayed because the jump skips ADD #1.','For E, comparison is false. ADD #1 changes 69 to 70, so F is displayed.'],
    'D follows 0, 1, 2, 3, 5, 6. Memory[80] = 68. OUT displays D. With E, address 4 also runs, so OUT displays F.',
    '<pre class="asm-prompt-code">0  IN           4  ADD #1\n1  STO 80       5  OUT\n2  CMP #68      6  END\n3  JPE 5</pre>');
  window.AssemblySlides=slides;
})();
