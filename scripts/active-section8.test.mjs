// Run with node --test scripts/active-section8.test.mjs and an existing Playwright installation.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {readSection8Deck} from './course-v3-section8-deck-contract.mjs';

test('Section 8 · every default instruction frame has evidence in the published lesson contract', () => {
  const slides = readSection8Deck();
  const contract = JSON.parse(readFileSync(new URL('./course-v3-contract.json', import.meta.url)));
  const units = contract.lessons.filter(l=>l.section===8).flatMap(l=>l.knowledgeUnits);
  const teaching = slides.filter(s=>!s.task && !s.paper);
  assert.deepEqual(units.map(u=>u.id),teaching.map(s=>s.id));
  assert.equal(teaching.filter(s=>s.summary).length,18);
  assert.equal(teaching.filter(s=>s.draw).length,97);
  assert.equal(units.reduce((n,u)=>n+u.coreExplanation.length,0),375);
  const evidence = id => units.find(u=>u.id===id).coreExplanation.at(-1);
  assert.match(evidence('select-summary'), /Use >= or <=.*IS NULL/);
  assert.match(evidence('combine-trace'), /COUNT\(\*\) AS LoanCount.*SUM\(Loan\.Fee\) AS TotalFee/);
  assert.match(evidence('library-er'), /MemberID · PK.*LoanID · PK.*MemberID · FK/);
  for (const [i,slide] of teaching.entries()) {
    const unit = units[i];
    assert.equal(unit.coreExplanation.length, slide.frames?.length ?? 1, slide.id);
    assert.equal(unit.leadVisual.type,slide.draw?'interactive-model':'teaching-slide',slide.id);
    for (const text of unit.coreExplanation) {
      assert.ok(text.trim(),slide.id);
      assert.doesNotMatch(text,/undefined|NaN|\[object Object\]/,slide.id);
    }
  }
});

test('Section 8 · two desks can lose a change without a lock', () => {
  const slides = readSection8Deck();
  const find = id => slides.find(s=>s.id===id);
  const model = find('isolation');
  assert.ok(slides.indexOf(model) < slides.indexOf(find('files-summary')));
  assert.ok(slides.indexOf(find('files-summary')) < slides.indexOf(find('clinic')));
  assert.match(model.draw(1).html,/shared MemberID overcomes data isolation/);
  assert.doesNotMatch(model.draw(3).html,/Write 7|One update is lost/);
  const result = model.draw(4,{prediction:'lost'}).html;
  assert.match(result,/Use old 5.*Write 6.*With a record lock.*Wait.*unlock.*Lock · read 6.*Write 7/s);
  assert.match(result,/Correct. One update is lost.*table lock/s);
  assert.match(model.draw(4,{prediction:'equal'}).html,/Check B’s first read/);
  assert.match(find('clinic').task.sample,/Lock the appointment.*taken/);
  assert.match(find('structure-summary').visual,/relationships, view definitions and validation rules/);
});

test('Section 8 · explain additional relationships, field constraints and SQL alternatives', () => {
  const slides = readSection8Deck();
  const text = id => {
    const page = slides.find(s => s.id === id);
    return [page.visual, ...page.lines].join(' ').replaceAll('<wbr>', '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  };
  assert.match(text('er-summary'), /Draw only supported links.*Extra lines can lose marks/);
  assert.match(text('design-summary'), /RatingID.*CriterionID.*One score per pair.*Neither ID alone fixes Score/);
  assert.match(text('structure-summary'), /Normalise.*unmatched foreign keys.*cascade/);
  assert.match(text('types-summary'), /NOT NULL.*DECIMAL\(8,2\)/);
  const batch = slides.find(s => s.id === 'paper-e058').material;
  assert.doesNotMatch(batch.question, /Assume one current price/);
  assert.match(batch.points.join(' '), /Assume one current price.*Type, Flavour and Size.*matching prices alone cannot prove/);
  assert.match(slides.find(s => s.id === 'insert').draw(0).html, /Without a column list.*declared order/);
});

test('E065 keeps the three COMPLAINT forks in the deck, reading copy and Paper 1 review', () => {
  const read = path => readFileSync(new URL('../web/course-v3/'+path,import.meta.url),'utf8');
  const {question,sample} = readSection8Deck().find(s=>s.paper==='E065A').material;
  const connections = svg => [...svg.matchAll(/<path\b[^>]*\sd="([^"]+)"/g)].map(m=>m[1]);
  const expected = connections(sample);
  assert.deepEqual(connections(question),[]);
  assert.equal(expected.length,3);
  for (const path of expected) assert.match(path,/ M\d+ \d+L\d+ \d+L\d+ \d+$/);
  const reading = read('section-8/reading/lesson-043/index.html').match(/<svg class="paper-er"[^]*?<\/svg>/)[0];
  const review = read('lesson-048/index.html').match(/<svg id="E065-solution-0-svg"[^]*?<\/svg>/)[0];
  assert.deepEqual(connections(reading),expected);
  assert.deepEqual(connections(review.replace(/<defs>[^]*?<\/defs>/,'')),expected);
  assert.doesNotMatch(review,/marker-(?:start|end)=/);
});

test('A-S8-1 shows the keyed Volunteer to Visit diagram only in the answer', () => {
  const read = path => readFileSync(new URL('../'+path,import.meta.url),'utf8');
  const bank = JSON.parse(read('scripts/assessment-bank-contract.json'));
  const item = bank.sets.flatMap(s=>s.questions).find(q=>q.id==='A-S8-1');
  assert.equal(item.diagram,undefined);
  const svg = read('web'+item.answerDiagram);
  assert.match(svg,/VolunteerID PK<.*VolunteerID FK<.*VisitID PK</s);
  assert.match(svg,/<path class="relationship" d="M143 51H213 M213 40L191 51L213 62"/);
  assert.ok(read('web/assessments/index.html').includes('src="'+item.answerDiagram.slice('/assessments/'.length)+'"'));
  assert.ok(read('docs/章节测验与模拟卷-含答案.md').includes('../web'+item.answerDiagram));
});

const runtime = process.env.AS9618_PLAYWRIGHT_MODULE;
const skip = runtime ? false : 'Set AS9618_PLAYWRIGHT_MODULE to run the offline Chrome check.';
const start = new URL('../web/course-v3/section-8/index.html#combined', import.meta.url).href;
const columns = ['MemberID', 'MemberName', 'LoanCount', 'TotalFee'];
const cases = [
  ['original','FALSE', [['2','Ben','2','9'], ['1','Asha','1','2']]],
  ['original','TRUE',  [['1','Asha','1','4'], ['3','Chen','1','0']]],
  ['tie','FALSE',      [['1','Asha','1','9'], ['2','Ben','2','9']]],
  ['tie','TRUE',       [['1','Asha','1','4'], ['3','Chen','1','4']]]
];
// The same paper-only values as slide 126. A read-only CTE leaves the real fixture unchanged.
const tieData = `WITH Loan AS (
  SELECT LoanID, MemberID, Returned, CASE LoanID WHEN 201 THEN 9 WHEN 204 THEN 4 ELSE Fee END AS Fee
  FROM Loan
)\n`;
const readTable = locator => locator.evaluate(table =>
  Array.from(table.rows, row => Array.from(row.cells, cell => cell.textContent.trim())));

for (const viewport of [{width:1280,height:720}, {width:390,height:844}]) {
  test('Section 8 · slides 125–126 against offline PostgreSQL · '+viewport.width, {skip}, async t => {
    const {chromium} = createRequire(import.meta.url)(runtime);
    const browser = await chromium.launch({channel:'chrome', headless:true, chromiumSandbox:true});
    t.after(() => browser.close());
    const context = await browser.newContext({viewport, offline:true, reducedMotion:'reduce'});
    const errors = [];
    context.on('page', p => p.on('pageerror', e => errors.push(e.message)));
    context.on('request', r => { if (/^https?:/.test(r.url())) errors.push(r.url()); });
    const deck = await context.newPage();
    await deck.goto(start);
    const next = () => deck.locator('#next').click();
    const choose = (name,value) => deck.locator('#stage [data-pick="'+name+'"][data-value="'+value+'"]').click();
    const go = async id => {
      await deck.goto(new URL('#'+id,start).href);
      await deck.locator('#stage[data-slide="'+id+'"][data-frame="0"]').waitFor();
    };
    const statement = deck.locator('#stage pre.q8-sql');
    assert.match(await deck.locator('#counter').innerText(), /125/);
    assert.equal(await statement.count(),0);
    for (const clause of ['INNER JOIN','GROUP BY','ORDER BY']) {
      await next();
      assert.ok((await statement.textContent()).includes(clause));
    }
    const query = await statement.textContent();
    assert.match(query, /ORDER BY SUM\(Loan\.Fee\) DESC,\s+Member\.MemberID ASC;/);
    const [lab] = await Promise.all([
      context.waitForEvent('page'),
      deck.locator('#stage a[href*="example=combined"]').click()
    ]);
    const ready = () => lab.locator('main[aria-busy=false]').waitFor({timeout:48000});
    await ready();
    const editor = lab.locator('[data-dbms-field="editor"]');
    // The projected query makes the workbench's implicit ascending tie-break explicit.
    const compact = sql => sql.replace(/\s+/g,' ').trim().replace(/Member\.MemberID ASC;$/,'Member.MemberID;');
    assert.equal(compact(await editor.inputValue()), compact(query));
    await next();
    assert.match(await deck.locator('#counter').innerText(), /126/);
    const grid = deck.locator('#stage .frame table');
    for (const [data, returned, expected] of cases) {
      await choose('data',data);
      await choose('returned',returned);
      assert.equal(await deck.locator('#stage').getAttribute('data-frame'),'0');
      assert.equal(await statement.textContent(),query.replace('= FALSE','= '+returned));
      for (let step=0; step<=5; step++) {
        if (step) await next();
        const table = await readTable(grid);
        assert.equal(await deck.evaluate(() => document.documentElement.scrollWidth > innerWidth ||
          document.querySelector('.frame').scrollWidth > document.querySelector('.frame').clientWidth + 1), false);
        if (step===1) assert.equal(table.length,6);
        if (step===2) assert.deepEqual(table.slice(1).map(row=>row[0]), returned==='TRUE'?['202','204']:['201','203','205']);
        if (step===4 && data==='tie') assert.deepEqual(table,[columns,...expected.slice().reverse()]);
        if (step===5) assert.deepEqual(table,[columns,...expected]);
      }
      if (data==='tie' || returned==='TRUE') {
        await lab.locator('[data-dbms-action="free"]').click();
        await editor.fill((data==='tie'?tieData:'') + query.replace('= FALSE','= '+returned));
      }
      await lab.locator('[data-dbms-action="run"]').click();
      await ready();
      const status = lab.locator('[data-dbms-field="status"]');
      assert.equal(await status.getAttribute('data-error'),'false',await status.innerText());
      const [names,...rows] = await readTable(lab.locator('[data-dbms-field="results"] table'));
      assert.deepEqual(names,columns.map(c=>c.toLowerCase()));
      assert.deepEqual(rows,expected);
    }
    await go('flat-file');
    assert.equal((await readTable(grid)).length,3);
    await next();
    assert.equal((await readTable(grid)).length,9);
    await next();
    await choose('person','2');
    assert.deepEqual(await grid.locator('td:last-child mark').allTextContents(),Array(3).fill('ben@school.example'));
    await go('judge-3nf');
    const frame = deck.locator('#stage .frame');
    for (const [i,answer] of ['1NF','2NF','3NF','None'].entries()) {
      if (i) await next();
      assert.doesNotMatch(await frame.innerText(),/Fails [123]NF|Passes all three/);
      await choose('guess'+i,answer);
      assert.doesNotMatch(await frame.innerText(),/Correct\./);
      await next();
      assert.ok((await frame.innerText()).includes('Correct. '+(i===3?'Passes all three.':'Fails '+answer+'.')));
    }
    await go('null-aggregate');
    for (const [value,count,mean] of [['missing','2','3'],['zero','3','2']]) {
      await choose('value',value);
      assert.equal(await grid.count(),1);
      assert.doesNotMatch(await frame.innerText(), /Mean =/);
      for (let i=0; i<4; i++) await next();
      assert.deepEqual(await readTable(grid.last()),[['Tasks','Recorded','MeanHours'],['3',count,mean]]);
      assert.ok((await frame.innerText()).includes('÷ '+count+' = '+mean+' hours.'));
    }
    if (viewport.width===390) for (const id of ['paper-e058','paper-e062','paper-e8n04']) {
      await go(id);
      const parts = deck.locator('.paper-split > div');
      assert.equal(await parts.first().isVisible(),true);
      await deck.locator('.paper-views button').last().click();
      assert.equal(await parts.first().isVisible(),false);
      assert.equal(await parts.last().isVisible(),true);
      assert.match(await parts.last().innerText(), /\[\d+\]/);
      await deck.locator('.paper-views button').first().click();
      assert.equal(await parts.first().isVisible(),true);
    }
    assert.deepEqual(errors,[]);
  });
}
