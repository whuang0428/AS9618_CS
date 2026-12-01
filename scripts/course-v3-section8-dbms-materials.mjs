import {material,ids,table,figure,pair,panel,flow,note,check,code,workbench} from './course-v3-section8-material-helpers.mjs';
import {sqlExamples} from './course-v3-section8-dbms-data.mjs';
import {section8BridgeExamples} from './course-v3-section8-examples.mjs';
const features = [
  material('s8-dbms-tour','Features of the Library DBMS',
    '<p>The <strong>database</strong> is the stored collection of tables, records and associated definitions. The <strong>database management system (DBMS)</strong> is the software used to define, organise, retrieve, maintain and protect that data. It accepts requests, checks them and manages the resulting state.</p>' +
    table('DBMS features and their functions',['Panel','Function'],[
      ['Data','The five related tables and their current records.'],
      ['Model & schema','The logical structure, keys and declared references.'],
      ['Data dictionary','Metadata describing attributes, types, lengths and constraints.'],
      ['Integrity','Operations accepted or rejected according to declared rules.'],
      ['Users & groups','The access rights of the selected simulated user and their groups.'],
      ['Backup & recovery','A saved database state and its restoration.'],
      ['Developer & SQL','Requests, execution results and the query-processing explanation.'],
    ]) + workbench('data','default','Open the shared Library DBMS') +
    note('The examples use the same database workspace. Changing section preserves its records. An example button or the Worked example selector places SQL in the editor without executing it. Run SQL sends that statement to the DBMS and may change the database. Restore the initial data before comparing independent operations.', 'Using the Library DBMS') +
    table('Choose the control for the intended action', ['Control', 'What it does'], [
      ['Write SQL', 'Make the SQL editor editable so you can change or write a request. It does not execute that request.'],
      ['Run SQL', 'Send the current editor text to the DBMS for execution; inspect the result or error.'],
      ['Connect', 'Use the database selected in the Database list. Creating a database does not automatically connect to it.'],
      ['Select user', 'Apply the identity selected in the User list. Later requests use that identity’s access rights.'],
      ['Restore starting library', 'Replace the shared workspace with the initial library and its starting rights. Later changes and the teaching backup are removed.'],
    ]) +
    '<p><strong>Reading the supplied requests:</strong> SQL is a language for giving the DBMS written requests. Here SELECT means “show stored values”, UPDATE means “change selected values”, and ALTER TABLE means “change the table definition”. The following cards translate each request into its effect; writing the syntax is taught in 8.3. You can also use the existing forms to add a member or an attribute.</p>' +
    '<p>The operations run in a PostgreSQL engine in your browser. Simulated users demonstrate operations under different access rights. Saved progress remains in this browser on this site.</p>' +
    check('A librarian enters a new borrowing record. Identify the data being stored and describe the role of the DBMS.', 'The new Loan row is part of the database. The DBMS processes the request, checks types, keys, references and rights, and stores the row if it is valid.'),
    ['S8.05-DICTIONARY'],ids(5,1)),
  material('s8-model-schema','Data modelling and the logical schema',
    '<p><strong>Data modelling</strong> identifies the entities, attributes and relationships required by a system. A <strong>logical schema</strong> describes the conceptual design of a database independently of a particular DBMS. It specifies how the data is organised and how the entities or tables are related. This design can then be implemented using the facilities of a chosen DBMS.</p>' +
    table('Follow one required fact through the design',['Stage','Concrete result for a member’s name'],[
      ['Requirement','The librarian must store and retrieve each registered person’s name.'],
      ['Model the data','Member is the entity; MemberName is an attribute describing it.'],
      ['Specify the logical schema','Member has a MemberID key and a MemberName text attribute, with a maximum of 40 characters.'],
      ['Implement with this DBMS','Declare MemberName as VARCHAR(40). This is PostgreSQL syntax for the chosen definition.'],
      ['Store a record','MemberID 1 currently has MemberName Asha. The name value is data, not the definition.'],
    ]) +
    check('Predict which change affects the design: replace Asha’s stored name with Asha Patel, or add a new Note attribute to every member record.', 'Replacing the stored name changes a value within the existing definition. Adding Note changes the set of attributes the table permits, so the schema and its stored metadata change.') +
    figure(flow([['Identify the business requirements','A Book can have several Copies. Each Loan concerns one Member and one Copy.'],['Create the data model','Represent the entities, attributes, keys and cardinalities in an E-R diagram.'],['Define the logical schema','Specify the entities or tables, their attributes, keys and relationships independently of a particular DBMS.'],['Implement the schema','Use the chosen DBMS to create table definitions with supported data types and constraints.']]),'The logical schema is the DBMS-independent design. The SQL data types and constraint declarations below show how this design is implemented in the workbench.') +
    '<details class="s8-choice"><summary>Read the implemented definitions for three tables</summary>' + table('PostgreSQL definitions implementing part of the logical schema',['Table','Attribute definitions','Keys / relationship'],[
      ['Member','MemberID INTEGER; MemberName VARCHAR(40); SchoolEmail VARCHAR(80); TutorGroup VARCHAR(4); Active BOOLEAN','MemberID PK; SchoolEmail UNIQUE and NOT NULL'],
      ['Copy','CopyID INTEGER; BookID INTEGER; ShelfCode VARCHAR(8)','CopyID PK; BookID FK → Book.BookID'],
      ['Loan','LoanID INTEGER; MemberID INTEGER; CopyID INTEGER; BorrowDate DATE; BorrowTime TIME; Fee REAL; Returned BOOLEAN','LoanID PK; MemberID and CopyID mandatory FKs'],
    ]) + '</details>' + workbench('schema') +
    '<p>A changed member name is a data change: the definition of MemberName stays the same. Adding a new Note attribute changes the schema. The model should be checked against real events before implementation; the DBMS’s structure tools then create and inspect the chosen definitions.</p>' +
    check('Explain whether adding a valid Loan record changes the cardinality of the Member–Loan relationship.', 'The cardinality remains one-to-many because the existing relationship already permits several loans per member. A change to the business requirements may require a change to the model.'),
    ['S8.05-MODELLING','S8.05-SCHEMA'],ids(5,2,3)),
  material('s8-live-dictionary','The DBMS maintains a data dictionary',
    '<p>A <strong>data dictionary</strong> stores metadata: data describing the database’s data and structure. It can record table and attribute names, data types, lengths, required values, keys, references, validation constraints and permissions. The Member and Loan records contain the data described by this metadata.</p>' +
    '<p>Continue with MemberName. The schema defines the attribute. The data dictionary is where the DBMS records information about that implemented definition: table Member, attribute MemberName, text type and maximum length 40. Asha is stored in a Member record, not as the dictionary’s definition of the field.</p>' +
    table('Metadata and stored data',['Observation','Classification','Example'],[
      ['MemberName is VARCHAR(40)','Metadata','The column accepts text of up to 40 characters.'],
      ['MemberName contains Asha','Data','Asha is a value in a particular record.'],
      ['Loan.MemberID references Member.MemberID','Metadata','A relationship the DBMS must check.'],
      ['Loan 201 belongs to MemberID 1','Data','Data about one borrowing event.'],
    ]) +
    figure(flow([['Inspect first','Open Data dictionary and locate MemberName: its maximum length is 40. Check whether Note already exists.'],['Add one attribute if absent','In Model & schema, expand “Table designer: add an attribute”. Select Member, use name Note and type VARCHAR(80), then Add attribute. Use Administrator.'],['Inspect the dictionary again','Find the new Note row: text with maximum length 80; NULL is allowed.'],['Inspect the records','The same Member records remain. Their new Note fields have no supplied value, represented by NULL.']]),'The form sends the following SQL request. You can use the form before learning to write SQL yourself; perform the addition once, not once by each route.') +
    workbench('schema','dictionary-add-note','Open the table designer') + code(sqlExamples['dictionary-add-note'].sql) +
    '<p>Read the statement as: “alter the Member definition by adding a Note text field of up to 80 characters”. The DBMS adds the field definition and maintains its dictionary entry. Updating a Note value later changes a record, not the column definition.</p>' + workbench('dictionary','dictionary-add-note','Inspect the data dictionary') +
    note('The DBMS updates the metadata when the table definition changes. The dictionary view displays this metadata. If Note already exists, a second attempt to add the same column is rejected.', 'Maintaining the data dictionary') +
    check('Explain how the DBMS uses the data dictionary when processing a request for MemberName.', 'It can check that MemberName exists in the named table, determine its type and associated constraints, and use the stored structure information while planning and executing the request.'),
    ['S8.05-DICTIONARY'],ids(5,1)),
  material('s8-dbms-integrity','Maintaining data integrity',
    table('Constraints used to maintain data integrity',['Constraint','Library rule','Rejected example'],[
      ['Data type / size','CardCode is CHARACTER(6)','A seven-character card code.'],
      ['PRIMARY KEY','Every MemberID is unique and present','A second member with MemberID 1.'],
      ['UNIQUE and NOT NULL','Each member has a unique, present SchoolEmail','A duplicate email or missing email.'],
      ['FOREIGN KEY','Every Loan member exists','MemberID 99 when no such Member exists.'],
      ['CHECK','Fee must be zero or positive','A fee of −2.'],
    ]) +
    '<p><strong>Data integrity</strong> concerns maintaining the validity and consistency of stored data. The DBMS checks declared constraints when changes are attempted. If a statement violates a constraint, the DBMS rejects that statement and its changes are not applied.</p>' +
    '<p>Predict the rejection before opening each example. Opening loads the supplied request into Developer &amp; SQL; select <strong>Run SQL</strong> to attempt it. Read the error, then inspect Data to confirm that the rejected record was not added. Integrity shows the declared rules.</p>' +
    workbench('sql','integrity-duplicate','Load the duplicate-key example') + workbench('sql','integrity-orphan','Load the invalid-reference example') +
    note('A value can satisfy a constraint and still be incorrect. For example, an existing MemberID may identify the wrong borrower. Verification is needed to check that entered data matches its source.', 'Constraints and accuracy') +
    check('Explain why an insertion referring to MemberID 99 is still rejected when the user has permission to insert records.', 'Permission allows the user to attempt the insertion, but MemberID 99 does not exist in Member. The foreign-key constraint rejects the invalid reference.'),
    ['S8.05-INTEGRITY'],ids(5,4)),
  material('s8-dbms-rights','Access rights for individuals and groups',
    '<p><strong>Access rights</strong> specify which operations a user may perform on which database objects. Assigning rights to a group makes it easier to manage people who need the same access. An individual can also receive a direct grant without giving that right to every member of their group.</p>' +
    table('Users, groups and initial access rights',['User','Group / role','Initial rights'],[
      ['Student','library_readers','Read the library tables; cannot insert, update or delete.'],
      ['Librarian','library_writers','Read and maintain library records.'],
      ['Administrator','Database owner','Manage definitions, roles, grants and the database.'],
    ]) +
    figure(flow([['Choose Student','The selected identity inherits SELECT from library_readers.'],['Execute a SELECT statement','The request to list members is permitted.'],['Execute an UPDATE statement','The DBMS denies the request to update loan 203.'],['Choose Librarian','The same valid update succeeds through the writer group’s rights.']]),'Only the selected identity changes; the request and data constraints can remain identical.') +
    '<p>In plain English the two supplied requests are “show the member identifiers and names” and “record that loan 203 was returned”. First predict whether the selected user may make that request. SQL spelling is not the variable being tested here.</p>' +
    workbench('users','security-read','Inspect users, groups and rights') + workbench('sql','security-write','Compare the same update under two users') +
    '<p>To compare a direct grant with an inherited group right, use the same UPDATE request each time:</p><ol><li><strong>Grant directly.</strong> Select Administrator and apply an UPDATE grant on Loan to student_user in the access-rights form. Select Student and try the update.</li><li><strong>Revoke the direct grant.</strong> Return to Administrator and revoke that same grant. Select Student and try again: the initial library_readers group has no UPDATE right.</li><li><strong>Grant to the group.</strong> As Administrator, grant UPDATE on Loan to library_readers. Select Student and repeat the update: the right is now inherited from the group.</li></ol><p>Use Select user after each identity change. Access rights should permit the operations required by each user’s role.</p>' +
    check('Explain one advantage of assigning SELECT access to a group of users.', 'Adding a user to the group gives the common access without repeating each grant. Changing the group’s rights updates the shared policy. A direct individual grant can provide additional access for a particular user.'),
    ['S8.05-SECURITY'],ids(5,5)),
  material('s8-dbms-backup','Backup and recovery procedures',
    '<p>A <strong>backup</strong> is a saved copy used to recover the database after loss, damage or an unwanted change. A backup procedure specifies the data to copy, the backup schedule, the storage location, access rights and the method used to test restoration.</p>' +
    table('Database state during backup and recovery',['Moment','Action','Loan 203'],[
      ['T0','Start from the teaching data','Returned FALSE; Fee 6'],
      ['T1','Create a backup','Backup contains FALSE and 6'],
      ['T2','Record the return and waive the fee','Current data becomes TRUE and 0'],
      ['T3','Restore the T1 backup','Current data returns to FALSE and 6'],
    ]) +
    '<ol><li><strong>Inspect the starting state.</strong> Use Administrator. In Data, check loan 203 is Returned FALSE with Fee 6; restore the starting library first if needed.</li><li><strong>Save the earlier state.</strong> In Backup &amp; recovery, select Create backup.</li><li><strong>Make the later change.</strong> Select Change Loan 203 after backup. This opens its SQL in Developer &amp; SQL; select Run SQL, then inspect loan 203 in Data: TRUE and 0.</li><li><strong>Recover and compare.</strong> Return to Backup &amp; recovery, select Restore teaching backup and confirm the restoration. In Data, loan 203 is FALSE with Fee 6 again.</li></ol>' +
    workbench('backup','backup-change','Open the backup and restore exercise') +
    '<p>Check the date and time of the backup before restoring it. This operation replaces the current database with its earlier state, so changes after that point are lost from the restored state. The workbench backup includes the schema, records and roles. Its separate automatic progress save helps you continue across pages; it is not a substitute for an independent recovery copy.</p>' +
    table('Requirements of a backup procedure',['Decision','Purpose'],[
      ['Schedule backups according to acceptable data loss','More recent copies reduce the amount of work lost after a failure.'],
      ['Keep protected copies away from the original failure location','A fault or theft affecting the original should not destroy every copy.'],
      ['Restrict access and protect stored copies','Backups contain data that still requires access control.'],
      ['Retain suitable earlier versions','A newly discovered problem may already exist in the latest copy.'],
      ['Test restoration','Verify that the database can be restored from the backup.'],
    ]) +
    note('The demonstration backup is stored in the browser workspace. An operational backup procedure should use independent storage and test restoration. Recovering changes made after a backup requires an additional recovery source, such as a transaction log.', 'Scope of the backup demonstration') +
    check('A backup is made at 09:00 and a failure occurs at 11:00. Describe the data recovered when only the 09:00 backup is restored.', 'The database is restored to the state recorded in the 09:00 backup. Changes made between 09:00 and 11:00 are not recovered from that backup.'),
    ['S8.05-BACKUP'],ids(5,6)),
];
const interfaces = [
  material('s8-developer-interface','Use and purpose of the developer interface',
    figure(pair(panel('Developer interface','<p>Tools for defining and editing database objects, writing and testing queries, and constructing forms or reports that applications and users will use.</p>'),panel('Application / user task','<p>A librarian uses a prepared return-loan operation or a report of outstanding loans without designing the underlying table each time.</p>')),'The interface is how a developer issues and organises requests. The query processor is the DBMS component that carries them out.') +
    '<p>The table and schema views, SQL editor, example controls and result viewer provide a simplified developer interface in this simulation. A developer can test a statement, inspect an error, correct it and verify the result. A DBMS may also provide tools for designing forms and reports.</p>' +
    table('Developer interface facilities',['Task','Interface facility','Outcome'],[
      ['Define Member and its key','Table-definition editor or SQL editor','The DBMS creates a table definition.'],
      ['Find outstanding loans','Query editor and result grid','Test which records the request returns.'],
      ['Create a form for recording a return','Develop a form or prepared operation','Users supply the relevant loan and request the update.'],
      ['Present a weekly total','Report designer or saved query','Format retrieved summaries for the intended audience.'],
    ]) + workbench('sql','select','Inspect the developer workspace') +
    '<p>Locate the parts on screen: the SQL editor is where the request is written; Run SQL sends it to the DBMS; the result grid below displays the returned records. The editor and grid are interface facilities. The query processor performs the checking and execution behind them.</p>' +
    check('Identify the component that provides the query editor and the component that processes the SQL statement.', 'The developer interface provides the editor and execution control. The query processor within the DBMS checks, plans and executes the request and returns its outcome.'),
    ['S8.06-DEVELOPER'],ids(6,1)),
  material('s8-query-processor','Use and purpose of the query processor',
    '<p>Request: “Show each member’s identifier and name, in identifier order.” The statement below expresses that request. Follow the actual names and records through the processor.</p>' + code(sqlExamples.select.sql) +
    table('Trace this request on the initial library',['Processor step','What happens in this example'],[
      ['Check the written request','Recognise SELECT … FROM … ORDER BY as a valid statement structure.'],
      ['Resolve the names','Use metadata to find table Member and its MemberID and MemberName attributes. Check that the selected user may read them.'],
      ['Choose how to obtain the result','Choose a way to read Member and deliver its records in MemberID order. A scan followed by sorting is one possible plan; the engine may choose another valid plan.'],
      ['Read and select values','The four records supply (1, Asha), (2, Ben), (3, Chen), (4, Dara). TutorGroup and Active are not requested output fields.'],
      ['Return the result','Send the two-column result to the interface. The stored Member records remain unchanged.'],
    ]) +
    table('Expected result on the initial data',['MemberID','MemberName'],[[1,'Asha'],[2,'Ben'],[3,'Chen'],[4,'Dara']]) +
    '<details class="s8-choice"><summary>Connect this trace to the general definition</summary>' +
    figure(flow([['Receive and check the statement','Check the syntax and resolve the names of tables and attributes using metadata; check the user’s access rights.'],['Generate an execution plan','Select a method for accessing and combining the required records, using available indexes where appropriate.'],['Execute','Read matching data, perform the requested operations and enforce applicable rules.'],['Return the outcome','Send the result records or a meaningful error back to the interface.']]),'The diagram summarises the main functions of a query processor. The displayed execution plan is produced by the database engine.') +
    '<p>The <strong>query processor</strong> interprets a query, checks it against the database definitions and access rights, determines an execution plan and executes the query. The execution plan may use an index to locate the required records.</p></details>' + workbench('sql','select','Inspect SQL and a real execution plan') +
    '<details class="s8-choice"><summary>Read common labels in the real execution plan</summary>' + table('Translate a plan label into an action',['Label if present','Meaning'],[
      ['Seq Scan on member','Read the Member table records in sequence.'],
      ['Index Scan','Use the named index to help locate records.'],
      ['Sort','Arrange the intermediate rows in the requested order.'],
      ['estimated rows','The engine’s planning estimate, not a measured count of completed output rows.'],
    ]) + '<p>The exact plan depends on the data, indexes and engine. EXPLAIN displays the selected plan without running this SELECT. The presence of an index does not force the DBMS to use it.</p><p><strong>Optional plan-reading task:</strong> open the SELECT above in Developer &amp; SQL, select Explain query plan and describe one displayed step using the glossary above. State whether its row estimate is a measured result.</p></details>' +
    code(section8BridgeExamples.misspelledField) +
    check('Predict where this second request stops: SELECT MemberNmae FROM Member. Is it an empty result because nobody has a name?', 'It stops when resolving the field name: MemberNmae is misspelled and is not in the table definition. This is an error, not a successful result with zero records. Correct it to MemberName; the stored names have not changed.') +
    '<p>To try the error, choose Write SQL, enter the short statement above and run it. Then correct the spelling and compare the result. These SELECT requests do not change stored data.</p>',
    ['S8.06-PROCESSOR'],ids(6,2)),
];
export const section8DbmsMaterials = {'8.2.1':features,'8.2.2':interfaces};
