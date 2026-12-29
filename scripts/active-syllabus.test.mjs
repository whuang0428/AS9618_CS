// Independent syllabus and paper inventories. Never derive these expected terms from a rendered lesson.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {test} from 'node:test';
import {coverageTable} from './active-coverage.mjs';
import {officialAsMapping} from './syllabus-official-as-mapping.mjs';

const file = name => new URL('../'+name, import.meta.url);
const read = name => readFileSync(file(name), 'utf8');
const data = name => JSON.parse(read('scripts/'+name+'.json'));
const rows = name => read('scripts/curriculum/'+name+'.tsv').trimEnd().split(/\r?\n/).slice(1).map(r=>r.split('\t'));
const syllabus = rows('coverage-review');
const paperParts = rows('past-paper-review');
const course = data('course-v3-contract');
const teaching = course.lessons.filter(l=>l.kind==='teaching');
const owner = id => id.split('.A')[0];

test('Both papers cover each reviewed objective with teaching and a task, including objectives without a recent paper',()=>{
  const expected = syllabus.map(([id])=>id);
  assert.equal(expected.length,121);
  assert.deepEqual(expected,Object.keys(officialAsMapping));
  assert.deepEqual(course.syllabusOrder,expected);
  const goals = new Set(teaching.flatMap(l=>l.objectives.map(o=>o.id)));
  const taught = new Set(teaching.flatMap(l=>l.knowledgeUnits.flatMap(u=>u.objectiveIds)));
  const checked = new Set(teaching.flatMap(l=>[
    ...[...l.practice,...l.optionalPractice,...l.pastPaperQuestions].flatMap(q=>q.objectiveIds),
    ...(l.independentChecks||[]).map(q=>q.objective).filter(Boolean)
  ]));
  const required = new Set();
  for (const [id,page,count,terms] of syllabus) {
    assert.ok(page && terms && Number(count)>0,id);
    for(let i=1;i<=Number(count);i++) {
      const goal = id+'.A'+String(i).padStart(2,'0');
      required.add(goal);
      assert.ok(goals.has(goal) && taught.has(goal) && checked.has(goal),'Missing instruction or task for '+goal);
    }
  }
  assert.deepEqual(goals,required);
  for(const n of [48,93]){
    const review = course.lessons[n-1];
    const html = read(review.route);
    assert.ok(!/Key focus: section/i.test(html),'Incomplete review '+n);
  }
});

test('Every classroom, review, section and mock question refers to real objectives',()=>{
  const all = new Set(course.lessons.flatMap(l=>l.objectives.map(o=>o.id)));
  const goals = new Set(teaching.flatMap(l=>l.objectives.map(o=>o.id)));
  const check = (q,known)=>{
    assert.ok(q.objectiveIds?.length,q.id);
    for(const id of q.objectiveIds) assert.ok(known.has(id),q.id+' → '+id);
  };
  const introduced = new Set();
  for(const l of course.lessons){
    if(l.kind==='teaching') for(const u of l.knowledgeUnits)
      for(const id of u.objectiveIds) introduced.add(id);
    for(const q of [...l.practice,...l.optionalPractice,...l.pastPaperQuestions])
      check(q,l.kind==='teaching'?introduced:all);
  }
  assert.deepEqual(introduced,goals);
  const bank = data('assessment-bank-contract');
  const {sets} = bank;
  assert.equal(sets.length,14);
  for(const set of sets){
    for(const q of set.questions) {
      check(q,goals);
      for(const id of q.syllabusIds||[]) assert.ok(q.objectiveIds.some(o=>owner(o)===id),q.id+' → '+id);
    }
    assert.equal(set.questions.reduce((sum,q)=>sum+q.marks,0),set.id.endsWith('-MOCK')?75:20,set.id);
  }
  const report = coverageTable(course,bank,syllabus);
  assert.equal(report.trimEnd().split('\n').length,goals.size+1);
  assert.ok(report===read('docs/knowledge-coverage.tsv'),'Refresh the teacher lookup with a full render');
});

const marking = rows('mark-scheme-review');
const reference = (q,part) => '9618/'+q.component+'/'+(q.series==='May/June'?'S':'W')+'/'+String(q.year).slice(2)+' Q'+part.part;

test('Every reviewed scoring task has teaching pages before the first classroom use of that part',async()=>{
  const expected=new Map(paperParts.map(([ref,marks,,pages])=>[ref,[marks,pages]]));
  const firstUse=new Map(), taught=new Map(), decks=new Map();
  for(let section=1;section<=8;section++){
    const adapter=await import(`./course-v3-section${section}-deck-contract.mjs`);
    const deck=adapter[`readSection${section}Deck`]();
    decks.set(section,deck);
  }
  for(let section=9;section<=12;section++)
    decks.set(section,JSON.parse(read('web/course-v3/section-'+section+'/pages.json')));
  for(const lesson of course.lessons){
    const {sequenceIndex:n,section,knowledgeUnits:units}=lesson;
    const deck=lesson.kind==='teaching' && decks.get(section);
    const order=new Map((deck||units||[]).map((p,i)=>[p.id,i]));
    // Within a Paper 2 section the deck order takes precedence over historical lesson numbers.
    const position=(id,question=false)=>{
      assert.ok(order.has(id),n+' / '+id);
      return [section>=9 ? 48+section : n,2*order.get(id)+Number(question)];
    };
    if(lesson.kind==='teaching') for(const unit of units){
      assert.ok(!taught.has(unit.id),unit.id);
      if(section>=9) assert.equal(deck[unit.page-1]?.id,unit.entry,unit.id);
      taught.set(unit.id,position(unit.entry||unit.id));
    }
    for(const q of lesson.pastPaperQuestions){
      let slots;
      if(section>=9){
        slots=[position(q.id.toLowerCase(),true)];
      }else if(deck){
        const slides=lesson.pastPaperSlides?.filter(p=>p.sourceId===q.id) ?? deck.filter(p=>p.paper===q.id);
        // E020 tests addressing, subnetting and address types on separate slides.
        assert.ok(slides.length===1 || slides.length===q.parts.length,q.id);
        slots=slides.map(s=>position(s.id,true));
      }else slots=[[n,0]];
      for(const [i,part] of q.parts.entries()){
        const ref=reference(q,part);
        if(q.year===2022) expected.set(ref,[String(part.marks),q.ms.extracts.map(e=>e.page).join(',')]);
        const here=slots[i]||slots[0], old=firstUse.get(ref);
        if(!old || here[0]<old[0] || (here[0]===old[0] && here[1]<old[1])) firstUse.set(ref,here);
      }
    }
  }
  assert.equal(firstUse.size,260);
  assert.deepEqual(marking.map(([ref])=>ref),[...expected.keys()]);
  for(const [ref,marks,pages,anchors,criteria,...rest] of marking){
    assert.deepEqual([marks,pages,...rest],expected.get(ref),ref);
    const points=criteria.split(' | ');
    assert.ok(points.every(p=>p.trim() && !p.includes('|')),ref);
    assert.equal(new Set(points).size,points.length,ref+' duplicate criterion');
    if(['9618/12/S/23 Q2(c)(i)','9618/13/S/23 Q4(d)(i)'].includes(ref)){
      assert.ok(anchors.split(' ').includes('type-check'),ref);
      assert.match(criteria,/type check.*alphanumeric/i,ref);
    }
    const first=firstUse.get(ref);
    for(const id of anchors.split(' ')){
      const when=taught.get(id);
      assert.ok(when,ref+' missing '+id);
      if(first)assert.ok(when[0]<first[0] || (when[0]===first[0] && when[1]<first[1]),ref+' taught too late at '+id);
    }
  }
});

test('All 915 QP/MS part references survive regeneration with their cross-topic mappings and marks',()=>{
  const frequency = data('past-paper-frequency-contract');
  const questions = new Map(frequency.entries.map(q=>[q.sourceRef,q]));
  const reviewed = new Map();
  const totals = new Map();
  assert.equal(questions.size,915);
  assert.equal(frequency.entries.length,915);
  for(const [ref,marks,qp,ms,topics] of paperParts) {
    assert.ok(!reviewed.has(ref) && questions.has(ref),ref);
    assert.ok(+qp>=2 && ms.split(',').every(p=>+p>=2),ref);
    const q = questions.get(ref);
    const ids = topics.split(' ');
    assert.ok(ids.every(id=>Object.hasOwn(officialAsMapping,id)),ref);
    assert.deepEqual([q.primaryRequirement,...q.secondaryRequirements],ids,ref);
    assert.equal(q.marks,+marks,ref);
    assert.equal(q.section,Number(ids[0].slice(1).split('.')[0]),ref);
    reviewed.set(ref,ids);
    const paper = ref.split(' ')[0];
    totals.set(paper,(totals.get(paper)||0)+q.marks);
  }
  assert.equal(reviewed.size,questions.size);
  assert.equal(totals.size,36);
  for(const [paper,total] of totals) assert.equal(total,75,paper);
  for (const [ref,id] of [
    ['12/S/23 Q2(c)(i)','S6.07'],['13/S/23 Q4(d)(i)','S6.07'],
    ['12/S/24 Q3(a)(i)','S6.03'],['13/S/25 Q3(b)','S6.03'],
    ['22/S/23 Q7(a)(i)','S9.01'],['22/S/23 Q7(a)(ii)','S9.01'],
    ['21/W/25 Q6(b)','S6.07'],['23/S/25 Q5','S6.08']
  ]) assert.ok(reviewed.get('9618/'+ref).includes(id),ref);
  for(const l of course.lessons) for(const q of l.pastPaperQuestions) {
    if(q.year<2023 || q.year>2025) continue;
    for(const part of q.parts) {
      const ref = reference(q,part);
      assert.equal(questions.get(ref)?.marks,part.marks,ref);
    }
  }
});

// Walk the visible teaching steps. Never count the outline, headings, a revealed
// solution or a later question as evidence that the idea was introduced.
function presentationText() {
  const next = document.querySelector('#next');
  const stage = document.querySelector('#stage');
  const result = {};
  document.querySelector('#contents').click();
  const last=document.querySelectorAll('#outline-list a');
  const end=last[last.length-1].hash.slice(1);
  document.querySelector('#outline').close();
  for(let step=0;step<1000;step++){
    const id = location.hash.slice(1)||'opening';
    if(!stage.querySelector('.exam')) {
      const body = [...stage.children].filter(el=>!el.matches('h1,header')).map(el=>el.innerText).join(' ');
      result[id] = (result[id]||'')+' '+body;
    }
    if(id==='type-check' && !next.textContent.includes('step')){
      const field=stage.querySelector('[data-int-input="field"]');
      if(field?.selectedIndex===0){
        field.selectedIndex=1;
        field.dispatchEvent(new Event('change'));
        continue;
      }
    }
    if(id===end && !next.textContent.includes('step')) return result;
    next.click();
  }
  throw Error('Presentation did not reach '+end);
}

function lessonText(){
  document.querySelector('#read').click();
  const groups={};
  for(const page of document.querySelectorAll('.slide:not(.support):not(.exam):not(.independent)')){
    const group=page.dataset.group;
    const capture=()=>{groups[group]=(groups[group]||'')+' '+page.innerText;};
    capture();
    // Full reading opens each walk on its last frame. Earlier explanations
    // and the delayed receive example are only visible while stepping.
    if(!page.matches('.walk'))continue;
    const trace=()=>{
      const steps=()=>page.querySelector('.step select');
      const count=steps().options.length;
      for(let i=0;i<count;i++){
        const select=steps();
        select.selectedIndex=i;
        select.dispatchEvent(new Event('change',{bubbles:true}));
        if(steps().selectedIndex!==i)throw Error('Cannot reach '+page.id+' step '+(i+1));
        capture();
      }
    };
    trace();
    const delay=page.querySelector('button[data-pick="delay"][data-value="wait"]');
    if(delay){delay.click();trace();}
  }
  return groups;
}

const norm = text => text.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const runtime = process.env.AS9618_PLAYWRIGHT_MODULE;
test('The 121 reviewed term groups are visible in instruction before answers, across both papers',
  {skip:!runtime && 'Set AS9618_PLAYWRIGHT_MODULE to check the offline teaching route.'},async t=>{
    const browser=await createRequire(import.meta.url)(runtime).chromium.launch({channel:'chrome'});
    t.after(()=>browser.close());
    const page=await browser.newPage({offline:true,viewport:{width:1280,height:720},reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    // Pin distinctions credited by the papers that a topic-level keyword search can miss.
    const required=new Map(Object.entries({
      'sample-level-accuracy':['rounding error','levels'],
      'subnet-summary':['gateway','broadcast'],
      'eprom-window':['electrically','installed'],
      'ports-summary':['USB','HDMI','drive'],
      'debugger-summary':['breakpoint','step','variable'],
      'biometric-examples':['train','features','probability'],
      'type-check':['alphanumeric','integer','format'],
      'validation-boundaries':['month','June','February'],
      'membership-summary':['legal advice','competence'],
      'alter-fk':['foreign key','references'],
      's9-u09':['unreachable','middle'],
      's9-u11':['assignment','otherwise','input'],
      'booking-file-transform':['blank','blocking','marker'],
      'program-booking-case':['narrower','otherwise'],
      'develop-error-retest':['tolerance','round'],
      'develop-test-record':['attainable','check digit']
    }));
    const evidence=new Map();
    let last, screens;
    for(const lesson of teaching){
      const deck=lesson.section<=8;
      const path=lesson.presentation.split('#')[0];
      if(path!==last){
        await page.goto(file(path).href);
        screens=await page.evaluate(deck?presentationText:lessonText);
        last=path;
      }
      for(const unit of lesson.knowledgeUnits){
        const text=screens[unit.segment||unit.id];
        if(!text?.trim()) errors.push('Missing teaching page '+lesson.sequenceIndex+'/'+unit.id);
        for(const term of required.get(unit.id)||[]){
          if(!norm(text||'').includes(norm(term))) errors.push(unit.id+' missing '+term);
        }
        required.delete(unit.id);
        for(const id of new Set(unit.objectiveIds.map(owner))){
          evidence.set(id,(evidence.get(id)||'')+' '+(text||''));
        }
      }
    }
    assert.deepEqual([...required.keys()],[]);
    for(const [id,,,terms] of syllabus){
      const actual=norm(evidence.get(id)||'');
      const missing=terms.split(', ').filter(term=>!term.split('|').some(alt=>
        /^[A-Z0-9]{1,4}$/.test(alt) ? (' '+actual+' ').includes(' '+norm(alt)+' ') : actual.includes(norm(alt))));
      if(missing.length) errors.push(id+' missing '+missing.join(', '));
    }
    assert.deepEqual(errors,[]);
  });
