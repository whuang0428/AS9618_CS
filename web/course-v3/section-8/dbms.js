(() => {
  'use strict';
  const {section,page,demo,worked,summary,task,lead,prompt,table,pairs,split,caption,at,read,lab,load,code,sql,checkpoint} = S8;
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
  page('dbms-tour','Database management system (DBMS)',
    lead('A DBMS defines, stores, retrieves and protects records. Paper changes were not saved. Workbench edits can persist.')+
    pairs(['In the workbench','Try this first'],[
      ['Database','Choose schoollibrary and press Connect. Under User choose Administrator and press Select user.'],
      ['Data','Check the starting data: 4 members, 5 loans. Loan 203 has Fee 6 and Returned FALSE. If different, check which copy you opened.'],
      ['Developer &amp; SQL','A query requests data. Loading fills the editor. Press Run SQL to execute. Form buttons submit their changes directly.']
    ])+lab('data','Inspect Loan','','loan')+read(44,'s8-dbms-tour','Tour the seven panels'),
    'Wait for saving before closing the new tab. In temporary mode keep that tab open and pick examples there. Restore starting library replaces this library and its backup.');
  page('model','Data modelling · people and loans',
    lead('The librarian wants to store Asha’s name once and find all her loans. Which facts describe the person?')+
    compare(caption('Member · selected records',members),
      caption('Loan · selected records',photo('loans','Loans 201 and 202 refer to member 1. Loan 203 refers to member 2.')))+
    prompt('Follow MemberID 1 to both loans. Whose loan is 203?')+
    lab('data','Open Member','','member')+lab('data','Open Loan','','loan'),
    'Data modelling identifies entities, attributes and relationships. A Member has a name. Each Loan refers to one Member.');
  page('logical-schema','Logical schema · designing the link',
    lead('Loan 203 belongs to Ben, member 2. To find any borrower in the same way, the librarian needs a design that works for future loans too.')+
    schema+
    '<p>A <b>logical schema</b> specifies the structure before we choose software. Here are selected fields. MemberID identifies one Member (PK). Each Loan stores that ID as a reference (FK).</p>'+
    prompt('Ben borrows again. Which ID must be new? Which ID stays 2?'),
    'One Member can have many Loans. Give the new Loan its own LoanID and reuse MemberID 2. Adding this record leaves the design unchanged.');
  page('schema-instance','Schema and instance',
    lead('Each member needs a name of up to 40 characters. Compare the PostgreSQL definition with two actual names.')+
    compare(caption('Model &amp; schema · field types',photo('member-design','MemberName has type character varying(40).')),
      caption('Data · stored values',members)+'<p>SQL calls this text type <b>VARCHAR(40)</b>.</p>')+
    prompt('Asha adds Patel to her name. Is 40 still the limit?')+
    lab('schema','Inspect the implemented schema'),
    'An instance is the data at one moment. Only record 1 changes. Raising the limit to 60 would change the schema.');
  page('dictionary','Data dictionary and metadata',
    lead('A librarian enters a name with 41 letters. How does the software know it is too long? The DBMS keeps a <b>data dictionary</b> of the definitions it must enforce.')+
    wide(photo('metadata-heading','Table, attribute, data type, maximum characters and NULL allowed.')+
      photo('metadata','Member dictionary entries. MemberName is character varying, maximum 40, NULL not allowed. SchoolEmail has a maximum of 80.'),
      photo('fields','Selected Member metadata. MemberName is limited to 40 characters and SchoolEmail to 80. NULL is not allowed for either field.'))+
    prompt('Read across membername. Find the type, 40 and NO. Which text field allows 41 characters?')+
    lab('dictionary','Inspect the dictionary')+lab('data','Read Member','','member'),
    'Metadata is data about data. The character limit applies to text. NO means a value is required. The DBMS rejects 41 letters for MemberName. SchoolEmail allows 80. Find Asha in Data.');
  page('dictionary-keys','Data dictionary · keys and checks',
    lead('A clerk enters member 99 on loan 203. It is a whole number, so it fits the field type. What else must the DBMS check?')+
    compare(caption('Loan · stored data',loan203),
      caption('Dictionary · Loan references',photo('reference','Loan.MemberID references Member.MemberID. Loan.CopyID references Copy.CopyID.')))+
    '<p><b>LoanID</b> is the primary key. It must be unique. <b>MemberID</b> is a foreign key. It must match a member. The separate check on <b>Fee</b> requires a value of zero or more.</p>'+
    wide(photo('primary','Declared primary key on LoanID.')+photo('foreign','The foreign key on MemberID references the Member table.'),'')+
    lab('dictionary','Find the key constraints')+lab('integrity','Inspect all rules'),
    'The starting library has members 1 to 4. The reference to 99 fails, so loan 203 still points to Ben, member 2.');
  page('designer','Data dictionary · add an attribute',
    lead('As Administrator, look for Note in the Member definition. If absent, open Table designer in Model &amp; schema. Add Note once with the settings shown.')+
    shot('designer','The live table designer set to member, Note and VARCHAR(80). Add attribute is at the right.')+
    prompt('Check Data dictionary, then Data. How many records changed their identity?')+
    lab('schema','Open the designer','dictionary-add-note'),
    'The DBMS adds one definition. Four existing members remain. Each new Note field initially holds NULL. A second attempt to add Note is rejected.');
  page('dictionary-update','Data dictionary · one new field',
    lead('After the designer adds Note, compare the definitions kept by PostgreSQL with the values returned for the four members.')+
    compare(caption('Dictionary · two field definitions',photo('new-field','MemberName allows up to 40 characters, required. Note allows up to 80 and may be NULL.')),
      caption('Data · four records',photo('nulls','Member IDs 1 to 4 are unchanged. All four Note values are NULL.')))+
    prompt('YES means NULL is allowed. What would change if Asha added “Use email” to her Note?')+
    lab('dictionary','Find Note')+lab('data','Check Member','','member'),
    'The DBMS updated its dictionary when the field was added. Writing the message replaces one NULL value. The field still allows 80 characters.');
  demo('constraints','Data integrity · predict a rejection',
    lead('Data integrity means keeping stored facts valid and consistent. A constraint is a rule the DBMS enforces. Use the starting records and an authorised user.'),1,
    (n,s)=>{
      const [request,evidence,answer,key]=[
        ['Add loan 207 for member 99','Member IDs 1, 2, 3, 4','The required foreign key has no matching member. Five loans remain.','integrity-orphan'],
        ['Register another member 1','Member IDs 1, 2, 3, 4','The primary key must be unique. Four members remain.','integrity-duplicate'],
        ['Set fee for 201 to −1','Fee must be at least 0','The CHECK rejects a negative fee. The old value 2 remains.','integrity-negative'],
        ['Delete member 1','Loans 201 and 202 and a card refer to 1','A child still needs this parent. The declared foreign keys prevent deletion.','integrity-delete-parent']
      ][s.case];
      return {html:table(['Attempt','Evidence'],[[request,evidence]])+
        prompt(n?answer:'Which rule applies? Predict the stored result before pressing Run SQL.')+
        load(key,'Load this attempt')+lab('integrity','See constraints')};
    },[['case','Attempt',{0:'Loan 207',1:'Member 1',2:'Fee change',3:'Remove member'}]],
    ['After Run SQL, inspect the error and the original row. A valid ID can still belong to the wrong person. Verify the entry against its source.']);
  summary('structure-summary','Data management, modelling, schema and integrity',
    pairs(['Feature','What the DBMS helps us do'],[
      ['Data management','Share, retrieve and maintain data centrally. Apply common rules across applications.'],
      ['Modelling','Identify entities, attributes and relationships from requirements. Check the business rules with an E–R diagram.'],
      ['Logical schema','Describe the design independently of a platform. Specify keys and relationships to guide implementation.'],
      ['Data dictionary','Store metadata including types, lengths, keys, relationships, view definitions and validation rules.'],
      ['Data integrity','Normalise to reduce conflicting copies. Reject unmatched FKs. A declared cascade can update linked keys. A valid entry could still be untrue.']
    ]));
  worked('metadata-answer','Schema and dictionary · describe each','What would change if members could add a short message?',
    [['Schema','State how the independent design changes.'],['Dictionary','Name metadata kept about the implementation.']],
    'The logical schema adds an optional text attribute to Member, independent of the software used. The DBMS records its name, maximum length and permission to hold NULL in the data dictionary.');
  section('8.2 · Access rights and recovery');
  page('rights','Access rights for users and groups',
    lead('Ben brings back his book. A student helper can check loan 203. Only staff should be able to mark it as returned.')+
    compare(caption('Loan 203 · before the return',loan203),
      caption('Workbench · choose a user',photo('user','User menu set to Student. Press Select user to apply this identity.')))+
    '<p>A <b>user</b> is the identity making a request. An <b>access right</b> permits a specific action on an object. Permission to read Loan (<b>SELECT</b>) does not allow edits (<b>UPDATE</b>).</p>'+
    prompt('Why should the student be able to see FALSE but unable to change it to TRUE?')+
    lab('users','Inspect users and groups','security-read'),
    'The helper can check what is still out. Restricting edits prevents a helper from recording a return without staff confirmation. The workbench simulates these identities.');
  page('rights-groups','Access rights · group membership',
    lead('Giving each new helper the same rights one by one takes time. A group lets the administrator assign rights once. Each member inherits those rights.')+
    compare(caption('Users &amp; groups · membership',photo('groups','Librarian belongs to library_writers. Student belongs to library_readers.')),
      caption('Starting rights on Loan',table(['Group','SELECT','UPDATE'],[
        ['library_writers','Yes','Yes'],['library_readers','Yes','No']
      ],'compact')))+
    prompt('Start at student_user. Find the group, then read its UPDATE column. Repeat for librarian_user.')+
    lab('users','Check the grants list'),
    'Both groups can read Member and Loan. Only library_writers can edit Loan through these grants. Administrator owns the database and can assign rights.');
  page('rights-results','Access rights · one UPDATE, two users',
    lead('UPDATE targets Loan. SET marks a return. WHERE selects only loan 203.')+
    code(sql['security-write'])+
    compare(caption('Student · library_readers',photo('denied','PostgreSQL denies UPDATE on Loan. The value remains FALSE.')),
      caption('Librarian · library_writers',photo('allowed','One row affected. Loan 203 changes from FALSE to TRUE.')))+
    prompt('Change only the user. Who can record the return?')+
    load('security-write','Load the same request'),
    'Student lacks UPDATE, so Returned stays FALSE. Librarian can set it to TRUE. Data rules still apply.');
  demo('grants','Access rights · grant and revoke',
    lead('GRANT adds a right. REVOKE removes a grant. Predict whether Student can UPDATE Loan after each change. An inherited right comes through the group.'),4,
    n=>({html:table(['Change','Direct','Group','Allowed?'],[
      ['Start','No','No','No'],['Grant to Student','Yes','No','Yes'],['Grant to library_readers','Yes','Yes','Yes'],
      ['Revoke from Student','No','Yes','Yes'],['Revoke from library_readers','No','No','No']
    ].map(([action,...v],i)=>[action,...v.map(value=>at(n,i,value))]),'compact'),
      note:['The library_readers group begins with SELECT only.','A direct exception affects only Student.',
        'Every group member inherits the grant.','The group still grants UPDATE.','Neither source now grants UPDATE.'][n]}));
  page('grant-form','Access rights · one person or a group',
    lead('Only one helper may correct returns today. As Administrator, open Users &amp; groups.')+
    shot('dbms-grant','Access rights form. Grant UPDATE on Loan directly to student_user.')+
    prompt('What if Subject were library_readers? Wait for a backup before applying changes.')+
    lab('users','Inspect the form'),
    'GRANT to student_user affects one helper. A group grant reaches all readers. Apply access right submits the change.');
  page('rights-lab','Access rights · compare the same request',
    lead('<b>Predict on paper.</b> Use schoollibrary with 4 members, 5 loans and loan 203 showing FALSE and 6. Wait until you have practised backup and recovery before trying these actions.')+
    pairs(['User','Action to try'],[
      ['Student','In Users &amp; groups, run Read as Student, then Try UPDATE as Student. Use Run SQL each time.'],
      ['Librarian','Change User, press Select user and rerun the same update. Inspect Returned for loan 203.'],
      ['Administrator','Use the access-rights form. Set Right to UPDATE, Table to loan. Repeat the four grants and revocations with student_user and library_readers.']
    ])+'<details class="practice-copy"><summary>After the recovery exercise · use a fresh practice copy</summary>'+
    '<p>If the data differ or a backup exists, stay on paper. In the fresh copy, sign in as Administrator. In Backup &amp; recovery, choose Create backup and check the time before editing. Never replace an existing backup.</p>'+
    lab('backup','Back up the practice copy','security-write')+load('security-write','Load the update')+'</details>',
    'After each grant, check Student again. Use Administrator for the next change.');
  demo('backup','Backup and recovery · loan 203',
    lead('A backup is a saved copy. This time the librarian records the return <b>and</b> waives the fee on loan 203. With no later log, which Returned and Fee values survive recovery?'),4,
    (n,s)=>{
      const early=s.time==='before';
      const old='FALSE · 6', changed='TRUE · 0', saved=early?old:changed;
      const states=[['Start',old,'None'],early?['Create backup',old,old]:['Record return',changed,'None'],
        [early?'Record return':'Create backup',changed,saved],['Outage','Unavailable',saved],['Restore',saved,saved]];
      return {html:table(['Action','Live record','Backup'],states.map(([a,v,b],i)=>[a,at(n,i,v),at(n,i,b)]),'compact'),
        note:n===4?(early?'The return was after the copy. It has been lost from the restored state.':'This copy already contains the return. It survives recovery.'):'Read the current row before the next action.'};
    },[['time','Backup',{before:'Before return',after:'After return'}]]);
  page('restore','Backup and recovery · run the procedure',
    lead('As Administrator, check Loan 203 in Data for FALSE and 6. If changed, use a fresh practice copy or work on paper. Never overwrite your only backup.')+
    pairs(['Panel','What to do and check'],[
      ['Backup &amp; recovery','Create backup. Check its time. Load Change Loan 203 after backup.'],
      ['Developer &amp; SQL','Run SQL. In Data check that 203 now reads TRUE and 0.'],
      ['Backup &amp; recovery','Simulate data unavailable. Try Data. Return and choose Restore teaching backup.'],
      ['Data','Read 203 again. Verify FALSE and 6. The earlier schema, records and grants return together.']
    ])+lab('backup','Open recovery','backup-change'),
    'Automatic browser saving lets you continue. The teaching backup is a separate snapshot on this device. Neither protects against losing the device.');
  summary('security-summary','Database security and access rights',
    pairs(['Risk','Control and effect'],[
      ['Unknown person','Check a password or fingerprint. Two-factor authentication can require both a password and approval on a registered device.'],
      ['Unauthorised edits','Grant rights on specific tables to individuals or groups. Check all inherited grants when removing access.'],
      ['Private fields exposed','Grant access to a restricted view that omits private fields. Withhold access to the underlying table.'],
      ['Stolen copy','Encrypt data so someone without the key cannot read it.'],
      ['Loss or corruption','Restore a protected backup to recover an earlier working state.']
    ]),'Match the control to the stated risk. A backup alone cannot prevent unauthorised reading.');
  summary('backup-summary','Backup procedures and recovery limits',
    pairs(['Decision','Reason to give'],[
      ['Scope and schedule','Copy the required structure and data regularly. Shorter intervals reduce potential work lost.'],
      ['Protection','Restrict access. Keep a protected copy away from the original site so one incident cannot destroy both.'],
      ['Retention','Keep several dated versions in case the newest already contains the damage.'],
      ['Test recovery','Restore a copy and verify records and access rights before relying on it.'],
      ['Recovery point','Only changes present in the chosen backup return. Recovering later work needs another source such as a transaction log.']
    ]));
  worked('security-answer','Database security · link the control to the risk','How could a school let assistants check returns without exposing email addresses?',
    [['Need','They need loan identifiers and return status only.'],['Enforcement','Name what they may read and what is withheld.']],
    'Create a view containing LoanID and Returned. Give the assistants group read access to this view and withhold access to Member, so assistants cannot look up email addresses.');
  task('dispatch','Dispatch office',4,'A dispatcher receives UPDATE on Route directly and through Team A. Only the direct grant is revoked. At 11:30 a wrong route is entered. The server fails at noon. The last clean backup was at 11:00. There is no log. Explain the remaining right and the recovery outcome.',
    ['Team A still grants UPDATE.','The dispatcher can still edit Route.','Restore to the 11:00 state.','All later edits, including valid ones, are absent.'],
    'The dispatcher can still edit Route through Team A. Restoring the 11:00 copy removes the 11:30 error but also loses every valid edit since 11:00.');

  section('8.2 · Developer tools and query processing');
  page('interface','Developer interface',
    lead('Find the editor, Run SQL and the four returned rows in this workbench screenshot.')+
    shot('editor','Developer and SQL panel. Run SQL below the statement. Results on the right list 1 Asha, 2 Ben, 3 Chen and 4 Dara.')+
    load('select','Load this query')+lab('data','Inspect the member form'),
    'Use Write SQL to edit. Read any error, repair the text and run it again.');
  page('tools','Developer interface · forms and reports',
    lead('Compare the developer’s work with the librarian’s task.')+
    table(['Tool','What the developer creates','Result at the desk'],[
      ['Table designer','Create, edit or delete tables. Define keys and relationships.','Reject a loan with no member.'],
      ['Form designer','Add fields, a list of members and a Save button.','Pick a member and enter a return.'],
      ['Query editor','Test the request for overdue loans.','Retrieve matching records.'],
      ['Report designer','Group results and format a weekly total.','Print one summary per tutor group.'],
      ['Menu designer','Link the form and report to named choices.','Open either task without typing SQL.']
    ]),'Try the editor, forms and table designer here. Report and menu tools vary.');
  demo('processor','Query processor · trace one request',
    lead('SELECT asks for fields. FROM names their table. ORDER BY specifies the order. Follow one request from the editor.'),5,
    n=>({html:code(sql.select)+table(['Processor action','What it finds or does'],[
      ['Check syntax','SELECT, FROM and ORDER BY form a valid request.'],
      ['Resolve names and rights','Member and both fields exist. The user can read them.'],
      ['Choose a plan','A possible plan reads Member and sorts by MemberID.'],
      ['Execute','Read the records and take only the two requested fields.'],
      ['Return rows','(1, Asha), (2, Ben), (3, Chen), (4, Dara)']
    ].map(([name,result],i)=>[name,at(n,i+1,result)]),'compact')}),[],
    ['A plan describes how to carry out a request. The actual plan can change with the data and indexes.']);
  page('plan','Query errors and plans',
    lead('The syntax is valid. Which field name fails the dictionary check?')+
    compare(code('SELECT MemberNmae FROM Member;')+photo('error','PostgreSQL reports that the column membernmae does not exist.'),
      code('SELECT MemberName FROM Member;')+photo('correct','The corrected query returns Asha, Ben, Chen and Dara.'))+
    prompt('Use Write SQL. Run each request separately.')+
    load('select','Open the editor')+read(44,'s8-query-processor','Optional · EXPLAIN'),
    'MemberNmae does not exist. After correction the DBMS chooses an execution plan, the method for finding the records, and returns the names.');
  summary('tools-summary','Developer interface and query processor',
    table(['Question','Developer interface','Query processor'],[
      ['Purpose','Help people build and test database objects.','Interpret and execute a request.'],
      ['Actions','Define fields and relationships. Create forms, controls, menus and reports. Write SQL and inspect metadata.','Check syntax, names, types and rights. Choose a plan, access data and perform the requested operations.'],
      ['Visible outcome','Display results or errors so a developer can revise the statement.','Return rows, an operation result or an error to the interface.']
    ]), 'Example — The developer builds a drop-down list on the loan form. The processor executes the query that supplies the available members.');
  section('8.2 · DBMS checkpoint');
  checkpoint('dbms');
  task('timetables','Timetable change',4,'A developer uses a tool to add a RoomNumber column. A clerk then asks for RoomNo, which does not exist. Explain what the DBMS records when the column is created, why the request fails, and how the corrected request produces results.',
    ['Maintain dictionary metadata such as the field name and type.','The processor cannot resolve RoomNo against the definitions.','Choose a plan and execute the permitted corrected request.','Return the requested values to the interface.'],
    'The dictionary gains the name RoomNumber and its type. The processor cannot find RoomNo there. After correction it checks access, chooses a plan and executes the query. The interface displays the returned room numbers.');
})();
