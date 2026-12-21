(() => {
  'use strict';
  const slides = [];
  const safe = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const code = text => '<code>' + safe(text) + '</code>';
  const lead = text => '<p class="dv-lead">' + text + '</p>';
  const ask = text => '<p class="dv-ask">' + text + '</p>';
  const panel = (title,html) => '<section class="dv-panel"><h2>' + title + '</h2>' + html + '</section>';
  const pair = (a,b) => '<div class="dv-pair">' + a + b + '</div>';
  const screen = (unit,id,title,visual,summary=false) => slides.push({unit,id,title,visual,summary});
  const table = (head,rows,extra='') => '<table class="dv-table '+extra+'"><thead><tr>' + head.map(t=>'<th scope="col">'+t+'</th>').join('') +
    '</tr></thead><tbody>' + rows.map(row=>'<tr><th scope="row">'+row[0]+'</th>'+row.slice(1).map(t=>'<td>'+t+'</td>').join('')+'</tr>').join('') + '</tbody></table>';
  function program(lines,active=-1,breakAt=-1) {
    return '<ol class="dv-code">' + lines.map((s,i) => '<li class="' + (i+1===active?'dv-active ':'') +
      (i+1===breakAt?'dv-break':'') + '"><span class="dv-line">'+(i+1)+'</span>' + code(s) + '</li>').join('') + '</ol>';
  }
  function experiment(unit,id,title,steps,draw,setting) {
    const slide = {unit,id,title,frames:Array.from({length:steps},()=>({html:''}))};
    if (!setting) {
      slide.frames = slide.frames.map((_,i)=>({html:draw(i)}));
    } else {
      const states = new WeakMap();
      slide.visual = '<label class="dv-setting">' + setting.name + ' <select aria-label="'+setting.name+'">'+
        setting.values.map(n=>'<option value="'+n+'">'+n+'</option>').join('')+'</select></label>';
      slide.mount = (root,state) => {
        const select = root.querySelector('select');
        state.value ??= setting.values[0];
        select.value = String(state.value);
        states.set(root,state);
        select.onchange = () => {
          state.value = Number(select.value);
          root.dispatchEvent(new Event('restart-frames'));
        };
      };
      slide.onFrame = (root,i) => { root.querySelector('.frame').innerHTML = draw(i,states.get(root).value); };
    }
    slides.push(slide);
  }
  function exercise(unit,id,title,marks,prompt,points,sample) {
    slides.push({unit,id,title,task:{marks,prompt,points,sample}});
  }
  const summary = (unit,id,title,visual) => screen(unit,id,title,visual,true);

  screen(4,'why-translators','Why a program needs a translator',
    lead('Three trips cost 2 each. The source file holds instructions a programmer can read. The CPU needs machine code for its instruction set.') +
    '<div class="dv-build"><section><h2>Source editor · fare.c</h2><pre><code>#include &lt;stdio.h&gt;\nint main(void) {\n  int trips = 3;\n  printf("%d\\n", trips * 2);\n}</code></pre>' +
    '<p>When the program runs, printf displays 3 × 2.</p></section>' +
    '<section><h2>Terminal · on the target computer</h2><dl class="dv-transcript"><dt>Build</dt><dd><code>$ cc fare.c -o fare</code></dd>' +
    '<dd>The $ is a prompt. The compiler reads fare.c and builds the executable <code>fare</code>. Nothing prints yet.</dd>' +
    '<dt>Run</dt><dd><code>$ ./fare</code></dd><dd>Start that file. Output: <samp>6</samp></dd></dl></section></div>'+
    ask('Point to the command that translates the program. Which command makes the CPU execute the built program and display its result?'));

  screen(4,'translator-families','Assembler, compiler and interpreter',
    lead('A translator is software. In C, a high-level language, one statement can become several machine instructions. A native executable contains code for its target processor.')+
    table(['Source language','Translator','What reaches the machine?'],[
      ['Assembly language','Assembler','Translates mnemonics and operands into target machine code. A mnemonic is a short name for an instruction.'],
      ['High-level language','Compiler','Translates the whole program before a run. In the native example, the result is a separate executable.'],
      ['High-level language','Interpreter','Translates and executes the next statement reached, then follows the program to its next statement.']
    ])+ask('Two tools can take the same high-level source. Which one lets the user keep a translated executable?'));

  experiment(4,'assembler-mapping','Assembler · from mnemonic to machine code',5,(i,operand)=>{
    const bits=operand.toString(2).padStart(4,'0');
    const cells=[i>=1?'0010':'····',i>=2?bits:'····'];
    return lead('In this teaching CPU, '+code('ADD #n')+' adds the literal number n to its accumulator, a register holding the running result. Each instruction has two four-bit fields.')+
      '<div class="dv-machine">'+panel('Assembly source',code('ADD #'+operand))+
      panel('Opcode | operand','<span class="dv-word">'+cells.join(' │ ')+'</span>')+
      panel('CPU register','<strong class="dv-number">'+(i===4?5+operand:5)+'</strong>')+'</div>'+
      table(['Actions completed','Machine instruction available','CPU instructions executed'],[[String(i),i>=3?code('0010'+bits):'—',i===4?'1':'0']])+
      ask(['Predict the opcode for ADD from the teaching rule ADD → 0010. What value belongs in the other field?',
        'The assembler has looked up ADD. Encode the literal '+operand+' in four binary bits.',
        'Both fields are known. Join them in opcode–operand order.',
        'Translation is complete. Predict the register after executing this instruction once.',
        'Read the register. Change the literal and translate the new instruction.'][i]);
  },{name:'Literal operand',values:[3,1]});

  experiment(4,'compiler-executable','Compiler and interpreter · edit and run',7,(i,later)=>{
    const current=i>=3?later:2, built=i>=5?later:i>=1?2:null;
    const compiledOut=i>=6?later:i>=2?2:'—';
    const interpretedOut=i>=4?later:i>=2?2:'—';
    const action=['Start with one saved source file','Build the native executable','Run both routes','Edit and save the shared source','Run both routes again','Rebuild the native executable','Run both routes again'][i];
    return lead('One step performs the named developer action. Both routes start with the same one-statement program. Output cells retain the last result until another run.')+
      '<div class="dv-console"><span>Saved source</span>'+code('OUTPUT '+current)+'<b>'+action+'</b></div>'+
      table(['Route','File used','Output','Runs'],[
        ['Compiler',built===null?'No build yet':'Executable prints '+built,String(compiledOut),String([0,0,1,1,2,2,3][i])],
        ['Interpreter','Current source',String(interpretedOut),String([0,0,1,1,2,2,3][i])]
      ],'dv-compiler-table')+ask(['What must the compiler produce before its first run?','Did building the file print anything? Predict both first outputs.',
        'Which copy of the instruction will change when the source is edited?','Predict the outputs from the old executable and the edited source.',
        'Which file must change before the compiled route can print '+later+'?','Predict both outputs on the next run.',
        'The native executable now includes the edit. It can be run repeatedly on a compatible target without the original source.'][i]);
  },{name:'Value after editing',values:[4,7]});

  experiment(4,'assignment-reading','Assignment · read, calculate and store',4,i=>
    lead('A variable is a named place for a value. '+code('Total ← Total + 2')+' first reads the right-hand side, then stores the result on the left.')+
    '<div class="dv-machine">'+panel('Value of Total','<strong class="dv-number">'+(i===3?'5':'3')+'</strong>')+
      panel('Read old value',code(i>=1?'3':'—'))+panel('Calculate new value',code(i>=2?'3 + 2 = 5':'—'))+'</div>'+
    ask(['Predict which value the addition will use.','The expression uses the old value. Calculate its result.',
      'The calculation is ready. Which variable will change when the result is stored?','Total now contains 5. Applying the same assignment again would store 7.'][i]));

  function loopTrace(limit,addend) {
    let count=null,total=null,next=1,output='—';
    const log=[{count,total,next,output,done:0,last:'Start'}];
    while(next!==null) {
      const line=next;
      let last='L'+line;
      switch(line) {
        case 1: count=0; next=2; break;
        case 2: total=0; next=3; break;
        case 3: { const again=count<limit; last+=' · '+(again?'true':'false'); next=again?4:7; break; }
        case 4: total+=addend; next=5; break;
        case 5: count++; next=6; break;
        case 6: next=3; break;
        case 7: output=total; next=null; break;
      }
      log.push({count,total,next,output,last,done:log.length});
    }
    return log;
  }
  function interpreterProgram(addend) {
    return ['Count ← 0','Total ← 0','WHILE Count < Limit','  Total ← Total + '+addend,'  Count ← Count + 1','ENDWHILE','OUTPUT Total'];
  }
  screen(4,'reading-a-loop','Interpreter · reading a loop',
    pair(panel('The source',program(interpreterProgram(2))),panel('Follow the next line',
      '<p><b>Count</b> records completed additions. <b>Total</b> holds their sum. <b>Limit</b> is an input set before the run.</p>'+
      '<p>At line 3, test whether Count is smaller than Limit. True enters line 4. False goes straight to line 7.</p>'+
      '<p>Line 6 takes you back to the test. Only line 7 prints a value.</p>'))+
    ask('If Limit is zero, which line follows the first test? If Limit is two, which assignment runs next after the first true test at line 3?'));

  function markedProgram(lines,a,b) {
    return '<ol class="dv-code dv-lanes">'+lines.map((line,index)=>{
      const n=index+1, lanes=(a===n?'A':'')+(b===n?'B':'');
      return '<li'+(lanes?' class="dv-lane-next"':'')+'><span class="dv-line">'+n+'</span><b>'+lanes+'</b>'+code(line)+'</li>';
    }).join('')+'</ol>';
  }

  const traceLength=loopTrace(2,2).length;
  experiment(4,'interpreter-loop','Interpreter · follow the next statement',traceLength,(i,addend)=>{
    const traces=[0,2].map(limit=>loopTrace(limit,addend));
    const a=traces[0][Math.min(i,traces[0].length-1)], b=traces[1][i];
    const result=x=> x===null?'—':String(x);
    return lead('A and B run the same program. Each click executes one statement in each active run. A finished run keeps its readings.')+
      '<div class="dv-trace">'+panel('Source · next in A / B',markedProgram(interpreterProgram(addend),a.next,b.next))+
      '<div>'+table(['At this step','A · Limit 0','B · Limit 2'],[
        ['Last visit',a.last,b.last],['Next line',a.next??'End',b.next??'End'],['Count',result(a.count),result(b.count)],
        ['Total',result(a.total),result(b.total)],['Output',a.output,b.output],['Line visits',a.done,b.done]
      ])+'</div></div>'+
      ask(i===traceLength-1?'Both runs have finished. Why did line 4 run twice on just one side?': 'Read the next line. Predict what changes.');
  },{name:'Amount added each time',values:[2,4]});

  experiment(4,'translator-errors','Compiler and interpreter · reporting errors',7,i=>{
    const rows=[
      ['Source line','Compiler · first build','Interpreter session'],
      ['1  OUTPUT 5',i>=1?'Checked':'Waiting',i>=1?'Printed 5':'Waiting'],
      ['2  Total ← '+(i>=4?'1':'1 +'),i<2?'Waiting':'Missing operand',i<2?'Waiting':i<4?'Stopped here':i===4?'Retry ready':'Stored 1'],
      ['3  OUTPT Total',i<3?'Waiting':'Unknown word',i<6?'Unreached':'Stops here']
    ];
    return lead('Compare the first build with a live interpreter session on the same source. Each of the first three advances examines one source line wherever that route can continue.')+
      table(rows[0],rows.slice(1))+
      '<div class="dv-console"><span>First build</span><b>'+(i<3?'No executable yet':'Failed · 2 errors')+'</b><span>Interpreter output</span>'+code(i>=1?'5':'—')+'</div>'+
      ask(['The first line is valid. Will either tool print 5 during this step?',
        'Line 2 ends in a plus sign. What is missing?','The interpreter has stopped. Can the compiler still report a problem on line 3?',
        'The compiler reported two faulty lines together. Edit line 2 to store 1, leaving the original build report on screen.',
        'The paused interpreter can retry the corrected line. Predict the stored value after that one statement.',
        'Line 2 now works. What happens when execution reaches the misspelt word on line 3?',
        'The interpreter found the second error when it reached line 3. Correct that line before building or continuing.'][i]);
  });

  summary(4,'translator-types-summary','Assembler, compiler and interpreter compared',
    table(['Tool','Input and translation','Result or behaviour'],[
      ['Assembler','Translates an assembly-language program, including mnemonics and operands.','Produces target machine code. Executing that code changes the machine state.'],
      ['Compiler','Translates the whole high-level program before execution.','A successful native build produces an executable that can run without the source. A failed build can report several errors.'],
      ['Interpreter','Translates and executes one high-level statement at a time in program order.','In this model, a reached error stops execution. The interpreter needs the source again for another run.']
    ])+ask('For “describe”, give the input and what the software does with it. “It changes code” leaves both parts unclear.'));

  exercise(4,'transfer-encoded-instruction','A word for a different CPU',4,
    'On a training CPU, SET #n replaces the accumulator value with n. Its 8-bit instruction has opcode 1100 followed by the four-bit unsigned value of n. The programmer writes SET #9. Name the translation software and give the machine word. The accumulator starts at 5. Give its value immediately after translation, then after executing the instruction.',
    ['Assembler.','The machine word is 11001001 (1100 followed by 1001).','After translation the accumulator still contains 5.','After execution the accumulator contains 9.'],
    'The assembler translates SET #9 to 1100 1001. Translating the instruction leaves the accumulator at 5. When the CPU executes that word it replaces 5 with 9.');
  summary(4,'translator-choice-summary','Choosing a compiler or an interpreter',
    table(['Task','Interpreter','Compiler'],[
      ['Edit and test','Test working sections while others are unfinished. Correct one error, resume and see the effect immediately.','Check a complete draft. One fault can cause several later error messages. A large rebuild takes time.'],
      ['Repeat trials','Use the changed source directly with an interpreter.','Repeat tests without translation to save time. Rebuild after an edit.'],
      ['Distribute','Each target needs a compatible interpreter for the source.','Users need neither source nor compiler. Withholding source limits editing. Separate builds for different processors can reach more customers.']
    ])+ask('Which route suits a changing prototype? What would you choose for a stable release? Give a reason.'));
  exercise(4,'transfer-translation','A weather display at two stations',4,
    'A supplier can send either a native executable or high-level source to two weather stations. Both must run the display without receiving the source. Their processors use different instruction sets. Choose a delivery route, explain why one native file may fail, and say what the supplier should do after editing the forecast rule.',
    ['Choose to compile the program at the supplier.','Users can run the executable without the source.','Different instruction sets can require different target builds.','Recompile the edited source for each type of target and send its new executable.'],
    'Compile at the supplier so each station can run an executable without the source. An instruction for one CPU may have a different encoding on the other. Build for each target, and send newly compiled executables after changing the rule.');

  experiment(5,'java-console','Java console · bytecode on two hosts',10,i=>{
    const source=i>=6?9:7, build=i>=7?9:7, installed=i>=8?'v2':'v1';
    const outputA=i>=9?'9':i>=3?'7':'—',outputB=i>=9?'9':i>=5?'7':'—';
    return lead('A developer sends one Java program to kiosks A and B. The compiler targets the Java Virtual Machine (JVM). Bytecode is a set of instructions for the JVM. Each kiosk needs a compatible JVM.')+
      '<div class="dv-console"><span>Developer · Score.java</span>'+code('System.out.println('+source+');')+
        '<span>Compiler output</span>'+code(i>=1?'Score.class · prints '+build:'—')+'</div>'+
      table(['Same class file','Host A · x86 CPU','Host B · ARM CPU'],[
        ['Installed copy',i>=2?'Score.class · '+installed:'—',i>=2?'Score.class · '+installed:'—'],
        ['Host software','Compatible JVM',i>=4?'Compatible JVM':'No JVM'],
        ['Last launch',i<3?'Waiting':i<9?'Ran v1':'Ran v2',i<3?'Waiting':i<5?'Could not start':i<9?'Ran v1':'Ran v2'],
        ['Console output',outputA,outputB]
      ])+ask(['What will the Java compiler produce when it translates Score.java?',
        'The class file contains portable bytecode. Copy the identical file to both computers.',
        'Predict each result when both hosts try to launch their copy.',
        'Host A’s JVM interpreted the bytecode for its CPU. What software does Host B need?',
        'The copy on B still has the same bytes. Predict what happens when B retries.',
        'Which file will change when the author edits the print statement?',
        'The source now says 9. What will the compiler produce if you rebuild it?',
        'The developer has built v2. Both kiosks still have v1. Which files must be replaced?',
        'Both hosts have version 2. Predict their outputs on the next launch.',
        'Both consoles now show 9. Identify the compile, copy and run actions that carried the edit to the users.'][i]);
  });
  summary(5,'java-summary','Partial compilation and interpretation',
    lead('On the development computer, '+code('javac Score.java')+' compiles the source into '+code('Score.class')+'. Copy the resulting bytecode to both hosts.')+
    table(['At launch','Host A','Host B'],[
      ['File copied','Score.class · v2','Score.class · v2'],
      ['Runtime installed','JVM for platform A','JVM for platform B'],
      ['Physical processor','x86 CPU','ARM CPU'],
      ['Console output','9','9']
    ])+ask('A compatible JVM can interpret the same bytecode on each platform. Some JVMs also compile frequently used code for the local CPU at run time. After a source edit, rebuild and distribute the new class file.'));
  exercise(5,'transfer-java','Two timetable terminals',3,
    'Two terminals have compatible JVMs. After a timetable update, one still prints 8 stops and the other prints 10. Each successfully launches Routes.class. The program only prints a fixed number. Identify what to compare on the terminals and explain how to deliver the corrected number to both.',
    ['Compare the actual installed class files or their versions.','Compile the corrected source to make the updated bytecode file.','Install that same class file on both terminals and run it using each compatible JVM.'],
    'Check whether one terminal still has the older Routes.class. Compile the corrected source to bytecode, put the resulting class file on both terminals and run it with each terminal’s JVM.');
  screen(6,'ide-workspace','Integrated Development Environment (IDE)',
    lead('An IDE combines editing, translation and debugging. Bill needs the cost of 3 items at 4 each. The fee of 2 is a separate charge.')+
    '<figure class="dv-ide"><figcaption>Bill project · paused</figcaption><div class="dv-ide-panes">' +
    '<section><h2>Source editor · Bill</h2>'+program(['Fee ← 2','Cost ← Quantity * Fee','OUTPUT Cost'],3)+
    '<p>Line 2 stored Cost. Line 3 has not run.</p></section>' +
    '<section><h2>Debugger · variables</h2>'+table(['Name','Value'],[['Quantity','3'],['Price','4'],['Fee','2'],['Cost','6']])+
    '</section></div><footer><b>Build report</b> · Translation succeeded. No syntax errors.</footer></figure>'+
    ask('The build succeeded. Why is Cost 6? What would Quantity × Price give?'));

  experiment(6,'ide-prompts','Context-sensitive prompts and dynamic syntax checks',4,i=>{
    const names=['Quantity','Price','Fee'];
    const contents=['Cost ← Quantity *','Cost ← Quantity *','Cost ← Quantity * Fee','Cost ← Quantity * Price'][i];
    return lead('The bill should multiply the number of items (Quantity) by the item price (Price). Fee is a separate charge. All three are valid numeric names in this editor.')+
      '<div class="dv-console"><span>Line being typed</span>'+code(contents)+'</div>'+
      pair(panel('Context-sensitive prompt','<p>'+(i===0?'Cursor after the operator.':i===1?'Valid names here: '+names.join(', ')+'.':i===2?'Completion inserted Fee.':'Completion replaced Fee with Price.')+'</p>'),
        panel('Dynamic syntax check','<p>'+(i<2?'<u class="dv-error">Missing value after *</u>':'Valid expression')+'</p>'))+
      ask(['The checker highlights a missing operand as the code is typed. Which names could complete the expression?',
        'A prompt uses the code around the cursor to suggest a completion. Predict whether Fee will satisfy the language rules.',
        'An IDE can flag an undeclared name such as Prise. Fee is declared, so the warning cleared. Is the calculation correct?',
        'Auto-correct may replace a misspelt keyword such as OUPTUT with OUTPUT. It cannot tell that the valid name Fee should be Price.'][i]);
  });
  const plainIf=['IF Qty > 0 THEN','Bill ← Qty * 4','ELSE','Bill ← 0','ENDIF','OUTPUT Bill'];
  const prettyIf=plainIf.map((line,i)=>[1,3].includes(i)?'  '+line:line);
  screen(6,'ide-prettyprint','Prettyprint · see the structure',
    lead('Both editor views contain the same statements in the same order. Compare where each assignment begins.')+
    '<div class="dv-editor-pair">'+panel('As typed',program(plainIf))+
      panel('After prettyprint',program(prettyIf))+'</div>'+
    ask('Prettyprint automatically formats the code. Indentation shows which assignment belongs to each branch. For Qty = 2, both versions print 8.'));
  const fold = {
    unit:6,id:'ide-folding',title:'Expand and collapse code blocks',
    visual:lead('The IF block chooses a bill. Collapse its body, run the code, then expand it and point to the assignment that ran.')+
      '<label class="dv-setting">Quantity <select aria-label="Quantity"><option>0</option><option>3</option></select></label>'+
      '<div class="dv-fold"><details open><summary><code>IF Qty &gt; 0 THEN</code> <small>Show or hide block</small></summary>'+
      '<pre>  Bill ← Qty * 4\nELSE\n  Bill ← 0\nENDIF</pre></details><code>OUTPUT Bill</code></div>'+
      '<div class="dv-console"><button type="button" data-dv-run>Run program</button><span>Console output</span><samp aria-live="polite">—</samp></div>'+
      ask('Collapsing hides source lines in the editor so the surrounding structure is easier to see. Expanding shows them again.'),
    mount(root) {
      const qty=root.querySelector('select'), out=root.querySelector('samp');
      qty.onchange=()=>{out.textContent='—';};
      root.querySelector('[data-dv-run]').onclick=()=>{out.textContent=String(Number(qty.value)*4);};
    }
  };
  slides.push(fold);
  summary(6,'ide-editor-summary','IDE coding, error detection and presentation',
    table(['Facility','Describe its action and purpose'],[
      ['Context-sensitive prompts','Suggest possible completions from the surrounding code. The programmer chooses one.'],
      ['Auto-correct','Replace a recognised spelling error as the user types. Check that the replacement is intended.'],
      ['Dynamic syntax checks','Flag language-rule errors as source is entered. A missing operand can be corrected before running.'],
      ['Prettyprint','Format source for readability. Automatic indentation shows nesting. Colour can highlight keywords.'],
      ['Expand / collapse','Hide the lines inside a block to see the surrounding program. Expand the block to inspect its lines again.']
    ])+ask('For “identify and describe”, pair each name with what the developer sees or does. For a question excluding a named feature, choose another permitted one.'));

  const gate=['IF Age < 12 THEN','Fee ← 2','ELSE','Fee ← 5','ENDIF','OUTPUT Fee'];
  slides.push({
    unit:6,id:'transfer-editor-view',title:'Two views of a ticket rule',
    task:{marks:4,
      prompt:'Name the feature that changes the layout and describe the change. What do both versions print for age 12? Name the separate feature that replaces ESLE with ELSE as you type.',
      questionHtml:'<div class="dv-editor-pair dv-question-code">'+panel('Before',program(gate))+panel('After',program(gate.map((line,i)=>[1,3].includes(i)?'  '+line:line)))+'</div>',
      points:['Prettyprint or automatic formatting.','It indents the assignment belonging to each branch.','Both print 5 because 12 is not less than 12.','Auto-correct replaces the misspelt keyword.'],
      sample:'Prettyprint indents the assignments inside their branches. At age 12 the condition is false, so both versions print 5. Auto-correct fixes the spelling of ELSE.'}
  });

  const debuggerStates=[
    {action:'Ready',next:1,visits:0,report:'Run has not started.'},
    {action:'Set breakpoint',next:1,visits:0,report:'Line 2 is marked.'},
    {action:'Run line 1',next:2,visits:1,cost:0,report:'L1 · Cost unset → 0'},
    {action:'Pause before line 2',next:2,visits:1,cost:0,report:'L1 · Cost unset → 0'},
    {action:'Single step line 2',next:3,visits:2,cost:'fee',report:'L2 · Cost 0 → '},
    {action:'Single step line 3',next:null,visits:3,cost:'fee',output:'fee',report:'L3 · Cost unchanged at '},
    {action:'Edit line 2',next:null,visits:3,cost:'fee',output:'fee',fixed:true,report:'Last run · Cost '},
    {action:'Start a fresh run',next:1,visits:0,fixed:true,report:'New run. Cost unset.'},
    {action:'Run line 1',next:2,visits:1,cost:0,fixed:true,report:'L1 · Cost unset → 0'},
    {action:'Pause before line 2',next:2,visits:1,cost:0,fixed:true,report:'L1 · Cost unset → 0'},
    {action:'Single step line 2',next:3,visits:2,cost:'price',fixed:true,report:'L2 · Cost 0 → '},
    {action:'Single step line 3',next:null,visits:3,cost:'price',output:'price',fixed:true,report:'L3 · Cost unchanged at '}
  ];
  experiment(6,'debugger-workbench','Debugger · break, step and inspect',debuggerStates.length,(i,qty)=>{
    const s=debuggerStates[i],cost={price:qty*4,fee:qty*2,0:0}[s.cost]??'unset';
    const printed=s.output ? cost : '—';
    const report=s.report+(['price','fee'].includes(s.cost)?cost:'');
    const rows=[['Cost',cost],['Qty × Price',qty*4],['Console output',printed],['Lines executed',s.visits]];
    const prompts=['Mark line 2 to stop before the suspect assignment.','Run to the marked line. What will line 1 store?',
      'The next line has a breakpoint. Will it execute before the pause?','Predict Cost after one step. The watch evaluates the intended expression without storing or printing it.',
      'Compare Cost with the watched expression. What will appear if line 3 runs?','The wrong amount reached the console. Which operand caused it?',
      'The edited source now uses Price. Existing output belongs to the previous run. Start a fresh run.','What will Cost hold when this run reaches the breakpoint?',
      'Line 2 is marked again. Read Cost before allowing that line to execute.','Single step line 2. Which value should now equal the watch?',
      'Cost now matches the intended expression. Predict the output after the next step.','Change Quantity to test the same correction with another bill.'];
    return lead('Qty = '+qty+', Price = 4, Fee = 2. Target: Qty × Price.')+
      '<div class="dv-trace '+([3,4,9,10].includes(i)?'dv-paused':'')+'">'+panel('Source · '+s.action,program(['Cost ← 0','Cost ← Qty * '+(s.fixed?'Price':'Fee'),'OUTPUT Cost'],s.next,i>0?2:-1)+
      '<p class="dv-key">'+([3,4,9,10].includes(i)?'Ⅱ Before line '+s.next+' · Cost '+cost:'▶ next line')+' &nbsp; ● breakpoint</p>'+
      '<div class="dv-console dv-report"><span>Report window</span><samp>'+report+'</samp></div>')+
      panel('Variables, watch and output',table(['Inspect','Reading'],rows))+'</div>'+ask(prompts[i]);
  },{name:'Quantity',values:[3,5]});

  summary(6,'debugger-summary','Breakpoints, single stepping and the report window',
    table(['Facility','Action and evidence'],[
      ['Breakpoint','Mark a particular line to pause the run there. Inspect the current values before executing that line.'],
      ['Single stepping','Execute one statement at a time, pausing after each to check its effect and locate the first wrong value.'],
      ['Variables and expressions','Watch the stored value of a named variable or evaluate an expression using current values. Compare the actual value with the intended calculation.'],
      ['Report window','Displays variable values as execution proceeds so a developer can see what changes after a line. The console shows the program’s own output.']
    ])+ask('For an investigation, specify where to pause, which line to step and what to inspect. “Use the debugger” leaves the investigation unspecified.'));
  exercise(6,'transfer-debugging','A parcel counter',4,
    'A counter should add Weight to Load. The console is empty when the debugger pauses before “Load ← Load + Count”. Load = 6, Count = 2 and Weight = 5. The next line is OUTPUT Load. State the watched value of Load + Weight before the assignment, the value of Load after one step and what the program has printed by then. Give the correction.',
    ['Before the assignment the watched expression is 11.','One step runs the faulty assignment, so Load becomes 8.','The output line has not run, so nothing has printed.','Use Weight in place of Count.'],
    'The watch reads 11 before the assignment. One step stores 8 in Load. Nothing has been printed because execution pauses before OUTPUT. Replace Count with Weight in the assignment.');
  window.DevelopmentSlides=slides;
})();
