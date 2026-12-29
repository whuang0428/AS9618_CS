function registerFiles(api,models) {
  'use strict';
  const {walk,pick,split,code,tag,lead,ask,note,esc}=api;
  const M=models;
  const page=(key,title,labels,draw)=>walk('booking-'+key,title,labels,(k,s)=>'<div class="folio">'+draw(k,s)+'</div>');
  const pair=(a,b)=>split(a,b,'folio-pair');
  const quote=x=>x===null?'—':esc(JSON.stringify(x));
  const line=(name,value)=>'<div class="io-register"><span>'+name+'</span><b>'+value+'</b></div>';
  function file(name,lines,mode,pos,highlight=-1,rows=4){
    const contents=Array.from({length:Math.max(rows,lines.length+1)},(_,i)=>{
      const live=i<lines.length,here=i===pos;
      const cursor=here?(mode==='READ'?(live?'read':'end'):'write'):'';
      return `<li class="${here?'io-here':''} ${i===highlight?'io-change':''}"><i>${live?i+1:''}</i><b>${live?esc(lines[i]):''}</b><em>${cursor?('◀ '+cursor):''}</em></li>`;
    }).join('');
    return `<figure class="io-sheet" aria-label="${name}, ${lines.length} lines"><figcaption><span>${name}</span><b>${mode||'closed'}</b></figcaption><ol>${contents}</ol><div class="io-foot">${lines.length} line${lines.length===1?'':'s'} · ${pos==null?'on disk':'next position '+(pos+1)}</div></figure>`;
  }
  page('file-persistence','What survives a restart?', ['Choose a mode','Open','Use the file','Close','Restart'],(k,s)=>{
    const mode=s.mode||'APPEND',read=mode==='READ';
    let doc=M.createFile(['Ada','Bo']);
    for(const act of [mode,read?'read':'write','close'].slice(0,k))doc=M.fileAction(doc,act,'Cy').state;
    const choices=pick('mode',mode,{READ:'READ',WRITE:'WRITE',APPEND:'APPEND'},'Mode');
    const program=code(`OPENFILE "Names.txt" FOR ${mode}\n${read?'READFILE "Names.txt", Name':'WRITEFILE "Names.txt", "Cy"'}\nCLOSEFILE "Names.txt"`,k-1);
    const hint=[
      'We want to add Cy and keep the earlier names. Predict what opening the file will do.',
      read?'The cursor marks the next unread line. Which name will be copied?':mode==='WRITE'?'Opening for WRITE has already removed Ada and Bo. Where will Cy go?':'APPEND leaves the old lines in place. Which line will Cy occupy?',
      read?'Reading copied a line into memory. Did it change the text file?':'Compare the saved names with the original list. Now close the file.',
      'The handle is closed. End this run. Which data will still be there tomorrow?',
      read?'Name is gone. A later run can read Ada and Bo from secondary storage.':mode==='WRITE'?'Only Cy survived. Reopening for WRITE on every pass would discard each earlier result.':'The next run can read all three names. Try WRITE with the same starting file.'
    ];
    return pair(file('Names.txt',doc.stored,doc.mode,doc.pointer,k===2?(read?0:doc.stored.length-1):-1)+line('Name in memory',k===4?'new run':quote(doc.variable)),choices+note('Each trial starts with Ada and Bo on separate lines. A text file keeps data after a program ends.')+program+ask(hint[k]));
  });
  const incoming=s=>s.source==='empty'?[]:s.source==='last'?['Asha','Ben','']:['Asha','','Ben'];
  function fileTrace(s){
    const src=incoming(s);
    let f=M.createFile(src);
    const frames=[],out=[];
    const add=(label,row,hint,lit=-1)=>frames.push({label,row,hint,lit,f,out:out.slice()});
    add('Predict',-1,'A numbered blank line stores an empty string. How many reads can succeed?');
    f=M.fileAction(f,'READ').state;
    add('Open',1,'EOF means end of file. Test it before reading. Is there an unread line?');
    for(let i=0;i<=src.length;i++){
      f=M.fileAction(f,'eof').state;
      add('Test EOF',2,f.eof?'EOF is TRUE, so NOT EOF is FALSE. Exit without another read.':'EOF is FALSE. READFILE can copy line '+(i+1)+' into Name.');
      if(f.eof)break;
      f=M.fileAction(f,'read').state;
      add('Read '+(i+1),3,f.variable===''?'The cursor advanced. Name holds an empty string. What will OUTPUT print?':'Name now holds line '+(i+1)+'. The cursor moved on. What will OUTPUT print?',i);
      out.push(f.variable);
      add('Output '+(i+1),4,'The screen gained one line. Return to the EOF test. Did OUTPUT move the file cursor?',i);
    }
    f=M.fileAction(f,'close').state;
    add('Close',6,src.length?'Three successful reads, four EOF tests. The blank line produced a blank output line.':'No lines, no reads and no output. There was still one EOF test.');
    return frames;
  }
  page('file-read-eof','A blank line or the end of the file?',s=>fileTrace(s).map(x=>x.label),(k,s)=>{
    const {row,hint,lit,f,out}=fileTrace(s)[k];
    const program=code('DECLARE Name : STRING\nOPENFILE "Names.txt" FOR READ\nWHILE NOT EOF("Names.txt")\n  READFILE "Names.txt", Name\n  OUTPUT Name\nENDWHILE\nCLOSEFILE "Names.txt"',row);
    const values=line('Name',quote(f.variable))+line('EOF test',row===2?String(f.eof).toUpperCase():'—');
    return pair(pick('source',s.source||'middle',{middle:'Blank in middle',last:'Blank last',empty:'Empty file'},'')+file('Names.txt',f.stored,f.mode,f.pointer,lit)+'<div class="io-duo">'+values+'</div>',program+'<div class="io-screen"><small>Screen · '+out.length+' lines</small><pre>'+out.map(x=>esc(x)+'\n').join('')+'</pre></div>'+ask(hint));
  });
  function send(s){
    const input=['Asha','','Ben'],frames=[],copy=[];
    let cursor=0;
    const add=(label,wire,explain,closed=false)=>frames.push({label,wire,explain,closed,cursor,lines:copy.slice()});
    add('Connect','—','A can test EOF on its file. B can only receive messages. How can B tell when to close its copy?');
    for(const text of input){
      if(cursor===1&&s.delay==='wait')add('Wait','No message','A blocking receive waits. A delay supplies no data. A receiver with a timeout could retry.');
      cursor++;
      add('Send '+cursor,quote(text),text===''?'The message arrived and its length is zero. Should B write a line?':'A read line '+cursor+' and sent it. Compare both files before B writes.');
      copy.push(text);
      add('Save '+cursor,'Delivered',text===''?'B wrote one blank line. The next name must still be read.':'B wrote one line. A must test EOF again before reading.');
    }
    add('Send marker','&lt;END&gt;','A reached EOF and sent a reserved message that cannot be a data line. Should B store it?');
    add('Close both','—','B recognised the marker and closed the copy. Both files have three lines. Try the full lab to verify the blank line with READFILE.',true);
    return frames;
  }
  page('file-round-trip--experiment','Copy a file between two desks',s=>send(s).map(x=>x.label),(k,s)=>{
    const {cursor,lines,wire,explain,closed}=send(s)[k];
    return pick('delay',s.delay||'direct',{direct:'On time',wait:'Delay before line 2'},'Delivery')+
      '<div class="io-network">'+file('A · Names.txt',['Asha','','Ben'],closed?null:'READ',closed?null:cursor)+
      '<div class="io-channel"><div class="io-wave"></div><strong>'+wire+'</strong><small>message · A to B</small></div>'+
      file('B · Copy.txt',lines,closed?null:'WRITE',closed?null:lines.length,closed?-1:lines.length-1)+'</div>'+ask(explain);
  });
  function booking(s){
    const src=s.pair==='complete'?['Mina','A3','Jo','B1']:['Mina','A3','Jo'];
    const frames=[],out=[];let name=null,seat=null,i=0;
    const add=(label,row,hint)=>frames.push({label,row,hint,name,seat,i,out:out.slice()});
    add('Count records',-1,'A booking uses two lines, name then seat. & joins strings. We reserve | as the separator. Is every pair complete?');
    while(i<src.length){
      add('Next name',0,'One or more lines remain. Can the first test guarantee two lines?');
      name=src[i++];add('Read name',1,'Name changed. Before using Seat, check whether its line exists.');
      add('Check seat',2,i<src.length?'A seat line is available.':'EOF is TRUE. Seat may still contain an earlier value. Skip the read.');
      if(i<src.length){
        seat=src[i++];add('Read seat',3,'Join the fields in order. Which character separates them?');
        out.push(name+'|'+seat);add('Display',4,'OUTPUT previews one booking on screen. To store a line we would use WRITEFILE.');
      }else{
        out.push('Missing seat');add('Report',6,'Report the missing seat. Do not reuse the value left by Mina.');
      }
    }
    add('Stop',0,'No lines remain. If a name could contain |, how would the next program find the field boundary?');
    return {src,frames};
  }
  page('file-read-eof--record','Two lines for one booking',s=>booking(s).frames.map(x=>x.label),(k,s)=>{
    const {src,frames}=booking(s),f=frames[k];
    return pair(pick('pair',s.pair||'short',{short:'Last seat missing',complete:'Complete pairs'},'')+
      file('Bookings.txt',src,'READ',f.i,-1,5)+line('Screen',f.out.join(' · ')||'—'),
      code('WHILE NOT EOF("Bookings.txt")\n  READFILE "Bookings.txt", Name\n  IF NOT EOF("Bookings.txt") THEN\n    READFILE "Bookings.txt", Seat\n    OUTPUT Name & "|" & Seat\n  ELSE\n    OUTPUT "Missing seat"\n  ENDIF\nENDWHILE',f.row)+
      '<div class="io-duo">'+line('Name',quote(f.name))+line('Seat',quote(f.seat))+'</div>'+ask(f.hint));
  });

  const listing=['DECLARE Street, Postcode : STRING','OPENFILE "In.txt" FOR READ','OPENFILE "Out.txt" FOR WRITE','WHILE NOT EOF("In.txt")','  READFILE "In.txt", Street','  READFILE "In.txt", Postcode','  WRITEFILE "Out.txt",','    Street & "|" & Postcode','ENDWHILE','CLOSEFILE "In.txt"','CLOSEFILE "Out.txt"'];
  function deliveries(s){
    const src=s.input==='empty'?[]:['Hill Road','Q7','Mill Lane','R1'];
    let pos=null,end=null,street,postcode,out=['old'];
    const frames=[];
    const add=(label,row,hint,holes=[])=>frames.push({label,row,hint,holes,pos,end,out:out.slice()});
    add('Brief',-1,'Rebuild Out.txt with one street|postcode line per delivery. In.txt holds complete pairs, street first. Neither field contains |. How many reads per write?');
    add('Write modes',-1,'Write the two OPENFILE lines and loop test on paper. Replace the old output even if the input is empty.',[1,2,3,4,5,6,7]);
    add('Write body',[1,2,3],'Now fill in the loop. Read in order and join both fields with the reserved character.',[4,5,6,7]);
    add('Check code',[4,5,6,7],'One WRITEFILE statement spans two lines here. Why does the loop need only one EOF test per pair?');
    pos=0;add('Open input',1,'The input is open for reading. What happens to the old output on the next instruction?');
    out=[];end=0;add('Open output',2,'WRITE cleared the old file. Both files stay open throughout the loop.');
    while(pos<src.length){
      add('Test EOF',3,'A line remains. The complete-pair guarantee makes both reads safe.');
      street=src[pos++];add('Street',4,'Street = '+street+'. Which field is next?');
      postcode=src[pos++];add('Postcode',5,'Postcode = '+postcode+'. Predict the next output line.');
      out.push(street+'|'+postcode);end++;add('Write pair',[6,7],'One line written. Check the separator position, then retest EOF.');
    }
    add('Exit',3,'EOF is TRUE. No further reads or writes are allowed in this loop.');
    pos=null;add('Close input',9,'The input is closed. Which handle is still open?');
    end=null;add('Close output',10,src.length?'Two pairs became two lines. Allowing | inside a field would make the boundary ambiguous.':'No pair was read. Opening in WRITE mode still left a new, empty output file.');
    return {src,frames};
  }
  page('file-read-eof--files','Build a delivery file',s=>deliveries(s).frames.map(x=>x.label),(k,s)=>{
    const {src,frames}=deliveries(s),f=frames[k];
    const files='<div class="io-pair">'+file('In.txt',src,f.pos==null?null:'READ',f.pos,-1,5)+file('Out.txt',f.out,f.end==null?null:'WRITE',f.end,-1,5)+'</div>';
    const brief=lead('Each delivery in In.txt occupies two lines. Rebuild Out.txt as one street|postcode line per delivery.')+
      tag('Format of one record')+tableRecord()+note('Each pair is complete. The vertical bar is reserved for the separator.');
    const program=code(listing.map((v,i)=>f.holes.includes(i)?(i===7?'':'_'.repeat(23)):v).filter(Boolean).join('\n'),f.row);
    return pair(pick('input',s.input||'full',{full:'Two pairs',empty:'Empty'},'In.txt')+files+ask(f.hint),k?program:brief);
  });
  function tableRecord(){
    return '<dl class="io-record"><dt>Line 1</dt><dd>Street</dd><dt>Line 2</dt><dd>Postcode</dd></dl>';
  }
  const item=(x,hot=false)=>'<b class="io-token '+(hot?'hot':'')+'">'+x+'</b>';
  function shape(type,letters,op){
    const cells=letters.map((x,i)=>item(x,op===i));
    const label=type==='stack'?'Top':type==='queue'?'Front':'Head';
    const chain=letters.map((x,i)=>'<span>'+item(x,i===op)+'<i>'+(i===letters.length-1?'∅':'↗')+'</i></span>').join('<em>⟶</em>');
    return '<div class="io-shape io-'+type+'">'+(letters.length?'<small>'+label+'</small>':'')+
      (type==='list'?chain:cells.join(''))+'</div>';
  }
  page('adt-contract','Same items, different operations',['Choose a rule','Add A','Add B','Predict','Remove','Compare'],(k,s)=>{
    const method=s.rule||'line',both=method==='line',list=!both;
    const rows=both?[['stack','Stack','Push','Pop'],['queue','Queue','Enqueue','Dequeue']]:[['list','Linked list','Append','Remove first']];
    const picture=rows.map(([t,label,add,remove])=>{
      const a=['A','B'].slice(0,Math.min(k,2)),stack=t==='stack';
      let event=k<1?'Empty':k<=2?add+' '+a[k-1]:remove+' ?';
      if(k>=4)event=remove+' · returned '+(stack?a.pop():a.shift());
      if(list&&k===5){a.unshift('C');event='Insert C before B';}
      return '<div class="io-example">'+line(label,event)+shape(t,a,k===1?0:k===2?1:k===5&&list?0:-1)+'</div>';
    }).join('');
    const explain=both?[
      'Push adds to the top of a stack. Enqueue adds to the rear of a queue. Start with A, then B.',
      'Both hold A. Where will B go in each structure?',
      'Pop removes the top item. Dequeue removes the front item. Predict both returns.',
      'Write the returned letter and the remaining letter for each structure.',
      'B left the stack. A left the queue. Which return depended on the earliest arrival?',
      'The stack is last in, first out (LIFO). The queue is first in, first out (FIFO). Try a list with an explicit insertion position.'
    ]:[
      'A linked list stores data and a link to the next node. Here we append at the end and remove from the head.',
      'A is the head. ∅ means no next node. Which link will change when we append B?',
      'A links to B. Follow links from the head to read the order.',
      'Remove the first node. Where should the head point now?',
      'B became the head. How could we put C before B without moving B?',
      'C links to B. The head now points to C. The insertion position belongs to the operation we specified.'
    ];
    return pair('<div class="io-examples">'+picture+'</div>',pick('rule',method,{line:'Stack and queue',list:'Linked list'},'')+
      tag('Abstract data type (ADT)')+lead('An ADT specifies the data and the operations allowed on it, including what each operation does.')+ask(explain[k])+note('An implementation chooses how to store the items and carry out those rules.'));
  });
  page('adt-contract--active','Occupied cells and active items',['Locate Top','Pop E','Pop D','Pop C','Predict reuse','Push X'],(k,s)=>{
    const erase=s.clear==='yes',pop=Math.min(k,3),top=k===5?2:4-pop;
    const slots=['A','B','C','D','E'].map((v,i)=>{
      const active=i<=top,value=i===2&&k===5?'X':v;
      return '<div class="'+(active?'live':'stale')+'"><small>'+i+'</small><b>'+(!active&&erase?'·':value)+'</b><span>'+(i===top?'◀ Top':!active?'unused':'')+'</span></div>';
    }).reverse().join('');
    const result=['E','D','C'].slice(0,pop);
    return pair('<div class="io-stackview">'+slots+'</div>'+line('Popped',result.join('   ')||'—'),
      pick('clear',s.clear||'no',{no:'Keep old letters',yes:'Erase on pop'},'Storage')+
      note('A stack of capacity 5 uses indices 0 to 4. Top marks the last active item. A pop returns that item and reduces Top by one.')+
      line('Top',top)+line('Active items',top+1)+
      ask(['Which cell does the first pop read?','Which letter will the second pop return?','Which item is now at the top?','Only A and B are active. Switch the storage policy and repeat. Does the return order change?','Push X. Which cell can the stack reuse?','X now occupies index 2. Capacity is still five. Only the boundary determines which cells are active.'][k]));
  });
}
if(typeof module!=='undefined'&&module.exports)module.exports=registerFiles;
else registerFiles(window.S10,window.S10Models);
