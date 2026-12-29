(() => {
  'use strict';
  const {section, walk, summary, table} = window.S7;
  section('7.1.5 · Artificial intelligence');
  const tag = text => `<div class="rc-tag">${text}</div>`;
  const ask = text => `<p class="rc-ask">${text}</p>`;
  const pair = (left, right, cls = '') => `<div class="rc-pair ${cls}"><div>${left}</div><div>${right}</div></div>`;
  function select(label, key, entries, current, go = 0) {
    const buttons = Object.entries(entries).map(([value, text]) =>
      `<button data-pick="${key}" data-value="${value}" aria-pressed="${value===current}"${go===null?'':` data-go="${go}"`}>${text}</button>`);
    return `<div class="rc-select" role="group" aria-label="${label}"><b>${label}</b>${buttons.join('')}</div>`;
  }

  // The same 35 positions are compared in every example.
  const digits = {
    1: ['00100','01100','00100','00100','00100','00100','11111'],
    7: ['11111','00001','00010','00100','01000','01000','01000'],
    test: ['11111','00001','00010','00100','01000','10000','10000'],
    new: ['11111','00001','00010','01110','01000','01000','01000'],
    slant: ['00010','00110','00100','00100','00100','01000','11111']
  };
  function digit(key, label, reference, row = 0) {
    const cells = digits[key].join('').split('').map((bit,i) => {
      const mismatch = reference && reference[i]!==bit;
      return `<i class="${bit==='1'?'rc-ink':''} ${mismatch?'rc-diff':''}"></i>`;
    }).join('');
    return `<figure class="rc-digit"><figcaption>${label}</figcaption>
      <div class="rc-pixels" role="img" aria-label="Five by seven digit pattern">${cells}
        ${row?`<span style="--row:${row}"></span>`:''}</div></figure>`;
  }
  walk('ai', 'Artificial intelligence (AI) · recognising a digit',
    ['Scan','Compare','Predict'], (n,s) => {
      const sample = s.sample || 'new';
      const bits = digits[sample].join('');
      const misses = key => [...digits[key].join('')].filter((v,i)=>v!==bits[i]).length;
      const predicted = misses(1)<misses(7)?1:7;
      const stored = key => `<div>${digit(key,'Stored '+key,n?bits:null,n?0:4)}
        <strong>${n?misses(key)+' differ':'? / 35'}</strong></div>`;
      return pair(`<div class="rc-digits"><div>${digit(sample,'New parcel',null,n?0:4)}
          <strong>${n===2?'Read as '+predicted:'Digit ?'}</strong></div>${stored(1)}${stored(7)}</div>`,
        tag('Parcel sorter · fixed patterns') +
        `<p>AI lets computers perform tasks such as recognition and reasoning that normally need human intelligence.</p>` +
        select('Parcel','sample',{new:'A',slant:'B'},sample) +
        ask([
          'The camera saves 35 pixels. The sorter needs a digit. Count the differences in row 4 first.',
          'Orange rings mark unequal pixels. This rule chooses the fewest differences. Which digit wins?',
          `The program predicts ${predicted}. Try parcel ${sample==='new'?'B':'A'}. How could unfamiliar handwriting fool this rule?`
        ][n]));
    });

  walk('training','AI models · training, testing and use',
    ['Train','Check label','Use model'], n => {
      const examples = [
        ['7','Training','Label 7'],
        ['test','Test',n?'Label 7':'Label hidden'],
        ['new','New parcel',n===2?'Guess 7':'No label']
      ].map(([key,label,value],i)=>`<div class="${i===n?'rc-active':''}">
        ${digit(key,label,null,i===0&&n===0?1:0)}<strong>${value}</strong></div>`);
      return pair(`<div class="rc-digits">${examples.join('')}</div>`,
        tag(['01 · Learn from a mistake','02 · Independent test','03 · A live prediction'][n]) +
        `<p>${[
          'A different model guessed 1 for the left image. A person labelled it 7. The error helps adjust how strongly each pixel affects future guesses.',
          'The model predicted 7 for the middle image. Compare it with the label kept out of training. Record a correct answer and keep the model unchanged.',
          'The sorter now reads an unseen parcel. It predicts 7, but nobody has checked the label. Staff can inspect uncertain results.'
        ][n]}</p>` +
        ask(['Look at the top row. Predict the test digit before revealing its label.',
          'Why would testing on the training images give misleading results?',
          'Can the sorter claim a correct result before someone checks the parcel?'][n]) +
        '<a class="rc-reading" href="reading/index.html">How models learn</a>');
    });

  // A platform number competes with the destination sign for the OCR crop.
  function station({region='', crop=false, blur=false}={}) {
    const view = crop ? (region==='platform'?'31 26 77 71':'197 69 208 85') : '0 0 450 226';
    return `<svg class="rc-station" viewBox="${view}" role="img" aria-label="Illustrated station wall, platform 4 and a ${blur?'blurred':'clear'} French exit sign">
      <rect width="450" height="226" fill="#d6dfd8"/>
      <path fill="#bfcfc7" d="M0 0H450V25H0zM0 174H450V226H0z"/>
      <path stroke="#a2b6ae" stroke-width="1.5" d="M0 52H450M0 96H450M0 140H450M0 184H450M60 0V226M180 0V226M300 0V226M420 0V226"/>
      <path fill="#324b52" d="M0 197H450V226H0zM0 0H450V10H0z"/>
      <path d="M10 214H450" stroke="#ebc383" stroke-width="4" stroke-dasharray="26 8"/>
      <rect x="38" y="31" width="63" height="63" rx="3" fill="#233f6d"/>
      <text x="70" y="80" font-size="50" font-weight="650" text-anchor="middle" fill="white">4</text>
      <rect x="116" y="56" width="306" height="111" rx="6" fill="#204a42" opacity=".2"/>
      <rect x="112" y="51" width="304" height="111" rx="6" fill="#166048" stroke="white" stroke-width="4"/>
      <path d="M128 109h57m-22-22 22 22-22 22" stroke="white" stroke-width="8" fill="none"/>
      <text x="209" y="131" font-size="65" font-family="Arial" font-weight="bold" fill="white"
        ${blur?'style="filter:blur(3px)"':''}>Sort<tspan opacity="${blur?'.4':'1'}">i</tspan>e</text>
      ${region?`<rect ${region==='platform'?'x="34" y="27" width="71" height="71"':'x="201" y="72" width="199" height="77"'}
         fill="none" stroke="#ffda71" stroke-width="4"/>`:''}</svg>`;
  }
  function letters(text) {
    const aligned = text==='Sorte'?'Sort·e':text;
    return `<span class="rc-letters" role="img" aria-label="${text}">${[...aligned].map(c=>
      `<b aria-hidden="true" class="${c==='·'?'rc-missed':''}">${c}</b>`).join('')}</span>`;
  }
  walk('image-recognition', 'Image recognition and optical character recognition',
    ['Capture','Locate','Read text'], (n,s) => {
      const region = s.region || 'sign', platform = region==='platform';
      const target = n?region:'';
      return pair(station({region:target}) + '<p class="rc-caption">Station camera · illustrated view</p>',
        tag(['Camera pixels','Image recognition','Optical character recognition (OCR)'][n])+
        `<p>${[
          'Ana wants the exit. The camera stores pixels from the whole wall. Which region should her reader examine?',
          'The reader locates objects by matching shape, size and colour. The yellow outline selects the pixels for the next step.',
          'OCR compares patterns of pixels inside the selected region with known character shapes. The result is editable text.'
        ][n]}</p>` +
        select('Read','region',{sign:'Green sign',platform:'Blue sign'},n?region:null,1) +
        (n===2?`<div class="rc-readout">${letters(platform?'4':'Sortie')}</div>`:'')+
        ask(n===0?'What could go wrong even if every character is read correctly?':
          n===1?'What text will OCR produce from the selected pixels?':
            platform?'The 4 is correct, but it identifies a platform. Try the green sign.':
              'Sortie means exit. Try the blue sign. Which step changes the answer?'));
    });

  // Peak amplitudes share the same 120-sample windows and time axis in all three clips.
  function wave(name, label) {
    const data=window.S7Waves[name];
    const bars=data.map((v,i)=>`M${i} ${(32-v*53).toFixed(2)}v${(v*106).toFixed(2)}`).join('');
    return `<button class="rc-audio" data-audio="${name}" aria-label="Play or stop ${label}">
      <span>${label}</span><svg viewBox="0 0 162 64" role="img" aria-label="Sound peaks over 0.88 seconds" preserveAspectRatio="none">
      <path d="M0 32H162" stroke="currentColor" opacity=".4"/><path d="${bars}" stroke="currentColor"/></svg></button>`;
  }
  walk('translation', 'OCR, translation and text-to-speech',
    ['Capture','Read letters','Check','Match','Translate','Listen'], (n,s) => {
      const blurred=s.capture!=='clear', checked=s.check==='yes', crop=s.view!=='wall';
      const raw=section7Models.readingPipeline({blurred})[1].output;
      const pipeline=section7Models.readingPipeline({blurred,corrected:blurred&&checked});
      const word=pipeline[1].output, spoken=pipeline[3].output;
      const sign=blur=>station({region:n||crop?'sign':'',crop,blur});
      const controls=select('Photo','capture',{blur:'Blur',clear:'Clear'},blurred?'blur':'clear')+
        select('Check','check',{no:'Off',yes:'On'},checked?'yes':'no')+
        select('View','view',{word:'Word',wall:'Wall'},crop?'word':'wall',null);
      const evidence=[
        ['OCR',letters('Sortie'),letters(raw)],
        ['Check','Sortie',word+(checked?' ✓':'')],
        ['French','Sortie · way out',word==='Sorte'?'Sorte · kind':'Sortie · way out'],
        ['English','Exit',spoken],
        ['Speech',wave('exit','Exit'),wave(spoken.toLowerCase(),spoken)]
      ].map(([label,left,right],i)=>[label,n>i?left:'—',n>i?right:'—']);
      const note=[
        blurred?'Predict the effect of a blurred i. The reference image stays clear.':'Both images are clear. Predict the letters the reader will find.',
        'OCR produces letters. Which position, if any, differs from the reference?',
        checked?(blurred?'A reader checked the original sign and restored the missing i.':'The reader confirms all six letters.'):'The text is unchecked. Could a wrong spelling still form a real word?',
        word==='Sorte'?'Language processing groups the letters into Sorte. It matches a real word in the French database, so the error survives.':'Natural language processing groups the letters and matches a word in a French database.',
        'The app finds the English equivalent in a second database. How can someone hear this text?',
        'Text-to-speech generates a sound wave. Play both outputs. Which earlier step explains what you hear?'
      ][n];
      return `<div class="rc-controls">${controls}</div>`+
        table(['Stage', 'Reference'+sign(false), 'Test'+sign(blurred)],evidence,'rc-ocr')+
        `<p class="rc-caption">Classroom simulation · recorded speech peaks over 0.88 s</p>${ask(note)}`;
    });

  const stationPlan = `<svg viewBox="0 0 430 136" class="rc-plan" role="img" aria-label="Station map, kiosk to exit">
    <rect width="430" height="136" fill="#e1ede1"/>
    <path d="M118 0V136M330 0V52M330 88V136" stroke="#456961" stroke-width="5"/>
    <path d="M32 6V130M48 6V130" stroke="#314b57" stroke-width="5"/>
    <path d="M24 11H56M24 28H56M24 45H56M24 62H56M24 79H56M24 96H56M24 113H56" stroke="#314b57" stroke-width="4"/>
    <g font-size="21" font-weight="650" fill="#183e36"><text x="68" y="75">P4</text><text x="168" y="105">Kiosk</text><text x="351" y="48">Exit</text></g>
    <path d="M195 52H281V70H395" stroke="#a44328" stroke-width="5" stroke-dasharray="8 4" fill="none"/>
    <path d="M382 60L399 70L382 80" fill="#a44328"/><circle cx="195" cy="52" r="10" fill="#a44328"/></svg>`;
  walk('speech','Speech recognition and language processing',
    ['Record','Compare','Words','Request'], n => {
      const score=(text,value)=>`<div class="rc-score"><b>${text}</b><span><i style="width:${value}%"></i></span>${value}%</div>`;
      const matches=`<div class="rc-matches">${score('show',90)}${score('slow',10)}${score('map',80)}${score('mat',20)}</div>`;
      return pair(tag('Station kiosk · microphone') + wave('command','Listen')+
        '<p class="rc-caption">Recorded sound · 0.88 seconds</p>' +
        (n?matches+'<p class="rc-caption">Illustrative word probabilities</p>':''),
        tag(['Speech signal','Speech recognition','Recognised text','Matched request'][n]) +
        (n>1?'<p class="rc-quote">“show map”</p>':'')+
        (n===3?stationPlan:'')+
        `<p>${[
          'Ana speaks to the kiosk. It detects speech and records the changing signal from the microphone. Play the recording.',
          'The program compares sounds with stored speech patterns. Choose the most likely word in each pair.',
          'Natural language processing compares the combined words with known requests.',
          'The kiosk opens the plan. Speech recognition takes sound as input. Text-to-speech produces sound.'
        ][n]}</p>` +
        (n<3?ask(['What must the computer find before it can follow the command?','Which two words should appear on screen?','What action fits these words?'][n]):''), 'rc-speech');
    });

  function face(reference, measured) {
    const eye=reference?26:19;
    const skin=reference?'rc-sam-tone':'rc-camera-tone';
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
    return '<svg class="rc-face" viewBox="0 0 160 160" role="img" aria-label="'+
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

  walk('faces','Face detection and identification',
    ['Detect','Measure','Decide'], (n,s) => {
      const limit = s.limit==='15'?15:3;
      const photo=(reference,name,units)=>`<figure>${face(reference,n>0)}
        <figcaption>${name} · ${n?units+' units':'face detected'}</figcaption></figure>`;
      const pairView=`<div class="rc-portraits">${photo(false,'Camera',38)}${n?photo(true,'Sam',52):''}</div>`;
      const result = limit===3?'No match. Leave the photo unlabelled.':'The rule suggests Sam. A wider limit can produce a false match.';
      return pair(pairView, tag(['Live focus','Photo library · same scale','Simplified matching rule'][n])+
        (n===0?`<p>The camera compares each frame with learned face patterns in real time. Detecting a face tells it where to focus.</p>
          ${ask('Can it identify Sam from the detection alone?')}`:
        `<p>Sam’s eye spacing is stored in a database. Compare it with the distance between the camera image’s pupils. A match allows a gap up to the chosen limit.</p>
          ${select('Limit','limit',{3:'3 units',15:'15 units'},String(limit),null)}
          ${n===1?ask('How far apart are the two measurements? Is the difference small enough?'):
            ask(`52 − 38 = 14 units. ${result}`)+'<p class="rc-caption">Real systems compare many features and can still make mistakes.</p>'}`));
    });

  // Camera coordinates share an origin and scale across the scene and all frame markers.
  function wildlife(n,positions) {
    const x=value=>75+value*4;
    const location=x(positions[Math.max(0,n-1)]);
    const trees=Array.from({length:14},(_,i)=>{
      const height=57+((i*79)%76), cx=9+47*i;
      return `<path transform="translate(${cx} 144) scale(${height/90})"
        fill="${i%3===0?'#61816f':'#87a18c'}" d="M-4 0v-12h-26l16-23h-9l15-23h-7L0-90l15 32H8l15 23h-9l16 23H4V0Z"/>`;
    }).join('');
    const fox=`<g transform="translate(${location} 144) scale(${n>1&&positions[1]<positions[0]?-1:1} 1)">
      <ellipse cx="0" cy="27" rx="45" ry="5" fill="#606d48" opacity=".24"/>
      <path d="M-17-6C-40-17-50 6-70-3Q-55 28-20 8" fill="#b14c28"/>
      <path d="M-70-3Q-61 13-48 13L-53 6L-47 1Q-57 3-70-3" fill="#fff3d2"/>
      <path d="M-28 5L-24 23L-14 26L-19 7M13 4L19 26H28L20 19L24 1" fill="#4d382a"/>
      <path d="M-28 4Q-28-17-7-14L10-12L21-22L31-8Q28 12 7 12L-17 8L-29 27H-39L-33 20Z" fill="#dc692e"/>
      <path d="M6 6L1 25L10 27L9 22L18 6M-39 27L-33 20L-27 21L-29 27" fill="#503428"/>
      <path d="M12-14L14-39L26-29L36-41L39-20L52-12L32-3L19-3L13-8Z" fill="#ce552a"/>
      <path d="M16-18L18-32L23-25L27-27L34-34L36-25" fill="#623f31"/>
      <path d="M13-8L29-15L49-11L27 1L20 9Z" fill="#fff3df"/>
      <circle cx="34" cy="-20" r="2.5" fill="#172e28"/><circle cx="51" cy="-12" r="3.1" fill="#172e28"/>
    </g>`;
    const scale=[0,30,60,90,120].map(v=>`<path d="M${x(v)} 185v8" stroke="#375649" stroke-width="2"/>
      <text x="${x(v)}" y="218" text-anchor="middle">${v}</text>`).join('');
    const history=positions.slice(0,n).map((v,i)=>`<g transform="translate(${x(v)} ${240+i*25})">
       <path stroke="#658876" stroke-dasharray="4 4" d="M0 0V${-(13+i*25)}"/>
       <circle r="6" fill="#ac4225"/><text x="${v>92?-11:11}" y="6" text-anchor="${v>92?'end':'start'}">${v} px</text></g>`).join('');
    return `<svg class="rc-forest" viewBox="0 0 630 309" role="img" aria-label="Wildlife camera. ${n?'Fox positions in pixels: '+positions.slice(0,n).join(', '):'Inspect the animal before recording.'}">
      <rect width="630" height="185" fill="#d7e6e0"/><circle cx="502" cy="52" r="36" fill="#fff1c4"/>
      <path fill="#aec6b6" d="M0 96L68 72L117 82L256 21L369 93L507 79L630 92V156H0Z"/>${trees}
      <path fill="#b5c38a" d="M0 132Q180 119 356 135T630 130V185H0Z"/>
      <path d="M0 183Q261 141 630 163V185H0Z" fill="#d6cd97"/>${fox}
      ${n?`<path d="M${location} 112V186" stroke="white" stroke-width="4"/><path d="M${location} 112V186" stroke="#6e3020" stroke-width="2" stroke-dasharray="5 3"/>
        <circle cx="${location}" cy="144" r="6" fill="#843a22" stroke="white" stroke-width="3"/>`:''}
      <g font-size="20" fill="#1e4137"><path d="M75 185H555" stroke="#375649" stroke-width="2"/>${scale}
      ${[1,2,3].map((i)=>`<text x="9" y="${221+25*i}">F${i}</text>`).join('')}${history}</g></svg>`;
  }
  walk('tracking','Image recognition and tracking across frames',
    ['Observe','Detect','Track','Act'], (n,s)=>{
      const west=s.direction==='west';
      const positions=west?[50,20,5]:[50,80,110];
      return pair(wildlife(n,positions)+
        '<p class="rc-caption">Illustrated frames · horizontal position in pixels from the left of the scale</p>',
        tag(n?'Recording · frame '+n:'Wildlife camera · standby')+
        '<p>A wildlife camera records when it detects a fox. A second camera covers the area to the right.</p>'+
        select('Sequence','direction',{east:'A',west:'B'},west?'west':'east')+
        ask([
          'The model learned features from labelled pictures. What should it look for in these pixels?',
          'A likely fox triggers recording to permanent storage. Can one position tell us which way it is moving?',
          'The model matches the same fox across two frames. Which way should the camera turn? Should the next camera start?',
          west?'50, 20, 5. The fox moves left. Turn left and leave the right camera idle.':
            '50, 80, 110. The fox moves right. Turn right and start the next camera. Try sequence B.'
        ][n]),'rc-tracking');
    });

  summary('recognition-summary','AI applications · image, text and speech',
    table(['Task','How it uses the input','Result at the station'],[
      ['Image recognition','Find a shape, size, colour or learned feature in stored pixels.','Locate the exit sign.'],
      ['OCR','Match the selected pixels to character patterns.','Produce searchable letters in Sortie.'],
      ['Speech recognition','Compare recorded sound with speech patterns.','Identify likely words such as “show map”.'],
      ['Language processing','Match words to a database or request. Context can help fill gaps.','Translate Sortie to Exit or open the map.'],
      ['Text-to-speech','Generate a waveform for the text.','A speaker says “Exit”.']
    ],'rc-review')+ask('A clear voice can still speak the wrong word. Check the recognised letters first.'));

  summary('application-summary','AI applications · prediction and action',
    table(['Application','What a pattern suggests','Possible action'],[
      ['Medical imaging','An unusual area on a scan','Ask a specialist to review it.'],
      ['Payment checks','Spending differs from past purchases','Check for fraud.'],
      ['Maintenance','Vibration suggests a fault','Schedule an inspection.'],
      ['Recommendations','A reader may like a book','Rank the book higher.'],
      ['Driving assistance','An obstacle may be ahead','Warn the driver.'],
      ['Tracking','Positions increase across frames','Start the camera on the right.']
    ],'rc-review')+ask('Recognising a pattern supports a prediction. A stored record alone gives no prediction. A risk score needs checking.'));
})();


(() => {
  'use strict';
  const { walk, summary, paper, task } = window.S7;
  const models = section7Models;
  const num = x => x.toLocaleString('en-GB');
  const pick = (name, selected, values, caption, reset = false) =>
    `<div class="choices imp-pick" role="group" aria-label="${caption}">${Object.entries(values).map(([key,label]) =>
      `<button class="choice" data-pick="${name}" data-value="${key}" aria-pressed="${key === selected}"${reset?' data-go="0"':''}>${label}</button>`).join('')}</div>`;
  const pair = (left, right) => `<div class="split imp-pair"><div>${left}</div><div>${right}</div></div>`;
  const note = text => `<p class="imp-note">${text}</p>`;
  const heading = text => `<div class="tag">${text}</div>`;
  const ask = text => `<p class="imp-ask">${text}</p>`;
  const art = (h, title, body) => `<svg class="imp-art" viewBox="0 0 520 ${h}" role="img" aria-label="${title}">${body}</svg>`;
  const repeat = (count, fn) => Array.from({length:count}, (_,i)=>fn(i)).join('');
  const review = (prompt, points) => `<div class="imp-review">${ask(prompt)}<ul>${points.map(([title,text]) =>
    `<li><strong>${title}</strong> ${text}</li>`).join('')}</ul></div>`;

  walk('social-access', 'Social benefits of accessible information',
    ['Meet a traveller','Read transcript','Explain access'], (n,s) => {
      const who = s.traveller || 'leo';
      const [barrier,words,benefit] = {
        leo:['Leo understands French but cannot see the letters clearly.', 'Sortie, à droite.', 'Spoken directions let Leo find the exit independently, even from a distance.'],
        ana:['Ana can see every letter. She speaks English and cannot read French.', 'Exit on the right.', 'Translation gives Ana the meaning. Reading the French aloud would leave the language barrier in place.'],
        mo:['Mo speaks French but struggles to read the instructions.', 'Sortie, à droite.', 'Mo recognises the words by ear. Reading the instructions aloud helps him follow them.']
      }[who];
      const sign = art(254,'A French station sign says Sortie with a right arrow.',`
        <path fill="#d9e7df" d="M0 0H520V254H0z"/>
        <path stroke="#aac6bd" stroke-width="3" d="M0 208H520M0 40H520M0 95H520M0 150H520M55 40V208M165 40V208M275 40V208M385 40V208M495 40V208"/>
        <path d="M118 0V62M398 0V62" stroke="#446457" stroke-width="9"/>
        <path fill="#193934" d="M61 52H455V188H61z"/><path fill="#195646" d="M61 52H455V177H61z"/>
        <text x="96" y="135" font-weight="700" font-size="63" fill="white">Sortie</text>
        <path stroke="white" stroke-width="12" fill="none" d="M337 114h80m-30-32 32 32-32 32"/>
        <path stroke="#fdfbf3" stroke-width="9" d="M0 225H520"/>`);
      return pair(sign + pick('traveller',who,{leo:'Leo',ana:'Ana',mo:'Mo'},'Choose a traveller',true),
        heading('One station · Three travellers') + `<p>${barrier}</p>` +
        (n ? heading('Spoken output · Transcript') + ask(`“${words}”`) : ask('What help would let this traveller find the exit?')) +
        note(n===2 ? benefit : n ? 'Which barrier has the system removed?' : 'A social impact changes what people can do, learn or share.'));
    });

  // Each square represents one sentence. The bars below instead use a common percentage scale.
  walk('fairness', 'Social impact · unequal caption accuracy',
    ['Count errors','Compare rates','Pool the tests'], (n,s) => {
      const key = s.sample || 'uneven';
      const r = key==='same' ? models.summariseGroups([
        {name:'Accent A', correct:19, total:20}, {name:'Accent B', correct:76, total:80}
      ]) : models.fairnessSummary(key);
      const message = {
        uneven:'A supplies 90 of 100 sentences. Half of B’s captions are wrong despite 95% overall.',
        balanced:'B still gets half right. Changing the mix of accents alone brings the overall rate down to 75%.',
        improved:'B now gets nine right. Test more speakers independently before relying on this improvement.',
        same:'Both tests score 95% overall. B scored 5/10 (50%) in the first test and 76/80 (95%) here.'
      }[key];
      const transcript = `<div class="imp-caption"><div>Spoken <b>“Gate fifteen.”</b></div><div>Caption <b>Gate <mark>fifty</mark>.</b></div></div>`;
      const dots = r.groups.map(g => `<div class="imp-dotline"><b>${g.name}</b><div class="imp-dots" aria-hidden="true">${repeat(g.total,i=>`<i${i>=g.correct?' class="imp-miss"':''}></i>`)}</div><span>${g.correct} / ${g.total}</span></div>`).join('');
      const rates = [...r.groups,...(n===2 ? [{name:'Overall',...r}] : [])].map(g =>
        `<div class="imp-rate"><div>${g.name} · ${g.correct} / ${g.total} correct <strong>${g.rate}%</strong></div><div><i style="width:${g.rate}%"></i></div></div>`).join('');
      return pick('sample',key,{uneven:'90 A / 10 B',balanced:'10 A / 10 B',improved:'B improved',same:'20 A / 80 B'},'Illustrative caption tests') +
        pair(heading(n ? 'Accuracy · 0 to 100%' : 'One square per sentence · Correct / total') +
          (n ? rates : dots + `<div class="imp-key">Filled = correct · Cross = error</div>`),
          heading('Club recording · Caption error') + transcript +
          (n===0 ? note('Captions show a transcript, a written record of speech.') : '') +
          (n===2 ? `<p><b>Gap = ${r.groups[0].rate} − ${r.groups[1].rate} = ${r.gap} percentage points.</b> ${message}</p>` :
            ask(n ? 'How many captions were correct across both groups? Add the counts before dividing.' : 'Which accent has the higher error rate?') +
            note(n ? 'Does either group dominate the combined test?' : 'Accuracy = correct sentences ÷ all sentences × 100%.'))) +
        note('Invented tests. Check recordings and test conditions before explaining any gap.');
    });

  walk('participation', 'AI and participation · interpreting a result',
    ['Read the log','Ask Imani','Share the log?','Check authorship'], n => {
      const log = art(206,'Example pauses of 4, 6 and 5 seconds before lunch and 19, 22 and 17 seconds after lunch.',`
        <g fill="#31574e" font-size="21"><text x="24" y="26">Before lunch</text><text x="300" y="26">After lunch</text></g>
        <path d="M0 195H520M254 0V195" stroke="#a5b6a8" stroke-width="2"/>
        ${[4,6,5,19,22,17].map((v,i)=>`<g transform="translate(${32+i*74+(i>2?53:0)} 195)">
        <rect y="${-v*6}" width="43" height="${v*6}" fill="${i>2?'#ae502f':'#266258'}"/>
        <text x="21" y="${-v*6-7}" text-anchor="middle" font-size="22" fill="#193934">${v}s</text></g>`).join('')}`);
      const questions = ['A reading tutor flags a difficulty. What else could explain the longer pauses?',
        '“My brother and I take turns on one tablet.”','Should the tutor pass this log to another company?',
        'Can these pauses show who wrote the homework?'];
      return pair(heading('Imani · Six pauses in reading · Example') + log,
        heading(['Prediction','Imani’s explanation','Privacy','Separate homework check'][n]) + ask(questions[n]) + note([
          'Separate what the tutor measured from what it inferred.',
          'Ask about device access first. Offer reading support at a time when Imani has the tablet to herself.',
          'Sharing exposes private routines. Knowing that every pause is recorded can also make Imani anxious.',
          'No. If Imani submits text a tool wrote, ask her to explain her reasoning and check permission to reuse the text.'
        ][n]));
    });

  summary('social-summary', 'Social and ethical impacts of AI', review('Who gains access, and who could be left out?', [
    ['Access.', 'Speech helps with sight, reading or language barriers. Unequal internet access widens the digital divide.'],
    ['Fairness.', 'Compare errors by group. Let people challenge decisions and ask for human review.'],
    ['Learning.', 'Spot difficulties early and adapt practice. Learning at one’s own pace can improve results and confidence.'],
    ['Skills.', 'Copying removes reasoning practice. Repeating errors spreads misinformation.'],
    ['Teamwork.', 'Studying alone can reduce face-to-face practice and increase loneliness or anxiety.'],
    ['Authorship.', 'Schools may need to redesign assessments and check intellectual property rights.'],
    ['Privacy.', 'Constant observation can cause stress. Sharing recordings may expose personal behaviour.']
  ]));

  walk('application-example', 'AI applications · explain and state',
    ['Listen','Match words','State a benefit'], n => {
      const map = art(204,'Station map with a route from the kiosk to the exit.',`
        <path fill="#e1eadb" d="M0 0H520V204H0z"/>
        <path d="M0 62H520M181 0V204M360 0V204M0 155H520" stroke="#fffcf5" stroke-width="35"/>
        <path d="M89 155H360V62H446" stroke="#1a6857" stroke-width="7" fill="none" stroke-linejoin="round" stroke-dasharray="12 6"/>
        <circle cx="89" cy="155" r="12" fill="#a44328"/><circle cx="446" cy="62" r="12" fill="#154c3e"/>
        <g font-size="24" fill="#154c3e"><text x="30" y="123">Kiosk</text><text x="414" y="35">Exit</text></g>`);
      return pair(heading('Station kiosk · Ana says')+ask('“Show map.”') +
        (n===2 ? map : `<div class="imp-caption">Recognised words <b>${n?'show map':'…'}</b></div>`),
        `<p>Explain how a station kiosk responds to Ana’s voice. State a benefit for a traveller who struggles to read the menu.</p>` +
        note(n ? 'The kiosk compares the recording with stored speech patterns to find the most likely words.' : 'What can the kiosk compare the sound with?') +
        (n===2 ? note('It matches “show map” to a request and opens the plan. The traveller can find the map without reading the menu.') : n ? ask('What should the kiosk do with these words?') : ''));
    });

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
  const money = value => '£' + num(value);
  const difference = (v, cash = false) => v === 0 ? 'Both totals are equal.' :
    'AI ' + (cash ? 'costs ' + money(Math.abs(v)) : 'uses ' + num(Math.abs(v)) + ' kWh') + (v>0 ? ' less.' : ' more.');

  walk('productivity', 'Economic impact · output, jobs and profit',
    ['Schedule jobs','Count sales','Consider jobs'], (n,s) => {
      const orders = s.orders || '8';
      const lane = (name,hours) => {
        const jobs = Math.min(Number(orders),8/hours);
        return `<div class="imp-shift"><div>${name} · ${hours} h per job <b>${n?`${jobs} × £30 = ${money(jobs*30)}`:''}</b></div>
          <div class="imp-jobs">${repeat(jobs,i=>`<span style="grid-column:span ${hours}">${i+1}</span>`)}</div></div>`;
      };
      return pair(heading('Lena’s workshop · 8 staff hours') +
        `<div class="imp-clock">${repeat(9,i=>`<span>${i}</span>`)}</div>` +
        lane('Manual',2)+lane('AI + review',1) + note('Each strip is one repair. Hatching shows unused time.'),
        pick('orders',orders,{8:'8 orders',4:'4 orders'},'Orders today')+
        `<p>AI predicts which parts to check. Lena charges £30 per repair.</p>` +
        (n ? ask(orders==='8' ? 'Eight sales bring in £120 more.' : 'Four sales still bring in £120.') :
          ask('How many orders can the team finish in one shift?')) +
        note(n===2 ? 'Routine checking jobs may disappear. Staff may need training to review predictions.' :
          n ? 'Profit is revenue minus costs. Deduct the tool’s cost and check whether wages changed.' :
          'Manual capacity is 8 ÷ 2. AI-assisted capacity is 8 ÷ 1.'));
    });

  // Fixed axes across all cost plans. The selected month changes only the reading guide.
  function costPlot(c, includeSetup) {
    const x = month => 76 + 35 * month;
    const y = cost => 220 - cost / 100;
    const line = (monthly, start, colour, manual) => {
      const selected = y(start + monthly*c.months);
      return `<path d="M76 ${y(start)}L496 ${y(start + 12*monthly)}" stroke="${colour}" stroke-width="5" ${manual?'stroke-dasharray="12 6"':''}/>
        <g transform="translate(${x(c.months)},${selected})" fill="${colour}">
          ${manual ? '<rect x="-8" y="-8" width="16" height="16"/>' : '<circle r="5.5" stroke="white" stroke-width="2"/>'}</g>`;
    };
    return art(264, `Cumulative cost in pounds over twelve months. ${includeSetup?'Includes':'Excludes'} set-up.`,`
      <g font-size="20" fill="#355f56">
        ${[0,5000,10000,15000,20000].map(v=>`<path stroke="#b2c5b8" d="M76 ${y(v)}H496"/>
          <text text-anchor="end" x="66" y="${y(v)+7}">${v?'£'+v/1000+'k':'£0'}</text>`).join('')}
        ${[0,1,3,6,9,12].map(v=>`<text x="${x(v)}" text-anchor="middle" y="250">${v}</text>`).join('')}
      </g>
      <path stroke="#526b61" stroke-dasharray="5 4" stroke-width="2" d="M${x(c.months)} 14V225"/>
      ${line(c.manual,0,'#195646',true)}${line(c.recurring,includeSetup?c.setup:0,'#ad4629',false)}`);
  }
  const invoice = lines => `<dl class="imp-bill">${lines.map(([item,price])=>`<div><dt>${item}</dt><dd>${price}</dd></div>`).join('')}</dl>`;
  walk('costs', 'Economic impact · total cost over time',
    ['Read the bill','Add monthly fees','Plot costs','Add set-up'], (n,s) => {
      const plan = s.plan || 'planned', months = s.months || '1';
      const c = models.costSummary(plan,Number(months));
      const upfront = n===3;
      const manual = n<2 ? c.manual : c.baselineTotal;
      const ai = n<2 ? c.recurring : c.recurring*c.months + (upfront ? c.setup : 0);
      const totals = `<div class="imp-totals"><span>■ Manual <b>${money(manual)}</b></span><span>● AI <b>${n?money(ai):'?'}</b></span></div>`;
      const bill = heading('AI · Monthly captioning bill') + invoice([
        ['Service',money(c.service)],['Human review',money(c.review)],['Upkeep',money(c.maintenance)],['Corrections',money(c.rework)]
      ]) + totals;
      const plot = heading(`Cumulative cost · Months · ${upfront?'With':'Before'} set-up`) + costPlot(c,upfront) + totals;
      const decision = c.breakEvenMonths ?
        `Saving per month = ${money(c.manual)} − ${money(c.recurring)} = ${money(c.monthlySaving)}. Break-even takes ${money(c.setup)} ÷ ${money(c.monthlySaving)} = ${c.breakEvenMonths} months.` :
        'Review and fixes push monthly costs above manual work. The set-up fee is never recovered.';
      return `<div class="imp-tools">${pick('plan',plan,{planned:'Planned',highReview:'More checks',lowerFee:'Lower fee'},'Cost case')}
        <div class="imp-control">Months ${pick('months',months,{1:'1',6:'6',12:'12'},'Months of captioning')}</div></div>` +
        pair(n<2 ? bill : plot, heading('Library · Same captioning workload') +
          (n<2 ? `<p>Manual work costs ${money(c.manual)} a month. Only the AI service charges ${money(c.setup)} for set-up, once.</p>` :
            `<p>Manual &nbsp; ${months} × ${money(c.manual)}<br>AI &nbsp; ${months} × ${money(c.recurring)}${upfront?' + '+money(c.setup):''}</p>`) +
          ask(['Which costs recur each month?',`What will each method cost over ${months} ${months==='1'?'month':'months'}?`,
            `Will adding ${money(c.setup)} once change which method is cheaper?`,difference(c.saving,true)][n]) +
          note(['Add the four monthly items first.','Multiply each monthly amount by the same number of months.',
            'The chart currently excludes set-up. Manual work has no set-up charge.',decision][n]));
    });

  summary('economic-summary', 'Economic impacts of AI',review('Does faster work mean a higher profit?', [
    ['Demand.', 'Faster diagnosis reduces labour per repair. Extra capacity can increase sales only if customers need it.'],
    ['Employment.', 'Automation can displace routine jobs. New review roles may require paid retraining.'],
    ['Costs.', 'Count purchase, set-up, operation, checks, maintenance and upgrades. Extra costs can reduce profit margins.'],
    ['Net saving.', 'Compare full costs over the same period for the same workload. Staff can switch tasks while wages stay the same.']
  ]));

  walk('profit-example', 'Economic impact · describe a consequence',
    ['Read the order book','Check income','Explain profit'], n => pair(
      heading('Workshop · Daily takings') + invoice([
        ['Orders completed','4'],['Price per repair','£30'],['Revenue',n?'£120':'?'],['Change in wages','£0'],['Extra AI fee','£50'],['Change in profit',n===2?'−£50':'?']
      ]), `<p>The repair team has only four orders today. It pays an extra £50 for AI and sends no staff home. Describe one impact on today’s profit.</p>` +
      ask(['Does spare time earn more money?','The same four sales earn £120. Which costs change?','Profit falls by £50.'][n]) +
      (n===2 ? note('The business pays the extra fee, completes no extra paid jobs and saves no wages.') : '')));

  task('economic-check', 'A parcel depot', 3,
    'A depot pays £900 a month to sort parcels. A new sorting system costs £500 to install, then £550 a month plus £200 a month for human checks. Parcel volume stays the same.<br><br>Compare the total costs over three months. [2]<br>Explain why the monthly price alone is misleading. [1]',
    ['Current method costs £2,700.', 'The new total is £500 + 3 × (£550 + £200) = £2,750.', 'The £450 operating saving has not yet covered installation.'],
    'The current method costs 3 × £900 = £2,700. The new one costs £500 + 3 × £750 = £2,750. It costs £50 more because the monthly saving has not yet covered installation.');
  // The same installation is examined three times, following a different physical resource.
  const farm = n => art(262, 'Irrigation pump, sprinkler, crops and control computer. Highlighted resource is '+['electricity','water','equipment'][n]+'.',`
    <path fill="#deede6" d="M0 0H520V262H0z"/><path fill="#abc387" d="M0 165H520V262H0z"/>
    <path fill="#90ac6e" d="M0 193L152 165H220L0 222ZM190 262L338 166H381L290 262Z"/>
    ${repeat(6,i=>`<g fill="#32654c" transform="translate(${15+i*52} 224)"><path d="M0 5Q-4-21-19-20Q-15 2 0 5Q4-29 18-24Q22-6 0 5"/><path stroke="#32654c" stroke-width="4" d="M0 3V18"/></g>`)}
    <path d="M0 169H191V112" stroke="#547571" stroke-width="13" fill="none"/><path stroke="#254840" stroke-width="12" d="M174 113H208"/>
    <g stroke="#30594c" stroke-width="5" fill="#f6e1a2"><path d="M60 186V135H115L134 160V186Z"/><circle cx="89" cy="162" r="28"/><circle cx="89" cy="162" r="10" fill="#195646"/></g>
    <rect x="347" y="58" width="123" height="140" rx="4" fill="#233f3b"/><rect x="360" y="72" width="95" height="110" fill="#51756a"/>
    ${repeat(4,i=>`<path stroke="#dce7d8" stroke-width="5" d="M367 ${83+10*i}H447"/>`)}
    <circle cx="409" cy="147" r="23" stroke="#fffdf6" stroke-width="3" fill="#244837"/>
    ${repeat(4,i=>`<path transform="translate(409,147)rotate(${90*i})" d="M0 0Q4-23 16-9Q18-3 0 0" fill="#fffdf6"/>`)}
    <g font-size="22" fill="#143e35" font-weight="600"><text x="55" y="114">Pump</text><text x="349" y="41">Computer</text></g>
    <g stroke="#12678a" opacity="${n===1?1:.38}" stroke-width="5" fill="none" stroke-dasharray="7 5">
    <path d="M191 111Q157-6 105 83M191 111Q243-40 311 139M191 111Q228 16 264 145"/>
    ${n===1?'<path d="M520 212H417Q409 212 409 202V172"/>':''}</g>
    ${n===0?'<path d="M520 235H98V190M386 235V198" fill="none" stroke="#a44328" stroke-width="7"/><path d="M323 195L300 224H313L304 247L335 213H319Z" fill="#fbdd69" stroke="#9c3b19" stroke-width="3"/>':''}
    ${n===2?'<rect x="339" y="50" width="139" height="156" fill="none" stroke="#a44328" stroke-width="6" stroke-dasharray="11 6"/>':''}`);
  walk('resources', 'Environmental impact · electricity, water and waste',
    ['Trace power','Trace water','Inspect hardware'], n => pair(
      farm(n)+note('The same crops need water for one year. AI predicts when to run the pump.'),
      heading(['Electricity · kWh','Water · litres','Equipment · useful life'][n]) +
      ask(['The pump runs less. Which other devices draw power?','Where else might the farm use water?','What happens if the computer fails after a year?'][n]) +
      note(['Shorter pumping can save energy. Training and running the model and cooling the computer also use electricity. A kilowatt-hour measures energy.',
        'Better timing may reduce wasted irrigation. Some cooling systems consume water too. Measure both supplies.',
        'Manufacturing a replacement takes energy and raw materials. Discarding devices early can add electronic waste.'][n])));

  function energyBars(e,n) {
    const annual = n>0, factor = annual ? 12 : 1;
    const scale = 1200*factor;
    const bar = (name,total,segments) => `<div class="imp-load"><div>${name}<b>${total===null?'?':num(total)} kWh</b></div>
      <div class="imp-stack">${segments.map((v,i)=>`<i style="width:${100*v/scale}%" title="${['Pump','Computing and cooling','Manufacture'][i]} · ${num(v)} kWh"></i>`).join('')}</div></div>`;
    return heading(`${annual?'Annual':'Monthly'} energy · 0 to ${num(scale)} kWh`) +
      bar('Old pump',1000*factor,[1000*factor])+
      bar(n===3?'AI including manufacture':'AI in use',n===3?e.comparisonTotal:n===0?null:e.operatingTotal,
        [e.pump*factor,e.computing*factor,...(n===3?[e.manufacturingAllocation]:[])])+
      `<div class="imp-key imp-legend"><span>Pump ${num(e.pump*factor)}</span><span>Computing + cooling ${num(e.computing*factor)}</span>${n>=2?`<span>Manufacture ${num(e.manufacturingAllocation)}</span>`:''}</div>`;
  }

  walk('energy', 'Environmental impact · a year of irrigation',
    ['Monthly loads','Count a year','Allocate','Compare totals'], (n,s) => {
      const load = s.load || 'efficient', life = s.life || 'long';
      const e = models.environmentSummary(load,life==='long'?60:12);
      return `<div class="imp-tools"><div class="imp-control">AI per month ${pick('load',load,{efficient:'80 kWh',intensive:'180 kWh'},'Computing and cooling per month')}</div>
        <div class="imp-control">Device life ${pick('life',life,{long:'60 months',short:'12 months'},'Device lifetime')}</div></div>` +
        pair(energyBars(e,n),heading('Same crops · 12 months') +
          `<p>${['The old pump uses 1,000 kWh each month. The new pump uses 850 kWh. Include the computer and cooling.',
            `Old pump = 1,000 × 12<br>AI = (850 + ${e.computing}) × 12 = ${num(e.operatingTotal)} kWh`,
            `Making the extra computer used 1,200 kWh once. Spread this evenly over ${e.lifetimeMonths} months.`,
            `Operation + manufacture<br>${num(e.operatingTotal)} + ${num(e.manufacturingAllocation)} = ${num(e.comparisonTotal)} kWh`][n]}</p>` +
          ask(['Which system uses less electricity in operation?',difference(e.operatingSaving),
            `1,200 × 12 ÷ ${e.lifetimeMonths} = ${num(e.manufacturingAllocation)} kWh`,difference(e.comparisonSaving)][n]) +
          note(['Add the monthly loads before multiplying by 12.',
            'How much of the computer’s manufacturing energy belongs to this year?',
            'Add this share to the operating total. Does the conclusion change?',
            'Change the lifetime alone. Water use, waste and emissions need separate evidence.'][n]));
    });

  summary('environment-summary', 'Environmental impacts of AI',review('What belongs in a fair comparison?',[
    ['Same work and period.', 'Compare the same crops over a year or the same journeys over a month.'],
    ['Savings.', 'Optimised routes can save fuel. Better scheduling may cut wasted heating, pumping or water.'],
    ['Operation.', 'Include energy for training and running models. Cooling may need electricity and water.'],
    ['Equipment.', 'Manufacture uses energy and raw materials. Early replacement raises the annual share and can add waste.'],
    ['Evidence.', 'Report what fell and what remains unknown. Emissions depend on the energy source.']
  ]));

  walk('energy-example', 'Environmental impact · evaluate a claim',
    ['Read the claim','Check the units','Evaluate'], n => pair(
      heading('Same crops · Annual records') + invoice([['Old system','12,000 kWh'],['AI including manufacture','11,400 kWh'],
        ...(n?[['Irrigation water','? litres'],['Cooling water','? litres']]:[])]),
      `<p>The farm saves 600 kWh a year after including the new computer. The manager says, “This proves we use less water.” Evaluate that claim.</p>` +
      ask(['What did the farm measure?','Which two water readings are missing?','The records establish an electricity saving only.'][n])+
      (n===2 ? note('Compare total irrigation and cooling water for the same crops and year before claiming a water saving.') : '')));

  task('environment-check', 'A heated warehouse', 3,
    'For the same year and indoor temperature, AI controls save 720 kWh of heating electricity. The computer uses 460 kWh and its share of manufacture is 300 kWh.<br><br>Calculate the overall change in electricity use. [2]<br>Explain one further environmental issue to investigate. [1]',
    ['The extra electricity is 460 + 300 = 760 kWh.', '760 − 720 = 40 kWh more overall.', 'Link a distinct concern such as electronic waste to the extra hardware.'],
    'The extra 760 kWh exceeds the saving by 40 kWh. Electricity use therefore rises. Check how long the computer will last because frequent replacements can produce more electronic waste.');

  summary('impacts-summary', 'AI · social, economic and environmental impacts', review('Which evidence would change your recommendation?', [
    ['Social.', 'Accessible services can widen participation. Check group errors and offer human review to people at risk of exclusion.'],
    ['Economic.', 'Faster work can raise sales if demand is high. Compare revenue and full costs, including checks and retraining.'],
    ['Environmental.', 'Scheduling can save fuel, electricity or water. Computing, cooling, manufacture and disposal may offset gains.'],
    ['Decide.', 'Recommend one action. Cite evidence for it and explain when you would reconsider.']
  ]));

  task('final-decision', 'A late bus service', 5,
    'An AI planner uses past ticket sales to predict demand. It drops the last bus to a village. The company saves £90 each night in fuel and wages but pays £65 each night for the service. One hospital worker depends on that bus.<br><br>Explain one social effect, the net financial effect and one environmental uncertainty. [3]<br>Recommend a change and say how to check it. [2]',
    ['A worker may lose a way home.', 'The company saves £25 per night under the proposal.', 'Reduced fuel use alone does not settle the effect of the computers or replacement journeys.', 'Give a workable alternative.', 'Name evidence to check before keeping it.'],
    'The worker may be unable to get home. The company saves £90 − £65 = £25 a night. Extra car journeys could offset fuel savings. Trial a smaller late bus and check ticket counts and total fuel use against the old service before deciding.');
})();
