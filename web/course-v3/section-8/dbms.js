(() => {
  'use strict';
  const {section,walk,pick,summary,task,lead,prompt,table,split,caption,read,lab,load,code,sql,checkpoint,rows,hit} = S8;
  const shot = (name,alt) => '<a class="capture" href="media/'+name+'.png" target="_blank" rel="noopener"><picture><source media="(max-width:760px)" srcset="media/'+name+'-mobile.png"><img src="media/'+name+'.png" alt="'+alt+'"></picture></a>';
  // These are unedited crops of the offline workbench and its PostgreSQL output.
  const photo = (name, alt) => '<a class="db-photo" href="media/dbms-'+name+'.png" target="_blank" rel="noopener" title="Open full-size screenshot"><img src="media/dbms-'+name+'.png" alt="'+alt+'"></a>';
  const wide = (full, narrow) => '<div class="db-wide">'+full+'</div><div class="db-narrow">'+narrow+'</div>';
  const compare = (left, right) => '<div class="db-compare">'+split(left, right)+'</div>';
  const members = photo('members','Member data. MemberID 1 is Asha and MemberID 2 is Ben.');
  const loan203 = photo('request','Loan 203 refers to member 2. Fee is 6 and Returned is FALSE.');
  const schema = `<figure class="db-schema" aria-label="Selected fields in one Member to many Loan. Loan.MemberID refers to Member.MemberID.">
    <div class="db-entity"><strong>Member</strong><div><b>MemberID</b> PK</div><div>MemberName</div></div>
    <div class="db-link"><span>1</span><span>M</span><svg viewBox="0 0 120 34" aria-hidden="true" preserveAspectRatio="none"><path d="M0 17H120 M120 2L94 17L120 32"/></svg></div>
    <div class="db-entity"><strong>Loan</strong><div><b>MemberID</b> FK</div><div>LoanID <b>PK</b></div></div>
  </figure>`;
  section('8.2 · Database management systems');
  // The photographs and simulations describe the initial database, independent of the live tab.
  const tag = x => `<div class="st-tag">${x}</div>`;
  const line = x => `<p class="st-body">${x}</p>`;
  const question = x => `<p class="st-q">${x}</p>`;
  const note = x => `<p class="st-hint">${x}</p>`;
  const sign = (ok,x) => `<b class="${ok?'st-pass':'st-stop'}">${x}</b>`;
  const list = items => `<ul class="st-notes">${items.map(([a,b])=>`<li><b>${a}.</b> ${b}</li>`).join('')}</ul>`;
  const show = (html, y, height, x=0, width=100) =>
    `<div class="st-crop">${html}${height ? `<i aria-hidden="true" style="top:${y}%;height:${height}%;left:${x}%;width:${width}%"></i>`:''}</div>`;
  const memberGrid = (values, name='Note') => table(['ID','MemberName',name],rows.Member.map(([id,person],i)=>
    [id,person,values[i]??'<i>NULL</i>']),'compact st-grid');
  const memberData = lab('data','Open Member','','member');
  const loanData = lab('data','Open Loan','','loan');
  const choose = (key,active,options,label='') => pick(key,active,options,label,null);
  const loans = photo('loans','Loans 201 and 202 refer to member 1. Loan 203 refers to member 2.');

  walk('dbms-tour','Database management system (DBMS)', ['Connect','Check data','Check saving'], n =>
    split(tag('Library DBMS · Starting data') + loan203 +
      note('Data panel · Select Loan. Click any photograph to inspect the original.') +
      lab('data','Inspect Loan','','loan') + read(44,'s8-dbms-tour','Tour the seven panels'),
      tag(['01 · Connect','02 · Read the record','03 · Work safely'][n]) +
      line('A DBMS defines, stores, retrieves and protects records. Paper exercises leave the workbench unchanged.') +
      [line('Choose <b>schoollibrary</b> and press Connect. Choose <b>Administrator</b> and press Select user.')+
        question('Find loan 203. Has the book come back? What fee is stored?'),
       line('Check for <b>4 members and 5 loans</b>. Loan 203 should show FALSE and 6. If different, check the copy or use these slides.')+
        question('Does loading a query run it?'),
       line('A query requests data. In Developer &amp; SQL, loading fills the editor. Press Run SQL to execute. Form buttons submit changes immediately.')+
        note('Wait for saving before closing. In temporary mode keep the same tab open. Restore starting library replaces the library and its backup.')][n]));

  walk('model','Data modelling · people and loans',['Inspect','Trace the ID','Name the link'], (n,s)=>{
    const id=s.member||'1', asha=id==='1';
    return pick('member',id,{1:'Asha',2:'Ben'},'Trace')+
      compare(caption('Member · selected records',show(members,asha?33:66,n?33:0)),
        caption('Loan · selected records',show(loans,asha?25:75,n===2?(asha?50:25):0)))+
      [question('The librarian stores each name once. Which loans shown belong to '+(asha?'Asha':'Ben')+'?'),
       question(`Find every matching MemberID ${id} in the Loan sample. Which numbers identify the events?`),
       line(`<b>${asha?'201 and 202 both refer to Asha.':'203 refers to Ben.'}</b> Modelling identifies entities, their attributes and relationships. One member can have many loans.`)][n]+
      memberData+loanData;
  });

  walk('logical-schema','Logical schema · designing the link',['Read design','Add a loan','Check keys'], n=>
    lead('A logical schema describes entities, attributes and links independently of the software. It guides implementation.')+
    schema+split(tag('Loan · selected fields')+table(['LoanID','MemberID'],[[203,2],...(n?[[n===2?'<mark>206</mark>':'?',n===2?'<mark>2</mark>':'?']]:[])],'compact'),
      line('MemberID identifies a member. Loan stores it as a foreign key. LoanID identifies each borrowing event.')+
      [question('Ben, member 2, borrows another book. Which key can repeat?'),
       question('Loan IDs 201 to 205 are taken. Use the next number. Write both fields.'),
       prompt('Reuse MemberID 2. Give the new loan its own key, 206. The structure stays the same.')][n]));

  walk('schema-instance','Schema and instance',['Compare','Make change'], (n,s)=>{
    const edit=s.edit||'name', data=edit==='name';
    return compare(caption('Schema · initial definition',show(photo('member-design','MemberName has type character varying(40).'),41,n&&!data?16:0)),
      caption('Instance · initial data',show(members,33,n&&data?33:0))+note('An instance is the stored data at one moment. VARCHAR(40) allows up to 40 characters.'))+
      pick('edit',edit,{name:'Rename Asha to Asha Patel',limit:'Allow 60 characters'},'Proposal')+
      (n?line(data?'<b>Instance.</b> Member 1 now reads Asha Patel. The maximum stays 40.':'<b>Schema.</b> The type becomes VARCHAR(60). Asha and Ben keep their names.'):
        question('Which side would change? Write its new value.'))+lab('schema','Inspect the implemented schema');
  });

  walk('dictionary','Data dictionary and metadata',['Inspect','Find the rule','Try input'],(n,s)=>{
    const field=s.field||'name',name=field==='name';
    return lead('The DBMS maintains a data dictionary. It holds metadata, or data about data. These entries describe Member fields.')+
      wide(photo('metadata-heading','Table, attribute, data type, maximum characters and NULL allowed.')+
        show(photo('metadata','MemberName permits 40 characters. SchoolEmail permits 80. Neither may be NULL.'),name?33:66,n?33:0),
        show(photo('fields','Limits of 40 for MemberName and 80 for SchoolEmail. Both require a value.'),name?50:75,n?25:0))+
      pick('field',field,{name:'MemberName',email:'SchoolEmail'},'Test 41 characters')+
      [question('Find the type and maximum length. What does NO mean?'),
        line(`Character varying is text. The limit is <b>${name?40:80}</b>. NO means a value is required. Will 41 fit?`),
        line(name?'<b>41 exceeds 40.</b> The DBMS rejects the name. Try the email field.':'<b>41 fits within 80.</b> The value passes this length check. Other rules still apply.')][n]+
      lab('dictionary','Inspect the dictionary')+lab('data','Read Member','','member');
  });

  walk('dictionary-keys','Data dictionary · keys and checks',['Read','Trace key','Test ID'],(n,s)=>{
    const id=s.link||'99';
    return compare(caption('Loan 203 · starting record',loan203)+photo('primary','Primary key on LoanID.'),
      caption('Dictionary · declared references',show(photo('reference','Loan.MemberID and Loan.CopyID reference Member and Copy.'),33,n?33:0))+
      photo('foreign','Foreign key on MemberID references Member(MemberID).'))+
      pick('link',id,{99:'99',1:'1'},'Proposed MemberID')+
      [line('LoanID must be unique. Fee must be zero or more. The proposed MemberID is an integer. Which other table must be checked?'),
       question(`Member IDs are 1, 2, 3 and 4. Can the foreign key change from 2 to ${id}?`),
       line(id==='99'?'<b>Rejected.</b> No member 99 exists. Loan 203 still belongs to Ben, member 2.':'<b>Allowed by the key.</b> Member 1 exists, but the loan belongs to Ben. Check the source before changing it.')][n]+
      lab('dictionary','Find the key constraints')+lab('integrity','Inspect all rules');
  });

  walk('designer','Data dictionary · add an attribute',['Inspect form','Predict rows','Check result'], n=>
    lead('The librarian wants an optional message for each member. In Model &amp; schema, open Table designer as Administrator.')+
    shot('designer','Table designer set to member, Note and VARCHAR(80). Find Add attribute.')+
    [question('Which table, field and maximum length does this form specify?'),
      line('Member gains Note, up to 80 characters. Only use <b>Add attribute</b> if Note is absent in your practice copy. Predict the member count.'),
      line('<b>One new definition, four members.</b> Each Note starts at NULL, meaning no value. Adding the same field again fails.')][n]+
    lab('schema','Open the designer','dictionary-add-note')+note('Check the dictionary, then Data. Use the screenshots if you have other work.'));

  walk('dictionary-update','Data dictionary · one new field',['Find Note','Enter a message'], n=>
    compare(caption('Dictionary · two field definitions',photo('new-field','MemberName is required. Note allows up to 80 characters and may be NULL.'))+
      line('Adding Note updated the dictionary. YES allows NULL.')+lab('dictionary','Find Note')+lab('data','Check Member','','member'),
      caption(n?'Data · predicted after edit':'Data · immediately after adding Note',
        n?memberGrid(['<mark>Use email</mark>']):photo('nulls','Members 1 to 4 each have a NULL Note.'))) +
    (n?prompt('One stored value changed. All four IDs and the 80-character limit remain.'):
       question('Asha asks for “Use email” in her Note. What would change on each side?')));

  const attempts=[
    ['Add loan 207 for member 99','Loan','MemberID 99 must match a Member.','No parent with ID 99. Five loans remain.','integrity-orphan'],
    ['Register another member 1','Member','MemberID must be a unique primary key.','Asha already has ID 1. Four members remain.','integrity-duplicate'],
    ['Set the fee on 201 to −1','Loan','The CHECK requires Fee ≥ 0.','A negative fee fails. Loan 201 keeps its fee of 2.','integrity-negative'],
    ['Delete member 1','Member','This library prevents deletion of a referenced parent.','Loans 201 and 202 and a card still reference Asha. Four members remain.','integrity-delete-parent']
  ];
  walk('constraints','Data integrity · predict a rejection',['Choose','Inspect rule','Test request'], (n,s)=>{
    const key=s.case||'0', [request,object,rule,outcome,example]=attempts[key];
    const data=key==='2'?table(['LoanID','Fee'],[[201,2],[202,4]],'compact'):
      key==='3'?loans:memberGrid(rows.Member.map(r=>r[3]),'Group');
    return pick('case',key,{0:'Loan 207',1:'Member 1',2:'Fee change',3:'Remove member'},'Attempt')+
      split(tag('Starting records · '+(key==='2'||key==='3'?'Loan':'Member'))+data,
        tag('Authorised user · '+object)+question(request)+code(sql[example])+
        [line('Integrity means valid, consistent data. Which constraint, or enforced rule, applies?'),
          line(rule+' What will remain stored?'),
          line(sign(false,'Rejected. ')+outcome+' A valid value can still be untrue. Verify it against its source.')][n]+
        load(example,'Load this attempt')+lab('integrity','See constraints'))+
        note('In the practice copy, press Run SQL. Compare the error and the unchanged records.');
  });

  summary('structure-summary','Data management, modelling, schema and integrity',
    split(tag('From requirements to a design')+schema+
      line('Model the entities, attributes and relationships. Check business rules with an E–R diagram.')+
      line('A logical schema describes keys and links independently of the platform. It guides physical design.'),
      tag('In a working database')+list([
        ['Management','Share, retrieve and maintain records centrally. Apply common rules across applications.'],
        ['Dictionary','Store metadata such as field names, types, lengths, keys, relationships, view definitions and validation rules.'],
        ['Integrity','Normalise to avoid conflicting copies. Reject unmatched foreign keys. A declared cascade can update linked keys. Verify facts separately.']
      ])));

  walk('metadata-answer','Schema and dictionary · describe each',['Read task','Find evidence','Sample'],n=>
    split(tag('Worked example · Member')+photo('new-field','MemberName and optional Note in the dictionary.')+
        note('The design must let members leave a short message.'),
      question('Describe the change to the logical schema and the data dictionary.')+
      [line('Write one point about the design and another about the implemented field.'),
        line('Which entity owns the message? Find the maximum length and the NULL setting.'),
        line('<b>Schema.</b> Add an optional text attribute to Member, independent of the software used.')+
        line('<b>Dictionary.</b> The DBMS records Note as variable text of up to 80 characters, with NULL allowed.')][n]));


  section('8.2 · Access rights and recovery');
  const userMenu=photo('user','User menu showing Student. Press Select user to apply the role.');
  const groups=photo('groups','Librarian belongs to library_writers. Student belongs to library_readers.');
  const rights = (writer, action) => table(['Group','SELECT','UPDATE'],[
    ['library_writers',true],['library_readers',false]
  ].map(([group,canWrite])=>[hit(group,writer===canWrite),hit('Yes',writer===canWrite&&action==='read'),
    hit(canWrite?'Yes':'No',writer===canWrite&&action==='write')]),'compact st-grid');

  walk('rights','Access rights for users and groups',['Identify','Seek permission','Check reason'],n=>
    split(tag('Data · Ben has returned his book')+loan203+
      tag('Simulated user · Select user to apply')+userMenu+
      lab('users','Inspect users and groups','security-read'),
      line('A <b>user</b> is the identity making a request. An <b>access right</b> permits an action on a particular object.')+
      [question('A student helper checks loan 203. Only staff may confirm returns. Which part of the record needs changing?'),
       line('SELECT lets a helper read Loan. UPDATE would allow changes to it.')+
        question('Should the helper get both rights? Explain a possible consequence.'),
       line('<b>Allow SELECT.</b> The helper can check that 203 is still marked FALSE.')+
       line('<b>Withhold UPDATE.</b> Only staff can change it to TRUE after confirming the return. Data rules still apply.')][n]));

  walk('rights-groups','Access rights · group membership',['Trace user','Find group','Read grant'], (n,s)=>{
    const person=s.person||'student', action=s.action||'write', writer=person==='librarian';
    return lead('An administrator assigns rights once to a group. Each member inherits the group’s rights.')+
      split(tag('Users &amp; groups · membership')+show(groups,writer?33:66,n?33:0)+
        choose('person',person,{student:'Student',librarian:'Librarian'},'User'),
        tag('Starting grants on Loan')+rights(n===2?writer:null,action)+
        choose('action',action,{read:'SELECT',write:'UPDATE'},'Action'))+
      [question(`Find ${person}_user. Which group supplies its rights?`),
       question('Follow the group name into the grants. Can this user carry out the selected action?'),
       line((writer||action==='read'?sign(true,'Allowed. '):sign(false,'Denied. '))+
       'Both groups can read Member and Loan. Only library_writers grants UPDATE here. The Administrator owns the database and assigns rights.')][n]+
      lab('users','Check the grants list');
  });

  walk('rights-results','Access rights · one UPDATE, two users',['Predict','Run as Student','Run as Librarian'],n=>
    code(sql['security-write'])+
    lead('UPDATE targets Loan. SET marks a return. WHERE selects loan 203. Both tests start at FALSE with a fee of 6.')+
    compare(caption('Student · library_readers',n?photo('denied','Permission denied for Loan.')+note('No UPDATE right. Returned stays FALSE.'):loan203),
      caption('Librarian · library_writers',n===2?photo('allowed','One row affected. Loan 203 changes from FALSE to TRUE.'):loan203))+
    [question('The student can read. The librarian can read and edit. Predict each stored value.'),
     question('The request failed. Does the same statement work for the librarian?'),
     prompt('Only the librarian records the return. Fee stays 6 because the request changes only Returned.')][n]+
    load('security-write','Preview the same request')+note('Wait for the practice backup on slide 75 before editing.'));

  const grants = [
    ['Starting rights',false,false],['GRANT to Student',true,false],
    ['GRANT to library_readers',true,true],['REVOKE from Student',false,true],
    ['REVOKE from library_readers',false,false]
  ];
  const allowed = ok => ok ? sign(true,'Yes') : sign(false,'No');
  const grantGrid = (n, reverse=false) => table(['Change','Direct','Group','Can edit?'],
    grants.map(([action,personal,group],i)=>{
      if(reverse&&i===3) {action='REVOKE from library_readers';personal=true;group=false;}
      if(reverse&&i===4) action='REVOKE from Student';
      const current=x=>i>n?'·':hit(x,i===n);
      return [action,current(personal?'Yes':'No'),current(group?'Yes':'No'),i>n?'·':allowed(personal||group)];
    }),'compact st-grid st-grants');
  walk('grants','Access rights · grant and revoke',['Inspect','Grant direct','Grant group','Revoke one','Revoke last'],(n,s)=>{
    const order=s.order||'direct', reverse=order==='group';
    return lead('GRANT adds a right. REVOKE removes one grant. Student can UPDATE Loan if either source supplies that right.')+
      grantGrid(n,reverse)+
      choose('order',order,{direct:'Student',group:'Group'},'Revoke first')+
      [question('Student starts with SELECT only. What will a personal UPDATE grant change?'),
       question('One user now has an exception. What if the administrator also grants UPDATE to library_readers?'),
       question('Both routes now permit edits. Predict the result of revoking only the selected grant.'),
       prompt(reverse?'The direct grant still allows Student to edit. Other readers lose the group right.':'Student still inherits UPDATE. Other group members keep it too.'),
       prompt('Neither source grants UPDATE now. SELECT is unaffected. Reverse the order and check the fourth row.')][n];
  });

  walk('grant-form','Access rights · one person or a group',['Read form','Check reach'],(n,s)=>{
    const key=s.to||'student_user', one=key==='student_user';
    return lead('Only one helper may correct returns today. The screenshot shows the Administrator’s form in Users &amp; groups.')+
      shot('dbms-grant','Grant UPDATE on loan directly to student_user. The Subject selector is first.')+
      pick('to',key,{student_user:'student_user',library_readers:'library_readers'},'Try a Subject on paper')+
      (n ? line(one?'<b>One helper.</b> This is the subject shown in the form.':'<b>Every reader.</b> Changing Subject to library_readers would grant too much access.'):
        question('Who would receive UPDATE? Is this the narrowest grant that works?'))+
      lab('users','Inspect the form')+note('Apply access right submits a change. Wait for the practice backup.');
  });

  const backToLab='<a class="run" href="#rights-lab">Return to slide 73</a>';
  walk('rights-lab','Access rights · compare the same request',['Predict','Student','Librarian','Change grants','Restore'],n=>
    split(tag('Paper first · Loan 203')+loan203+code(sql['security-write'])+
      note('Do this live only after slide 75. Keep the same practice tab. Confirm the backup time, starting grants, FALSE and 6. If unsure, stay on paper.')+
      '<a class="run" href="#restore">Prepare recovery · 75</a>',
      tag(['Plan both attempts','Users &amp; groups','Developer &amp; SQL','Administrator · Users &amp; groups','Backup &amp; recovery'][n])+
      [rights(null,'write')+question('Predict the result of the same UPDATE for Student and Librarian.'),
       line('Choose Student and press <b>Select user</b>. Load Read as Student, then Try UPDATE as Student. Press Run SQL for each.')+
       prompt('Reading members succeeds. UPDATE is denied. Loan 203 stays FALSE.'),
       line('Choose Librarian and press Select user. Rerun the UPDATE. Check loan 203 in Data.')+
       prompt('Returned becomes TRUE. The fee remains 6. Will a later refusal undo this change?'),
       line('As Administrator, grant UPDATE on Loan to student_user, then library_readers. Revoke in the same order. Use Select user at each switch.')+
       line('After <b>each</b> change, switch to Student. Load Try UPDATE as Student and press Run SQL.')+
       prompt('Read the result message. Expect three successes, then a refusal, even though Returned is already TRUE.'),
       line('As Administrator, check the practice backup time again. Restore that same teaching backup. Later work will be lost.')+
       prompt('Verify FALSE, fee 6 and the original grants.')+'<a class="run" href="#security-summary">Continue to slide 76</a>'][n]));

  // Independent timelines. At each clock tick the live record, saved copy or both may change.
  function timeline(n,early) {
    const first='FALSE · 6', updated='TRUE · 0', saved=early?first:updated;
    const events=[
      ['09:00','Start',first,'None'],
      ['09:05',early?'Create backup':'Return + waive fee',early?first:updated,early?first:'None'],
      ['09:10',early?'Return + waive fee':'Create backup',updated,saved],
      ['09:15','Outage','Unavailable',saved],
      ['09:20','Restore',saved,saved]
    ];
    return `<div class="st-time"><div class="st-tick"><b>Time</b><b>Action</b><b>Live</b><b>Backup</b></div>`+
      events.map(([t,act,live,copy],i)=>`<div class="st-tick ${i===n?'st-now':i>n?'st-wait':''}"><time>${t}</time><span>${act}</span>
        <b>${i>n?'—':live}</b><b>${i>n?'—':copy}</b></div>`).join('')+'</div>';
  }
  walk('backup','Backup and recovery · loan 203',['Start','09:05','09:10','Outage','Restore'],(n,s)=>{
    const time=s.time||'before', early=time==='before';
    return pick('time',time,{before:'Before return',after:'After return'},'Backup')+
      split(tag('Loan 203 · Returned and Fee')+timeline(n,early),
        tag('Paper simulation · No later log')+
        line('A backup is a saved copy. Here the librarian records the return <b>and</b> waives the fee. The edited values are TRUE and 0.')+
        [question('Which action happens first? Predict the values at 09:05.'),
         question(early?'The copy is fixed. Will recording a return also edit the copy?':'The return is recorded. What will the next copy contain?'),
         question('Which two values will still be available during an outage?'),
         question('The live data are unavailable. Predict both restored values before continuing.'),
         line(early?'<b>Return lost.</b> The copy predates the change. Restore brings back FALSE and 6.':'<b>Return kept.</b> The copy includes the change. Restore brings back TRUE and 0.')][n]);
  });

  walk('restore','Backup and recovery · run the procedure',['Check copy','Save backup','Edit loan','Simulate outage','Restore'],n=>
    split(tag('Practice only · Returned and Fee')+timeline(n,true)+lab('backup','Open recovery','backup-change')+
      (n===4?backToLab:''),
      tag(['Data · schoollibrary','Backup &amp; recovery','Developer &amp; SQL','Backup &amp; recovery','Data · verify'][n])+
      [line('As Administrator check for 4 members, 5 loans and loan 203 at FALSE and 6. Student must have no UPDATE grant on Loan.')+
        question('Other work, an existing backup or different starting values? Stay on paper.'),
       line('In a practice copy with no other work or backup, press <b>Create backup</b>. Note the real timestamp. The times here are illustrative.')+
       prompt('Keep this tab. Load Change Loan 203 after backup.'),
       code(sql['backup-change'])+line('Press Run SQL once. In Data confirm TRUE and 0 on loan 203. Does the saved copy still contain FALSE and 6?'),
       line('Choose <b>Simulate data unavailable</b>. Try Data, then return to Backup &amp; recovery.')+
        question('Confirm the practice timestamp before Restore teaching backup. Restoring removes all later work.'),
       line('Choose Restore teaching backup. Verify FALSE and 6, then check the schema, records and grants.')+
        prompt('Keep this tab and backup for slide 73. Automatic browser saves are separate. Losing the device can destroy both.')][n]));

  summary('security-summary','Database security and access rights',split(
    tag('Control who can use Loan')+rights(null,'read')+
      line('Authenticate users with a password or fingerprint. Two-factor authentication can combine a password with approval on a registered device.')+
      line('Grant rights on specific tables to individuals or groups. Check inherited rights when removing access.'),
    tag('Protect fields and stored copies')+list([
      ['Restricted view','Show only permitted fields. Withhold access to the underlying tables to keep private details hidden.'],
      ['Encryption','Someone who steals a copy cannot read it without the key.'],
      ['Backup','Restore a protected copy after loss or corruption. A backup alone cannot stop unauthorised reading.']
    ])));

  summary('backup-summary','Backup procedures and recovery limits',split(
    tag('Loan 203 · A tested recovery point')+timeline(4,true)+note('Only changes in the backup return. Recovering later work needs another source, such as a transaction log.'),
    list([
      ['Schedule','Copy structure and records regularly. Shorter intervals limit work lost.'],
      ['Protect','Restrict access. Keep a protected copy off site so one incident cannot destroy both.'],
      ['Retain','Keep several dated versions in case the newest already contains damage.'],
      ['Test','Restore a copy and verify records, structure and access rights.']
    ])));

  walk('security-answer','Database security · link the control to the risk',['Read task','Limit view','Sample'],n=>
    split(tag(n?'Proposed view · Return status':'Available records · selected fields')+
      table(n?['LoanID','Returned']:['LoanID','MemberID','Returned'],rows.Loan.slice(0,3).map(([loan,id,,,,,r])=>
        n?[loan,String(r).toUpperCase()]:[loan,id,String(r).toUpperCase()]),'compact st-grid')+
      note('Member holds email addresses. A view presents selected data to a user.'),
      tag('Worked example')+question('How could assistants check loan returns without seeing email addresses?')+
      [line('Choose just two fields. Which tables must remain inaccessible?'),
        line('A view can show LoanID and Returned. Which right should the group receive? Check direct and inherited rights.'),
        line('Give the assistants group SELECT on a view containing only LoanID and Returned. Withhold access to the base tables, including Member, so assistants cannot look up emails.')][n]));

  task('dispatch','Dispatch office',4,'A dispatcher receives UPDATE on Route directly and through Team A. Only the direct grant is revoked. At 11:30 a wrong route is entered. The server fails at noon. The last clean backup was at 11:00. There is no log. Explain the remaining right and the recovery outcome.',
    ['Team A still grants UPDATE.','The dispatcher can still edit Route.','Restore to the 11:00 state.','All later edits, including valid ones, are absent.'],
    'The dispatcher can still edit Route through Team A. Restoring the 11:00 copy removes the 11:30 error but also loses every valid edit since 11:00.');

  section('8.2 · Developer tools and query processing');
  walk('interface','Developer interface',['Locate','Check output'],n=>
    split(`<div class="st-editor">${shot('editor','Developer and SQL panel. Find Write SQL, Run SQL and the four rows in PostgreSQL output.')}</div>`,
      tag('Developer &amp; SQL · Workbench')+
      [question('Find where a developer edits SQL, where to run it and where the DBMS returns the rows.')+
        note('The screenshot shows an executed query. Open it at full size.'),
       line('Choose <b>Write SQL</b> to edit a request. <b>Run SQL</b> sends it to the DBMS. The output here lists four member IDs and names.')+
       prompt('If an error appears, read it, repair the text and run the request again.')][n]+
      load('select','Load this query')+lab('data','Inspect the member form')));

  walk('tools','Developer interface · forms and reports',['Menu','Design form','Test query','Format report'],n=>{
    const parts=[
      tag('Library menu · Example design')+`<ul class="st-menu"><li>Record a loan <b>↗</b></li><li>Weekly totals <b>↗</b></li></ul>`,
      tag('Loan entry · Example form')+`<dl class="st-form"><div><dt>Loan ID</dt><dd>203</dd></div><div><dt>Member</dt><dd>2 · Ben ▾</dd></div><div><dt>Copy</dt><dd>102</dd></div></dl><b class="st-save">Save loan</b>`,
      tag('Query editor · Member list')+code(sql.select)+members+note('First two results shown.'),
      tag('Library · Example printed report')+`<div class="st-report">Loans this week <small>1–7 Nov 2027</small></div>`+
        table(['Tutor group','Loans','Count'],[['8A','201, 203, 205',3],['8B','None',0]],'compact st-grid')
    ];
    return split(parts[n],tag('Developer tools · illustrated design')+
      [line('A menu designer links choices to forms and reports. A librarian can open a task without writing SQL.')+
        question('Which choice needs an input form?'),
       line('A form designer adds controls such as a member list and a Save button. The table designer creates, edits or removes tables and sets up keys and links.')+
       question('How could the form obtain the member list?'),
       line('A query editor lets the developer write and test the request. The processor retrieves the names. A different query could find overdue loans.')+
       question('How could a librarian compare weekly totals by group?'),
       line('A report designer groups the results and formats totals for printing. All three loans in this week belong to members of 8A.')+
       prompt('Menu and report tools vary. The workbench provides an editor, forms and a table designer.')][n]);
  });

  walk('processor','Query processor · trace one request',['Read','Parse','Check names','Plan','Execute','Return rows'], (n,s)=>{
    const direction=s.order||'up', down=direction==='down';
    const request=sql.select.replace('MemberID;',down?'MemberID DESC;':'MemberID;');
    const result=rows.Member.map(r=>r.slice(0,2));
    if(down) result.reverse();
    const evidence=[
      line('SELECT requests fields. FROM names their table. ORDER BY sorts the rows. DESC means descending. The default is ascending.'),
      line('The keywords and punctuation form a valid statement. Next the processor must resolve each name.'),
      line('Member contains MemberID and MemberName. The ID is an integer. The current user has SELECT permission.'),
      line(`One possible plan reads Member and sorts by MemberID, ${down?'highest':'lowest'} first. Plans can vary with data and indexes.`),
      line('The processor reads the records, takes only the requested fields and orders the results.'),
      line('The processor sends the result to the interface. Changing the sort order leaves the stored rows unchanged.')
    ];
    return pick('order',direction,{up:'Ascending',down:'Descending'},'Order')+
      split(code(request)+tag(['Editor','Syntax','Dictionary &amp; rights','Execution plan','Execute','Return'][n])+evidence[n],
      (n===5 ? tag('Result · 4 rows')+table(['MemberID','MemberName'],result,'compact st-grid'):
        tag('Input · Member · selected columns')+
        table(['MemberID','MemberName','Group'],rows.Member.map(r=>[hit(r[0],n===2||n===4),hit(r[1],n===2||n===4),r[3]]),'compact st-grid'))+
      question(['How many fields should come back?','Does a valid spelling of SELECT guarantee that MemberName exists?','Which field controls the order?','Which member will come first?','Which input column will be absent?','Try the other order. Does the row count change?'][n]));
  });

  walk('plan','Query errors and plans',['Inspect','Run request','Repair'],n=>
    compare(tag('Submitted request')+code('SELECT MemberNmae FROM Member;')+
      (n?photo('error','PostgreSQL reports that column membernmae does not exist.'):members),
      tag(n===2?'After correction':'Dictionary check')+
      (n===2? code('SELECT MemberName FROM Member;')+photo('correct','The corrected query returns Asha, Ben, Chen and Dara.'):
      question(n?'Repair the field name. What will the corrected request return?':'The syntax is valid. Compare the field name with the column heading. Which letters are misplaced?'))) +
    note(n===2?'The DBMS chooses an execution plan, accesses the records and returns the names. EXPLAIN shows the plan without running the request.':
      'Choose Write SQL. Test each request separately in schoollibrary.')+
    load('select','Open the editor')+read(44,'s8-query-processor','Optional · EXPLAIN'));

  summary('tools-summary','Developer interface and query processor',
    table(['Question','Developer interface','Query processor'],[
      ['Purpose','Help people build and test database objects.','Interpret and execute a request.'],
      ['Actions','Create and maintain tables, fields and links. Design forms, controls, menus and reports. Write SQL and inspect metadata.','Check syntax, names, types and rights. Choose an execution plan and perform the operations.'],
      ['At the desk','The developer adds a drop-down list to a form. The interface displays the result or an error.','Execute the query that supplies the list of members. Return rows, an operation result or an error.']
    ],'st-grid st-review'));

  section('8.2 · DBMS checkpoint');
  checkpoint('dbms');
  task('timetables','Timetable change',4,'A developer uses a tool to add a RoomNumber column. A clerk then asks for RoomNo, which does not exist. Explain what the DBMS records when the column is created, why the request fails, and how the corrected request produces results.',
    ['Maintain dictionary metadata such as the field name and type.','The processor cannot resolve RoomNo against the definitions.','Choose a plan and execute the permitted corrected request.','Return the requested values to the interface.'],
    'The dictionary gains the name RoomNumber and its type. The processor cannot find RoomNo there. After correction it checks access, chooses a plan and executes the query. The interface displays the returned room numbers.');
})();
