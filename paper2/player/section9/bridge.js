function registerBridge(S9) {
  const {walk,pick,code,table,split,tag,ask,note,hit} = S9;
  // Coordinates keep all branch labels outside the decision symbols.
  function chart(name,width,height,description,lit,edges,draw) {
    const active=k=>lit.includes(k)?' on':'';
    let svg=`<svg viewBox="0 0 ${width} ${height}" class="b9-chart" role="img" aria-label="${description}">
      <defs>${['base','path'].map((k,i)=>`<marker id="${name}-${k}" viewBox="0 0 10 8" refX="9" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 4L0 8Z" fill="${i?'#a44824':'#57766e'}"/></marker>`).join('')}</defs>`;
    function path(key,d,label='',x=0,y=0) {
      const hot=edges.includes(key);
      svg+=`<path d="${d}" class="wire${hot?' on':''}" marker-end="url(#${name}-${hot?'path':'base'})"/>`;
      if(label)svg+=`<text class="route${hot?' on':''}" x="${x}" y="${y}">${label}</text>`;
    }
    function node(k,type,x,y,w,t) {
      const r=w/2;
      const shape=type==='test'?`<path d="M${x} ${y-30}l${r} 30 -${r} 30 -${r} -30Z"/>`:
        type==='io'?`<path d="M${x-r+7} ${y-17}h${w}l-14 34h-${w}Z"/>`:
        `<rect x="${x-r}" y="${y-17}" width="${w}" height="34" rx="${type==='end'?17:0}"/>`;
      svg+=`<g class="symbol${active(k)}">${shape}<text x="${x}" y="${y+6}">${t}</text></g>`;
    }
    draw(path,node);
    return svg+'</svg>';
  }
  function forChart(id,n) {
    const nodes=[['set'],['test','read'],['add'],['inc'],['test','print','end']];
    return chart(id,456,382,'Start at zero with I = 1. While I is at most 3, read Q, add it and advance I. Otherwise display Total and end.',nodes[n],[['first'],['try','yes'],['sum'],['next','back'],['no','out']][n],(p,f)=>{
      p('first','M156 37V58');p('try','M156 92V116');
      p('yes','M156 176V207','Yes',180,196);
      p('sum','M156 241V266');p('next','M156 300V330');
      p('back','M88 347H23V146H80');
      p('no','M232 146H363V207','No',266,136);p('out','M363 241V266');
      f('start','end',156,20,98,'START');f('set','op',156,75,196,'Total ← 0,  I ← 1');
      f('test','test',156,146,152,'I ≤ 3');f('read','io',156,224,134,'INPUT Q');
      f('add','op',156,283,192,'Total ← Total + Q');f('inc','op',156,347,136,'I ← I + 1');
      f('print','io',363,224,156,'OUTPUT Total');f('end','end',363,283,94,'END');
    });
  }
  const forCode='Total ← 0\nFOR I ← 1 TO 3\n    INPUT Q\n    Total ← Total + Q\nNEXT I\nOUTPUT Total';
  const whileCode='Total ← 0\nI ← 1\nWHILE I <= 3\n    INPUT Q\n    Total ← Total + Q\n    I ← I + 1\nENDWHILE\nOUTPUT Total';
  walk('s9-u14','Structured English, flowcharts and pseudocode',['Initialise','Enter','Accumulate','Advance','Exit'],n=>{
    const words=['Start the total at zero.','For each of three quantities, read its value.','Add it to the running total.','Move on to the next position.','After the third addition, display the total once.'];
    const clue=['FOR sets I to 1. Where is that assignment in the chart?','The upper bound is inclusive. I = 3 still takes the Yes branch.','The old Total is needed on the right of the assignment.','NEXT I includes the increment and a return to the test.','At I = 4 the test fails. No fourth input is read.'][n];
    return split(forChart('b9-map',n),tag('Structured English')+'<div class="b9-words">'+words.map((x,i)=>hit(x,n===i)).join(' ')+'</div>'+tag('Pseudocode')+code(forCode,[[0,1],[1,2],[3],[4],[1,5]][n])+ask(clue),'b9-pair');
  });
  walk('s9-u14--experiment','FOR and WHILE · make the counter explicit',['Predict','Initialise','I = 1','I = 2','I = 3','I = 4','Output'],(n,s)=>{
    const values=(s.set||'a')==='a'?[2,1,3]:[4,0,5];
    const sums=values.map((_,i)=>values.slice(0,i+1).reduce((a,b)=>a+b,0));
    const alt=s.loop==='for';
    const listing=alt?forCode:whileCode;
    const lines=alt?[[],[0,1],[1,2,3,4],[1],[5]]:[[],[0,1],[2,3,4,5],[2],[7]];
    const desc=['How many times will the test run?','Total = 0. I starts at 1, before any input.',...values.map((q,i)=>`${i+1} ≤ 3 is true. Add ${q} to ${sums[i-1]||0}, then advance I to ${i+2}.`),'4 ≤ 3 is false. There is no fourth read.',`OUTPUT ${sums[2]} once. Both forms produce the same result.`][n];
    return split(pick('loop',s.loop||'while',{while:'WHILE',for:'FOR'},'Show',null)+code(listing,lines[n<=1?n:n<5?2:n-2])+note('The WHILE version spells out the start, test and increment.'),
      pick('set',s.set||'a',{a:'2, 1, 3',b:'4, 0, 5'},'Input')+table(['I','I ≤ 3','Q','Total','Next I'],[1,2,3,4].map(i=>n<=i?['—','—','—','—','—']:[i,i===4?'FALSE':'TRUE',values[i-1]??'—',sums[Math.min(i,3)-1],i===4?'—':i+1].map(x=>hit(x,n===i+1))))+ask(desc),'b9-trace');
  });

  const runs={early:[99,-1,8,99],short:[-1,99],again:[4,-1,-1,0,99]};
  const choices={early:'Early 99',short:'Shortest',again:'Second −1'};
  function run(s) {
    const values=runs[s.run||'early'];
    const start=values.indexOf(-1);
    return values.map((x,i)=>{
      const phase=i<start?'Wait':i===start?'Start':x===99?'Stop':'Count';
      const count=i<start?'—':i-start-Number(x===99);
      const text={Wait:`${x} is not −1. Read again. Nothing is counted yet.`,Start:'−1 ends the wait. Set Count to 0 and read the next value.',Count:`${x} is not 99. Count increases to ${count}. Read again.`,Stop:`99 ends collection. Leave Count unchanged and output ${count}.`}[phase];
      return {x,phase,count,text};
    });
  }
  const labels=s=>['Predict',...run(s).map(r=>r.phase)];
  const picker=s=>pick('run',s.run||'early',choices,'Stream');
  const stream=(rows,n)=>'<div class="b9-strip" aria-label="Input in order">'+rows.map(({x},i)=>`<b class="${i+1<n?'past':i+1===n?'now':''}">${x}</b>`).join('')+'</div>';
  const trace=(rows,n)=>table(['Input','Phase','Count'],rows.map(({x,phase,count},i)=>[x,i<n?phase:'…',i<n?count:'…'].map(v=>hit(v,n===i+1))));
  walk('s9-u15','Two sentinels, two different jobs',labels,(n,s)=>{
    const rows=run(s),r=rows[n-1];
    const lines={Wait:[0,1,2],Start:[2,3],Count:[rows[n-2]?.phase==='Start'?4:7,5,6],Stop:[rows[n-2]?.phase==='Start'?4:7,5,9]};
    return split(tag('Ignore through −1. Count until 99.')+code('REPEAT\n    INPUT Value\nUNTIL Value = -1\nCount ← 0\nINPUT Value\nWHILE Value <> 99\n    Count ← Count + 1\n    INPUT Value\nENDWHILE\nOUTPUT Count',lines[r?.phase]||[])+note('The operator &lt;&gt; means “not equal to”.'),picker(s)+trace(rows,n)+ask(r?.text||'Ignore the first −1 and exclude the final 99. Which loop reads each value?'),'b9-trace');
  });
  walk('s9-u15--part2','Flowcharts · trace two return paths',labels,(n,s)=>{
    const rows=run(s),r=rows[n-1],key=r?.phase||'begin';
    const nodes={begin:['start'],Wait:['a','t'],Start:['a','t','set'],Count:['b','u','inc'],Stop:['b','u','print','end']};
    const edges={begin:[],Wait:['read','test','back'],Start:['read','test','yes'],Count:['take','check','more','again'],Stop:['take','check','stop','output']};
    const fig=chart('b9-stop',490,477,'The first loop repeats the input until −1. Count starts at zero. The second loop reads, checks for 99 and counts non-99 values before returning to a new input.',nodes[key],edges[key],(p,f)=>{
      p('read','M152 37V58');p('test','M152 92V111');
      p('back','M57 141H18V75H77','No',36,130);
      p('yes','M152 171V192','Yes',178,188);p('take','M152 226V249');
      p('check','M152 283V306');p('stop','M152 366V384','Yes',179,381);
      p('more','M247 336H296','No',270,325);
      p('again','M389 319V266H227');p('output','M152 418V441');
      f('start','end',152,20,98,'START');f('a','io',152,75,150,'INPUT Value');
      f('t','test',152,141,190,'Value = −1');f('set','op',152,209,148,'Count ← 0');
      f('b','io',152,266,150,'INPUT Value');f('u','test',152,336,190,'Value = 99');
      f('inc','op',389,336,186,'Count ← Count + 1');f('print','io',152,401,166,'OUTPUT Count');f('end','end',152,458,98,'END');
    });
    return split(fig,picker(s)+stream(rows,n)+tag(n?`${r.phase} · Count = ${r.count}`:'Predict the output')+ask(r?.text||'Which input symbol reads the first value? When does the lower test run?')+note('Each return path reaches an input. Returning directly to a test would reuse the same value forever.'),'b9-pair');
  });
}
if(typeof module!=='undefined'&&module.exports)module.exports=registerBridge;
else registerBridge(window.S9);
