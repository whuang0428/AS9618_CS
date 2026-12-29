(() => {
  'use strict';
  const {section, walk, summary, paper, task, table} = window.S7;
  const tag = t => `<div class="tag">${t}</div>`;
  const ask = t => `<p class="question">${t}</p>`;
  const lead = t => `<p class="lead">${t}</p>`;
  const line = (label,t) => `<p class="line"><strong>${label}</strong> ${t}</p>`;
  const split = (a,b) => `<div class="split own-pair"><div>${a}</div><div>${b}</div></div>`;
  const app = (name,body) => `<div class="app"><div class="windowbar"><i></i><i></i><i></i><span>${name}</span></div>${body}</div>`;
  const pick = (key,value,text,current,go) =>
    `<button class="choice" data-pick="${key}" data-value="${value}" aria-pressed="${value===current}"${go==null?'':` data-go="${go}"`}>${text}</button>`;
  const choices = (...items) => `<div class="choices">${items.join('')}</div>`;
  const diagram = (height,label,content) =>
    `<svg class="own-art" viewBox="0 0 460 ${height}" role="img" aria-label="${label}">${content}</svg>`;
  const bars = [8,19,11,5,28,18,43,30,12,25,35,20,11,6,13,20,34,41,20,10,17,23,11,8];
  const wave = bars.map((h,i)=>`<rect x="${5*i}" y="${22-h/2}" width="3" height="${h}" rx="1.5"/>`).join('');
  const logo = `<svg viewBox="0 0 120 44" class="own-logo" aria-hidden="true" fill="currentColor">${wave}</svg>`;
  const signature = `<div class="own-sign">${logo}Loop Studio<small>© Mina</small></div>`;
  const clause = text => `<div class="own-terms">${signature}<p>${text}</p></div>`;

  // The dashed outline encloses the recipients covered by the selected licence.
  function scope(club,reveal) {
    const desk = `<g transform="translate(41 59)">
      <path fill="#b5c5b8" d="M35 61h25v16l14 4v4H20v-4l15-4Z"/>
      <rect width="94" height="65" rx="6" fill="#173e3b"/>
      <rect x="6" y="6" width="82" height="49" rx="2" fill="#327e79"/>
      <g transform="translate(12 17) scale(.6)" fill="#fff2c9">${wave}</g>
      <circle cx="47" cy="60" r="2" fill="#f6ca7d"/></g>`;
    const members = ['#327e79','#b5623d','#234b43'].map((colour,i)=>
      `<g transform="translate(${189+i*42} ${i===1?61:72})">
        <path d="M-7 63v-9a25 25 0 0 1 50 0v9Z" fill="${colour}"/>
        <rect x="12" y="20" width="12" height="16" rx="5" fill="#b77452"/>
        <circle cx="18" cy="13" r="16" fill="${['#d7956b','#8f573f','#eab288'][i]}"/>
        <path d="M2 16C-8-9 34-14 34 8q-7 2-11-5-9 9-21 7Z" fill="#233e38"/></g>`).join('');
    const globe = `<g transform="translate(394 102)" stroke="#51665e" stroke-width="3" fill="none">
      <circle r="33"/><ellipse rx="14" ry="33"/><path d="M-33 0h66M-28-17h56M-28 17h56"/></g>`;
    const border = reveal ? `<rect x="20" y="28" rx="23" width="${club?310:136}" height="167" fill="#dcecdf" stroke="#21645c" stroke-dasharray="8 5" stroke-width="3"/>` : '';
    const caption = reveal ? 'Dashed line: permission granted' : 'Who may receive a copy?';
    return diagram(232,reveal ? `The agreement covers the school computer${club?' and club members':''}. Public copies are outside it.` : 'One school computer, club members and the general public.',
      `${border}${desk}${members}${globe}<g text-anchor="middle" font-size="19" font-weight="600" fill="#163f36">
      <text x="88" y="175">School PC</text><text x="248" y="175">Club</text><text x="394" y="175">Public</text>
      <text x="230" y="225" font-size="17" fill="#51665e">${caption}</text></g>`);
  }

  section('7.1.3 · Copyright legislation');
  walk('copyright','Copyright ownership and licence permission',['Read','Check scope','Decide'],(n,s)=>{
    const club = s.grant==='club';
    return lead('Mina owns the copyright in her music editor. The school paid £40. What does its licence allow?') +
      split(tag('School receipt · £40 paid') + clause(club ?
        'Use on the school computer. Copies for club members only.' :
        'Use on one school computer only. No distribution.') +
        choices(pick('grant','single','Single computer',s.grant||'single',0),pick('grant','club','Club agreement',s.grant,0)) +
        [ask('May the school send a copy to every club member? Quote the terms.'),
         ask('The price is still £40. Who owns the copyright?'),
         line('Mina still owns the code.',club ? 'Limit distribution to members. A public link would go further.' : 'Ask Mina for wider permission before sending copies.') +
           ask('Switch licences. What changes for £40?')][n],
        scope(club,n>0) + (n ? line('Club copies.',club?'Permitted for members.':'Outside the permission granted.'):''));
  });

  walk('unauthorised-copies','Copyright legislation and unauthorised copying',['Compare','Check','Consequence'],(n,s)=>{
    const copied = s.work!=='new';
    const code = (name,body) => `<div class="own-code"><small>${name}</small>${body}</div>`;
    return split(
      app('Compare two editors',code('Mina · Original','for clip in track:<br> &nbsp; fade(clip, 2)')+
        code('Shop · £5 per download',copied?'for clip in track:<br> &nbsp; fade(clip, 2)':'for sound in song:<br> &nbsp; soften_end(sound)'))+
      choices(pick('work','copy','Copied program',s.work||'copy',0),pick('work','new','New program',s.work,0)),
      tag('Same idea · Fade the sound')+
      lead(copied ? 'A shop duplicates Mina’s whole program and sells it without permission. Buyers get working copies. Mina gets nothing.' :
        'A shop writes its own editor from scratch. It also fades sound. It uses none of Mina’s code.')+
      [ask('What does copyright protect here, the idea or the original code?'),
       line('Intellectual property','is a creation protected by law. Copyright protects Mina’s original code. Others may write their own code for the same idea.')+
         ask(copied?'How could these sales affect Mina?':'Has the shop copied her work?'),
       line(copied?'Unauthorised copying.':'Independent work.',copied?'Mina can take legal action. Stopping sales of illegal copies can reduce competition from those copies and protect her income.' :
        'The shop can compete using its own code. Mina cannot use copyright in her code to claim the idea itself.')+
        line('Protection','usually starts automatically in many countries, without registration.')][n]);
  });

  summary('copyright-summary','Why we need copyright legislation',
    split(signature + tag('The owner') + '<p class="statement">Copyright protects original work such as program code.</p>' +
      line('Ownership.','The owner controls copying and distribution. Legal action against unauthorised copying can protect income by limiting sales of illegal copies.'),
      tag('The user') + '<p class="statement">A licence sets out what the user may do.</p>' +
      line('Payment.','Buying a copy alone does not transfer copyright.')+
      line('Sharing.','Check the licence and any legal exceptions. The owner can permit changes and redistribution while keeping copyright.')));

  walk('rights-example','Copyright and licensing · explain a restriction',['Inspect','Audience','Sample'],(n,s)=>{
    const members = s.link==='members';
    return split(app('Club files · Sharing settings',`<div class="editor">${signature}
      <p>Loop Studio · Program by Mina</p>${choices(pick('link','public','Public link',s.link||'public',0),pick('link','members','Members only',s.link,0))}
      ${line('Can download',members?'Signed-in club members':'Anyone with the link')}</div>`),
      tag('Worked example · Agreement')+'<blockquote>“Copies for club members only.”</blockquote>'+
      [ask('The page credits Mina. Does the licence allow this upload? Write a reason.'),
       line('Compare the audience.',members?'Only members can use this link.':'A non-member can download a copy too.')+ask('Does giving credit change who can download it?'),
       line('Sample answer.',members?'Yes. Access is limited to club members, as required. Mina retains copyright.' :
        'No. Naming Mina acknowledges her work. The club licence only allows copies for members, so the uploader needs permission to distribute the program publicly.')][n]);
  });

  paper('E054B', 'A programmer’s copyright');
  task('museum', 'An archive of sound effects', 3,
    'A museum owns the copyright in a set of recordings. Its licence lets a studio edit the sounds for a film and sell the film. It forbids selling the recordings separately.<br><br>Can the studio sell the film and a separate pack of the original sounds? Explain each decision and identify who retains copyright in the original recordings.',
    ['Selling the film is expressly permitted.', 'The separate pack involves a forbidden sale of the recordings.', 'The museum retains the rights to the originals.'],
    'The studio may sell the film because the licence allows this use. The pack would sell the recordings separately, which the licence forbids. The museum still owns copyright in the originals.');

  section('7.1.4 · Software licensing');
  function bell(time) {
    return `<div class="own-bell"><svg viewBox="0 0 50 50" aria-hidden="true">
      <circle cx="25" cy="25" r="24" fill="#f7e9c5"/>
      <path fill="#174a41" d="M11 35q4-5 4-13a10 10 0 0 1 20 0q0 8 4 13Z"/>
      <path stroke="#174a41" stroke-width="4" stroke-linecap="round" d="M25 10v4m-2 25h4"/></svg>
      <span>Last lesson ends</span><strong>${time}</strong></div>`;
  }

  walk('source','Software licences and source code',['Run','Read source','Check terms','Rebuild'],(n,s)=>{
    const changed = n===3 && s.build!=='old';
    const time = changed?'16:00':'15:30';
    const tabs = ['Bell.exe','Bell.py','LICENCE.txt'].map((file,i)=>
      pick('file',String(i),file,String(n===3?1:n),i));
    return lead('Kit runs Bell, a timetable app. School now ends at 16:00. The time is written into the program. Which file lets Kit change it?')+
      split(app('Bell · School package',`<div class="own-tabs">${tabs.join('')}</div>`+
        (n===2 ? '<div class="editor"><b>Licence excerpt</b><p>You may change the source and share your new version with another school. Keep the copyright notice.</p></div>' :
          n ? `<div class="own-code"><small>Bell.py · Source code</small>end = <mark>"${time}"</mark><br>print(end)</div>` : '') + bell(time)),
        [line('Bell.exe','is the executable, the file the computer runs.')+ask('Open Bell.py. Find the old time.'),
         line('Source code','contains the instructions a programmer can read and edit. Finding a line does not give Kit permission to change it.')+ask('Check LICENCE.txt. May Kit send a new version?'),
         line('Yes, with a condition.','Kit must keep the copyright notice when sharing the changed version.')+ask('Predict the display after Kit edits the source and rebuilds the executable.'),
         tag('Test the executable')+choices(pick('build','old','Original',s.build),pick('build','new','Rebuilt',s.build||'new'))+
           line(changed?'New build.':'Old build.',changed?'The edit changes the display. Check the new time against the timetable before sharing.':'The original executable still shows the old time.')][n]);
  });

  const freedoms = [
    ['Run Bell for any purpose.','Run'],
    ['Read the source and change the end time.','Study and change'],
    ['Give another school the original program.','Redistribute'],
    ['Share the adapted program with another school.','Share changes']
  ];
  walk('free-software','Free software · Free Software Foundation (FSF)',['Read','Freedoms'],(n,s)=>
    split(`<div class="sheet-paper">${tag('Bell · Example licence')}<div class="own-sign">Source included<small>£20 paid</small></div>
      ${freedoms.map(([action,name],i)=>`<p class="own-right">${n?`<b>${i} · ${name}</b>`:''}${action}</p>`).join('')}</div>`,
      !n ? tag('Check the receipt')+'<p class="statement">Can this £20 program be free software?</p>'+
        ask('Which actions need the source code? Make your case.')+
        choices(pick('verdict','yes','Yes',null,1),pick('verdict','no','No',null,1)) :
        tag(s.verdict==='no'?'Reconsider the price':'Check all four freedoms')+
        '<p class="statement">Yes. Users have all four freedoms.</p>'+
        line('Freedom 1 and freedom 3','need access to the source so users can study, change and share their changes.')+
        line('Free software','can be sold. The FSF focuses on the freedoms users receive.')));

  walk('open-source','Open source · Open Source Initiative (OSI)',['Read terms','Test rights','Check'],(n,s)=>{
    const offer = (id,price,terms) => `<div>${tag('Offer '+id+' · Download '+price)}
      <p>You may inspect the source.</p><p>${n?`<mark>${terms}</mark>`:terms}</p></div>`;
    return lead('The OSI maintains the Open Source Definition and approves licences that meet it. Kit needs to change Bell and send the 16:00 version to a second school.')+
      `<div class="own-extracts">${offer('A','£0','You must not modify the code or share a changed copy.')}${offer('B','£20','You may modify and redistribute the program. Keep copyright notices in copies.')}</div>`+
      [ask('Which offer lets Kit do both? Cite its condition.')+choices(pick('offer','A','Offer A',null,1),pick('offer','B','Offer B',null,1)),
       line(s.offer==='A'?'Check A again.':'Only B fits.','A offers view-only source. B lets Kit edit and send a copy if the copyright notices stay in it.')+ask('Can an open source licence also be a free software licence?'),
       line('Yes.','The OSI and FSF definitions overlap. Open source includes access to source, modification and redistribution. Read the full licence to check all conditions.')][n];
  });

  function trialTools(n,s) {
    const phase = ['Trial · Day 30 · £0','Expired · Day 31 · £0','Paid · Day 31 · £25'][n];
    const key = 'tool'+n;
    const action = s[key];
    const edit = n!==1;
    const exporting = n===2;
    return app('Bell · '+phase,bell(edit&&action==='edit'?'16:00':'15:30')+
      `<div class="own-toolbar">${pick(key,'edit','Test edit',action)}${pick(key,'export','Test export',action)}</div>
      <div class="own-status">${action==='edit' ? (edit?'Edit available. Preview ends at 16:00.':'Editing locked. Trial ended.') :
         action==='export' ? (exporting?'Export available. File preview: Bell.csv':'Export locked. Purchase required.') :
         'Try either tool. Each test uses the original timetable.'}</div>`);
  }
  walk('shareware','Shareware · evaluation and continued use',['Trial','Expire','Pay £25'],(n,s)=>
    lead('Shareware lets users try software before paying for full or continued use. Bell gives 30 days to test editing. Export requires payment.')+
    split(trialTools(n,s),tag('Bell · Access history')+
      `<ol class="own-history">${['Day 30 · Edit only','Day 31 · Both tools locked','Day 31 after payment · Both available'].slice(0,n+1).map(t=>`<li>${t}</li>`).join('')}</ol>`+
      [ask('Can Kit test export for free? Predict what happens tomorrow without payment.'),
       ask('Which tool has just stopped working? Now predict what £25 unlocks.'),
       line('Check the terms.','Payment unlocks both tools here. It gives no right to edit source code. Other trials may limit time, features or both. Share the trial only if permitted.')][n]));

  function computers(n) {
    const count = n ? 10 : 9;
    return diagram(225,`${count} of 10 computers licensed. ${n===2?'Computer 11 has no licence.':''}`,
      Array.from({length:11},(_,i)=>{
        const x=i===10 ? 371 : 8+i%5*69;
        const y=i===10 ? 60 : 10+Math.floor(i/5)*90;
        const active = i<count;
        const colour = active?'#20645c':i===10&&n===2?'#aa452a':'#657970';
        return `<g transform="translate(${x} ${y})">
          <path stroke="${colour}" stroke-width="4" fill="none" d="M29 42v11m-15 0h30"/>
          <rect width="58" height="42" rx="5" stroke="${colour}" stroke-width="3" fill="${active?colour:'#f8f8f1'}"/>
          <text x="29" y="29" font-size="23" font-weight="600" text-anchor="middle" fill="${active?'white':colour}">${i+1}</text>
          ${i===10&&n===2?'<path d="M15 66l25 20m0-20L15 86" stroke="#aa452a" stroke-width="5"/>':''}</g>`;
      }).join('')+`<path d="M351 0v184" stroke="#81664d" stroke-width="2" stroke-dasharray="5 5"/>
        <g fill="#164c41" font-size="20" font-weight="600" text-anchor="middle">
        <text x="170" y="205">${count} of 10 seats used</text><text x="402" y="205">Extra PC</text></g>`);
  }
  walk('commercial','Commercial software · licence conditions',['Count','Install 10','Try 11'],n=>
    split(tag('Bell · School account · £300 per year')+computers(n)+
      (n===2?line('Installation blocked.','Ask for another seat before using computer 11.'):
        choices(pick('seat',String(n+1),n?'Try computer 11':'Install on computer 10',null,n+1))),
      tag('Commercial example · No free trial')+
      line('Ten seats.','One seat allows installation on one computer.')+
      line('Closed source.','Only the executable is supplied. Users may not modify or redistribute it.')+
      line('Support included.','The supplier fixes faults and provides updates.')+
      [ask('Nine computers run Bell. How many more can the school add?'),ask('A new teacher brings a laptop. Does the fee cover it?'),
       line('Developer.','Fees earn income. Restrictions protect intellectual property. Open source suppliers can also sell support.')][n]));

  summary('licences-summary','Free software, open source, shareware and commercial software',
    table(['Type','Source and changes','Sharing','Price'],[
      ['Free software · FSF','Run for any purpose. Study and edit source.','Share original and changed copies.','May be sold.'],
      ['Open source · OSI','Obtain and adapt source code.','Redistribute under the terms.','Copies or services may cost money.'],
      ['Shareware','Test for a limited time or with fewer tools. Check editing rights.','Check which version can be shared.','Try before buying.'],
      ['Commercial example','Source withheld. No user edits.','Restricted copies and installations.','Fee, often with support and updates.']
    ],'own-grid')+line('Definitions can overlap.','The Free Software Foundation (FSF) and the Open Source Initiative (OSI) set standards. Read the licence itself.'));

  summary('benefits-summary','Software distribution · benefits and trade-offs',
    table(['Offer','User','Developer'],[
      ['Shareware','Test suitability before paying. A key feature may be locked.','A free trial can attract buyers. Recommendations bring customers. Feedback helps find bugs.'],
      ['Commercial example','Support helps resolve faults. Thorough testing can reduce bugs.','Fees earn income. Restrictions on changes and resale help protect the work.'],
      ['Free or open source','Adapt the code and share improvements under the terms.','Sell support and updates while users retain permission to modify the code.']
    ],'own-grid')+line('Check before release.','A permitted change can still introduce a bug. A wrong timetable could make pupils miss a lesson. Trial software still has copyright protection.'));

  walk('offers','Software licences · matching the requirements',['Inspect','Rights','Support','Decide'],(n,s)=>{
    const support = s.support!=='no';
    const rows = Object.keys(section7Models.licenceOffers).map((key,i)=>{
      const offer = section7Models.licenceOffers[key];
      const {checks,fits} = section7Models.compareLicence(key,{support,maxAnnualFee:400});
      const both = checks[1].meets && checks[2].meets;
      return [['A · Open','B · Open','C · Closed','D · Trial'][i],
        offer.trialDays?`${offer.trialDays} days`:`£${offer.annualFee}/yr`,
        n>=1?(both?'Both':'Neither'):'—',n>=2?(offer.support?'Yes':'No'):'—',
        n>=3?(fits?'<b>Fits</b>':'Fails'):'—'];
    });
    return lead('Kit has £400 for a year. The school must edit Bell and send its version to a partner. A support contract promises a reply within four working hours.')+
      `<div class="own-controls"><b>Four-hour reply</b>${choices(pick('support','yes','Required',support?'yes':'no',0),pick('support','no','Optional',support?'yes':'no',0))}</div>`+
      table(['Offer','Fee / term','Edit &amp; share','4 h reply','Result'],rows,'own-offers')+
      [line('Read the offers.','A and B allow source changes and sharing if notices stay in copies. C and D supply the executable only and forbid both actions.')+
         ask('Which offer gives no price for a full year? Which two allow both actions?'),
       line('D lasts only 30 days.','A and B supply source code. Only B and C include a support contract.')+ask('Which offer promises a reply AND allows both actions?'),
       line('B meets both conditions.','A reply does not guarantee a repair in four hours.')+ask('Apply the selected requirement and the budget. Which offers fit?'),
       line(support?'B alone fits.':'A and B fit.',support?'£400 buys support. Keep the copyright notices. Switch the reply to Optional and predict the result.' :
         'A saves £400 if staff can maintain Bell themselves. Both require copyright notices in copies.')][n];
  });

  summary('choice-summary','How to justify a software licence',
    split(tag('Make a recommendation')+'<p class="statement">Name a licence type. Cite one term. Explain how it meets the user’s need.</p>'+
      line('Local adaptation.','Free or open source licences allow source changes. Check the conditions for sharing your version.')+
      line('Paid maintenance.','A developer can charge for updates even when users may edit the code.'),
      tag('Choose for a publisher')+
      line('Evaluation.','Shareware can reach more users. A trial can lead to sales if people can test the features they need.')+
      line('Control over sales.','Commercial terms can charge per copy and ban editing or resale. A shareware developer can also keep copyright and forbid edits.')+
      line('Enforcement.','An owner can take legal action over illegal copying or resale.')));

  walk('licence-example','Licence choice · justify a recommendation',['Test','Compare','Sample'],n=>
    split(tag('Bell · Evaluation period')+
      diagram(150,'The requested 14 days fit inside the 30-day trial.',
        `<g font-size="19" fill="#164c41">
          <text x="10" y="21">Trial · 30 days</text><rect x="10" y="31" width="435" height="20" rx="3" fill="#327e79"/>
          <text x="10" y="87">School · 14 days</text><rect x="10" y="97" width="203" height="20" rx="3" fill="#efbc68"/>
          <path stroke="#164c41" stroke-dasharray="5 4" stroke-width="2" d="M213 31v98"/></g>`)+
      app('Bell · Trial tools','<div class="own-status">Edit available &nbsp; / &nbsp; <b>Export locked until purchase</b></div>'),
      tag('Worked example')+lead('A school needs only a two-week evaluation. It must test export before paying.')+
      [ask('Is this trial suitable? Justify your answer using both requirements.'),
       line('Time.','Fourteen days fit inside the trial.')+ask('Is a long enough trial always useful? Which tool matters here?'),
       line('Sample answer.','Reject this trial. It lasts long enough, but the school cannot test export before paying. Ask for a trial that includes export.')][n]));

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
