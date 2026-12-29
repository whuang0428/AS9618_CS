function registerMoreFoundations(api) {
  'use strict';
  const {walk,code,table,split,tag,lead,ask,note,hit,pick}=api;
  const example=(id,...args)=>walk('booking-'+id+'--worked',...args);
  const pair=(a,b)=>split(a,b,'mf10');
  const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i));
  const value=x=>'<div class="mf10-value">'+x+'</div>';
  const seats=[8,3,5,3,1];
  const array=(pos,count=5)=>`<div class="mf10-index">${seats.map((v,j)=>`<div class="${j+1===pos?'mf10-focus':''}"><span>${j+1}</span><b>${j<count?v:'·'}</b></div>`).join('')}</div>`;
  example('number-types','Choose a type from the requirement',['Compare','Tomorrow','Check −2','Check 2.5'],k=>{
    const scale=`<svg role="img" aria-label="A weighing scale reads ${k?'20.4':'20.0'} kilograms." viewBox="0 0 430 165" class="mf10-scale">
      <g stroke="#154c3e" stroke-width="2"><path d="M35 100H395"/>${seq(21,i=>`<path d="M${35+i*18} 100v${i%5?10:19}"/>`).join('')}</g>
      <g fill="#154c3e" font-size="19" text-anchor="middle">${seq(5,i=>`<text x="${35+i*90}" y="145">${(19+i/2).toFixed(1)}</text>`).join('')}</g>
      <g transform="translate(${k?287:215},0)" fill="#a44824"><path d="M-10 61H10L0 97Z"/><text y="46" text-anchor="middle" font-weight="650" font-size="30">${k?'20.4':'20.0'} kg</text></g>
    </svg>`;
    return pair(tag(k?'Possible mass tomorrow':'Equipment today')+scale+
      lead('An event needs a whole number of tickets. A booking must contain at least one. Equipment mass can include fractions of a kilogram.'),
      (k?code('DECLARE Seats : INTEGER\nDECLARE Mass : REAL',k===1?1:0)+note('20.0 today does not rule out 20.4 tomorrow. Choose a type for the full range of allowed values.'):'')+
      (k>=2?table(['Seats','Whole?','Decision'],[['−2','Yes','Reject · below 1'],...(k===3?[['2.5','No','Reject · wrong type']]:[])]):'')+
      ask(['Which value must allow a fractional part? Does today’s reading tell the whole story?','Could the INTEGER variable hold −2? Would you accept that booking?','Now try 2.5 seats. Is this the same kind of error?','Check the type first. Then enforce the booking rule.'][k]));
  });
  example('text-types','Read the values without changing their types',['Compare','Character','String','Number','Empty','One space'],k=>{
    const rows=[["'7'",'CHAR','1'],['"7"','STRING','1'],['7','INTEGER','—'],['""','STRING','0'],['" "','STRING','1']];
    const index=Math.max(0,k-1),current=rows[index];
    return pair(table(['Literal','Type','Characters'],rows.map(([v,t,n],i)=>[
      hit('<samp class="mf10-token">'+v+'</samp>',i===index),i<k?t:'…',i<k?n:'…'])),
      tag('Read the marks around the value')+value('<samp class="mf10-token">'+current[0]+'</samp>')+
      lead(['Look at the first three values. The same digit appears in all three.','Single quotes enclose exactly one character.','Double quotes enclose text. A STRING can contain just one character.','No quotes. This is a number for arithmetic. The character count does not apply.','The quotes touch. This is an empty STRING. A CHAR needs one character.','There is one space between the quotes. It counts as a character.'][k])+
      ask(['Which one can you add to a total?','What changes if you use double quotes?','Remove the quotes. What changes?','How many characters sit inside the fourth pair of quotes?','Compare the last two strings. Would they have equal lengths?','Read the quotes before naming the type. How would you store a single space as a CHAR?'][k]));
  });
  example('calendar-date','Read and check a booking day',['Read','Find the day','Try 31'],k=>{
    const day=k===2?31:6;
    const month=`<div class="mf10-calendar">${['Mo','Tu','We','Th','Fr','Sa','Su'].map(x=>'<b>'+x+'</b>').join('')}${seq(35,i=>`<span class="${k&&i+1===day?'mf10-day':''}">${i<30?i+1:''}</span>`).join('')}</div>`;
    return pair(tag('November 2027')+month,
      tag('Booking date · dd/mm/yyyy')+value(hit(k===2?'31':'06')+'/11/2027')+
      (k?lead(day===6?'06 gives the day. Month 11 is November. The booking is for 6 November 2027.':'November ends on day 30. The shaded gap falls outside this month. Reject the replacement.'):'')+
      ask(['Which number gives the day? Find it on the calendar.','What happens if the customer changes the day to 31?','A DATE needs an unambiguous format and a valid calendar day. What is the latest day you could accept in this month?'][k]));
  });
  example('record-definition','Extend a booking card with a price',['Choose','Define','Fill the field','Compare records'],k=>{
    const rows=[['Name','"Mina"','"Jo"'],['Seats',2,3],['Paid','TRUE','FALSE'],['Price','7.50','8.25']];
    const schema=`TYPE Booking
    DECLARE Name : STRING
    DECLARE Seats : INTEGER
    DECLARE Paid : BOOLEAN
    ${k?'DECLARE Price : REAL':'____________________'}
ENDTYPE`;
    return pair(code(schema,4)+(k>=2?code('DECLARE First, Second : Booking\nFirst.Price ← 7.50'+(k===3?'\nSecond.Price ← 8.25':''),k===2?1:2):''),
      (k<2?lead('A booking already includes a name, a seat count and a payment flag. Add the price per seat. Prices can include cents.'):
        tag('Other fields already filled')+table(['Field','First','Second'],rows.map(([a,b,c],i)=>[a,hit(b,i===3&&k===2),i===3&&k===2?'—':hit(c,i===3)])))+
      ask(['Write a field declaration. Where should it go?','REAL allows a fractional price. Should Mina’s actual price appear inside the type definition?','What will First.Price hold if you set Second.Price to 8.25?','One record type defines the fields. Each record variable stores its own values.'][k]));
  });
  example('array-elements','Evaluate two accesses',['Locate','Read','Change index','Change value','Compare'],k=>{
    const i=k===2?3:4;
    return pair(tag('Request[1:5] · Index = 4')+array(i)+
      code('Request[Index - 1]\nRequest[Index] - 1',k===2?0:k===3?1:-1)+
      note('Read the upper numbers as indices. The lower numbers are the stored values.'),
      (k?value(['','Request[4] = 3','Request[3] = 5','3 − 1 = 2',''][k]):'')+
      (k===4?table(['Expression','Index','Result'],[['Request[Index − 1]',3,5],['Request[Index] − 1',4,2]]):'')+
      ask(['What does Request[Index] hold before either subtraction?','In the first expression, which number changes before the read?','The index becomes 3. In the second expression, which index will you read?','The second expression reads position 4, then subtracts 1 from its value. Does either expression write to the array?','Evaluate inside the brackets first. The two expressions read different positions.'][k]));
  });
  example('one-dimensional-choice','Compare two requirements',['Predict',...seq(5,i=>'Input '+(i+1)),'Output'],(k,s)=>{
    const count=Math.min(k,5),sum=seats.slice(0,count).reduce((a,b)=>a+b,0);
    const i=Number(s.pos||3);
    return pair(tag('Task A · display only the total')+lead('Read 8, 3, 5, 3, 1 once. Add each number to Total and replace Current at the next input.')+
      table(['Inputs read','Current','Total'],[[count,count?seats[count-1]:'—',sum]])+
      (k===6?value('OUTPUT  '+sum):note('Start with Total = 0. Each step processes one input.')),
      tag('Task B · display one earlier value')+lead('Store all inputs in Request[1:5]. After the last input, display the third request. Then try another index.')+
      array(k===6?i:count,count)+
      (k===6?pick('pos',i,{1:1,2:2,3:3,4:4,5:5},'Index',null)+value(`Request[${i}] = ${seats[i-1]}`):'')+
      ask(k===6?'The sum 20 cannot recover the order. Save one value for a fixed request, or keep the array for any later index.':k<5?'Will the next input erase an earlier value in either program?':'Can you recover the third request from Total alone?'));
  });
}
if(typeof module!=='undefined'&&module.exports)module.exports=registerMoreFoundations;
else registerMoreFoundations(window.S10);
