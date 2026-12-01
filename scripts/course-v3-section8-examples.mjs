import { section8Databases } from './course-v3-section8-sql.mjs';

// Shared facts keep the teaching tables, traces and verification aligned.
export const orderHeaders = ['OrderID','CustomerID','CustomerName','ProductID','ProductName','UnitPrice','Quantity'];
export const unnormalisedOrders = [
  [501,'C7','Amina','(P1, Pen, 2, 3); (P2, Pad, 5, 1)'],
  [502,'C7','Amina','(P1, Pen, 2, 2)'],
];
export const order1NF = [
  [501,'C7','Amina','P1','Pen',2,3],
  [501,'C7','Amina','P2','Pad',5,1],
  [502,'C7','Amina','P1','Pen',2,2],
];
export const orderRelations = {
  Product: {headers:['ProductID (PK)','ProductName','UnitPrice'],rows:[['P1','Pen',2],['P2','Pad',5]]},
  SalesOrder2NF: {headers:['OrderID (PK)','CustomerID','CustomerName'],rows:[[501,'C7','Amina'],[502,'C7','Amina']]},
  OrderLine: {headers:['OrderID (PK, FK)','ProductID (PK, FK)','Quantity'],rows:[[501,'P1',3],[501,'P2',1],[502,'P1',2]]},
  SalesOrder: {headers:['OrderID (PK)','CustomerID (FK)'],rows:[[501,'C7'],[502,'C7']]},
  Customer: {headers:['CustomerID (PK)','CustomerName'],rows:[['C7','Amina']]},
};
const [members, loans] = section8Databases.library.tables;
export const joinedLoans = loans.rows.map(([loan,member,fee,returned]) => [member,members.rows.find(r=>r[0]===member)[1],loan,fee,returned]);
export const outstandingLoans = joinedLoans.filter(r=>r[4]==='FALSE');
export const schoolState = {
  tutors: [[7,'Jo']],
  students: [[21,'Amina',7,73]],
  attempts: [
    ['Editor','(22, Ben, 7, 80)','Allow','Key 22 is new; tutor 7 exists; mark is in range','Add student 22'],
    ['Editor','(21, Ben, 7, 80)','Reject','StudentID 21 already exists','No change'],
    ['Editor','(23, Chen, 9, 80)','Reject','Tutor 9 does not exist','No change'],
    ['Editor','(23, Chen, 7, 145)','Reject','Mark exceeds the stated 0–100 range','No change'],
    ['Reader','(23, Chen, 7, 80)','Reject','Role has no insertion right','No change'],
  ],
};

// Small reading examples are separate from the shared library fixture.
export const section8BridgeExamples = {
  firstTable: 'CREATE TABLE ExampleMember (\n    MemberID INTEGER PRIMARY KEY,\n    MemberName VARCHAR(40)\n);',
  firstReference: 'CREATE TABLE ExampleLoan (\n    LoanID INTEGER PRIMARY KEY,\n    MemberID INTEGER NOT NULL REFERENCES ExampleMember(MemberID)\n);',
  misspelledField: 'SELECT MemberNmae FROM Member;',
  nullEstimates: { headers: ['TaskID', 'Estimate'], rows: [[1, 0], [2, null], [3, 6]] },
  tiedFees: { headers: ['LoanID', 'Fee'], rows: [[201, 2], [202, 4], [203, 6], [204, 0], [205, 4]] },
  groupByReturned: {
    sql: 'SELECT Returned, COUNT(*) AS LoanCount, SUM(Fee) AS TotalFee\nFROM Loan\nGROUP BY Returned\nORDER BY Returned;',
    rows: [[false, 3, 11], [true, 2, 4]],
  },
  joinUnreturned: {
    sql: 'SELECT Member.MemberName, Loan.Fee\nFROM Member INNER JOIN Loan\nON Member.MemberID = Loan.MemberID\nWHERE Loan.Returned = FALSE\nORDER BY Loan.LoanID;',
    rows: [['Asha', 2], ['Ben', 6], ['Ben', 3]],
  },
};
