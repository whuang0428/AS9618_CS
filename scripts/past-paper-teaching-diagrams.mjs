// Editable teacher diagrams; never substitutes for the separately reproduced official page.
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export function teachingDiagram(name, id) {
 const arrow=`${id}-arrow`;
 const text=(x,y,s,size=18)=>`<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" dominant-baseline="middle">${esc(s)}</text>`;
 const rect=(x,y,w,h,s,kind='process')=>`${kind==='decision'?`<path d="M${x},${y-h/2} L${x+w/2},${y} L${x},${y+h/2} L${x-w/2},${y} Z"/>`:kind==='input'?`<path d="M${x-w/2+9},${y-h/2} h${w} l-18,${h} h-${w} Z"/>`:`<rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="${kind==='end'?h/2:0}"/>`}${text(x,y,s)}`;
 const path=(d,head=true)=>`<path class="connector" d="${d}"${head?` marker-end="url(#${arrow})"`:''}/>`;
 let content='',height=900,description='';
 if(name==='review-star'){
  height=416;description='A central switch connects individually to four computers, a server, two printers and a router.';
  // Match the eight separate connections in Section 2, S25DRAW.
  content=`<style>#${id}-svg{min-width:0;max-width:610px;margin:auto;scroll-margin-top:100px}</style><g transform="scale(2)">`;
  content+=path('M105 44L185 84',false)+path('M225 44V84',false)+path('M345 44L265 84',false);
  content+=path('M126 104H164',false)+path('M324 104H286',false);
  content+=path('M105 164L185 124',false)+path('M225 164V124',false)+path('M345 164L265 124',false);
  for(const [x,y,s] of [[65,24,'Router'],[225,24,'Server'],[385,24,'Printer 2'],[65,104,'Printer 1'],[225,104,'Switch'],[385,104,'Computer 1'],[65,184,'Computer 4'],[225,184,'Computer 3'],[385,184,'Computer 2']])content+=rect(x,y,122,40,s);
  content+='</g>';
 } else if(name==='review-er'){
  height=478;description='CUSTOMER, PRODUCT and STAFF each have a one-to-many relationship with COMPLAINT. All three lines fork at COMPLAINT.';
  // Keep the four boxes and the three separate forks in the same positions as Section 8, E065A.
  content=`<style>#${id}-svg{min-width:0;max-width:560px;margin:auto}</style><g transform="translate(14 8) scale(2)">`;
  content+=rect(84,31,156,58,'CUSTOMER')+rect(352,31,156,58,'PRODUCT')+rect(84,200,156,58,'COMPLAINT')+rect(352,200,156,58,'STAFF');
  content+=path('M84 60V171 M72 171L84 151L96 171',false)+path('M352 60V111H134V171 M122 171L134 151L146 171',false);
  content+=path('M274 200H162 M162 188L182 200L162 212',false)+'</g>';
 } else if(name==='sentinel-flow'){
  description='Set Total to zero. Ignore all values up to and including the first 27. Add subsequent values, including any later 27, until zero. Output Total.';
  content=path('M400,78 V108')+path('M400,152 V198')+path('M400,242 V285')+path('M400,355 V408')+path('M290,320 H100 V220 H280')+text(230,301,'NO')+text(435,379,'YES')+path('M400,452 V495')+path('M400,565 V608')+text(435,584,'NO')+path('M510,530 H745 V765 H525')+text(565,511,'YES')+path('M400,652 V685 H130 V430 H280')+path('M400,787 V837');
  content+=rect(400,55,135,46,'START','end')+rect(400,130,190,44,'Set Total to 0')+rect(400,220,240,44,'INPUT Value','input')+rect(400,320,220,70,'Value = 27?','decision')+rect(400,430,240,44,'INPUT Value','input')+rect(400,530,220,70,'Value = 0?','decision')+rect(400,630,250,44,'Total ← Total + Value')+rect(400,765,250,44,'OUTPUT Total','input')+rect(400,860,135,46,'END','end');
 } else if(name==='reverse-array-flow'){
  height=1110;description='Input 100 values using indices 1 to 100, then output elements using indices 100 down to 1.';
  content=path('M430,68 V113')+path('M430,157 V215')+path('M430,285 V333')+text(466,304,'YES')+path('M430,377 V443')+path('M430,487 V520 H100 V250 H300')+path('M560,250 H795 V585 H540')+text(606,230,'NO')+path('M430,607 V663')+path('M430,707 V763')+path('M430,807 V865')+path('M310,900 H170 V685 H260')+text(242,878,'YES')+path('M430,935 V1027')+text(465,973,'NO');
  content+=rect(430,45,135,46,'START','end')+rect(430,135,220,44,'Set Index to 1')+rect(430,250,260,70,'Index <= 100?','decision')+rect(430,355,340,44,'INPUT Number[Index]','input')+rect(430,465,260,44,'Index ← Index + 1')+rect(430,585,220,44,'Set Index to 100')+rect(430,685,340,44,'OUTPUT Number[Index]','input')+rect(430,785,260,44,'Index ← Index - 1')+rect(430,900,240,70,'Index >= 1?','decision')+rect(430,1050,135,46,'END','end');
 } else if(name==='bounded-input-flow'){
  height=830;description='Read real values into at most 20 elements. Check 99.9 before storing and end after the twentieth stored value.';
  content=path('M410,68 V98')+path('M410,142 V193')+path('M410,237 V295')+path('M410,365 V408')+text(447,384,'NO')+path('M535,330 H770 V740 H477.5')+text(590,310,'YES')+path('M410,452 V493')+path('M410,537 V590')+path('M410,660 V717')+text(450,687,'YES')+path('M290,625 H105 V215 H275')+text(235,605,'NO');
  content+=rect(410,45,135,46,'START','end')+rect(410,120,220,44,'Set Index to 1')+rect(410,215,270,44,'INPUT Value','input')+rect(410,330,250,70,'Value = 99.9?','decision')+rect(410,430,280,44,'Data[Index] ← Value')+rect(410,515,260,44,'Index ← Index + 1')+rect(410,625,240,70,'Index > 20?','decision')+rect(410,740,135,46,'END','end');
 } else if(name==='pin-states'){
  height=520;description='S1 to S2 on Input PIN; S2 loops on Re-input PIN and displays error; Cancel returns to S1; Valid PIN reaches S4 and enables payment; Too many tries reaches S3 and blocks account.';
  const circle=(x,y,label)=>`<circle cx="${x}" cy="${y}" r="45"/>${text(x,y,label,22)}`;
  content='<circle cx="36" cy="284" r="8" style="fill:#132b40"/>'+path('M44,284 H115')+text(65,257,'START');
  // The diagonal endpoints use a 27–36–45 triangle to meet the state circles.
  content+=path('M196,257 C235,197 300,155 387,180')+text(264,161,'Input PIN');
  content+=path('M459,144 C528,28 336,28 405,144')+text(432,28,'Re-input PIN | Display error');
  content+=path('M405,216 C355,290 270,339 196,311')+text(316,352,'Cancel | Re-prompt');
  content+=path('M459,216 C511,282 511,365 459,426')+text(625,370,'Valid PIN | Enable payment');
  content+=path('M477,180 C588,142 717,165 749,256')+text(661,126,'Too many tries | Block Account');
  content+=circle(160,284,'S1')+circle(432,180,'S2')+circle(776,292,'S3')+circle(432,462,'S4');
 } else if(name==='module-structure'){
  height=660;description='Module-A selects Module-X, Module-Z or Module-Y. Module-X calls Reset with a reference parameter. Module-Y calls Restore. Empty circles denote data; filled circles denote Boolean control.';
  const couple=(label,x,y,endX,endY,labelX,labelY,control=false)=>
    path(`M${x},${y} L${endX},${endY}`)+`<circle cx="${x}" cy="${y}" r="6" style="fill:${control?'#132b40':'#fff'}"/>`+text(labelX,labelY,label,15);
  content=path('M450,88 V130',false)+path('M417,155 L150,330',false)+path('M450,180 V330',false)+path('M483,155 L750,330',false)+path('M150,390 V540',false)+path('M750,390 V540',false);
  content+=rect(450,60,190,56,'Module-A')+rect(450,155,66,50,'','decision')+rect(150,360,180,60,'Module-X')+rect(450,360,180,60,'Module-Z')+rect(750,360,180,60,'Module-Y')+rect(150,570,180,60,'Reset')+rect(750,570,180,60,'Restore');
  // Keep transfers parallel to the call they describe, including the two sloping branches.
  content+=couple('T1',225,251,138,308,166,260)+couple('S2',342,174,255,231,283,183);
  content+=couple('SA',409,234,409,308,375,271)+couple('return',490,306,490,227,528,267);
  content+=couple('RA',500,192,580,244,526,235)+couple('RB',608,263,688,315,634,306,true);
  content+=couple('return',692,265,605,208,669,215,true);
  content+=path('M115,464 V410')+couple('Code',115,464,115,524,78,467);
  content+=couple('OldCode',697,434,697,522,647,478)+couple('return',820,522,820,434,858,478,true);
  content+=text(450,637,'○ data value     ● Boolean control value',16);
 } else throw new Error(`Unknown teacher diagram: ${name}`);
 return `<div class="exam-diagram-scroll" tabindex="0" role="region" aria-label="Teacher diagram"><svg id="${id}-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 ${height}" role="img" aria-labelledby="${id}-title ${id}-desc"><title id="${id}-title">Teacher solution diagram</title><desc id="${id}-desc">${esc(description)}</desc><defs><marker id="${arrow}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="arrow-tip" d="M0,0 L10,5 L0,10 Z" fill="#132b40"/></marker></defs><style>#${id}-svg text{font-family:Arial,sans-serif;fill:#132b40;stroke:none}#${id}-svg :is(rect,circle,path:not(.connector):not(.arrow-tip)){stroke:#132b40;stroke-width:2;fill:white}#${id}-svg .connector{fill:none;stroke:#132b40;stroke-width:2}</style>${content}</svg></div>`;
}
