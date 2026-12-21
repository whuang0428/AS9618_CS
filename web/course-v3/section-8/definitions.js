(() => {
  'use strict';
  const {section,page,demo,summary,task,lead,prompt,table,pairs,split,caption,at,read,lab,load,code,sql} = S8;
  section('8.3 · SQL and database definitions');
  page('languages','Structured Query Language (SQL)',
    lead('The librarian asks for space to store a note. Then she records “Email first” for Asha. The DBMS uses SQL, the industry standard for both jobs.')+
    pairs(['Which job?','Which part of SQL?'],[
      ['Create or change structure','Data Definition Language (DDL) defines the database and tables. Add Note to the definition of Member.'],
      ['Query or maintain data','Data Manipulation Language (DML) retrieves, adds, edits or removes rows. Set the Note value for member 1.']
    ])+code("ALTER TABLE Member ADD Note VARCHAR(80);\nUPDATE Member SET Note = 'Email first' WHERE MemberID = 1;"),
    'Read the first line as “add a field” and the second as “change a stored value”. A semicolon ends each statement.');
  demo('interpret','Reading a given SQL statement',
    lead('Use the starting Member rows. Asha and Ben are in 8A. Chen and Dara are in 8B. The earlier index exercise did not move Ben here.'),3,
    n=>({html:code("SELECT MemberName\nFROM Member\nWHERE TutorGroup = '8A';")+
      pairs(['Question','Interpretation'],[
        ['What comes out?',at(n,1,'SELECT asks for the MemberName column only.')],
        ['Where from?',at(n,2,'FROM uses the Member table.')],
        ['Which rows?',at(n,3,'WHERE requires the text 8A. Asha and Ben qualify.')]
      ]),note:n===3?'Quotes mark a text value. If Ben moved to 8B, whose name would disappear?':'State the output field, source and condition.'}));
  summary('language-summary','SQL, DDL and DML compared',
    table(['Class','Purpose','Statements'],[
      ['DDL','Create or change the structure.','CREATE DATABASE, CREATE TABLE, ALTER TABLE.'],
      ['DML · read','Query stored values.','SELECT … FROM returns the requested result.'],
      ['DML · write','Maintain records within a definition.','INSERT INTO adds rows. UPDATE changes values. DELETE FROM removes rows.']
    ]),'SQL is the industry standard language for both. Interpret the action, object, affected fields or rows and outcome. A form can send SQL on the user’s behalf.');
  task('queue','A theatre system',3,'A theatre first adds a SeatCode field to every Ticket. It then reads the currently unsold tickets. State the standard language used by the DBMS and classify each request, giving the reason.',
    ['Structured Query Language (SQL).','DDL changes the table definition.','DML queries stored rows.'],
    'The DBMS uses Structured Query Language. Adding SeatCode is DDL because it changes the definition. Reading unsold tickets is DML because it queries the records.');
  page('create-database','CREATE DATABASE and Connect',
    lead('Build a second library without replacing schoollibrary. Select Administrator and press Select user. Check first whether librarybuild already exists.')+
    code(sql['create-database'])+
    pairs(['After this action','Check the database name'],[
      ['Run SQL once','The new database exists. The current connection still points to schoollibrary.'],
      ['Choose librarybuild','Press Connect to switch to the new database. Check the connected name.'],
      ['Inspect Model &amp; schema','A new librarybuild has no user tables or member rows yet. If it already has tables, inspect them before continuing.']
    ])+load('create-database','Load CREATE DATABASE'),
    'PostgreSQL displays unquoted names in lower case. Keep Administrator for the new database. The original table grants apply to schoollibrary.');
  page('types','SQL data types · read the requirement',
    lead('A type tells the DBMS what kind of value a field stores. Choose by its meaning and permitted values.')+
    table(['Requirement','Type','Example and reason'],[
      ['One letter','CHARACTER','Y is one character. CHARACTER(6) fixes the width at six.'],
      ['Variable text','VARCHAR(40)','Asha uses four characters. Up to 40 are allowed.'],
      ['Yes or no','BOOLEAN','Returned holds TRUE or FALSE.'],
      ['Whole number','INTEGER','A count of 3 copies has no fractional part.'],
      ['Fractional number','REAL','A measurement of 2.75 may be approximate.'],
      ['Calendar date','DATE','2027-11-01 is a day on the calendar.'],
      ['Time of day','TIME','09:15:00 records the borrowing time.']
    ],'compact'));
  page('codes','Identifiers and leading zeros',
    lead('A card arrives with 0042 printed on it. An ID can be made of digits without representing a quantity.')+
    table(['Stored as','Reading it back','Does the meaning survive?'],[
      ['INTEGER','42','Good for a count, but the original spelling has gone.'],
      ['CHARACTER(4)',"'0042'",'Four-character code, including both zeros.'],
      ['VARCHAR(8)',"'0042'",'Text up to eight characters, including any leading zeros.']
    ])+prompt('Which type would you choose if a future code might be A0427?'),
    'Use text of sufficient length. Use numeric fields for amounts to calculate with. Keep SQL numbers free of currency symbols.');
  demo('create-table','CREATE TABLE and PRIMARY KEY',
    lead('Paper only. Keep librarybuild empty. Turn “each reader has a unique number and a name up to 40 characters” into one empty table.'),3,
    n=>({html:code(['CREATE TABLE ExampleMember (','  MemberID INTEGER,','  MemberName VARCHAR(40),','  PRIMARY KEY (MemberID)'].slice(0,n+1).join('\n')+(n===3?'\n);':'\n  …'))+
      prompt(['Name the table. What must be stored for each reader?','MemberID is a whole number. Use a comma before the next definition.',
        'MemberName is text. Which field identifies exactly one record?',
        'Declare the key once. Alternatively, write MemberID INTEGER PRIMARY KEY inline. Close the parentheses. Two columns, zero records.'][n])}));
  page('references','FOREIGN KEY and REFERENCES',
    lead('On paper only, assume ExampleMember exists. Each loan needs its own number and a member. Keep librarybuild empty.')+
    code('CREATE TABLE ExampleLoan (\n  LoanID INTEGER,\n  MemberID INTEGER NOT NULL,\n  PRIMARY KEY (LoanID),\n  FOREIGN KEY (MemberID) REFERENCES ExampleMember(MemberID)\n);')+
    prompt('Point to the child field, then the target table and field. Can MemberID occur in two loans?'),
    'Yes. Only LoanID must be unique here. The child MemberID must match its parent and cannot be missing.');
  const definitions = sql['create-tables'].trim().split(/;\s*/).filter(Boolean);
  page('member-definition','CREATE TABLE · Member and MemberCard',
    lead('Return to the five library tables. Read the definitions before running the build scripts. UNIQUE and NOT NULL make SchoolEmail a candidate key.')+
    split(code(definitions[0]+';'),code(definitions[1]+';'))+
    prompt('Why can the same MemberID appear only once in MemberCard?'),
    'MemberCard.MemberID is both PK and FK. Inline REFERENCES specifies the FK target.');
  page('copy-definition','CREATE TABLE · Book and Copy',
    lead('Create the referenced table first. Read the two definitions as one rule about a title and the objects on a shelf.')+
    split(code(definitions[2]+';'),code(definitions[3]+';'))+
    prompt('Could copies 101 and 102 both contain BookID 1? Which declaration would you inspect?'),
    'CopyID is unique. BookID need only be present and match a Book. The design therefore allows several copies of one title.');
  page('loan-definition','CREATE TABLE · Loan',
    split(code(definitions[4]+';'),
      '<p>Read both REFERENCES clauses. A loan must point to an existing member and copy.</p><p>The CHECK requires a non-negative fee. A zero fee is valid. A missing fee fails NOT NULL.</p><p>LoanID identifies the event even if a borrower later takes the same copy again.</p>')+
    read(46,'s8-complete-table-definitions','Read the five definitions together'));
  demo('build','LibraryBuild · definitions and records',
    lead('Paper prediction for an empty librarybuild. Run each supplied script once in order. Check the connected name before Run SQL.'),2,
    n=>({html:table(['Script completed','User tables','Members','Loans'],[
      ['None',0,0,0],['Five definitions',at(n,1,5),at(n,1,0),at(n,1,0)],['Starter records',at(n,2,5),at(n,2,4),at(n,2,5)]
    ])+'<p><b>Connected to librarybuild?</b> Definitions require 0 tables. Starter records require 5 empty tables. Stop if the counts differ.</p>'+load('create-tables','1 · Load the definitions')+load('insert-fixture','2 · Load the records')+lab('data','Check Loan','','loan'),
      note:['CREATE TABLE defines the permitted fields. Predict the number of rows.','Now use INSERT INTO to add the records. Load the second example only after the first finishes.',
        'MemberCard has 4 rows, Book has 3 and Copy has 4. Repeating the insert would reuse primary keys.'][n]}));
  page('alter','ALTER TABLE · add a column',
    lead('A new field changes the definition of an existing table. Check for Note first. Use librarybuild if schoollibrary already has this column.')+
    code(sql['alter-column'])+
    table(['Member','Columns','Rows','Note for member 1'],[
      ['Before',5,4,'No such column'],['After',6,4,'NULL until a value is supplied']
    ])+load('alter-column','Load ALTER TABLE')+lab('dictionary','Check Note'),
    'No extra member is inserted. With an empty table the same statement leaves zero rows. UPDATE cannot create the missing column.');
  page('alter-pk','ALTER TABLE · add a primary key',
    lead('Use an extra practice table. The first statement creates two columns. The second adds a rule to the existing GroupID field.')+
    code('CREATE TABLE ReadingGroup (\n  GroupID INTEGER, GroupName VARCHAR(40)\n);\nALTER TABLE ReadingGroup ADD PRIMARY KEY (GroupID);')+
    prompt('If this table already contained two rows with GroupID 7, could the second statement succeed?')+
    load('add-primary-key','Load both statements'),
    'Existing values must also satisfy the new rule. Duplicates or missing values prevent creation of the primary key.');
  page('alter-fk','ALTER TABLE · add a foreign key',
    lead('ReadingGroupMember already contains both columns after CREATE. Add the link to Member, using the existing MemberID field.')+
    code('CREATE TABLE ReadingGroupMember (\n  GroupID INTEGER, MemberID INTEGER,\n  PRIMARY KEY (GroupID, MemberID)\n);\nALTER TABLE ReadingGroupMember\n  ADD FOREIGN KEY (MemberID) REFERENCES Member(MemberID);')+
    load('add-foreign-key','Load both statements')+
    prompt('Which second link would complete the design?'),
    'For the other link write ALTER TABLE ReadingGroupMember ADD FOREIGN KEY (GroupID) REFERENCES ReadingGroup(GroupID).');
  summary('types-summary','SQL data types compared',
    pairs(['Choose','When the field must hold'],[
      ['CHARACTER / VARCHAR(n)','Fixed-width text / variable text up to n characters. Protect leading zeros in codes.'],
      ['BOOLEAN','One of two logical values, TRUE or FALSE.'],
      ['INTEGER / REAL','Whole numbers / numbers that may have a fractional part. REAL can be approximate.'],
      ['DATE / TIME','A calendar date / a time of day. Use separate fields when both are required.']
    ]),'Fit the permitted length. NOT NULL requires a value. For money, DECIMAL(8,2) holds up to eight digits with two after the decimal point.');
  summary('ddl-summary','DDL · write or change a definition',
    pairs(['Task','SQL pattern'],[
      ['New database','CREATE DATABASE ArchiveDB;'],
      ['Empty table','CREATE TABLE Shelf (ShelfID INTEGER, Label VARCHAR(20), PRIMARY KEY (ShelfID));'],
      ['New column','ALTER TABLE Shelf ADD RoomID INTEGER;'],
      ['Key on existing field','ALTER TABLE Room ADD PRIMARY KEY (RoomID);'],
      ['Reference to that key','ALTER TABLE Shelf ADD FOREIGN KEY (RoomID) REFERENCES Room(RoomID);']
    ]),'Assume Room already has a unique, non-missing RoomID field. Separate definitions with commas. Match the type of each FK to its parent key.');
  task('lab-build','An observatory log',6,'Create database SkyLog. In it define Reading with Code (exactly four characters such as 0017), TakenOn (calendar date), AtTime (time of day) and Depth (fractional measurement). Then make Code the primary key using a separate statement.',
    ['CREATE DATABASE SkyLog.','Name the table and use paired parentheses and commas.','Fixed-width text for Code.','DATE and TIME for the two time fields.','REAL for Depth.','Add the PK to the existing field using ALTER TABLE.'],
    code('CREATE DATABASE SkyLog;')+'After connecting to SkyLog'+code('CREATE TABLE Reading (\n  Code CHARACTER(4), TakenOn DATE,\n  AtTime TIME, Depth REAL\n);\nALTER TABLE Reading ADD PRIMARY KEY (Code);'));
})();
