(() => {
  'use strict';
  const {section, summary, task, walk, pick, read, table, lead, prompt:ask, rows} = S8;
  const {Member, Loan, Copy, Book, MemberCard} = rows;
  const find = (list,id) => list.find(r=>r[0]===Number(id));
  const who = id => find(Member,id)[1];
  const options = list => Object.fromEntries(list.map(([id,name])=>[id,name]));
  const address = mail => mail.replace('@','@<wbr>').replace('.','.<wbr>');
  const oldMail = address(Member[0][2]), newMail = address('asha.new@school.example');
  const shortDate = date => new Date(date).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
  const tag = text => '<div class="cx-tag">'+text+'</div>';
  const note = text => '<p class="cx-note">'+text+'</p>';
  const grid = (a,b,style='') => '<div class="cx-grid '+style+'"><div>'+a+'</div><div>'+b+'</div></div>';
  const result = text => '<div class="cx-result">'+text+'</div>';
  const ink = (v,on=true) => on?'<mark>'+v+'</mark>':v;
  const tint = (values,on) => values.map(v=>ink(v,on));
  const data = (headers,values,style='') => table(headers,values,'cx-data '+style);
  const show = (key,current,choices,label='') => pick(key,current,choices,label,null);
  const svg = (w,h,label,body,cls='') => '<svg role="img" aria-label="'+label+'" viewBox="0 0 '+w+' '+h+'" class="cx-art '+cls+'">'+body+'</svg>';
  const text = (x,y,label,cls='',anchor='middle') => '<text class="'+cls+'" x="'+x+'" y="'+y+'" text-anchor="'+anchor+'">'+label+'</text>';
  const rect = (x,y,w,h,fill,r=0) => '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" rx="'+r+'"/>';
  const path = (d,on=true) => '<path class="cx-wire'+(on?' cx-on':'')+'" d="'+d+'"/>';
  const pine='#154c3e', sand='#ffdf9c', mint='#e0ece4', cream='#f5f4e9';

  // Three additional transactions are paper examples. Keep the shared five loans intact.
  const paperLoans = [[198,1,103,'2027-09-04'],[199,2,101,'2027-09-08'],[200,1,104,'2027-09-21'],...Loan];
  const refs = id=>paperLoans.filter(r=>r[1]===id).map(r=>r[0]);
  const borrowers = Member.filter(r=>refs(r[0]).length);
  const flat = (list,active=0,changed=0) => data(['Loan','Date','Copy','Member','Current email'],
    list.map(([id,m,c,date])=>[id+(id<201?'*':''),shortDate(date),c,ink(m+' · '+who(m),active===m),
      ink(changed===id?newMail:address(find(Member,m)[2]),active===m)]),'cx-flat');
  const loanPicker = s => pick('id',s.id||'201',options(Loan.map(([id])=>[id,id])),'Loan');
  const memberList = (active,changed=false) => data(['MemberID','Name','SchoolEmail'],Member.map(([id,name,mail])=>
    tint([id,name,changed&&id===1?newMail:address(mail)],active===id)));

  section('8.1 · Files and related tables');
  walk('flat-file','Flat-file databases',['Compare','Add loans','Find repeats'],(n,s)=>{
    const id=Number(s.person||1);
    return lead(n?'* Loans 198–200 are paper examples. The live library has five loans.':'A database organises related data. Here one flat file stores one row per loan.')+
      flat(n?paperLoans:Loan.slice(0,2),n===2?id:0)+
      (n===2?show('person',String(id),options(borrowers),'Trace')+ask('Which facts repeat for '+who(id)+'? Which facts must stay separate?'):
       ask(n?'Count Asha’s email addresses. How many would you have to edit?':'Compare 201 and 202. What repeats even though the copies differ?'));
  });
  walk('flat-count','Data redundancy · count the copies',['Count','Keep one','Total'],(n,s)=>{
    const id=Number(s.person||1), count=refs(id).length;
    return lead('A member has one current email. Each envelope below represents one stored address. The number is its loan ID.')+
      '<div class="cx-mails">'+borrowers.map(([m,name])=>'<div class="'+(n<2&&m===id?'cx-trace':'')+'"><b>'+name+'</b>'+refs(m).map((loan,i)=>
      '<span class="'+(n&&i?'cx-extra':'')+'">'+svg(46,30,'Email',rect(1,1,44,28,n&&i?'#f3c4ad':mint,3)+'<path d="M2 3L23 19L44 3M2 27L16 15M44 27L30 15" stroke="'+pine+'" fill="none" stroke-width="1.8"/>')+loan+'</span>').join('')+
      (n?'<strong>'+ (refs(m).length-1)+' extra</strong>':'')+'</div>').join('')+'</div>'+
      (n===2?result(paperLoans.length+' stored − '+borrowers.length+' needed = '+(paperLoans.length-borrowers.length)+' extra addresses')+
      note('Data redundancy is unnecessary repetition of a fact. All eight loan events still matter.'):
      show('person',String(id),options(borrowers),'Count')+ask(n?who(id)+' needs '+count+' edits in the flat file. How many extra addresses are there across all three members?':
      'How many addresses must change for '+who(id)+'? How many could we avoid storing?'));
  });
  walk('repeat','Data redundancy and inconsistency',['Predict','Edit 198','Edit 200','Edit 201','Edit 202'],n=>{
    const updated=done=>done?ink(newMail):oldMail;
    return lead('Asha changes her email to <b>'+newMail+'</b>. Edit one stored address per step in each design.')+
      grid(tag('Flat file · '+n+' of 4 edited')+data(['Loan ID','Member ID','Current email'],refs(1).map((id,i)=>[ink(id,n===i+1),1,updated(i<n)])),
        tag('Member · '+Math.min(n,1)+' of 1 edited')+data(['Member ID','Current email'],[[1,updated(n>0)]])+
        note('All four loans use MemberID 1 to find this single address.')+
        (n>0&&n<4?result((4-n)+' old · '+n+' new'):''))
      +ask(['After one edit, which loans will still give the old address?','Data inconsistency means stored facts disagree. Compare 198 with 200.',
        'Loan 201 is still open. Where would its reminder go in each design?','Which last copy still conflicts?',
        'Four edits against one. The next lookup uses the five original loans.'][n]);
  });
  walk('lookup','Relational databases · match the identifier',['Choose','Read ID','Find member'],(n,s)=>{
    const [id,m,c]=find(Loan,s.id||201);
    return loanPicker(s)+grid(tag('Loan · events')+data(['LoanID','MemberID','CopyID'],Loan.map(([l,p,k])=>[ink(l,l===id),ink(p,l===id&&n),k])),
      tag('Member · people')+memberList(n===2?m:0,true))+
      ask(['A relational database links tables through shared values. Which field connects this loan to a person?',
        'Find MemberID '+m+' on the right. Who borrowed copy '+c+'?',who(m)+' borrowed copy '+c+'. The email comes from one Member row. Try another loan.'][n]);
  });
  const spine=([id,b,shelf],selected)=>'<button class="cx-spine" data-pick="copy" data-value="'+id+'" data-go="0" aria-pressed="'+(selected===id)+'">'+
    svg(88,146,'Copy '+id,rect(5,4,78,138,[pine,'#356882','#a34b37'][b-1],4)+
    '<path d="M13 4V142M6 20H82M6 89H82" stroke="#ffffff66" stroke-width="2"/>'+
    text(45,57,find(Book,b)[1],'cx-white')+rect(16,98,56,34,'#fff8e1',2)+text(44,112,shelf,'cx-small')+text(44,127,id,'cx-small'))+'</button>';
  walk('copies','Book and Copy',['Choose','Find title','Check slip'],(n,s)=>{
    const [id,b,shelf]=find(Copy,s.copy||101);
    return grid(tag('Select a physical copy')+'<div class="cx-shelf">'+Copy.map(r=>spine(r,id)).join('')+'</div>'+
      note('Return slip · '+find(Book,b)[1]+(n===2?' · <b>Copy '+id+'</b>':'')),
      tag('Book · one row per title')+data(['BookID','Title','Category'],Book.map(r=>tint(r,n&&r[0]===b)))+
      tag('Copy · one row per object')+data(['CopyID','BookID','ShelfCode'],Copy.map(r=>[ink(r[0],id===r[0]),ink(r[1],n&&r[1]===b),r[2]])))+
      ask(['Which title and shelf match copy '+id+'?','Shelf '+shelf+'. If a slip just says “Atlas”, which two copies could it mean?',
        'Copies 101 and 102 both refer to BookID 1. A return needs CopyID to close the right loan.'][n]);
  });
  walk('cards','MemberCard and Loan',['Scan','Match member','Find open loans'],(n,s)=>{
    const id=Number(s.card||1), code=find(MemberCard,id)[1], open=Loan.filter(r=>r[1]===id&&!r[6]);
    return grid(tag('Scan a current library card')+pick('card',String(id),options(MemberCard),'')+
      svg(324,139,'Library card '+code,rect(0,0,324,139,pine,11)+text(18,32,'SCHOOL LIBRARY','cx-white','start')+
      text(18,64,code,'cx-white','start')+text(304,64,n?'Member '+id:'Member ?','cx-white','end')+rect(16,78,292,45,'white')+
      Array.from({length:54},(_,i)=>rect(25+i*5,82,1+(i*id+i*i)%4,37,'#183533')).join(''),'cx-card')+
      read(42,'s8-library-complete-records','Inspect all five tables'),
      tag('Loan · FALSE means still out')+data(['LoanID','MemberID','CopyID','Returned'],Loan.map(([l,m,c,,,,r])=>tint([l,m,c,String(r).toUpperCase()],n&&m===id&&(n===1||!r)))))+
      ask(!n?'Each member has at most one current card. Scan '+code+' to find the member number.':n===1?'Which loans for '+who(id)+' still need a reminder?':
      who(id)+' · '+(open.map(r=>'Loan '+r[0]+' for copy '+r[2]).join(' and ')||'No open loans')+'.');
  });
  walk('anomalies','Insertion, update and deletion anomalies',['Choose change','Apply','Compare'],(n,s)=>{
    const action=s.change||'insert', insert=action==='insert', edit=action==='edit';
    const selected=insert?4:edit?1:3;
    const event=insert?'Dara has no loan. Register her.':edit?'Change Asha’s email on loan 201.':'Remove Chen’s only loan, 204.';
    const sample=Loan.filter(r=>[201,202,204].includes(r[0])&&!(n&&action==='delete'&&r[0]===204));
    return pick('change',action,{insert:'Insert',edit:'Update',delete:'Delete'},'Test')+lead(event)+
      grid(tag('Flat file · selected loans')+flat(sample,selected,n&&edit?201:0),
        tag('Related tables · Member')+data(['MemberID','Name','SchoolEmail'],Member.filter(([id])=>!insert||id!==4||n).map(([id,name,email])=>
          tint([id,name,n&&edit&&id===1?newMail:address(email)],id===selected))))+
      ask(!n?'Each flat row must describe a loan. Predict what happens to the member’s details.':n===1?'Compare the two sides. Which fact is missing or contradictory?':
        (insert?'No valid loan row can store Dara yet. A Member row can.':edit?'201 and 202 disagree. A single Member edit reaches both loans.':'Chen’s contact details disappear with 204. A separate Member row survives.'))+
        (n===2?note('An anomaly is an unwanted effect caused by the way we store a fact.'):'');
  });
  walk('format','Program–data dependency',['Predict','Read item 3','Read by name'],n=>
    lead('Use the original address again. A reminder program reads item 3. A new file layout inserts TutorGroup.')+
    data(['Layout','1','2','3','4'],[['Old','1','Asha',ink(oldMail,n>0),'—'],['New','1','Asha',ink('8A',n===1),ink(oldMail,n===2)]])+
    result('To · '+(!n?'?':n===1?'8A  ×':oldMail))+
    ask(['Which value will the program send to the mail service?','Programs tied to a position need checking. What if we request SchoolEmail by name?',
      'Data independence allows a storage change behind a stable logical interface. Renaming SchoolEmail could still break the request.'][n]));
  walk('isolation','Data isolation and record locking',['Match','Join','Read','Write A','Write B'],(n,s)=>{
    if(n<2) return lead('Two desks keep separate files. Can the librarian combine them safely using names alone?')+
      grid(tag('Contacts')+data(['Name','Email','MemberID'],[['Asha K',oldMail,n?ink(1):'?']]),
        tag('Loan register')+data(['Borrower','Copy','MemberID'],[['Asha',101,n?ink(1):'?']]))+
      (n?note('A shared MemberID overcomes data isolation. A database management system (DBMS) can give pupils a view of titles while hiding private contact details.'):'')+
      ask(n?'Now two desks each add one to a count of 5. What if they both read before either writes?':'Which shared value could show that both rows describe the same member?');
    return lead('Two desks make concurrent updates. The count starts at 5. Each desk adds one to the value it reads.')+
      grid(...[false,true].map(lock=>tag(lock?'With a record lock':'Without coordination')+
        data(['Time','Desk A','Desk B','Stored'],[
          [1,lock?'Lock · read 5':'Read 5',lock?'Wait':'Read 5',5],
          [2,n>=3?'Write 6'+(lock?' · unlock':''):'—',lock?'Wait':'—',n>=3?6:'—'],
          [3,'—',n===4?(lock?'Lock · read 6':'Use old 5'):'—',n===4?6:'—'],
          [4,'—',n===4?'Write '+(lock?7:6):'—',n===4?ink(lock?7:6):'?'] ])))+
      (n===3?pick('prediction',s.prediction||'',{equal:'7 and 7',lost:'6 and 7',both:'6 and 6'},'Predict the two totals',4):'')+
      ask(n===4?(s.prediction?(s.prediction==='lost'?'Correct. ':'Check B’s first read. '):'')+
        'One update is lost without the lock. A table lock can also delay writers on different rows.':
        n===3?'Which value will B write in each case?':'What value can B read while A holds the lock?');
  });
  summary('files-summary','Why use a relational database?',
    lead('Keep each shared fact once. Repeat identifiers to connect the events that use that fact.')+
    data(['One flat file or separate files','Shared database design','Effect'],[
      ['Redundancy · four email copies','One Member row stores the address.','Less wasted space.'],
      ['Inconsistency · conflicting copies','Each Loan uses MemberID.','One edit reaches every lookup.'],
      ['Data isolation · incompatible lists','Common IDs link tables in queries.','Combine facts in complex searches.'],
      ['Program–data dependency · item 3','Use logical names through the DBMS.','Storage changes can leave code intact.'],
      ['Uncontrolled access · full files','Assign rights and restricted views.','Limit disclosure.'],
      ['Lost updates · two writers read 5','Lock a record or a table.','Other writers wait and read fresh data.']
    ],'cx-review'));
  walk('files-answer','Relational databases · explain a benefit',['Write','Trace','Sample'],n=>
    lead('Why separate Member from Loan when reminders are sent? Write one reason and its effect.')+
    grid(tag('Flat file · missed edit')+data(['Loan','Current email'],[[201,ink(oldMail,n)],[202,newMail]]),
      tag('Related tables · one lookup')+data(['Loan','MemberID','Email from Member'],[201,202].map(l=>[l,1,n?ink(newMail):'?'])))+
    (n===2?result('Store the email once in Member. Both loans refer to it by MemberID, so one edit stops reminders going to a stale address.'):
      ask(n?'Name the shared field and explain why one edit is enough.':'Loan 201 is still open. Where would its reminder go in each design?')));
  task('clinic','Two clinic lists',5,'A phone number changes on only one visit record. The other desk uses a different file format. Explain how a shared design helps both desks. [3]<br><br>Both desks also try to book the last appointment. Explain how locking can prevent a double booking. [2]',
    ['Identify the conflicting copies.','Store the number once with a patient identifier.','Use that identifier to retrieve it across visits or desks.','Lock the record before checking availability.','The other desk must wait and check the updated status.'],
    'The lists may disagree. Store the phone number once in Patient. Each visit carries PatientID so both desks find the same number. Lock the appointment record before checking it. After the first desk books and releases it, the second desk sees it is taken.');

  section('8.1 · Records and keys');
  const fields=['MemberID','MemberName','SchoolEmail','TutorGroup'];
  const dictionary=(meaning,example)=>'<p class="cx-definition"><b>'+meaning+'</b> '+example+'</p>';
  walk('entities','Entity, table, record, tuple, field and attribute',['Choose','Row','Column','Value'],(n,s)=>{
    const m=Number(s.member||1), field=Number(s.field||1), value=find(Member,m)[field];
    return lead('The library describes a type of thing called a Member. Which cell stores the selected member’s '+fields[field]+'?')+
      '<div class="cx-controls">'+show('member',m,options(Member),'Instance')+show('field',field,{1:'Name',2:'Email',3:'Group'},'Property')+'</div>'+
      data(fields.map((f,j)=>ink(f,n>1&&j===field)),Member.map(r=>r.slice(0,4).map((v,j)=>{
        const row=r[0]===m, col=j===field, chosen=row&&col;
        return '<span class="'+(n===3&&chosen?'cx-focus':n===1&&row||n>=2&&col||n===3&&row?'cx-axis':'')+'">'+(j===2?address(v):v)+'</span>';
      })),'cx-cross')+
      [note('An entity is something we store data about. The Member table represents its instances. Find one instance of Member.'),
       result('Record / tuple · one row for '+who(m))+note('Read its four values. Which column describes the requested property?'),
       result('Attribute · '+fields[field])+note('An attribute is a property. A field or column represents it in the table. Which value is in the selected row?'),
       result(fields[field]+' = '+value)+note('A field can also mean the space for one attribute in a record. The value sits at the intersection.')][n];
  });
  walk('null','NULL, zero and empty text',['Inspect','Test absence','Require ID'],(n,s)=>{
    const state=s.entry||'missing', known=state!=='missing', blank=state==='blank';
    const typed=known?(blank?"''":"'Returned'"):'NULL';
    return lead('A clerk records a fee of 0 and an optional note. Change what the clerk sends. Which value is absent?')+
      pick('entry',state,{missing:'Omit note',blank:'Save empty text',word:'Save “Returned”'},'Form')+
      data(['Field','Saved value','Value supplied?','Evidence'],[
        ['Fee',0,n?'Yes':'?',n?'A known number. Nothing is due.':'—'],
        ['Note',ink(typed),n?known?'Yes':'No':'?',n?known?(blank?'Text of length 0.':'Text of length 8.'):'No value was sent.':'—'],
        ['MemberID','NULL',n===2?'No':'?',n===2?'Rejected · required identifier.':'—']
      ],'cx-review')+
      ask(!n?'Can empty text and a missing value be distinguished?':n===1?'Structured Query Language (SQL) uses NULL for an unknown or missing value. Could it identify a borrower?':
        'NOT NULL requires a value. UNIQUE prevents repeated non-missing values. Zero and empty text are both known values.');
  });
  const keyTests={
    id:[0],email:[2],group:[3],pair:[0,3]
  };
  walk('keys','Candidate, primary and secondary keys',['Propose','Test','Choose PK','Find group'],(n,s)=>{
    const test=s.key||'group', chosen=keyTests[test], g=s.g||'8A';
    const selected=Member.filter(r=>r[3]===g);
    const reason={id:'MemberID alone is required and unique.',email:'SchoolEmail alone is required and unique.',
      group:'Asha and Ben share 8A. One group can return several members.',pair:'Remove TutorGroup. MemberID still identifies one member, so the pair is not minimal.'}[test];
    return (n<2?lead('School rules require a unique ID and a unique email for every member. Names and groups may repeat.')+
       pick('key',test,{group:'TutorGroup',id:'MemberID',email:'SchoolEmail',pair:'ID + group'},'Test'):
      n===2?lead('MemberID and SchoolEmail are candidate keys. Each is unique and minimal. Which could stay fixed after an email change?'):
      show('g',g,{'8A':'8A','8B':'8B'},'Search TutorGroup'))+
      data(['MemberID'+(n>=2?' · PK':''),'Name','SchoolEmail'+(n>=2?' · alternate':''),'TutorGroup'],Member.map(r=>
        r.slice(0,4).map((v,j)=>ink(j===2?address(v):v,n<2?chosen.includes(j):n===2?j===0:r[3]===g&&[1,3].includes(j)))))+
      [ask('A key may contain one field or several. Does this choice identify exactly one member with no extra fields?'),
       note(reason)+ask('A candidate key must identify one record uniquely with no unnecessary field. Which choices qualify?'),
       ask('Choose MemberID as the primary key (PK). It must be unique and never NULL. The other candidate is an alternate key.'),
       ask('Matches · '+selected.map(r=>r[1]).join(' and ')+'. TutorGroup works as a secondary search key. It need not be unique.')][n];
  });
  const idChoice=current=>pick('borrower',current,{'1':'1 · Asha','4':'4 · Dara','99':'99',nil:'NULL'},'Proposed MemberID');
  const parentTable=selected=>data(['MemberID · PK','MemberName'],Member.map(([id,name])=>tint([id,name],id===selected)));
  walk('foreign','Foreign keys and referential integrity',['Propose','Look up','Decide'],(n,s)=>{
    const key=s.borrower||'99', id=Number(key), found=find(Member,id), missing=key==='nil';
    return idChoice(key)+grid(tag('Member · parent')+parentTable(n?id:0),
      tag('Loan · assume other fields are valid')+data(['LoanID · PK','MemberID · FK'],[
        ...Loan.slice(0,3).map(([l,m])=>[l,ink(m,n&&m===id)]),
        ['207 · proposed',ink(missing?'NULL':key)]])+
        (n===2?result(found?'Accept 207':'Reject 207'):''))+
      ask(!n?'A foreign key (FK) refers to a key in another table. Does the proposed Loan.MemberID match a Member.MemberID?':
        n===1?(found?'Parent found. May the same person appear on several loans?':missing?'A loan requires a borrower. Can this key be absent?':'There is no matching parent. What should happen to 207?'):
        (missing?'This link is required. Only an optional FK may be NULL.':found?'Several loans may refer to the same member. LoanID stays unique.':'No parent has ID 99. The loan would have no matching member.')+
          ' Referential integrity requires every non-NULL FK to match a parent key.');
  });

  const lineThrough = (value,removed) => removed?'<del>'+value+'</del>':value;
  walk('delete-parent','Referential integrity · change the parent',['Request','Find children','Apply rule'],(n,s)=>{
    const rule=s.rule||'restrict', update=rule==='update', removed=n===2&&rule==='cascade', renumber=n===2&&update;
    const ref=(value)=>lineThrough(ink(renumber?11:value,n>0),removed);
    return pick('rule',rule,{restrict:'Restrict delete',cascade:'Cascade delete',update:'Cascade update',nil:'Set NULL'},'Rule')+
      lead((update?'Renumber Member 1 as 11.':'Delete Member 1.')+' The library restricts deletion. Other choices test alternative rules.')+
      grid(tag('Parent · Member')+data(['MemberID','MemberName'],[[ref(1),lineThrough('Asha',removed)],[2,'Ben']])+
          (n===2?result(removed?'Four rows deleted':renumber?'Four rows updated':'Change blocked'):''),
        tag('References to check')+data(['Table','Record','MemberID'],[['MemberCard','CARD01'],['Loan',201],['Loan',202]].map(([t,r])=>[t,lineThrough(r,removed),ref(1)])))+
      ask(!n?'Which other records depend on Member 1?':n===1?'One card and two loans point to 1. Predict what the selected rule does to them.':
      ({restrict:'Restrict protects the loans and card while they reference Asha.',cascade:'When every link declares it, deleting Asha also deletes her card and both loans.',
        update:'A declared update cascade changes each reference to the new key.',nil:'An optional FK can be cleared. Here the borrower is mandatory and the card uses its FK as its PK.'}[rule]));
  });
  const clubs=[[7,1],[7,2],[8,1]];
  walk('composite','Composite keys',['Cover a field','Check repeats','Test pair','Try a loan'],(n,s)=>{
    const hidden=s.hide||'none', proposed=s.newPair==='82'?[8,2]:[7,1], repeats=clubs.some(([g,m])=>g===proposed[0]&&m===proposed[1]);
    const mask=(v,col)=>!n&&hidden===col?'—':v;
    return lead('A reading group admits each member only once. Can either field identify a registration on its own?')+
      grid(tag('Registrations')+data(['GroupID','MemberID'],clubs.map(([g,m])=>[ink(mask(g,'group'),n===1&&g===7),ink(mask(m,'member'),n===1&&m===1)]))+
        (n===0?show('hide',hidden,{group:'GroupID',member:'MemberID',none:'Neither'},'Cover'):''),
        tag('New registration')+pick('newPair',s.newPair||'71',{'71':'(7, 1)','82':'(8, 2)'},'')+
        (n<2?ask('Is the proposed pair already present?'):result(repeats?'Reject · duplicate pair':'Accept · new pair')+
          note('The pair (GroupID, MemberID) is a composite primary key. Both fields are foreign keys to their own parent tables.'))) +
      ask(['Hide each column in turn. Which values repeat?','Group 7 appears twice. Member 1 also appears twice. Check the two fields together.',
        'Would a unique (MemberID, CopyID) pair work if someone borrowed the same copy again?',
        'A later borrowing is another event. Give it a new LoanID so the member–copy pair may recur.'][n]);
  });
  summary('keys-summary','Relational terminology and keys',
    lead('The Member table stores instances of one entity. A row is a record or tuple. A column represents an attribute or field.')+
    data(['MemberID · PK','MemberName','SchoolEmail · alternate','TutorGroup · search'],Member.slice(0,2).map(([id,name,email,g])=>[ink(id),name,address(email),ink(g)]))+
    grid(dictionary('Candidate key.','Unique and minimal. Choose one as the primary key. It cannot be NULL. Other candidates are alternate keys.')+
      dictionary('Composite key.','Several fields identify a row together, e.g. (GroupID, MemberID).'),
      dictionary('Secondary key.','Search by another field. It may be an alternate key, or it may match several rows as 8A does.')+
      dictionary('Foreign key.','Loan.MemberID refers to Member.MemberID. Every present value must match a parent.')));
  summary('reference-summary','Referential integrity and changes',
    grid(tag('Insert or edit a child')+data(['Loan.MemberID','Parent in Member','Decision'],[[1,'Asha','Accept'],[1,'Asha','May repeat'],[99,'Missing','Reject'],['NULL','No lookup','Only if optional']])+
      note('Every non-NULL foreign key (FK) must match a key in the parent table. It may repeat unless a uniqueness rule prevents it.'),
      tag('Delete or renumber a parent')+
      dictionary('Restrict.','Check all children. Block changes that would leave an unmatched reference.')+
      dictionary('Cascade.','If declared, propagate a key change or delete linked rows with their parent.')+
      dictionary('Set NULL.','Clear an optional FK only if the rule permits it.'))+
    ask('An orphan loan has no matching member. An inner join that returns only matched pairs would omit it.'));
  task('passes','Festival passes',4,'Every visitor has a unique, required PassID and a unique, required email. Tent colours repeat. Find all visitors in a tent colour. Identify both candidate keys, explain why (PassID, Colour) is unsuitable as a candidate key and suggest a secondary key.',
    ['PassID alone.','Email alone.','The pair is not minimal.','Colour supports the requested search.'],
    'PassID and email are separate candidate keys. PassID alone is enough, so Colour is unnecessary in the pair. Use Colour as the secondary key.');

  section('8.1 · E–R diagrams and indexing');
  // The wire joins field centres. Its fork belongs to the end that can occur many times.
  const fieldBox=(x,y,w,title,columns,active=[])=>rect(x,y,w,32,pine,3)+
    text(x+w/2,y+22,title,'cx-white')+columns.map((field,j)=>
    rect(x,y+32+j*31,w,30,active.includes(j)?sand:mint)+text(x+w/2,y+53+j*31,field,'cx-field')).join('');
  const fork=(x,y,dir)=>'M'+x+' '+(y-11)+'l'+(dir*17)+' 11 '+(-dir*17)+' 11';
  function pairDiagram(left,right,manyLeft,manyRight,visible=true){
    const label=left[0]+' and '+right[0]+(visible?' · '+(manyLeft?'many':'one')+' to '+(manyRight?'many':'one'):' · choose the ends');
    return svg(462,72,label,
      fieldBox(1,4,178,left[0],[left[1]])+fieldBox(283,4,178,right[0],[right[1]])+
      (visible?path('M179 51H283'+(manyLeft?fork(179,51,1):'')+(manyRight?fork(283,51,-1):'')):text(231,57,'?')),'cx-pair');
  }
  const bookEnd=['Book','BookID · PK'],copyEnd=['Copy','BookID · FK'];
  const relations={
    card:{
      a:['Member','MemberID · PK'],b:['MemberCard','MemberID · PK, FK'],type:'one',name:'One-to-one',
      rule:'A member can have at most one current card. Each card belongs to one member.',
      records:data(['MemberID','Current card'],MemberCard.slice(0,3).map(([m,code])=>[m,code])),
      apply:'Single line at both ends. MemberCard.MemberID is unique because it is also the PK.'
    },
    title:{
      a:bookEnd,b:copyEnd,type:'right',name:'One-to-many',
      rule:'A title can have several physical copies. Each copy belongs to a single title.',
      records:data(['BookID','CopyID'],Copy.slice(0,3).map(([c,b])=>[ink(b,b===1),c])),
      apply:'A fork at Copy. Its BookID is an FK and can repeat.'
    },
    history:{
      a:['Member','MemberID'],b:['Copy','CopyID'],type:'both',name:'Many-to-many',
      rule:'A member can borrow several copies. Over time, one copy may go to different members.',
      records:data(['MemberID','CopyID'],[202,201,203].map(id=>{const [,m,c]=find(Loan,id);return [ink(m,m===1),ink(c,c===102)];})),
      apply:'Both ends fork in the conceptual model. Store the borrowings in a linking table.'
    }
  };
  const drawRelation=(r,guess=r.type)=>pairDiagram(r.a,r.b,guess==='both'||guess==='left',guess==='both'||guess==='right',!!guess);
  const forkChoices={one:'Neither',left:'Left',right:'Right',both:'Both'};
  walk('cardinality','Relationships and cardinality',['Read','Draw','Check'],(n,s)=>{
    const key=s.link||'title', r=relations[key], guess=s.fork||'';
    return pick('link',key,{title:'Titles',card:'Cards',history:'Borrowing history'},'Relationship')+
      grid(tag('Observed matches')+r.records,
        tag('Entity–relationship (E–R) diagram')+lead(r.rule)+drawRelation(r,n===2?r.type:guess)+
        (n===2?result((guess?(guess===r.type?'Correct · ':'Check again · '):'')+r.name):pick('fork',guess,forkChoices,'Fork at',1)),
        'cx-right')+
      ask(n===2?r.apply+' A member can have no card or no loans. State optional participation in words.':
        n?(guess?'Read your diagram both ways. Does it fit the rule?':'Choose where to draw the fork. Read the proposed diagram both ways.'):
        'Cardinality here is the maximum number of matches. Draw one line for one and three branches for many.');
  });
  const linking=()=>svg(596,130,'Member and Copy can each have many Loan rows. Each loan has a MemberID and a CopyID.',
    fieldBox(2,34,154,'Member',['MemberID · PK'])+
    fieldBox(204,2,188,'Loan',['LoanID · PK','MemberID · FK','CopyID · FK'],[1,2])+
    fieldBox(440,65,154,'Copy',['CopyID · PK'])+
    path('M156 80H204'+fork(204,80,-1))+path('M392 111H440'+fork(392,111,1)),'cx-borrow');
  walk('association','Many-to-many relationships · a linking table',['Observe','October','November','Next loan','Link'],n=>{
    const list=[202,201,203].map(id=>find(Loan,id)), r=list[Math.min(n,3)-1];
    const head=n===4?'Linking table · two foreign keys':'Member and Copy · borrowing history';
    return grid(tag('Loan · in date order')+data(['Date','LoanID','MemberID','CopyID'],list.map(([id,m,c,date],i)=>
        [shortDate(date),ink(id,n===i+1),ink(m,n>=2&&m===1),ink(c,n>=3&&c===102)])),
      tag(head)+(n===4?linking():drawRelation(relations.history))+
      (r&&n<4?result(who(r[1])+' · copy '+r[2]):''))+
      ask(['Track copy 102 across time. Can two members borrow it on different dates?',
        'Asha borrowed 102 and returned it. Which other copy did she borrow?',
        'Member 1 also borrowed 101. Who borrowed 102 next?',
        'Ben later borrowed 102. How could we store each separate event?',
        'Each Loan holds both foreign keys. Its own LoanID distinguishes even a later borrowing of the very same copy by the same member.'][n]);
  });
  const edges=[
    {rule:'A member can make many loans. Each loan has one member.',answer:'Loan.MemberID may repeat. Fork at Loan.',name:'Member to Loan',from:'Member.MemberID',to:'Loan.MemberID',pairs:[[1,1,201],[1,1,202]],path:'M174 52H194V83H212'+fork(212,83,-1)},
    {rule:'A copy can be lent again. One loan identifies one copy.',answer:'Loan.CopyID may repeat. Fork at Loan.',name:'Copy to Loan',from:'Copy.CopyID',to:'Loan.CopyID',pairs:[[102,102,202],[102,102,203]],path:'M422 52H402V114H384'+fork(384,114,1)},
    {rule:'Each copy has one title. One title may have many copies.',answer:'Copy.BookID may repeat. Fork at Copy.',name:'Book to Copy',from:'Book.BookID',to:'Copy.BookID',pairs:[[1,1,101],[1,1,102]],path:'M580 216H598V83H580'+fork(580,83,1)},
    {rule:'At most one current card per member. Each card has one member.',answer:'MemberCard.MemberID is also its PK, so it cannot repeat. Single at both ends.',name:'Member to MemberCard',from:'Member.MemberID',to:'MemberCard.MemberID',pairs:[[1,1,'CARD01'],[2,2,'CARD02']],path:'M16 52H4V216H16'}
  ];
  const model=(count,focus)=>svg(602,265,'Library key links · '+edges.slice(0,count).map(e=>e.answer).join(' '),
    fieldBox(16,5,158,'Member',['MemberID · PK','MemberName'],focus===1||focus===4?[0]:[])+
    fieldBox(212,5,172,'Loan',['LoanID · PK','MemberID · FK','CopyID · FK','BorrowDate'],focus===1||focus===2?[focus]:[])+
    fieldBox(422,5,158,'Copy',['CopyID · PK','BookID · FK','ShelfCode'],focus===2?[0]:focus===3?[1]:[])+
    fieldBox(16,169,186,'MemberCard',['MemberID · PK, FK','CardCode'],focus===4?[0]:[])+
    fieldBox(422,169,158,'Book',['BookID · PK','Title'],focus===3?[0]:[])+
    edges.slice(0,count).map((e,i)=>path(e.path,i+1===focus)).join(''),'cx-model');
  // Keep field labels readable on a phone without scaling the desktop diagram to half size.
  const mobileLinks=[
    'M164 51H190V208H214'+fork(214,208,-1),
    'M164 239H214'+fork(214,239,-1),
    'M214 357H190V270H164'+fork(164,270,1),
    'M164 51H214'
  ];
  const narrowModel=(count,focus)=>svg(402,407,'Library key links · '+edges.slice(0,count).map(e=>e.answer).join(' '),
    fieldBox(4,4,160,'Member',['MemberID · PK','MemberName'],focus===1||focus===4?[0]:[])+
    fieldBox(214,4,184,'MemberCard',['MemberID · PK, FK','CardCode'],focus===4?[0]:[])+
    fieldBox(214,130,184,'Loan',['LoanID · PK','MemberID · FK','CopyID · FK','BorrowDate'],focus===1||focus===2?[focus]:[])+
    fieldBox(4,192,160,'Copy',['CopyID · PK','BookID · FK','ShelfCode'],focus===2?[0]:focus===3?[1]:[])+
    fieldBox(214,310,184,'Book',['BookID · PK','Title'],focus===3?[0]:[])+
    mobileLinks.slice(0,count).map((d,i)=>path(d,i+1===focus)).join(''),'cx-narrow');
  walk('library-er','E–R diagram · the five library tables',['Inspect','Member','Copy','Book','Card'],(n,s)=>{
    const focus=n===4&&s.edge?Number(s.edge):n, e=edges[focus-1];
    return grid(model(n,focus)+narrowModel(n,focus),
      (n===4?show('edge',focus,{1:'Member',2:'Copy',3:'Book',4:'Card'},''):tag(n?e.name:'Business rule'))+
      (n?note(e.answer)+data([e.from.replace('.','.<wbr>'),e.to.replace('.','.<wbr>'),'Row'],e.pairs,'cx-matches'):
       note('Each of these five tables represents an entity type. Trace each relationship from a primary key (PK) to its foreign key (FK).'))+
      (n<4?ask(edges[n].rule+' Which end, if any, needs a fork?'):'')+
      read(42,'s8-library-er','Highlight links on the full diagram with keys'),'cx-model-grid');
  });
  summary('er-summary','One-to-one, one-to-many and many-to-many',
    '<div class="cx-atlas">'+Object.values(relations).map(r=>grid(drawRelation(r),dictionary(r.name+'.',r.apply))).join('')+'</div>'+
    note('Replace a many-to-many link with two one-to-many links. Use both FKs as the linking PK only if the pair occurs once. Repeated pairs need an extra identifier.')+
    ask('Use each permitted maximum. One observation cannot prove uniqueness. Draw only supported links. Extra lines can lose marks.'));
  walk('er-answer','E–R diagrams · read both directions',['Read','Test ends','Sample'],(n,s)=>{
    const guess=s.side||'';
    return lead('Each copy has one title. A title may have many copies. Draw the relationship and decide where to store BookID.')+
      grid(tag('Fix a title · Atlas')+data(['BookID','CopyID','Shelf'],Copy.slice(0,2).map(([id,b,shelf])=>[ink(b,n),id,shelf])),
       tag('Fix a copy · 101')+data(['CopyID','BookID','Title'],[[101,ink(1,n),'Atlas']]))+
      (n===2?pairDiagram(bookEnd,copyEnd,false,true)+
        ask((guess?(guess==='right'?'Correct. ':'Check the fork. '):'')+'Only Copy may repeat BookID. Copy.BookID is the foreign key referencing Book.BookID.'):
        grid(pairDiagram(['Book','BookID'],['Copy','CopyID'],guess==='left'||guess==='both',guess==='right'||guess==='both',!!guess),
          pick('side',guess,forkChoices,'Fork at',1)))+
      (n===1?ask('One Book can match several Copy rows. One Copy can only match one Book. Check the end with three branches.'):'');
  });
  function box(x,y,label) {
    return '<rect x="'+x+'" y="'+y+'" width="146" height="52" rx="5"/><text x="'+(x+73)+'" y="'+(y+33)+'">'+label+'</text>';
  }
  const er = (width,height,label,body) => '<svg class="er" viewBox="0 0 '+width+' '+height+'" role="img" aria-label="'+label+'">'+body+'</svg>';
  const link = (d,active=false) => '<path class="'+(active?'active':'')+'" d="'+d+'"/>';
  task('berths','Harbour arrivals',4,'A berth can receive many visits over a year. Every visit uses one berth and involves one boat. A boat can make many visits, including repeat visits to the same berth. Draw an E–R diagram with Visit between the other entities. Identify the two foreign keys and a suitable primary key in Visit.',
    ['Single at Berth, three branches at Visit.','Single at Boat, three branches at Visit.','Visit holds BerthID and BoatID as foreign keys.','Give visits an identifier that permits a repeated pair.'],
    er(590,72,'Berth and Boat each have many visits',box(2,10,'Berth')+box(222,10,'Visit')+box(442,10,'Boat')+link('M148 36H222M222 20L194 36L222 52M368 36H442M368 20L396 36L368 52'))+
    'Visit(VisitID PK, BerthID FK, BoatID FK). Each new arrival gets a new VisitID.');

  // IDs stand in for physical row references. Each line ends at the referenced row.
  const groupRefs=(list,g)=>list.filter(r=>r[3]===g).map(r=>r[0]);
  const names=ids=>ids.map(who).join(', ')||'—';
  function indexSheet(records,entries,group,lit,changed=0){
    const groups=['8A','8B'];
    const refs=groups.map(g=>groupRefs(entries,g));
    const routes=refs.map((ids,i)=>ids.map((id,j)=>{
      const y=86+100*i, end=71+(id-1)*44;
      const active=lit.includes(id), x=82+j*35;
      return path('M184 '+y+'C220 '+y+' 225 '+end+' 266 '+end,active)+
        '<circle cx="'+x+'" cy="'+y+'" r="14" fill="'+(active?sand:'#fffdf3')+'"/>'+text(x,y+6,id,'cx-field')+
        '<circle cx="266" cy="'+end+'" r="'+(active?5:3)+'" fill="'+(active?'#a44824':'#64887a')+'"/>';
    }).join('')).join('');
    const entriesHTML=groups.map((g,i)=>rect(2,64+100*i,182,44,group===g?'#cadfcb':mint,3)+
      (group===g?rect(2,64+100*i,55,44,pine,3):'')+
      text(30,92+100*i,g,group===g?'cx-white':'cx-heavy')+'<path d="M57 '+(66+100*i)+'v40" stroke="#97bca8"/>').join('');
    const tableHTML=records.map(([id,name,,g],i)=>{
      const top=50+44*i;
      return rect(266,top,236,42,lit.includes(id)?'#f9e5ba':i%2?mint:cream)+
        text(289,top+27,id,'cx-heavy')+text(373,top+27,name,'cx-field')+
        (id===changed?rect(439,top+4,55,34,sand,3):'')+text(466,top+27,g,'cx-field');
    }).join('');
    return svg(506,235,'TutorGroup index. '+groups.map((g,i)=>g+' references '+refs[i].join(', ')).join('. ')+
      '. Highlighted IDs '+(lit.join(', ')||'none'),
      rect(2,10,182,34,pine,3)+text(30,33,'Key','cx-white')+text(121,33,'Member IDs','cx-white')+
      rect(266,10,236,34,pine,3)+text(289,33,'ID','cx-white')+text(373,33,'Name','cx-white')+text(466,33,'Group','cx-white')+
      entriesHTML+tableHTML+routes,'cx-index');
  }
  walk('index','Indexing · find the members of 8B',['Locate','Read entry','Follow 3','Follow 4'],n=>{
    const ids=groupRefs(Member,'8B'), seen=ids.slice(0,Math.max(0,n-1));
    return grid(indexSheet(Member,Member,n?'8B':'',seen),
      tag('Index on TutorGroup')+lead('A book index gives page numbers. A database index points to records. Here Member IDs stand for those references.')+
      result('Found · '+names(seen))+
      ask(['Which references belong to 8B?','8B lists 3 and 4. Follow the first reference.','ID 3 is Chen. Which record comes next?',
      'Both names are known without checking the records for Asha or Ben.'][n]),'cx-index-grid');
  });
  walk('scan','Indexing · compare two ways to find a group',['Choose','Read 1','Read 2','Read 3','Read 4'],(n,s)=>{
    const g=s.group||'8B', ids=groupRefs(Member,g), taken=ids.slice(0,n), hits=groupRefs(Member.slice(0,n),g);
    const log=(step,keep)=>step>n?'—':ink(step+' · '+(keep?'Keep':'Skip'),step===n);
    const line=(amount,selected)=>'<div class="cx-meter"><b>'+amount+' / 4</b><div>'+
      Member.map((r,i)=>'<i class="'+(i<amount?'cx-read':'')+'"></i>').join('')+'</div><strong>'+names(selected)+'</strong></div>';
    return '<div class="cx-controls">'+pick('group',g,{'8B':'8B','8A':'8A'},'Find everyone in')+note('Index entry · '+g+' contains IDs '+ids.join(', '))+'</div>'+
      data(['ID','Name','Group','No index','With index'],Member.map(([id,name,,group],i)=>{
        const ref=ids.indexOf(id);
        return [id,name,group,log(i+1,ref>=0),ref<0?'Not read':log(ref+1,true)];
      }))+
      grid(tag('Full scan · Member rows read')+line(n,hits),tag('Index · Member rows read')+line(taken.length,taken))+
      ask(n===4?'Same names. The index saves two Member reads here. Finding the index entry also takes work.':
        n>=ids.length?'All references were followed. Why must the full scan continue?':'Read the next Member row in each search. Predict which names each search keeps.');
  });
  walk('index-update','Indexing · when a member changes group',['Select','Remove ID','Add ID','Search'],(n,s)=>{
    const id=Number(s.move||2), old=find(Member,id)[3], next=old==='8A'?'8B':'8A';
    const changed=Member.map(r=>r[0]===id?[...r.slice(0,3),next,r[4]]:r);
    const entries=n===0?Member:n===1?Member.filter(r=>r[0]!==id):changed;
    return grid(indexSheet(n?changed:Member,entries,n<2?old:next,n===3?groupRefs(changed,next):[id],id),
      pick('move',id,{'2':'Ben to 8B','3':'Chen to 8A'},'Move')+
      lead(who(id)+' moves from '+old+' to '+next+'. MemberID stays '+id+'.')+
      (n===3?result(next+' · '+names(groupRefs(changed,next))):'')+
      ask(['The member record must change. Which index entry must lose reference '+id+'?',
      'Remove '+id+' from '+old+'. This is an intermediate step inside the DBMS. Where must the reference go?',
      'Add '+id+' to '+next+'. Predict the names a new search will find.',
      'The index needs space. Keeping the references correct adds work to the update.'][n]),'cx-index-grid');
  });
  summary('index-summary','Indexing · benefits and costs',
    grid(tag('One search · 8B')+indexSheet(Member,Member,'8B',[3,4])+
      note('Two Member rows read instead of four, plus the work of finding the index entry.'),
      dictionary('Read.','An indexed value can point to several records. Frequent searches for a small fraction of the rows can avoid a full scan.')+
      dictionary('Store.','An index needs extra space for the search values and references.')+
      dictionary('Write.','Insertions, deletions and indexed value changes require index maintenance. This takes processing time.')+
      dictionary('Decide.','If nearly every row matches, scanning may be cheaper. An index does not guarantee result order.')));
  task('parcel','Parcel searches',4,'A depot searches by postcode to find a few parcels out of 80 000. Parcel 14 moves from area A to area B. Explain how a postcode index helps and give the two changes to its entries. State one storage cost.',
    ['Follow the postcode references to avoid checking every parcel.','Remove reference 14 from A.','Add reference 14 to B.','Extra space for the index.'],
    'The index points to the matching parcel records, so the depot can skip unrelated rows. Remove 14 from A and add it to B. The postcode and reference entries use extra storage.');
})();
