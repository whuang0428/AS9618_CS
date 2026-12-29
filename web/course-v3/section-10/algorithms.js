function registerAlgorithms(api) {
  'use strict';
  const {walk,pick,code,table,split,tag,lead,ask,note} = api;
  const page=(id,...args)=>walk('booking-'+id,...args);
  const pair=(a,b,cls='')=>split(a,b,'a10 '+cls);
  const output=v=>'<div class="a10-print"><span>OUTPUT</span><b>'+v+'</b></div>';
  const readout=(...data)=>'<div class="a10-values">'+data.map(([label,value])=>'<span>'+label+' <b>'+value+'</b></span>').join('')+'</div>';
  const seq=n=>Array.from({length:n},(_,i)=>i);
  const truth=b=>b?'TRUE':'FALSE';
  const mask=(lines,blanks)=>lines.map((v,i)=>blanks.includes(i)?v.match(/^ */)[0]+'_________________':v).join('\n');
  const listing=(lines,label='Full program')=>'<figure class="a10-listing"><button class="enlarge">'+label+
    ' ⤢</button><template>'+code(lines.join('\n'))+'</template></figure>';
  const sum=vs=>vs.reduce((a,b)=>a+b,0);
  const grid=(name,rows,mark=()=>'',start=1,bottom=[],right=[])=>{
    const h=rows[0].map((_,i)=>'<th scope="col">'+(i+start)+'</th>').join('');
    const body=rows.map((row,r)=>'<tr><th scope="row">'+(r+start)+'</th>'+
      row.map((v,c)=>'<td class="'+mark(r,c)+'">'+v+'</td>').join('')+
      (right.length?'<td class="a10-margin">'+right[r]+'</td>':'')+'</tr>').join('');
    return '<table class="a10-grid"><thead><tr><th>'+name+'</th>'+h+(right.length?'<th>Σ</th>':'')+
      '</tr></thead><tbody>'+body+'</tbody>'+(bottom.length?'<tfoot><tr><th>Σ</th>'+bottom.map(v=>'<td>'+v+'</td>').join('')+'</tr></tfoot>':'')+'</table>';
  };
  const two='two-dimensional-choice';
  page(two,'Two-dimensional arrays',['Choose a seat','Row','Column','Reserve','Reverse indices'],(n,s)=>{
    const selected=Number(s.seat??6), r=Math.floor(selected/4)+1, c=selected%4+1;
    const active=n===4&&r!==c&&c<=3;
    const axis=seq(4).map(i=>'<b class="'+(n>=2&&c===i+1?'a10-ink':'')+'">'+(i+1)+'</b>').join('');
    const seats=seq(3).map(y=>'<b class="'+(n&&y+1===r?'a10-ink':'')+'">'+(y+1)+'</b>'+seq(4).map(x=>{
      const i=4*y+x, current=i===selected;
      const cl=n===1&&y+1===r?'a10-line':current&&n>=2?'a10-locate':active&&y+1===c&&x+1===r?'a10-cross':'';
      return `<button data-pick="seat" data-value="${i}" data-go="0" class="${cl}" aria-pressed="${current}" aria-label="Seat ${y+1}, ${x+1}">${current&&n>=3?'T':'F'}</button>`;
    }).join('')).join('');
    const visual='<div class="a10-theatre"><div>STAGE</div><div class="a10-seats"><span></span>'+axis+seats+'</div></div>';
    const target=`Seats[${r}, ${c}]`;
    const swapped=c>3?'Row 4 is out of bounds. There are only three rows.':r===c?'The two indices are equal. Try a seat off the diagonal.':`Seats[${c}, ${r}] is the dashed seat. It still holds FALSE.`;
    return pair(visual+note('F = free · T = reserved. Pick any seat to start again.'),
      lead('A cinema needs one value per seat. Use a 2D array because each seat has a row and a column.')+
      code('DECLARE Seats : ARRAY[1:3, 1:4] OF BOOLEAN'+(n>=3?'\n'+target+' ← TRUE':''),n>=3?1:0)+
      readout(['Row',r],['Column',c],['Reserved',n>=3?'1 / 12':'0 / 12'])+
      ask([`Every seat starts FALSE. Locate ${target}. Which index selects the row?`,`Row ${r} is the first index. Count across to column ${c}.`,
        `Which assignment reserves just ${target}? Write it on paper.`,`Only one value changes. What would Seats[${c}, ${r}] refer to?`,swapped][n]));
  });

  const scores=[[2,4,1],[3,0,5]];
  page('nested-traversal--experiment','Nested loops through a grid',s=>{
    const names=['Start'];
    for(let r=1;r<=(s.teams==='one'?1:2);r++)
      for(let c=1;c<=(s.teams==='one'?2:3);c++)names.push(`Read [${r}, ${c}]`,`Add [${r}, ${c}]`);
    return [...names,'Check totals'];
  },(n,s)=>{
    const one=s.teams==='one', a=one?[[8,5]]:scores, w=a[0].length, total=a.length*w;
    const done=n>2*total, count=Math.floor(n/2), pos=Math.floor((n-1)/2);
    const r=Math.floor(pos/w),c=pos%w, row=a.map((row,y)=>sum(row.filter((_,x)=>y*w+x<count)));
    const col=seq(w).map(x=>sum(a.map((row,y)=>y*w+x<count?row[x]:0)));
    const trace=grid('Scores',a,(y,x)=>!done&&y*w+x===pos?'a10-now':y*w+x<count?'a10-past':'',1,[...col,sum(col)],row);
    let prompt='Each team plays each round. The outer loop selects a team (row). Which round (column) starts the inner loop?';
    if(done)prompt='Row totals and column totals both give '+sum(row)+'. Adding both sets together would count every score twice.';
    else if(n%2)prompt=`Read Scores[${r+1}, ${c+1}] = ${a[r][c]}. Which three totals receive this score?`;
    else if(n)prompt=`Add ${a[r][c]} once to row ${r+1}, column ${c+1} and Grand.${count===total?' How can you check the total?':c===w-1?' The next team starts at column 1.':' Which cell comes next?'}`;
    return pair(pick('teams',s.teams||'two',{two:'2 × 3',one:'1 × 2'},'Teams × rounds')+trace+
      note('Σ means sum. The bottom right cell holds Grand.'),
      code(`FOR R ← 1 TO ${a.length}
  FOR C ← 1 TO ${w}
    // Read Scores[R, C]
    // Add to all three totals
  NEXT C
NEXT R
OUTPUT Grand`,done?6:n?n%2?2:3:0)+
      readout(['R',n&&!done?r+1:'–'],['C',n&&!done?c+1:'–'],['Added',count+' / '+total])+
      (done?output(sum(row)):'')+ask(prompt));
  });
  page(two+'--bounds','Count cells from the bounds',['Two ranges','Rows','Columns','Multiply','Declare'],n=>{
    function view(name,h,w,start,type){
      const top=h+start-1,end=w+start-1;
      const m=seq(h).map(r=>seq(w).map(c=>n<3?'·':r*w+c+1));
      return tag(`${name}[${start}:${top}, ${start}:${end}]`)+
        grid('R / C',m,(r,c)=>n===1&&!c||n===2&&!r?'a10-now':n>=3?'a10-past':'',start)+
        lead([`Two dimensions. Count rows from ${start} through ${top}, including both ends.`,
          `Rows = ${top} − ${start} + 1 = ${h}`,`${h} rows. Columns = ${end} − ${start} + 1 = ${w}`,
          `${h} × ${w} = ${h*w} cells. Write the declaration for ${type} data.`,
          `${h*w} cells. The numbers show visit order.`][n])+
        (n===4?code(`DECLARE ${name} : ARRAY[${start}:${top}, ${start}:${end}] OF ${type}`):'');
    }
    return pair(view('Seats',3,4,1,'BOOLEAN'),view('Grid',2,3,0,'INTEGER'),'a10-bounds');
  });

  const tally=[
    'Grand ← 0','FOR R ← 1 TO 2','    RowSum ← 0','    FOR C ← 1 TO 3',
    '        RowSum ← RowSum + Scores[R, C]','        Grand ← Grand + Scores[R, C]',
    '    NEXT C','    OUTPUT RowSum','NEXT R','OUTPUT Grand'];
  const phases=['Read','Write on paper','Reset','Add','Row 1','Start row 2','First cell','Finish','Extra rule','Test the rule'];
  page(two+'--matrix','Two indices, two totals',phases,n=>{
    const rule='IF (R MOD 2 = 1) AND\n   ((Scores[R, 1] < 2) OR\n    (Scores[R, 3] < 2)) THEN\n    OUTPUT "Check row ", R\nENDIF';
    const decl=['DECLARE Scores : ARRAY[1:2, 1:3] OF INTEGER','// Scores already filled','DECLARE R, C, RowSum, Grand : INTEGER'];
    const program=[...decl,...tally];
    if(n>=8)program.splice(decl.length+8,0,...rule.split('\n').map(line=>'    '+line));
    const data=n===9?[[2,4,1],[3,0,1]]:scores;
    const mark=(r,c)=>n>=8?c!==1?'a10-now':'':n===4&&!r||n===7?'a10-past':n>=5&&n<=6&&r&&!c?'a10-now':'';
    const register=n>=4&&n<=7?readout(['RowSum',[7,0,3,8][n-4]],['Grand',[7,7,10,15][n-4]])+output(n===7?'7   8   15':'7'):'';
    const prompt=[
      'Scores is a filled global array. Declare it outside the routines that share it. Print one total per row, then the entire total.',
      'Write the four missing assignments. Which total must survive the end of a row?',
      'Grand starts at zero once. RowSum starts at zero twice. Now add the current value to each.',
      'Why is the row output after NEXT C? Inside that loop it would display six partial sums.',
      'At the end of row 1 the program prints 7. Predict both totals just before adding the next score.',
      'C starts again at 1. Add 3 to each register. What will remain on the display?',
      'Only the first row has been printed. Add the last two cells and predict the remaining outputs.',
      'The second row adds 3 + 0 + 5. Check that the two row totals add to the last output.',
      'Extra rule, after NEXT C and before NEXT R. Flag an odd row if either end score is below 2. MOD gives the remainder. Which rows qualify?',
      'New run. The last score is now 1. Row 1 passes both tests. Row 2 has a low end score but fails the odd-row test. AND applies to both alternatives.'][n];
    return pair(n>=8?tag('Check each row once')+code(rule,[0,1,2]):n===0?
      code(decl.join('\n'))+lead(prompt)+ask('Sketch a pair of nested loops. Which index changes first?'):
      code(mask(tally,n===1?[0,2,4,5]:n===2?[4,5]:[]),[[],[0,2,4,5],[0,2],[4,5],[7],[2],[4,5],[7,9]][n]),
      grid('Scores',data,mark)+register+(n?ask(prompt):note('R selects the team. C selects a round within that team.'))+
      (n>=3?listing(program):''));
  });

  const choices=[['Art','Art'],['PE','Music'],['Music','Art']],marks=[[6,2],[13,6],[18,8]];
  page(two+'--row','Count rows or count cells?',['Rows','Row 1','Row 2','Row 3','Columns','Test 6','Test 13','Test 18','Mean','Reset','Test 2','Test 6','Test 8','Guard'],n=>{
    if(n<=3){
      const count=choices.slice(0,n).filter(row=>row.includes('Art')).length;
      return pair(grid('Choice',choices,(r,c)=>r<n&&choices[r][c]==='Art'?'a10-now':r===n-1?'a10-past':'')+
        readout(['Rows read',n],['Count',count])+
        ask(['Count rows containing Art in either column. How many times can row 1 increment Count?',
        'Both tests are true, but the OR gives one decision. Count increases once.',
        'Neither choice matches. Does Art have to appear in column 1?',
        'Row 3 adds one. Three matching cells belong to just two rows.'][n]),
        code('Count ← 0\nFOR R ← 1 TO 3\n  IF (Choice[R, 1] = "Art") OR\n     (Choice[R, 2] = "Art") THEN\n    Count ← Count + 1\n  ENDIF\nNEXT R',n===0?0:n===2?[2,3]:[2,3,4])+
        note('Use one OR expression for the two columns. Advance one row per step.'));
    }
    const c=n<9?0:1, k=n-4-5*c, valid=marks.slice(0,Math.min(k,3)).map(row=>row[c]).filter(v=>v>10);
    const focus=k===0?[1,2]:k===4?valid.length?[9,10]:[9,12]:marks[k-1][c]>10?[4,5,6]:[4];
    return pair(grid('Scores',marks,(r,x)=>x===c?r===k-1?'a10-now':r<k&&marks[r][c]>10?'a10-past':'':'')+
      readout(['C',c+1],['Sum',sum(valid)],['Count',valid.length])+(n>=8?output(n===13?'15.5   No scores':'15.5'):'')+
      ask(k===0?c?'Reset both values. What if no score qualifies?':'New grid. Find the mean of scores above 10 in each column. Which loop must run first?':
        k===4?c?'Zero qualifying scores. The guard avoids dividing by zero.':'Divide 31 by the two qualifying scores. What must reset for column 2?':
          marks[k-1][c]+(marks[k-1][c]>10?' qualifies. Update both Sum and Count.':' is at most 10. Keep both values.')+(k===3?' Predict the output.':'')),
      code('FOR C ← 1 TO 2\n  Sum ← 0\n  Count ← 0\n  FOR R ← 1 TO 3\n    IF Scores[R, C] > 10 THEN\n      Sum ← Sum + Scores[R, C]\n      Count ← Count + 1\n    ENDIF\n  NEXT R\n  IF Count > 0 THEN\n    OUTPUT Sum / Count\n  ELSE\n    OUTPUT "No scores"\n  ENDIF\nNEXT C',focus),'a10-dense');
  });

  const search='linear-search-method';
  const data=[8,3,5,3,1];
  function strip(values,active,seen=0,saved=-1,cut=Infinity){
    return '<div class="a10-strip">'+values.map((v,i)=>{
      const j=i+1;
      return `<div class="${j===active?'a10-now':j===saved?'a10-found':j>=cut?'a10-cut':j<=seen?'a10-past':''}"><span>${j}</span><b>${v}</b><i>${j===saved?'saved':j===active?'↑':j>=cut?'×':j<=seen?'✓':''}</i></div>`;
    }).join('')+'</div>';
  }
  page(search,'Linear search',['Target','Compare 1','Compare 2','Return','Sorted data','Discard'],n=>{
    const binary=n>=4, a=binary?[1,3,5,7,8]:data;
    return pair(tag(binary?'New list · sorted':'Values[1:5] · unsorted')+
      strip(a,[0,1,2,0,3,0][n],n===2?1:n===3?2:0,n===3?2:-1,n===5?3:Infinity)+
      note('Small numbers are indices. Large numbers are stored values.')+
      (n===3?output('2'):''),
      readout(['Target',3],['Method',binary?'Binary':'Linear'])+
      lead(['Search from index 1. Compare one value at a time. Return the first matching index, or −1 if all five fail.',
        'The first value is 8. The list is unsorted, so the target could still be anywhere to its right.',
        'Values[2] equals 3. This is the first match. The same value occurs again later.',
        'Return index 2 after two reads. There is no need to read the second 3.',
        'For a binary search the list must be sorted. This new list is in ascending order. Inspect the middle value first.',
        'Binary search needs sorted data. The middle value is 5. Everything to its right is at least 5. Only positions 1 and 2 can still contain 3.'][n])+
      ask(['Can you stop if a value is larger than 3?','Which index must you check next?','What should be returned, 2 or 3?',
        'Why can −1 be reserved for a miss?','Which positions can you rule out in one comparison?',
        'On the unsorted list, why would the same shortcut be unsafe?'][n])+
      (n===3?note('A valid index here is always between 1 and 5.'):''));
  });

  const targetPick=s=>pick('target',s.target||'3',{'1':'1','3':'3','8':'8','9':'9'},'Target');
  function trials(target){
    const frames=[];
    let i=1, position=-1,reads=0;
    const add=(label,line,message)=>frames.push({label,line,message,i,position,reads});
    add('Start',[0,1],'Predict the first index. The value −1 means no match yet.');
    while(i<=data.length&&position===-1){
      add('Test '+i,2,`${i} ≤ 5 and Position = −1. Read Values[${i}] next.`);
      reads++;
      add('Read '+i,3,`${data[i-1]} = ${target} is ${truth(data[i-1]===target)}. Which variable changes?`);
      if(data[i-1]===target){
        position=i;
        add('Save index',4,'Save the index of the first match. Will the loop run again?');
      }else{
        i++;
        add('Advance',6,i>5?'I is now 6. Test the bound before reading again.':'Move one place. What must be checked before reading this cell?');
      }
    }
    add('Stop',2,i>5?'6 ≤ 5 is FALSE. The loop exits without reading Values[6].':'Position = −1 is FALSE. No later value is read.');
    add('Output',9,position===-1?'The target was absent. −1 is outside the valid range.':`Found at index ${position} after ${reads} read${reads===1?'':'s'}.`);
    return frames;
  }
  const findLines=['Position ← -1','I ← 1','WHILE (I <= 5) AND (Position = -1)','  IF Values[I] = Target THEN','    Position ← I','  ELSE','    I ← I + 1','  ENDIF','ENDWHILE','OUTPUT Position'];
  page('linear-search-code--experiment','A bounded linear search',s=>trials(+(s.target||3)).map(f=>f.label),(n,s)=>{
    const f=trials(+(s.target||3))[n];
    return pair(targetPick(s)+strip(data,f.line===3?f.i:0,f.reads,f.position)+
      readout(['I',f.i],['Position',f.position],['Reads',f.reads])+
      (f.line===9?output(f.position):'')+ask(f.message),
      code(findLines.join('\n'),f.line)+note('Values[1:5] holds five integers. The WHILE test runs before each read.'));
  });

  page(search+'--search','Write a first-match search',['Plan','Write test','Check test','Write branches','Check branches','Test cases'],n=>{
    const decl='DECLARE Values : ARRAY[1:5] OF INTEGER\n// Values already filled\nDECLARE I, Target, Position : INTEGER\nINPUT Target';
    let left;
    if(!n)left=code(decl)+note('Values is already filled. The input Target is an integer.');
    else if(n<3)left=code([...findLines.slice(0,2),n===1?'WHILE _____________________':findLines[2],'  // Compare and update','ENDWHILE','OUTPUT Position'].join('\n'),2);
    else left=code(mask(findLines,n===3?[4,6]:[]),n===5?9:[4,6]);
    const examples=[3,9,1].map(v=>{
      const f=trials(v).at(-1);
      return [v,seq(f.reads).map(i=>i+1).join(', '),f.i,f.position];
    });
    return pair(left,tag('Values[1:5]')+strip(data,0)+
      (n===5?table(['Target','Indices read','Exit I','Output'],examples):'')+
      ask(['Write a search that stops as soon as it finds a match. Output the first matching index, or −1 on failure. What needs to be remembered?',
        'On paper, complete WHILE with two conditions. What protects the upper bound? What prevents a second match?',
        'Both conditions must hold. Put the array access inside the loop. What must change on a miss?',
        'Write the assignments on lines 5 and 7. On a match save an index. On failure make progress.',
        'Trace targets 3, 9 and 1. For each, list all the indices read, I on exit and the output.',
        'Targets 9 and 1 both take five reads. Only the miss advances I to 6.'][n])+
      (n>=4?listing([decl,...findLines]):''));
  });

  page(search+'--first','Remember a match or stop early?',['Two loops','Index 1','Index 2','Index 3','Index 4','Return'],(n,s)=>{
    const guarded=s.guard!=='off', reads=Math.min(n,4), stopReads=Math.min(n,2);
    const saved=n<2?-1:!guarded&&n>=4?4:2;
    const line=guarded?['    IF Found = -1 THEN','      Found ← I','    ENDIF']:['    Found ← I'];
    const scan=['Found ← -1','FOR I ← 1 TO 4','  IF A[I] = 3 THEN',...line,'  ENDIF','NEXT I','RETURN Found'];
    const side=(name,k,value)=>tag(name)+strip(data.slice(0,4),n===k?k:0,k,value)+readout(['Reads',k],['Index saved',value]);
    return pair(side('FOR · all four cells',reads,saved)+side('WHILE · stop at first match',stopReads,n>=2?2:-1),
      pick('guard',guarded?'on':'off',{on:'Keep inner IF',off:'Remove it'},'FOR')+
      code(scan.join('\n'),n===5?scan.length-1:n===0?0:n===2||n===4?guarded?n===2?[2,3,4]:[2,3]:[2,3]:2)+
      ask(['Both loops seek 3 in A[1:4]. Found stores an index here. Each step compares one element in each loop still running.',
        '8 fails the outer IF. What does the inner IF protect?',
        'Both save 2. The WHILE loop stops. What does FOR do next?',
        'The stored position stays at 2. What happens at the second 3?',
        guarded?'The outer IF matches. Found is already 2 so the inner IF prevents a write.':'Without the inner IF the second match overwrites 2 with 4.',
        `A FUNCTION returns a result to its caller. RETURN Found sends back ${saved}. The WHILE search gives 2 after just two reads.`][n]));
  });


  const bubble='bubble-pass', start=[[6,'A'],[2,'B'],[6,'C'],[1,'D']], bib={A:31,B:48,C:20,D:75};
  const ordered=[start[3],start[1],start[0],start[2]];
  const race=(rows,j=-1,last=4)=>{
    const html=rows.map(([time,id],i)=>{
      const active=j>=0&&(i===j||i===j+1);
      const cl=active?'a10-racing':i>=last?'a10-settled':'';
      return `<div class="${cl}"><span>${i+1}</span><b>${id}</b><div class="a10-lane"><i style="width:${time/6*100}%"></i><strong>${time}</strong></div><em>${active?i===j?'J':'J + 1':i>=last?'✓':''}</em></div>`;
    }).join('');
    return '<div class="a10-race"><div class="a10-cap"><span>Row</span><span>ID</span><span>Time · seconds</span><span></span></div>'+html+'</div>';
  };
  // Each adjacent test and its result are separate snapshots. A pass closes
  // only after the final safe comparison, including a pass without swaps.
  function passes(sorted=false){
    const rows=(sorted?ordered:start).slice(), frames=[];
    let last=4,pass=0,swapped=false,count=0,swaps=0;
    const push=(label,kind,msg,j=-1)=>frames.push({label,kind,msg,j,last,pass,swapped,count,swaps,rows:rows.slice()});
    push('Start','start','Compare neighbours to put the shortest time first. Predict the first change.');
    do{
      swapped=false;
      pass++;
      push('Pass '+pass,'reset',`The last possible left index is ${last-1}. Why must J stop there?`);
      for(let j=0;j<last-1;j++){
        const a=rows[j][0], b=rows[j+1][0];
        push(`Compare ${j+1}–${j+2}`,'compare',`Is ${a} > ${b}? Which IDs must move with their times?`,j);
        count++;
        if(a>b){
          [rows[j],rows[j+1]]=[rows[j+1],rows[j]];
          swapped=true;
          swaps++;
          push('Swap','swap',`${a} > ${b}. Both times moved with their IDs. The larger time is now in row ${j+2}.`,j);
        }else push('Keep','keep',a===b?'The times tie. A strict comparison keeps the two runners in their original order.':'These times are already in order. Keep both rows.',j);
      }
      last--;
      push('Shorten','shrink',`Row ${last+1} is settled. Reduce Last from ${last+1} to ${last}. Does the next pass need to run?`);
    }while(swapped&&last>1);
    push('Stop','stop',swapped?'Only one unsettled row remains. It must already be in place.':'One full pass made no swaps. Every adjacent pair was in order.');
    return frames;
  }
  const single=passes().filter(f=>f.pass===1&&f.kind!=='reset');
  page(bubble,'One bubble sort pass',['Start',...single.map(f=>f.label)],n=>{
    const f=n?single[n-1]:passes()[0];
    return pair(race(f.rows,f.j,f.last)+note('Bar length shows running time. J marks the first of two adjacent rows.'),
      lead('Rank the runners by increasing time. Start at row 1. Swap neighbours only when the upper time is larger.')+
      readout(['Compared',f.count+' / 3'],['Swaps',f.swaps])+
      ask(f.kind==='shrink'?'One pass has moved a largest time to the bottom. Is the whole list sorted?':f.msg)+
      (n===single.length?note('Rows 2 and 3 are still out of order. The two runners with time 6 have kept their relative order.'):''));
  });

  const slots=(a,b,temp,active)=>'<div class="a10-slots">'+[['A[1]',a],['A[2]',b],['Temp',temp]].map(([k,v],i)=>
    `<div><b>${k}</b><span class="${i===active?'a10-now':''}">${v}</span></div>`).join('')+'</div>';
  page(bubble+'--swap','How does one swap work?',['Read','Save','Copy','Restore'],n=>{
    const good=[[6,2,'–',-1],[6,2,6,2],[2,2,6,0],[2,6,6,1]];
    const bad=[[6,2,'–',-1],[6,2,'–',-1],[2,2,'–',0],[2,2,'–',1]];
    return pair(tag('Save the first time')+slots(...good[n])+
      code('Temp ← A[1]\nA[1] ← A[2]\nA[2] ← Temp',n-1)+
      ask(['Just swap two times. Which value must survive the first overwrite?','Temp now holds 6. Which two slots will temporarily match?',
      'Both array cells now contain 2. Where can we recover the original 6?','Temp restores 6. The two original values have exchanged places.'][n]),
      tag('Skip the save')+slots(...bad[n])+
      code('// No copy made\nA[1] ← A[2]\nA[2] ← A[1]',n-1)+
      note(['Trace this faulty version on the same input.','No temporary copy exists. What will the next assignment destroy?',
        'The 6 has already been lost. Both remaining values are 2.','Reading A[1] again copies 2. The second assignment cannot restore 6.'][n]));
  });

  const setting=s=>pick('run',s.run||'race',{race:'Race order',sorted:'Already sorted'},'Start');
  page(bubble+'--flags','Did this pass change anything?',['Reset','Pair 1–2','Pair 2–3','Pair 3–4','Test'],(n,s)=>{
    const sorted=s.run==='sorted', pass=passes(sorted).filter(f=>f.pass===1&&['reset','swap','keep'].includes(f.kind));
    const f=pass[Math.min(n,3)];
    const rows=pass.slice(0,n+1).map((e,i)=>[i?`${i}–${i+1} · ${e.label}`:'Reset',truth(e.swapped),truth(!e.swapped)]);
    const question=!n?'CALL Rank() runs a procedure. It starts each pass with no changes recorded. Trace the two alternative flags.':
      n===4?(f.swapped?'At least one pair moved. Repeat with a shorter range.':'No pair moved. Either test ends the sort.'):
        f.kind==='swap'?'A swap sets Swapped to TRUE. What would it do to NoSwaps?':'An ordered pair leaves the flag alone. It cannot undo evidence of an earlier swap.';
    return pair(setting(s)+race(f.rows,n===4?-1:f.j)+note('Each step completes one comparison and any swap.'),
      table(['Event','Swapped','NoSwaps'],rows)+
      (n===4?code('UNTIL NOT Swapped\n// Equivalent alternative\nUNTIL NoSwaps'):'')+
      ask(question)+note('Choose one flag in a program. REPEAT tests UNTIL after a complete pass.'));
  });

  const repeat=['Last ← 4','REPEAT','  Swapped ← FALSE','  FOR J ← 1 TO Last - 1','    // Compare and swap rows','  NEXT J','  Last ← Last - 1','UNTIL (NOT Swapped) OR (Last = 1)'];
  page('bubble-complete--experiment','Shrinking the bubble sort range',s=>passes(s.run==='sorted').map(f=>f.label),(n,s)=>{
    const f=passes(s.run==='sorted')[n];
    const line={start:0,reset:2,compare:3,swap:4,keep:4,shrink:6,stop:7}[f.kind];
    return pair(setting(s)+race(f.rows,f.j,f.kind==='stop'?0:f.last)+
      readout(['Pass',f.pass],['Last',f.last],['Swapped',f.pass?truth(f.swapped):'–'])+
      note('✓ marks a settled row. J + 1 must never exceed Last.'),
      code(repeat.join('\n'),line)+readout(['Pairs checked',f.count],['Swaps',f.swaps])+ask(f.msg));
  });

  const body=[
    'IF Race[J, 1] > Race[J + 1, 1] THEN','  FOR C ← 1 TO 2','    Temp ← Race[J, C]',
    '    Race[J, C] ← Race[J + 1, C]','    Race[J + 1, C] ← Temp','  NEXT C','  Swapped ← TRUE','ENDIF'];
  const head=['PROCEDURE Rank()','  DECLARE J, C, Last, Temp : INTEGER','  DECLARE Swapped : BOOLEAN'];
  const outside=repeat.map(line=>'  '+line);
  const procedure=[...head,...outside.slice(0,4),...body.map(line=>'      '+line),...outside.slice(5),'ENDPROCEDURE'];
  const rankSteps=['Global array','Loop bounds','Write swap','Check swap','Save time','Copy time','Restore time',
    'Save bib','Copy bib','Restore bib','Record swap','Write control','Check control','Whole procedure','Pass 1','Pass 2','Pass 3','Early exit'];
  page(bubble+'--bubble','Sort both columns together',rankSteps,n=>{
    const startRows=start.map(([time,id])=>[time,bib[id]]);
    const tab=(arr,mark=()=>'')=>grid('Race',arr,mark);
    if(n===0)return pair(tab(startRows)+note('Column 1 holds seconds. Column 2 holds the runner’s bib number.'),
      code('DECLARE Race : ARRAY[1:4, 1:2] OF INTEGER\n// Main program fills Race\nCALL Rank()')+
      lead('The procedure shares the global array with the main program. Rank by increasing time. Keep each bib with its time.')+
      ask('Which column decides a swap? Which columns must move?'));
    if(n===1)return pair(code([...head,'  Last ← 4','  REPEAT','    // Reset the flag','    FOR J ← 1 TO Last - 1','      // Compare adjacent times','    NEXT J','    // Shorten range and test','  UNTIL __________','ENDPROCEDURE'].join('\n'),6),
      tab(startRows,(r,c)=>r>=2&&!c?'a10-now':'')+ask('Rank() takes no parameters. J compares rows J and J + 1. Why is 3 the last safe starting index when Last is 4?')+note('If J reached 4, row 5 would be outside the array.'));
    if(n<=10){
      const arr=startRows.map(row=>row.slice());
      let temp='–',col=-1,changed=-1;
      for(let i=4;i<=Math.min(n,9);i++){
        col=i<7?0:1;
        changed=(i-4)%3-1;
        if(changed===-1)temp=arr[0][col];
        if(changed===0)arr[0][col]=arr[1][col];
        if(changed===1)arr[1][col]=temp;
      }
      const line=n===2?[0,2,3,4,6]:n===3?0:n===10?6:changed+3;
      const prompts=['Write the test, three assignments and flag update on paper. Equal times must keep their order.',
        'J = 1. The test 6 > 2 passes. Trace the assignments for C = 1, then C = 2.',
        'Save 6 before changing column 1.','Both times are 2. The original 6 survives in Temp.',
        'The times have swapped but the bibs still belong to their old rows. Continue with column 2.',
        'Reuse Temp to save bib 31.','Both bib cells now show 48. Where is the original 31?',
        'Restore 31. Each time is now paired with the correct bib.','Set Swapped only after moving both columns. The next pair ties, so the flag will stay TRUE.'];
      return pair(code(mask(body,n===2?line:[]),line),
        tab(arr,(r,c)=>n>=4&&n<=9&&c===col&&r===Math.max(0,changed)?'a10-now':r<2?'a10-past':'')+
        readout(['C',col<0?'–':col+1],['Temp',temp],['Swapped',n===10?'TRUE':'FALSE'])+
        ask(prompts[n-2]));
    }
    if(n<=12)return pair(code(mask(repeat,n===11?[2,6,7]:[]),[2,6,7]),
      tag('Finish the outer loop')+lead('Insert the comparison and both swaps at line 5. The first pass checks three adjacent pairs.')+
      ask(n===11?'On paper, add the flag reset, shrink the bound and write UNTIL. Try an already sorted grid.':
        'Clear the flag once per pass. Stop if no swaps occurred or only one unsettled row remains. Why would resetting at each pair be unsafe?'));
    if(n===13)return '<div class="a10-whole">'+code(procedure.join('\n'))+'</div>';
    const f=n===17?passes(true).at(-1):passes().filter(f=>f.kind==='shrink')[n-14];
    const logs=passes().filter(f=>f.kind==='shrink').slice(0,n-13).map(e=>[e.pass,seq(4-e.pass).map(i=>i+1).join(', '),e.rows.map(v=>bib[v[1]]).join(' · '),e.last]);
    return pair(tab(f.rows.map(([v,id])=>[v,bib[id]]),(r,c)=>r>=f.last||n===17?'a10-past':'')+note('Race · column 1 = time, column 2 = bib.')+listing(procedure,'Full procedure'),
      n===17?tag('Restart with the sorted result')+readout(['Pairs',f.count],['Swaps',f.swaps],['Passes',f.pass])+ask('All three adjacent tests fail. Swapped remains FALSE, so the procedure stops after this one pass.') :
      table(['Pass','J','Bib order','Last'],logs)+ask(['The middle pair tied. The final 6 belongs to bib 20. Which comparisons remain?',
        'Two comparisons moved bib 31 to its final row. Why is there only one comparison left?',
        'Last is now 1. Bib 31 finishes before bib 20. How would a fresh run on this array end?'][n-14]));
  });
}
if(typeof module!=='undefined'&&module.exports)module.exports=registerAlgorithms;
else registerAlgorithms(window.S10);
