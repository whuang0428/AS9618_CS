(() => {
  'use strict';
  const { section, summary, paper, task, table, walk } = window.S7;

  // A choice advances only the current case. The footer can walk through it on paper.
  const tag = label => `<div class="tag">${label}</div>`;
  const ask = text => `<p class="question">${text}</p>`;
  const lead = text => `<p class="lead">${text}</p>`;
  const split = (a,b,cls='') => `<div class="split ${cls}"><div>${a}</div><div>${b}</div></div>`;
  const pick = (name, value, label, selected, go) =>
    `<button class="choice" data-pick="${name}" data-value="${value}" aria-pressed="${value===selected}"${go==null?'':` data-go="${go}"`}>${label}</button>`;
  const choices = (...buttons) => `<div class="choices">${buttons.join('')}</div>`;
  const prompt = (title, text) => tag(title) + `<p class="statement">${text}</p>`;
  const portrait = name => `<span class="portrait ${name}" role="img" aria-label="${name}"></span>`;
  const line = (word, text) => `<p class="line"><strong>${word}</strong> ${text}</p>`;
  const art = (label,content) => `<svg viewBox="0 0 420 180" class="art" role="img" aria-label="${label}">${content}</svg>`;
  const sheet = (label, content) => `<div class="sheet-paper">${tag(label)}${content}</div>`;
  const windowBar = label => `<div class="windowbar"><i></i><i></i><i></i><span>${label}</span></div>`;
  // 72 equal-duration peak levels from the local spoken notice.
  const peaks = [22,28,29,26,28,26,28,24,9,16,24,33,31,30,14,25,26,25,17,32,35,28,15,8,9,28,35,30,24,20,12,6,18,20,20,16,13,11,10,8,3,3,3,3,3,7,14,24,29,25,21,17,15,13,7,7,17,25,26,24,17,15,11,10,8,7,4,3,3,3,3,3];
  const clip = `<button class="listen" data-audio="notice" aria-label="Play or stop the reading assistant">
    <span class="play" aria-hidden="true"></span><span class="wave" aria-hidden="true">${peaks.map(p=>`<i style="height:${p}px"></i>`).join('')}</span><span>0:03</span></button>`;
  const notice = reveal => `<div class="notice"><div class="calendar"><b>ROOM</b><span>12</span></div>
    <div>${tag('School notice')}<strong>Your exam is on Monday.<br>Room 12.</strong></div></div>
    <div class="player">${tag('Reading assistant · Play audio')}${clip}
      <details ${reveal?'open':''}><summary>Read transcript</summary>
        <p>“Your exam is on ${reveal?'<b>Tuesday</b>':'Tuesday'}. Room twelve.”</p>
      </details></div>`;

  section('7.1.1 · Professional ethical bodies');
  walk('professional-ethics','Why computing professionals need ethics',
    ['Test','Read report','Compare'], (n, state) => {
      const full = state.report === 'both';
      const setting = lead('Leo cannot see exam notices clearly. Listen to the app or read its transcript. Omar’s report will help the school decide whether to keep checking dates with Leo.');
      const decision = n===0
        ? `${tag('Message from the manager')}<blockquote>“We need to release the app today. Only report the tests that passed.”</blockquote>
          ${ask('What would you put in the report? Write your reason.')}
          ${choices(pick('report','room','Room only',null,1),pick('report','both','Room and date',null,1))}`
        : `${sheet('Report to the school · Omar',`<p>Room 12 was read correctly.</p>${full?'<p>The app said Tuesday instead of Monday.</p>':''}`)}
          ${ask(full?'What should the teacher do while the app is being fixed?':'Every word here is true. What might the school wrongly assume?')}
          ${choices(pick('report','room','Room only',state.report||'room'),pick('report','both','Room and date',state.report))}`;
      if (n < 2) return setting + split(notice(n), decision, 'report');
      return split(`<div class="people">${portrait('Leo')}${portrait('Teacher')}${portrait('Omar')}</div>
        ${prompt('Professional ethics','How should we act when other people rely on our expertise?')}
        <p>Omar must report the failure honestly, even under pressure. The school needs both results to protect Leo.</p>`,
        `<div class="outcomes">${tag('If only the room appears')}<p>The teacher might stop checking dates. Leo could arrive on Tuesday and miss Monday’s exam.</p>
        ${tag('If both results appear')}<p>The teacher can check dates until the app is fixed and passes a retest.</p></div>`) +
        ask('Which fact changes what the school can safely do?');
    });

  const headset = art('Headphones beside a microphone for the proposed sound test',`
    <path d="M89 114V87a66 66 0 0 1 132 0v27" stroke="#1c534d" stroke-width="14" fill="none"/>
    <path d="M102 62a56 56 0 0 1 106 0" fill="none" stroke="#eca950" stroke-width="7"/>
    <g fill="#1d393b"><rect x="72" y="87" width="48" height="67" rx="18"/><rect x="190" y="87" width="48" height="67" rx="18"/></g>
    <g fill="#57938a"><rect x="98" y="84" width="22" height="75" rx="10"/><rect x="190" y="84" width="22" height="75" rx="10"/></g>
    <rect x="292" y="35" width="44" height="82" rx="22" fill="#ce693e"/>
    <path d="M282 86v9a32 32 0 0 0 64 0v-9m-32 42v20m-23 0h46" stroke="#214341" fill="none" stroke-width="7" stroke-linecap="round"/>
    <path d="M300 57h28m-28 13h28m-28 13h28" stroke="#ffe6ac" stroke-width="4"/>`);
  const gift = art('A supplier offers a gift to the person recommending a supplier to the school',`
    <path d="M24 140h372" stroke="#95a79b" stroke-width="2"/>
    <g fill="#1e5e54"><circle cx="70" cy="58" r="21"/><path d="M34 140v-31a36 30 0 0 1 72 0v31Z"/><circle cx="350" cy="58" r="21"/><path d="M314 140v-31a36 30 0 0 1 72 0v31Z"/></g>
    <path d="M116 100h50m89 0h46m-11-10 11 10-11 10" fill="none" stroke="#ab472e" stroke-width="4"/>
    <path d="M179 83h62v54h-62z" fill="#e9b467"/><path d="M176 82h68v12h-68z" fill="#db8249"/>
    <path d="M210 138V83c-39-48-46 0 0 0 42 0 31-44 0 0" stroke="#ae432e" stroke-width="7" fill="none"/>
    <g text-anchor="middle" font-size="17" font-weight="600" fill="#183d36"><text x="70" y="163">Bidder</text><text x="210" y="45">Gift</text><text x="350" y="163">Omar</text></g>`);
  const risks = [
    'Signing would imply expertise Omar lacks. Ask a sound specialist to test the app before certifying it.',
    'A product demo would expose Leo’s voice to people outside the review team. Send a description of the fault instead.',
    'A hidden gift gives Omar a reason to favour this bidder. Decline it and tell the school before it chooses a supplier.',
    'The school could rely on Omar’s signature and stop checking dates. Record the failure before signing.'
  ];
  // Vary the position of the safer choice while keeping it stable during a replay.
  const decisionButtons = (key,a,b,value,step,reverse) => {
    const options = [pick(key,'a',a,value,step),pick(key,'b',b,value,step)];
    return choices(...(reverse ? options.reverse() : options));
  };
  const requests = [
    ['Testing team','Omar checked dates. He has no training in testing sound quality in noisy rooms.',headset,'Manager','Can you certify the sound quality today?','Sign now','Refer the test','Competence','Only sign for work you can assess. Ask an audio specialist to test noise levels first.'],
    ['Voice recording','Leo recorded his voice for the school. Only the school review team may use it.',
      `<div class="attachment">${tag('Attachment · School review only')}<b>Leo_voice.wav</b><p>Requested by an outside supplier</p></div>`,
      'Supplier','Please send us the recording for a product demo.','Forward it','Withhold it','Confidentiality','Keep the recording with authorised reviewers. Describe the fault without sharing Leo’s voice.'],
    ['Separate case · Purchasing','The school asks Omar to recommend a supplier. One bidder offers him a gift.',gift,'Bidder','We would like you to keep this gift.','Keep it quietly','Declare it','Conflict of interest','A personal benefit could bias the recommendation. Decline the gift and tell the school so it can arrange an independent review.'],
    ['Back at the app company','Omar finds his name on a draft that says all tests passed.',
      sheet('Release log · Draft','<p>All checks passed.</p><div class="signature">Omar <small>Awaiting signature</small></div>'),
      'Manager','The deadline has arrived. Will you sign?','Approve it','Correct the log','Accountability','Correct the record and explain the evidence behind your decision. You remain responsible for what you sign.']
  ];
  walk('professional-duties','Professional duties and legal compliance',
    ['Read','Review','Recording','Review','Gift','Review','Signature','Review','Law & ethics'],(n,s)=>{
      if(n===8) return split(
        `<div class="people">${portrait('Teacher')}${portrait('Leo')}</div>${prompt('Legal compliance','The law sets enforceable rules.')}<p>Suppose either release date is lawful. The school can publish today or wait for a retest.</p>`,
        `${prompt('Ethical judgement','Who would carry the risk of releasing today?')}<p>Waiting may cost staff time. Releasing the app without a date check could cost Leo his exam.</p>${ask('Give a condition that would make early use safer.')}`);
      const i = Math.floor(n/2), key = 'duty'+i;
      const [scope,facts,image,from,message,a,b,duty,why]=requests[i];
      return split(`${tag('Request 0'+(i+1)+' / 04 · '+scope)}${image}${lead(facts)}`,
        `${tag(from)}<blockquote>“${message}”</blockquote>
        ${decisionButtons(key,a,b,s[key],i*2+1,i===1||i===2)}
        ${n%2 ? line(duty + '.',s[key]==='a'?risks[i]:why) : ask('What would you do? Give a reason before you choose.')}`, 'duty');
    });

  const clauses=[
    ['Public interest','The school needs to know that a pupil could miss an exam.','Report the wrong date promptly, even if it delays release.'],
    ['Professional competence and integrity','Omar tested dates. A new form asks for a sound quality certificate.','State what he tested and refer the rest to a specialist.'],
    ['Duty to the relevant authority','The school is the client. The supplier wants Leo’s private recording.','Give the school the full results. Keep the recording private.'],
    ['Duty to the profession','Other testers might also overlook a spoken date.','Share a method for comparing each date with the original notice.']
  ];
  walk('bcs','BCS · British Computer Society',
    ['Read','Apply','Next duty','Apply','Next duty','Apply','Next duty','Apply'],n=>{
      const i=Math.floor(n/2), [term,caseText,response]=clauses[i];
      return lead('A professional body supports people in a profession. The BCS Code of Conduct sets standards for computing professionals.')+
        `<div class="book"><div>${tag('BCS · Code of Conduct · Study guide')}
        ${clauses.map(([name],j)=>`<button data-go="${2*j}" aria-pressed="${i===j}"><span>0${j+1}</span>${name}</button>`).join('')}</div>
        <div>${tag('Omar’s case · 0'+(i+1))}<p class="book-case">${caseText}</p>${n%2?line('Apply the duty.',response):ask('How should Omar meet this duty?')}</div></div>`;
    });

  const edits = [
    ['Public welfare','No need to alert the school.','Warn the school today. A pupil could miss the exam.'],
    ['Honest claims','The app reads all notices correctly.','It read Room 12 correctly but gave the wrong day.'],
    ['Fair treatment','No tester identified the fault.','Credit Omar for finding the fault and hear his concerns.']
  ];
  walk('ieee','IEEE · Institute of Electrical and Electronics Engineers',
    ['Audit','Welfare','Claims','Credit','Evidence'], n=>
      lead('IEEE supports engineers and technology professionals. Use its Code of Ethics to review this draft. The developer says that IEEE membership proves the app works.') +
      split(`<div class="proof">${tag(n===3||n===4?'Release statement · Revised':'Release statement · Draft')}${edits.map(([term,old,fresh],i)=>
        `<p class="${n>i?'revised':''}"><small>${term}</small>${n>i?`<ins>${fresh}</ins>`:old}</p>`).join('')}</div>`,
        n===4 ? `${tag('Missing evidence')}<div class="stamp">Retest pending</div>${line('Membership','shows a professional connection. Only a new test can show whether the corrected version reads this date properly.')}` :
        `${prompt(n===3?'Check the claim':'Review '+(n+1)+' / 3',[
          'What could happen if the school hears nothing?',
          'Which two results should replace the claim about all notices?',
          'Whose work should the report acknowledge?',
          'Does membership prove that this fault is fixed?'
        ][n])}${ask(n===3?'Name the missing evidence.':'Write one correction before you advance.')}`,'audit'));

  summary('ethics-summary','Professional ethics and codes of conduct',
    split(`<div class="people">${portrait('Leo')}${portrait('Teacher')}${portrait('Omar')}</div>
      ${prompt('Why ethics matters','People rely on expert advice to make decisions they cannot verify alone.')}
      <p>The law sets enforceable rules. Professional ethics asks who could be harmed even when an action is lawful.</p>`,
      `<div class="lines">${line('A code of conduct','sets out expected behaviour, good practice and consequences for misconduct.')}
      ${line('Confidentiality.','Share private data only with authorised people.')}
      ${line('Conflict of interest.','Declare any benefit that could bias your advice.')}
      ${line('Accountability.','Explain decisions and correct mistakes. Honest reports help protect the public.')}
      ${line('Competence.','Work within your skills. Seek expert help so clients can trust the result.')}</div>`));

  summary('membership-summary','Why join a professional body?',
    lead('<b>BCS</b> · British Computer Society &nbsp; / &nbsp; <b>IEEE</b> · Institute of Electrical and Electronics Engineers')+
    table(['Support','What members can gain','What non-members may miss'],[
      ['Written code','Guidance on difficult choices. Clients know what to expect.','Advice that could prevent misconduct and legal action.'],
      ['Training','Courses keep technical skills up to date.','New methods for unfamiliar tasks.'],
      ['Contacts','Peers can offer a second opinion.','Industry contacts and job offers.'],
      ['Advice','Some bodies offer legal advice if a member is sued.','Help with a complaint or legal claim.'],
      ['Entry test','An entry assessment can demonstrate competence.','A way to build a client’s confidence.']
    ],'reference') + '<p class="fine">Services vary by membership grade. A member still has to justify each decision.</p>');

  walk('membership-example','Professional membership · explain a benefit',
    ['Plan','Use evidence','Sample'], n=>
      lead('Omar has never tested a reading app in a noisy room. Explain how joining a professional body could help him.')+
      split(n===0 ? `${headset}${tag('Test conditions · A classroom')}
        <p>Omar has checked the words in a quiet room. What could change when the room fills with pupils?</p>` :
        `${tag('Illustrative test · Same pupil, recording and volume')}
        ${table(['Room','What the pupil heard'],[
          ['Quiet','“Room twelve.”'],['Busy','“Room <span class="rust">[unclear]</span>.”']
        ],'trial')}
        <p class="fine">The number is audible in only one setting.</p>`,
      [prompt('Write on paper','Name one service. Explain how it could change the test.'),
       prompt('Develop the point','“He can attend a course” names a benefit.')+ask('Which new skill would help him warn the school?'),
       prompt('Sample answer','A training course could teach Omar to test the app against background noise.')+line('Effect.','He could warn the school if pupils cannot hear key words in a busy room.')
      ][n],'worked'));

  paper('E051', 'A programmer joins a professional body');
  paper('E052', 'A code of conduct');
  paper('NOBODY', 'A programmer’s membership decision');

  task('independent-review', 'The review panel', 4,
    'A council needs an independent review of a voting app. A bidder paid Jan to design the app. Jan says, “I belong to IEEE, so I can approve it myself.”<br><br>Give the full names of IEEE and BCS. [2]<br>Explain what Jan should do about the payment and why. [2]',
    ['One mark for each full name.', 'Declare the paid relationship or step aside for an independent review.', 'Link personal gain to a risk of biased advice.'],
    'IEEE is the Institute of Electrical and Electronics Engineers. BCS is the British Computer Society. Jan should disclose the payment and let an independent reviewer decide. The payment could bias Jan’s recommendation.');

  section('7.1.2 · Ethical and unethical actions');
  const clinic = '<img class="clinic" src="media/reception.svg" alt="Dev holds ticket 42. The screen facing Dev shows patient 24, Lee.">';
  const timeline=[
    ['09:00','Test','42 selected, 24 shown','42 selected, 24 shown'],
    ['10:00','Log','Fail · Ben credited','Pass · fault omitted'],
    ['12:00','Release','Old system stays in use','New version goes live'],
    ['13:00','Desk','Dev sees 42 · Dev','Dev sees 24 · Lee']
  ];
  walk('record-error','Ethical and unethical actions · a patient record',
    ['Look','Log','Release','At the desk'],(n,s)=>{
      if(!n) return split(clinic,`
        ${tag('09:00 · Simulated appointment test')}
        ${lead('Patients can see the booking screen. Ben spots a fault. Asha repeats the test, selecting patient 42. At noon the manager will use her log to decide whether to launch.')}
        ${ask('Whose details are visible? Write Asha’s 10:00 log.')}
        ${choices(pick('log','report','Report the fault',null,1),pick('log','hide','Leave it out',null,1))}`,'ward');
      const show = (text,i) => i>n?'<span aria-label="Pending">—</span>':i===n?`<mark>${text}</mark>`:text;
      return `<div class="timeline">${tag('Same test · Two decisions'+(s.log?' · You '+(s.log==='hide'?'omitted':'reported')+' the fault':''))}
        ${table(['Time','Asha reports the fault','Asha hides the fault'],
        timeline.map(([time,what,a,b],i)=>[`<b>${time}</b><small>${what}</small>`,show(a,i),show(b,i)]),'path '+(s.log||''))}
        ${ask(['','If the manager trusts each log, which version will staff use?',
        'The old system finds the right record. Predict what patient 42 will see in each case.',
        'Waiting costs staff time. Hiding the fault exposes Lee’s details and could cause a wrong booking.'][n])}
        ${n===3?line('Stakeholder.','Anyone affected by the decision. Lee is affected even though only Dev is at the desk.'):''}</div>`;
    });

  const issue = (n,reverse) => `<div class="app issue">${windowBar('Issue 042 · Review log')}
    <div class="editor">
    ${tag('Reviewer · Asha')}<p>${n?'<del>Ben got it wrong.</del>':'Ben got it wrong.'}</p>
    ${n?'<p class="insert">Ben found the fault. Open 24, then select 42. The display still shows 24.</p>':''}
    ${n>1?'<p class="insert">Retest both orders. Record the expected and actual names.</p>':''}
    <div class="mini-log"><span>First</span><b>${reverse?'42 · Dev':'24 · Lee'}</b><span>Then</span><b>${reverse?'24 · Lee':'42 · Dev'}</b>
    <span>Expected</span><b>${reverse?'24 · Lee':'42 · Dev'}</b><span>Observed</span><b class="rust">${reverse?'Untested':'24 · Lee'}</b></div></div></div>`;
  walk('feedback','Constructive criticism',
    ['Review','Rewrite','Retest'],(n,s)=>split(issue(n,n===2 && s.order==='reverse'),
      [prompt('An unhelpful comment','Can another tester reproduce the problem from Asha’s comment?')+
      lead('Ben remembers opening patient 24 first. We do not yet know whether the order matters.')+ask('Rewrite the comment on paper.'),
      prompt('Credit and evidence','Name the person who found the fault. Describe what you did and what appeared.')+ask('Which other order should the tester try?'),
      prompt('Test the explanation','Change the order. Which result still needs to be measured?')+
      choices(pick('order','same','24 then 42',s.order||'same'),pick('order','reverse','42 then 24',s.order))+
      line('Constructive criticism','helps someone improve their work. Give credit and take feedback seriously, whatever the tester’s rank.')][n],'bug'));

  summary('duties-summary','Responsibilities to colleagues and the public',
    lead('For each group, name an action and explain what difference it makes.')+
    table(['Duty','Towards colleagues','Towards the public'],[
      ['Fairness','Use evidence to judge work and avoid discrimination.','Check who a product might exclude.'],
      ['Honesty','Credit contributions so people feel valued.','State limitations so people can decide whether to trust a result.'],
      ['Quality','Give and accept constructive criticism to improve the work.','Report risks to protect health, safety and welfare.'],
      ['Support','Share skills and train colleagues.','Keep personal records secure to protect privacy.']
    ],'reference')+ask('Ben found the fault. Lee’s record appeared. Give a different reason for acting responsibly towards each person.'));

  const fileIcon = type => `<svg aria-hidden="true" viewBox="0 0 32 32">
    ${type==='chat'?'<path fill="#d4e7df" d="M3 4h26v18H15L7 29v-7H3z"/><path d="M9 11h14M9 16h9" stroke="#245848" stroke-width="2"/>':
      '<path d="M6 2h13l7 7v21H6z" fill="'+(type==='notes'?'#ffe1b4':'#e1ece5')+'" stroke="#617774"/><path d="M19 2v8h7M10 15h12m-12 5h12m-12 5h7" fill="none" stroke="#617774" stroke-width="1.4"/>'}</svg>`;
  const effects = [
    'The screenshot would give more people access to private notes. Close the folder and report the access error privately.',
    'The audience would believe Nia wrote Jo’s words. Ask Jo for permission and name Jo in the programme.',
    'Reposting would bring the bullying to a wider audience. Refuse, report it and support the pupil.'
  ];
  const files = [
    ['notes','Team B · Private notes','The folder opens, but the notes belong to another team.','Send a screenshot','Close and report','Privacy','Close the file and report the access mistake privately. A screenshot would spread someone else’s information.'],
    ['script','Rehearsal script','You like a paragraph written by the director. You want it in your own programme.','Copy it as mine','Ask and credit','Authorship','Ask permission to reuse it and credit the author. Passing it off as your own is plagiarism.'],
    ['chat','Cast chat','Classmates keep posting jokes about one pupil. Someone asks you to repost one.','Repost it','Refuse and report','Respect','Do not join in. Report the bullying and support the pupil. Repeated harassment can drive someone away.']
  ];
  walk('access','Ethical use of a network',
    ['Files','Check','Script','Check','Chat','Check'],(n,s)=>{
      const i=Math.floor(n/2), [kind,name,scenario,a,b,term,reason]=files[i];
      const list=files.map(([k,title],j)=>`<button data-go="${j*2}" aria-pressed="${i===j}">${fileIcon(k)}${title}</button>`).join('');
      const context = ['Access granted by system · Team B only','“At sunrise, the empty stage fills with birds.” — Jo','Mia · “Post it again in the school chat!”'][i];
      return lead('Nia uses the drama club’s shared computer. Her account can open the cast folder. What is she allowed to do?')+
        split(`<div class="app drive">${windowBar('School drive / Drama club')}<div class="folder">${list}</div>
          <div class="excerpt">${context}</div></div>`,
          `${tag('Nia · '+name)}${lead(scenario)}
          ${decisionButtons(kind,a,b,s[kind],2*i+1,i!==1)}
          ${n%2?line(term+'.',s[kind]==='a'?effects[i]:reason):ask('Choose an action. Who could be affected?')}`,'network');
    });

  summary('network-summary','Network ethics and privacy',
    lead('Being able to open a file tells you what the system allows. Check what the owner and the school have authorised.')+
    `<div class="checklist">${[
      ['Access','Use only authorised accounts, files and computers.'],
      ['Privacy','Check permission before sharing personal details.'],
      ['Acceptable use','Follow school rules and use the network for legitimate purposes.'],
      ['Respect','Do not bully people online or amplify harmful posts.'],
      ['Authorship','Submit your own work and acknowledge sources.'],
      ['Device care','Keep software updated to reduce the risk of spreading malware.']
    ].map(([name,detail],i)=>`<div><span>0${i+1}</span><p><b>${name}</b>${detail}</p></div>`).join('')}</div>`+
    ask('If a question already gives one risk, choose distinct points from the others.'));

  summary('consequences-summary','Ethical decisions and their consequences',
    lead('Compare the same people at the same times. A responsible decision can have an immediate cost.')+
    table(['Time','Report a known limitation','Hide the limitation'],[
      ['Now','Staff take time to verify a result. Service may slow down.','The deadline is easier to meet. Users lack a warning.'],
      ['Next use','An informed user can choose a safer alternative.','A user may rely on an incorrect result or see private data.'],
      ['Later','Fixing and retesting can prevent repeat harm and preserve trust.','Further errors can cause complaints, extra work and loss of trust.']
    ],'reference time')+
    ask('Justify a safeguard. Say who checks what, when they check it and which harm this reduces.'));

  const register = (n,source) => `
    <div class="app register">${windowBar('Booking system · Desk 2')}
      <div><span>Selected <b>42</b></span><span>Displayed <b>24 · Lee</b></span></div>
    </div>
    ${!n ? '' : source==='screen'
      ? '<div class="copy">'+tag('Second clerk · Same screen')+'<b>24 · Lee</b><p>Same data. Same error.</p></div>'
      : sheet('Verified register · Independent copy',`<div class="register-row">24 <span>Lee</span></div><div class="register-row actual">42 <span>Dev</span></div>`)}`;
  walk('judgement','Ethical judgement · justify a safeguard',
    ['Choose','Verify','Sample'],(n,s)=>
      split(register(n,n===2?'book':s.source||'book'),
      `${n===0?prompt('Worked example','A clerk selects 42 and sees record 24. A verified register is available.'):tag('Verify before showing details')}
       ${n<2?choices(pick('source','screen','Recheck the screen',s.source,1),pick('source','book','Use the register',s.source||(n?'book':''),1)):''}
       ${n===0?ask('Would a second clerk looking at the same screen protect the patient? Justify a safer option.'):
        n===1?line('Evidence.',s.source==='screen'?'Both clerks could repeat the mistake. What independent source could reveal it?':'The register links 42 to Dev. Which details must stay hidden, and what will checking cost?'):
        prompt('Sample answer','Before showing any details, staff should check the number against the verified register.')+
        line('Reason.','The register shows that 42 is Dev. Keep Lee’s record hidden. This slows bookings but protects Lee’s privacy.')}
      `,'safeguard'));

  paper('E053', 'A programmer’s responsibilities at work');
  paper('E7D03B', 'A personal computer on a school network');
  task('trip', 'A weekend trip', 4,
    'A coach needs to locate cyclists during a weekend ride. The app can share locations with the coach during the ride or publish a permanent public map of every ride.<br><br>Compare one consequence of each choice for the riders. [2]<br>Recommend one setting and justify a safeguard for the end of the ride. [2]',
    ['Link limited access to rescue or privacy.', 'Explain what the public history exposes.', 'Choose a setting that meets the stated need.', 'Explain how a specific control limits exposure afterwards.'],
    'Sharing with the coach helps locate a missing rider. A public history could reveal riders’ home addresses. I would use the coach-only setting and stop sharing at the finish so nobody can follow riders home.');
})();
