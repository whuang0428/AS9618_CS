function registerMoreAlgorithms(api) {
  'use strict';
  const {walk,code,table,split,tag,lead,ask,note,hit}=api;
  const example=(id,...rest)=>walk('booking-'+id+'--worked',...rest);
  const pair=(left,right)=>split(left,right,'ma10');
  const bool=value=>value?'TRUE':'FALSE';
  const range=count=>Array.from({length:count},(_,i)=>i);
  const counters=(...items)=>'<div class="ma10-counter">'+items.map(([name,value])=>`<span>${name} <b>${value}</b></span>`).join('')+'</div>';
  const active=(v,on)=>on?hit(v):v;

  example('two-dimensional-choice','Count a grid with zero-based bounds',['Declare','Count rows','Count columns','Last cell','Reverse'],n=>{
    const grid=range(3).map(r=>'<tr><th>'+r+'</th>'+range(4).map(c=>{
      const on=n===1&&c===0||n===2&&r===0||n>=3&&r===2&&c===3;
      return '<td class="'+(on?'ma10-focus':'')+'">'+(n>=3&&on?'2, 3':'·')+'</td>';
    }).join('')+'</tr>').join('');
    const ghost=n===4?'<tr class="ma10-missing"><th>3</th><td colspan="4">No row 3</td></tr>':'';
    return pair('<table class="ma10-board"><thead><tr><th>R / C</th><th>0</th><th>1</th><th>2</th><th>3</th></tr></thead><tbody>'+grid+ghost+'</tbody></table>',
      code('DECLARE Grid : ARRAY[0:2, 0:3] OF INTEGER')+
      (n>=1?lead('Rows: 2 − 0 + 1 = 3'):'')+(n>=2?lead('Columns: 3 − 0 + 1 = 4'):'')+
      (n>=3?counters(['Capacity','3 × 4 = 12']):'')+
      ask(['Each dot is one position. How many row indices can you count?',
        'The endpoints both count. Repeat the calculation for the columns.',
        'How many cells can you store? Locate the last cell.',
        '[2, 3] uses both upper bounds. Does [3, 2] also exist?',
        'The first index must identify a row from 0 to 2. The 3 in [3, 2] fails that test even though column 3 exists.'][n]));
  });

  example('grid-totals-and-conditions','Evaluate one complete row condition',['Set the rule','Row 3','Count row 3','Row 4','Check count'],n=>{
    const lesson=[['Music','Art'],['Art','Art']];
    const tests=lesson.map(([a,b],i)=>{
      const reveal=n>=i*2+1;
      const odd=(i+3)%2===1, match=a==='Art'||b==='Art';
      return [i+3,active(a,reveal&&a==='Art'),active(b,reveal&&b==='Art'),reveal?bool(odd):'?',reveal?bool(match):'?',n>=i*2+2?bool(odd&&match):'?'];
    });
    return pair(tag('Choice · two rows to test')+
      table(['R','1','2','Odd?','Art?','Both?'],tests,'ma10-truth')+
      counters(['Rows tested',Math.floor(n/2)],['Count',n>=2?1:0])+
      note('Odd? tests the row number. Art? tests whether either column contains Art.'),
      code('IF (R MOD 2 = 1) AND\n   ((Choice[R, 1] = "Art") OR\n    (Choice[R, 2] = "Art")) THEN\n    Count ← Count + 1\nENDIF',!n?[]:n%2?[0,1,2]:n===2?3:4)+
      ask(['Count each odd row once if either column contains Art. Start at zero. Predict the two tests for row 3.',
        '3 MOD 2 = 1. FALSE OR TRUE gives TRUE. Will Count change?',
        'TRUE AND TRUE adds one. Will two Art entries in row 4 add two?',
        '4 MOD 2 = 0. Both cells match Art. Can the row pass the entire condition?',
        'FALSE AND TRUE fails. Only row 3 counts. Increment once per qualifying row, even if both cells match.'][n]));
  });

  // The two searches share the same positions but use different targets.
  const values=[8,3,5,3,1];
  const strip=(v,focus=[],fixed=v.length)=>'<div class="ma10-strip">'+v.map((x,i)=>
    `<div class="${focus.includes(i)?'ma10-focus':i>=fixed?'ma10-done':''}"><span>${i+1}</span><b>${x}</b></div>`).join('')+'</div>';
  example('linear-search-code','Trace the final legal comparison',['Set up','Index 1','Index 2','Index 3','Index 4','Read last','Update','Test','Output'],n=>{
    function result(target){
      const success=target===1, pos=n>=6&&success?5:0, index=n>=6?(success?5:6):Math.max(1,Math.min(n,5));
      return tag('Target = '+target)+strip(values,n>0&&n<=5?[n-1]:[])+
        counters(['Index',index],['Position',pos],['Reads',Math.min(5,n)])+
        (n>=7?code('WHILE (Index <= 5) AND (Position = 0)',0):'')+
        lead(!n?'Position starts at 0.':n<=5?`${values[n-1]} = ${target}  ·  ${bool(values[n-1]===target)}`:
          n===6?success?'Save index 5.':'Advance to 6.':n===7?`${bool(index<=5)} AND ${bool(pos===0)}`:`OUTPUT  ${pos}`);
    }
    const prompts=['Here 0 means absent because legal indices are 1 to 5. Each step checks the next cell while Index ≤ 5 and Position = 0.',
      'Both comparisons fail. Advance both indices.', 'Neither search is finished. What will index 3 contain?',
      'Neither target matches. Which comparison follows?', 'Both move to the last legal index. Predict which will succeed.',
      'Two different outcomes. What must each search change before the next loop test?',
      'Test both WHILE conditions before another read.', 'Both loops stop. Neither attempts to read Values[6]. Predict the outputs.',
      'The bound stops the miss. Saving a valid position stops the successful search. Both read five cells.'];
    return pair(result(9),result(1))+'<div class="ma10-foot">'+ask(prompts[n])+'</div>';
  });

  const initial=[8,3,5,1];
  function trace(input){
    const v=input.slice(),frames=[];
    let pass=0,last=v.length,changed=false,count=0;
    const push=(label,kind,j=-1)=>frames.push({label,kind,j,pass,last,changed,count,v:v.slice()});
    push('Start','start');
    do{
      pass++;
      changed=false;
      for(let j=0;j<last-1;j++){
        push(`Test ${j+1}–${j+2}`,'test',j);
        count++;
        if(v[j]>v[j+1]){
          [v[j],v[j+1]]=[v[j+1],v[j]];
          changed=true;push('Swap','swap',j);
        }else push('Keep','keep',j);
      }
      last--;push('End pass '+pass,'end');
    }while(changed&&last>1);
    return frames;
  }
  const first=trace(initial).filter(f=>f.pass<2);
  example('bubble-pass','Complete the first ascending pass',first.map(f=>f.label),n=>{
    const f=first[n], v=f.v;
    const cols=first.slice(0,n+1).filter(s=>s.kind==='swap'||s.kind==='start');
    return pair(tag('Values[1:4]')+strip(v,f.j>=0?[f.j,f.j+1]:[],f.last)+
      counters(['Pairs checked',f.count+' / 3'])+
      ask(f.kind==='test'?`Is ${v[f.j]} greater than ${v[f.j+1]}? Predict the next array.`:
        !n?'Start at the left. Compare neighbours and place the smaller first. Which two values come first?':
        f.kind==='end'?'8 has reached its final index. The 5 is still before 1, so another pass is needed.':'The larger value moved one place right. Which pair comes next?'),
      tag('Record after each comparison')+table(['Pair','1','2','3','4'],cols.map(s=>[s.j<0?'Start':(s.j+1)+'–'+(s.j+2),...s.v]))+
      note(f.count===3?'One full pass places the greatest remaining value at the right end.':'Read the next pair from the updated row.'));
  });
  const left=trace(initial),right=trace([1,3,5,8]);
  example('bubble-complete','Finish sorting [8, 3, 5, 1]',left.map(f=>f.label),n=>{
    function track(events){
      const f=events[Math.min(n,events.length-1)];
      const ended=n>=events.length-1;
      const completed=events.slice(0,n+1).filter(e=>e.kind==='end');
      return strip(f.v,f.j>=0?[f.j,f.j+1]:[],ended?0:f.last)+
        counters(['Pass',f.pass],['Last',f.last],['Swapped',n?bool(f.changed):'–'])+
        (completed.length?table(['Pass','Array','Last'],completed.map(e=>[e.pass,e.v.join(', '),e.last])):'')+
        note(ended?f.last===1?'Last = 1. All four positions are settled.':'Stop. A whole pass made no swaps.':
          f.kind==='test'?`Compare ${f.v[f.j]} and ${f.v[f.j+1]}. Swap if the left value is larger.`:
          f.kind==='end'?'Reduce Last by one. The next pass skips the settled end.':
          f.kind==='swap'?'Swap complete. Keep Swapped TRUE.':f.kind==='keep'?'Pair in order. Keep the flag unchanged.':'Start with Last = 4. Reset Swapped at each pass.');
    }
    return pair(tag('Unsorted input')+track(left),tag('Already sorted')+track(right))+
      '<div class="ma10-foot">'+ask(n===left.length-1?'The shrinking boundary saves comparisons. The flag lets an ordered array stop after its first pass.':'Trace the same step on both arrays. The green positions are settled. Which comparisons can you skip?')+'</div>';
  });


  const sort=`PROCEDURE Sort()
  DECLARE Index, Column, Temp : INTEGER
  DECLARE Boundary : INTEGER
  DECLARE NoSwaps : BOOLEAN
  Boundary ← 2
  REPEAT
    NoSwaps ← TRUE
    FOR Index ← 1 TO Boundary
      IF Reading[Index, 1] > Reading[Index + 1, 1] THEN
        FOR Column ← 1 TO 2
          Temp ← Reading[Index, Column]
          Reading[Index, Column] ← Reading[Index + 1, Column]
          Reading[Index + 1, Column] ← Temp
        NEXT Column
        NoSwaps ← FALSE
      ENDIF
    NEXT Index
    Boundary ← Boundary - 1
  UNTIL (NoSwaps = TRUE) OR (Boundary < 1)
ENDPROCEDURE
CALL Sort()`;
  const sensor=['Arrival order','Compare 1–2','Swap rows','Compare 2–3','Swap rows','Shorten','Check 1–2','Stop','Outer loop','Swap columns','Finish'];
  example('sort-paired-rows','Preserve each sensor’s recorded speed',sensor,n=>{
    const rows=[[40,7],[10,3],[30,9]];
    if(n>=2)[rows[0],rows[1]]=[rows[1],rows[0]];
    if(n>=4)[rows[1],rows[2]]=[rows[2],rows[1]];
    const left=n===1||n===2||n===6?0:n===3||n===4?1:-1;
    const data=table(['Index','Speed','Sensor'],rows.map(([v,id],i)=>[i+1,active(v,left>=0&&i>=left&&i<=left+1),active(id,id===7)]));
    const notes=[
      'The global array Reading[1:3, 1:2] stores speed first and sensor ID second. Rank speeds in ascending order. Which field decides?',
      '40 > 10. If only the speeds move, which sensor will incorrectly appear to have recorded 10?',
      'Both columns move. Sensor 7 is now at index 2 with its recorded speed 40.',
      'Compare the next pair. Which row must move to index 3?',
      '40 > 30. After swapping both columns, sensor 7 is at index 3. Check its speed.',
      'Reduce Boundary from 2 to 1. Only the first pair needs checking in pass 2.',
      'Reset NoSwaps to TRUE. Compare 10 and 30. Should the flag change?',
      '10 ≤ 30. NoSwaps stays TRUE. Stop after the pass. The key sets the order but the whole row moves.',
      'Write the complete procedure. Boundary is the last left index. With 2000 rows it starts at 1999.',
      'Within the IF, move both fields. Reuse Temp only after completing one column.',
      'Finish both loops and the procedure. CALL Sort() updates the global array in place.'];
    const listing=sort.split('\n');
    const part=n===8?listing.slice(0,9):n===9?listing.slice(9,16).map(s=>s.slice(8)):listing.slice(16);
    return pair(data+(n<8?counters(['Pass',!n?0:n<6?1:2],['Boundary',n<5?2:n<7?1:0],['NoSwaps',n?bool(n===1||n>=6):'–']):'')+
      ask(notes[n]),n>=8?code(part.join('\n'))+
        '<figure><button class="enlarge ma10-enlarge">Full procedure ⤢</button><template>'+code(sort)+'</template></figure>':
        tag('Speed by sensor')+rows.map(([v,id])=>`<div class="ma10-bar"><b>ID ${id}</b><div><span style="width:${v*2.5}%">${v}</span></div></div>`).join('')+
        note('Bar length shows the measured speed. Follow sensor 7 through both exchanges.'));
  });

  const file=(name,lines,highlight=-1,done=0)=>'<div class="ma10-file"><strong>'+name+'</strong>'+
    (lines.length?lines.map((line,i)=>`<div class="${i===highlight?'ma10-focus':i<done?'ma10-done':''}"><span>${i+1}</span><b>${line}</b></div>`).join(''):'<i>Empty file</i>')+'</div>';
  example('file-round-trip','Locate a destructive mode mistake',['Before','Reopen','Write Cy','Close','Read mode','Read 1','Read 2','Read 3','Read 4','Close and report'],n=>{
    function traceFile(mode){
      const lines=n===0||mode==='APPEND'?['Ada','Bo','Emi']:[];
      if(n>=2)lines.push('Cy');
      const count=Math.min(lines.length,Math.max(0,n-4));
      return tag('Reopen for '+mode)+file('Names.txt',lines,n>4&&n<=4+lines.length?count-1:n===2?lines.length-1:-1,count)+
        (n>=4?counters(['Count',count],['EOF',bool(count===lines.length)]):'')+
        (n===9?code('OUTPUT Count    // '+count):code(n===0?'// Three lines saved':n===1?'OPENFILE "Names.txt" FOR '+mode:n===2?'WRITEFILE "Names.txt", "Cy"':n===3?'CLOSEFILE "Names.txt"':n===4?'OPENFILE "Names.txt" FOR READ':count===lines.length&&n>4+count?'// EOF reached. No more reads.':'READFILE "Names.txt", Name'));
    }
    const text=['Keep the three saved names and add Cy. Predict which mode preserves the original lines.',
      'Opening for WRITE immediately removes the existing lines. APPEND starts at the end.',
      'Both programs write exactly one line. Count the lines now on each side.',
      'Both close the file. Predict what a correct read loop will find.',
      'Reopen both files for READ and set Count to 0. While NOT EOF, read one line and increment Count.',
      'The WRITE version has already reached EOF. Its counter now stays fixed.',
      'The APPEND version reads Bo. Why is the other count unchanged?',
      'The third original name is still present on the right.',
      'Both files now report EOF. What will the counters show?',
      'Close both files. The same read loop reports 1 and 4. The first difference was the earlier open mode.'];
    return pair(traceFile('WRITE'),traceFile('APPEND'))+'<div class="ma10-foot">'+ask(text[n])+'</div>';
  });

  const source=['Mina','Art','A3','Jo','Music','B2'];
  example('file-transform','Trace six input lines into two output lines',['Open','Check EOF','Name','Subject','Room','Write','Check EOF','Name','Subject','Room','Write','EOF','Close'],n=>{
    const reads=Math.max(0,Math.min(3,n-1))+Math.max(0,Math.min(3,n-6));
    const writes=n<5?0:n<10?1:2;
    const out=range(writes).map(i=>source.slice(i*3,i*3+3).join('|'));
    const start=n>=6?3:0;
    const row=['Name','Subject','Room'].map((label,i)=>[label,reads>i+start?source[i+start]:'–']);
    const reading=n>=2&&n<=4||n>=7&&n<=9;
    const text=['Each record has name, subject and room on separate lines. Open In.txt for READ and Out.txt for WRITE. No field contains |.',
      'EOF is FALSE. Collect three fields in order.','Read the name. Which two fields are missing?',
      'Read the subject. One field is still missing.','Read the room. Join the three fields with | between them. Predict the first output line.',
      'Write one complete line. Which line in the source starts the next record?',
      'EOF is FALSE. Begin a fresh record at line 4.','Read Jo as the new name.','Read Music as the subject.',
      'Read B2 as the room. Write the entire line on paper.','Six reads gave two writes. Test EOF once more.',
      'EOF is TRUE. There is no seventh read.','Close both files. The three-field format determines the number of reads for each output record.'];
    return pair(file('In.txt',source,reading?reads-1:-1,reads)+counters(['Lines read',reads]),
      file('Out.txt',out,n===5||n===10?writes-1:-1)+counters(['Lines written',writes])+
      (n<11?table(['Field','Current record'],row):code('CLOSEFILE "In.txt"\nCLOSEFILE "Out.txt"',n===12?[0,1]:[])))+
      '<div class="ma10-foot">'+ask(text[n])+'</div>';
  });
}
if(typeof module!=='undefined'&&module.exports)module.exports=registerMoreAlgorithms;
else registerMoreAlgorithms(window.S10);
