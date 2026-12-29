function registerControl(S9,section9Models) {
  'use strict';
  const {walk,pick,code,table,split,tag,lead,ask,note,hit,esc} = S9;
  const M = section9Models;
  const page = (id,title,labels,draw) => walk('s9-u'+id,title,labels,
    (n,s={})=>'<div class="c9">'+draw(n,s)+'</div>');
  const options = list => Object.fromEntries(list.map(x=>[String(x),String(x)]));
  const truth = b => b?'TRUE':'FALSE';
  const row = (...parts) => '<div class="c9-row">'+parts.join('')+'</div>';
  const pending = '<span class="c9-wait">—</span>';
  const reveal = (n,i,value) => n<i?pending:hit(value,n===i);
  const screen = values => '<div class="c9-screen"><b>Output</b><samp>'+values.map(esc).join('<br>')+'</samp></div>';

  // All connections terminate on the boundary of a symbol. A highlighted
  // arrow identifies the selected branch, including the loop back edge.
  const chart = (id,w,h,caption,body) => '<svg class="c9-flow" role="img" aria-label="'+esc(caption)+
    '" viewBox="0 0 '+w+' '+h+'"><defs>'+['base','taken'].map(kind=>
    '<marker id="c9-'+id+'-'+kind+'" markerWidth="5" markerHeight="5" refX="5" refY="2.5" orient="auto">'+
    '<path d="M0 0L5 2.5L0 5Z" fill="'+(kind==='taken'?'#a44824':'#396357')+'"/></marker>').join('')+'</defs>'+body+'</svg>';
  const wire = (id,path,active=false) => '<path class="c9-wire'+(active?' c9-lit':'')+'" marker-end="url(#c9-'+id+
    (active?'-taken':'-base')+')" d="M'+path+'"/>';
  const text = (x,y,t) => '<text x="'+x+'" y="'+(y+6)+'">'+esc(t)+'</text>';
  function symbol(kind,x,y,w,label,on=false){
    const r=w/2;
    const shape=kind==='test'?'M0 -36L'+r+' 0L0 36L-'+r+' 0Z':
      kind==='io'?'M'+(-r+13)+' -18H'+r+'L'+(r-13)+' 18H-'+r+'Z':null;
    return '<g class="c9-node c9-'+kind+(on?' c9-on':'')+'" transform="translate('+x+' '+y+')">'+
      (shape?'<path d="'+shape+'"/>':'<rect x="-'+r+'" y="-17" width="'+w+'" height="34" rx="'+(kind==='end'?17:0)+'"/>')+
      text(0,0,label)+'</g>';
  }

  page('07','Flowchart symbols',['Sketch','Mark limits','Read and write','Test','Compare shapes'],n=>{
    const shapes = [
      ['Start and finish','Terminator',symbol('end',132,24,142,'START',n===1)],
      ['Read or display','Parallelogram',symbol('io',132,24,250,'INPUT Temperature',n===2)],
      ['Choose one exit','Diamond',symbol('test',132,41,256,'Temperature < 0',n===3)],
      ['Calculate and store','Rectangle',symbol('op',132,24,238,'Cm ← Metres * 100',n===4)],
      ['Follow the path','Flow line',wire('sym4','40 23H225',n===4)]
    ];
    return split(lead('A sensor reads a temperature in °C. Display “Frost” below zero and “Clear” otherwise.')+
      ask(['Which action needs two exits? Predict first, then sketch each symbol as it appears.',
        'Use the same rounded shape for END. Where does the first arrow lead?',
        'Both INPUT and OUTPUT move data across the program boundary. Which action chooses a path?',
        'Give the diamond two labelled exits, Yes and No. Do we need to calculate a new temperature?',
        'The earlier metres conversion needs a rectangle. The sensor only reads, tests and displays.'][n])+
      note('In a flowchart, each symbol shows an action. Follow the arrowhead to the next action.'),
      '<div class="c9-symbols">'+shapes.map(([action,name,node],i)=>{
        const show=n>i||n===4;
        return '<div>'+(show?chart('sym'+i,264,i===2?82:48,name,node):'<b>?</b>')+
          '<div>'+action+(show?'<strong>'+name+'</strong>':'')+'</div></div>';
      }).join('')+'</div>');
  });

  page('07--part2','Flowchart decisions · the zero boundary',['Predict','Input','Test','Follow branch','Finish'],(n,s)=>{
    const v=Number(s.temp??0), cold=v<0, out=cold?'Frost':'Clear';
    const arrow=(d,yes)=>wire('cold',d,yes);
    const graph=chart('cold',428,337,'Temperature below zero selects Frost. Otherwise select Clear. Both branches end.',
      symbol('end',214,20,123,'START',n===0)+arrow('214 37V57',n>=1)+
      symbol('io',214,75,234,'INPUT Temperature',n===1)+arrow('214 93V121',n>=2)+
      symbol('test',214,157,268,'Temperature < 0',n===2)+
      text(48,142,'Yes')+arrow('80 157H46V202H106V222',n>=3&&cold)+
      text(380,142,'No')+arrow('348 157H382V202H322V222',n>=3&&!cold)+
      symbol('io',106,240,202,'OUTPUT "Frost"',n===3&&cold)+
      symbol('io',322,240,202,'OUTPUT "Clear"',n===3&&!cold)+
      arrow('106 258V314H153',n===4&&cold)+arrow('322 258V314H275',n===4&&!cold)+
      symbol('end',214,314,122,'END',n===4));
    return split(graph,pick('temp',String(v),{'-1':'−1',0:'0',1:'+1'},'Sensor °C')+
      code('INPUT Temperature\nIF Temperature < 0 THEN\n    OUTPUT "Frost"\nELSE\n    OUTPUT "Clear"\nENDIF',
        [[],0,1,cold?2:4,5][n])+
      screen(n>=3?[out]:[])+
      ask(['Predict one message. Does the comparison include zero?',
        'Temperature now holds '+v+'. Is '+v+' less than zero?',
        v+' < 0 is '+truth(cold)+'. Which exit should you take?',
        'Only the '+(cold?'Yes':'No')+' branch runs. Trace its arrow to END.',
        'Check both sides. −1 gives Frost. Zero gives Clear because the test is strictly below zero.'][n]));
  });

  // Each column represents one possible integer, so an overlap can be read
  // directly without treating OR as a second spelling of AND.
  page('08','Compound conditions · AND, OR and NOT',['Predict','Lower limit','Upper limit','Find overlap','Find outside'],(n,s)=>{
    const q=Number(s.q??8), numbers=Array.from({length:10},(_,i)=>i);
    const bands=[['Quantity',()=>true],['Q >= 1',x=>x>=1],['Q <= 8',x=>x<=8],
      ['Fits',x=>x>=1&&x<=8],['Reject',x=>x<1||x>8]];
    return row(pick('q',String(q),options([0,1,8,9]),'Quantity'),note('The desk has 8 places. Accept 1 to 8 tickets, including both limits.'))+
      '<div class="c9-scale">'+bands.map(([name,test],i)=>'<div><strong>'+esc(name)+'</strong>'+
        numbers.map(x=>'<b class="'+(x===q?'c9-selected ':'')+(i&&n>=i&&test(x)?'c9-true':'')+'">'+
          (!i?x:n<i?'·':test(x)?'✓':'×')+'</b>').join('')+'</div>').join('')+'</div>'+
      split(code('Fits ← (Q >= 1) AND (Q <= 8)\nReject ← (Q < 1) OR (Q > 8)',n>=4?1:n===3?0:[]),
        note('Q means Quantity. ✓ means TRUE. AND needs both tests. OR needs at least one. NOT reverses a result.'))+
      ask(['Predict Fits for '+q+'. Which rows must both show ✓?',
        q+' >= 1 is '+truth(q>=1)+'. Now check the upper limit.',
        q+' <= 8 is '+truth(q<=8)+'. Find every column with two ticks.',
        'Fits = '+truth(q>=1&&q<=8)+'. Which requests fail at least one limit?',
        'Reject = '+truth(q<1||q>8)+'. Reject is NOT Fits. The outcomes are opposite in every column.'][n]);
  });

  page('08--experiment','Compound conditions · testing the limits',['Predict','Compare lower','Compare upper','Combine','Check rule'],(n,s)=>{
    const q=Number(s.q??0), places=Number(s.places??8), inclusive=s.op!=='strict';
    const runs=['AND','OR','NOT'].map(operator=>M.condition({quantity:q,places,operator,inclusive}));
    const [a,b]=runs[0].frames;
    const lower=a.variables.Lower, upper=b.variables.Upper;
    const end=inclusive?'<=':'<';
    return row(pick('q',String(q),options([0,1,3,4,8,9]),'Tickets'),pick('places',String(places),options([3,8]),'Places left'),
      pick('op',s.op||'inc',{inc:'≤',strict:'<'},'Upper test'))+
      lead('The rule stays fixed. A request fits from 1 up to the last available place. Compare three expressions for the same input.')+
      split(code('A ← Quantity >= 1\nB ← Quantity '+end+' PlacesLeft',n===1?0:n===2?1:[])+
        row(tag('A'),reveal(n,1,q+' ≥ 1 is '+truth(lower)),tag('B'),reveal(n,2,q+(inclusive?' ≤ ':' < ')+places+' is '+truth(upper))),
        table(['Expression','Target','Result','Required'],runs.map((r,i)=>[
          ['A AND B','A OR B','NOT (A AND B)'][i],r.target,reveal(n,3,truth(r.result)),
          n<4?pending:hit(truth(r.correct),r.result!==r.correct)
        ])))+
      ask(n<3?'Predict which expressions match their targets. Try zero, then exact capacity with each upper test.':
        n===3?'NOT applies to the whole AND condition. Its target is Reject. Check each result against the desk rule.':
        q===places&&!inclusive?'The strict upper test excludes the last valid request. Include equality when testing the upper limit.':
        'A mismatch is a counterexample. OR admits zero when the upper test passes. One correct example cannot prove a rule.');
  });

  const riderLabel = {stop:'Stop',adult:'Adult',solo:'Solo'};
  function gate(r,n){
    const second=r.route!=='stop', passed=n>=2&&second;
    const arrow=(d,on)=>wire('gate',d,on);
    return chart('gate',472,330,'Ride decision extract. Only the first Yes reaches the second test.',
      symbol('io',237,22,193,'INPUT Height',n===0)+arrow('237 40V63',n>=1)+
      symbol('test',237,99,225,'Height >= '+r.first,n===1)+
      arrow('124.5 99H88V132',n>=2&&!second)+text(99,85,'No')+
      symbol('io',88,150,172,'OUTPUT "Stop"',n>=2&&!second)+
      arrow('237 135V171',passed)+text(262,151,'Yes')+
      symbol('test',237,207,219,'Height >= '+r.second,passed&&n===2)+
      arrow('346.5 207H378V289',n>=3&&r.route==='adult')+text(368,191,'No')+
      arrow('237 243V264H184V289',n>=3&&r.route==='solo')+text(265,257,'Yes')+
      symbol('io',184,307,179,'OUTPUT "Solo"',n>=3&&r.route==='solo')+
      symbol('io',378,307,185,'OUTPUT "Adult"',n>=3&&r.route==='adult'));
  }
  page('08--gates','Decision order · height limits',['Predict','First test','Follow exit','Check message','Swap tests','First test','Follow exit','Check repair'],(n,s)=>{
    const h=Number(s.cm??120), changed=n>=4, k=n%4, trial=M.rider(h,changed);
    const before=M.rider(h),fixed=M.rider(h,true);
    const band=x=>x<100?'Stop':x<140?'Adult':'Solo';
    const path=k===0?'Predict the message for '+h+' cm. Will the second test run?':
      k===1?h+' ≥ '+trial.first+' is '+truth(h>=trial.first)+'. Follow that exit.':
      k===2?trial.route==='stop'?'The first No bypasses the second test.':h+' ≥ '+trial.second+' is '+truth(h>=trial.second)+'. Which message follows?':
      changed?'Which condition made the middle range unreachable? Check both limits.':
      'Every height reaching the second test is already at least 140. Its No exit is impossible. How could you restore Adult?';
    return split(gate(trial,k),
        pick('cm',String(h),options([99,100,120,139,140]),'cm',changed?4:0)+
      note('Whole centimetres only. Stop below 100. Ride with an adult from 100 to 139. Ride alone from 140.')+
      row('<button data-go="0" aria-pressed="'+!changed+'">Original</button>',
        '<button data-go="4" aria-pressed="'+changed+'">Swap tests</button>')+
      table(['cm','Required','Original','Swapped'],(n===7?[99,100,...(h===120?[120]:[]),139,140]:[h]).map(x=>[
        hit(x,x===h),band(x),n<3?pending:riderLabel[x===h?before.route:M.rider(x).route],
        n<7?pending:riderLabel[x===h?fixed.route:M.rider(x,true).route]
      ]))+ask(path));
  });

  // Project only the executed prefix of the lab's immutable record.
  const actions = {startCount:'Set Matches',init:'Set Total',test:'Check limit',input:'Read',add:'Add value',
    next:'Advance',positive:'Test sign',match:'Count one',endif:'Rejoin',output:'Output',read:'Read again',
    end:'Go back',repeat:'Enter loop',prompt:'Prompt'};
  const labels = run => ['Predict',...run.frames.map(f=>f.node==='test'&&run.variant==='repeat'?'Test exit':
    f.node==='test'&&run.variant==='while'?'Test quantity':actions[f.node])];
  const current = (run,n) => run.frames[n-1]||{variables:run.initial,output:[]};
  const listing = (run,n) => code(run.code.map(l=>l.text).join('\n'),
    n?[run.code.findIndex(l=>l.id===current(run,n).node)]:[]);
  const tape = (values,read) => '<div class="c9-tape"><b>Input</b>'+values.map((v,i)=>
    '<span class="'+(i===read-1?'c9-now':i<read?'c9-past':'')+'">'+v+'</span>').join('')+'</div>';
  const memory = (run,n) => {
    const now=current(run,n).variables, old=current(run,n-1).variables;
    return '<dl class="c9-memory">'+Object.entries(now).map(([key,v])=>'<div><dt>'+key+'</dt><dd>'+
      (v==null?pending:hit(v,v!==old[key]))+'</dd></div>').join('')+'</dl>';
  };
  function counted(n,s,conditional){
    const values=(s.values||(conditional?'2,-1,3':'2,1,3,2')).split(',').map(Number);
    const run=M.loop({values,variant:conditional?'conditional':'for'});
    const frame=current(run,n), seen=run.frames.slice(0,n);
    const reads=seen.filter(f=>f.node==='input').length;
    const intro=conditional?'Read three integers. Zero and negatives are allowed. Count positive entries in Matches and add their values to Total.':
      'Iteration repeats instructions. Use a count-controlled FOR for four orders. Index runs from 1 to 4 inclusive. NEXT advances it.';
    const body=values.map((v,i)=>{
      const pass=seen.filter(f=>f.variables.Index===i+1);
      const find=id=>pass.find(f=>f.node===id);
      const read=find('input'), test=find('positive'), result=find('add');
      const skipped=test&&v<=0;
      const sum=result?result.variables.Total:skipped?test.variables.Total:null;
      const line=[hit(i+1,frame.variables.Index===i+1),read?v:pending];
      if(conditional) line.push(test?truth(v>0):pending,skipped?test.variables.Matches:find('match')?.variables.Matches??pending);
      line.push(result?(sum-v)+' + '+v+' = '+sum:skipped?sum+' kept':pending);
      return line;
    });
    return row(pick('values',values.join(','),conditional?{'2,-1,3':'2, −1, 3','1,0,4':'1, 0, 4'}:
      {'2,1,3,2':'2, 1, 3, 2','4,2,1,2':'4, 2, 1, 2'},conditional?'Integers':'Orders'),tape(values,reads))+
      split(listing(run,n),memory(run,n)+
        table(conditional?['Index','Input','> 0','Matches','Total']:['Index','Input','New total'],body)+screen(frame.output))+
      ask(!n?intro:frame.node==='output'?(conditional?
        'Matches counts positive entries. Total sums their values. Only Total is displayed. A positive input triggers both assignments. Otherwise neither value changes.':
        'Four inputs, one output. Read the old Total, add Quantity, then replace Total on each pass.'):
        esc(frame.explanation));
  }
  page('10','FOR loops · running totals',labels(M.loop({values:[2,1,3,2]})),(n,s)=>counted(n,s,false));

  // Align each pair by the same input. The reset is a separate operation
  // before the input, so the learner can see exactly which sum is lost.
  const compareLabels=['Predict','Initialise',...[1,2,3,4].flatMap(()=>['Enter pass','Read','Add']), 'Output'];
  page('10--experiment','Initialising a running total',compareLabels,(n,s)=>{
    const values=(s.values||'2,1,3,2').split(',').map(Number);
    const read=Math.floor(n/3);
    const added=Math.max(0,Math.floor((n-1)/3));
    const pass=Math.min(4,Math.floor((n+1)/3));
    const lane=inside=>{
      const run=M.loop({values,resetInside:inside});
      // Keep the two programs in step by operation, leaving the method
      // without a reset on its FOR line as the other method resets.
      const lines=run.code.map(l=>l.text).join('\n');
      const active=n===0?[]:n===1?inside?[]:0:n===14?5:n%3===2?inside?[0,1]:1:n%3===0?2:3;
      const sums=run.frames.filter(f=>f.node==='add').map(f=>f.variables.Total);
      const resetBeforeAdd=inside&&n<14&&(n%3===2||n%3===0);
      const value=!n||inside&&n===1?pending:resetBeforeAdd?0:(sums[added-1]??0);
      return tag(inside?'Reset on every pass':'Initialise once')+code(lines,active)+
        '<div class="c9-line">'+values.map((v,i)=>'<span>'+(i<added?sums[i]:pending)+'</span>').join('')+'</div>'+
        row('<b>Total = '+value+'</b>',n===14?'Output = '+run.total:'');
    };
    return row(pick('values',values.join(','),{'2,1,3,2':'2, 1, 3, 2','1,1,1,1':'1, 1, 1, 1'},'Orders'),
        tape(values,read),note('Compare totals after each addition.'))+
      split(lane(false),lane(true))+
      ask(n===0?'Move only the initialisation. Which orders will still contribute to the final display?':
        n===1?'Only the first program initialises Total before the loop.':
        n===14?'Each reads four values and displays once. Resetting inside FOR leaves only the last order.':
        n%3===2?'Pass '+pass+'. The second program clears Total before reading. '+(pass===1?'What will happen on the next pass?':'Which value has it lost?'):
        n%3===0?'Both read '+values[pass-1]+'. Add it to the Total in each program.':
        'The same input was added on each side. Compare the two running totals before the next step.');
  });

  page('11--experiment','Counting and totalling positive inputs',
    labels(M.loop({values:[2,-1,3],variant:'conditional'})),(n,s)=>counted(n,s,true));

  const pool = ['DECLARE I, Size, Total : INTEGER','Total ← 0','FOR I ← 1 TO 4',
    '    OUTPUT "Enter group size"','    INPUT Size','    IF Size >= 4 THEN',
    '        Total ← Total + Size','    ENDIF','NEXT I','OUTPUT Total'];
  const brief='A pool records four group sizes. Prompt for each integer. Only groups of at least four use the large changing room. Display the total number of people using that room.';
  page('10--accumulate','Selection inside a FOR loop',['Read','Plan','Build loop','Write on paper','Test','Add size',
    'Group 1','Group 2','Group 3','Group 4','Display'],(n,s)=>{
    const values=(s.sizes||'3,4,6,1').split(',').map(Number);
    const symbols='<div class="c9-groups">'+values.map((v,i)=>'<div><b>'+v+'</b>'+
      '<span class="'+(i<n-5?(v>=4?'c9-in':'c9-out'):'')+'">'+
      '<i></i>'.repeat(v)+'</span></div>').join('')+'</div>';
    const plan=lead(brief)+symbols;
    if(n<2) return plan+ask(n?'Write a loop skeleton. Where will you prompt, read and display the final answer?':
      'Underline the unit of the answer. Should a group of three change it? What about exactly four?')+
      (n?note('Four groups require four inputs. “At least” includes four. The answer counts people, so each accepted group contributes its size.'):'');
    const lines=pool.slice();
    if(n===2) lines.splice(5,3,'    // Which groups change Total?');
    else if(n<5){
      if(n===3) lines[5]='    _____________________';
      lines[6]='        ____________________';
    }
    let total=0;
    const history=values.map((v,i)=>{
      const done=n>=i+6;
      if(done&&v>=4) total+=v;
      return [hit(i+1,n===i+6),v,done?truth(v>=4):pending,done?total:pending];
    });
    const text=n===2?'The // comment marks a gap. Skip it when tracing. A prompt is an OUTPUT asking the user to enter a value.':
      n===3?'On paper, write the IF line and the update. For a group of four, how much must Total increase?':
      n===4?'The test runs for every input and includes four. Complete the assignment before going on.':
      n===5?'Adding one counts groups. Adding Size counts people. Trace each group, then try four twos.':
      n<10?'Each step traces one whole group. What should the next row or final output show?':
      'Four prompts and one final output of '+total+'. Programming constructs control the order of steps. Sequence runs in order, selection chooses with IF and iteration repeats with FOR.';
    const active=n<5?n===2?[1,2,3,4,6,7]:[5,6]:n===5?[5,6,7]:n===10?9:
      [2,3,4,5,...(values[n-6]>=4?[6]:[]),7,8];
    return split(code(lines.join('\n'),active),n<6?lead(brief)+symbols+ask(text):
      pick('sizes',values.join(','),{'3,4,6,1':'3, 4, 6, 1','2,2,2,2':'2, 2, 2, 2'},'Groups',5)+
      table(['I','Size','Size ≥ 4','Total'],history)+ask(text));
  });

  const whileRun = values => M.loop({variant:'while',values});
  function whileChart(run,n){
    const {node,variables:v}=current(run,n), test=node==='test';
    const arrow=(d,active)=>wire('while',d,active);
    return chart('while',480,392,'WHILE tests Quantity before adding. The body reads another quantity before returning to the test.',
      symbol('end',148,21,112,'START',n===0)+arrow('148 38V57',node==='init')+
      symbol('op',148,74,168,'Total ← 0',node==='init')+arrow('148 91V111',node==='input')+
      symbol('io',148,129,216,'INPUT Quantity',node==='input')+arrow('148 147V175',node==='test'&&n===3)+
      symbol('test',148,211,235,'Quantity > 0',test)+
      arrow('148 247V282',node==='add')+text(174,264,'Yes')+
      symbol('op',148,299,246,'Total ← Total + Quantity',node==='add')+
      arrow('148 316V345',node==='read')+symbol('io',148,363,218,'INPUT Quantity',node==='read')+
      arrow('45.5 363H8V211H30.5',node==='end'||test&&n>3)+
      arrow('265.5 211H380V281',node==='output')+text(300,194,'No')+
      symbol('io',380,299,183,'OUTPUT Total',node==='output')+
      arrow('380 317V346',node==='output')+symbol('end',380,363,116,'END',node==='output')+
      (test?text(380,164,truth(v.Quantity>0)):''));
  }
  const wLabels=labels(whileRun([2,1,0]));
  page('12','WHILE · test before adding',wLabels,(n,s)=>{
    const values=(s.values||'2,1,0').split(',').map(Number), run=whileRun(values);
    const frame=current(run,n);
    return split(whileChart(run,n),
      pick('values',values.join(','),{'2,1,0':'2, 1, 0','4,3,0':'4, 3, 0'},'Input')+
      note('Read non-negative orders. Zero is a sentinel, a signal that ends input. WHILE enters the body only for TRUE.')+
      listing(run,n)+memory(run,n)+screen(frame.output)+
      ask(n?esc(frame.explanation):'Will zero ever reach the addition?'));
  });

  function sideBySide(runs,n,names,columns,fields){
    return table(['Run',...columns],runs.map((run,i)=>{
      const prefix=run.frames.slice(0,n);
      const last=prefix.at(-1);
      return [names[i],...fields(prefix,last,run).map(v=>v??pending)];
    }));
  }
  page('12--experiment','WHILE · a sentinel as the first input',wLabels,(n,s)=>{
    const values=(s.values||'2,1,0').split(',').map(Number);
    const runs=[whileRun(values),whileRun([0])];
    const tally=(prefix,id)=>prefix.filter(f=>f.node===id).length;
    const short=runs[1].frames.length;
    return row(pick('values',values.join(','),{'2,1,0':'2, 1, 0','5,2,0':'5, 2, 0'},'Run A'),
      tag('Run B · 0 only'),note('One statement per run at each step. A finished run stays still.'))+
      split(tag('Run A · WHILE')+listing(runs[0],n),
        tag('Current statement')+table(['Run','Line','Quantity','Total','Output'],runs.map((r,i)=>{
          const f=current(r,Math.min(n,r.frames.length));
          const line=n?r.code.findIndex(l=>l.id===f.node)+1:pending;
          return [i?'B':'A',n>r.frames.length?'Done':line,f.variables.Quantity??pending,f.variables.Total??pending,f.output[0]??pending];
        }))+
        tag('Execution counts')+
        sideBySide(runs,n,['A','B'],['First INPUT','Inner INPUT','Adds'],p=>[tally(p,'input'),tally(p,'read'),tally(p,'add')]))+
      ask(n===0?'Where does the first test get a value? How many additions will each run make?':
        n===12?'The first INPUT supplies the first test. The inner INPUT replaces each positive quantity. Without it the same order would be added forever.':
        n>=short?'Run B has finished with zero additions. Follow the line in A. Which input statement can it reach now?':
        'Follow the highlighted line in A and the line numbers in both rows. What happens on FALSE?');
  });

  // This short validation example deliberately leaves out the prompt.
  // The next experiment restores it and records every prompt in the output.
  page('12--part3','REPEAT · test after reading',['Predict','Read','Test','Read again','Test','Read again','Test','Display'],(n,s)=>{
    const values=(s.values||'0,-2,3').split(',').map(Number);
    const i=Math.min(2,Math.floor((n-1)/2)), v=values[i];
    const read=n%2===1&&n<7, test=n>0&&n%2===0;
    const chartBody=symbol('end',203,23,120,'START',!n)+wire('repeat','203 40V68',n===1)+
      symbol('io',203,86,219,'INPUT Quantity',read)+wire('repeat','203 104V141',test)+
      symbol('test',203,177,257,'Quantity > 0',test)+
      wire('repeat','74.5 177H24V86H100',n===3||n===5)+text(46,159,'No')+
      wire('repeat','203 213V249',n===7)+text(229,231,'Yes')+
      symbol('io',203,267,222,'OUTPUT Quantity',n===7)+wire('repeat','203 285V311',n===7)+
      symbol('end',203,328,120,'END',n===7);
    return split(chart('repeat',390,353,'Read a quantity before every test. The No path returns to INPUT.',chartBody),
      pick('values',values.join(','),{'0,-2,3':'0, −2, 3','-1,0,4':'−1, 0, 4'},'Attempts')+
      note('New task. Get one positive quantity. Zero is now invalid. REPEAT runs the body at least once. UNTIL stops on TRUE.')+
      code('REPEAT\n    INPUT Quantity\nUNTIL Quantity > 0\nOUTPUT Quantity',!n?[]:read?1:test?2:3)+
      table(['Try','Input','Exit test','Action'],values.map((x,j)=>[j+1,
        reveal(n,2*j+1,x),reveal(n,2*j+2,truth(x>0)),n<2*j+2?pending:x>0?'Exit':'Retry']))+
      ask(!n?'Predict the first test. Where does its No arrow go?':
        n===7?'The program displays '+v+' once. The test follows the input.':
        read?'Now test '+v+' > 0. Which exit will be taken?':
        v>0?'TRUE ends the loop. What is displayed?':'FALSE returns to INPUT. Read a new value.'));
  });

  const validate=(values,reversed=false)=>M.loop({variant:'repeat',mode:'positive',values,reversed});
  const tries=[0,-2,3];
  const retryLabels=labels(validate(tries));
  page('13--experiment','REPEAT · the stopping condition',retryLabels,(n,s)=>{
    const reverse=s.compare==='reverse';
    const runs=[validate(tries),reverse?validate(tries,true):validate([3])];
    const spoken=r=>r.frames.slice(0,n).filter(f=>f.node==='prompt').length;
    const stage=sideBySide(runs,n,['A','B'],['Line','Reads','Value','Test','Last value out'],(prefix,f,run)=>{
      const reads=prefix.filter(step=>step.node==='input').length;
      const lastTest=prefix.findLastIndex(step=>step.node==='test');
      const test=lastTest>=0&&lastTest>=prefix.findLastIndex(step=>step.node==='input')?
        truth(run===runs[1]&&reverse?f.variables.Quantity<=0:f.variables.Quantity>0):pending;
      return [f?n>run.frames.length?'Done':run.code.findIndex(l=>l.id===f.node)+1:pending,
        reads,f?.variables.Quantity,test,f?.node==='output'?f.output.at(-1):pending];
    });
    return row(pick('compare',s.compare||'input',{input:'3 alone',reverse:'Reverse test'},'Run B'),
      note('A uses 0, −2, 3. B '+(reverse?'uses the same inputs with UNTIL Quantity <= 0.':'starts with 3 and uses the same test.')))+
      split(tag('Run A · prompt at every attempt')+listing(runs[0],n)+
          note('Run B changes only '+(reverse?'line 4 to UNTIL Quantity <= 0.':'the input list. The exit condition stays the same.')),
        tag('One statement per run')+stage+
          note('Prompts displayed so far · A '+spoken(runs[0])+' · B '+spoken(runs[1]))+
          note('The last column records only the numeric OUTPUT on line 5.'))+
      ask(n===0?'Which run will finish first? Predict the number of prompts and the final quantity.':
        n===13?'WHILE checks first and repeats on TRUE. REPEAT checks afterwards and stops on TRUE. To validate with WHILE, what condition means “try again”?':
        n>=5?(reverse?'B stops at zero, an invalid quantity. Changing the test changes what is accepted.':
          'B finishes after one attempt. A keeps asking until a positive value arrives.'):
          'Read the input before testing. Does the condition mean continue or stop?');
  });
}
if(typeof module!=='undefined'&&module.exports)module.exports=registerControl;
else registerControl(window.S9,window.Section9Models);
