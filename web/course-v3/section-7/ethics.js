(() => {
  'use strict';
  const { section, page, summary, paper, task, pairs, table, prompt, lead, demo, worked, at } = window.S7;
  section('7.1.1 · Professional ethical bodies');

  demo('professional-ethics', 'Why computing professionals need ethics',
    lead('Leo cannot see exam notices clearly. Omar tests an app that reads them aloud. The school will use his report to decide if a teacher still needs to check dates with Leo.'), 2,
    n => ({
      html: pairs(['Reading assistant', 'What Omar knows'], [
        ['Exam room', 'The app reads “Room 12” correctly.'],
        ['Exam day', 'The notice says <b>Monday</b>. The app says <b>Tuesday</b>.'],
        ['Manager', '“We need to release the app today. Only report the tests that passed.”'],
        ['Risk to Leo', at(n, 1, 'His teacher might stop checking dates. Leo could miss his exam.')],
        ['Omar’s decision', at(n, 2, 'Omar reports the error. The teacher checks dates until the fix passes a retest.')]
      ]),
      note: [
        'Imagine you are Omar. What would you write in the report to the school, and why?',
        '“The app read Room 12 correctly.” This is true. Why could it still mislead the school?',
        'Professional ethics helps us judge right and wrong at work. Omar has a duty to report the risk honestly, even under pressure.'
      ][n]
    }));

  demo('professional-duties', 'Professional duties and legal compliance',
    lead('Omar checked the exam date. He has no training in sound testing. Should he sign this report?'),4,
    n=>({html:n?pairs(['Pressure','A responsible response'],[
      ['Manager: certify sound quality.','Competence. Refer the test to an audio expert.'],
      ['Leo made a private voice sample. A supplier wants it.','Confidentiality. Share only with authorised reviewers.'],
      ['Separate case: Omar helps a school choose a supplier. One offers him a gift.','Conflict of interest. Report the gift. It could bias his choice.'],
      ['Back at the app company, the manager insists that Omar sign.','Accountability. Justify the report and correct errors.']
    ].map(([request,reply],i)=>[request,at(n,i+1,reply)])):
      '<section class="record"><header>Release review <span>Manager · today</span></header><blockquote>“Certify the sound quality in noisy rooms so we can release today.”</blockquote></section>',
      note:n===4?'The law sets enforceable rules. How might a lawful choice still harm Leo?':'Write a response before revealing the evidence.'}));
  page('bcs', 'BCS · British Computer Society',
    lead('A professional body is an organisation that supports people in a profession and sets standards for their work. BCS serves computing professionals.') +
    pairs(['BCS Code of Conduct', 'How Omar can apply it'], [
      ['Public interest', 'Tell the school the app gave the wrong date so Leo can get to his exam on time.'],
      ['Competence and integrity', 'Say which tests he can perform honestly and ask a specialist to check the rest.'],
      ['Duty to the client', 'Give the school accurate results while protecting private recordings.'],
      ['Duty to the profession', 'Show other testers how to check spoken dates against the original notices.']
    ]), 'A code of conduct is a written standard for behaviour. It gives Omar a reason he can cite when asked to hide the test.');

  page('ieee', 'IEEE · Institute of Electrical and Electronics Engineers',
    lead('IEEE brings together engineers and technology professionals, including people who work in computing. Its Code of Ethics applies to decisions in their work.') +
    pairs(['Duty', 'How an IEEE member can review Omar’s report'], [
      ['Public welfare', 'Warn the school promptly that pupils could miss an exam.'],
      ['Honest claims', 'Include both results. The app read the room number correctly but got the day wrong.'],
      ['Fair treatment', 'Credit Omar for finding the fault and listen to his concerns.']
    ]) + prompt('A supplier points to the developer’s IEEE membership. Which piece of evidence about the app is still missing?'),
    'Omar still needs a passing retest. Membership alone cannot establish that this version works.');

  summary('ethics-summary', 'Professional ethics and codes of conduct',
    pairs(['Why it matters', 'What a professional can explain'], [
      ['Specialist knowledge', 'Users cannot inspect every system. Honest advice lets them make informed decisions.'],
      ['Public interest', 'Protect safety and privacy even under pressure. Disclose personal interests that could distort advice.'],
      ['Code of conduct', 'States expected behaviour and what good practice looks like in difficult situations.'],
      ['Accountability', 'Clear standards help people understand consequences and give a basis for investigating misconduct.'],
      ['Trust', 'Competent, fair work makes the workplace safer and gives the public reason to trust the profession.']
    ]), 'Legal compliance alone may leave a professional with a choice. Consider the harm each option could cause.');

  summary('membership-summary', 'BCS and IEEE · why join a professional body?',
    lead('<b>BCS</b> · British Computer Society<br><b>IEEE</b> · Institute of Electrical and Electronics Engineers<br>Both publish standards for members.') +
    table(['Benefit', 'How it helps', 'What non-members may miss'], [
      ['Shared code', 'Written guidance helps members decide. Clients know the standard.', 'A second opinion before a mistake leads to legal action.'],
      ['Training', 'Courses keep technical skills current.', 'A chance to learn new methods.'],
      ['Contacts', 'Peers can discuss a difficult case.', 'Potential contacts or jobs.'],
      ['Advice', 'Some bodies offer help with a complaint.', 'Legal advice if challenged.'],
      ['Status', 'An entry exam can demonstrate competence.', 'Evidence that builds client trust.']
    ]), 'Services depend on membership grade. Members still answer for their decisions.');

  worked('membership-example', 'Professional membership · explain a benefit',
    'Omar has never tested a reading app in a noisy room. Explain how a professional body could help.',
    [['Explain', 'Give a benefit and show what difference it makes.'], ['New conditions', 'He needs a way to test unfamiliar background noise.']],
    'A training course could teach Omar to test against background noise. He could then warn the school if pupils cannot hear key words in a busy room.');

  paper('E051', 'A programmer joins a professional body');
  paper('E052', 'A code of conduct');
  paper('NOBODY', 'A programmer’s membership decision');

  task('independent-review', 'The review panel', 4,
    'A council needs an independent review of a voting app. A bidder paid Jan to design the app. Jan says, “I belong to IEEE, so I can approve it myself.”<br><br>Give the full names of IEEE and BCS. [2]<br>Explain what Jan should do about the payment and why. [2]',
    ['One mark for each full name.', 'Declare the paid relationship or step aside for an independent review.', 'Link personal gain to a risk of biased advice.'],
    'IEEE is the Institute of Electrical and Electronics Engineers. BCS is the British Computer Society. Jan should disclose the payment and let an independent reviewer decide. The payment could bias Jan’s recommendation.');

  section('7.1.2 · Ethical and unethical actions');
  demo('record-error', 'Ethical and unethical actions · a patient record',
    lead('Patients can see the booking screen. Tester Ben spots a fault. Asha retests it. At noon the manager will use her log to decide whether to launch.'), 3,
    n => ({
      html: n===0?'<section class="record"><header>Appointments <span>Fictional test · 09:00</span></header>'+
        '<div class="visit-test"><div>Selected patient<strong>42 · Dev</strong></div>'+
        '<div>Record displayed<strong>24 · Lee</strong></div></div></section>':table(['Event', 'Asha reports it', 'Asha hides it'], [
        ['09:00 · test', '42 selected · 24 shown', '42 selected · 24 shown'],
        ['10:00 · log', at(n,1,'Fail · Ben credited'), at(n,1,'Pass · report omitted')],
        ['12:00 · release', at(n,2,'Old system stays in use'), at(n,2,'New version goes live')],
        ['13:00 · desk', at(n,3,'42 sees record 42'), at(n,3,'42 sees record 24')]
      ], 'compare'),
      note: ['Which patient could see another person’s details? Write the 10:00 log.', 'Which version will staff use if the manager trusts the log?',
        'The old version selects the correct record. What will patient 42 see on each screen?',
        'Waiting costs staff time. Hiding the fault exposes another patient’s details and could lead to a wrong booking.'][n]
    }), [], ['A stakeholder is anyone affected by the decision. Patient 24 is affected even while away from the hospital.']);

  page('feedback', 'Professional responsibility · constructive criticism',
    lead('Ben recalls opening record 24 first. How could Asha help a tester check whether the order matters?') +
    table(['Review log', 'What the next tester learns'], [
      ['“Ben got it wrong.”', 'No one knows what to repeat or what failed.'],
      ['“Select 42 after 24. The name still belongs to 24.”', 'A tester can repeat the steps and check the displayed name.'],
      ['“Ben found this. Please retest both orders.”', 'Ben receives credit. The team can check that the fix works in each order.']
    ]), 'Constructive criticism describes how work can improve. Listen to feedback from junior and senior staff on the same evidence.');

  summary('duties-summary', 'Responsibilities to colleagues and the public',
    table(['Duty', 'Towards colleagues', 'Towards the public'], [
      ['Fairness', 'Judge work on evidence to avoid discrimination.', 'Treat users fairly and check who might be excluded.'],
      ['Honesty', 'Credit contributions so colleagues feel valued.', 'Describe limits accurately so users can judge whether to rely on the software.'],
      ['Quality', 'Offer and accept constructive criticism to improve the work.', 'Report risks to protect health, safety and welfare.'],
      ['Support', 'Help colleagues learn the skills they need.', 'Protect personal records so others cannot read them without permission.']
    ]), 'For each group, say what the professional does and how that affects the people in that group.');

  page('access', 'Ethical use of a network',
    lead('The drama club shares a computer room. Nia can open the cast folder. She finds another team’s private notes beside the rehearsal script.') +
    pairs(['What Nia sees', 'A choice she can defend'], [
      ['Private notes', 'Close the file and report the access mistake. Forwarding a screenshot would spread private information.'],
      ['A useful paragraph', 'Ask to use it and credit its author. Claiming someone else’s work as your own is plagiarism.'],
      ['An unkind group post', 'Refuse to join in and report repeated harassment. Online bullying can drive a member away.']
    ]), 'Technical access to a folder does not by itself give permission to use every file.');

  summary('network-summary', 'Network ethics and privacy',
    pairs(['Consideration', 'What responsible use involves'], [
      ['Authorisation', 'Use only the accounts and files you are allowed to access.'],
      ['Privacy', 'Keep personal information private and check permission before passing it on.'],
      ['Acceptable use', 'Follow the organisation’s network rules. Use the connection for legitimate, lawful purposes.'],
      ['Respect', 'Do not use social tools to bully or harass others.'],
      ['Authorship', 'Acknowledge sources and submit your own work to avoid plagiarism.'],
      ['Shared devices', 'Keep software updated to reduce the risk of spreading malicious software.']
    ]));

  summary('consequences-summary', 'Ethical decisions and their consequences',
    table(['Ask', 'Responsible action', 'If the risk is ignored'], [
      ['Who relies on the result?', 'Report a limitation so a user can choose a safer alternative.', 'An uninformed user may trust the wrong result.'],
      ['What changes now?', 'A check may delay service or require extra work.', 'Meeting a deadline can leave the fault in use.'],
      ['What happens later?', 'A correction can prevent repeat harm and preserve trust.', 'Repeated errors can cause complaints and loss of trust.']
    ]), 'Justify a safeguard by saying who will check what, when they will check it and which harm it reduces.');

  worked('judgement', 'Ethical judgement · justify a safeguard',
    'Selecting patient 42 showed record 24. Would asking another clerk to recheck the same screen protect patients? A verified register is available.',
    [['Risk', 'A second look at the same faulty screen may repeat the error.'], ['Available alternative', 'Staff can check the patient number in a separate, verified register.']],
    'Use the verified register before showing any details. If staff cannot check every record, keep the faulty screen closed. This delays bookings but protects the other patient’s privacy.');

  paper('E053', 'A programmer’s responsibilities at work');
  paper('E7D03B', 'A personal computer on a school network');
  task('trip', 'A weekend trip', 4,
    'A coach needs to locate cyclists during a weekend ride. The app can share locations with the coach during the ride or publish a permanent public map of every ride.<br><br>Compare one consequence of each choice for the riders. [2]<br>Recommend one setting and justify a safeguard for the end of the ride. [2]',
    ['Link limited access to rescue or privacy.', 'Explain what the public history exposes.', 'Choose a setting that meets the stated need.', 'Explain how a specific control limits exposure afterwards.'],
    'Sharing with the coach helps locate a missing rider. A public history could reveal riders’ home addresses. I would use the coach-only setting and stop sharing at the finish so nobody can follow riders home.');
})();
