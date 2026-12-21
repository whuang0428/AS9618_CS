/* Section 6.2. Each frame is a snapshot, so reversing a calculation restores its evidence. */
(() => {
  'use strict';
  const slides = [];
  const entry = '6.2 · Data entry';
  const transfer = '6.2 · Data transfer';
  const page = (group, id, title, visual, summary = false) => slides.push({group, id, title, visual, summary});
  const paper = (group, key, title) => slides.push({group, id: 'paper-' + key.toLowerCase(), title, paper: key});
  const task = (group, id, title, marks, question, points, sample) => slides.push({group, id, title, task:{marks, question, points, sample}});
  const note = html => `<p class="int-note">${html}</p>`;
  const prompt = html => `<p class="int-prompt">${html}</p>`;
  const table = (headings, rows, className = '') => `<table class="int-table ${className}"><thead><tr>${headings.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(([name, ...cells]) => `<tr><th scope="row">${name}</th>${cells.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const status = (label, pass) => `<strong class="int-status ${pass ? 'int-pass' : 'int-fail'}">${label}</strong>`;
  const verdict = pass => status(pass ? 'Pass' : 'Fail', pass);
  const cards = rows => `<div class="int-cards">${rows.map(([label, value]) => `<div><small>${label}</small><b>${value}</b></div>`).join('')}</div>`;
  const bits = code => `<code class="int-code">${code}</code>`;
  const countOnes = word => [...word].filter(bit => bit === '1').length;
  const choices = new WeakMap();
  function lab(group, id, title, lead, controls, frameCount, draw) {
    slides.push({group, id, title,
      visual:prompt(lead) + '<div class="int-inputs">' + controls.map(([key, label, options]) => `<label>${label}<select data-int-input="${key}">${options.map((s,i) => `<option value="${i}">${s}</option>`).join('')}</select></label>`).join('') + '</div>',
      readingFrame: step => draw(Object.fromEntries(controls.map(([key]) => [key, 0])), step),
      frames:Array.from({length:frameCount}, () => ({html:''})),
      mount(root,state) {
        choices.set(root,state);
        for (const select of root.querySelectorAll('[data-int-input]')) {
          const key = select.dataset.intInput;
          select.selectedIndex = state[key] ?? 0;
          state[key] = select.selectedIndex;
          select.onchange = () => { state[key] = select.selectedIndex; root.dispatchEvent(new Event('restart-frames')); };
        }
      },
      onFrame(root, step) { root.querySelector('.frame').innerHTML = draw(choices.get(root),step); }
    });
  }

  lab(entry, 'validation-verification', 'Validation and verification',
    'A teacher copies a mark out of 75. Can a mark within the allowed range still be wrong?',
    [['record','Record',['Copied digits reversed','Error on the source sheet','Value above the maximum']]], 3, ({record},step) => {
      const [actual,source,entered] = [[46,46,64],[46,64,64],[46,46,76]][record];
      return cards([['Actual mark',actual],['Source sheet',source],['Entered mark',entered]]) + table(['Test','Evidence used','Result'],[
        ['Validation',`Rule: 0 ≤ ${entered} ≤ 75`, step ? verdict(entered <= 75) : 'Predict'],
        ['Verification',`Source ${source} · entry ${entered}`, step > 1 ? verdict(source === entered) : 'Predict']
      ]) + note(['Use the top row to predict both results. Which two values matter to each test?',
        entered <= 75 ? 'The value is within the permitted range. Validation accepts it.' : 'The entry exceeds 75. Validation rejects it.',
        source === entered ? 'Both tests pass. Copying an incorrect source faithfully leaves the mark wrong.' : 'The copy differs from the source. Check the sheet before correcting the entry.'][step]);
    });
  page(entry, 'integrity-purpose-summary', 'How validation and verification protect data integrity',
    table(['Method','Test','How it helps'],[
      ['Validation','Does the value obey its rules?','Reject values that break a rule. A plausible wrong value may pass.'],
      ['Verification','Was the data copied or transferred accurately?','Compare with the source, a second entry or transmitted check information. Investigate a mismatch.']
    ]) + note('<b>Explain</b> · “Checking a mark against its limits rejects an impossible score. Comparing the entry with the sheet can catch a typing error within those limits.” A wrong source can pass both.'), true);

  lab(entry, 'range-limit', 'Range check and limit check',
    'Two workshops use the same thermometer. A needs 2–8 °C inclusive. B specifies only a maximum of 8 °C.',
    [['value','Reading',['1 °C','2 °C','8 °C','9 °C']]],3,({value},step) => {
      const n = [1,2,8,9][value];
      const scale = (lower,upper) => `<span class="int-scale" role="img" aria-label="Reading ${n} degrees. ${lower ? 'Accept 2 to 8 inclusive.' : 'Accept 8 or below.'}"><i style="left:${lower*10}%;width:${(upper-lower)*10}%"></i><b style="left:${n*10}%">${n}°</b>${[0,2,8,10].map(t=>`<em style="left:${t*10}%">${t}</em>`).join('')}</span>`;
      return table(['Workshop','Same scale · 0 to 10 °C','Decision'],[
        ['A · range<br><small>2 ≤ T ≤ 8</small>',scale(2,8), step === 2 ? verdict(n>=2 && n<=8) : step===1 ? `Lower: ${n>=2?'pass':'fail'}` : 'Predict'],
        ['B · upper limit<br><small>T ≤ 8</small>',scale(0,8),step ? verdict(n<=8) : 'Predict']
      ]) + note(['The shaded part of each scale is allowed. In B, the rule also accepts readings below this scale.',
        `A first tests ${n} ≥ 2. B needs only ${n} ≤ 8, so its check is complete.`,
        `A also tests ${n} ≤ 8. Both bounds must hold. Choose either endpoint to test whether equality passes.`][step]);
    });

  lab(entry,'id-rules','Presence, length, format and existence checks',
    'A course ID has two uppercase letters and four digits. The register contains AB0123 and CD0345. Predict which checks accept the same entry.',
    [['id','Entered ID',['A10123','ZZ9999','AB0123','AB123','Blank field']]],3,({id},step) => {
      const code = ['A10123','ZZ9999','AB0123','AB123',''][id];
      const fields=Array.from({length:6},(_,i)=>{
        const ch=code[i] || '', type=i<2?'A–Z':'0–9', valid=(i<2?/^[A-Z]$/:/^\d$/).test(ch);
        return `<span class="${step && !valid?'int-bad-bit':''}" aria-label="Position ${i+1}: expected ${type}, entered ${ch || 'nothing'}"><small>${type}</small><b>${ch || '·'}</b></span>`;
      }).join('');
      return `<div class="int-token-row int-id-slots" aria-label="Expected character above each entered value">${fields}</div>` + table(['Check','Evidence','Result'],[
        ['Presence','Required field',step ? verdict(Boolean(code)) : 'Predict'],['Length',`${code.length} of 6 characters`,step ? verdict(code.length===6) : 'Predict'],
        ['Format','Letter · letter · digit × 4',step ? verdict(/^[A-Z]{2}\d{4}$/.test(code)) : 'Predict'],['Existence','AB0123 or CD0345',step===2 ? verdict(['AB0123','CD0345'].includes(code)) : 'Predict']
      ]) + note(['Count leading zeros. Does the entry have six characters in the required order?',
        'These three checks use the entry alone. Could an ID pass all three and still have no record?',
        'An existence check tests list membership. A different system allows only 4 or 7 characters. Would 5 pass its length check?'][step]);
    });

  lab(entry,'type-check','Type check · data type and format',
    'A type check tests whether an entry has the required data type or character class. Predict each result separately.',
    [['field','Field',['Course ID','Whole-number mark']]],3,({field},step) => {
      const numeric = field === 1;
      const entries = numeric ? ['42','42.5','76','forty'] : ['AB0123','A10123','AB#123','AB123'];
      const rules = numeric ? ['Type · integer','Range · 0 to 75'] : ['Type · alphanumeric','Format · AA9999'];
      return table(['Entry',...rules],entries.map(value => {
        const typeOK = numeric ? Number.isInteger(Number(value)) : /^[A-Za-z0-9]+$/.test(value);
        const other = numeric ? (typeOK ? verdict(Number(value)>=0 && Number(value)<=75) : 'Not run') : verdict(/^[A-Z]{2}\d{4}$/.test(value));
        return [bits(value), step ? verdict(typeOK) : 'Predict', step===2 ? other : 'Predict'];
      })) + note((numeric ? [
        'Read raw input before storing an INTEGER. Run the range check only if the integer test passes.',
        '42.5 is a number but fails the integer rule. Which integer lies outside the range?',
        '76 has the right type but exceeds 75. The type check alone cannot reject it.'
      ] : [
        'Alphanumeric allows letters and digits only. The format here requires two uppercase letters followed by four digits.',
        'The # symbol fails the type check. Which six-character entry has allowed characters in the wrong positions?',
        'A10123 passes type and length but fails format. For a whole-number mark, 42.5 fails type even though it lies between 0 and 75.'
      ])[step]);
    });

  lab(entry,'check-digit','Check digit calculation and validation',
    'A label printer adds a fifth digit to make the weighted sum a multiple of 10. On entry, recalculate that digit and compare it with the one supplied.',
    [['code','Data digits',['4726 · A','4726 · B','2462','4276']]],7,({code},step) => {
      const s = ['47269','47268','24620','42769'][code], data = [...s.slice(0,4)].map(Number), given = Number(s[4]);
      const weights=[3,1,3,1], products=data.map((d,i) => d*weights[i]), done=Math.min(step,4);
      const sum=products.slice(0,done).reduce((a,b)=>a+b,0), digit=(10-sum%10)%10;
      return table(['Position', '1','2','3','4'],[['Data digit',...data],['Weight',...weights],['Product',...products.map((n,i) => i<done?n:'·')]],'int-numbers') +
        cards([['Running sum',sum],['Expected digit',step>=5?digit:'?'],['Supplied digit',step>=5?given:'?']]) + note(step===0 ? 'A and B are separate entries with the same data digits. Calculate first, then reveal the supplied digit.' :
          step<=4 ? `Position ${step}: ${data[step-1]} × ${weights[step-1]} = ${products[step-1]}. Add it to the previous total.` : step===5 ?
          `${sum} + ${digit} = ${sum+digit}, a multiple of 10. If the sum already ends in zero, append 0.` :
          `${verdict(given===digit)} · ${given===digit ? 'The digits agree. A different label can also satisfy this rule.' : 'The digits differ. Reject this entry and check the source.'}`);
    });
  page(entry,'check-digit-schemes','Check digits with different rules',
    prompt('Use each rule on the same digits. Which label changes?') + table(['Rule','Data digits 4726','Data digits 2462'],[
      ['Weights 3, 1, 3, 1. Add a digit to reach a multiple of 10.','12 + 7 + 6 + 6 = 31. Add 9. Label '+bits('47269')+'.','6 + 4 + 18 + 2 = 30. Add 0. Label '+bits('24620')+'.'],
      ['Sum the data digits. Append the remainder after dividing by 10.','4 + 7 + 2 + 6 = 19. Remainder 9. Label '+bits('47269')+'.','2 + 4 + 6 + 2 = 14. Remainder 4. Label '+bits('24624')+'.'],
    ]) + note('<b>Missed error</b> · Plain sums for 4726, 7426 and 7796 are 19, 19 and 29. All leave remainder 9, so both errors can pass. With weights, swapping 47 to 74 changes 31 to 37. Does the original 9 still work?'), true);
  page(entry,'validation-methods-summary','Data validation · choosing a check',
    table(['Check','How to test a field'],[
      ['Range','Compare with both bounds, e.g. 0 ≤ score ≤ 75.'],['Limit','Compare with one bound, e.g. temperature ≤ 40°C.'],
      ['Format','Test the character pattern, including positions and order.'],['Length','Compare the character count with the required length. Count leading zeros.'],
      ['Presence','Check that a required field has an entry.'],['Existence','Look up the value in the allowed list or existing records.'],
      ['Check digit','Recalculate using the given rule and compare with the supplied digit.'],
      ['Type check','Require the stated type, e.g. an integer mark or an alphanumeric code.']
    ],'int-compact') + note('The syllabus names the first seven. Past papers also credit a type check. Describe the actual rule for the field.'),true);
  page(entry,'validation-boundaries','Validation at a boundary',
    prompt('List machines for inspection when the inspection year minus the first-use year is at least 5. In 2032, should a machine first used in 2028 be on the list?') +
    table(['First-use year','Service in 2032','At least 5 years?'],[['2026','2032 − 2026 = 6 years',verdict(true)],['2027','2032 − 2027 = 5 years',verdict(true)],['2028','2032 − 2028 = 4 years',verdict(false)]]) +
    note('<b>Write the condition</b> · Accept year ≤ 2027.<br><b>Separate date check</b> · A date check has three parameters (named inputs) for day, month and year. Check 1 ≤ month ≤ 12, then test the day. June has no 31st. Why does February need the year?'),true);
  lab(entry,'entry-verification','Visual check and double entry',
    'The source card says QP18. An operator enters QP81. A second entry is made independently, without looking at the first.',
    [['copy','Second entry',['QP18','QP81']]],3,({copy},step) => {
      const second=['QP18','QP81'][copy];
      return table(['Method','What is compared?','Result'],[
        ['Visual check',`Person: ${bits('QP18')} on card ↔ ${bits('QP81')} on screen`,step ? status('Mismatch',false):'Predict'],
        ['Double entry',`Computer: first ${bits('QP81')} ↔ second ${bits(second)}`,step ? status(copy?'Match':'Mismatch',Boolean(copy)):'Predict']
      ]) + note(['Can the two tests reach different decisions? Identify who performs each comparison.',
        copy?'Both entries agree on QP81. The visual check shows that neither matches QP18 on the card.':'Double entry detects a difference but cannot tell which entry is right. The card shows that the second entry, QP18, matches the source.',
        'Correct the record to QP18 before saving. This verifies the copy. The card itself could still be wrong.'][step]);
    });
  page(entry,'entry-methods-summary','Visual check and double entry compared',
    table(['Method','Action','Consequence'],[
      ['Visual check','A person compares the entered value with the original source by eye.','Investigate a difference and correct it against the source. A person may overlook an error.'],
      ['Double entry','Enter the same source twice independently. The computer compares the two entries.','A mismatch prompts re-entry. The same typing error twice can pass.']
    ]) + note('<b>Explain</b> · “The clerk reads the code on screen alongside the source label. If a character differs, the clerk checks the label and corrects the record.” Both methods can reproduce an error already on the source.'),true);
  paper(entry,'E6I01','The car rental database');
  paper(entry,'P2DATE','A date of birth');
  paper(entry,'P2CHECK','An identifier with two incorrect digits');
  task(entry,'type-transfer','A theatre admission desk',4,
    'A row code must start with one uppercase letter followed by exactly two digits. Only letters and digits are allowed. A booking must be for 1 to 8 whole seats. Explain why 3A2 passes one character check but fails another. Name the check that rejects 2.5 seats and the different check that rejects 9 seats.',
    ['3A2 passes the alphanumeric type check because it contains only letters and digits.','It fails the format check because the letter must come first.','2.5 fails the integer type check.','9 is an integer but fails the range check of 1 to 8 inclusive.'],
    '3A2 passes a type check because every character is a letter or digit. It fails the format check because the first character is a digit. An integer type check rejects 2.5. A range check rejects 9 because it exceeds 8.');
  task(entry,'validation-algorithms','Three rejection rules',3,
    'Name the validation check in each test. (a) Reject x if x &lt; 2 OR x &gt; 40. (b) Reject a route if it is absent from the list N, S, E, W. (c) Scan an address one character at a time and reject it if no @ is found.',
    ['Range check. Both endpoints are tested.','Existence or look-up check. The route must be in the permitted set.','Format check. A required character is part of the pattern.'],
    '(a) Range check. (b) Existence check. (c) Format check. A non-empty entry can still lack @. This rule alone cannot establish that the address works.');
  task(entry,'labels-transfer','Specimen labels at a museum',4,
    'A museum asks for a shelf code and a specimen number. An operator leaves the required shelf code blank. Name a check that rejects this omission. For specimen data digits 5312, use weights 3, 1, 3, 1 and append a digit to make the total a multiple of 10. Show the weighted sum and digit. The source label reads 53127. Decide what to do.',
    ['A presence check rejects the blank required field.','5×3 + 3×1 + 1×3 + 2×1 = 23.','Append 7 because 23 + 7 = 30.','The recalculated digit matches the supplied 7, so the specimen number passes this check. The shelf code still needs an entry.'],
    'Use a presence check for the shelf code. The weighted sum is 15 + 3 + 3 + 2 = 23. The next multiple of 10 is 30, so the expected digit is 7. Accept 53127 under this rule and request the missing shelf code.');
  task(entry,'entries-transfer','A parcel collection desk',4,
    'A clerk must enter one of the locker IDs L04, L06 or L08. The source card reads L06. The clerk types L09 twice. Name a check that rejects L09 using the list. Explain why a different entry check can accept both typed entries, and how the clerk can find the discrepancy.',
    ['Existence check looks for the entered ID in the allowed list.','L09 is absent, so it fails that check.','Double entry compares the two typed values and they match.','A person compares the entered L09 with L06 on the source card.'],
    'An existence check rejects L09 because it is absent from the locker list. Double entry accepts the two matching copies of L09. A visual check against the card reveals that the source says L06.');

  const parityBit = (word, odd) => (countOnes(word) + Number(odd)) % 2;
  const flipPositions = (word, cols) => [...word].map((bit,c) => cols.includes(c) ? String(1-Number(bit)) : bit).join('');
  lab(transfer,'byte-parity','Byte parity: build an eight-bit byte',
    'A link sends seven data bits and one extra checking bit. Count the 1 bits. The sender and receiver must agree on an even or odd total before sending.',
    [['word','Seven data bits',['1011001','1000011']]],9,({word},step) => {
      const s=['1011001','1000011'][word], done=Math.min(step,7), n=countOnes(s.slice(0,done)), built=step===8;
      return `<div class="int-token-row" aria-label="Seven data bits">${[...s].map((v,i) => `<span class="${i===done-1?'int-current':i<done?'int-seen':''}">${v}</span>`).join('')}</div>` +
        cards([['Bits counted',`${done} / 7`],['1 bits counted',n]]) +
        table(['Convention','Appended bit','Complete byte'],['Even','Odd'].map((label,i) => {
          const p=parityBit(s, i===1);
          return [label,built?p:'?',built?bits(s+'<b>'+p+'</b>'):'Await all 7 bits'];
        })) + note(!built ? (done===7?`There are ${n} ones. Predict the last bit for each convention.`:'Advance once to inspect one data bit. A zero leaves the count of ones unchanged.') : 'Include the appended bit in the total. To meet the agreed parity, append 1 only when the data alone has the other parity.');
    });
  lab(transfer,'byte-parity-transfer','Byte parity at the receiver',
    'Count transmission positions from the left. Both lanes send 1011001 in positions 1–7, followed by the original parity bit P.',
    [['change','Delivery',['Flip 2nd bit from left','Flip 2nd and 3rd from left','Unchanged']]],4,({change},step) => {
      const data='1011001', cols=[[1],[1,2],[]][change];
      return table(['Agreed parity','Sent byte<br>'+bits('1234567P'),'Received byte','Check'],['Even','Odd'].map((label,i) => {
        const sent=data+parityBit(data,i===1), received=flipPositions(sent,cols), n=countOnes(received), match=(n%2===i);
        const copy=[...received].map((v,c)=>cols.includes(c)?`<mark class="int-flip" aria-label="changed bit ${c+1}: ${v}">${v}</mark>`:v).join('');
        return [label,bits(sent),step ? bits(copy) : 'In transit',step<2?'Predict': step===2?n+' ones':status(match?'Pass':'Fail',match)];
      }),'int-bit-compare') + note(['Count the parity bit as well as the seven data bits. Which totals will be even?',
        'Count the ones in each received byte. Underlined bits differ from the sent byte.',
        'Compare each count with the convention agreed for that lane.',
        change===0?'Both lanes detect a problem. A failed byte check gives no bit position. Request retransmission.':change===1?'Two changed bits preserve the parity in both lanes. A passing check can miss an error.':'No parity error was detected. That is all a matching count establishes.'][step]);
    });

  const blockData = ['1011001','0110010','1100011'];
  function buildBlock(odd) {
    const rows=blockData.map(word=>word+parityBit(word,odd));
    return [...rows,Array.from({length:8},(_,col)=>parityBit(rows.map(row=>row[col]).join(''),odd)).join('')];
  }
  function grid(rows,{rowDone=0,columnDone=0,currentRow=-1,currentColumn=-1,rowResults=[],columnResults=[],spot=null,building=false}={}) {
    const labels=['1','2','3','4','5','6','7','P'];
    return `<table class="int-grid"><thead><tr><th scope="col">Row</th>${labels.map((label,c)=>`<th scope="col" class="${c===currentColumn?'int-current':''}">${label}</th>`).join('')}<th scope="col">${building?'Data 1s':'1s'}</th></tr></thead><tbody>` +
      rows.map((row,r)=>`<tr><th scope="row" class="${r===currentRow?'int-current':''}">${r===3?'Parity byte':'R'+(r+1)}</th>`+
        [...row].map((value,c)=>{
          const visible=r===3 ? c<columnDone : c!==7 || r<rowDone;
          const classes=[(r===3 || c===7)?'int-grid-parity':'', c===currentColumn || r===currentRow?'int-grid-focus':'',spot && r===spot[0] && c===spot[1]?'int-intersection':''].join(' ');
          return `<td class="${classes}">${visible?value:'·'}</td>`;
        }).join('')+`<td class="int-grid-total">${rowResults[r]??'·'}</td></tr>`).join('') +
      `<tr><th scope="row">${building?'1s above':'Column 1s'}</th>${labels.map((_,c)=>`<td class="int-grid-total">${columnResults[c]??'·'}</td>`).join('')}<td></td></tr></tbody></table>`;
  }
  lab(transfer,'block-parity-build','Block parity: build the parity byte',
    'P checks its row. The bottom byte checks the columns.',
    [['odd','Agreed convention',['Even parity','Odd parity']]],13,({odd},step) => {
      const rows=buildBlock(Boolean(odd)), rd=Math.min(3,step), cd=Math.max(0,Math.min(8,step-3)), isRow=step>0 && step<=3, isColumn=step>3 && step<=11;
      const r=isRow?step-1:-1, c=isColumn?step-4:-1, convention=odd?'odd':'even';
      let explanation='Begin with the seven data bits in each row. Predict the checking bit for row 1.';
      if (isRow) explanation=`R${r+1}: ${countOnes(blockData[r])} data ones. Append ${rows[r][7]} to make the complete row ${convention}.`;
      if (isColumn) explanation=`Column ${c===7?'P':c+1}: ${countOnes(rows.slice(0,3).map(row=>row[c]).join(''))} ones above the bottom row. Insert ${rows[3][c]} to make the column ${convention}.`;
      if (step===12) explanation=`Send all four bytes. Parity byte: ${rows[3]}. Its last bit checks P.`;
      const rowResults=blockData.slice(0,rd).map(countOnes);
      const columnResults=Array.from({length:cd},(_,index)=>countOnes(rows.slice(0,3).map(row=>row[index]).join('')));
      return grid(rows,{rowDone:rd,columnDone:cd,currentRow:r,currentColumn:c,building:true,rowResults,columnResults}) + cards([['Rows',rd+'/3'],['Columns',cd+'/8']]) + note(explanation);
    });
  const alterations=[[[2,1]],[[0,0],[0,3]],[[0,0],[0,3],[2,0],[2,3]],[]];
  function alteredRows(original,changes) {
    return original.map((word,r)=>flipPositions(word,changes.filter(([index])=>index===r).map(([,c])=>c)));
  }
  lab(transfer,'block-parity-check','Byte and block parity on the same delivery',
    'Restart with even parity and parity byte 00010001. Use the same received data for both the byte and block checks.',
    [['change','Delivery',['One changed data bit','Two changes in one row','Four corners changed','Unchanged']]],15,({change},step)=>{
      const rows=buildBlock(false), received=alteredRows(rows,alterations[change]);
      const repaired=step===14 && change===0, display=repaired?rows:received;
      const nr=Math.min(step,4), nc=Math.max(0,Math.min(step-4,8));
      const rowResults=display.slice(0,nr).map(countOnes);
      const columnResults=Array.from({length:nc},(_,c)=>countOnes(display.map(row=>row[c]).join('')));
      const failed=(counts)=>counts.map((n,i)=>n%2?i+1:null).filter(Boolean);
      const badRows=failed(rowResults),badCols=failed(columnResults),byteBad=failed(received.slice(0,Math.min(nr,3)).map(countOnes));
      let explanation='Count R1, including P.';
      if (step>=1 && step<=4) explanation=`${step===4?'Parity byte':'R'+step} has ${rowResults[step-1]} ones. Its ${rowResults[step-1]%2?'odd total fails':'even total passes'} the agreed check.`;
      if (step>=5 && step<=12) explanation=`Column ${nc===8?'P':nc}: ${columnResults[nc-1]} ones. ${columnResults[nc-1]%2?'Fail.':'Pass.'}`;
      if(step===13) explanation= [ 'Assume exactly one bit changed. The failing row and column cross at R3/C2. Predict the corrected bit.', 'Two failed columns with no failed row cannot identify one unique incorrect bit. Request another copy.', 'Every row and column passes, although four corners changed. The errors preserve all checked parities.', 'All checks pass. The receiver has found no parity error.' ][change];
      if(step===14) explanation= repaired?'Correct R3/C2 to 1. All counts now pass. The byte result shows the original check.':'Keep the received copy. There is no justified single-bit correction in this delivery.';
      return grid(display,{rowDone:3,columnDone:8,currentRow:step>0&&step<=4?step-1:-1,currentColumn:step>=5&&step<=12?step-5:-1,
        rowResults:rowResults.map(n=>n%2?status(n,false):n),columnResults:columnResults.map(n=>n%2?status(n,false):n),spot:step>=13&&change===0?[2,1]:null}) +
        cards([['Bytes',step<3?`${Math.min(step,3)}/3`:byteBad.length?'Fail · R'+byteBad.join(', R'):'Pass · all 3'],
          ['Block',step<12?`${nr}/4 rows · ${nc}/8 cols`:badRows.length||badCols.length?`Fail · rows ${badRows.join(',')||'—'} / cols ${badCols.join(',')||'—'}`:repaired?'Recheck passes':'Pass · all']]) + note(explanation);
    });
  page(transfer,'parity-summary','Byte parity and block parity compared',
    table(['Method','Sender','Receiver and conclusion'],[
      ['Byte parity','Add one bit to reach the agreed even or odd count of ones.','Count all 8 bits. A failure detects an error without locating it.'],
      ['Block parity','Add row bits, then a parity byte across the columns.','For a single error, the failed row and column locate the bit. Flip it and recheck.']
    ]) + note('The <b>parity byte</b> in a block is the extra row.') + note('<b>Explain a limit</b> · “Two flips in one byte preserve its parity. A block check can detect that pair in two columns. Four flipped corners can preserve every row and column.” <button type="button" class="sec-link activity-entry" data-s6-activity="parity">Edit your own parity bytes and flip received bits</button>'),true);

  lab(transfer,'checksum','Checksum: calculate, send and compare',
    'A checksum is a value calculated from a block of data. This example adds byte values and keeps the remainder after dividing by 256. Both ends use that rule.',
    [['block','Sender bytes',['84, 121, 77','200, 56, 4']],['change','Delivery',['Increase byte 1 by 1','Increase byte 1 and decrease byte 2','Unchanged']]],11,({block,change},step)=>{
      const sent=[[84,121,77],[200,56,4]][block];
      const recv=[sent[0]+(change===2?0:1),sent[1]-(change===1?1:0),sent[2]];
      const senderCount=Math.min(step,3), receiverCount=Math.max(0,Math.min(3,step-5));
      const sum=(arr,n)=>arr.slice(0,n).reduce((total,x)=>total+x,0);
      const a=sum(sent,senderCount), b=sum(recv,receiverCount), sentCheck=a%256, newCheck=b%256;
      let explanation='Start both sums at zero. Predict the total after each byte.';
      if(step>=1 && step<=3) explanation=`Sender adds byte ${step}: ${a-sent[step-1]} + ${sent[step-1]} = ${a}.`;
      if(step===4) explanation=`Sender checksum: ${a} − ${Math.floor(a/256)} × 256 = ${sentCheck}. Keep this value with the block.`;
      if(step===5) explanation=`The receiver gets the displayed bytes and the original checksum ${sentCheck}. Compute again from the arriving bytes.`;
      if(step>=6 && step<=8) explanation=`Receiver adds byte ${receiverCount}: ${b-recv[receiverCount-1]} + ${recv[receiverCount-1]} = ${b}.`;
      if(step===9) explanation=`Receiver checksum: ${b} − ${Math.floor(b/256)} × 256 = ${newCheck}. Compare with the value that travelled.`;
      if(step===10) explanation=sentCheck!==newCheck?'Mismatch. An error was detected. Ask for the block again. The checksum alone does not locate the changed byte.':change===1?'Match despite changed data: +1 and −1 cancel. The checksum check misses this change.':'The values match. This check detected no error.';
      return table(['Readout','Sender','Receiver'],[['Bytes',bits(sent.join(' · ')),step>=5?bits(recv.join(' · ')):'Await send'],['Added',senderCount+' / 3',receiverCount+' / 3'],['Running sum',a,b],['Checksum',step>=4?sentCheck:'?',step>=9?newCheck:'?']], 'int-numbers') +
        cards([['Checksum received',step>=5?sentCheck:'—'],['Comparison',step>=10?status(sentCheck===newCheck?'Match':'Mismatch',sentCheck===newCheck):'Pending']]) + note(explanation);
    });
  page(transfer,'checksum-summary','Checksum procedure and limitations',
    table(['Stage','Action','What to write'],[
      ['Send','Calculate from the data.','Apply the agreed algorithm to the original block. Transmit the block and its checksum.'],
      ['Receive','Repeat and compare.','Run the same algorithm on the received data. Compare this new value with the checksum received.'],
      ['Decide','Resolve a mismatch.','Different values indicate an error. Request retransmission. Equal values mean no error was detected.']
    ]) + note('<b>Show working</b> · “For bytes 140 and 130, the sum is 270. Using sum modulo 256 gives 270 − 256 = 14. A received checksum of 13 differs, so reject the block.” Always use the rule in the question. <button type="button" class="sec-link activity-entry" data-s6-activity="checksum">Edit the sender and receiver bytes</button>'),true);
  page(transfer,'check-digit-checksum-summary','Check digit and checksum compared',
    prompt('A museum clerk enters specimen number 47269 and sends it as text to another branch.') +
    cards([['Check digit · part of label','9'],['Checksum · sent with file','12']]) + table(['When and why?','Reference value','How to check'],[
      ['Check digit · validate an entered identifier','Calculate from four data digits.','Compare the result for 4726 with 9. Recheck a mismatch.'],
      ['Checksum · verify a transferred block','Send the checksum of all five characters with the file.','Recalculate from the received bytes. Request retransmission if the result differs from 12.']
    ]) + note('<b>One label, two values</b> · The ASCII values 52, 55, 50, 54 and 57 total 268. The checksum is 268 mod 256 = 12. A valid label on the wrong specimen can pass both checks.'),true);
  page(transfer,'verification-methods-summary','Verification methods for entry and transfer',
    table(['Where?','Method','What is compared or tested?'],[
      ['Data entry','Visual check','A person compares the entered value with its original source.'],['Data entry','Double entry','A computer compares two independently entered copies.'],
      ['Data transfer','Byte parity','Count ones in the received byte and test against the agreed parity.'],['Data transfer','Block parity','Test the rows and columns. Their intersection identifies a single-bit error.'],
      ['Data transfer','Checksum','Compare the received check value with a fresh calculation on the received block.']
    ]) + note('<b>Identify and describe</b> · Give the method, the test and what a mismatch tells the receiver. Verification can reveal a copying or transmission error even if the received value looks plausible.'),true);
  paper(transfer,'E049','Where is each method used?');
  paper(transfer,'E6I02','Data sent between two banks');
  paper(transfer,'E6I03','A received block of bits');
  paper(transfer,'E6I04','A document sent to a banker');
  paper(transfer,'E050','The restaurant robots');
  task(transfer,'weather-transfer','Weather station readings',4,
    'A station sends two bytes, 175 and 92, with a check value calculated as their sum modulo 256. The receiver gets 174 and 93. On paper calculate the transmitted value and the receiver’s value. State the receiver’s decision and explain it.',
    ['175 + 92 = 267 and 267 − 256 = 11 at the sender.','174 + 93 = 267, so the receiver obtains 11.','The values agree, so the check detects no error.','One change of −1 cancels the other change of +1, although both data bytes changed.'],
    'Sender: 267 mod 256 = 11. Receiver: 267 mod 256 = 11. The values match, so the check accepts the block. The two errors cancel in the sum.');
  window.S6Integrity = slides;
})();
