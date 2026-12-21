import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {constructions,scoring} from './construction.mjs';
import models from '../labs/10/models.js';

const sources = [9,10,11,12,93].flatMap(n=>{
  const file = new URL('../data/s'+n+'.json',import.meta.url);
  return JSON.parse(readFileSync(file)).lessons.flatMap(l=>l.pastPaperQuestions);
});
const worked = (id,step) => constructions[id].steps.at(step).table.rows;
const solution = p => p.solution.find(s=>s.type==='code')?.text;
const checkTable = ({headers,rows},id)=>{
  assert.ok(headers.length>=2 && rows.length,id);
  for(const row of rows){
    assert.equal(row.length,headers.length,id);
    for(const cell of row) assert.ok(typeof cell==='string' && cell.trim(),id);
  }
};

test('Every brief has a complete listing, concise frames and independently readable evidence',()=>{
  for(const [id,t] of Object.entries(constructions)){
    assert.ok(t.title && t.brief && t.listing && t.steps.length,id);
    assert.doesNotMatch(JSON.stringify(t),/\p{Script=Han}|\bE\d{3}[A-Z]?\b|9618\//u,id);
    assert.doesNotMatch(t.listing,/TODO|…|\.{3}|WHILE .* DO\b/,id);
    for(const frame of t.steps){
      assert.ok(frame.title && frame.body && (frame.table || frame.code),id);
      if(frame.table) checkTable(frame.table,id);
      if(frame.code) assert.ok(frame.code.split('\n').length<=12,id+' · '+frame.title);
    }
    // A worked task can have a separate extension with a different contract.
    // Check its main listing against the frame snippets after ignoring indentation.
    const full = t.listing.split('\n').map(s=>s.trim());
    const snippets = t.steps.flatMap(s=>s.code?.split('\n') || []).map(s=>s.trim());
    for(const line of full.filter(l=>l && !/^(\/\/|DECLARE)/.test(l))){
      assert.ok(snippets.includes(line),id+' · missing from walkthrough: '+line);
    }
  }
});

test('Switching tasks changes the brief and the full program together',()=>{
  for(const [id,name] of [['func','FirstSpace'],['booking','Fits']]){
    const task=constructions[id], variant=task.steps.at(-1);
    assert.ok(variant.brief && variant.brief!==task.brief,id);
    assert.match(variant.listing,new RegExp('FUNCTION '+name+'\\('));
    assert.equal(variant.code,variant.listing);
  }
  const {steps,listingFrom}=constructions.patch;
  assert.doesNotMatch(JSON.stringify(steps.slice(0,2)),/Log\.txt|ID\|Note/);
  assert.match(steps[2].body,/booking ID.*note/);
  assert.match(steps[listingFrom-1].code,/OPENFILE "Log\.txt"/);
});

test('The post-attempt maps cover every code answer and point to real lines of that answer',()=>{
  for(const p of sources.filter(solution)) assert.ok(scoring[p.id],p.id);
  for(const [id,t] of Object.entries(scoring)){
    checkTable(t,id);
    const instances = sources.filter(p=>p.id===id);
    assert.ok(instances.length,id);
    for(const p of instances){
      const code = solution(p)?.split('\n');
      if(!t.headers[0].toLowerCase().includes('code lines')) continue;
      for(const [label] of t.rows){
        if(/^(6|8)\(a\)/.test(label)) continue;
        const refs = label.replace(/^(6\(b\)|8\(c\)) · /,'').split(', ');
        for(const ref of refs){
          const [start,end=start] = ref.split('–').map(Number);
          assert.ok(start>=1 && end<=code.length && start<=end,id+' · '+ref);
          assert.ok(code[start-1].trim() && code[end-1].trim(),id+' · '+ref);
        }
      }
    }
  }
});

test('Repeated questions retain the same scoring points and respect the part caps',()=>{
  assert.deepEqual(scoring.E108.rows.map(([ref,point])=>[ref.split(' · ').at(-1),point]),
    [...scoring.E104.rows,...scoring.E079B.rows]);
  const get = id=>sources.find(p=>p.id===id);
  assert.equal(solution(get('E108')),solution(get('E079B')));
  for(const id of ['E079B','E086','E097','E107']){
    const max = get(id).parts[0].marks;
    const {headers,rows} = scoring[id];
    assert.ok(rows.length>max);
    assert.ok(headers[1].includes('up to '+max+' marks from '+rows.length+' points'));
  }
  assert.match(solution(get('E079B')).split('\n')[7],/Reading\[J, 1\] > Reading\[J \+ 1, 1\]/);
  assert.match(solution(get('E079B')).split('\n')[17],/Boundary ← Boundary - 1/);
});

test('Bubble sort preserves ties, pairs and the flag through every comparison and stops early',()=>{
  const input = worked('bubble',0);
  const bib = Object.fromEntries(input.map(([row,,number])=>[row.at(-1),number]));
  const steps = models.sortTrace(input.map(([,time])=>Number(time)),'ascending',true);
  const passes = steps.filter(s=>s.line==='Last ← Last − 1');
  assert.equal(passes.length,3);
  for(const [n,pass] of passes.entries()){
    const indices=steps.filter(s=>s.variables.Pass===n+1 && s.line.startsWith('IF ')).map(s=>s.variables.Index);
    assert.deepEqual(worked('bubble',-1)[n],[String(n+1),indices.join(', '),
      pass.values.join(', '),pass.ids.map(id=>bib[id]).join(', '),String(pass.variables.Last)]);
  }
  const comparisons=steps.filter(s=>s.variables.Pass===1 && s.line.startsWith('IF '));
  for(const [n,entry] of comparisons.entries()){
    const after=comparisons[n+1] || passes[0];
    assert.equal(after.variables.Swapped,true);
    assert.equal(worked('bubble',-2)[n][2],after.values.map((time,i)=>time+'/'+bib[after.ids[i]]).join('   '));
  }
  assert.deepEqual(steps.at(-1).ids,['D','B','A','C']);
  assert.equal(models.sortTrace(steps.at(-1).values).at(-1).variables.Pass,1);
});

test('Totals, inclusive bounds, repeated matches and absent targets give the displayed traces',()=>{
  let total = 0;
  for(const [,size,take,sum] of worked('accumulate',-1)){
    assert.equal(take,String(+size>=4).toUpperCase());
    if(+size>=4) total+=+size;
    assert.equal(+sum,total);
  }
  const grid = worked('matrix',0).map(r=>r.slice(1).map(Number));
  const sum = cells=>cells.reduce((a,b)=>a+b,0);
  const check = worked('matrix',-2);
  assert.deepEqual(check.filter(r=>r[3]!=='—').map(r=>+r[3]),[...grid.map(sum),sum(grid.flat())]);
  assert.equal(+check[1][2],sum(grid[0])+grid[1][0]);
  const values = worked('search',0)[0].slice(1);
  for(const [target,visits,exit,output] of worked('search',-1)){
    const index = values.indexOf(target);
    assert.equal(+output.replace('−','-'),index<0?-1:index+1);
    assert.equal(+exit,index<0?values.length+1:index+1);
    assert.equal(visits.split(', ').length,Math.min(values.length,+exit));
  }
});

test('File records, string positions and embedded delimiters round trip',()=>{
  const input = worked('files',0).map(r=>r[1]);
  for(const [eof,,out] of worked('files',-1)){
    assert.equal(eof,String(!input.length).toUpperCase());
    assert.equal(out,input.length?input.splice(0,2).join('|'):'No write');
  }
  for(const [code,count,label,len] of worked('strings',-1)){
    assert.equal(+count,code.length-2);
    assert.equal(label,code.slice(2)+'/'+code.slice(0,2));
    assert.equal(+len,label.length);
  }
  let result = '';
  for(const [,char,append,partial] of worked('func',2)){
    assert.equal(append,char==='Space'?'No':'Yes');
    if(char!=='Space')result+=char;
    assert.equal(partial,JSON.stringify(result));
  }
  for(const [id,note,,line] of worked('patch',2)){
    const i=line.indexOf('|');
    assert.equal(line.slice(0,i),id);
    assert.equal(+line[i+1],line.length-i-2);
    assert.equal(line.slice(i+2),note==='Empty'?'':note);
  }
});

test('Rejected bookings do not count. The amended task preserves the original total.',()=>{
  let total=0,groups=0,slot=1;
  for(const [index,q,ok,t,g] of worked('booking',3)){
    assert.equal(+index,slot);
    const valid=+q>=1 && +q<=6;
    assert.equal(ok,String(valid).toUpperCase());
    if(valid){
      total+=+q;
      if(+q>=3)groups++;
      slot++;
    }
    assert.deepEqual([+t,+g],[total,groups]);
  }
  assert.equal(slot,4);
  for(const [data,oldTotal,newTotal,groupCount] of worked('patch',-1)){
    const numbers=data.split(', ').map(Number);
    assert.equal(oldTotal,newTotal);
    assert.equal(+oldTotal,numbers.reduce((a,b)=>a+b,0));
    assert.equal(+groupCount,numbers.filter(n=>n>=3).length);
  }
});

import {writing,draft} from './construction.mjs';
test('Every writing task withholds the selected statements until the next frame',()=>{
  assert.deepEqual(Object.keys(writing).sort(),Object.keys(constructions).sort());
  for(const [key,pauses] of Object.entries(writing)){
    for(const {step,lines} of pauses){
      const gap=draft(key,step).code.split('\n');
      const original=constructions[key].steps[step-1].code.split('\n');
      assert.deepEqual(gap.map((line,i)=>line===original[i]?0:i+1).filter(Boolean),lines);
      assert.ok(lines.every(n=>/^\s*_+$/.test(gap[n-1])));
    }
  }
});
