// The diagrams are static so they can be read beside a paper answer or printed.
const ink = '#173f35', mint = '#e3f2e5', yellow = '#fff0bd';
const esc = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const label = (x,y,s,colour=ink) =>
  `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" fill="${colour}" font-size="18">${esc(s)}</text>`;
function box(x,y,width,s,kind='process') {
  const io = kind==='io';
  const t = kind==='terminal';
  const lines = s.split('\n');
  const height = lines.length === 1 ? 34 : 54;
  const top = y-height/2;
  const shape = io
    ? `<path d="M${x-width/2+12} ${top}h${width-12}l-12 ${height}h-${width-12}z"/>`
    : `<rect x="${x-width/2}" y="${top}" width="${width}" height="${height}" rx="${t?17:0}"/>`;
  const content = lines.map((line,i)=>label(x,top+17+i*20,line,t?'white':ink)).join('');
  return `<g fill="${t?ink:io?mint:'#fff'}" stroke="${ink}" stroke-width="1.8">${shape}</g>${content}`;
}
const test = (x,y,w,s) => `<path d="M${x} ${y-34}l${w/2} 34 -${w/2} 34 -${w/2} -34z" fill="${yellow}" stroke="${ink}" stroke-width="1.8"/>${label(x,y,s)}`;
function svg(id, w, h, alt, draw) {
  const line = (d,arrow=true) => `<path d="M${d}" fill="none" stroke="${ink}" stroke-width="2"${arrow?' marker-end="url(#'+id+'-head)"':''}/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(alt)}" style="font-family:Arial,sans-serif;font-weight:500">
    <title>${esc(alt)}</title>
    <defs><marker id="${id}-head" markerWidth="5" markerHeight="5" refX="5" refY="2.5" orient="auto"><path d="M0 0L5 2.5 0 5z" fill="${ink}"/></marker></defs>
    ${draw(line).join('')}
  </svg>`;
}

const fare = svg('fare',405,330,'Read Balance and Fare. If Balance is below Fare, deduct the fare. Otherwise display Low funds. Both paths end.',line=>[
  box(202,20,94,'Start','terminal'),line('202 37V58'),
  box(202,75,245,'INPUT Balance, Fare','io'),line('202 92V115'),
  test(202,149,213,'Balance < Fare'),
  line('95.5 149H86V200'),label(60,174,'Yes'),
  line('308.5 149H319V200'),label(342,174,'No'),
  box(86,227,162,'Balance ←\nBalance − Fare'),
  box(319,227,162,'OUTPUT\n"Low funds"','io'),
  line('86 254V274H202',false),line('319 254V274H202',false),
  line('202 274V291'),box(202,308,94,'End','terminal')
]);

const subtract = svg('subtract',403,310,'Input N. While N exceeds 1, subtract 2 from N. Then output N.',line=>[
  box(110,20,96,'Start','terminal'),line('110 37V54'),
  box(110,71,138,'INPUT N','io'),line('110 88V122'),
  test(110,156,158,'N > 1'),
  line('189 156H251'),label(219,140,'Yes'),box(322,156,142,'N ← N − 2'),
  line('322 139V105H110'),label(85,200,'No'),
  line('110 190V216'),box(110,233,149,'OUTPUT N','io'),
  line('110 250V270'),box(110,287,96,'End','terminal')
]);

const countdown = svg('countdown',435,358,'Set X to 10. While positive, output X only if below 6, subtract 3 on either path, then test again.',line=>[
  box(137,21,92,'Start','terminal'),line('137 38V55'),
  box(137,72,125,'X ← 10'),line('137 89V120'),
  test(137,154,152,'X > 0'),
  line('213 154H296'),label(253,138,'No'),box(342,154,92,'End','terminal'),
  line('137 188V214'),label(110,199,'Yes'),
  test(137,248,152,'X < 6'),
  line('213 248H281'),label(246,232,'Yes'),box(354,248,146,'OUTPUT X','io'),
  line('354 265V291H137',false),label(116,298,'No'),
  line('137 282V314'),box(137,331,157,'X ← X − 3'),
  line('58.5 331H16V104H137')
]);

const outside = svg('outside',435,390,'Set Count and I to zero. While I is below three, read T and increment Count only outside the interval 15 to 25. Increment I for every reading and display the final count.',line=>[
  box(137,21,100,'Start','terminal'),line('137 38V53'),
  box(137,70,196,'Count ← 0,  I ← 0'),line('137 87V118'),
  test(137,152,139,'I < 3'),
  line('206.5 152H249'),label(228,135,'No'),
  box(339,152,180,'OUTPUT Count','io'),line('339 169V188'),box(339,205,100,'End','terminal'),
  line('137 186V203'),label(111,195,'Yes'),box(137,220,135,'INPUT T','io'),line('137 237V254'),
  test(137,288,229,'T < 15 OR T > 25'),
  line('251.5 288H293'),label(271,270,'Yes'),
  box(360,288,134,'Count ←\nCount + 1'),
  line('360 315V334H137',false),label(113,337,'No'),
  line('137 322V348'),box(137,365,136,'I ← I + 1'),
  line('69 365H8V102H137')
]);

export const surveyFlow = svg('survey-replies',468,544,
  'Count every reply. Increase YesCount only for Yes. Both paths check YesCount. After three Yes replies output Replies, otherwise read again.',line=>[
    box(176,23,105,'Start','terminal'),line('176 40V59'),
    box(176,86,178,'Replies ← 0\nYesCount ← 0'),line('176 113V144'),
    box(176,161,169,'INPUT Reply','io'),line('176 178V197'),
    box(176,214,211,'Replies ← Replies + 1'),line('176 231V252'),
    test(176,286,202,'Reply = "Yes"'),
    line('277 286H316'),label(296,269,'Yes'),
    box(389,286,146,'YesCount ←\nYesCount + 1'),
    line('389 313V343H176',false),label(149,336,'No'),
    line('176 320V357'),test(176,391,225,'YesCount = 3'),
    line('63.5 391H14V129H176'),label(39,375,'No'),
    line('176 425V450'),label(204,435,'Yes'),
    box(176,467,199,'OUTPUT Replies','io'),line('176 484V505'),
    box(176,522,105,'End','terminal')
  ]);

// Keep the identifiers and inclusive limits identical to the five-mass pseudocode.
export const parcelFlow = svg('five-masses',1024,475,
  'Read exactly five masses. Add one to AcceptedCount and add Mass to TotalMass only for a mass from 2 to 5 inclusive. Report the count. Calculate and display the mean only if the count is positive. Otherwise report no accepted parcels.',line=>[
    box(222,21,96,'Start','terminal'),line('222 38V55'),
    box(222,82,305,'AcceptedCount ← 0, TotalMass ← 0\nIndex ← 1'),line('222 109V139'),
    test(222,173,210,'Index <= 5'),
    line('222 207V227'),label(196,215,'Yes'),box(222,244,160,'INPUT Mass','io'),
    line('222 261V278'),test(222,312,385,'Mass >= 2 AND Mass <= 5'),
    line('222 346V362'),label(193,353,'Yes'),
    box(222,389,361,'AcceptedCount ← AcceptedCount + 1\nTotalMass ← TotalMass + Mass'),
    line('414.5 312H450V426H222',false),label(432,291,'No'),
    line('222 416V436'),box(222,453,196,'Index ← Index + 1'),
    line('124 453H10V124H222'),

    line('327 173H522'),label(407,157,'No'),
    box(664,173,284,'OUTPUT AcceptedCount','io'),
    line('664 190V208'),test(664,242,322,'AcceptedCount > 0'),
    line('664 276V296'),label(638,285,'Yes'),
    box(664,323,259,'MeanMass ←\nTotalMass / AcceptedCount'),
    line('664 350V368'),box(664,385,226,'OUTPUT MeanMass','io'),
    line('825 242H908V296'),label(863,227,'No'),
    box(908,323,220,'OUTPUT\n"No accepted parcels"','io'),
    line('908 350V416H788',false),line('664 402V416H788',false),
    line('788 416V433'),box(788,450,96,'End','terminal')
  ]);

const weather = svg('weather',407,167,'WeatherReport calls ReadObservations, CalculateMean and PublishResult directly.',line=>[
  box(216,24,198,'WeatherReport'),
  line('216 41V106',false),line('78 106V76H346V106',false),
  box(78,133,147,'Read\nObservations'),box(216,133,115,'Calculate\nMean'),box(346,133,113,'Publish\nResult')
]);

const area = svg('area',441,192,'ReadRadius supplies Radius to the controller. The controller passes Radius to Area, receives Result and passes Result to Display.',line=>{
  const data=(x,y1,y2,caption,labelX)=>line(x+' '+y1+'V'+y2)+
    `<circle cx="${x}" cy="${y1}" r="4.5" fill="white" stroke="${ink}" stroke-width="2"/>`+label(labelX,y1>y2?95:124,caption);
  return [
    box(222,24,168,'Controller'),
    line('222 41V149',false),line('69 149V66H373V149',false),
    data(86,137,78,'Radius',125),
    data(204,82,140,'Radius',165),data(240,137,78,'Result',279),
    data(356,82,140,'Result',318),
    box(69,166,128,'ReadRadius'),box(222,166,110,'Area'),box(373,166,116,'Display')
  ];
});

export const transferVisuals = {
  's9-u03': {
    table: {
      headers: ['Identifier','Data type','Purpose','Initial value'],
      rows: [['ElapsedTime','REAL','Seconds since the start','0.0'],['Finished','BOOLEAN','Whether the runner has crossed the finish line','FALSE']]
    }
  },
  's9-u07': {question:fare},
  's9-u14': {question:subtract},
  'program-booking-flowchart': {question:countdown},
  'develop-module-responsibilities': {
    solution:weather,
    note:'WeatherReport calls PublishResult because the controller coordinates all three tasks.'
  },
  'develop-module-data': {
    solution:area,
    note:'The open circles mark data passed between modules. Read the arrowheads to find which module receives each value.'
  },
  'develop-state-guards': {
    table:{
      headers:['Current state','Event and guard','Output','Next state'],
      rows:[['Locked','Tap [Valid]','No message','Unlocked'],['Locked','Tap [NOT Valid]','Retry','Locked'],['Unlocked','Push','No message','Locked']]
    }
  },
  'develop-test-record': {
    table:{
      headers:['Test','Version','Purpose','Input','Expected','Actual','Outcome'],
      rows:[['T1','Original','Upper limit','7 days','Accept','Reject','Fail'],['T1','Corrected','Upper limit','7 days','Accept','Accept','Pass']]
    },
    note:'The agreed requirement and expected result stay the same.'
  },
  'review-9': {
    solution:outside,
    note:'The readings 15, 26 and 25 produce counts 0, 1 and 1. Only 26 lies outside the interval, so the final output is 1.'
  }
};
