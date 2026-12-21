// The QP and MS clips are local originals. Page numbers and hashes are in papers/sources.json.
(() => {
  'use strict';
  const checkpoints = {
    concepts: ['E056', 'E8D01', 'E065A', 'E058', 'E8N01'],
    dbms: ['E8N02', 'E059', 'E060', 'E065D'],
    sql: ['E061B', 'E061C', 'E065C', 'E062', 'E063', 'E8N03', 'E8N04'],
    extensions: ['E057', 'E8D02', 'E065B', 'E8N05']
  };
  const papers = {};
  // Later parts sometimes reuse the same setting, even at a different checkpoint.
  const returningCases = {
    E060: 'E8D01', E065D: 'E065A', E061C: 'E061B', E065C: 'E065A', E8N03: 'E8N01',
    E8N04: 'E8N02', E057: 'E059', E8D02: 'E8N01', E065B: 'E065A'
  };
  const recall = 'Knowledge recall';
  const transfer = 'Transfer';
  function paper(id, title, reference, marks, kind, pages, scheme, question, points, sample) {
    const extension = checkpoints.extensions.includes(id);
    const stem = (/^E0\d\d$/.test(id) ? '' : 's8-') + id.toLowerCase();
    const figures = (list, type, label) => list.map((page, i) => ({
      src: 'papers/' + stem + '-' + type + '-' + (i + 1) + '.png',
      alt: title + ' · ' + label + ' · page ' + page + ' · extract ' + (i + 1)
    }));
    const pageNumbers = [...new Set(pages)];
    const source = '9618/' + reference + ' · QP ' + (pageNumbers.length === 1 ? 'p' : 'pp') +
      pageNumbers.join(', ') + ' · MS p' + scheme;
    const revisits = returningCases[id];
    papers[id] = {title, source, marks, extension, revisits,
      kind: (extension ? 'Extension · ' : '') + kind + (revisits ? ' · Case revisited' : ''),
      question, points, sample, images: figures(pages, 'qp', 'Original question'),
      markImages: figures([scheme], 'ms', 'Official mark scheme')};
  }

  const p = text => '<p>' + text + '</p>';
  const split = (left, right) => '<div class="paper-split"><div>' + left + '</div><div>' + right + '</div></div>';
  const schema = (...rows) => '<div class="paper-schema">' +
    rows.map(row => '<div>' + row.replace(/\*([A-Za-z0-9_]+)/g, '<u>$1</u>') + '</div>').join('') + '</div>';
  function table(headers, rows, label, style = '') {
    return '<div class="paper-data ' + style + '" role="region" tabindex="0" aria-label="' + label + '">' +
      '<table><thead><tr>' + headers.map(name => '<th scope="col">' + name + '</th>').join('') +
      '</tr></thead><tbody>' + rows.map(row =>
        '<tr>' + row.map(cell => '<td>' + cell + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
  }
  const sql = text => '<pre class="paper-sql">' + text.replaceAll('<', '&lt;') + '</pre>';

  const shipping = p('4. A relational database, SHIPPING, stores data about the ships in a company and the containers that are carried on the ships.') +
    p('The database has the following tables:') + schema(
      'CONTAINER(*ContainerID, Type, Weight, OwnerName, ShipID)',
      'SHIP(*ShipID, Type, Capacity, ShipName)');
  const reviews = p('5. A company creates a relational database to store data about its customers.') +
    p('The database, REVIEWS, stores data about the customers, products, complaints and staff.') +
    p('The database has four tables:') + schema(
      'CUSTOMER(*CustomerID, CustomerFirstName, CustomerLastName, CustomerEmail)',
      'PRODUCT(*ProductID, ProductName, ProductDetail, Price, Rating)',
      'COMPLAINT(*ComplaintID, ProductID, CustomerID, ComplaintDetails, StaffID)',
      'STAFF(*StaffID, StaffFirstName, StaffLastName, Department, RemoteWorker)');
  const placements = p('2. A relational database, WORKEXPERIENCE, stores data about students and the companies where they complete work experience.') +
    p('Students can complete multiple work experience placements but can only complete one placement at a time.') +
    p('Students can complete more than one placement at the same company.') + p('Part of the database is shown:') +
    schema('STUDENT(*StudentID, FirstName, TelephoneNumber, UniversityName)',
      'PLACEMENT(*PlacementID, StudentID, CompanyID, StartDate, EndDate, Complete)',
      'COMPANY(*CompanyID, CompanyName, MaxStudentsPerPlacement)');
  const lessons = p('2. A horse riding school uses a database, Lessons, to store data about lesson bookings.') +
    p('This database is created and managed using a Database Management System (DBMS).');
  const quizzes = p('6. A company is developing a website that will allow users to create an account and then play a quiz every day. The data about the users and the quizzes are stored in a database.') +
    p('A user must select a unique username and enter a valid email address to create an account. All users must be over the age of 16. A new quiz is given to the users every day. Each quiz is stored in its own text file.') +
    p('The database stores the filename of each quiz and the date it can be played. The user gets a score for each quiz they complete, which is stored in the database. The scores are used to give each user a rating, for example Gold.');
  const records = p('4. An assessment board wants to store the marks students achieved in exams in a database named RECORDS.') +
    p('Part of the database design includes these two tables:') +
    schema('EXAM(*ExamID, Subject, Level, TotalMarks)', 'EXAM_QUESTION(*ExamQuestionID, ExamID, QuestionNumber, Question, MaxMark)');

  // The four boxes retain their positions from the question. Three branches meet the many side.
  function diagram(answer) {
    const label = answer ? 'CUSTOMER, PRODUCT and STAFF each have a one-to-many relationship with COMPLAINT.' :
      'Unconnected boxes. CUSTOMER and PRODUCT above COMPLAINT and STAFF.';
    const links = answer ? '<g class="paper-relationships" stroke-width="2.6" fill="none">' +
      '<path d="M84 60V171 M72 171L84 151L96 171"/>' +
      '<path d="M352 60V111H134V171 M122 171L134 151L146 171"/>' +
      '<path d="M274 200H162 M162 188L182 200L162 212"/></g>' : '';
    return '<svg class="paper-er" viewBox="0 0 436 231" role="img" aria-label="' + label + '">' +
      [['CUSTOMER', 6, 2], ['PRODUCT', 274, 2], ['COMPLAINT', 6, 171], ['STAFF', 274, 171]].map(([name, x, y]) =>
        '<g transform="translate(' + x + ' ' + y + ')"><rect width="156" height="58"/>' +
        '<text x="78" y="35" text-anchor="middle">' + name + '</text></g>').join('') + links + '</svg>';
  }

  paper('E056', 'A repair company’s records', '12 · Oct/Nov 2024 · Q6(a)', 3, recall, [8], 7,
    p('6. A company uses a relational database to store data about its customers, employees and the individual repair jobs that customers have booked.') +
    p('(a) Explain the benefits of using a relational database instead of a file-based approach. [3]'),
    ['One mark per point, up to three. Storing a shared fact once reduces redundancy. All jobs can then retrieve the same value, keeping data consistent.',
     'Program–data independence can protect programs from storage changes. Complex queries are easier to run.',
     'Views can limit the data each user sees. Record locking allows concurrent access while protecting records being edited.'],
    'The company stores each customer’s address once. This reduces redundancy across repair jobs. When the address changes, all jobs refer to the same updated address, so the data stays consistent.');

  paper('E8D01', 'Ships and containers', '12 · Oct/Nov 2025 · Q4(a)', 2, transfer, [6], 6,
    shipping + p('(a) Describe the relationship between the two tables. Refer to the primary and foreign keys in your answer. [2]'),
    ['Identify the direction. One ship can carry many containers. [1]',
     'Name ShipID in both tables and give each role. It is the primary key in SHIP and the foreign key in CONTAINER. [1]'],
    'The relationship from SHIP to CONTAINER is one-to-many. The foreign key ShipID in CONTAINER references the primary key ShipID in SHIP.');

  paper('E065A', 'The REVIEWS diagram', '13 · Oct/Nov 2025 · Q5(a)', 3, transfer, [6], 8,
    split(reviews, p('(a) Complete the entity-relationship (E-R) diagram for the database REVIEWS. [3]') + diagram(false)),
    ['One mark per correct relationship, up to three. Place the three branches at the COMPLAINT end of each line.',
     'One customer can make many complaints. One product can appear in many complaints.',
     'One staff member can handle many complaints. Each complaint has just one StaffID.'],
    diagram(true));

  paper('E058', 'The BATCH table', '13 · Oct/Nov 2024 · Q4(c)(ii)', 4, transfer, [5, 6, 7], 5,
    split(p('4. A company makes ice cream and sells it to shops.') +
      p('The ice cream is made in batches: a large quantity of one type and flavour of ice cream that is then split into smaller quantities for sale.') +
      p('The company’s owner has designed a relational database, ICECREAM, to store data about their ice cream and customers.') +
      p('Some of the tables in the database are given. The database is <strong>not</strong> normalised.') +
      schema('BATCH(*BatchID, Type, Flavour, Size, SellingPrice, EndDate)',
        'CUSTOMER(*CustomerID, CompanyName, EmailAddress, TelephoneNumber)',
        'SALE(*SaleID, BatchID, CustomerID, Quantity, Date)'),
      p('(c) Sample data for the table BATCH is given:') +
      table(['BatchID', 'Type', 'Flavour', 'Size', 'SellingPrice', 'EndDate'], [
        ['KlV12', 'Plain', 'Vanilla', '1', '2.20', '12/12/2024'],
        ['RlC14', 'Plain', 'Chocolate', '0.5', '1.80', '12/12/2024'],
        ['TYL1', 'Non-dairy', 'Lemon', '0.5', '2.10', '01/02/2025'],
        ['FYV2', 'Non-dairy', 'Vanilla', '0.25', '1.50', '02/02/2025'],
        ['BIV13', 'Plain', 'Vanilla', '1', '2.20', '02/02/2024']
      ], 'BATCH sample data') +
      p('(ii) The table BATCH is <strong>not</strong> normalised. Normalise the database table BATCH. Write the table definitions for your new tables. Identify any primary and foreign keys in your tables.') +
      p('Do <strong>not</strong> change or include the tables CUSTOMER and SALE. [4]')),
    ['Give the new ice cream table an appropriate name. [1]',
     'Assume one current price for each combination of Type, Flavour and Size. Two matching prices alone cannot prove this. Store all four fields, including SellingPrice, together. [1]',
     'Choose a suitable primary key for the new table. [1]',
     'Identify the foreign key in BATCH that references this primary key. Keep EndDate with its batch. [1]'],
    schema('ICE_CREAM(*IceCreamID, Type, Flavour, Size, SellingPrice)', 'BATCH(*BatchID, IceCreamID, EndDate)') +
    p('The underlined fields are primary keys. BATCH.IceCreamID is a foreign key referencing ICE_CREAM.IceCreamID.'));

  paper('E8N01', 'Work experience placements', '11 · Oct/Nov 2025 · Q2(b)', 2, recall, [4, 4], 5,
    placements + p('(b) Explain why the database WORKEXPERIENCE is in Third Normal Form (3NF). [2]'),
    ['One mark for no repeating groups. Each placement has its own record.',
     'The scheme groups “no partial”, “no non-key” and “no transitive” dependencies as alternatives for a single mark.',
     'It also accepts no direct many-to-many relationships. That observation alone cannot prove 3NF. Maximum two marks.'],
    'There are no repeating groups because each placement has its own row. The non-key fields depend on the whole key in their table, with no transitive dependencies. For example, CompanyName depends on CompanyID and is stored in COMPANY.');

  paper('E8N02', 'DBMS features and tools', '12 · May/June 2023 · Q2(a)', 4, recall, [5], 4,
    lessons + p('(a) The table contains names and descriptions of DBMS features and tools. Complete the table by writing down the missing names and descriptions. [4]') +
    table(['Name', 'Description'], [
      ['Data dictionary', '1. …'], ['Query processor', '2. …'],
      ['3. …', 'A model of a database that is not specific to one DBMS.'],
      ['4. …', 'A software tool that allows the user to create items such as tables, forms and reports.']
    ], 'DBMS features and tools', 'paper-fill'),
    ['One mark for each correct description or name.',
     '1. A data dictionary stores metadata about the database structure.',
     '2. The query processor executes SQL queries, or finds and returns results that match the user’s criteria.',
     '3. The DBMS-independent model is the logical schema. 4. The tool used to build forms and reports is the developer interface.'],
    '1. Stores metadata such as field names and data types.\n2. Processes and executes queries written in SQL.\n3. Logical schema\n4. Developer interface');

  paper('E059', 'Setting up a quiz website', '11 · May/June 2024 · Q6(b)', 4, recall, [13, 13], 7,
    quizzes + p('(b) The company is using a Database Management System (DBMS) to set up the database.') +
    p('Describe what is meant by the following DBMS features:') + '<ol><li>Data dictionary</li><li>Logical schema</li></ol>' + p('[4]'),
    ['One mark per accepted point, up to two for each feature.',
     'The data dictionary holds metadata describing the data to be stored. Examples include field names, data types, keys and validation rules.',
     'The logical schema is a conceptual design independent of a particular platform. It guides the physical design. An E-R diagram can show the entities and relationships.'],
    'Data dictionary — It stores metadata, such as the name and type of the field used to hold a quiz date.\nLogical schema — It is a conceptual design of the database, independent of the DBMS used to implement it.');

  paper('E060', 'A developer interface for SHIPPING', '12 · Oct/Nov 2025 · Q4(d)', 2, recall, [6, 7], 6,
    shipping + p('(d) Describe the purpose of a developer interface in a Database Management System (DBMS). [2]'),
    ['One mark per distinct purpose, up to two. The developer can maintain tables and set up relationships.',
     'They can create input forms, add controls such as drop-down lists, design reports or build menus.',
     'They can inspect data and metadata by writing and running SQL queries.'],
    'The developer can create a form for entering container details. They can add a drop-down list so the user can select a ship.');

  paper('E065D', 'Security of customer data', '13 · Oct/Nov 2025 · Q5(d)', 4, recall, [6, 8], 9,
    reviews + p('(d) A Database Management System (DBMS) is used to maintain and manage the database.') +
    p('Describe <strong>two</strong> ways in which the DBMS can be used to ensure the security of the customer data. [4]'),
    ['Choose two methods. Each earns one mark for naming it and one for explaining its effect on the customer data.',
     'Authentication can block unauthorised users. Access rights restrict who can read or edit customer records. Views can hide sensitive fields.',
     'Backups provide a copy if records are lost. Encryption makes stolen data unreadable without the key.'],
    '1. Set access rights so only authorised staff can change a customer’s email address.\n2. Schedule regular backups so that staff can recover the customer records if the original data is lost.');

  paper('E061B', 'An assessment board’s EXAM table', '12 · May/June 2024 · Q4(b)', 3, transfer, [7, 7], 7,
    split(records, p('(b) Sample data for the table EXAM is shown:') +
      table(['ExamID', 'Subject', 'Level', 'TotalMarks'], [
        ['00956124', 'Computer Science', 2, 75], ['00956125', 'Computer Science', 3, 120],
        ['00956126', 'Mathematics', 2, 100], ['00956127', 'Mathematics', 3, 150],
        ['00956128', 'Physics', 2, 70], ['00956129', 'Physics', 3, 80]
      ], 'Sample EXAM records')) +
    p('Write a Structured Query Language (SQL) script to define the table EXAM. [3]'),
    ['Use CREATE TABLE EXAM with opening and closing brackets. [1]',
     'Give all four fields appropriate types, separated by commas. A text type preserves the leading zeros in ExamID. [1]',
     'Define ExamID as the primary key. [1]'],
    sql('CREATE TABLE EXAM (\n  ExamID VARCHAR(8) NOT NULL,\n  Subject VARCHAR(40),\n  Level INTEGER,\n  TotalMarks INTEGER,\n  PRIMARY KEY (ExamID)\n);'));

  paper('E061C', 'Linking EXAM_QUESTION to EXAM', '12 · May/June 2024 · Q4(c)', 2, transfer, [7, 8], 7,
    records + p('(c) The table EXAM_QUESTION has been created but the foreign key has not been linked.') +
    p('Write an SQL script to update EXAM_QUESTION and link the foreign key to EXAM. [2]'),
    ['Alter the existing EXAM_QUESTION table. [1]',
     'Add a foreign key on its existing ExamID column that references EXAM(ExamID). [1]'],
    sql('ALTER TABLE EXAM_QUESTION\nADD FOREIGN KEY (ExamID)\nREFERENCES EXAM(ExamID);'));

  paper('E065C', 'Product ratings and complaints', '13 · Oct/Nov 2025 · Q5(c)', 5, transfer, [6, 7], 9,
    reviews + p('(c) Products are given a rating between 1 and 10 inclusive.') +
    p('Write an SQL script to return only the ProductID, ProductName and ComplaintDetails for all products with a rating of 5 or less. The results need to be displayed in descending order of rating. [5]'),
    ['Select only PRODUCT.ProductID, ProductName and ComplaintDetails. [1]',
     'Use both PRODUCT and COMPLAINT in FROM. [1]',
     'Match ProductID in the two tables using INNER JOIN … ON or a join condition in WHERE. [1]',
     'Include products rated exactly 5 as well as those rated lower. [1]',
     'Sort by Rating DESC even though Rating is absent from the output columns. [1]'],
    sql('SELECT PRODUCT.ProductID, ProductName, ComplaintDetails\nFROM PRODUCT INNER JOIN COMPLAINT\n  ON PRODUCT.ProductID = COMPLAINT.ProductID\nWHERE Rating <= 5\nORDER BY Rating DESC;'));

  paper('E062', 'Theatre performances', '13 · May/June 2024 · Q4(c)', 4, transfer, [8, 8, 9], 5,
    split(p('4. A theatre wants to use a database to store data about the shows that are scheduled, their customers and the seats that the customers have booked.') +
      p('In the theatre:') + '<ul><li>Each show can take place on multiple dates.</li><li>Some dates can have more than one performance.</li>' +
      '<li>There are multiple rows of seats.</li><li>Each seat can be individually booked by its row letter and seat number, for example row E seat 2.</li></ul>' +
      p('Part of the database design includes these tables:') +
      schema('SHOW(*ShowID, Title, Duration)', 'SEAT(*SeatID, RowLetter, SeatNumber)', 'PERFORMANCE(*PerformanceID, ShowID, ShowDate, StartTime)'),
      p('(b) Sample data for the table PERFORMANCE is shown:') +
      table(['PerformanceID', 'ShowID', 'ShowDate', 'StartTime'], [
        ['0001', 'MK12', '5/5/2025', '13:00'], ['0002', 'MK12', '5/5/2025', '19:30'],
        ['0003', 'MK12', '6/5/2025', '19:00'], ['0004', 'OP3', '7/5/2025', '18:30'],
        ['0005', 'OP3', '8/5/2025', '18:30'], ['0006', 'OP3', '9/5/2025', '13:00']
      ], 'Sample PERFORMANCE records') +
      p('(c) Write an SQL script to return the number of times each show is scheduled. For example, in the sample data in part (b), the show MK12 is scheduled three times.') +
      p('The result needs to include the show name and a suitable field name for the number of times it is scheduled. [4]')),
    ['Count a PERFORMANCE attribute and give the count a suitable field name. [1]',
     'Name both PERFORMANCE and SHOW in FROM. [1]',
     'Join the tables on the two ShowID fields. [1]',
     'Select the title and group by the title. These two actions together earn one mark. [1]'],
    sql('SELECT SHOW.Title,\n  COUNT(PERFORMANCE.PerformanceID) AS NumberOfShowings\nFROM PERFORMANCE INNER JOIN SHOW\n  ON PERFORMANCE.ShowID = SHOW.ShowID\nGROUP BY SHOW.Title;'));

  paper('E063', 'An online game character', '12 · May/June 2025 · Q5(d)(ii)', 3, transfer, [8, 10], 9,
    p('5. An online game has a database that stores data about users and the characters each user creates in the game. Each user can create multiple characters and purchase multiple items for each character.') +
    p('The normalised database has the following design:') +
    schema('USER(Username, Password, DateOfBirth)', 'CHARACTER(CharacterName, CharacterID, Username, Level, Money)',
      'ITEM(ItemName, MinimumLevel, Cost)', 'CHARACTER_ITEM(CharacterID, ItemName)') +
    p('(d)(ii) The following changes need to be made to the character with the ID "0002":') +
    '<ul><li>level changed to 3</li><li>money changed to 10000.00</li></ul>' +
    p('Write an SQL script to change the character’s data. [3]'),
    ['Update the CHARACTER table. [1]',
     'Use a single SET clause for both new values, separated by a comma. [1]',
     'Restrict the change to CharacterID 0002 with WHERE. Quote the identifier as text to retain its leading zeros. [1]'],
    sql("UPDATE CHARACTER\nSET Level = 3, Money = 10000.00\nWHERE CharacterID = '0002';"));

  paper('E8N03', 'Completed placements', '11 · Oct/Nov 2025 · Q2(c)(i)', 2, transfer, [4, 5], 5,
    split(placements, p('(c) Some example data from the PLACEMENT table is shown:') +
      table(['PlacementID', 'StudentID', 'CompanyID', 'StartDate', 'EndDate', 'Complete'], [
        ['PC001', 'LDEA01', 'MSCM', '01/01/2023', '12/07/2023', 'TRUE'],
        ['PC002', 'LDEA01', 'MSCM', '01/04/2024', '08/05/2024', 'FALSE'],
        ['PC003', 'ALAU02', 'NEAM', '09/03/2020', '10/03/2021', 'FALSE'],
        ['PC004', 'LOLI75', 'GOUZ', '07/06/2018', '11/09/2018', 'TRUE']
      ], 'Sample PLACEMENT records') +
      p('(i) Write a Structured Query Language (SQL) script to delete all placements that have been completed. [2]')),
    ['Use DELETE FROM with the PLACEMENT table. [1]',
     'Test the Boolean field Complete for TRUE. This selects PC001 and PC004 in the sample and any other completed placements. [1]'],
    sql('DELETE FROM PLACEMENT\nWHERE Complete = TRUE;'));

  paper('E8N04', 'The riding school’s booking script', '12 · May/June 2023 · Q2(c)(iii)', 4, transfer, [5, 6, 7], 5,
    split(lessons + p('(c) The database Lessons has the following tables:') +
      schema('HORSE(*HorseID, Name, Height, Age, HorseLevel)',
        'STUDENT(*StudentID, FirstName, LastName, RiderLevel, PreferredHorseID)',
        'LESSON(*LessonID, Date, Time, StudentID, HorseID, LessonContent)') +
      p('Dates in this database are stored in the format #DD/MM/YYYY#.') +
      p('The fields RiderLevel and HorseLevel can only have the values: Beginner, Intermediate or Advanced.'),
      p('(iii) The following SQL script should return the number of riders that have the rider level beginner and have a lesson booked on 09/09/2023.') +
      sql('SELECT SUM(STUDENT.RiderLevel) AS NumberOfRiders\nFROM STUDENT, LESSON\nWHERE StudentID = StudentID\nOR Date = #09/09/2023#\nAND STUDENT.RiderLevel = Beginner;') +
      p('There are <strong>four</strong> errors in the script.') + p('Identify <strong>and</strong> correct each error. [4]')),
    ['Replace SUM with COUNT to count the matching rows. The scheme counts bookings without removing repeated riders. [1]',
     'Qualify both StudentID fields to match a student to a lesson. [1]',
     'Require the date as well as the join condition, using AND. Keep the question’s #DD/MM/YYYY# notation. [1]',
     'Put quotation marks around the text value Beginner. [1]'],
    '1. Replace SUM(STUDENT.RiderLevel) with COUNT(STUDENT.RiderLevel).\n' +
    '2. Replace StudentID = StudentID with STUDENT.StudentID = LESSON.StudentID.\n' +
    '3. Replace OR Date = #09/09/2023# with AND Date = #09/09/2023#.\n' +
    "4. Replace the unquoted value with 'Beginner'.");

  paper('E057', 'A daily quiz database', '11 · May/June 2024 · Q6(a)', 6, transfer, [13], 7,
    quizzes + p('(a) Create a 3-table design for this database normalised to Third Normal Form (3NF).') +
    p('Give your table design in the format:') + schema('TableName(*PrimaryKey, Field1, Field2, …)') + p('[6]'),
    ['One mark per accepted point, up to six. Use Username as the user primary key. Include email, date of birth or age, and rating.',
     'Identify each quiz by a quiz ID, date or filename. Include the remaining quiz details.',
     'Name a joining table that holds both identifiers and the score. Give it a suitable primary key and matching foreign keys to the two parent tables.'],
    schema('USER(*Username, Email, DateOfBirth, Rating)', 'QUIZ(*QuizID, Date, Filename)', 'USER_QUIZ(*Username, *QuizID, Score)') +
    p('In USER_QUIZ, Username and QuizID are foreign keys. Together they form the primary key for one result per user per quiz.'));

  paper('E8D02', 'Links in WORKEXPERIENCE', '11 · Oct/Nov 2025 · Q2(d)', 3, transfer, [4, 6], 6,
    placements + p('(d) Explain what is meant by referential integrity, and how it applies to this database. [3]'),
    ['At most two marks for general rules and two for examples, with an overall maximum of three. Give both kinds.',
     'A non-null foreign key must match a referenced key. This keeps related data consistent and prevents orphan records.',
     'PLACEMENT.CompanyID references COMPANY.CompanyID. If cascading updates are configured, changing the parent ID changes the matching foreign keys too.'],
    'Referential integrity keeps linked data consistent by preventing orphan records. Each non-null foreign key must match an existing parent key. For example, every CompanyID in PLACEMENT must identify a company in COMPANY.');

  paper('E065B', 'Staff records in REVIEWS', '13 · Oct/Nov 2025 · Q5(b)', 4, transfer, [6, 7], 8,
    split(reviews, p('(b) Some example data from the STAFF table is shown.') +
      table(['StaffID', 'StaffFirstName', 'StaffLastName', 'Department', 'RemoteWorker'],
        [[1, 'Ralph', 'Jura', 'E', 'Yes'], [2, 'Luca', 'Emcee', 'A', 'Yes'], [3, 'Darwin', 'Acula', 'F', 'No']], 'Sample STAFF records') +
      p('Write a Structured Query Language (SQL) script to define the table STAFF. [4]')),
    ['Create STAFF with brackets and commas separating the attributes. [1]',
     'Use suitable types for both names and Department, such as VARCHAR for each name and CHARACTER(1) for the one-letter code. [1]',
     'Choose suitable types for StaffID and RemoteWorker, such as INTEGER and BOOLEAN. [1]',
     'Define StaffID as the primary key. An inline or a separate declaration works. [1]'],
    sql('CREATE TABLE STAFF (\n  StaffID INTEGER PRIMARY KEY,\n  StaffFirstName VARCHAR(40),\n  StaffLastName VARCHAR(40),\n  Department CHARACTER(1),\n  RemoteWorker BOOLEAN\n);'));

  paper('E8N05', 'A pen shop’s new product', '13 · May/June 2025 · Q6(b)', 4, transfer, [14, 15], 10,
    p('6. A shop sells pens to customers. Customers place an order with the shop and collect the items the next day. The shop uses a database to store the information about the orders.') +
    p('The database contains the following tables:') +
    schema('CUSTOMER(*CustomerID, CustomerName, Email)', 'ORDER(*OrderID, CustomerID, Date, Collected)',
      'ORDER_PRODUCT(*OrderID, *ProductID, Quantity)', 'PRODUCT(*ProductID, ProductName, QuantityInBox, Cost, SupplierID)',
      'SUPPLIER(*SupplierID, SupplierName, SupplierEmail)') +
    p('The primary keys are underlined.') +
    p('(b) A new product needs to be entered into the database. The product has the ID 002323, the product name ‘Blue ball point 2mm’, there are 50 in a box, the product costs $5.00 and the supplier has the ID SFX223.') +
    p('Write a Structured Query Language (SQL) script to enter the new product into the table PRODUCT. [4]'),
    ['Use INSERT INTO PRODUCT. [1]',
     'Use VALUES with opening and closing brackets. [1]',
     'Quote the product ID, name and supplier ID in the right fields. The question spells the name with “2mm”. The scheme examples print “2 mm”. [1]',
     'Put 50 and 5.00 in the quantity and cost fields as numbers, without a currency symbol. [1]'],
    sql("INSERT INTO PRODUCT\n  (ProductID, ProductName, QuantityInBox, Cost, SupplierID)\nVALUES ('002323', 'Blue ball point 2mm', 50, 5.00, 'SFX223');"));

  window.S8Papers = papers;
  window.S8Checkpoints = checkpoints;
})();
