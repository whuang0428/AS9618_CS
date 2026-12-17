// Source-specific exhibits. Every visible number also appears in the teaching text or stimulus.
const panel=(title,body,note='')=>`<figure class="exhibit"><figcaption>${title}</figcaption>${body}${note?`<small>${note}</small>`:''}</figure>`;
const cells=(title,items,note,first=1)=>panel(title,`<div class="cells">${items.map((v,i)=>`<span><small>${first+i}</small><b>${v}</b></span>`).join('')}</div>`,note);
const field=(key,v)=>`<div class="field"><span>${key}</span><b>${v}</b></div>`;
const desk=(title,rows,note)=>panel(title,rows.map(([key,v])=>field(key,v)).join(''),note);
const bill=(title,rows,note)=>`<div class="ticket">${desk(title,rows,note)}</div>`;
const seat=(r,c,chosen='')=>`<div class="seats" style="--columns:${c}">${Array.from({length:r*c},(_,i)=>{const id=`${Math.floor(i/c)+1},${i%c+1}`;return `<b class="${id===chosen?'selected':''}">${id}</b>`;}).join('')}</div>`;
const form=(version,quantity,message)=>`<div class="screen"><strong>${version}</strong><div>Seats <b>${quantity}</b></div><em>${message}</em></div>`;
const plates={
  's9-u02':()=>desk('Performance register',[['A · places left',8],['B · places left',0],['Tickets requested',2]],'Each performance uses the same poster.'),
  's9-u03':()=>bill('School performance',[['BuyerName','Mina'],['Quantity',2],['Student','TRUE'],['TicketPrice','25.00']],'Order details · 01'),
  's9-u04':()=>bill('Waiting for calculation',[['Tickets',2],['Price each','25.00'],['Amount to display','?']],'The buyer sees only the displayed amount.'),
  's9-u06':()=>desk('Same order · Two buyers',[['Tickets','2 × 25.00'],['Mina · student','10% off'],['Arun · regular','Full price']],'Which value selects the calculation?'),
  's9-u08':()=>cells('Test quantities',[0,1,8,9],'Places left 8 · Minimum order 1'),
  's9-u09':()=>bill('Payment pending',[['Tickets',2],['Places left',8],['Amount due','45.00'],['Tendered','40.00']],'Decide whether the stock should change.'),
  's9-u10':()=>cells('Four orders',[2,1,3,2],'Start at zero. Add one order per turn.'),
  's9-u11':()=>cells('Three readings',[2,'−1',3],'Start at zero. Add positive values only.'),
  's9-u12':()=>cells('Request stream',[2,1,0],'Read left to right. Zero ends input.'),
  's9-u13':()=>cells('Attempts',[0,'−2',3],'Stop on the first positive quantity.'),
  's9-u15':()=>cells('Two different signals',[0,5,27,4,27,0],'Start at the first 27. Stop at the next 0.'),
  's9-u19':()=>desk('Loyalty rates',[['Below 10','× 5'],['10 to 100 inclusive','× 7'],['Above 100','× 10']],'Test purchases of 99.77 and 100.50.'),
  'booking-number-types':()=>panel('Three seats',seat(1,3),'Price per seat · 12.50 today, 8.75 on offer'),
  'booking-text-types':()=>bill('Admit one',[['Guest','Mina'],['Zone','C'],['Code','0072']],'Keep all four characters.'),
  'booking-boolean-state':()=>panel('Confirmation history',field('Before the message','☐ No')+field('After the message','☑ Yes')),
  'booking-calendar-date':()=>panel('April 2027',`<div class="calendar">${['M','T','W','T','F','S','S','','','',...Array.from({length:30},(_,i)=>i+1)].map(d=>d===9?'<b>9</b>':`<span>${d}</span>`).join('')}</div>`,'Check 09/04/2027 and 31/04/2027.'),
  'booking-array-bounds':()=>cells('Names[3:7]',['·','·','·','·','·'],'Which of 2, 3, 7 and 8 can be used as an index?',3),
  'booking-one-dimensional-choice':()=>cells('Arrival order',[8,3,5,3,1],'Which facts must be kept for later?'),
  'booking-count-matches':()=>cells('Requests',[8,3,5,3,1],'Count requests for at least five seats.'),
  'booking-find-extremes':()=>cells('Reading[1:4]',['−4','−8','−2','−6'],'Which value can safely initialise the maximum?'),
  'booking-two-dimensional-choice':()=>panel('Stage · front',seat(3,4),'Every seat is free. Read row first, then seat.'),
  'booking-linear-search-method':()=>cells('Target = 3',[8,3,5,3,1],'Find the first matching index.'),
  'booking-linear-search-code':()=>cells('Target = 9',[8,3,5,3,1],'Index starts at 1. Position 0 means no match.'),
  'booking-bubble-pass':()=>cells('Before the first pass',[8,3,5,1],'Compare neighbours from left to right.'),
  'booking-bubble-complete':()=>cells('After pass 1',[3,5,1,8],'Which pair no longer needs to be compared?'),
  'booking-file-read-eof':()=>panel('Names.txt','<div class="editor"><span>1</span>Ada<br><span>2</span><br><span>3</span>Bo</div>','The second line contains zero characters.'),
  'booking-stack-behaviour':()=>panel('Undo history','<div class="stack"><b>C</b><b>B</b><b>A</b></div>','A was completed first. Undo one operation.'),
  'booking-queue-behaviour':()=>cells('Waiting at the desk',['A','B','C'],'A arrived first. The next desk is now free.'),
  'booking-complete-outcome':()=>panel('Two requests · One seat',seat(2,3,'1,2'),'Mina requests [1,2] before Jo. Queue requests for occupied seats.'),
  'program-booking-input-output':()=>bill('Receipt preview',[['Price per seat','12.50'],['Quantity','?'],['Total','?']],'Read a whole number of seats.'),
  'program-booking-div-mod':()=>panel('125 minutes','<div class="duration"><span>60</span><span>60</span><i></i></div>','One block represents an hour. Find the remainder.'),
  'program-booking-for-bounds':()=>panel('Loop header','<div class="editor">FOR Index ← 1 TO 3<br>　INPUT Seats<br>NEXT Index</div>','Predict the index values in order.'),
  'program-booking-while':()=>panel('Possible inputs',field('Stream A','3, 2, 4, 0')+field('Stream B','0'),'The first 0 ends the stream.'),
  'program-booking-string-positions':()=>cells('Code = "ART0072"',[...'ART0072'],'Positions begin at 1. Each zero occupies a position.'),
  'program-booking-string-join':()=>bill('Make one label',[['Prefix','"ART"'],['Separator','"-"'],['Digits','"0072"']]),
  'develop-iterations':()=>panel('Prototype comparison',form('Version 1','0','Rejected')+form('Version 2','0','Enter an integer from 1 to 6')),
  'develop-rad-choice':()=>panel('Two-week prototype',form('Booking form','3','Review with staff this afternoon.'),'Reusable controls are available. Reporting can be developed separately.'),
  'develop-error-location':()=>desk('Available = 6',[['3 requested','Accepted'],['6 requested','Rejected']],'A request that fits exactly should be accepted.'),
  'develop-test-data':()=>cells('Inputs to test',[0,1,2,3,5,6,7],'Accept integer quantities from 1 to 6 inclusive.'),
  'develop-maintenance-need':()=>panel('Change request · limit 8',form('Released form','7','Enter 1–6 seats')+field('Current check','Seats <= 6')+field('Old upper test','6 accepted')),
  'develop-amend-count':()=>cells('One test run',[2,3,6],'Report total seats and the number of bookings for 3 or more.'),
  'review-9':()=>cells('Four parcels · kg',[1.9,2,5,5.1],'Accept from 2 to 5 kg inclusive.'),
  'review-11':()=>cells('Session hours',[2,1,0],'Charge 3 per hour. Stop at 0.'),
  'review-12':()=>desk('Approved change',[['Old maximum',6],['New maximum',8],['Lower limit',1]],'Keep charges for previously valid bookings unchanged.')
};
export function visual(group){return plates[group.id]?.()||'';}
