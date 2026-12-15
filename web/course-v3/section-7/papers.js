// Page numbers refer to the originals. The local extracts are recorded in papers/sources.json.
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

  paper('E051', 'Joining a professional ethical body', '9618/13 · Oct/Nov 2024 · Q5(b) · QP p9 · MS p6',
    3, 'Knowledge recall', 'e051', [9, 9], [6],
    '<p>5. A computer programmer writes programs that are distributed with a software licence.</p><p>(b) Explain the reasons why it is important for the computer programmer to join a professional ethical body. [3]</p>',
    ['One mark per accepted point, up to three. Written guidelines help programmers make ethical decisions and tell clients what standards to expect.',
     'Entry requirements may give the programmer professional recognition and help clients trust their skills.',
     'Members can get support such as legal advice. Training courses help them keep their skills up to date.'],
    'The body gives the programmer written ethical guidelines, so clients know the standards the programmer follows. Its training courses help the programmer keep their skills up to date.');

  paper('E052', 'A code of conduct', '9618/12 · Oct/Nov 2025 · Q2(b) · QP p3 · MS p5',
    2, 'Knowledge recall', 'e052', [3], [5],
    '<p>2(b) Describe the purpose of a code of conduct. [2]</p>',
    ['One mark per accepted point, up to two. A code states what staff are expected to do and explains the consequences of their actions.',
     'It describes good practice, gives rules for particular situations, promotes a safe workplace and helps maintain public trust.'],
    'A code tells staff how they are expected to behave. It also explains what may happen if they break the rules.');

  paper('NOBODY', 'A programmer’s decision about membership', '9618/13 · May/June 2025 · Q3(d) · QP pp6–7 · MS p7',
    3, 'Knowledge recall', 'nobody', [6, 7], [7],
    '<p>3. A programmer is writing a program in a high-level language.</p><p>(d) Describe the possible consequences of the programmer <strong>not</strong> joining a professional ethical body. [3]</p>',
    ['One mark per point, up to three. The programmer may miss training. If sued, they may have less access to legal advice.',
     'Fewer chances to meet other professionals could mean missing job offers.',
     'Without guidelines or people to consult, the programmer might act unethically and face legal action.'],
    'The programmer may meet fewer people in the profession and miss job opportunities as a result. They may also have less access to training.');

  paper('E053', 'Colleagues and the public', '9618/12 · Oct/Nov 2024 · Q5(a) · QP p7 · MS p6',
    4, 'Knowledge recall', 'e053', [7], [6],
    '<p>5. A computer programmer is learning about the importance of acting ethically at work.</p><p>(a) Explain the reasons why the computer programmer needs to act ethically towards colleagues and the public. [4]</p><ol><li>Colleagues</li><li>The public</li></ol>',
    ['One mark per accepted point. The two groups have separate limits of two marks each.',
     'Colleagues can improve their work through constructive criticism and feel valued when given credit. Fair treatment and training also count.',
     'Protect the public from harm, make honest claims to maintain trust and keep personal data secure.'],
    'Colleagues — Credit colleagues for their contributions so they feel valued.\nThe public — Describe the software’s limitations honestly so people can trust what the programmer says.');

  paper('E7D03B', 'A personal computer on the school network', '9618/11 · Oct/Nov 2025 · Q8(b) · QP p14 · MS p13',
    3, 'Knowledge recall', 's7-e7d03b', [14, 14], [13],
    '<p>8. One ethical consideration for a student connecting their personal computer to the school network is the risk of spreading malware on the network.</p><p>(b) Give <strong>three</strong> other ethical considerations for a student using their personal computer to connect to the school network. [3]</p>',
    ['One mark per distinct consideration, up to three. The question already gives spreading malware.',
     'Respect privacy, avoid cyberbullying and do not copy other people’s work.',
     'Follow the school’s network rules, use the network for legitimate purposes and avoid unauthorised access to other computers.'],
    'Respect other students’ privacy. Do not use social media to bully classmates. Follow the school’s rules for accessing the network.');

  const business = '<p>5(b) The programmer writes a program to be used in a business. The source code of the program can be modified by the business. The business pays the programmer for the maintenance and security updates.</p>';

  paper('E054B', 'Copyright for a business program', '9618/12 · Oct/Nov 2024 · Q5(b)(ii) · QP p7 · MS p6',
    2, 'Knowledge recall', 's7-e054b', [7, 7], [6],
    business + '<p>(ii) Explain the reasons why the programmer should copyright their program. [2]</p>',
    ['One mark per point, up to two. Copyright recognises authorship or ownership.',
     'The owner can take legal action over unauthorised copying. Restricting competition from copies is also accepted.'],
    'Copyright recognises the programmer’s ownership of the program and allows them to take legal action if someone copies it without permission.');

  paper('TYPES', 'Three software descriptions', '9618/13 · Oct/Nov 2024 · Q5(a) · QP p9 · MS p5',
    3, 'Paper practice', 'types', [9], [5],
    '<p>5. A computer programmer writes programs that are distributed with a software licence.</p>' +
    '<p>(a) Complete the table by writing the type of software licence each statement describes. [3]</p>' +
    '<table class="licence-question"><thead><tr><th>Statement</th><th>Software licence</th></tr></thead><tbody>' +
    '<tr><td>A fee is charged for the software. The source code cannot be accessed. Users do <strong>not</strong> get a free trial.</td><td>1. …</td></tr>' +
    '<tr><td>Users can try the software before buying it. Users may <strong>not</strong> be able to access all features during the trial.</td><td>2. …</td></tr>' +
    '<tr><td>Software is usually free of charge. Users can access the source code and alter the program to their needs.</td><td>3. …</td></tr></tbody></table>',
    ['One mark per correct row.',
     '1. Commercial. A fee is charged, the source is unavailable and there is no trial.',
     '2. Shareware. Users can try it before buying.',
     '3. Open source or free software. Users can inspect and change the source code.'],
    '1. Commercial software\n2. Shareware\n3. Open source software');

  paper('FREE', 'Releasing a program as Free Software', '9618/12 · Oct/Nov 2025 · Q10(b) · QP p15 · MS p11',
    2, 'Knowledge recall', 'free', [15, 15], [11],
    '<p>10. A programmer is developing a computer program.</p><p>(b) The programmer releases the program as Free Software.</p><p>Describe what is meant by Free Software. [2]</p>',
    ['One mark per distinct point, up to two. Users have freedoms over how they use the program. The software can still have a price.',
     'Access to the source code or the ability to edit that code counts as one point. Sharing copies with others is a separate point.'],
    'Users can edit the source code to suit their needs. They may also share copies of the software with other people.');

  paper('COMM', 'A commercial software licence', '9618/12 · May/June 2025 · Q3(c)(i) · QP p6 · MS p6',
    3, 'Knowledge recall', 'comm', [6], [6],
    '<p>3(c) The computer program is released under a commercial software licence.</p><p>(i) Describe the features of a commercial software licence. [3]</p>',
    ['One mark per accepted feature, up to three. In this example the developer usually charges a fee and withholds the source code.',
     'The licence protects the developer’s intellectual property. Users cannot alter or share the program and may face limits on installations.',
     'Support and maintenance, such as updates, are usually available.'],
    'The developer usually charges a fee. Users cannot access the source code. The licence can limit the number of computers on which the software may be installed.');

  paper('E054A', 'A program for a business', '9618/12 · Oct/Nov 2024 · Q5(b)(i) · QP p7 · MS p6',
    3, 'Knowledge recall', 's7-e054a', [7], [6],
    business + '<p>(i) Identify <strong>one</strong> suitable type of software licence for the program <strong>and</strong> describe the reasons for your choice. [3]</p><ol><li>Type of software licence</li><li>Reasons for choice</li></ol>',
    ['The scheme identifies licence types by their organisations, the Open Source Initiative or the Free Software Foundation. [1]',
     'One mark per reason, up to two. The business can examine the source code and adapt it to its needs. The programmer can charge for software and updates.'],
    'Choose an open source licence approved by the Open Source Initiative. The business can examine and change the source code to suit its needs. The programmer can still charge for maintenance and security updates.');

  paper('E7D01', 'Benefits of two ways to distribute software', '9618/11 · Oct/Nov 2024 · Q7(a–b) · QP p13 · MS p9',
    4, 'Knowledge recall', 's7-e7d01', [13], [9],
    '<p>7. Software is distributed with a licence.</p><p>(a) Give <strong>two</strong> benefits of distributing software using a shareware software licence. [2]</p><p>(b) Give <strong>two</strong> benefits of distributing software using a commercial software licence. [2]</p>',
    ['One mark per benefit, up to two for each part.',
     '(a) Users can try it before purchase and pay nothing initially. Their recommendations can bring in customers. Feedback can help the developer improve the program.',
     '(b) The developer can earn fees. Support is usually available to solve problems. Thorough testing usually means fewer bugs.'],
    '(a) Users can check whether the program suits them before buying. Their feedback helps the developer improve it.\n(b) The developer earns a fee. Users usually get support to resolve problems.');

  paper('GAMES', 'Publishing a computer game', '9618/13 · May/June 2023 · Q5(b) · QP p10 · MS p8',
    4, 'Paper practice', 'games', [10, 10], [8],
    '<p>5. A programmer is developing a computer game in a high-level language to sell to the public.</p>' +
    '<p>(b) The programmer needs to publish the game under a software licence so that it can be sold to the public.</p>' +
    '<p>Identify the <strong>most appropriate</strong> type of software licence for the game <strong>and</strong> justify your choice. [4]</p><ol><li>Licence</li><li>Justification</li></ol>',
    ['Choose commercial or shareware for one mark. Each matching reason earns one, up to three.',
     'In either case the programmer can retain copyright and ban user edits to keep control.',
     'Commercial sales earn income. The owner can sue over illegal copying or resale.',
     'Shareware lets more people try the game free. Some will pay for the full game, bringing in income.'],
    'Use a commercial software licence. Players pay for the game, giving the programmer an income. The programmer retains copyright and can forbid players from editing the game. They can take legal action against anyone who illegally copies it for resale.');

  paper('E055', 'Reading product labels', '9618/12 · May/June 2025 · Q3(a–b) · QP p5 · MS p6',
    6, 'Knowledge recall', 'e055', [5], [6],
    '<p>3. A computer program uses a digital camera to read the words on an item.</p>' +
    '<p>The program can read the words that are written on the item, translate the words to a chosen language and then output the words as audio. For example, when used in a supermarket, the program can output the words written on the labels on products.</p>' +
    '<p>The program uses Artificial Intelligence (AI).</p><p>(a) Explain how AI is used in the computer program described. [4]</p><p>(b) State <strong>two</strong> social benefits of the use of AI in the computer program described. [2]</p>',
    ['(a) One mark per point, up to four. OCR locates letters and converts pixel patterns into characters.',
     'Language processing forms words, checks them against a database and matches them to words in the chosen language. It may predict missing text.',
     'Text-to-speech generates audio waveforms for the words.',
     '(b) Help with sight, language or reading difficulties. One mark each, up to two.'],
    '(a) Optical character recognition finds the letters on the label and converts their pixel patterns into characters. Language processing combines these into words and matches them to words in the chosen language. Text-to-speech generates the corresponding audio waveforms.\n(b) Shoppers with impaired vision can identify products. Shoppers who cannot read the original language can understand the label.');

  paper('PLATE', 'A car park camera', '9618/11 · Oct/Nov 2024 · Q6 · QP p13 · MS p9',
    4, 'Paper practice', 'plate', [13], [9],
    '<p>6. A car park system uses a camera to record the registration number of each car as it enters and leaves the car park.</p><p>Explain how artificial intelligence is used in the car park system to identify the car’s registration number. [4]</p>',
    ['One mark per accepted point, up to four.',
     'Image recognition uses the stored pixels of the camera image to find a region with the expected shape, size or colour of a registration plate.',
     'Optical character recognition analyses pixels inside that region and compares their patterns with known letters and digits.'],
    'The system stores the pixels of the camera image. Image recognition locates the plate by its expected shape and colour. Optical character recognition then compares pixel patterns in that region with known letters and digits to read the registration number.');

  paper('VOICE', 'A restaurant robot', '9618/13 · May/June 2024 · Q7(b) · QP p13 · MS p8',
    3, 'Knowledge recall', 'voice', [13, 13], [8],
    '<p>7. Robots are used to serve food and drink to customers at a restaurant.</p><p>(b) The robot uses Artificial Intelligence (AI) to communicate with the customers. The customers speak to the robot to order their food and drinks.</p><p>Explain how AI will be used in this part of the robot. [3]</p>',
    ['One mark per accepted point, up to three. Speech recognition detects speech. The robot records and analyses the sound.',
     'It compares the recording with stored words or sound waves to find the most probable words.',
     'Natural language processing combines the words, compares them with known sentences and triggers the matching action.'],
    'The robot uses speech recognition to analyse the recorded sound. It compares the recording with stored sound patterns to find the most likely words. It matches the words to a known request and records the order.');

  paper('E7D02', 'A classroom video camera', '9618/13 · Oct/Nov 2025 · Q7(a) · QP p12 · MS p11',
    2, 'Paper practice', 's7-e7d02', [12], [11],
    '<p>7. A digital video camera records students in a classroom. The data is transferred from the digital video camera over the internet to a server. Artificial Intelligence (AI) is used to analyse the video on the server to identify when students are interacting with the lesson and the teacher.</p><p>(a) Describe <strong>one</strong> ethical impact of this use of AI in the classroom. [2]</p>',
    ['Describe one impact. One mark per accepted point, up to two.',
     'Identifying students who struggle could help teachers offer timely, personalised support or find better times for learning.',
     'Constant monitoring could cause anxiety. Students may also object to surveillance or to others receiving their data.'],
    'Constant monitoring puts students under pressure to look attentive. This can increase their anxiety during lessons.');

  paper('E7D03C', 'AI and homework', '9618/11 · Oct/Nov 2025 · Q8(c) · QP p14 · MS p13',
    4, 'Knowledge recall', 's7-e7d03c', [14], [13],
    '<p>8(c) Describe <strong>two</strong> social impacts of students using Artificial Intelligence (AI) to complete their homework. [4]</p>',
    ['Describe two impacts. Both may be positive or both negative. One mark per point, up to four overall.',
     'Extra help can improve results. Learning at their own pace can build students’ confidence.',
     'Risks include weaker reasoning or teamwork, unequal access, false information and isolation.',
     'Schools may need to protect intellectual property or change assessments.'],
    '1. Extra help can improve results. Students who struggle in class may also gain confidence by working at their own pace.\n2. Students who rely on AI to solve problems get less practice in reasoning. They may also stop discussing solutions with classmates, weakening teamwork.');

  window.S7Papers = papers;
})();
