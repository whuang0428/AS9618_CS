(() => {
  'use strict';
  const { section, page, summary, paper, task, pairs, table, lead, prompt, demo, worked, at } = window.S7;

  section('7.1.3 · Copyright legislation');
  demo('copyright', 'Copyright ownership and licence permission',
    lead('Mina wrote a music editor and owns its copyright. Can a school send copies to every club member?'), 2,
    (n, state) => {
      const share = state.grant === 'club';
      return {
        html: '<section class="record">' +
          pairs(['Loop Studio', 'Example agreement'], [
            ['Rights holder', 'Mina · original program code'],
            ['Payment', '£40 received · school account'],
            ['Licence', share ? 'School use plus copies for club members only' : 'One school computer only. No distribution.'],
            ['Club copies', at(n,1,share ? 'Permitted for members' : 'Outside the permission granted')],
            ['Next action', at(n,2,share ? 'Limit distribution to members.' : 'Ask Mina for wider permission first.')]
          ]) + '</section>',
        note: ['Which line tells the club what it can do?', 'Has the copyright owner changed?', 'The payment stays at £40. Change the terms and check the same request again.'][n]
      };
    }, [['grant', 'Licence', {single:'Single computer', club:'Club agreement'}]],
    ['Copyright gives the owner legal rights over the work. A licence sets out what someone else may do with it.']);

  page('unauthorised-copies', 'Copyright legislation and unauthorised copying',
    lead('A shop duplicates Mina’s editor and sells downloads without permission. Each buyer receives a working program. Mina receives nothing.') +
    pairs(['Question', 'Evidence and effect'], [
      ['What is protected?', 'Her original code is intellectual property, a creation protected by law. Another person may write different code for the same idea.'],
      ['Who can object?', 'Mina holds the rights. She can challenge the shop’s unauthorised copying and seek a legal remedy.'],
      ['Why does it matter?', 'The shop competes with her by selling copies of her own work. Stopping those sales can protect her income.']
    ]), 'In many countries copyright arises automatically. Registration is generally unnecessary for protection to begin.');

  summary('copyright-summary', 'Why we need copyright legislation',
    pairs(['Concept', 'Reusable explanation'], [
      ['Ownership', 'Copyright recognises rights in original work such as program code. The owner can control copying and distribution.'],
      ['Legal protection', 'The owner can take legal action over unauthorised copying. This can limit competition from illegal copies.'],
      ['Permission', 'A software licence states the rights and conditions granted to a user. Buying a copy alone does not transfer ownership of the code.'],
      ['Sharing', 'A licence can permit changes or redistribution while copyright remains in force. Check the terms and any legal exceptions.']
    ]));

  worked('rights-example', 'Copyright and licensing · explain a restriction',
    'The club agreement permits copies for members only. A member credits Mina on a public download page. Is the upload allowed?',
    [['Permission', 'Copies for members only.'], ['Audience', 'Anyone can use a public link.']],
    'Naming Mina acknowledges her work. The club licence only allows copies for members, so the uploader needs permission to distribute the program publicly.');

  paper('E054B', 'A programmer’s copyright');
  task('museum', 'An archive of sound effects', 3,
    'A museum owns the copyright in a set of recordings. Its licence lets a studio edit the sounds for a film and sell the film. It forbids selling the recordings separately.<br><br>Can the studio sell the film and a separate pack of the original sounds? Explain each decision and identify who retains copyright in the original recordings.',
    ['Selling the film is expressly permitted.', 'The separate pack involves a forbidden sale of the recordings.', 'The museum retains the rights to the originals.'],
    'The studio may sell the film because the licence allows this use. The pack would sell the recordings separately, which the licence forbids. The museum still owns copyright in the originals.');

  section('7.1.4 · Software licensing');
  page('source', 'Software licences and source code',
    lead('Kit runs a school timetable app. Lessons now end at 16:00. The screen still says 15:30. What would Kit need to change the program?') +
    '<section class="record"><header>Bell · files supplied <span>Example package</span></header>' +
    pairs(['File', 'What Kit can do'], [
      ['Bell.exe', 'Run the executable. The screen displays <code>15:30</code>.'],
      ['Bell.py', 'Read the source code, the instructions a programmer can edit. Find <code>end = "15:30"</code>.'],
      ['LICENCE.txt', 'Check the legal permission to change that line, make a new version and give copies to others.']
    ]) + '</section>', 'Seeing a file and having permission to edit or redistribute it are separate questions.');

  demo('free-software','Free software · Free Software Foundation (FSF)',
    lead('Bell costs £20 with source code included. Decide whether the price rules out free software.'),1,
    n=>({html:pairs(['Actions the licence allows','FSF freedom'],[
      ['Run Bell for any purpose.','0 · Run'],
      ['Study the source and change the end time.','1 · Study and change'],
      ['Give another school an original copy.','2 · Redistribute'],
      ['Share the adapted version with other schools.','3 · Share changes']
    ].map(([act,freedom])=>[act,at(n,1,freedom)])),
      note:n?'Yes, this can be free software. All four freedoms apply. Users need source code to study, modify and share changes.':
        'Which actions need access to the source? Write your verdict before revealing the freedoms.'}));
  page('open-source', 'Open source · Open Source Initiative (OSI)',
    lead('The OSI maintains the Open Source Definition and approves licences that meet it. Compare two offers for the same program.') +
    table(['Bell licence', 'View-only source', 'Open source example'], [
      ['Inspect source', 'Yes', 'Yes'],
      ['Change the end time', 'Forbidden', 'Permitted'],
      ['Share the new version', 'Forbidden', 'Keep copyright notices in copies.'],
      ['Price of download', '£0', '£20']
    ]) + prompt('Which offer lets the second school receive a working 16:00 version?'),
    'Only the second. A licence can meet both the FSF and OSI definitions. These organisations describe standards. Read the actual licence for its conditions.');

  demo('shareware', 'Shareware · evaluation and continued use',
    lead('A shareware licence lets users try software before paying for full or continued use. This offer gives 30 days to test Bell.'), 2,
    n => ({
      html: '<section class="record"><header>Bell · trial account <span>Example terms</span></header>' +
        table(['Licence status', 'Trial · day 30', 'Expired · day 31', 'Paid · day 31'], [
          ['Amount paid', '£0', at(n,1,'£0'), at(n,2,'£25')],
          ['Edit timetable', 'Available', at(n,1,'Locked'), at(n,2,'Available')],
          ['Export to file', 'Locked', at(n,1,'Locked'), at(n,2,'Available')]
        ],'trial') + '</section>',
      note: ['Can Kit test exporting during the trial?', 'The school has made no payment. Which permission just ended?', 'Paying unlocks export. This agreement still gives no right to edit the source code.'][n]
    }), [], ['A trial can limit time, features or both. Some suppliers allow users to share the trial. If the trial ends, check what the licence allows before continuing.']);

  page('commercial', 'Commercial software · licence conditions',
    lead('The school buys a restricted licence for Bell. This is the commercial software model used in these Cambridge questions.') +
    '<section class="record"><header>Bell · subscription <span>School account</span></header>' +
    pairs(['Terms', 'What the school receives'], [
      ['£300 per year', 'Use of the executable on up to 10 computers. An 11th installation needs more permission.'],
      ['Closed source', 'The developer keeps the source code private. Users may neither modify nor redistribute the software.'],
      ['Support included', 'Staff can report faults and obtain updates. The supplier maintains this version.']
    ]) + '</section>', 'The developer earns fees and can retain control of the program. Paid support can also accompany open source software.');

  summary('licences-summary', 'Free software, open source, shareware and commercial software',
    table(['Type', 'Source and changes', 'Copies', 'Payment'], [
      ['Free software · FSF', 'Run for any purpose. Study and edit the source code.', 'Share original and changed copies.', 'May be sold.'],
      ['Open source · OSI', 'Obtain the source code and adapt it.', 'Redistribute under the terms.', 'Copies or services can cost money.'],
      ['Shareware', 'Trial may limit features or time. Check editing rights.', 'Check which version may be shared.', 'Try before buying.'],
      ['Commercial example', 'Source withheld. Users cannot alter the program.', 'Sharing restricted. Installation limits may apply.', 'Usually a fee with support and updates.']
    ], 'licences'), 'The Free Software Foundation and Open Source Initiative are organisations. Their definitions overlap.');

  summary('benefits-summary', 'Software distribution · benefits and trade-offs',
    table(['Offer', 'User', 'Developer'], [
      ['Shareware', 'Test suitability before paying. Some features may be locked.', 'A free trial attracts buyers and referrals. Reports from different devices reveal bugs to fix.'],
      ['Commercial example', 'Support usually helps to fix problems. Thorough testing can mean fewer faults.', 'Fees provide income. Restrictions protect rights and limit editing and resale.'],
      ['Free or open source', 'Adapt the source and share improvements under the terms.', 'Can sell support while users keep the right to modify code.']
    ]), 'Trial software still has copyright protection. Test permitted changes. A timetable edit could display the wrong start time and cause a missed lesson.');

  demo('offers', 'Software licences · matching the requirements',
    lead('Kit has £400 for a year of use. The school must edit Bell and send its version to a partner. Some offers promise a reply within four working hours.'), 3,
    (n, state) => {
      const support = state.support === 'yes';
      const rows = Object.keys(section7Models.licenceOffers).map((key, i) => {
        const offer = section7Models.licenceOffers[key];
        const result = section7Models.compareLicence(key, {support, maxAnnualFee:400});
        return [['A · Open','B · Open','C · Closed','D · Trial'][i],
          offer.trialDays ? '30 days' : '£' + offer.annualFee + '/yr',
          at(n,1,result.checks[1].meets && result.checks[2].meets ? 'Both' : 'Neither'),
          at(n,2,offer.support ? 'Yes' : 'No'), at(n,3,result.fits ? '<b>Fits</b>' : 'Fails')];
      });
      return {
        html: table(['Offer','Cost','Edit & share','4 h reply','Result'], rows,'offers'),
        note: ['Which offer lacks a full-year price?', 'A and B allow both changes and sharing if notices are retained. Which may have a support contract?',
          'Check the reply requirement. A reply time does not guarantee a repair time.',
          support ? 'B covers all needs. The £400 buys support. Switch the reply requirement off and predict the change.' :
            'A and B both fit. A saves £400 if the school can maintain the app itself.'][n]
      };
    }, [['support','Four-hour reply',{yes:'Required',no:'Optional'}]]);

  summary('choice-summary', 'How to justify a software licence',
    pairs(['Look for the need', 'Explain the fit'], [
      ['Local adaptation', 'Free or open source terms allow access to source code and changes. Check redistribution conditions for the modified version.'],
      ['Income from support', 'A developer can charge for updates while allowing users to change the program. Payment alone does not tell you who can edit.'],
      ['Evaluation', 'Shareware can attract users who want to test suitability before paying. Check whether the trial contains the required feature.'],
      ['Control over sales', 'A restricted commercial licence can charge per copy and prohibit editing or resale. Copyright can support action against illegal copies.']
    ]), 'Identify a type, cite a permission or restriction and show how it meets this user’s need.');

  worked('licence-example', 'Licence choice · justify a recommendation',
    'A school now needs only a two-week evaluation. It must test export before paying. Is the Bell trial suitable?',
    [['Check duration', '14 days fits within the 30-day trial.'], ['Check functionality', 'Export is locked until purchase.']],
    'Reject this trial. It lasts long enough, but the school cannot test export before paying. Ask for a trial that includes export.');

  paper('TYPES', 'Three software descriptions');
  paper('FREE', 'A free software release');
  paper('COMM', 'A commercial software licence');
  paper('E7D01', 'Two ways to distribute software');
  paper('E054A', 'Software for a business');
  paper('GAMES', 'Publishing a computer game');
  task('patch', 'A patch for a partner school', 4,
    'A supplier lets a college run a program for any purpose, read and change its source code, and give away the original. It bans sharing modified copies.<br><br>Which FSF freedom is missing? Does the offer meet the OSI requirement for distributing modified programs? [2]<br>A partner needs the college’s new timetable feature tomorrow. Recommend what the college should do and explain why. [2]',
    ['Users lack the freedom to distribute their changed version.', 'A blanket ban on distributing modified programs fails the open source requirement.', 'Seek new terms or choose a suitable alternative.', 'Sending the unchanged original would omit the feature.'],
    'The college cannot share its modified version, so freedom 3 is missing. The ban also rules out open source status. Ask for written permission to distribute the changed program because the original lacks the partner’s feature.');
})();
