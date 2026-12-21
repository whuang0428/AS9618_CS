// Run without a build, browser or historical lesson source.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {load,prepareChapter} from '../build.mjs';
import {segments} from '../segments.mjs';
import {parcelFlow,transferVisuals} from './illustrations.mjs';
import s9 from './s9.mjs';
import s10 from './s10.mjs';
import s11 from './s11.mjs';
import s12 from './s12.mjs';

const all = { ...s9, ...s10, ...s11, ...s12 };
const normalize = value => value?.trim().replace(/\s+/g,' ').toLowerCase();
for (const [n,items,size,objectives] of [[9,s9,20,15],[10,s10,42,25],[11,s11,40,29],[12,s12,28,34]]) {
  test(`Section ${n} has a complete keyed summary, response and new task for each group`, () => {
    const {groups} = JSON.parse(readFileSync(new URL('../data/s'+n+'.json',import.meta.url)));
    assert.equal(groups.length,size);
    assert.equal(new Set(groups.flatMap(g=>g.objectiveIds)).size,objectives);
    assert.deepEqual(Object.keys(items).sort(),groups.map(g=>g.id).sort());
    const existing = new Set(groups.flatMap(g=>[g.check.prompt, g.challenge?.prompt, g.worked.setup]).map(normalize));
    for (const [id,{title,rows,model,transfer,answer}] of Object.entries(items)) {
      assert.ok(rows.length>=2,id);
      for (const row of rows) assert.equal(row.length,2,id);
      for (const field of [title,...rows.flat(),model,transfer,answer]) {
        assert.equal(typeof field,'string',id);
        assert.ok(field.trim(),id);
        assert.doesNotMatch(field,/[\p{Script=Han}]|<\/?script\b|\[object Object\]/iu,id);
      }
      assert.equal(existing.has(normalize(transfer)),false,id);
      assert.notEqual(normalize(answer),normalize(model),id);
    }
  });
}

test('Transfers and labels are unique and drawn answers are registered',()=>{
  const items=Object.values(all);
  assert.equal(new Set(items.map(x=>normalize(x.transfer))).size,130);
  assert.equal(new Set(items.map(x=>normalize(x.title))).size,130);
  for(const [id,fig] of Object.entries(transferVisuals)) {
    assert.ok(all[id] || id==='review-9',id);
    const diagram=fig.question||fig.solution;
    if(diagram){
      assert.match(diagram,/<svg [^>]*role="img" aria-label="[^"]+"/,id);
      assert.doesNotMatch(diagram,/\b(?:NaN|undefined)\b/,id);
    }
    if(fig.table) for(const row of fig.table.rows) assert.equal(row.length,fig.table.headers.length,id);
  }
  for (const id of ['s9-u07','s9-u14','program-booking-flowchart','review-9']) {
    const fig=transferVisuals[id];
    const svg=fig.question||fig.solution;
    for(const label of ['Start','Yes','No','End']) assert.ok(svg.includes('>'+label+'</text>'),id);
  }
});

test('Complete pseudocode blocks close in order, including each matching FOR counter',()=>{
  const pairs={IF:'ENDIF',WHILE:'ENDWHILE',FOR:'NEXT',REPEAT:'UNTIL',CASE:'ENDCASE',PROCEDURE:'ENDPROCEDURE',FUNCTION:'ENDFUNCTION',TYPE:'ENDTYPE'};
  const ends=new Set(Object.values(pairs));
  // These responses intentionally give only the requested header, condition or explanation.
  const fragments=new Set(['for-bounds','for-step','loop-choice','attempt-limit','complete-interfaces'].map(id=>'program-booking-'+id));
  for (const [id,{answer}] of Object.entries(all)) {
    if (fragments.has(id)) continue;
    const stack=[];
    for(const line of answer.split('\n')) {
      const [word,arg]=line.trim().split(/\s+/);
      if(Object.hasOwn(pairs,word))stack.push([pairs[word],arg]);
      if(ends.has(word)){
        const [expected,counter]=stack.pop()??[];
        assert.equal(word,expected,id);
        if(word==='NEXT')assert.equal(arg,counter,id);
      }
    }
    assert.deepEqual(stack,[],id);
  }
});

test('Independently recomputed examples match the arithmetic and stopping rules in the answers',()=>{
  const parcel = JSON.parse(readFileSync(new URL('../data/s9.json',import.meta.url))).groups.find(g=>g.id==='s9-u20').check;
  assert.equal((parcelFlow.match(/>Yes</g)||[]).length,3);
  assert.equal((parcelFlow.match(/>No</g)||[]).length,3);
  const chart=parcelFlow.replaceAll('&lt;','<').replaceAll('&gt;','>');
  for(const expression of ['Index <= 5','Mass >= 2 AND Mass <= 5','AcceptedCount > 0','TotalMass / AcceptedCount','No accepted parcels']){
    assert.ok(chart.includes(expression),expression);
  }
  const masses=[1.9,2,3.5,5,5.1].filter(x=>x>=2&&x<=5);
  const sum=masses.reduce((a,b)=>a+b,0);
  assert.ok(parcel.answer.includes(masses.length+' accepted parcels'));
  assert.ok(parcel.answer.includes('MeanMass '+sum/masses.length));
  let numbers=[1,3,2,4,5], counts=[],swaps=[];
  for(let limit=numbers.length-1;limit>0;limit--){
    let k=0;
    for(let i=0;i<limit;i++) if(numbers[i]>numbers[i+1]){
      [numbers[i],numbers[i+1]]=[numbers[i+1],numbers[i]];
      k++;
    }
    counts.push(limit);
    swaps.push(k);
    if(!k)break;
  }
  const sort=s10['booking-bubble-complete'];
  assert.ok(sort.transfer.includes('1, 3, 2, 4, 5'));
  assert.equal(counts.length,2);
  counts.forEach((c,i)=>assert.ok(sort.answer.includes(c+' comparisons and '+swaps[i]+' swap')));
  const inputs=[1,4,10,5,8,2],accepted=[];
  while(accepted.length<2){
    const n=inputs.shift();
    if(n>=2&&n<=8&&n%2===0)accepted.push(n);
  }
  const task=s11['program-booking-complete-control'];
  assert.ok(task.answer.includes('Total is '+(accepted[0]+accepted[1])));
  assert.ok(task.answer.includes('final '+inputs[0]+' remains unread'));
  const fields=['00','|7'];
  const encoded=fields.map(f=>String(f.length).padStart(2,'0')+f).join('');
  assert.ok(s12['develop-amend-record'].answer.startsWith(encoded));
  const heat=[15,26,25];
  const count=heat.filter(n=>n<15||n>25).length;
  assert.ok(transferVisuals['review-9'].note.includes('output is '+count));
});

test('Sections 9 and 10 keep one cell per heading in classroom examples',async()=>{
  for(const n of [9,10]){
    for(const {id,items} of segments(await load(n))){
      for(const page of items.flatMap(item=>item.panels??[item])){
        const grid=page.example;
        if(!grid?.headers)continue;
        for(const row of grid.rows){
          assert.equal(row.length,grid.headers.length,page.id??id);
          assert.equal(row.some(Array.isArray),false,page.id??id);
        }
      }
    }
  }
});

test('The flowchart key shows examples inside the symbols before the temperature trace', async()=>{
  const {html}=prepareChapter(await load(9));
  const key=html.split('id="s9-u07"')[1].split('</section>')[0];
  const graphic=key.split('<svg')[1].split('</svg>')[0];
  for(const text of ['START','INPUT Temperature','Cm ← Metres * 100','Temperature &lt; 0']){
    assert.ok(graphic.includes('>'+text+'</text>'),text);
  }
  assert.doesNotMatch(graphic,/font-size="[0-9]"/);
});

test('Record copies, list updates and stand-alone transfer tasks state the assumptions students need', async()=>{
  const {html}=prepareChapter(await load(10));
  const page=id=>html.split('id="'+id+'"')[1].split('</section>')[0];
  const copy=page('booking-record-definition');
  assert.match(copy,/copies each field.*current value/);
  assert.match(copy,/Saved ← Order[\s\S]+Order.Seats ← 4/);
  assert.match(page('booking-implementation-guards'),/table after deletion[\s\S]+Before deletion, Next\[1\] was 0/);
  const calendar=s10['booking-calendar-date'].transfer;
  assert.match(calendar,/MONTH\(d\).*YEAR\(d\).*Write a condition/);
  assert.match(s10['booking-linked-ends'].transfer,/Tail stores the index of the last active node.*Append node 6/);
});

test('Both guided and worksheet flowcharts appear in the answer with two labelled decisions',async()=>{
  const {html,checks}=prepareChapter(await load(9));
  const guided=html.split('id="s9-u15--check"')[1].split('</section>')[0];
  const survey=checks.split('A survey stops after three Yes answers.')[1].split('</article>')[0];
  for(const [task,labels] of [[guided,['Value = 27?', 'Value = 0?']], [survey,['Reply = "Yes"', 'YesCount = 3']]]){
    const [prompt,solution]=task.split('<details');
    assert.doesNotMatch(prompt,/<svg/);
    const flow=solution.split('</details>')[0];
    assert.match(flow,/<svg/);
    for(const label of labels)assert.ok(flow.includes('>'+label+'</text>'),label);
    for(const branch of ['Yes','No'])assert.equal(flow.match(new RegExp('>'+branch+'</text>','gi')).length,2);
  }
  assert.equal(html.match(/id="paper-E071-svg"/g).length,1);
});

test('Counting active bookings distinguishes a second match from a complete scan',async()=>{
  const {groups}=await load(11);
  const {steps}=groups.find(g=>g.id==='program-booking-return-paths');
  const [first,count]=steps.slice(3,5);
  const rows=first.table.rows;
  const matches=rows.filter(([,name,event,active])=>name==='Jo'&&event==='Art'&&active==='TRUE');
  assert.equal(matches.length,2);
  assert.match(count.body,/fifth row.*at least two/);
  assert.equal(count.table.rows.length,rows.length+1);
  assert.deepEqual(count.table.rows.map(r=>r[3]),[0,0,1,2,2]);
  assert.equal(count.table.rows.at(-1)[1],'Li');
});

test('Module exercises supply the calls and signatures used in their solutions',async()=>{
  const task=s12['develop-module-control'];
  for(const name of ['Read','Flag','Summary'])assert.ok(task.transfer.includes(name));
  const calls=[1,2,3,4].flatMap(i=>[1,4].includes(i)?['Read','Flag']:['Read']);
  assert.ok(task.answer.startsWith([...calls,'Summary'].join(', ')));
  const {lessons}=await load(12);
  const order=lessons.flatMap(l=>[...l.practice,...l.optionalPractice]).find(q=>q.id==='S12-L02-Q4');
  const childHeaders=order.answerCode.split('\n').filter(s=>/^(FUNCTION|PROCEDURE) (ReadOrder|CalculateCost|DisplayCost)\(/.test(s));
  assert.equal(childHeaders.length,3);
  assert.deepEqual(order.code.split('\n'),childHeaders);
  assert.doesNotMatch(order.code,/Member/);
});

test('The upload diagram uses only the five traced transitions, including the Progress loop',async()=>{
  const {groups}=await load(12);
  const {steps,conclusionDiagram}=groups.find(g=>g.id==='develop-state-guards').worked;
  const rows=steps[0].table.rows;
  assert.deepEqual(steps[1].table.rows,rows);
  assert.equal(rows.length,5);
  let state='Ready';
  for(const [from,event,to] of rows){
    assert.equal(from,state);
    if(event==='Progress')assert.equal(to,from);
    assert.ok(conclusionDiagram.includes('>'+event+'</text>'));
    state=to;
  }
  assert.equal(state,'Ready');
  assert.doesNotMatch(conclusionDiagram,/cancel/i);
});

test('One-based indices wrap after moving two places from position 3',async()=>{
  const {groups}=await load(12);
  const wrap=groups.find(g=>g.id==='develop-manual-review').steps.at(-1).table;
  const i=wrap.rows.at(-2)[1];
  assert.equal(wrap.rows.at(-1)[1],((i-1)%3)+1);
});
