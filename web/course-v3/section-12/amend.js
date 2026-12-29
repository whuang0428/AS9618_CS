function registerAmend(api) {
  'use strict';
  const {walk,split,table,code,hit,esc,tag,lead,note,ask,pick}=api;
  const show=(name,title,steps,render)=>walk('develop-amend-'+name,title,steps,render);
  const sets={mix:[2,3,6],single:[1,1,1],limit:[3,3,3],early:[3,1,1]};
  const inputs=s=>pick('batch',s.batch||'mix',Object.fromEntries(Object.entries(sets).map(([key,v])=>[key,v.join(', ')])),'Seats');
  const results=arr=>[arr.reduce((x,y)=>x+y,0),arr.filter(n=>n>=3).length];
  const screen=(out,title='Screen output')=>`<div class="a12-screen"><b>${title}</b><samp>${out.map(esc).join('<br>')}</samp></div>`;
  const old=['DECLARE I, Seats, Total : INTEGER','Total ← 0','FOR I ← 1 TO 3','  INPUT Seats','  Total ← Total + Seats','NEXT I','OUTPUT Total'];
  const patch=['DECLARE I, Seats, Total, Groups : INTEGER',old[1],'Groups ← 0',...old.slice(2,5),'  IF Seats >= 3 THEN','    Groups ← Groups + 1','  ENDIF',...old.slice(5),'OUTPUT Groups'];
  const ledger=(data,count,groups=false)=>table(['Seats','Total',...(groups?['Groups']:[])],data.map((v,i)=>{
    const [t,g]=results(data.slice(0,i+1));
    return [hit(v,i===count-1),i<count?`${t-v} + ${v} = <b>${t}</b>`:'',...(groups?[i<count?hit(g,v>=3):'']:[])];
  }));
  show('baseline','Amendments · two different counts',['Read the brief','Count seats','Test each booking','Keep both results'],(k,s)=>{
    const data=sets[s.batch||'mix'],[total,n]=results(data);
    const seats=`<svg role="img" aria-label="Three bookings with ${data.join(', ')} seats" viewBox="0 0 500 236" class="a12-book">
    ${data.map((x,i)=>`<g transform="translate(0 ${i*77+5})">
    <path d="M5 0H485V17Q460 32 485 48V65H5Z" stroke="#9cac94" fill="${k>1&&x>=3?'#fce5b6':'#e7eee3'}"/>
    <path d="M81 1V64" stroke="#477362" stroke-dasharray="3 4"/>
    <text x="20" y="41" fill="#214d41" font-size="25" font-family="monospace">B0${i+1}</text>
    ${Array.from({length:x},(_,j)=>`<g transform="translate(${99+j*45} 15)" fill="#25685a"><rect width="32" height="25" rx="7"/><path d="M-3 15h6v8h26v-8h6v17H-3Z" stroke="#dde9db"/></g>`).join('')}
    <text x="420" y="41" text-anchor="middle" font-size="21" font-weight="600" fill="#773219">${k<2?x:x>=3?'+1':'0'}</text></g>`).join('')}</svg>`;
    return split(inputs(s)+seats+note(k<2?'One ticket strip per booking. One seat symbol per person.':'Right edge = contribution to the new booking count.'),
      lead('Atlas Cinema already reports all seats sold. Add a second result for bookings of three or more seats.')+
      [ask('Which symbols should you count for each result?'),
       tag(data.join(' + ')+' = '+total+' seats')+ask('Does a booking for three qualify? How many times should a booking for six count?'),
       tag(data.map(v=>+(v>=3)).join(' + ')+' = '+n+' group bookings')+ask('What must the program still output first?'),
       screen([total,n])+note('Line 1 counts people. Line 2 counts qualifying bookings. Try three bookings of exactly three seats.')][k]);
  });
  show('baseline--worked','Baseline · trace the original program',['Agree the old rule','Read booking 1','Read booking 2','Read booking 3','Leave the loop','Set the target'],(k,s)=>{
    const data=sets[s.batch||'mix'],[total,n]=results(data);
    return split(inputs(s)+code(old.join('\n'),!k?[1]:k<4?[3,4]:[6]),
      tag('Before editing')+ledger(data,Math.min(k,3))+(k<4?note('Total starts at 0. Each input is one valid booking. The output is outside the loop.')+
      ask(k===3?'What reaches the screen, and how often?':'Add the next quantity. Has anything reached the screen yet?'):k===4?screen([total])+ask('Keep this result as a baseline. What extra line is required for groups of at least three?'):
      screen([total,n],'Expected after the change')+note('A regression test repeats the original run to catch damage to an existing result.')));
  });
  const entries=[['A2','R|B'],['B1',''],['C4','7']];
  const loglines=entries.map(([id,n])=>id+'|'+n.length+n);
  const full=[patch[0].replace(' :',', N :'),'DECLARE ID, Note, Digit : STRING',...patch.slice(1,3),'OPENFILE "Log.txt" FOR WRITE',...patch.slice(3,9),
    '  INPUT ID','  INPUT Note','  N ← LENGTH(Note)','  Digit ← MID("0123456789", N + 1, 1)','  WRITEFILE "Log.txt", ID & "|" & Digit & Note',patch[9],'CLOSEFILE "Log.txt"',...patch.slice(10)].join('\n');
  const listing=(x,title='Complete program')=>`<figure class="a12-list"><button class="enlarge">${title} ⤢</button><template>${code(x)}</template></figure>`;
  show('baseline--patch','Amendments · preserve the seat total',['Locate the original work','Fill the gaps','Initialise once','Test each request','Print after NEXT','Run both versions','Add a log','Write the length','Read back and retest'],(k,s)=>{
    const data=sets[s.batch||'mix'],[t,n]=results(data);
    if(k<=5){
      const missing=patch.map((v,i)=>[2,6,7,11].includes(i)?'  _______________':v);
      const desc=[
       ask('Keep the seat total for three bookings. Where could you count bookings of three or more without changing this addition?'),
       ask('On paper, initialise Groups, test and update it, then output it after the total.'),
       lead('Set Groups to 0 once. Resetting inside FOR would erase earlier bookings.'),
       lead('Every booking adds seats. Only a qualifying booking adds one to Groups, even if it has six seats.'),
       lead('Output both results once. The original total stays first. Predict the result before you run the amended code.'),
       ledger(data,3,true)+screen([t,n])+note('The original run gave '+t+' seats. Its output survives. If one item can meet two counting rules, test each with its own IF.')];
      return split(code((!k?old:k===1?missing:k===2?missing.map((x,i)=>i===2?patch[i]:x):k===3?patch.slice(0,-1):patch).join('\n'),[[4,6],[2,6,7,11],[2],[6,7,8],[10,11],[]][k]),
        inputs(s)+desc[k]+(k>1&&k<5?ask(['','', 'Which lines must run even for two seats?','Which results belong after NEXT?','How can you check old and new behaviour together?'][k]):''),'a12-patch');
    }
    const log=table(['ID','Note',k===6?'Old line':'Saved line'],entries.map(([id,n],i)=>[id,esc(JSON.stringify(n)),k===6?id+'|'+n:id+'|'+hit(n.length)+n]));
    if(k===6)return split(log,lead('The cinema now needs a log as well. Save an ID and a short note on one line per booking. IDs never contain |. A note has 0–9 printable characters and may include |.')+ask('What happens if the reader splits the first line at every |? What if a note starts with a digit?'));
    if(k===7)return split(log+note('After the first |, read one length digit. Take exactly that many characters, even if the note contains |.'),
      code(full.split('\n').slice(11,16).map(v=>v.trimStart()).join('\n'),[2,3])+note('MID starts at position 1. For R|B, N = 3. Position 4 in the digit string gives "3".')+listing(full));
    return split(screen(loglines,'Log.txt · fresh file')+table(['Read ID','Length','Recovered note'],loglines.map(v=>[v.slice(0,2),v[3],esc(JSON.stringify(v.slice(4,4+Number(v[3]))))])),
      inputs(s)+lead('The reader recovers all three notes, including the empty string and the digit. An old reader would keep the length in the note.')+
      table(['Old total','New total','Groups'],[[t,t,n]])+listing(full)+note('Test the file and the report. The ID and note added to each booking must leave both counts intact.'));
  });
  const truth=x=>x?'TRUE':'FALSE';
  show('interface','Interfaces · change a function and its callers',['Find the fixed rule','Bind the arguments','Change the body','Detect a stale limit','Reverse the arguments','Agree a file format'],(k,s)=>{
    const limit=Number(s.cap||8),q=7,check=(x,y)=>x>=1&&x<=y;
    const head='FUNCTION Fits(Qty : INTEGER',tail=') RETURNS BOOLEAN\n  RETURN (Qty >= 1) AND (Qty <= ',old=head+tail+'6)\nENDFUNCTION\nOUTPUT Fits(7)';
    const controls=pick('cap',limit,{6:'6',8:'8'},'Supplied limit');
    if(k===5)return split(tag('Two names in one line')+code('"A,B"    "Li"\nA,B,Li',1)+ask('The file writer joins the names with a comma. Which comma separates them?'),
      tag('A second kind of interface')+lead('A caller and a function agree on argument order. A writer and a reader also need a shared rule for finding each field.')+ask('Could the writer store a character count before each name?'));
    if(!k)return split(controls+code(old,[1,3]),lead('The cinema wants to supply the limit with each call. The old function always checks against six.')+ask('For a request of seven and a limit of '+limit+', what does the old function do? What should it do?'));
    const args=k===4?[limit,q]:[q,limit],actual=check(args[0],k===1?6:args[1]);
    return split(controls+code(head+', Limit : INTEGER'+tail+(k===1?'6':'Limit')+')\nENDFUNCTION\nOUTPUT Fits('+args.join(', ')+')',k===1?[0,3]:k===4?[3]:[1])+
      table(['Argument','1 · Qty','2 · Limit'],[['This call',...args]]),
      [null,lead('Update every call and the header together. The first position carries the quantity. The second carries its limit.')+ask('The body still uses 6. Which call exposes this fault?'),
       lead('Compare Qty with Limit inside the function. Keep the lower bound of 1.')+screen([truth(actual)])+ask('Would a test with limit 6 catch an unchanged body?'),
       table(['Call','Still uses 6','Uses Limit'],[6,8].map(v=>['Fits(7, '+v+')','FALSE',hit(truth(check(7,v)),v===8)]))+note('The first test checks compatibility. The second distinguishes the implementations. Now swap the arguments.'),
       screen([truth(actual)])+lead('Both arguments are integers. Reversing them still gives a legal call, but now it tests whether '+limit+' fits a limit of 7.')+ask('Compare that result with the intended call, Fits(7, '+limit+').')][k]);
  });
  const str=v=>esc(JSON.stringify(v));
  const encoded=v=>String(v.length).padStart(2,'0')+v;
  function scanner(text,spans,step) {
    let n=0;
    const parts=spans.map(([label,chars],j)=>{
      const part=text.slice(n,n+chars);n+=chars;
      return {label,part,n,read:j<step,current:j===step-1};
    });
    const p=parts[step-1]?.n||0;
    return `<figure class="a12-tape"><figcaption>Stored line · ${text.length} characters</figcaption><div>${parts.map(x=>`<span class="${x.read?'read':''} ${x.current?'now':''}">${esc(x.part)}</span>`).join('')}</div><small>${step?parts[step-1].label+' read · ':''}${p===text.length?'End of line':'Next position '+(p+1)} · ${text.length-p} left</small></figure>`;
  }
  const names={normal:['A,B','Li'],num:['7','01'],empty:['','A,B'],bars:['R|B','']};
  show('interface--decode','File formats · read by length',['Find the ambiguity','Read length 1','Take field 1','Read length 2','Take field 2','Check the round trip'],(k,s)=>{
    const sample=s.sample||'normal',[a,b]=[s.name1??names[sample][0],s.name2??names[sample][1]];
    const fields=`<div class="a12-fields">${[a,b].map((v,i)=>`<label>Field ${i+1} <input data-pick="name${i+1}" data-go="0" type="text" maxlength="10" spellcheck="false" value="${esc(v)}"></label>`).join('')}</div>`;
    const controls=pick('sample',s.name1!=null||s.name2!=null?'':sample,{normal:'Comma',num:'Digits',empty:'Empty first',bars:'Empty last'},'');
    const question=fields+controls+note('Try up to 10 printable ASCII characters per field. The two-digit format allows 00–99. Positions start at 1.');
    if(/[^\x20-\x7E]/.test(a+b))return split(question,ask('Use printable ASCII for this example. Try a space, a digit or a comma.'));
    const text=encoded(a)+encoded(b),n=Number(text.slice(0,2)),v=text.slice(2,2+n),m=Number(text.slice(2+n,4+n)),w=text.slice(4+n,4+n+m);
    const strip=scanner(text,[['First length',2],['First field',n],['Second length',2],['Second field',m]],Math.min(k,4));
    return split(question+strip,(!k?lead('Joining the two fields with a comma gives <b class="a12-literal">'+esc(a+','+b)+'</b>. A comma inside either field could be mistaken for the separator.')+ask('Instead, read two length digits before each field. What do the first two digits tell you?'):
      table(['Field','Length','Text recovered'],[['1',hit(n,k===1),k>=2?hit(str(v),k===2):''],['2',k>=3?hit(m,k===3):'',k>=4?hit(str(w),k===4):'']])+
      [null,ask(n?'Read exactly '+n+' characters, starting at position 3. Which is last?':'00 means empty. How far should the reader move for the text?'),
       lead((n?'Take '+str(v)+'.':'Take no characters.')+' The next two positions hold a length.'),
       ask(m?'Take '+m+' characters, starting at position '+(n+5)+'. Which ones?':'00 means the field is empty. How many characters remain?'),
       lead('Both fields are recovered. Compare each with its input, including spaces and punctuation.'),
       lead(hit('Exact match')+' · '+str(v)+' and '+str(w))+ask('Why must a reader that still splits at commas be updated too?')][k]));
  });
  show('interface--join','File formats · extend an existing record',['Read the old record','Find the new boundary','Measure both notes','Write the new line','Read the first note','Verify both notes'],(k,s)=>{
    const [x,y]=({pipe:['X|Y',''],digits:['7','34'],blank:['','|Q'],both:['A,B','R|S']})[s.notes||'pipe'];
    const chars='K2|A9|'+encoded(x)+encoded(y),read=chars.indexOf('|',3)+1;
    const len=Number(chars.slice(read,read+2)),a=chars.slice(read+2,read+2+len),end=read+2+len,b=chars.slice(end+2,end+2+Number(chars.slice(end,end+2)));
    return split(pick('notes',s.notes||'pipe',{pipe:'X|Y',digits:'Digits',blank:'Empty first',both:'Punctuation'},'Notes')+
      table(['Part','Source',k<2?'Length':'Write'],[['ID','K2',k<2?'2':'K2|'],['Shelf','A9',k<2?'2':'A9|'],...[[x,1],[y,2]].map(([v,i])=>['Note '+i,str(v),k<2?'?':hit(encoded(v))])])+
      (k>=3?scanner(chars,[['Old fields',6],['First note',2+len],['Second note',2+b.length]],k-2):code(k?'K2|A9|':'K2|A9',0)),
      [lead('A stock file stores an ID and shelf code. Neither contains |. Two new notes may contain any printable character. Each note fits in 99 characters.')+ask('Where does the shelf code end once the first length is added?'),
       lead('Write a second | after the shelf code. This tells the reader where the old part ends.')+ask('Would another | reliably separate the notes?'),
       lead('Compute each note’s length. Store it as exactly two decimal digits before the note. An empty note still needs 00.')+ask('What would happen if the length could have one digit or two?'),
       lead('The reader stops at the second |. Now it reads two digits, then that many characters. A | within those characters is data.')+ask('Read the first note. Where is the second length?'),
       lead('The reader took '+len+' characters and recovered '+str(a)+'. Read the next two digits at position '+(end+1)+'.')+ask('What does the second note contain?'),
       table(['ID','Shelf','Note 1','Note 2'],[['K2','A9',str(a),str(b)]])+note('Change both writer and reader. Test empty, numeric and punctuation cases. If line breaks are allowed, encode them first and measure the stored text.')+ask('Explain the old boundary, how each length is calculated and stored, and how the reader uses it.')][k]);
  });
  show('count--explain','Regression tests · outcomes and progress',['Choose contrasting runs','Verify both totals','Change the display','Compare the intervals'],(k,s)=>{
    const interval=Number(s.rate||50),updates=200/interval;
    if(k<2)return split(table(['Bookings','Seats','Groups'],[[3,1,1],[1,1,1],[3,4,6]].map(arr=>[arr.join(', '),results(arr)[0],k?hit(results(arr)[1]):'?'])),
      lead('Keep the number of seats. Add one group per booking of three or more, starting at zero.')+
      (k?note('No groups catches unconditional counting. All groups checks repeated increments. A group first catches a counter reset inside the loop.'):ask('Predict the group counts. Which batch exposes a counter reset after the first booking?')));
    return split(pick('rate',interval,{50:'50 rows',10:'10 rows'},'Update every',null)+
      `<figure class="a12-progress"><figcaption>First update · ${interval} of 200 rows</figcaption><progress value="${interval}" max="200"></progress></figure>`+code('FOR Row ← 1 TO 200\n  CALL ImportRow(Row)\n  IF Row MOD '+interval+' = 0 THEN\n    CALL ShowProgress(Row)\n  ENDIF\nNEXT Row',2),
      lead('A different program must import all 200 rows. Only the frequency of progress updates changes.')+
      (k===2?ask('When is the first update? How often does the display change in total?'):tag('200 ÷ '+interval+' = '+updates+' updates')+note('Each step is '+(100/updates)+'% of the file. The loop still reads all 200 rows.')));
  });
  show('count--worked','Overlapping counts · passes and merits',['Read both rules','Mark 1','Mark 2','Mark 3','Mark 4','Check the final totals'],(k,s)=>{
    const input=s.marks==='all'?[70,80,90,100]:[49,50,69,70],i=Math.min(4,k);
    return split(pick('marks',s.marks||'edges',{edges:'49, 50, 69, 70',all:'70, 80, 90, 100'},'Marks')+
      code('IF Mark >= 50 THEN\n  PassCount ← PassCount + 1\nENDIF\nIF Mark >= 70 THEN\n  MeritCount ← MeritCount + 1\nENDIF',i?[0,3,...(input[i-1]>=50?[1]:[]),...(input[i-1]>=70?[4]:[])]:[]),
      note('Start both counts at zero. Each mark ≥ 50 passes. Each mark ≥ 70 also earns a merit.')+
      table(['Mark','Passes','Merits'],input.map((v,j)=>[hit(v,j+1===i),...[50,70].map(t=>i>j?hit(input.slice(0,j+1).filter(n=>n>=t).length,v>=t&&j+1===i):'')]))+
      (k<4?ask('Which tests will be true for '+input[i]+'?'):k===4?ask('What if the second decision ran only when the first was false?'):note('A merit also passes. An ELSE would hide all merits because the pass test succeeds first.')));
  });
  show('interface--worked','Interfaces · input order and call order',['Identify the roles','Match by position','Check old behaviour','Check a new limit'],(k,s)=>{
    const swapped=s.order==='swap',calls=[[6,6],[6,7],[8,7],[8,9]];
    return split(pick('order',s.order||'ok',{ok:'Seats first',swap:'Limit first'},'Call')+
      code('INPUT Limit\nINPUT Seats\nOUTPUT IsValid('+(swapped?'Limit, Seats':'Seats, Limit')+')\n\nFUNCTION IsValid(Qty : INTEGER, Max : INTEGER) RETURNS BOOLEAN\n  RETURN Qty >= 1 AND Qty <= Max\nENDFUNCTION',[k?2:0,k?4:1]),
      lead('The limit is entered first. The function expects the quantity first, then the maximum.')+
      table(['Inputs','Call','Result'],calls.map(([v,x],i)=>{const [a,b]=swapped?[v,x]:[x,v];return [v+', '+x,k?'IsValid('+a+', '+b+')':'',k>1+(i>1)?hit(truth(a<=b),(a<=b)!==(x<=v)):''];}))+ask(k<2?'Which equal inputs could hide a reversed call?':'Does the call still match the rule for every pair?'));
  });
  show('interface--explain','Interfaces · update both ends',['Bind the arguments','Send text as data','Check for a reply','Skip safely','Read the requested lines'],(k,s)=>{
    if(!k)return split(code('INPUT Limit\nINPUT Seats\nOUTPUT IsValid(Seats, Limit)',2),lead('The caller reads 8, then 7. The validator expects quantity before maximum and accepts quantities from 1 to the maximum.')+ask('Explain why IsValid(7, 8) is the right call. What else must change when two programs exchange text?'));
    if(k<3)return split(code('3\nReady\nEND\n\n',k===1?[2,3]:0),lead('A sender now needs to send END and blank lines as data. It sends a line count first, here 3. The receiver reads exactly three lines.')+(k===1?ask('How can the receiver distinguish a blank line from no reply?'):note('Use a separate received flag. Return after a time limit to let the caller check for cancellation.')));
    const lines=Number(s.file||4);
    return split(pick('file',lines,{2:'2 lines',4:'4 lines',5:'5 lines'},'File',null)+table(['Line','Action'],Array.from({length:lines},(_,j)=>[j+1,j<3?'Skip':k===4?hit('Display'):'Pending'])),
      lead('Read two lines starting at line 4. Check for end of file (EOF) before each read, including skipped lines.')+
      (k===3?ask('Skip three lines if possible. Are two lines left?'):screen([truth(lines>=5)],'Return value')+note(lines<3?'The file ends while skipping.':lines===4?'Only line 4 is available. A partial result returns FALSE.':'Both requested lines were displayed.')));
  });
  show('record--explain','File amendments · preserve meaning',['Measure a field','Restore types','Remove comments','Fit a title','Start an account file','Send a reminder'],(k,s)=>{
    if(!k)return split(table(['Text','Length','Saved'],[['""','00','00'],['A,B','03','03A,B'],['99 letters','99','99 + the letters']]),lead('Store the two-digit character count before a single-line text value. Test reading it back.')+ask('Why must a writer refuse 100 letters or change the format?'));
    if(k===1)return split(code('A7|12|Y')+table(['Field','Read as','Value'],[['ID','STRING','A7'],['Qty','INTEGER','12'],['Active','BOOLEAN', 'TRUE']]),lead('Here no field contains |. The reader knows the order and converts decimal digits into a number and Y into TRUE.')+ask('Why would reading the quantity as a string cause trouble when adding stock?'));
    if(k===2)return split(table(['Line','Trim start','Write'],[['"  STOP//end"','STOP//end','STOP'],['"  //end"','//end',hit('Skip')],['"GO"','GO','GO']]),lead('In this file // always begins a comment. Trim leading spaces, strip the comment, then omit and count blank results.')+screen([1],'Lines omitted'));
    if(k===3)return split(table(['Title','Display'],[['Red sea','Red sea'],['Red sea sunset','Red sea...'],['International','...']]),lead('Fit a title into twelve positions. If too long, reserve three for dots and keep only whole words in the first nine.')+ask('Why are there only dots when the first word needs more than nine positions?'));
    if(k===4)return split(table(['Before','Action'],[['Missing','Create and write'],['Empty','Write first record'],['Has records','Allocate next ID and append']]),lead('New accounts start with ID 100 and zero balance in a fresh file. Preserve existing accounts and their ID allocation rule.')+ask('Which existing records could a new write-mode file erase?'));
    return split(table(['ID','Due','Returned'],[['K2','4 May','Yes'],['B6','6 May','No'],['A1',hit('4 May'),'No']]),lead('Today is 5 May. Only an item still on loan with a due date before today is overdue. The hire desk needs to send a reminder.')+ask('Which item qualifies? Which missing field would let the desk send a reminder?')+note('Check that the record contains the item ID, due date or a way to derive it, return status and contact address.'));
  });
}
if(typeof module!=='undefined'&&module.exports)module.exports=registerAmend;
else registerAmend(window.S12);
