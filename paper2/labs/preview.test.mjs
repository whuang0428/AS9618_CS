/* Run after building the complete preview. These are tests of the files pupils open, including deck navigation. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const driver = process.env.AS9618_PLAYWRIGHT_MODULE;
test('Published trace controls stay in step with deck navigation, replay, edits and reset', {
  skip: !driver && 'Set AS9618_PLAYWRIGHT_MODULE to test offline Chrome.',
  timeout:120000
}, async () => {
  const report = process.env.AS9618_LAB_REPORT ? await mkdtemp(join(tmpdir(),'p2-views-')) : null;
  if (report) console.log('Layout evidence',report);
  const browser = await createRequire(import.meta.url)(driver).chromium.launch({channel:'chrome',headless:true,chromiumSandbox:true});
  try {
    for (const [width,height] of [[1280,720],[390,844]]) {
      const page = await browser.newPage({viewport:{width,height},offline:true});
      const errors = [];
      page.on('pageerror', e => errors.push(String(e)));
      const open = async (n,group) => {
        const root=process.env.AS9618_FORMAL_PAPER2?'../../web/course-v3':'../../dist/paper2-preview';
        const base = new URL(root+'/section-'+n+'/index.html', import.meta.url);
        const id = group+'--experiment';
        await page.goto(base.href+'#'+id);
        const paired = n===9||n===10||(n===11&&group!=='program-booking-div-mod')||
          (n===12&&group!=='develop-booking-requirement');
        const labId = paired ? id+'--lab' : id;
        if(paired&&n!==9) {
          await page.locator('#'+labId+'.experiment.active').waitFor();
          await page.goto(base.href+'#'+id+'-01');
        }
        if(paired) {
          const walk=page.locator('#'+id+'.walk.active');
          await walk.waitFor({state:'visible'});
          await page.locator('#next').click();
          assert.equal(await walk.locator('.step select').inputValue(),'1');
          await walk.locator('.labLink[href="#'+labId+'"]').click();
        }
        const panel = page.locator('#'+labId+'.active .p2-lab');
        await panel.waitFor({state:'visible'});
        return panel;
      };
      const shot = async key => {
        if (report) await page.screenshot({path:join(report, key+'-'+width+'.png')});
      };
      let panel = await open(9,'s9-u14');
      await page.keyboard.press('ArrowRight');
      await page.locator('#next').click();
      await page.keyboard.press('ArrowLeft');
      assert.match(await panel.locator('[role=status]').innerText(),/Step 1 /);
      await page.locator('#next').click();
      await page.locator('#next').click();
      assert.equal(await panel.locator('.s9-flow-node[data-current=true]').count(),1);
      assert.equal(await panel.locator('.s9-code-line[data-current=true]').count(),1);
      await shot('flow');
      await panel.locator('.chart-open').click();
      const diagram = page.locator('.p2-flow-dialog');
      assert.ok(await diagram.isVisible());
      await diagram.getByText('Enlarge').click();
      assert.equal(await diagram.locator('.s9-flow-node[data-current=true]').count(),1);
      await page.keyboard.press('Escape');
      await panel.locator('.s9-lab-flow svg').waitFor({state:'visible'});
      await page.keyboard.press('ArrowRight');
      assert.match(await panel.locator('[role=status]').innerText(),/Step 4 /);
      await page.locator('#return').click();
      assert.equal(await page.locator('#s9-u14--experiment.active .step select').inputValue(),'1');
      await page.locator('.active .labLink').click();
      assert.match(await panel.locator('[role=status]').innerText(),/Step 4 /);
      // When Return is visible on phones, the lab itself owns the reset button.
      const reset=width===390?panel.locator('[data-s9-action=reset]'):page.locator('#reset');
      await reset.click();
      assert.equal(await panel.locator('[data-s9-role=output]').isVisible(),false);
      assert.ok(await panel.locator('[data-s9-action=previous]').isDisabled());
      panel = await open(9,'s9-u18');
      await panel.locator('[data-s9-action=payment-less]').click();
      await panel.evaluate(el => {while (window.p2LabStep(1)) {}});
      assert.match(await panel.locator('.s9-output-console').innerText(),/insufficient/i);
      await shot('ticket');
      await page.locator('#next').click();
      assert.equal(await page.locator('#s9-u18--experiment.active .step select').inputValue(),'1');
      const step10 = async count => panel.evaluate((_,count)=>{
        for(let i=0;i<count;i++) if(!window.p2LabStep(1)) throw Error('Trace stopped at '+i);
      },count);
      const finishTrace = async () => panel.evaluate(()=>{
        let steps=0;
        while(window.p2LabStep(1)) if(++steps>300)throw Error('Trace did not finish');
      });
      const metrics = () => panel.locator('.s10-metrics').innerText();
      const role10 = name=>panel.locator('[data-s10-role='+name+']');
      const click10 = name=>panel.locator('[data-s10-action='+name+']').click();

      panel = await open(10,'booking-nested-traversal');
      await step10(6);
      assert.match(await metrics(),/Row = 1\s*Column = 3\s*GrandTotal = 7/);
      await step10(1);
      assert.match(await metrics(),/Row = 2\s*Column = 1\s*GrandTotal = 7/);
      await finishTrace();
      assert.deepEqual(await panel.locator('tbody td:last-child').allTextContents(),['7','8','15']);

      panel = await open(10,'booking-linear-search-code');
      assert.equal(await role10('target').inputValue(),'3');
      await finishTrace();
      assert.match(await metrics(),/Position = 2/);
      await panel.locator('.s10-setup summary').click();
      await role10('target').fill('9');
      await click10('prepare');
      await finishTrace();
      assert.match(await metrics(),/Index = 6\s*Found = FALSE\s*Position = -1/);
      assert.equal(await panel.locator('.s10-cell').count(),5);

      panel = await open(10,'booking-bubble-complete');
      const runners = () => panel.locator('.s10-cell').evaluateAll(cells=>cells.map(cell=>
        cell.querySelector('em').textContent.slice(3,4)+cell.querySelector('b').textContent));
      assert.deepEqual(await runners(),['A6','B2','C6','D1']);
      await page.keyboard.press('ArrowRight');
      await step10(3);
      assert.deepEqual(await runners(),['B2','B2','C6','D1']);
      assert.match(await role10('display').innerText(),/TempRow = A \/ 6/);
      await page.keyboard.press('ArrowLeft');
      assert.deepEqual(await runners(),['A6','B2','C6','D1']);
      await step10(10);
      assert.deepEqual(await runners(),['B2','A6','D1','C6']);
      assert.match(await metrics(),/Pass = 1[\s\S]*Last = 3[\s\S]*Swapped = TRUE/);
      assert.equal(await panel.locator('.s10-cell.is-settled').count(),1);
      await shot('pair');
      await finishTrace();
      assert.deepEqual(await runners(),['D1','B2','A6','C6']);
      assert.match(await metrics(),/Pass = 3[\s\S]*Last = 1/);
      await panel.locator('.s10-setup summary').click();
      await role10('order').selectOption('descending');
      await role10('values').fill('6,6,2,1');
      await click10('prepare');
      await finishTrace();
      assert.deepEqual(await runners(),['A6','B6','C2','D1']);
      assert.match(await metrics(),/Pass = 1[\s\S]*Swapped = FALSE/);
      await click10('reset');
      assert.deepEqual(await runners(),['A6','B2','C6','D1']);
      assert.equal(await role10('order').inputValue(),'ascending');

      panel = await open(10,'booking-file-round-trip');
      for(const action of ['open','read','read','eof']) await click10(action);
      assert.match(await role10('display').innerText(),/empty string/);
      assert.match(await metrics(),/EOF result = FALSE/);
      await click10('read');
      await click10('eof');
      assert.match(await role10('display').innerText(),/"Ben"/);
      assert.match(await metrics(),/EOF result = TRUE/);
      for(const [mode,count] of [['APPEND',4],['WRITE',1]]){
        await click10('close');
        await role10('mode').selectOption(mode);
        await click10('open');
        await click10('write');
        assert.equal(await panel.locator('.s10-lines li').count(),count);
        assert.equal(await panel.locator('.s10-lines li').last().textContent(),'Chen');
      }
      panel = await open(10,'booking-linked-free-list');
      await panel.locator('[data-s10-action=insert]').click();
      await shot('linked');
      panel = await open(11,'program-booking-by-reference');
      for(let i=0;i<6;i++)await page.keyboard.press('ArrowRight');
      const totals = panel.locator('.s11-paired tbody td:last-child');
      assert.deepEqual(await totals.allTextContents(), ['8','5']);
      await shot('reference');
      await page.keyboard.press('ArrowLeft');
      assert.deepEqual(await totals.allTextContents(), ['5','5']);
      await panel.locator('[data-s11-action=reset]').click();
      assert.deepEqual(await totals.allTextContents(), ['—','—']);
      await page.locator('#return').click();
      await page.locator('#program-booking-by-reference--experiment.active').waitFor();
      assert.equal(await page.locator('.active .step select').inputValue(),'1');
      panel = await open(11,'program-booking-div-mod');
      await panel.locator('.s11-lab-setup summary').click();
      const minutes=panel.locator('[data-s11-input=minutes]');
      await minutes.fill('60');
      assert.ok(await panel.locator('[data-s11-action=next]').isDisabled());
      await panel.locator('[data-s11-action=prepare]').click();
      await finishTrace();
      assert.match(await panel.locator('[data-s11-role=progress]').innerText(),/^Complete/);
      assert.equal(await panel.locator('[data-s11-role=output] li').last().innerText(),'1, 0');
      await page.locator('#next').click();
      await page.locator('#program-booking-arithmetic.active').waitFor();
      panel = await open(12,'develop-booking-requirement');
      await page.locator('#next').click();
      assert.match(await panel.locator('[data-s12-role=progress]').innerText(),/^Step 1 \//);
      await page.locator('#return').click();
      await page.locator('#develop-booking-requirement.active').waitFor();
      panel = await open(12,'develop-state-events');
      await panel.locator('.s12-lab-setup summary').click();
      await panel.locator('[data-s12-input=seats]').fill('7');
      await panel.locator('[data-s12-action=prepare]').click();
      await page.keyboard.press('ArrowRight');
      assert.equal(await panel.locator('.s12-machine svg:visible .here text').textContent(),'Draft');
      await shot('states');
      await panel.locator('.s12-state-detail summary').click();
      assert.match(await panel.locator('.s12-transition-matrix').innerText(),/Guard FALSE/);
      await panel.locator('[data-s12-action=reset]').click();
      await page.keyboard.press('ArrowRight');
      assert.equal(await panel.locator('.s12-machine svg:visible .here text').textContent(),'Pending');
      await page.locator('#return').click();
      assert.equal(await page.locator('#develop-state-events--experiment.active .step select').inputValue(),'1');
      panel = await open(12,'develop-integration-stubs');
      await panel.evaluate(el => {while (window.p2LabStep(1)) {}});
      await shot('testing');
      assert.deepEqual(await panel.locator('.s12-lab-table tbody td:last-child').allTextContents(),['Rejected','Accepted','Accepted','Rejected']);
      panel = await open(12,'develop-maintenance-need');
      await panel.evaluate(el => {while (window.p2LabStep(1)) {}});
      assert.ok(await panel.locator('.s12-lab-fail').count());
      await shot('maintenance');
      assert.deepEqual(errors,[]);
      await page.close();
    }
  } finally {await browser.close();}
});
