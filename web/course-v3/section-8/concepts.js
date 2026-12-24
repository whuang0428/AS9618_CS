(() => {
  'use strict';
  const { section, page, demo, summary, worked, task, lead, prompt, pairs, table, read,
    split, caption, hit, rows, prior, at } = S8;
  const { Member, Loan, Copy, Book, MemberCard } = rows;
  const members = Member.map(([id,name,,group]) => [id,name,group]);
  const loans = Loan.map(([id,member,copy]) => [id,member,copy]);
  const row = (values, yes) => values.map(x => hit(x,yes));

  // Three earlier loans belong only to the paper exercise. Do not extend the shared fixture.
  const earlierLoans = [[198,1,103,'2027-09-04'],[199,2,101,'2027-09-08'],[200,1,104,'2027-09-21']];
  const paperLoans = [...earlierLoans,...Loan];
  const borrowers = Member.filter(([id])=>paperLoans.some(r=>r[1]===id));
  const loanIDs = id => paperLoans.filter(r=>r[1]===id).map(r=>r[0]);
  const person = (id,name) => '<span class="ff-person ff-member-'+id+'">'+name+'</span>';
  const address = email => email.replace('@','@<wbr>');
  section('8.1 · Files and related tables');
  demo('flat-file','Flat-file databases',
    lead('A database organises related data. One row records one loan. Start with two of loans 201–205. Add 198–200 on paper to see more repetition.'),1,
    n=>({html:table(['Loan ID','Date','Copy ID','Member ID','Name','Current email'],
      (n?paperLoans:Loan.slice(0,2)).map(([id,member,copy,date])=>{
        const [,name,email]=Member.find(r=>r[0]===member);
        const day=new Date(date).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
        return [id+(id<201?'*':''),day,copy,member,person(member,name),
          '<span class="ff-mail ff-member-'+member+'">'+address(email)+'</span>'];
      }),'compact ff-list'),
      note:n?'* Paper only. The library keeps five loans. How often does Asha’s email appear here?':'Compare 201 and 202. Which detail repeats even though the copies differ?'}));
  page('flat-count','Data redundancy · count the copies',
    lead('Asha borrowed four times. We need all four events, but she has only one current email. Count the stored addresses for each member.') +
    table(['Member','Loan IDs','Stored','Needed','Extra'],borrowers.map(([id,name])=>{
      const ids = loanIDs(id);
      return [person(id,id+' · '+name),ids.join(', '),ids.length,1,'<strong>'+(ids.length-1)+'</strong>'];
    }),'ff-totals') +
    '<p class="ff-sum"><b>'+paperLoans.length+'</b> stored addresses − <b>'+borrowers.length+'</b> needed = <b>'+(paperLoans.length-borrowers.length)+'</b> extra copies</p>' +
    prompt('Data redundancy means storing the same fact unnecessarily. How many copies of Ben’s email would need editing?'),
    'Ben has three loans, so all three copies need editing. Two copies are redundant. The three different loan IDs still matter.');
  const ashaLoans = loanIDs(1);
  const oldEmail = Member.find(r=>r[0]===1)[2];
  const newEmail = 'asha.new@school.example';
  demo('repeat','Data redundancy and inconsistency',
    lead('Asha’s new email is <b>'+address(newEmail)+'</b>. Update one old address per step in each design. Stop when all copies are current.'),ashaLoans.length,
    n => {
      const remaining = ashaLoans.length-n;
      const updated = done => done ? '<mark>'+address(newEmail)+'</mark>' : address(oldEmail);
      return {html:'<div class="ff-compare"><section>' +
        caption('Flat file · '+n+' of '+ashaLoans.length+' edited',table(['Loan ID','Member ID','Current email'],
          ashaLoans.map((id,i)=>[hit(id,i+1===n),1,updated(i<n)]),'compact ff-edits')) +
        '<p>'+(n===0?'One address stored four times.':remaining?'Conflicting addresses · '+remaining+' still old.':'All four copies agree again.')+'</p></section><section>' +
        caption('Member table · '+Math.min(n,1)+' of 1 edited',table(['Member ID','Current email'],[[1,updated(n>0)]],'compact ff-edits')) +
        '<p>All four loans use member ID 1 to find this one address.</p></section></div>',
        note:['After one edit, which loans will still give the old address?',
          'Data inconsistency means the stored facts disagree. Loans 198 and 200 now give different current addresses for Asha.',
          '201 and 202 still show the old address. Loan 201 is open: copy 101 is still out. Where would its reminder go?',
          'One missed copy is enough. Which loan still has the old address?',
          'Four edits in the flat file, one in the member table. Next, follow the five original loans.'][n]};
    });
  demo('lookup','Relational databases · match the identifier',
    lead('Match MemberID in both tables. Each Member row stores one email.'), 2,
    (n,s) => {
      const loan = loans.find(r=>r[0]===Number(s.id));
      const member = Member.find(r=>r[0]===loan[1]);
      return {html:split(caption('Loan · events',table(['LoanID','MemberID','CopyID'],loans.map(r=>row(r,n>0&&r===loan)),'compact')),
        caption('Member · people',table(['MemberID','Name','Group'],members.map(r=>row(r,n===2&&r[0]===member[0])),'compact'))),
        note:[ 'Find the chosen loan. Which value links the two tables?', 'Look up MemberID '+loan[1]+' in Member.',
          member[1]+' borrowed copy '+loan[2]+'. SchoolEmail (not shown): '+ (member[0]===1?newEmail:member[2])+'.'][n] };
    },[['id','Loan',{201:'201',202:'202',203:'203',204:'204',205:'205'}]]);
  page('copies','Book and Copy',
    lead('One title may have several physical copies. The shelf code tells the librarian where each copy belongs.') +
    split(caption('Book · one row per title',table(['BookID','Title','Category'],Book.map((r,i)=>row(r,!i)))),
      caption('Copy · one row per object',table(['CopyID','BookID','Shelf'],Copy.map((r,i)=>row(r,i<2))))) +
    prompt('Both 101 and 102 point to BookID 1. Why would writing only “Atlas” on a return slip cause a problem?'),
    'A title cannot tell us which copy came back. We need CopyID to close the right loan.');
  page('cards','MemberCard and Loan',
    lead('The desk scans a current card. Follow CARD01 to MemberID 1. FALSE means that the copy is still out.') +
    split(caption('MemberCard · one current card at most',table(['MemberID','CardCode'],MemberCard.map(([id,c])=>row([id,c],id===1)))),
      caption('Loan · selected fields',table(['LoanID','MemberID','CopyID','Returned'],Loan.map(([id,m,c,,,,r])=>row([id,m,c,String(r).toUpperCase()],m===1)),'compact'))) +
    prompt('Asha returned copy 102. Which loan still needs a reminder?') + read(42,'s8-library-complete-records','Inspect all five tables'),
    'Loan 201 is still open for copy 101. The two events share one member but have different outcomes.');
  page('anomalies','Insertion, update and deletion anomalies',
    lead('An anomaly is an unwanted effect of the way we store a fact. Assume each line in the flat file must describe a loan.') +
    table(['Change','One flat list','Related tables'],[
      ['Register Dara','No loan yet, so there is no valid line for her.','Insert one Member row now.'],
      ['Edit an email','A missed copy can contradict the new address.','Change the member’s one stored address.'],
      ['Remove Chen’s only loan','Deleting 204 also loses Chen’s only contact details.','Delete the Loan row. Chen remains in Member.']
    ]));
  demo('format','Program–data dependency',
    lead('Start again with the original email. The new layout inserts a tutor group. The reminder program still reads item 3 as the email address.'),2,
    n=>({html:table(['Layout','1','2','3','4'],[
      ['Old','1','Asha',hit('asha@<wbr>school.<wbr>example',n===1),'—'],
      ['New','1','Asha',hit('8A',n===1),hit('asha@<wbr>school.<wbr>example',n===2)]
    ],'compact')+prompt(['Predict the value the old program will read from the new layout.',
      'It reads 8A. Each program tied to that position needs checking.',
      'Ask for SchoolEmail by name. Moving the stored value need not change this request.'][n])}),
    [],['Data independence lets the storage layout change while a stable logical interface stays the same. Renaming a requested field may still break the program.']);
  demo('isolation','Data isolation and record locking',
    lead('Files kept apart can be hard to combine. After matching them, a database management system (DBMS) controls who can see or change each record.'),3,
    n=> n===0 ? {html:pairs(['Problem','How a shared database helps'],[
      ['Data isolation','A contact file says “Asha K”. A loan says “Asha”. Use the same MemberID to match the records.'],
      ['Different needs','A view presents selected data. Show book titles while hiding other members’ contact details.'],
      ['Concurrent edits','Two desks each add one to a count of 5. Predict the final count if both read 5 before either writes.']
    ])} : {html:table(['Action','Without coordination','With a record lock'],[
      ['Read', 'A and B both read 5.', 'A locks the record and reads 5. B waits.'],
      ['Desk A',at(n,2,'Writes 6.'),at(n,2,'Writes 6 and releases the lock.')],
      ['Desk B',at(n,3,'Writes 6. One update is lost.'),at(n,3,'Locks the record, reads 6 and writes 7.')]
    ]),note:['','What value did B read?','Predict B’s result in each case.',
      'A record lock can protect one row. A table lock can make writers wait even when they need different rows.'][n]});
  summary('files-summary','Why use a relational database?',
    table(['File problem','Feature','Effect'],[
      ['Redundancy','Store shared facts once.','Avoid wasting space.'],
      ['Inconsistency','Use keys to refer to one row.','One edit reaches every lookup.'],
      ['Data isolation','Use common identifiers and queries.','Run complex queries across tables.'],
      ['Program–data dependency','Use logical names through a DBMS.','A storage change can leave programs unchanged.'],
      ['Uncontrolled access','Use rights and views.','Limit disclosure.'],
      ['Lost updates','Lock the record or table.','Other writers wait.']
    ]), 'Reduce duplicated facts. Keep repeated IDs where they link records.');
  worked('files-answer','Relational databases · explain a benefit','Why separate Member from Loan when reminders are sent?',
    [['Explain','Name the repeated fact and how it is stored.'],['Effect','Say which wrong outcome this avoids.']],
    'Store the email once in Member and refer to it by MemberID from each loan. After one edit, reminders for all those loans use the same address.');
  task('clinic','Two clinic lists',5,'A phone number changes on only one visit record. The other desk uses a different file format. Explain how a shared design helps both desks. [3]<br><br>Both desks also try to book the last appointment. Explain how locking can prevent a double booking. [2]',
    ['Identify the conflicting copies.','Store the number once with a patient identifier.','Use that identifier to retrieve it across visits or desks.','Lock the record before checking availability.','The other desk must wait and check the updated status.'],
    'The lists may disagree. Store the phone number once in Patient. Each visit carries PatientID so both desks find the same number. Lock the appointment record before checking it. After the first desk books and releases it, the second desk sees it is taken.');

  section('8.1 · Records and keys');
  demo('entities','Entity, table, record, tuple, field and attribute',
    lead('An entity is a type of thing we need to describe, such as a member. Asha is one instance. Find her name in the stored table.'),3,
    n=>({html:caption('Member · selected columns',table(['MemberID',hit('MemberName',n===2),'TutorGroup'],
      members.map((r,i)=>r.map((v,j)=>hit(v,n===1&&i===0||n===2&&j===1||n===3&&!i&&j===1))))),
      note:['A table represents instances in rows with the same named columns.','One row is a record or tuple. Read all three values for member 1.',
        'An attribute describes the entity. MemberName is represented by a field or column.',
        'Asha is one field value at the intersection. The column name is MemberName.'][n]}),
    [],[ 'A field can also mean the space for one attribute in an individual record.' ]);
  page('null','NULL, zero and empty text',
    lead('A value may be unknown or missing. Structured Query Language (SQL) represents that absence with NULL.') +
    pairs(['Value on a form','What has been recorded?'],[
      ['Fee = 0','A known number. No fee is due.'],["Note = ''",'A known text value with no characters.'],
      ['Note is NULL','No note value was supplied. The field must allow missing values.']
    ])+prompt('Could an unknown member number reliably identify a borrower?'),
    'A required field has a NOT NULL rule. A UNIQUE rule prevents duplicate non-missing values.');
  demo('keys','Candidate, primary and secondary keys',
    lead('Every member must have a unique MemberID and a unique SchoolEmail. Names and groups may repeat. A key can be one field or several fields together.'),3,
    n=>({html:table(['MemberID','SchoolEmail','TutorGroup'],Member.map(([id,,email,g])=>[hit(id,n===1||n===2),hit(email,n===1),hit(g,n===3&&g==='8A')]),'compact'),
      note:['Can two people share a tutor group? Which fields always identify one person?',
        'Either ID or email is a candidate key. Each is unique and minimal. Adding TutorGroup to ID is unnecessary.',
        'Choose MemberID as primary key (PK). It must be unique and never NULL. It can stay fixed when an email changes.',
        'SchoolEmail is an alternate key, a candidate not chosen as primary. TutorGroup is a secondary search key. It can return several rows.'][n]}));
  page('foreign','Foreign keys and referential integrity',
    lead('A foreign key (FK) refers to a key in another table. Loan.MemberID means the MemberID field in Loan.')+
    split(caption('Member · parent',table(['MemberID · PK','Name'],members.map(([id,name])=>row([id,name],id===1)))),
      caption('Loan · child',table(['LoanID · PK','MemberID · FK'],[[201,1],[202,1],[203,2],['Proposed 207','99 ?']])) )+
    prompt('Can 99 match a parent? Can 1 repeat?'),
    'Referential integrity requires a parent for each non-NULL FK. This FK is required. Repeated 1 is valid. No parent matches 99.');
  page('delete-parent','Referential integrity · change the parent',
    lead('Member 1 still has a card and two loans. What would those references mean if we deleted this member?')+
    pairs(['Rule on the link','Possible result'],[
      ['Restrict deletion','Reject the deletion while a child still refers to the parent. This library protects its loans.'],
      ['Cascade if specified','The DBMS can delete linked rows, or propagate a changed key on update, if the corresponding action is declared.'],
      ['Allow NULL if specified','An optional link could be set to NULL on deletion. A mandatory borrower link cannot be cleared.']
    ]), 'An orphan loan has no matching member. The row may still exist, but a report listing matched pairs only (an inner join) omits it.');
  page('composite','Composite keys',
    lead('A reading group admits a member only once. Either identifier may repeat across the list. Try covering each column in turn.')+
    split(table(['GroupID','MemberID'],[[7,1],[7,2],[8,1],['7 ?','1 ?']]),
      '<p>The pair <b>(GroupID, MemberID)</b> must be unique. Together the fields form a composite primary key.</p><p>Both are also foreign keys to their own parent tables.</p>')+
    prompt('Reject a second (7, 1). Why would this pair rule be too strict for a member borrowing the same copy again?'),
    'A repeated borrowing is a new event. Use a separate LoanID so the same member–copy pair may recur.');
  summary('keys-summary','Relational terminology and keys',
    pairs(['Term','Test to use on a new design'],[
      ['Entity and table','What type of thing is modelled? Which table stores its instances?'],
      ['Record / tuple','One row for one instance. An attribute is a property represented by a field or column.'],
      ['Candidate key','Unique and minimal. A candidate not selected as primary is an alternate key.'],
      ['Primary / composite','Choose one candidate key. Unique and non-NULL. A composite key uses several fields together.'],
      ['Secondary key','An extra search field. It can be an alternate key, but a search field need not be unique.'],
      ['Foreign key','Name child.field and parent.key. A present value must match the referenced key.']
    ]));
  summary('reference-summary','Referential integrity and changes',
    pairs(['Change','Decision and reason'],[
      ['Add or edit a child','Look for the parent first. Reject an unmatched reference. Allow NULL only when the link is optional.'],
      ['Repeat a reference','Several children can refer to one parent unless the foreign key must also be unique.'],
      ['Delete or renumber a parent','Check every child. Prevent orphans by blocking the change or applying the specified action, such as a cascade.']
    ]),'Example answer — Loan.MemberID refers to Member.MemberID. Deleting member 1 would leave 201 and 202 without a borrower, so the library blocks the deletion.');
  task('passes','Festival passes',4,'Every visitor has a unique, required PassID and a unique, required email. Tent colours repeat. Find all visitors in a tent colour. Identify both candidate keys, explain why (PassID, Colour) is unsuitable as a candidate key and suggest a secondary key.',
    ['PassID alone.','Email alone.','The pair is not minimal.','Colour supports the requested search.'],
    'PassID and email are separate candidate keys. PassID alone is enough, so Colour is unnecessary in the pair. Use Colour as the secondary key.');

  section('8.1 · E–R diagrams and indexing');
  function box(x,y,label) {
    return '<rect x="'+x+'" y="'+y+'" width="146" height="52" rx="5"/><text x="'+(x+73)+'" y="'+(y+33)+'">'+label+'</text>';
  }
  const er = (width,height,label,body) => '<svg class="er" viewBox="0 0 '+width+' '+height+'" role="img" aria-label="'+label+'">'+body+'</svg>';
  const link = (d,active=false) => '<path class="'+(active?'active':'')+'" d="'+d+'"/>';
  function relation(a,b,manyA,manyB) {
    return er(440,64,a+' to '+b+', '+(manyA?'many':'one')+' to '+(manyB?'many':'one'),
      box(2,6,a)+box(292,6,b)+link('M148 32H292'+(manyA?'M148 16L181 32L148 48':'')+(manyB?'M292 16L259 32L292 48':'')));
  }
  page('cardinality','Relationships and cardinality',
    lead('A relationship links entities. Cardinality here tells us the maximum number of matches. In an entity–relationship (E–R) diagram a single line means one. Three branches mean many.')+
    '<div class="grid-rows"><div>'+relation('Member','MemberCard',false,false)+'<span><b>One-to-one.</b> At most one current card per member. Each card belongs to one member.</span></div><div>'+
    relation('Book','Copy',false,true)+'<span><b>One-to-many.</b> One title can have many copies. Each copy belongs to one title.</span></div><div>'+
    relation('Member','Copy',true,true)+'<span><b>Many-to-many.</b> A member can borrow several copies. Different members may borrow the same copy over time.</span></div></div>',
    'Read both ways. A member may have no loans or no card. State this optional participation in words.');
  demo('association','Many-to-many relationships · a linking table',
    lead('Read the loans in date order. Can the same copy appear with two different members?'),3,
    n=>({html:table(['LoanID','Date','MemberID','CopyID'],[202,201,203].map((id,i)=>{
      const r=Loan.find(v=>v[0]===id);
      return [id,r[3],hit(r[1],n>=i+1&&i<2),hit(r[2],n>=i+1&&i!==1)];
    }),'compact')+(n===3?er(590,60,'Member and Copy each have many Loans',box(2,4,'Member')+box(222,4,'Loan')+box(442,4,'Copy')+
      link('M148 30H222M222 14L194 30L222 46M368 30H442M368 14L396 30L368 46')):''),
    note:['Start with the October loan. Name both identifiers.','Member 1 borrowed copy 102 and returned it.','Member 1 also borrowed 101. One member can have several copies.',
      'Copy 102 later went to member 2. Each Loan stores both FKs. Its own LoanID distinguishes later borrowings.'][n]}));
  const edges=[
    ['Member to Loan','M148 37H232M232 21L202 37L232 53','Each loan has one member. Loan.MemberID can repeat. Find both loans for member 1.','one-to-many'],
    ['Copy to Loan','M378 37H462M378 21L408 37L378 53','Each loan is for one copy. Loans 202 and 203 both point to copy 102.','one-to-many'],
    ['Book to Copy','M535 63V143M519 63L535 94L551 63','Copy.BookID points to Book.BookID. Copies 101 and 102 both belong to Atlas.','one-to-many'],
    ['Member to MemberCard','M75 63V143','MemberCard.MemberID is both PK and FK. It cannot repeat, so a member has at most one current card.','one-to-one']
  ];
  const matches=[
    [['Member.MemberID','Loan.MemberID'],[1,1,'Loan 201'],[1,1,'Loan 202']],
    [['Copy.CopyID','Loan.CopyID'],[102,102,'Loan 202'],[102,102,'Loan 203']],
    [['Book.BookID','Copy.BookID'],[1,1,'Copy 101'],[1,1,'Copy 102']],
    [['Member.MemberID','MemberCard.MemberID'],[1,1,'CARD01'],[2,2,'CARD02']]
  ];
  demo('library-er','E–R diagram · the five library tables',
    lead('Read the entity names first. Use the business rules to draw one relationship at a time.'),4,
    n=>({html:er(610,206,'Library relationships. '+edges.slice(0,n).map(([name,,,cardinality])=>name+' '+cardinality).join(', '),
      box(2,11,'Member')+box(232,11,'Loan')+box(462,11,'Copy')+box(2,143,'MemberCard')+box(462,143,'Book')+
      edges.slice(0,n).map((r,i)=>link(r[1],i===n-1)).join(''))+
      '<p>'+(n?'<b>'+edges[n-1][0]+'.</b> '+edges[n-1][2]:'A member can make several loans. Each loan has one member. Which end needs a fork?')+'</p>'+
      (n?table([...matches[n-1][0].map(field=>field.replace('.','.<wbr>')),'Record'],matches[n-1].slice(1),'compact'):'')+
      read(42,'s8-library-er','Highlight links on the full diagram with keys')}));
  summary('er-summary','One-to-one, one-to-many and many-to-many',
    pairs(['Decision','How to draw and implement it'],[
      ['One-to-one','Single line at both ends. Make the referencing key unique, for example by also making it the PK.'],
      ['One-to-many','Draw three branches at the many end. Store the parent key there as an FK. It can repeat.'],
      ['Many-to-many','Fork both ends in the model. Add a linking table with two FKs. Draw two one-to-many links to it.'],
      ['Identify a link row','Use the pair as PK if each pair occurs once. Include another identifier if the same pair can recur.']
    ]),'Use the permitted maximum in each direction. One observed match cannot prove a one-to-one rule. Draw only supported links. An extra line can cost a mark.');
  worked('er-answer','E–R diagrams · read both directions','Each copy has one title. A title may have many copies. Where does BookID go?',
    [['Fix one Book','Several Copy rows are possible. Put three branches at Copy.'],['Fix one Copy','Only one Book is possible. Leave the Book end single.']],
    relation('Book','Copy',false,true)+'Copy.BookID is the foreign key referencing Book.BookID.');
  task('berths','Harbour arrivals',4,'A berth can receive many visits over a year. Every visit uses one berth and involves one boat. A boat can make many visits, including repeat visits to the same berth. Draw an E–R diagram with Visit between the other entities. Identify the two foreign keys and a suitable primary key in Visit.',
    ['Single at Berth, three branches at Visit.','Single at Boat, three branches at Visit.','Visit holds BerthID and BoatID as foreign keys.','Give visits an identifier that permits a repeated pair.'],
    er(590,72,'Berth and Boat each have many visits',box(2,10,'Berth')+box(222,10,'Visit')+box(442,10,'Boat')+link('M148 36H222M222 20L194 36L222 52M368 36H442M368 20L396 36L368 52'))+
    'Visit(VisitID PK, BerthID FK, BoatID FK). Each new arrival gets a new VisitID.');
  // Paper model: use a member's ID as a visible reference to their row.
  const groupRefs = (list,group) => list.filter(r=>r[2]===group).map(r=>r[0]);
  const groupIndex = (list,active) => table(['Tutor group','Go to member IDs'],
    ['8A','8B'].map(g=>row([g,groupRefs(list,g).join(', ')],g===active)),'compact');
  demo('index','Indexing · find the members of 8B',
    lead('The librarian needs the names of everyone in 8B. A book index gives page numbers. A database index gives references to records. Here we use member IDs as references.'),3,
    n=>{
      const ids=groupRefs(members,'8B');
      return {html:split(caption('Index on TutorGroup',groupIndex(members,n>0?'8B':null)),
        caption('Member · actual names',table(['ID','Name','Group'],members.map(r=>
          row(r,ids.slice(0,Math.max(0,n-1)).includes(r[0]))),'compact'))),
        note:['Find 8B in the index. Which two IDs should we follow?',
          '8B points to 3 and 4. The index gives us their IDs. Look for 3 in Member.',
          'ID 3 gives Chen. Which other record do we need?',
          'ID 4 gives Dara. We have both names without reading Asha’s or Ben’s record.'][n]};
    });
  demo('scan','Indexing · compare two ways to find a group',
    lead('Find every name in the chosen group. Each step reads one more Member row on each side that still needs one.'),4,
    (n,s)=>{
      const ids=groupRefs(members,s.group);
      const taken=ids.slice(0,n);
      const names=refs=>members.filter(r=>refs.includes(r[0])).map(r=>r[1]).join(', ')||'—';
      const scanHits=groupRefs(members.slice(0,n),s.group);
      const action=(step,keep)=>step>n?prior:hit(step+' · '+(keep?'Keep':'Skip'),step===n);
      return {html:'<p class="index-entry">Index entry <b>'+s.group+' → IDs '+ids.join(', ')+'</b></p>'+
        table(['ID','Name','Group','No index','With index'],members.map(([id,name,g],i)=>{
          const ref=ids.indexOf(id);
          return [id,name,g,action(i+1,ref>=0),ref<0?'Not read':action(ref+1,true)];
        }),'compact index-trace','<tfoot>'+
          '<tr><th colspan="3">Rows read</th><td>'+n+'</td><td>'+taken.length+'</td></tr>'+
          '<tr><th colspan="3">Names found</th><td>'+names(scanHits)+'</td><td>'+names(taken)+'</td></tr>'+
          '</tfoot>'),
        note:n===4?'Same names. We counted Member rows only. Finding the index entry also takes work.':
          n>=ids.length?'The index has no more references. Without it, we must check the remaining rows.':
          'Without the index, read from the top. With it, follow the listed IDs in order.'};
    },[['group','Find everyone in',{'8B':'8B','8A':'8A'}]]);
  demo('index-update','Indexing · when a member changes group',
    lead('Ben moves from 8A to 8B. His member ID stays 2. The DBMS must update the index as well as the Member record.'),2,
    n=>{
      const changed=members.map(([id,name,g])=>[id,name,id===2?'8B':g]);
      const withoutBen=members.filter(r=>r[0]!==2);
      return {html:split(caption('Before · Ben in 8A',groupIndex(members)),
        caption('Index update · Ben joins 8B',groupIndex([members,withoutBen,changed][n],['','8A','8B'][n])))+
        prompt(['Where is reference 2 now? What must change?',
          'Remove 2 from 8A. Which entry now needs it?',
          'Add 2 to 8B. A search for 8B now finds Ben, Chen and Dara.'][n])};
    },[],['An index needs extra storage. Keeping its entries up to date adds work whenever an indexed value changes.']);
  summary('index-summary','Indexing · benefits and costs',
    pairs(['Question','Answer using the search field'],[
      ['Why index it?','A frequent, selective search can follow references to the required records and avoid a full scan.'],
      ['What is stored?','Index entries need extra storage for field values and references. Duplicate values may point to multiple rows.'],
      ['What changes?','Insertions, deletions and indexed value changes require index maintenance, adding processing time.'],
      ['When might it help little?','If nearly all rows match, reading the table directly may be cheaper. An index does not guarantee result order.']
    ]));
  task('parcel','Parcel searches',4,'A depot searches by postcode to find a few parcels out of 80 000. Parcel 14 moves from area A to area B. Explain how a postcode index helps and give the two changes to its entries. State one storage cost.',
    ['Follow the postcode references to avoid checking every parcel.','Remove reference 14 from A.','Add reference 14 to B.','Extra space for the index.'],
    'The index points to the matching parcel records, so the depot can skip unrelated rows. Remove 14 from A and add it to B. The postcode and reference entries use extra storage.');
})();
