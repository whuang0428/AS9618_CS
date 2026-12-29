function registerExtraStart(api) {
  'use strict';
  const {walk,pick,split,code,ask,note,tag,lead,table,hit}=api;
  const demo=(name,...args)=>walk('program-booking-'+name,...args);
  const pair=(a,b)=>split(a,b,'ex11 xs11');
  const result=(label,value)=>`<div class="ex11-read"><small>${label}</small><samp>${value}</samp></div>`;
  const options=(key,value,values,label)=>pick(key,value,Object.fromEntries(values.map(v=>[v,v])),label,null);
  const money=x=>x.toFixed(2);

  demo('data--worked','What must the booking keep?',['Keep the zeros','Size the zone','Declare','Read','Validate'],(k,s)=>{
    const zone=s.zone||'B', seats=Number(s.seats||3);
    const stub=`<div class="xs11-stub"><b>ADMIT · MINA</b><strong>${hit('0072',!k)}</strong><span>12/05/2027</span><span>Zone ${hit(zone,k===1)}</span></div>`;
    const declarations=`DECLARE BookingCode : STRING
DECLARE Zone : ${zone.length===1?'CHAR':'STRING'}
DECLARE EventDate : DATE
DECLARE Seats : INTEGER
INPUT Seats`;
    return pair(stub+(k<2?options('zone',zone,['B','AB'],'Zone'):options('seats',seats,[-1,3,7],'Request'))+
      note('Dates use dd/mm/yyyy. This desk accepts 1 to 6 seats.'),
      k===0?table(['Stored as','Value'],[['INTEGER',Number('0072')],['STRING',hit('"0072"')]])+ask('Which value still matches the printed code?'):
      k===1?code(declarations.split('\n').slice(0,3).join('\n'),1)+lead(zone==='B'?'A single letter fits CHAR. Try a two-letter zone.':'AB needs two characters. Use STRING for every zone if AB is allowed.'):
      code(declarations,k===2?[0,1,2,3]:4)+result('Seats',k===2?'Unassigned':seats)+
      (k===4?lead(`1 ≤ ${seats} ≤ 6 &nbsp; ${hit(seats>=1&&seats<=6?'Accepted':'Rejected')}`):
       note(k===2?'A declaration specifies the type. INPUT supplies the count.':'Any integer fits the type. Does this request fit the booking rule?')));
  });

  demo('constants--worked','Which 2.50 should change?',['Find the fee','Name the rule','Change the definition'],(k,s)=>{
    const fee=k===2?Number(s.fee||3):2.5, ref=k?'BookingFee':'2.50';
    const sites=['Quote','Invoice','Refund','Report'];
    const lines=sites.map(name=>`${name} ← Base + ${ref}`);
    if(k) lines.unshift(`CONSTANT BookingFee = ${money(fee)}`);
    lines.push('TeaPrice ← 2.50');
    return pair(code(lines.join('\n'),k===0?[0,1,2,3]:k===1?[1,2,3,4]:0)+note('Base is 25.00. A refund includes the fee.'),
      (k===2?pick('fee',fee,{'2.5':'2.50','3':'3.00','4':'4.00'},'New run',null):tag('One booking'))+
      table(['Use','Amount'],[...sites.map(name=>[name,hit(money(25+fee),k===2)]),['Tea',money(2.5)]])+
      [ask('The fee rises next month. Which line must stay unchanged?'),note('All four calculations now use the same name. Tea has its own price.'),note('Edit one definition before the next run. The fee stays fixed during each run.')][k]);
  });

  demo('input-output--worked','When does the total appear?',['Prompt','Input','Multiply','Print','Format'],(k,s)=>{
    const n=Number(s.n||3), total=n*12.5;
    return pair(code(`CONSTANT SeatPrice = 12.50
DECLARE Seats : INTEGER
DECLARE Total : REAL
OUTPUT "Enter seats"
INPUT Seats
Total ← Seats * SeatPrice
OUTPUT "Total: ", Total`,Math.min(k+3,6))+options('n',n,[1,3,4],'Reply'),
      tag('Stored values')+table(['Seats','SeatPrice','Total'],[[k?n:'—','12.50',k>=2?hit(total):'—']])+
      result('OUTPUT','Enter seats'+(k>=3?`\nTotal: ${total}`:''))+
      [ask('Which line will store a reply?'),note('INPUT writes the reply into Seats.'),lead(`${n} × 12.50 = ${total}. Only memory has changed.`),note('The comma separates the label and the value on one line.'),lead(`A receipt can show ${hit(money(total))}. Formatting changes the appearance and preserves the amount.`)][k]);
  });

  demo('arithmetic--explain','Which part gets multiplied?',['One fee','A fee per seat','Real division','Percentage','Precision'],(k,s)=>{
    if(k>=3){
      const digits=Number(s.digits||2), actual=5.00001, expected=80*6.25/100;
      return pair(tag('A 6.25% fee on 80')+code('Fee ← 80 * 6.25 / 100',0)+result('Multiply','80 × 6.25 = 500')+result('Divide',`500 / 100 = ${expected}`),
        k===3?lead('Multiplication and division have equal priority. Here they run from left to right.')+ask('Would a calculated value of 5.00001 pass an exact test?'):
        options('digits',digits,[2,5],'Decimal places')+table(['Test','Expected','Actual'],[['Exact',expected,actual],['Rounded',expected.toFixed(digits),actual.toFixed(digits)]])+
        lead(hit(expected.toFixed(digits)===actual.toFixed(digits)?'Equal after rounding':'Still different'))+
        note('Use rounding or a tolerance only if the specification allows it.'));
    }
    const n=Number(s.n||3), price=12.50, fee=2, total=n*(price+fee);
    const bill=each=>`<div class="ex11-bill"><b>${each?'Per seat':'Per booking'}</b>${n} × 12.50<br><em>${each?n:1} × 2.00</em><strong>${money(n*price+fee*(each?n:1))}</strong></div>`;
    return pair(options('n',n,[1,3,4],'Seats')+`<div class="ex11-receipts">${bill(false)}${bill(true)}</div>`,
      [tag('One charge')+result('Total',`${n} * 12.50 + 2.00`)+lead(`${hit(money(n*price))} + 2.00 = ${money(n*price+fee)}`)+note('Multiply before adding the single fee.'),
       tag('A charge on every seat')+result('Total',`${n} * (12.50 + 2.00)`)+lead(`${n} × ${hit('14.50')} = ${money(total)}`)+note('The brackets put the fee inside the amount repeated for each seat.'),
       code('Total ← Seats * (Price + Fee)\nOUTPUT Total / Seats',1)+result('Per seat',`${money(total)} / ${n} = 14.50`)+note('Real division keeps the fractional part. Check Seats is positive first.')][k]);
  });


  demo('div-mod--explain','How much is left?',['Whole hours','Spare minutes','Rebuild','Rewards','Extract a digit','Keep the zero','Finish the sum','Stop redeeming'],(k,s)=>{
    if(k<3){
      const mins=Number(s.mins||125), h=Math.floor(mins/60), rem=mins%60;
      const dials=Array.from({length:3},(_,i)=>{
        const fill=Math.max(0,Math.min(60,mins-i*60));
        return `<div class="xs11-dial" style="--fill:${fill*6}deg;--ink:${fill===60?'var(--teal)':'var(--rust)'}"><b>${fill===60?60:k?fill:'?'}</b></div>`;
      }).join('');
      return pair(options('mins',mins,[59,120,125,179],'Minutes')+`<div class="xs11-time">${dials}</div>`+
         note('Each full ring is 60 minutes. Count complete hours without rounding up.'),
         code('DECLARE Minutes : INTEGER\nDECLARE Hours, Remaining : INTEGER\nINPUT Minutes\nHours ← Minutes DIV 60\nRemaining ← Minutes MOD 60',k===0?3:k===1?4:[3,4])+
         result('Hours',`${mins} DIV 60 = ${h}`)+(k?result('Left',`${mins} MOD 60 = ${rem}`):ask('How many minutes are outside a full hour?'))+
         (k===2?lead(`${h} × 60 + ${rem} = ${hit(mins)}`):k===1?note('The remainder is always between 0 and 59 minutes.'):''));
    }
    if(k===3){
      const groups=Array.from({length:4},(_,i)=>`<span>${Array.from({length:i<3?7:2},()=>'<i></i>').join('')}</span>`).join('');
      return pair(tag('3 points saved + 20 earned')+`<div class="xs11-dots">${groups}</div>`+note('Seven points buy one reward.'),
        result('Rewards','23 DIV 7 = 3')+result('Left','23 MOD 7 = 2')+
        ask('Subtracting 7 once leaves 16. How many more rewards can you claim?'));
    }
    if(k<7){
      let copy=507,sum=0;
      const rows=[];
      for(let i=4;i<=k;i++){
        const digit=copy%10, next=Math.floor(copy/10);
        sum+=digit;
        rows.push([copy,hit(digit,i===k),next,sum]);
        copy=next;
      }
      return pair(tag('Keep the original value 507')+code('Copy ← Number\nSum ← 0\nWHILE Copy > 0 DO\n    Digit ← Copy MOD 10\n    Sum ← Sum + Digit\n    Copy ← Copy DIV 10\nENDWHILE',[3,4,5]),
        table(['Copy','Digit','Next','Sum'],rows)+result('Digits',['50 | 7','5 | 07','507'][k-4])+
        note(['MOD extracts the last digit before DIV removes it.','50 MOD 10 gives zero. The sum stays at 7 while Copy changes.','Copy has reached zero. The digit sum is 7 + 0 + 5 = 12.'][k-4]));
    }
    const opening=Number(s.opening||13),points=opening+2;
    let left=points,items=2,rewards=0;
    const rows=[[left,items,rewards]];
    while(left>=7&&items>0){left-=7;items--;rewards++;rows.push([left,items,rewards]);}
    return pair(options('opening',opening,[8,13,21],'Start')+lead(`${opening} + 2 purchases = ${points} points`)+
      code('WHILE (Points >= 7) AND\n      (Items > 0) DO\n    Points ← Points - 7\n    Items ← Items - 1\n    Rewards ← Rewards + 1\nENDWHILE',[0,1]),
      tag('At most one reward per item')+table(['Points','Items left','Rewards'],rows)+
      lead(`Stop. ${hit(items===0?'No items remain.':'Fewer than 7 points remain.')}`)+
      note(`${points} DIV 7 allows ${Math.floor(points/7)} by points alone. Both conditions must hold to redeem again.`));
  });
}
if(typeof module!=='undefined'&&module.exports)module.exports=registerExtraStart;
else registerExtraStart(window.S11);
