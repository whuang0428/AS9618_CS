(() => {
  'use strict';
  const {section,walk,pick,summary,task,lead,prompt,table,split,hit,read,lab,load,code,sql,rows} = S8;
  const tag=x=>'<div class="st-tag">'+x+'</div>';
  const line=x=>'<p class="st-body">'+x+'</p>';
  const ask=x=>'<p class="st-q">'+x+'</p>';
  const hint=x=>'<p class="st-hint">'+x+'</p>';
  const verdict=(ok,x)=>'<b class="'+(ok?'st-pass':'st-stop')+'">'+x+'</b>';
  // Highlight lines from the bundled SQL without altering the workbench scripts.
  function statement(source,active=[]) {
    const indexes=Array.isArray(active)?active:[active];
    return '<pre class="sql st-sql">'+source.split('\n').map((text,i)=>{
      const escaped=text.replaceAll('&','&amp;').replaceAll('<','&lt;');
      const paint=escaped.replace(/\b(CREATE|TABLE|ALTER|ADD|DATABASE|REFERENCES|PRIMARY KEY|FOREIGN KEY|CHECK|NOT NULL|UNIQUE|SET|WHERE|SELECT|FROM|UPDATE|INSERT INTO|DELETE FROM)\b/g,'<b>$1</b>');
      return indexes.includes(i)?'<span class="st-focus">'+paint+'</span>':paint;
    }).join('\n')+'</pre>';
  }
  const definitions=sql['create-tables'].trim().split(/;\s*/).filter(Boolean).map(s=>s+';');
  const members=(withNote,entry='',empty=false)=>table(
    ['ID','MemberName',...(withNote?['<mark>Note</mark>']:[])],
    empty?[]:rows.Member.map(([id,name])=>[id,name,...(withNote?[id===1&&entry?'<mark>'+entry+'</mark>':'<i>NULL</i>']:[])]),'compact st-grid');

  section('8.3 · SQL and database definitions');
  walk('languages','Structured Query Language (SQL)',['Read requests','Add field','Write value'],n=>
    lead('SQL is the industry standard language for defining and using databases. The librarian wants a Note field and a message for Asha.')+
    split(tag('On paper · start without Note')+
      statement('ALTER TABLE Member\nADD Note VARCHAR(80);',n===1?[0,1]:[])+
      statement("UPDATE Member\nSET Note = 'Email first'\nWHERE MemberID = 1;",n===2?[0,1,2]:[])+
      hint('A semicolon ends each statement. Single quotes enclose a text value.'),
      tag('Member · selected columns')+members(n>0,n===2?'Email first':'')+
      [ask('Which request must run first? What will the four existing records contain?'),
       line('<b>Data Definition Language (DDL)</b> changes structure. The new field starts empty. Which row should the next statement affect?'),
       line('<b>Data Manipulation Language (DML)</b> reads, adds, edits or removes rows. Only member 1 now has a message.')][n]));

  walk('interpret','Reading a given SQL statement',['Read query','Find field','Find source','Filter rows'],(n,s)=>{
    const group=s.group||'8A', moved=s.ben==='move';
    const records=rows.Member.map(([id,name,,form])=>[id,name,moved&&id===2?'8B':form]);
    const selected=records.filter(r=>r[2]===group);
    return '<div class="st-choices">'+pick('group',group,{'8A':'8A','8B':'8B'},'Find',null)+
      pick('ben',moved?'move':'stay',{stay:'Original · 8A',move:'Move to 8B'},'Ben',null)+'</div>'+
      split(tag('Member · paper copy')+table(['ID',hit('MemberName',n>=1),'TutorGroup'],records.map(([id,name,form])=>
         [id,hit(name,n===3&&form===group),hit(form,n===3&&form===group)]),'compact st-grid')+
         hint('The earlier index exercise did not change these starting records.'),
       statement("SELECT MemberName\nFROM Member\nWHERE TutorGroup = '"+group+"';",n-1)+
       [ask('Write the output field, the source table and the condition.'),
        line('SELECT requests only MemberName. Where does this field come from?'),
        line("FROM specifies Member. WHERE keeps rows with the text '"+group+"'. Predict the names."),
        line('<b>Names returned</b> · '+selected.map(r=>r[1]).join(', '))+prompt('Move Ben or change the filter. Which names enter or leave the result?')][n]);
  });

  summary('language-summary','SQL, DDL and DML compared',
    lead('Structured Query Language is the industry standard for both jobs. A form can send SQL for a user.')+
    split(tag('Data Definition Language · structure')+
        statement('CREATE TABLE Shelf (\n  ID INTEGER PRIMARY KEY\n);\nALTER TABLE Shelf ADD Label VARCHAR(20);')+
        line('CREATE DATABASE makes a database. CREATE TABLE defines an empty table. ALTER TABLE changes its definition.'),
      tag('Data Manipulation Language · records')+
        statement("INSERT INTO Shelf VALUES (1, 'A');\nSELECT Label FROM Shelf;\nUPDATE Shelf SET Label = 'B' WHERE ID = 1;\nDELETE FROM Shelf WHERE ID = 1;")+
        line('INSERT INTO adds rows. SELECT retrieves data. UPDATE changes values. DELETE FROM removes rows.'))+
    prompt('Interpret a statement by naming the action, object, affected fields or rows and outcome.'));
  task('queue','A theatre system',3,'A theatre first adds a SeatCode field to every Ticket. It then reads the currently unsold tickets. State the standard language used by the DBMS and classify each request, giving the reason.',
    ['Structured Query Language (SQL).','DDL changes the table definition.','DML queries stored rows.'],
    'The DBMS uses Structured Query Language. Adding SeatCode is DDL because it changes the definition. Reading unsold tickets is DML because it queries the records.');

  walk('create-database','CREATE DATABASE and Connect',['Check first','Check list','Connect'],(n,s)=>{
    const exists=s.copy==='exists', created=exists||n>0;
    return pick('copy',s.copy||'fresh',{fresh:'New exercise',exists:'Already present'},'librarybuild')+
      split(tag('Practice session · Administrator')+statement(sql['create-database'],n===1?0:-1)+
        line('Choose Administrator and press Select user. Check the database list before running anything.')+
        load('create-database','Load CREATE DATABASE'),
      tag('Selected databases')+
      table(['Database','Connection','User tables'],[
        ['schoollibrary',n<2?'<mark>Connected</mark>':'—',5],
        ...(created?[['librarybuild',n===2?'<mark>Connected</mark>':'—',exists?'Inspect':0]]:[])
      ],'compact st-grid')+
      [ask(exists?'The name already exists. How can you inspect it without overwriting any work?':'Will creating a database move the connection?'),
       line(exists?'Skip creation. Check whose work is in librarybuild before continuing.':'Run SQL once. The database now exists. The connection still points to schoollibrary.'),
       line('Choose librarybuild and press Connect. Inspect Model &amp; schema. '+(exists?'Stop if tables are present.':'A new database has no user tables or rows.'))][n])+
      hint('PostgreSQL shows unquoted names in lower case. Keep Administrator. The original table grants belong to schoollibrary.');
  });

  const samples=[
    ['Flag','Y','CHARACTER','One letter. CHARACTER(6) instead reserves six positions for a fixed-width code.'],
    ['Name','Asha','VARCHAR(40)','Variable text. Four characters used here, up to 40 permitted.'],
    ['Returned','FALSE','BOOLEAN','A yes or no answer. The logical values are TRUE and FALSE.'],
    ['Copies','3','INTEGER','A count needs whole numbers.'],
    ['Weight (kg)','2.75','REAL','A measurement can include a fraction. REAL may store an approximation.'],
    ['Borrowed on','2027-11-01','DATE','A calendar date identifies the day.'],
    ['Borrowed at','09:15:00','TIME','A time of day records hours, minutes and seconds.']
  ];
  walk('types','SQL data types · read the requirement',['Inspect','Text','Logical','Numbers','Date and time'],n=>{
    const round=[1,1,2,3,3,4,4];
    return split(tag('Design worksheet · example inputs')+
      table(['Field','Example','SQL type'],samples.map(([field,v,t],i)=>[
        hit(field,n===round[i]),v,round[i]<=n?hit(t,n===round[i]):'—']),'compact st-grid st-types'),
      tag(['Choose by meaning','Text widths','Two logical values','Quantities','Calendar and clock'][n])+
      line('A data type tells the DBMS what kind of value a field can hold.')+
      samples.map(([,v,t,why],i)=>round[i]===n?line('<b>'+t+'</b> · '+why):'').join('')+
      ask(['Which value needs exactly one character? Which could grow to 40 characters?',
        'Which field answers a yes or no question?','Could a library own 2.75 copies? Could a book weigh 2.75 kg?',
        'Which two fields together record when a book was borrowed?','Which type would you use for opening time alone?'][n]));
  });

  walk('codes','Identifiers and leading zeros',['Read card','Store number','Compare text'],(n,s)=>{
    const value=s.value||'0042', digits=value==='0042';
    return split(tag('Library card · printed identifier')+
      '<div class="st-card"><b>School Library</b><small>Membership number</small><span>'+value+'</span></div>'+
      pick('value',value,{'0042':'0042',A0427:'A0427'},'Code'),
      line('An identifier can contain digits. Its exact spelling matters. A quantity is a number we can calculate with.')+
      table(['Storage','Read back'],[
        ['INTEGER',n?(digits?'42':verdict(false,'Rejected')):'—'],
        ['CHARACTER(4)',n===2?(digits?"'0042'":verdict(false,'Too long')):'—'],
        ['VARCHAR(8)',n===2?"'"+value+"'":'—']
      ],'compact st-grid')+
      [ask('Predict which fields preserve every character.'),
        line(digits?'INTEGER loses both zeros. Will fixed and variable text keep them?':'The code contains a letter. Will it fit into four characters?'),
        line('Use text long enough for every valid code. For amounts use numeric fields and omit currency symbols in SQL.')][n]);
  });

  walk('create-table','CREATE TABLE and PRIMARY KEY',['Name table','Add number','Add name','Declare key'],n=>{
    const lines=['CREATE TABLE ExampleMember (','  MemberID INTEGER,','  MemberName VARCHAR(40),','  PRIMARY KEY (MemberID)'];
    return lead('Paper only. Keep librarybuild empty. Each reader has a unique number and a name of up to 40 characters.')+
      split(statement(lines.slice(0,n+1).join('\n')+(n===3?'\n);':'\n  …'),n),
        tag('ExampleMember · '+(n===3?'created':'draft'))+
        (n?table(['Field','Type','Key'],[
          ['MemberID','INTEGER',n===3?'<mark>PK</mark>':'—'],
          ...(n>1?[['MemberName','VARCHAR(40)','—']]:[])
        ],'compact st-grid'):line('CREATE TABLE names the table. List its definitions inside parentheses.'))+
        [ask('Which type fits a whole-number ID?'),
         line('A comma separates definitions. How can you limit the length of the name?'),
         ask('Which field identifies exactly one reader? Write the key clause.'),
         line('Two columns, zero records. Close the parentheses. Declare the key once. An inline alternative is <code>MemberID INTEGER PRIMARY KEY</code>.')][n]);
  });

  walk('references','FOREIGN KEY and REFERENCES',['Read definition','Trace link','Test loan'],(n,s)=>{
    const id=s.parent||'1', ok=id==='1';
    return lead('Paper only. Assume ExampleMember has IDs 1 and 2. Keep librarybuild empty.')+
      split(statement('CREATE TABLE ExampleLoan (\n  LoanID INTEGER,\n  MemberID INTEGER NOT NULL,\n  PRIMARY KEY (LoanID),\n  FOREIGN KEY (MemberID)\n    REFERENCES ExampleMember(MemberID)\n);',n?[2,4,5]:[]),
        tag('ExampleLoan · trial records')+
        table(['LoanID','MemberID','State'],[[201,1,'Stored'],[202,hit(id,n>0),n===2?verdict(ok,ok?'Accepted':'Rejected'):'Proposed']],'compact st-grid')+
        pick('parent',id,{1:'1',99:'99'},'MemberID on 202')+
        [ask('Which field belongs to the child? Name the parent table and key.'),
         line('LoanID is unique. Each MemberID is required and must match ExampleMember.MemberID. Will loan 202 pass?'),
         line(ok?'MemberID can repeat across loans. Loan 202 has a different primary key.':'No parent has ID 99. The foreign key stops an orphan loan.')][n]);
  });

  const linkedTables=(a,b,activeA,activeB)=>'<div class="st-dual">'+split(statement(definitions[a],activeA),statement(definitions[b],activeB))+'</div>';
  walk('member-definition','CREATE TABLE · Member and MemberCard',['Read','Check email','Check card'],n=>
    lead('Return to the five library definitions. Read them before building. Create Member before its dependent table.')+
    linkedTables(0,1,n===1?3:n===2?1:-1,n===2?1:-1)+
    [ask('Which two rules together let SchoolEmail identify a member?'),
     line('<b>UNIQUE</b> prevents duplicate emails. <b>NOT NULL</b> requires one. Together they make SchoolEmail a candidate key. Can member 1 have two cards?'),
     line('MemberCard.MemberID is both a primary key and a foreign key. Inline REFERENCES links it to Member. The primary key permits only one card row per member.')][n]);

  walk('copy-definition','CREATE TABLE · Book and Copy',['Read','Trace reference','Check copies'],n=>
    linkedTables(2,3,n?1:-1,n?[1,2]:[])+
    split(table(['CopyID','BookID','ShelfCode'],rows.Copy.slice(0,2).map(([id,book,shelf])=>[id,hit(book,n>0),shelf]),'compact st-grid'),
      [ask('These copies share a title. Which table must exist first?'),
       line('Book is the referenced table. Copy.BookID must match it. Is the repeated BookID legal?'),
       line('<b>Yes.</b> CopyID is unique. Copies 101 and 102 both refer to BookID 1, Atlas. The foreign key may repeat.')][n]));

  walk('loan-definition','CREATE TABLE · Loan',['Read','Trace links','Test fee'],(n,s)=>{
    const fee=s.fee||'0', valid=fee==='0';
    return split(statement(definitions[4],n===1?[2,3]:n===2?6:1),
      tag('Proposed loan · new event')+table(['LoanID','MemberID','CopyID','Fee'],[[206,2,102,fee==='negative'?'−1':fee]],'compact st-grid')+
      pick('fee',fee,{0:'0',negative:'−1',NULL:'NULL'},'Trial fee',null)+
      [line('Member 2 and copy 102 exist. The other required fields are supplied. Why use a new LoanID if Ben borrows this copy again?'),
       line('Each event needs a unique ID. Both references must match existing records. Which fee rule applies?'),
       line(valid?verdict(true,'Fee accepted. ')+'Zero passes the CHECK. Try a negative or missing fee.':fee==='NULL'?verdict(false,'Missing. ')+'NOT NULL requires a fee.':verdict(false,'Negative. ')+'The CHECK requires a non-negative fee.')][n]+
       read(46,'s8-complete-table-definitions','Read the five definitions together'));
  });

  walk('build','LibraryBuild · definitions and records',['Check connection','Create tables','Insert records'],n=>
    lead('Keep one practice tab. Check the connected name is <b>librarybuild</b> before Run SQL. Use Administrator. Stop if the starting counts differ.')+
    split(tag('Paper prediction · '+(n===0?'empty database':n===1?'after definitions':'after records'))+
      (n?table(['Table','Fields','Rows'],['Member','MemberCard','Book','Copy','Loan'].map(name=>
        [name,rows[name][0].length,n===2?hit(rows[name].length,true):0]),'compact st-grid'):
        line('0 user tables · 0 records')+statement('CREATE TABLE Member (\n  MemberID INTEGER PRIMARY KEY,\n  …\n);'))+
      hint('A second insert would reuse primary keys.'),
      [ask('Start with zero user tables. How many records will the five definitions create?'),
       line('Five empty tables now exist. Only load the next script after the first finishes. INSERT INTO adds the starting records.'),
       line('Check four members and five loans in Data, including loan 203 at FALSE and 6. Leave all five tables intact.')][n]+
       load('create-tables','1 · Load the definitions')+load('insert-fixture','2 · Load the records')+lab('data','Check Loan','','loan')+
       hint('Run definitions once on an empty database. Run starter records once on five empty tables. In temporary mode choose both examples inside the same tab.')));

  walk('alter','ALTER TABLE · add a column',['Inspect','Add field','Try again'],(n,s)=>{
    const empty=s.rows==='empty';
    return split(tag('Member · selected fields')+members(n>0,'',empty)+
       line('<b>'+(n?6:5)+' columns · '+(empty?0:4)+' rows</b>')+
       pick('rows',empty?'empty':'full',{full:'4 records',empty:'No records'},'Paper copy',null),
       statement(sql['alter-column'],n===1?0:-1)+
       [ask('Member has five columns. Predict the new column count, row count and any initial Note values.'),
        line('The table gains Note. '+(empty?'No row was inserted.':'All four members keep their IDs. Each Note starts as NULL.')+' Would the same request work again?'),
        line('A second ADD fails because Note already exists. UPDATE changes a value only after the field exists.')][n]+
       load('alter-column','Load ALTER TABLE')+lab('dictionary','Check Note')+
       hint('Check for Note before running. If schoollibrary already has Note, use a practice librarybuild without it. Keep the same tab in temporary mode.'));
  });

  walk('alter-pk','ALTER TABLE · add a primary key',['Read','Inspect rows','Add key'],(n,s)=>{
    const key=s.keys||'repeat', valid=key==='valid';
    const second={repeat:7,missing:'NULL',valid:8}[key];
    return split(statement('CREATE TABLE ReadingGroup (\n  GroupID INTEGER, GroupName VARCHAR(40)\n);\nALTER TABLE ReadingGroup\n  ADD PRIMARY KEY (GroupID);',n===2?[3,4]:[]) +
      load('add-primary-key','Load both statements')+hint('Practice SQL creates an empty table. Run once only if ReadingGroup is absent. The trial rows here are on paper.'),
      tag('On paper · rows added before ALTER')+table(['GroupID','GroupName'],[[7,'Poetry'],[hit(second,n>0),'Drama']],'compact st-grid')+
      pick('keys',key,{repeat:'7',missing:'NULL',valid:'8'},'Second ID',null)+
      [ask('The first statement creates two columns. Does the second add a third?'),
       line('The new rule applies to existing values. A primary key must be unique and present. Will this request succeed?'),
       line(valid?verdict(true,'Key added. ')+'Both IDs are present and different. Still two columns.':
         verdict(false,'Rejected. ')+(key==='repeat'?'The two groups share ID 7.':'Drama has no ID.')+' Try a different ID.')][n]);
  });

  walk('alter-fk','ALTER TABLE · add a foreign key',['Inspect','Add link','Complete design'],n=>
    split(statement('CREATE TABLE ReadingGroupMember (\n  GroupID INTEGER, MemberID INTEGER,\n  PRIMARY KEY (GroupID, MemberID)\n);\nALTER TABLE ReadingGroupMember\n  ADD FOREIGN KEY (MemberID)\n  REFERENCES Member(MemberID);',n?[4,5,6]:[])+
     load('add-foreign-key','Load both statements')+
     hint('Run once in a practice database containing Member and no ReadingGroupMember table.'),
     tag('ReadingGroupMember · composite key')+
     table(['Existing column','Referenced key'],[['GroupID',n===2?'<mark>ReadingGroup.GroupID</mark>':'—'],['MemberID',n?'<mark>Member.MemberID</mark>':'—']],'compact st-grid')+
     [ask('Both columns already exist. Which reference does the supplied ALTER add?'),
      line('MemberID must match Member. Which second link would complete the design? Assume ReadingGroup has its primary key.'),
      tag('Second link · paper only')+statement('ALTER TABLE ReadingGroupMember\nADD FOREIGN KEY (GroupID)\nREFERENCES ReadingGroup(GroupID);')][n]));

  summary('types-summary','SQL data types compared',
    split(tag('Example · a borrowing record')+
      statement('CREATE TABLE Checkout (\n  Code CHARACTER(4) PRIMARY KEY,\n  Name VARCHAR(40) NOT NULL,\n  Copies INTEGER,\n  Weight REAL,\n  Returned BOOLEAN,\n  BorrowedOn DATE,\n  BorrowedAt TIME\n);')+
      hint('NOT NULL requires a value. For money, DECIMAL(8,2) allows eight digits in total, two after the decimal point.'),
      tag('Choose from the permitted values')+
      line('<b>Text.</b> CHARACTER fixes the width. VARCHAR(n) allows variable text up to n characters. Both can preserve leading zeros such as 0042.')+
      line('<b>Quantity.</b> INTEGER stores a whole count. REAL allows fractional measurements and can be approximate.')+
      line('<b>Logical.</b> BOOLEAN holds TRUE or FALSE.')+
      line('<b>When.</b> DATE stores a calendar day. TIME stores a time of day. Use separate fields when both are needed.')));

  summary('ddl-summary','DDL · write or change a definition',
    split(tag('Create the database')+statement('CREATE DATABASE ArchiveDB;')+
      tag('After connecting to ArchiveDB')+
      statement('CREATE TABLE Shelf (\n  ShelfID INTEGER,\n  Label VARCHAR(20),\n  PRIMARY KEY (ShelfID)\n);')+
      line('Use paired parentheses and commas. The new table contains no records.'),
      tag('Add a column, then link existing fields')+
      line('Assume Room exists with a unique, non-missing RoomID of type INTEGER.')+
      statement('ALTER TABLE Shelf ADD RoomID INTEGER;\nALTER TABLE Room\n  ADD PRIMARY KEY (RoomID);\nALTER TABLE Shelf\n  ADD FOREIGN KEY (RoomID)\n  REFERENCES Room(RoomID);')+
      line('Match the foreign key type to its parent. Check existing values before adding a constraint.')));
  task('lab-build','An observatory log',6,'Create database SkyLog. In it define Reading with Code (exactly four characters such as 0017), TakenOn (calendar date), AtTime (time of day) and Depth (fractional measurement). Then make Code the primary key using a separate statement.',
    ['CREATE DATABASE SkyLog.','Name the table and use paired parentheses and commas.','Fixed-width text for Code.','DATE and TIME for the two time fields.','REAL for Depth.','Add the PK to the existing field using ALTER TABLE.'],
    code('CREATE DATABASE SkyLog;')+'After connecting to SkyLog'+code('CREATE TABLE Reading (\n  Code CHARACTER(4), TakenOn DATE,\n  AtTime TIME, Depth REAL\n);\nALTER TABLE Reading ADD PRIMARY KEY (Code);'));
})();
