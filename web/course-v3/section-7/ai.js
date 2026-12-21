(() => {
  'use strict';
  const { section, page, summary, paper, task, pairs, table, lead, demo, worked, at, prior } = window.S7;
  section('7.1.5 · Artificial intelligence');
  const models = section7Models;
  const num = n => n.toLocaleString('en-GB');

  function wave(name, label) {
    const values = window.S7Waves[name];
    const bars = values.map((v, i) => 'M' + i + ' ' + (32 - v * 53) + 'v' + (2 * v * 53)).join('');
    return '<div class="clip"><button data-audio="' + name + '">' + label + '</button>' +
      '<svg viewBox="0 0 162 64" role="img" aria-label="Peak amplitude over time, 0 to 0.88 seconds">' +
      '<path d="M0 32H162" stroke="#b1c9b9"/><path d="' + bars + '" stroke="currentColor"/></svg></div>';
  }

  const digits = {7: ['11111','00001','00010','00100','01000','01000','01000'],
    1: ['00100','01100','00100','00100','00100','00100','11111'],
    test: ['11111','00001','00010','00100','01000','10000','10000'],
    new: ['11111','00001','00010','01110','01000','01000','01000']};
  function pixels(key, compare, label) {
    const data = digits[key].join('');
    const reference = digits.new.join('');
    let different = 0;
    const cells = [...data].map((value, i) => {
      const diff = compare && value !== reference[i];
      if (diff) different++;
      return '<i class="' + (value === '1' ? 'dark' : '') + (diff ? ' diff' : '') + '"></i>';
    });
    return '<figure class="glyph"><div class="bitmap" role="img" aria-label="' +
      (label || (key === 'new' ? 'Unlabelled handwritten digit' : 'Stored digit ' + key)) + '">' + cells.join('') +
      '</div><figcaption>' + (label || (key === 'new' ? 'New image' : 'Stored ' + key)) +
      (compare ? '<br><b>' + different + ' differ</b>' : '') + '</figcaption></figure>';
  }
  demo('ai', 'Artificial intelligence (AI) · recognising a digit',
    lead('A parcel camera stores pixels. The sorter needs a digit. Artificial intelligence uses computers to perform tasks such as recognition and reasoning that normally require human intelligence.'), 2,
    n => ({
      html: '<div class="glyphs">' + pixels('new') + pixels('1', n > 0) + pixels('7', n > 0) + '</div>',
      note: ['Each image has 35 pixels. Which stored digit is closer? Count mismatches in the fourth row first.',
        'Orange outlines mark unequal pixels. This simple recogniser chooses the fewest differences. Predict the output.',
        'The program predicts 7. Saving the picture alone would leave the sorter without a digit. A different handwriting style could fool this rule.'][n]
    }), [], ['Classroom model · the comparison uses fixed patterns. More flexible systems can learn from examples.']);

  demo('training','AI models · training, testing and use',
    lead('A different model guessed 1 for the left image. A person checked it and labelled it 7. <a class="reading" href="reading/index.html">How models learn</a>'),2,
    n=>({html:'<div class="glyphs">'+pixels('7',false,'Training · 7')+
      pixels('test',false,n?'Test · 7':'Test · hidden label')+pixels('new',false,'New parcel · ?')+'</div>'+
      pairs(['Stage','How to use the evidence'],[
        ['Training','Use the error to adjust how much each pixel affects future guesses.'],
        ['Independent test',at(n,1,'Compare predictions with held-back labels. Count errors without changing the model.')],
        ['In use',at(n,2,'Predict a digit for an unseen parcel. Ask staff to check uncertain results.')]
      ]),note:['Predict the digit on the test image before revealing its label.','Why keep test images out of training?','A new parcel comes without a checked label. A confident prediction can still be wrong.'][n]}));
  function sign(blur, region, wall = 'wall', crop = false) {
    return '<div class="photo"><svg viewBox="'+(crop?'140 43 163 70':'0 0 330 146')+'" role="img" aria-label="Illustrated station wall with a green Sortie sign and a platform number">' +
      '<defs><pattern id="' + wall + '" width="48" height="22" patternUnits="userSpaceOnUse"><path d="M0 22H48V0" fill="none" stroke="#aebead" stroke-width="2"/></pattern></defs>' +
      '<rect width="330" height="146" fill="#dce2d5"/><rect width="330" height="146" fill="url(#' + wall + ')"/>' +
      '<rect x="16" y="13" width="46" height="46" fill="#213858"/><text x="39" y="46" text-anchor="middle" font-size="34" fill="white">4</text>' +
      '<rect x="84" y="38" width="223" height="78" rx="4" fill="#075940" stroke="white" stroke-width="3"/>' +
      '<path d="M95 78h42m-17-16 17 16-17 16" stroke="white" stroke-width="6" fill="none"/>' +
      '<text x="151" y="92" font-size="45" font-family="Arial" fill="white" font-weight="bold" ' +
      (blur ? 'style="filter:blur(2.4px)"' : '') + '>Sortie</text>' +
      (region ? '<rect x="147" y="51" width="133" height="51" stroke="#ffe082" stroke-width="3" fill="none"/>' : '') + '</svg></div>';
  }
  page('image-recognition', 'Image recognition and optical character recognition',
    '<div class="scene">' + sign(false,true) + '<div>' +
      lead('A traveller wants the exit. Which pixels should a reader use? The camera also picked up a platform number.') +
      pairs(['Task','How the app solves it'], [
        ['Locate', 'Store the image pixels. Match the expected shape, size and green colour of a sign.'],
        ['Read', 'Inside the marked region, compare patterns of pixels with known character shapes.'],
        ['Output', 'Optical character recognition (OCR) produces the text <code>Sortie</code>.']
      ]) + '</div></div>',
    'The blue 4 belongs to a different region. Locating the right object matters even if the app can read every character correctly.');

  demo('translation', 'OCR, translation and text-to-speech',
    '', 5, (n, state) => {
      const blurred = state.capture === 'blur';
      const crop = state.view === 'word';
      const align = text => '<span class="ocr-letters" aria-label="'+text+'">'+
        [...(text==='Sorte'?'Sort·e':text)].map(c=>'<b aria-hidden="true">'+(c==='·'?'':c)+'</b>').join('')+'</span>';
      const corrected = blurred && state.check === 'yes';
      const raw = models.readingPipeline({blurred})[1].output;
      const result = models.readingPipeline({blurred, corrected});
      const spoken = result[3].output;
      const word = result[1].output;
      const detail = [
        'A French sign points to the exit. Predict the first error if the camera blurs the thin letter i.',
        'OCR turns the selected pixels into letters. Compare the letters with the sign.',
        corrected ? 'A reader checked the original and restored the missing i before translation.' :
          state.check === 'yes' ? 'The reader confirms all six letters. Which French word do they form?' :
          'The letters pass through unchecked. Will the dictionary find a word?',
        word === 'Sorte' ? 'Natural language processing matches Sorte in a French database. A valid word can hide an error.' :
          'Natural language processing groups the letters and matches the word in a French database.',
        'It finds a match in the English database. So far the result is text. What must change for a listener?',
        spoken === 'Exit' ? 'Text-to-speech generates a sound wave. Play it, then test a blurred sign without a check.' :
          'Text-to-speech turns Type into a sound wave. Listen, then switch on the human check.'
      ];
      return {
        html: table(['Stage','Reference' + sign(false,n > 0,'ref-wall',crop),'Test' + sign(blurred,n > 0,'test-wall',crop)], [
            ['OCR', at(n,1,align('Sortie')), at(n,1,align(raw))],
            ['Check', at(n,2,'Sortie'), at(n,2, state.check === 'yes' ? word + ' · verified' : raw + ' · unchecked')],
            ['French match', at(n,3,'Sortie · way out'), at(n,3, word === 'Sortie' ? 'Sortie · way out' : 'Sorte · kind')],
            ['English text', at(n,4,'Exit'), at(n,4, spoken)],
            ['Speech', n < 5 ? prior : wave('exit','Exit'), n < 5 ? prior : wave(spoken.toLowerCase(), spoken)]
          ], 'reader-scene'), note: detail[n]
      };
    }, [['capture','Test photo',{blur:'Blurred',clear:'Clear'}], ['check','Human check',{no:'Off',yes:'On'}],['view','View',{word:'Word detail',wall:'Whole sign'}]],
    ['Classroom simulation · the graphs show peaks in the recorded speech over time.']);

  const stationPlan = '<svg role="img" aria-label="Station plan. The kiosk is between Platform 4 and the exit." viewBox="0 0 430 88" class="station-plan">'+
    '<rect x="1" y="1" width="428" height="86" rx="6" fill="#ecf3e7"/>'+
    '<path d="M108 6V82M328 6V30M328 58V82" stroke="#48645e" stroke-width="5"/>'+
    '<path d="M36 12V74M49 12V74" stroke="#213858" stroke-width="4"/>'+
    '<path d="M28 17H57M28 30H57M28 43H57M28 56H57M28 69H57" stroke="#213858" stroke-width="3"/>'+
    '<circle cx="210" cy="34" r="9" fill="#ae521f"/><path d="M219 34H298V44H392" stroke="#ae521f" stroke-width="4" stroke-dasharray="7 4" fill="none"/>'+
    '<g font-size="19" font-weight="600" fill="#21413b"><text x="64" y="50">P4</text><text x="186" y="69">Kiosk</text><text x="350" y="28">Exit</text></g></svg>';
  demo('speech', 'Speech recognition and language processing',
    lead('Ana says a command at a station kiosk. What does the computer receive before it has any words?'), 3,
    n => ({
      html: '<section class="record"><header>Station kiosk <span>Example recognition log</span></header>' +
        pairs(['Input or decision','Evidence'], [
          ['Recording', wave('command','Listen')],
          ['Sound matches', at(n,1,'show · 90% / slow · 10% &nbsp; &nbsp; map · 80% / mat · 20%')],
          ['Most likely words', at(n,2,'show map')],
          ['Matched request', n===3?stationPlan:prior]
        ]) + '</section>',
      note: ['The kiosk detects speech and records the changing sound signal. Play the recording.',
        'The program compares the sound with stored speech patterns. Choose the most probable word in each pair.',
        'Natural language processing compares the combined words with known requests.',
        '“Show map” opens the station plan. Speech recognition takes sound as input. Text-to-speech produces sound.'][n]
    }), [], ['The recording is local. The word probabilities are invented for this example.']);

  function face(reference, measured) {
    const eye=reference?26:19;
    const skin=reference?'sam-tone':'camera-tone';
    // Mirror the eyelids around each pupil. The later measurement uses the same centres.
    const eyes=[-1,1].map(side=>
      '<g transform="translate('+(80+side*eye)+' 75) scale('+side+' 1)">'+
      '<path fill="#675e50" opacity=".2" d="M-14 -9Q-2 -17 15 -8L9 -4Q1 -7 -8 2L-14 7Q-11 -1 -14 -9Z"/>'+
      '<path fill="#47453e" d="M-12 -8Q-14 -11 -10 -11C-2 -12 5 -16 14 -7C3 -13 -2 -8 -12 -8Z"/>'+
      '<path fill="#fffdf7" stroke="#69645c" stroke-width=".7" d="M-9 1Q-2 -6 9 -1Q2 6 -9 1Z"/>'+
      '<circle r="2.9" fill="#444740"/><circle r="1.6" fill="#1b2322"/>'+
      '<circle cx="'+(-side)+'" cy="-1" r=".7" fill="white"/>'+
      '<path fill="none" stroke="#393e3a" stroke-width="1.1" d="M-9 1Q-2 -6 10 -1"/>'+
      '<path fill="none" stroke="#756e62" stroke-width=".6" d="M-9 -2Q-1 -9 9 -4M-5 4Q3 7 8 3M-12 -9L-9 -12M-10 -9L-5 -13"/>'+
      '</g>').join('');
    return '<svg class="portrait" viewBox="0 0 160 160" role="img" aria-label="'+
      (reference?'Sam’s reference portrait':measured?'Detected face with eye and nose landmarks':'Fictional portrait with face detected')+'">'+
      '<defs><radialGradient id="'+skin+'" cx=".38" cy=".41" r=".64">'+
      '<stop stop-color="#fffdf4"/><stop offset=".64" stop-color="#e6dfcf"/><stop offset="1" stop-color="#938c81"/></radialGradient></defs>'+
      '<rect width="160" height="160" rx="6" fill="#e7ebe6"/>'+
      '<path fill="#515c5a" d="M4 160C12 143 38 141 56 129H104C122 141 148 143 156 160Z"/>'+
      '<path fill="#c5bcac" stroke="#655e54" d="M60 106L57 134Q80 163 103 134L100 106Z"/>'+
      '<path fill="#817b6f" d="M60 109L59 124L84 143L101 126L100 109Z"/>'+
      '<path fill="#faf9f2" stroke="#676960" d="M58 125L51 132L59 154L70 146L77 161H83L90 146L101 154L109 132L102 125Q101 136 80 151Q59 136 58 125Z"/>'+
      '<path fill="none" stroke="#909892" d="M46 134L38 145L48 147L45 151L57 160M114 134L122 145L112 147L115 151L103 160"/>'+
      '<g transform="translate(80 0) scale('+(reference?1.16:1)+' 1)" stroke-linejoin="round">'+
      [-1,1].map(side=>'<g transform="scale('+side+' 1)">'+
        '<path fill="#c7beaf" stroke="#645f53" d="M36 72Q48 62 45 78L40 92Q38 98 33 94Z"/>'+
        '<path fill="none" stroke="#726b5d" d="M40 75Q44 70 42 78L38 88L37 83L40 81Z"/></g>').join('')+
      '<path fill="url(#'+skin+')" stroke="#5d5a51" d="M-39 70C-43 38 -27 19 0 19S43 38 39 70L35 93Q33 108 27 113L11 126Q0 131 -11 126L-27 113Q-33 108 -35 93Z"/>'+
      '<path fill="#665e53" opacity=".18" d="M12 29Q30 50 26 69L36 74L25 88L14 92Q33 102 10 126L27 112L35 92L39 62L33 38Z"/>'+
      '<g transform="scale('+(reference?-1:1)+' 1)"><path fill="#3e4542" d="M-39 77C-41 60 -48 44 -35 34C-36 15 -9 7 8 12Q25 12 31 26Q47 31 39 77L34 62Q36 45 21 35C0 47 -17 30 -31 44L-35 58L-37 76Z"/>'+
      '<path fill="none" stroke="#9e9f94" stroke-width=".7" d="M-37 60Q-39 41 -28 36M-37 48Q-32 24 18 32M-33 36Q-18 17 16 28M-30 30Q-12 11 20 26M-19 21Q1 8 23 24M-22 36Q-14 34 -2 37T18 35M24 29Q40 34 38 57M24 33Q35 39 35 48"/></g>'+
      '<path fill="none" stroke="#817969" stroke-width=".55" d="M29 101L34 91M27 109L33 96M23 115L31 100M19 118L28 102M15 120L25 104M10 123L22 105M6 124L14 113M-32 92L-28 99M-32 96L-26 105M-31 100L-24 110"/>'+
      '</g>'+eyes+
      '<path fill="#746957" opacity=".27" d="M84 68L89 91L85 97L80 99L70 94L80 92L84 89Z"/>'+
      '<path fill="none" stroke="#7a7060" stroke-width=".75" d="M75 71Q76 78 73 87Q68 92 72 94M84 81L86 87Q92 93 87 95M77 95Q80 97 83 95M78 98L77 101M83 98L84 101"/>'+
      '<path fill="#585044" d="M72 93Q74 91 78 95L74 94ZM88 93Q86 91 82 95L86 94Z"/>'+
      '<path fill="#aa998b" d="M66 106L77 103L80 104L83 103L94 106Q81 116 66 106Z"/>'+
      '<path fill="none" stroke="#564f48" d="M66 106Q75 105 80 107Q85 105 94 106M75 113Q80 114 85 113"/>'+
      (measured?'<path d="M'+(80-eye)+' 75H'+(80+eye)+'L80 92Z" stroke="#075153" stroke-width="2" fill="none"/>'+
        [80-eye,80+eye,80].map(x=>'<circle cx="'+x+'" cy="'+(x===80?92:75)+'" r="4" fill="#f4ff95" stroke="#123c36"/>').join(''):
        '<rect x="35" y="20" width="90" height="111" stroke="#00604a" stroke-width="3" stroke-dasharray="6 4" fill="none"/>')+'</svg>';
  }
  demo('faces','Face detection and identification',
    lead('The camera detects a face. Can a photo library identify Sam from this alone?'),2,
    n=>({html:'<div class="face-pair"><figure>'+face(false,n>0)+'<figcaption>Camera'+(n?' · 38 units':' · face detected')+'</figcaption></figure>'+
      (n?'<figure>'+face(true,true)+'<figcaption>Sam · 52 units</figcaption></figure>':'')+'</div>',
      note:['In real time the camera compares each frame’s pixels with learned face patterns. A close match guides focus without identifying the person.',
        'Enrolment stored Sam’s eye spacing in a database. Measure the new spacing at the same scale. Allow a difference of 3 units.',
        'No match under this simplified rule. Leave the photo unlabelled. Real systems compare many features and can make mistakes.'][n]}));
  demo('tracking','Image recognition and tracking across frames',
    lead('A wildlife camera starts recording when it detects a fox. The next camera covers the area to the right. Read the horizontal position in each frame.'),3,
    (n,s)=>{
      const east=s.direction==='east';
      return {html:table(['Frame','Image recognition','Position from left'],[
        ['1',at(n,1,'Fox'),at(n,1,'50 pixels')],
        ['2',at(n,2,'Same fox'),at(n,2,east?'80 pixels':'20 pixels')],
        ['3',at(n,3,'Same fox'),at(n,3,east?'110 pixels':'5 pixels')]
      ]),note:[
        'A trained model compares patterns in the pixels with features learnt from labelled images. What should trigger recording?',
        'A likely fox triggers recording to permanent storage. One position is insufficient to show direction. What should we compare?',
        'Track the same animal across frames. Which way should a moving camera turn? Which fixed camera should start recording?',
        east?'Increasing positions suggest movement to the right. Activate the next camera. Try movement in the opposite direction.':
          'Decreasing positions suggest movement to the left. Keep the camera on the right idle.'
      ][n]};
    },[['direction','Sequence',{east:'Sequence A',west:'Sequence B'}]]);
  summary('recognition-summary', 'AI applications · image, text and speech',
    table(['Task','Input and processing','Output and use'], [
      ['Image recognition','Store pixels. Locate likely objects by shape, colour, size or learnt features.','A region to focus on or compare with a known face.'],
      ['OCR','Compare pixel patterns inside the region with known characters.','Letters or digits a program can search.'],
      ['Speech recognition','Analyse recorded sound. Compare with stored patterns to find the most likely words.','Words to use in captions or a command.'],
      ['Language processing','Group letters into words. Match a source language database. Context may fill gaps.','Find a match in the chosen language or act on a request.'],
      ['Text-to-speech','Generate audio waveforms for the words.','A speaker plays the result aloud.']
    ]));

  summary('application-summary', 'AI applications · prediction and action',
    table(['Application','Prediction','Action'], [
      ['Medical imaging','Unusual scan pattern.','Review flagged region.'],
      ['Payment checks','Unusual spending.','Check for fraud.'],
      ['Maintenance','Vibration suggests a fault.','Plan inspection.'],
      ['Recommendations','Likely book preference.','Rank book higher.'],
      ['Driving assistance','Possible obstacle.','Warn driver.'],
      ['Tracking','Motion across frames predicts direction.','Select next camera.']
    ]), 'Recognition and reasoning support prediction. Storing data alone makes no prediction. A risk score prompts investigation.');

  page('social-access', 'Social benefits of accessible information',
    lead('Social effects change what people can do, learn or share. Three travellers face the same sign but need different help.') +
    pairs(['Barrier', 'How the output changes access'], [
      ['Limited vision', 'Leo cannot see the letters clearly. Spoken directions let him find the exit independently.'],
      ['Unfamiliar language', 'Ana can see Sortie but cannot read French. Hearing Exit tells her which way to go.'],
      ['Reading difficulty', 'Mo recognises words more easily by ear. Read-aloud output helps him follow written instructions.']
    ]), 'Giving two names for the same barrier would describe only one benefit.');

  demo('fairness', 'Social impact · unequal caption accuracy',
    lead('Captions show a transcript, a written record of speech. A club checks one sentence per test for two accents.'), 2,
    (n, state) => {
      const result = models.fairnessSummary(state.sample);
      const rate = value => '<div class="meter"><i style="width:' + value + '%"></i></div><b>' + value + '%</b>';
      const rows = result.groups.map(g => [g.name, g.correct + ' / ' + g.total, n ? rate(g.rate) : prior]);
      rows.push(['Overall', n === 2 ? result.correct + ' / ' + result.total : prior, n === 2 ? rate(result.rate) : prior]);
      return {html: table(['Test group','Correct / total','Accuracy · 0 to 100%'], rows, 'rates'),
        note: ['Accuracy = correct ÷ total × 100%. Which group has the higher error rate?',
          'Add the correct counts and the sample sizes separately. Does either group dominate the total?',
          'Higher rate minus lower rate gives a gap of ' + result.gap + ' percentage points. ' + ({uneven:'The larger group hides frequent errors for B.', balanced:'Only the group sizes changed. B gained nothing.', improved:'B now gets nine right. A larger independent test is still needed.'})[state.sample]][n]};
    }, [['sample','Test data',{uneven:'90 A and 10 B',balanced:'10 A and 10 B',improved:'90 A and 10 B · B improved'}]],
    ['Invented results. A gap calls for more checks on the recordings and test conditions. It cannot identify the cause by itself.']);

  page('participation', 'AI and participation · interpreting a result',
    lead('A reading tutor sees that Imani pauses for longer after lunch. The system flags a possible difficulty. What else could explain the pattern?') +
    pairs(['Decision','Possible effect'], [
      ['Check first', 'Imani may be sharing a device. Asking her can help the tutor choose a better time for support.'],
      ['Share the log', 'Passing activity records to another company can expose private behaviour. Knowing every pause is logged may cause anxiety.'],
      ['Check authorship', 'Separate case: Imani submits text written by a tool. Ask her to explain her reasoning and check reuse rights. Pauses alone cannot show who wrote it.']
    ]), 'The system measured pauses. The tutor must check the cause before drawing a conclusion.');

  summary('social-summary', 'Social and ethical impacts of AI',
    pairs(['Effect on people', 'How it can happen'], [
      ['Access', 'Speech can help people with sight, reading or language barriers. Unequal internet access widens the digital divide.'],
      ['Learning', 'Spot difficulties early and adapt practice to each learner. Self-paced help can improve results and confidence.'],
      ['Skills', 'Copying reduces reasoning practice. Errors can spread misinformation.'],
      ['Teamwork', 'More screen time alone can reduce face-to-face teamwork and increase loneliness or anxiety.'],
      ['Authorship', 'Unclear authorship can force schools to redesign assessments and check intellectual property rights.'],
      ['Privacy', 'Constant observation can cause stress. Sharing recordings can expose private behaviour.']
    ]), 'Unequal error rates can exclude a group. Let people challenge a decision.');

  worked('application-example', 'AI applications · explain and state',
    'Explain how a station kiosk responds to Ana’s voice. State a benefit for a traveller who struggles to read the menu.',
    [['Explain how', 'Describe what the sound is compared with and what happens after a match.'], ['State a benefit', 'Name one change for this traveller.']],
    'The kiosk compares the recording with stored speech patterns to find the most likely words. It matches “show map” to a request and opens the plan. The traveller can reach the map without reading the menu.');

  paper('E055', 'Reading product labels');
  paper('PLATE', 'A car park camera');
  paper('VOICE', 'A restaurant robot');
  paper('E7D02', 'A classroom video camera');
  paper('E7D03C', 'AI and homework');
  task('tracking-transfer','Two cameras at a doorway',3,
    'The doorway is on the left. A system must start recording when it detects a person, then activate the door camera only if that person approaches the doorway. Explain how it can decide what to do from successive images.',
    ['Compare pixel patterns with learnt features of a person.','Start recording on detection and match the same person across frames.','Use movement towards the left to trigger the door camera.'],
    'A trained model recognises the shape of a person in the pixels and starts recording. It matches that person in later frames. If the position moves left towards the door, the system activates the door camera.');

  task('appeal', 'The selection interview', 4,
    'A club ranks applicants using automatic transcripts of interviews. In a test, the system transcribed 43 of 50 answers correctly for one group and 28 of 50 for another.<br><br>Explain one risk to applicants using the figures. [2]<br>Recommend a check before offers are made and explain what it can prevent. [2]',
    ['Compare the rates or error counts.', 'Link wrong words to unfair rankings.', 'Give a check against the original evidence.', 'Explain how it changes a decision before an offer.'],
    'The second group has 22 errors compared with 7 in the first. Good answers in that group may receive lower scores. Have a reviewer compare the transcript with the recording before ranking applicants so misheard words can be corrected.');

  page('productivity', 'Economic impact · output, jobs and profit',
    lead('Lena’s repair team has eight staff hours a day. An AI tool predicts which parts need checking. Assume enough orders and the same fee per job.') +
    table(['Per day', 'Manual checks', 'AI-assisted checks'], [
      ['Time per repair', '2 hours', '1 hour including review'],
      ['Repairs completed', '8 ÷ 2 = 4', '8 ÷ 1 = 8'],
      ['Income at £30 each', '£120', '£240']
    ]), 'Income rises by £120. Profit is the money left after costs, so the increase depends on the tool’s costs. With only four orders, extra capacity brings no extra sales.',
    'Some routine checking jobs may disappear. Others may change as staff learn to review predictions.');

  const saving = (v, unit) => v === 0 ? 'Both totals are equal.' :
    (unit === '£' ? 'AI costs ' : 'AI uses ') + (unit === '£' ? '£' + num(Math.abs(v)) : num(Math.abs(v)) + ' kWh') + (v > 0 ? ' less.' : ' more.');
  demo('costs', 'Economic impact · total cost over time',
    lead('A library pays for the same amount of captioning work each month. Compare both methods in pounds (£).'), 3,
    (n, state) => {
      const c = models.costSummary(state.plan, Number(state.months));
      const period = c.months + (c.months === 1 ? ' month' : ' months');
      return {
        html: table(['Cost (£)','Manual','AI with review'], [
          ['Monthly items','Staff ' + num(c.manual),'Service ' + c.service + ' + review ' + c.review + ' + upkeep ' + c.maintenance + ' + fixes ' + c.rework],
          ['Per month', at(n,1,num(c.manual)),at(n,1,num(c.recurring))],
          [period, at(n,2,num(c.baselineTotal)),at(n,2,num(c.recurring * c.months))],
          ['Set-up once','0',num(c.setup)],
          ['Total', at(n,3,num(c.baselineTotal)),at(n,3,num(c.aiTotal))]
        ], 'ledger'),
        note: ['Add the recurring items. Keep the one-off set-up charge separate.',
          'Multiply both monthly amounts by ' + c.months + '.',
          'Now include set-up just once. Predict the cheaper method.',
          saving(c.saving,'£') + (c.breakEvenMonths ? ' Monthly saving: £' + num(c.manual) + ' − £' + num(c.recurring) + ' = £' + num(c.monthlySaving) + '. Set-up: £' + c.setup + ' ÷ £' + c.monthlySaving + ' = ' + c.breakEvenMonths + ' months to break even.' : ' Monthly costs are higher even before set-up.')][n]
      };
    }, [['plan','Cost case',{planned:'Planned',highReview:'More checks and fixes',lowerFee:'Lower service fee'}],
      ['months','Months',{1:'1',6:'6',12:'12'}]]);

  summary('economic-summary', 'Economic impacts of AI',
    pairs(['Economic effect', 'Conditions that explain the effect'], [
      ['Productivity', 'Faster diagnosis can cut labour per job. With enough customers, more jobs in the same shift can raise revenue and profit.'],
      ['Employment', 'Automation may displace routine jobs. Reviewing results can create new roles and require paid retraining.'],
      ['Costs', 'Include purchase and set-up, maintenance, upgrades, operation and human checks. Extra costs may reduce profit margins.'],
      ['Net saving', 'Compare total costs over the same period for the same workload. Time saved may be spent on other work while wages stay the same.']
    ]), 'A faster process alone cannot establish that total spending falls.');

  worked('profit-example', 'Economic impact · describe a consequence',
    'The repair team has only four orders today. It pays an extra £50 for AI and sends no staff home. Describe one impact on today’s profit.',
    [['Income', 'Four orders still earn £120.'], ['Costs', 'Wages stay the same. The extra fee is £50.']],
    'Profit falls by £50 because the business pays for AI but finishes no extra paid jobs and saves no wages.');

  task('economic-check', 'A parcel depot', 3,
    'A depot pays £900 a month to sort parcels. A new sorting system costs £500 to install, then £550 a month plus £200 a month for human checks. Parcel volume stays the same.<br><br>Compare the total costs over three months. [2]<br>Explain why the monthly price alone is misleading. [1]',
    ['Current method costs £2,700.', 'The new total is £500 + 3 × (£550 + £200) = £2,750.', 'The £450 operating saving has not yet covered installation.'],
    'The current method costs 3 × £900 = £2,700. The new one costs £500 + 3 × £750 = £2,750. It costs £50 more because the monthly saving has not yet covered installation.');

  page('resources', 'Environmental impact · electricity, water and waste',
    lead('A farm uses a model to predict when crops need water. The pump runs for fewer hours. Has the farm reduced its environmental impact?') +
    pairs(['What to measure', 'Where the effect comes from'], [
      ['Electricity', 'Shorter pumping can save energy. Training and running the model and cooling the computers use electricity.'],
      ['Water', 'Better timing may reduce irrigation waste. Some cooling systems also consume water.'],
      ['Equipment', 'Making extra devices uses materials and energy. Early replacement can increase electronic waste.']
    ]), 'Compare the same watering need over the same period. A kilowatt-hour (kWh) measures energy. Water use, waste and emissions need their own evidence.');

  demo('energy', 'Environmental impact · a year of irrigation',
    lead('Both systems water the same crops for 12 months. Making the extra computer used 1,200 kWh once. Spread that energy evenly over its useful life.'), 3,
    (n, state) => {
      const e = models.environmentSummary(state.load, state.life === 'long' ? 60 : 12);
      return {html: table(['Energy (kWh)','Old system','With AI'], [
        ['Per month','Pump 1,000','Pump 850 + computing and cooling ' + e.computing],
        ['12 months in use',at(n,1,num(e.baselineTotal)), at(n,1,num(e.operatingTotal))],
        ['Manufacture share','0 extra',at(n,2,'1,200 × 12 ÷ ' + e.lifetimeMonths + ' = ' + num(e.manufacturingAllocation))],
        ['Annual total',at(n,3,num(e.baselineTotal)),at(n,3,num(e.comparisonTotal))]
      ],'ledger'),
      note: ['Add monthly loads before multiplying by 12. Predict the operating difference.',
        'In operation alone, ' + saving(e.operatingSaving,'kWh') + ' How much manufacture belongs to this year?',
        'Add the allocated share to the operating electricity. Will the result still favour the same system?',
        saving(e.comparisonSaving,'kWh') + ' This measures electricity only. Compare a different lifetime with the same monthly load.'][n]};
    }, [['load','AI load',{efficient:'80 kWh/month',intensive:'180 kWh/month'}],
      ['life','Device life',{long:'60 months',short:'12 months'}]]);

  summary('environment-summary', 'Environmental impacts of AI',
    pairs(['Effect', 'What to include in a comparison'], [
      ['Potential savings', 'Optimised routes can cut fuel use. Better controls can reduce wasted heating, pumping or water.'],
      ['Operation', 'Training and using models need electricity. Cooling may add electricity and water demand.'],
      ['Hardware', 'Making devices requires energy and raw materials. Short lives can increase waste and the share of manufacture per year.'],
      ['Overall judgement', 'Compare the same workload and time span. Include the AI system as well as the equipment it controls. Emissions depend on how energy is supplied.']
    ]), 'State which quantity fell and which other impacts remain unknown.');

  worked('energy-example', 'Environmental impact · evaluate a claim',
    'The farm saves 600 kWh a year after including the new computer. The manager says, “This proves we use less water.” Evaluate that claim.',
    [['Evidence', 'The meter measured electricity.'], ['Missing evidence', 'Water for the crops and the cooling system.']],
    'The electricity saving is real in this example. We must compare total irrigation and cooling water for the same crop before claiming a water saving.');

  task('environment-check', 'A heated warehouse', 3,
    'For the same year and indoor temperature, AI controls save 720 kWh of heating electricity. The computer uses 460 kWh and its share of manufacture is 300 kWh.<br><br>Calculate the overall change in electricity use. [2]<br>Explain one further environmental issue to investigate. [1]',
    ['The extra electricity is 460 + 300 = 760 kWh.', '760 − 720 = 40 kWh more overall.', 'Link a distinct concern such as electronic waste to the extra hardware.'],
    'The extra 760 kWh exceeds the saving by 40 kWh. Electricity use therefore rises. Check how long the computer will last because frequent replacements can produce more electronic waste.');

  summary('impacts-summary', 'AI · social, economic and environmental impacts',
    table(['Perspective','Possible gain','What could change the judgement?'], [
      ['Social','An accessible service lets more people participate.','Errors may exclude a group. Check results by group and offer human review.'],
      ['Economic','Faster work can let the same staff serve more customers.','Demand may be low. Compare income and full costs including checks and retraining.'],
      ['Environmental','Better scheduling may reduce fuel, electricity or water use.','Computing, cooling, equipment manufacture and disposal can offset savings.']
    ]), 'Recommend an action, say which evidence supports it and state a condition that would make you reconsider.');

  task('final-decision', 'A late bus service', 5,
    'An AI planner uses past ticket sales to predict demand. It drops the last bus to a village. The company saves £90 each night in fuel and wages but pays £65 each night for the service. One hospital worker depends on that bus.<br><br>Explain one social effect, the net financial effect and one environmental uncertainty. [3]<br>Recommend a change and say how to check it. [2]',
    ['A worker may lose a way home.', 'The company saves £25 per night under the proposal.', 'Reduced fuel use alone does not settle the effect of the computers or replacement journeys.', 'Give a workable alternative.', 'Name evidence to check before keeping it.'],
    'The worker may be unable to get home. The company saves £90 − £65 = £25 a night. Extra car journeys could offset fuel savings. Trial a smaller late bus and check ticket counts and total fuel use against the old service before deciding.');
})();
