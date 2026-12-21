// Each facsimile is a local extract from the question paper or its matching mark scheme.
(() => {
  'use strict';
  const papers = {};
  function paper(id, title, source, marks, kind, stem, questionPages, schemePages, question, points, sample) {
    function figures(pages, type, description) {
      return pages.map((page, i) => ({
        src: 'papers/' + stem + '-' + type + '-' + (i + 1) + '.png',
        alt: title + ' · ' + description + ' · page ' + page + ' · extract ' + (i + 1)
      }));
    }
    papers[id] = {title, source, marks, kind, question, points, sample,
      images: figures(questionPages, 'qp', 'Original question'),
      markImages: figures(schemePages, 'ms', 'Official mark scheme')};
  }

  paper('E045', 'Two properties of data', '9618/12 · Oct/Nov 2023 · Q5(a–b) · QP p8 · MS pp5–6',
    2, 'Knowledge recall', 'e045', [8], [5, 6],
    '<p>(a) State the meaning of privacy of data. [1]</p><p>(b) State the meaning of integrity of data. [1]</p>',
    ['(a) Access or disclosure is limited to authorised people. [1]',
     '(b) Accuracy, completeness, consistency or being up to date is sufficient. Maximum one mark.'],
    '(a) Only authorised people can access the data or receive a disclosure of it.\n(b) The data remains accurate during processing.');

  paper('E046', 'Access to an assessment server', '9618/12 · May/June 2024 · Q3(a)(i) · QP p5 · MS p5',
    3, 'Application', 'e046', [5], [5],
    '<p>An assessment board scans exam papers and stores the digitised papers on a server. Exam markers download the papers to mark and upload the mark for each paper. The board needs to keep the server data secure.</p><p>Authentication methods can help to protect the server against hackers. Identify one <strong>other</strong> security measure that helps to protect the server from hackers. Describe how it works. [3]</p>',
    ['Name one other measure, such as a firewall or proxy server. [1]',
     'Firewall route: incoming connections are checked, they are compared with criteria, and disallowed traffic is blocked. Give up to two matching details. [2]',
     'Proxy route: the proxy receives requests instead of allowing direct access to the server. It can forward them using its own IP address and screen replies before returning them.'],
    'A firewall checks incoming connections against its rules. It blocks connections to ports that the rules disallow.');

  paper('E047', 'Two threats to a computer system', '9618/12 · Oct/Nov 2023 · Q5(c) · QP p8 · MS p6',
    4, 'Knowledge recall', 'e047', [8], [6],
    '<p>Describe the following threats to a computer system. [4]</p><ol><li>Phishing email</li><li>Spyware</li></ol>',
    ['Phishing: apparent official sender, an attempt to obtain private details, or a link/request that leads to an unofficial site. Up to two marks.',
     'Spyware: installed without the user’s knowledge, secretly records actions or keystrokes, or sends the records to a third party. Up to two marks.'],
    'A phishing email claims to come from a trusted organisation and asks the recipient to disclose personal details. Spyware secretly records actions such as keystrokes and sends the record to someone else.');

  paper('E048', 'Papers in transit', '9618/12 · May/June 2024 · Q3(a)(ii) · QP p5 · MS p5',
    3, 'Application', 'e048', [5, 5], [5],
    '<p>An assessment board scans exam papers and stores the digitised papers on a server. Exam markers download them to mark and upload the mark for each paper.</p><p>Identify one security measure that helps to protect the data when it is being transmitted to its destination. Describe how the security measure works. [3]</p>',
    ['Identify encryption. [1]', 'The data is encoded, someone who intercepts it cannot read it, and decoding requires the appropriate key/algorithm. Up to two description marks.'],
    'Use encryption. It transforms the readable papers into ciphertext, so an interceptor cannot understand them without the decryption key.');

  paper('E049', 'Connecting methods to uses', '9618/12 · Oct/Nov 2025 · Q1 · QP p2 · MS p4',
    2, 'Knowledge recall', 'e049', [2], [4],
    '<p>Draw one line from each verification method to indicate whether it is used during data transfer or data entry. [2]</p><p><strong>Verification methods</strong>　Parity byte check · Checksum · Visual check · Parity block check</p><p><strong>Uses</strong>　Data transfer · Data entry</p>',
    ['Data transfer: parity byte check, checksum and parity block check. Data entry: visual check.',
     'Two or three correct connections earn one mark. All four earn two marks.'],
    'Parity byte check → transfer. Checksum → transfer. Visual check → entry. Parity block check → transfer.');

  paper('E050', 'A serving robot sends readings', '9618/13 · May/June 2024 · Q7(f)(i) · QP pp13, 16 · MS p9',
    4, 'Knowledge recall', 'e050', [13, 16], [9],
    '<p>Robots serve food and drink to customers at a restaurant. The data from the robots is transmitted to a central computer using a wireless connection.</p><p>Identify and describe two methods of data verification that can be used during data transfer. Complete two rows on paper, each with a method and its description. [4]</p>',
    ['Give two different method–description pairs. Each pair earns one for the method and one for its matching description.',
     'Byte parity: send the parity bit and check the received byte against the agreed odd/even rule.',
     'Block parity: use horizontal and vertical parity with a transmitted parity byte and recheck the block. Checksum: send a calculated value, recalculate and compare the two values.'],
    'Byte parity: the sender adds a bit for agreed even parity. An odd count at the receiver detects an error.\nChecksum: the sender calculates a value from the data and sends both. The receiver recalculates it and detects an error if the values differ.');

  paper('E6S01', 'Two online threats', '9618/13 · Oct/Nov 2023 · Q8(b) · QP p12 · MS p8',
    2, 'Knowledge recall', 's6-e6s01', [12], [8],
    '<p>State one difference and one similarity between pharming and phishing. [2]</p>',
    ['Compare the routes: automatic redirection versus a deceptive message prompting a user to act. [1]',
     'Give a shared feature, such as seeking personal or financial information, impersonating an organisation or using a fake site. [1]'],
    'Pharming redirects a user automatically, whereas phishing uses a deceptive message to prompt an action. Both can impersonate a trusted organisation to obtain personal data.');

  paper('E6S02', 'A threat on a local network', '9618/12 · Oct/Nov 2025 · Q5(e) · QP pp8–9 · MS p8',
    3, 'Knowledge recall', 's6-e6s02', [8, 9], [8],
    '<p>A local area network (LAN) has five computers, one switch and one server. Complete one row on paper.</p><p>Identify one threat to computer and data security posed by networks and the internet. Describe the threat and give a method of prevention. [3]</p><p><strong>Threat　|　Description　|　Prevention</strong></p>',
    ['Name one threat. Describe what this threat does. Give prevention appropriate to that same threat. One mark for each part of a consistent row.',
     'The scheme has alternative rows for virus/malware, spyware, hacking, phishing and pharming. Only one row is required.'],
    'Spyware | It secretly records keystrokes and sends them to a third party. | Use anti-spyware software.');

  paper('E6S03', 'A banker receives a signed document', '9618/11 · May/June 2025 · Q7(b) · QP p12 · MS p11',
    5, 'Knowledge recall', 's6-e6s03', [12, 12], [11],
    '<p>A banker stores personal data on their work computer. The banker receives confidential data across the internet. The data includes a digital signature.</p><p>Explain how a digital signature can make sure the data has not been changed during transmission. [5]</p>',
    ['One mark per distinct accepted stage, maximum five.',
     'Sender: hash the document, produce a digest, encrypt the digest to make the signature, and send the message with its signature.',
     'Receiver: decrypt the signature to recover the original digest. Hash the received document using the same algorithm to produce a second digest. Compare the two digests. A match supports unchanged contents.'],
    'The sender hashes the document to make a digest and encrypts the digest with their private key to make the signature. They send the document and signature. The receiver decrypts the signature using the sender’s trusted public key and hashes the received document using the same algorithm. If the digests match, the check supports the document being unchanged.');

  paper('E6S04', 'Protecting a programmer’s files', '9618/13 · May/June 2025 · Q3(b) · QP p6 · MS p6',
    4, 'Application', 's6-e6s04', [6, 6], [6],
    '<p>A programmer is writing a program in a high-level language. The files are already protected by a password.</p><p>Give one <strong>other</strong> way to protect the files during electronic transmission over the internet and one <strong>other</strong> way on the computer. Give a method and how it protects the data for each location. The two methods must be different. [4]</p>',
    ['Each location earns one mark for a method and one for its matching explanation. Use two different methods; the password is already given.',
     'During transmission: encryption makes intercepted data unintelligible without the key.',
     'On the computer: accepted examples include anti-malware and its action on malicious software, a firewall/proxy and filtering, encryption, or a physical control and how it restricts access.'],
    'In transit: encrypt the files so intercepted content cannot be understood without the key.\nOn the computer: anti-malware software finds and quarantines malware that could delete the files.');

  paper('E6S05', 'Customer records in a database', '9618/13 · Oct/Nov 2025 · Q5(d) · QP pp6, 8 · MS p9',
    4, 'Application', 's6-e6s05', [6, 8], [9],
    '<p>A company uses a relational database called REVIEWS. It stores information about customers, products, complaints and staff. A Database Management System (DBMS) maintains and manages this database.</p><p>Describe two ways in which the DBMS can be used to ensure the security of the customer data. [4]</p>',
    ['Two different methods. One mark for identifying each method and one for the corresponding protection.',
     'Authentication restricts access to legitimate users. Access rights control which users may read or edit the data.',
     'Other routes include backups for recovery, encryption to keep the data unreadable, or restricted views to limit what users see.'],
    'The DBMS authenticates users with passwords to prevent unauthorised access to customer records. It assigns access rights so a user with read-only permission can see a record but cannot alter it.');

  paper('E6I01', 'A car rental record', '9618/13 · May/June 2023 · Q4(d)(i–iii) · QP pp7–9 · MS p7',
    5, 'Application', 's6-e6i01', [7, 8, 9], [7],
    '<p>A car rental shop validates and verifies data entered into its database. A registration must contain one letter, three digits and two letters. A123AA is valid and A12AA is invalid. A presence check already makes sure that a registration has been entered.</p><p>(i) Describe two other ways to validate it. [2]<br>(ii) Describe two ways to verify it on entry. [2]<br>(iii) State why the registration might still be incorrect after validation and verification. [1]</p>',
    ['(i) Describe any two. Length check: six characters. Format check: letter, three digits, two letters. Type check: alphanumeric characters only. [2]',
     '(ii) Compare the entry visually with the source document; enter it twice and have the computer compare both entries. [2]',
     '(iii) The original document may itself have a correctly formatted registration that belongs to a different car. [1]'],
    '(i) Check that it is six characters long and matches letter–digit–digit–digit–letter–letter.\n(ii) Compare the entry with the original form by eye. Alternatively, enter it twice and have the computer compare both entries.\n(iii) The form itself could carry the wrong car’s registration.');

  paper('E6I02', 'A bank sends a block of data', '9618/11 · May/June 2024 · Q5(b) · QP p11 · MS p6',
    5, 'Knowledge recall', 's6-e6i02', [11, 11], [6],
    '<p>A bank wants to protect data integrity during transfers to other banks. Complete the five gaps in the description for Computer A sending data to Computer B. [5]</p><p>A and B agree on whether to use <b>[1]</b> parity. A divides the data into groups of <b>[2]</b> and counts the 1s in each group. If the agreed parity is <b>[3]</b> and the group has an even number of 1s, a parity bit of 1 is appended, otherwise a parity bit of 0 is appended.</p><p>In a parity <b>[4]</b> check the bytes are grouped in a grid. The 1s in each column are counted. A bit is assigned to each column to match the parity. Those bits are transmitted with the data as a parity <b>[5]</b>.</p>',
    ['One mark per correct gap: (1) odd or even; (2) 7 bits; (3) odd; (4) block; (5) byte.',
     'For gap 3, keep odd parity fixed. “Otherwise” means the seven bits already contain an odd number of 1s, so append 0. Even parity reverses that choice. The column check bits form the parity byte.'],
    '(1) odd or even　(2) 7 bits　(3) odd　(4) block　(5) byte');

  paper('E6I03', 'A received block of bytes', '9618/12 · Oct/Nov 2025 · Q6(c)(i–ii) · QP p11 · MS p9',
    2, 'Calculation', 's6-e6i03', [11], [9],
    '<p>Even parity is used. In every byte the rightmost bit is the parity bit.</p><p>(i) Complete the byte: <code>0101110_</code>. [1]</p><p>(ii) Computer A sends four data bytes and a parity byte to B. B receives the five bytes below, in order. One bit in the four data bytes has changed. Copy the data byte containing the changed bit and circle that bit. [1]</p><pre>Data 1    10110111\nData 2    01110000\nData 3    00011011\nData 4    01110100\nParity    10100000</pre>',
    ['(i) The parity bit is 0. [1]', '(ii) Circle the fifth bit from the left in the second data byte. [1]'],
    '(i) Four 1s is already even, so the completed byte is 01011100.\n(ii) Data byte 2 has three 1s, and column 5 has one 1 including the parity byte. Circle their intersection: the 0 in row 2, column 5.');

  paper('E6I04', 'A banker checks a transfer', '9618/11 · May/June 2025 · Q7(c) · QP pp12–13 · MS p11',
    3, 'Knowledge recall', 's6-e6i04', [12, 13], [11],
    '<p>A banker stores personal data on their computer and transfers confidential data across the internet. The data transferred can also be verified using a checksum.</p><p>Explain how data can be verified using a checksum. [3]</p>',
    ['Apply an algorithm to the sender’s data to produce a checksum. Send the checksum together with the data.',
     'Repeat the same algorithm on the received data. Compare the result with the received checksum: a match passes this check. One mark per listed stage, maximum three.'],
    'The sender calculates a checksum from the data and sends both. The receiver calculates a checksum from the received data using the same algorithm. If the calculated and transmitted checksums differ, a transmission error has been detected.');

  paper('P2DATE', 'Checking a student’s date of birth', '9618/23 · May/June 2023 · Q2(b)(i) · QP p4 · MS p3',
    2, 'Application', 'p2-date', [4, 4], [3],
    '<p>A program stores a student’s date of birth. A function takes three integers representing the day, month and year. For a date to be valid, a student must be at least 18 in the year 2020.</p><p>Two of the parameter values can be checked without reference to the third parameter. Describe these two checks. [2]</p>',
    ['The month must be from 1 to 12 inclusive. [1]', 'The year must be less than or equal to 2002. [1]'],
    'Accept a month only if 1 ≤ month ≤ 12. Since 2020 − 18 = 2002, require year ≤ 2002.');

  paper('P2CHECK', 'An accepted number with two wrong digits', '9618/21 · Oct/Nov 2025 · Q6(a) · QP p10 · MS p12',
    2, 'Calculation', 'p2-check', [10], [12],
    '<p>A check digit is the remainder when the sum of the original digits is divided by 10. Append it to the original number. For 4162 the sum is 13, the remainder is 3 and the new number is 41623. Changing it to 41633 would fail the check.</p><p>A different attempt to enter 41623 gets <strong>both of the first two digits wrong</strong> and keeps the last three digits correct. The check accepts this entry. Give an example of the incorrect entry and explain why it passes. [2]</p>',
    ['Give a changed first pair summing to 5 or 15 followed by the unchanged digits 623. [1]',
     'Explain that the remainder is still 3, or that the original four digits have the same sum when your example keeps that sum. [1]'],
    '96623. For 9662 the sum is 9 + 6 + 6 + 2 = 23. The remainder when 23 is divided by 10 is 3, so the supplied check digit still matches.');

  window.S6Papers = papers;
})();
