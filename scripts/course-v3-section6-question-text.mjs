// Text equivalents of the reviewed question extracts for Section 6.
// Blank response lines are omitted. Tasks that require drawing or circling
// also give equivalent ways to state the answer in words.

const commonAssessmentBoard = [
  '3. An assessment board scans exam papers and stores the digitised papers on a server. Exam markers download the digitised papers to mark. The exam markers then upload the mark for each paper.',
  '(a) The assessment board needs to make sure the data stored on the server is secure.',
];

const bitHeaders = ['Byte', 'Column 1', 'Column 2', 'Column 3', 'Column 4', 'Column 5', 'Column 6', 'Column 7', 'Column 8 (parity bit)'];
const bitTable = (caption, rows) => ({ type: 'table', caption, headers: bitHeaders, rows });

export const section6QuestionText = {
  E045: [
    '5(a) State the meaning of privacy of data. [1 mark]',
    '5(b) State the meaning of integrity of data. [1 mark]',
  ],
  E046: [
    ...commonAssessmentBoard,
    '(i) Authentication methods can help to protect the server against hackers.',
    'Identify one other security measure that helps to protect the server from hackers. Describe how the security measure works. [3 marks]',
  ],
  E047: [
    '5(c) Describe the following threats to a computer system. [4 marks]',
    { type: 'list', items: ['Phishing email', 'Spyware'] },
  ],
  E048: [
    ...commonAssessmentBoard,
    '(ii) Identify one security measure that helps to protect the data when it is being transmitted to its destination. Describe how the security measure works. [3 marks]',
  ],
  E049: [
    '1. For each verification method, state whether it is used during data transfer or data entry. The original asks you to draw one line from each method to its use. [2 marks]',
    { type: 'list', label: 'Verification methods', items: ['Parity byte check', 'Checksum', 'Visual check', 'Parity block check'] },
    { type: 'list', label: 'Possible uses', items: ['Data transfer', 'Data entry'] },
  ],
  E050: [
    '7. Robots are used to serve food and drink to customers at a restaurant. The illustration shows a serving robot with trays next to the restaurant tables.',
    '(f) The data from the robots is transmitted to a central computer using a wireless connection.',
    '(i) Complete the table by identifying and describing two methods of data verification that can be used during data transfer. Give the method and description for each. [4 marks]',
  ],
  E6S01: [
    '8(b) State one difference and one similarity between pharming and phishing. [2 marks]',
  ],
  E6S02: [
    '5. A local area network (LAN) has five computers, one switch and one server.',
    '(e) Complete the table by identifying one threat to computer and data security posed by networks and the internet. Describe the threat and give a method of prevention. [3 marks]',
    { type: 'list', label: 'Table columns', items: ['Threat', 'Description', 'Prevention'] },
  ],
  E6S03: [
    '7. A banker stores personal data on their work computer.',
    '(b) The banker receives confidential data across the internet. The data includes a digital signature.',
    'Explain how a digital signature can make sure the data has not been changed during transmission. [5 marks]',
  ],
  E6S04: [
    '3. A programmer is writing a program in a high-level language.',
    '(b) The programmer needs to keep the program files secure on their computer and during electronic data transmission over the internet. The files are protected by a password.',
    'Complete the table by identifying one other method of keeping the files secure during electronic data transmission and one other method of keeping the files secure on the computer. State how each method protects the data. The methods must be different. [4 marks]',
    {
      type: 'table', caption: 'File security response table',
      headers: ['When', 'Method', 'How the method protects the data'],
      rows: [['During transmission', 'Blank', 'Blank'], ['On the computer', 'Blank', 'Blank']],
    },
  ],
  E6S05: [
    '5. A company creates a relational database to store data about its customers.',
    'The database, REVIEWS, stores data about the customers, products, complaints and staff.',
    '(d) A Database Management System (DBMS) is used to maintain and manage the database.',
    'Describe two ways in which the DBMS can be used to ensure the security of the customer data. [4 marks]',
  ],
  E6I01: [
    '4. A shop rents cars to customers. The shop uses a relational database to store information about the rentals.',
    '(d) The data is validated and verified when it is entered into the database.',
    '(i) The car registration number must be: 1 letter, followed by 3 numbers, followed by 2 letters. For example, A123AA is valid but A12AA is invalid.',
    'One way that a registration number can be validated is by using a presence check to make sure the registration number has been entered. Describe two other ways that the car registration number can be validated. [2 marks]',
    '(ii) Describe two ways that the car registration number can be verified when it is entered into the database. [2 marks]',
    '(iii) State why the car registration number might be incorrect even after it has been validated and verified. [1 mark]',
  ],
  E6I02: [
    '5. A bank allows customers to access their accounts using an application that they can download onto a device such as a smartphone.',
    '(b) The bank wants to protect the integrity of its data while transferring the data to other banks. Parity check is one example of data verification.',
    'Complete the description of parity check when Computer A is transmitting data to Computer B. [5 marks]',
    'Computer A and Computer B agree on whether to use [blank 1] parity. Computer A divides the data into groups of [blank 2]. The number of 1s in each group is counted. If the agreed parity is [blank 3] and the group has an even number of 1s, a parity bit of 1 is appended, otherwise a parity bit of 0 is appended.',
    'In a parity [blank 4] check the bytes are grouped together, for example in a grid. The number of 1s in each column (bit position) is counted. A bit is assigned to each column to make the column match the parity. These parity bits are transmitted with the data as a parity [blank 5].',
  ],
  E6I03: [
    '6(c) A computer system uses even parity. The least significant (rightmost) bit of each byte is the parity bit.',
    '(i) Complete the byte by writing the missing parity bit. [1 mark]',
    bitTable('Byte with the parity bit left blank', [['Data byte', '0', '1', '0', '1', '1', '1', '0', 'Blank']]),
    '(ii) The computer also uses parity block check. The parity block check uses even parity. Computer A transmits four bytes of data to computer B, followed by a parity byte. Computer B receives the following sequence of bytes.',
    bitTable('Bytes received by computer B', [
      ['Data byte 1', ...'10110111'],
      ['Data byte 2', ...'01110000'],
      ['Data byte 3', ...'00011011'],
      ['Data byte 4', ...'01110100'],
      ['Parity byte', ...'10100000'],
    ]),
    'Following transmission, one of the four bytes of data has an error in one of the bits. Identify the altered bit by giving its data byte and column number. The original asks you to circle the bit. [1 mark]',
  ],
  E6I04: [
    '7. A banker stores personal data on their work computer. The banker needs to transfer confidential data across the internet.',
    '(c) The data that is transferred can also be verified using a checksum. Explain how data can be verified using a checksum. [3 marks]',
  ],
};
