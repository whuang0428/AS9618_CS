function registerRoutines(api,models) {
  'use strict';
  const {walk,code,pick,ask,lead,tag,note,hit,esc,split,table}=api;
  const page=(suffix,...args)=>walk('program-booking-'+suffix,...args);
  const pair=(a,b)=>split(a,b,'r11');
  const quote=s=>esc(JSON.stringify(s));
  const screen=(...lines)=>'<div class="r11-screen"><b>OUTPUT</b><samp>'+lines.map(esc).join('<br>')+'</samp></div>';
  const indices=n=>Array.from({length:n},(_,i)=>i);
  function tape(text,first=0,count=0,start=1){
    const s=Array.from(text);
    return '<div class="r11-chars" aria-label="'+esc(text)+'">'+s.map((c,i)=>{
      const n=i+start;
      return `<span class="${n>=first&&n<first+count?'on':''}"><small>${n}</small><b>${c===' '?'␣':esc(c)}</b></span>`;
    }).join('')+'</div>';
  }
  const read=(label,val='')=>`<div class="r11-res"><b>${label}</b><samp>${val}</samp></div>`;

  page('numeric-routines','From a random value to a desk number',
    ['Six desks','Draw a REAL','Drop the fraction','Shift by one','Test both ends','Change the range','Leave gaps'],(k,s)=>{
    const low=k<5?1:({four:4,negative:-4})[s.range]??4, n=low===-4?9:6;
    const r=s.draw==='first'?0:s.draw==='last'?n-0.01:2.75, i=Math.floor(r), last=low+n-1;
    const range=indices(n),labels=(fn,show=true)=>range.map(x=>`<span class="${i===x&&k?'here':''}">${show?fn(x):'·'}</span>`).join('');
    const band=(title,content)=>`<div class="r11-band"><b>${title}</b><div>${content}</div></div>`;
    const scale=`<div class="r11-scale" style="--n:${n}">${band('RAND('+n+')',labels(x=>'<small>'+x+'</small>')+'<i>'+n+'</i>'+(k?`<em style="left:${100*r/n}%"></em>`:''))}
      ${band('INT',labels(x=>x,k>=2))}${band(k===6?'Every second desk':'Desk number',labels(x=>low+x*(k===6?2:1),k>=3))}</div>`;
    const shift=(low>0?'+ ':'- ')+Math.abs(low);
    const expr='Roll ← RAND('+n+')\nWhole ← INT(Roll)\nDesk ← '+(k===6?'2 * ':'')+'Whole '+shift;
    const askFor=[
      'A function takes an argument and returns a value. Is a fractional value a valid desk number?',
      'The triangle marks '+r.toFixed(2)+'. Which interval contains it? Its left end is included, its right end excluded.',
      'INT removes the fraction here. The first interval gives 0. How can desk 1 be the first result?',
      'Whole is '+i+'. Predict the desk for the first and last possible intervals.',
      'Try 0.00 and 5.99. Why can the result never be 7?',
      'There are '+last+' − ('+low+') + 1 = '+n+' choices. Why add the lower bound after applying INT?',
      'Multiply the position by 2 before shifting it. Which desk numbers have now disappeared?'
    ];
    return pair(lead(k<5?'Allocate one of six desks numbered 1 to 6.':k===5?'Select any integer from '+low+' to '+last+', including both ends.':'Use the same draw to reach only alternate desks.')+
      (k>=5?pick('range',s.range||'four',{four:'Start at 4',negative:'Start at −4'},'First',5):'')+
      scale+note('RAND('+n+') returns a REAL from 0 up to but excluding '+n+'. The scale uses sample draws.'),
      pick('draw',s.draw||'mid',{first:'0.00',mid:'2.75',last:(n-0.01).toFixed(2)},'Draw',null)+
      code(expr,k?[Math.min(k-1,2)]:[])+read('Roll · Whole · Desk',[k?r.toFixed(2):'—',k>=2?i:'—',k>=3?low+i*(k===6?2:1):'—'].join(' · '))+
      ask(askFor[k]));
  });

  page('string-positions','Which characters does MID read?',
    ['Number the characters','Count them','Find the start','Read a count','Take the suffix','Join','Display'],(k,s)=>{
    const t=s.val==='space'?'AB 0042':'ART0072',n=t.length,start=4,count=2;
    const part=t.slice(start-1,start-1+count),suffix=t.slice(-4),label='ID-'+suffix;
    return pair(tag('Code · STRING')+tape(t,start,k===2?1:k===3?count:k>=4?4:0)+
      note('Positions start at 1. LENGTH counts every character, including a space (␣).')+
      read('LENGTH(Code)',k>=1?n:'')+read('Part',k>=3?quote(part):'')+
      read(k<5?'RIGHT(Code, 4)':'Label',k===4?quote(suffix):k>4?quote(label):''),
      pick('val',s.val||'code',{code:'ART0072',space:'AB␣0042'},'Code')+
      code('Code ← "'+t+'"\nPart ← MID(Code, 4, 2)\nLabel ← "ID-" & RIGHT(Code, 4)\nOUTPUT LENGTH(Code), Part, Label',[0,[],1,1,2,2,3][k])+
      (k===6?screen(String(n)+part+label):'')+
      ask(['How long is the string? Include each zero.','MID(Text, Start, Count) reads Count characters. Where does this call start?',
        'The third argument is a count. Include the character at position 4. Where must the selection end?',
        'Read positions 4 and 5 together. What would RIGHT return if it took four characters from the end?',
        'RIGHT returns the last four characters as text. Why keep them as a string?',
        '& joins strings without adding spaces. The OUTPUT line supplies no separators. Predict the display.',
        'Trace the three pieces of the output back to their sources. Does a space change the position of the final four digits?'][k]));
  });
  page('string-positions--experiment','Follow the supplied string operations',
    ['Set the inputs','Declare strings','Declare the size','Input','Count','Extract','Uppercase','Output','Finish'],(k,s)=>{
    const text=s.val==='mix'?'aRt0072':'ART0072',len=Number(s.length||4);
    const run=models.prepare('strings',{code:text,start:4,length:len}),state=run.frames[k],v=state.variables;
    const prompts=['Predict the result of MID with a start of 4.','Which variable must hold a whole number?','What string will the next line read?',
      'How many positions does the text use?','Start at position 4. Include that position when counting.',
      'Does converting Code to uppercase change the stored Part?','Predict the three items and their separators.','Has OUTPUT changed any saved value?',
      'Change the count or the case. Which results must stay the same?'];
    return pair(pick('val',s.val||'same',{same:'ART0072',mix:'aRt0072'},'Input')+
      pick('length',String(len),{2:'2',4:'4'},'Count')+
      code(run.code.join('\n'),state.line?state.line-1:[]),
      tag(k<3?'Input waiting':'Code in memory')+tape(text,4,k===5?len:0)+
      table(['Variable','Stored value'],['Size','Part','UpperCode'].map((x,i)=>[x,hit(v[x]==null?'—':quote(v[x]),i+4===k)]))+
      (state.output.length?screen(...state.output):note('TO_UPPER returns a new string. The input stays intact.'))+ask(prompts[k]));
  });

  page('string-positions--strings','Print a label from two fields',
    ['Read the specification','Mark the split','Write two lines','Check the slices','Join on paper','Check the join','Print','Check the shortest input'],(k,s)=>{
    const t=k===7?'WX9':s.val||'AB007',a=t.slice(0,2),b=t.slice(2),label=b+'/'+a;
    const listing=['DECLARE Code, Letters, Digits, Label : STRING','INPUT Code','Letters ← MID(Code, 1, 2)','Digits ← MID(Code, 3, LENGTH(Code) - 2)','Label ← Digits & "/" & Letters','OUTPUT Label','OUTPUT LENGTH(Label)'];
    const lines=listing.slice(0,[2,2,4,4,7,7,7,7][k]);
    if(k===2){lines[2]='Letters ← ______________';lines[3]='Digits ← ______________';}
    if(k===4)lines[4]='Label ← ______________';
    return pair(lead('A code has two letters and at least one digit. Print the digits, a slash and the letters. Then print the new length.')+
      (k===7?tag('Test · shortest input'):pick('val',t,{AB007:'AB007',LM91:'LM91'},'Code'))+
      tape(t,3,k?b.length:0)+
      (k>=3?read('Letters · Digits',quote(a)+' · '+quote(b)):'')+
      (k>=5?tape(label,1,b.length):'')+(k>=6?screen(label,label.length):''),
      code(lines.join('\n'),[[],1,[2,3],[2,3],4,4,[5,6],[2,3]][k])+
      ask(['Where do the digits begin? Mark the split before you write code.',
        'Count the highlighted digits. How can you express that count using LENGTH?',
        'Write both calls to MID. Your code must also work if there is only one digit.',
        'Starting at 3 leaves LENGTH(Code) − 2 digits. Why must codes like AB007 keep the digits as text?',
        'Write the join on paper. Keep the slash between the two fields.',
        'Trace the label from left to right. Does the slash count towards its length?',
        'Now predict the two outputs for WX9 without changing the algorithm.',
        'The one-digit suffix still works. Which call would fail if its count were fixed at 3?'][k]));
  });

  page('string-positions--part4','Read a routine before calling it',
    ['Built-in routine','Call the library','Read an interface','Evaluate TAKE','Evaluate LOW','Use the result'],(k,s)=>{
    const t=s.val||'RED7',a=t.slice(0,2),b=a.toLowerCase(),expr='LOW(TAKE("'+t+'", 2))';
    if(k<2){
      const char=k===0;
      return pair(lead(char?'Built-in functions come with the language. A call must supply the expected type.':'A library provides reusable routines. A tested calendar routine saves writing and checking the date calculation again.')+
        tag(char?'One character':'Weekday number')+
        (char?code("UCASE('q')\nLCASE('Q')"):code('DAYINDEX(Visit)'))+
        (char?table(['Argument','Result','Type'],[["'q'","'Q'",'CHAR'],["'Q'","'q'",'CHAR']]):
          '<div class="r11-week">'+['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d,i)=>'<span>'+d+'<b>'+hit(i+1,i===1)+'</b></span>').join('')+'</div>'),
        tag(char?'The type matters':'Supplied calendar convention')+
        (char?note('UCASE and LCASE each take one CHAR. TO_UPPER and TO_LOWER in this lesson take a STRING.'):
          note('DAYINDEX takes a DATE and returns an INTEGER. Here Sunday is 1. A Monday returns 2.'))+
        ask(char?'Which routine could convert the whole string "Red"?':'If Monday were numbered 1 instead, would the same date give the same number?'));
    }
    return pair(tag('Supplied interface')+table(['Call','Result'],[['TAKE(Text, Count)','First Count characters'],['LOW(Text)','Lowercase string']])+
      note('Both routines return a STRING. Text is a STRING and Count is an INTEGER.')+
      pick('val',t,{RED7:'RED7',Ax32:'Ax32'},'Text',2)+tape(t,1,k>=3?2:0),
      tag('Inside out')+code(expr)+(k>=3?read('TAKE',quote(a)):'')+
      (k>=4?code('LOW("'+a+'")',0):'')+(k>=5?read('Result',quote(b)):'')+
      ask(['Which call must return a value before LOW can start?',
        'TAKE receives the text first. Can its result be passed directly to LOW?',
        'Predict the returned value. Keep it as a string.',
        'This expression returns a value. Which instruction would display it? Always check the supplied argument order and numbering.'][k-2]));
  });

  page('string-positions--prepare','One symbol, three types',
    ['Read one position','Inspect the types','Keep the zeros','Convert deliberately'],(k,s)=>{
    const c=s.digit||'0',digits=c+'072',t='ART'+digits;
    return pair(pick('digit',c,{0:'0',5:'5'},'Position 4')+tape(t,4,k<2?1:4)+
      note('A STRING is an ordered sequence of characters. A CHAR holds one character.')+
      (k>=2?tape(digits,1,4)+read('LENGTH(Digits)',4):''),
      code('Code ← "'+t+'"\nPart ← MID(Code, 4, 1)\nDigits ← RIGHT(Code, 4)',k<2?1:2)+
      (k?table(['Written as','Type'],[["'"+c+"'","CHAR"],[quote(c),'STRING'],[c,'INTEGER']]):'')+
      (k===3?read('As an integer',Number(digits)):'')+
      ask(['MID returns a STRING. Which symbol does it pick? How should the result be quoted?',
           'Can a routine that requires a CHAR always accept a one-character STRING? Check its interface.',
           'Does taking the last four characters turn them into a number?',
           'A separate conversion to INTEGER loses any leading zeros. Which type should preserve the ticket number?'][k]));
  });
  page('string-join--worked','Where did the eighth character come from?',
    ['Split the code','Extract both fields','Insert the separator','Join','Count'],(k,s)=>{
    const sep=({slash:'/',none:''})[s.sep]??'-',label='ART'+sep+'0072';
    return pair(pick('sep',s.sep||'dash',{dash:'Hyphen',slash:'Slash',none:'None'},'Insert',null)+
      tag('Code')+tape('ART0072',1,3)+(k>=3?tag('Label')+tape(label,4,sep.length):'')+
      note('Keep both parts as strings. A separator is included only when the program supplies one.'),
      code('Prefix ← MID(Code, 1, 3)\nDigits ← RIGHT(Code, 4)\nLabel ← Prefix & "'+sep+'" & Digits\nOUTPUT LENGTH(Label)',[[0],[0,1],2,2,3][k])+
      (k?read('Prefix · Digits','"ART" · "0072"'):'')+(k>=3?read('Label',quote(label)):'')+
      (k===4?read('Character count','3 + '+sep.length+' + 4 = '+label.length):'')+
      ask(['How many characters should remain after the first three?','What happens to the leading zeros?',
        'Write the new string before joining. Is a space inserted automatically?','Which character now occupies position 4?',
        'Remove the separator. Which positions change?'][k]));
  });
  page('supplied-interface--worked','What type comes out of each expression?',
    ['Read the data','Extract one character','Convert case','Join and count','Compare','Find the remainder','Apply NOT','Apply AND'],(k,s)=>{
    const limit=Number(s.limit||8),paid=s.paid!=='no',truth=v=>v?'TRUE':'FALSE';
    const expr='TO_LOWER(MID(Code, 3, 1))\nLENGTH(Code & "-X") >= Limit\nLimit MOD 3\nLimit < 9 AND NOT Paid';
    const rows=[
      ['STRING',k>=2?'"b"':k?'"B" · inner call':'—'],
      ['BOOLEAN',k>=4?truth(7>=limit):'—'],['INTEGER',k>=5?String(limit%3):'—'],
      ['BOOLEAN',k===7?truth(limit<9&&!paid):'—']];
    const working=['Code = "HQB28"','MID("HQB28", 3, 1) = "B"','TO_LOWER("B") = "b"','LENGTH("HQB28-X") = 7',
      '7 >= '+limit+' = '+truth(7>=limit),limit+' = 3 × '+Math.floor(limit/3)+' + '+(limit%3),'NOT '+truth(paid)+' = '+truth(!paid),truth(limit<9)+' AND '+truth(!paid)+' = '+truth(limit<9&&!paid)];
    return pair(pick('limit',String(limit),{7:'7',8:'8',9:'9'},'Limit',null)+pick('paid',s.paid||'yes',{yes:'TRUE',no:'FALSE'},'Paid',null)+
      code(expr,[[],0,0,1,1,2,3,3][k])+note('Evaluate each line separately. TO_LOWER returns a lowercase string.'),
      tape(k===3||k===4?'HQB28-X':'HQB28',3,k===1||k===2?1:0)+
      code(working[k],0)+table(['Result type','Value'],rows)+
      ask(['Predict the four values before tracing.','What type does the outer call need?','Can LENGTH count a newly joined string?',
        'Test equality by choosing Limit = 7.','Which operator returns the remainder?','Which operand does NOT apply to?',
        'Predict the result of the AND.','Set Paid to FALSE. Which Limit makes the final condition fail?'][k]));
  });
}
if(typeof module!=='undefined'&&module.exports)module.exports=registerRoutines;
else registerRoutines(window.S11,window.Section11Models);
