import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import test from 'node:test';

export function deviceChecks(entry) {
  const modulePath = process.env.AS9618_PLAYWRIGHT_MODULE;
  const options = {skip: modulePath ? false : 'Set AS9618_PLAYWRIGHT_MODULE to the installed Playwright package.'};

  for (const viewport of [{width:1280,height:720},{width:390,height:844}]) {
    test('device cutaways, saved files and reversible paths at ' + viewport.width + 'px', options, async () => {
      const {chromium}=createRequire(import.meta.url)(modulePath);
      const browser=await chromium.launch({channel:'chrome'});
      try {
        const page=await browser.newPage({viewport,offline:true,reducedMotion:'reduce'});
        const errors=[];
        page.on('pageerror',error=>errors.push(error.message));
        page.on('requestfailed',request=>errors.push(request.url()));
        page.setDefaultTimeout(3500);
        const go=id=>page.goto(entry+'#'+id);
        const next=()=>page.keyboard.press('ArrowRight');
        const back=()=>page.keyboard.press('ArrowLeft');
        const reset=()=>page.locator('[data-action="reset"]').click();
        const drawing=page.locator('.dc-sheet:visible');
        const read=async()=>(await drawing.locator('text').allTextContents()).join('\n');
        const host=page.locator('[data-dc-state]');

        async function geometry() {
          assert.equal(await drawing.count(),1);
          const box=await drawing.boundingBox();
          assert.ok(box.x>=-1 && box.x+box.width<=viewport.width+1,'Drawing fits the page');
          if (viewport.width===1280) {
            const slide=await page.locator('#stage article').boundingBox();
            const controls=await page.locator('footer.controls').boundingBox();
            assert.ok(slide.y+slide.height<=controls.y+2,'Projection leaves the navigation visible');
          }
          const clipping=await drawing.evaluate(svg=>{
            const area=svg.getBoundingClientRect();
            return [...svg.querySelectorAll('text')].filter(label=>{
              const b=label.getBoundingClientRect();
              return b.left<area.left-1 || b.right>area.right+1 || b.top<area.top-1 || b.bottom>area.bottom+1;
            }).map(label=>label.textContent);
          });
          assert.deepEqual(clipping,[],'Every diagram label stays inside the drawing');
          const overlaps=await drawing.evaluate(svg=>{
            const labels=[...svg.querySelectorAll('text')].filter(el=>el.textContent);
            const hits=[];
            labels.forEach((label,i)=>{
              const a=label.getBoundingClientRect();
              for(const other of labels.slice(i+1)){
                const b=other.getBoundingClientRect();
                const width=Math.min(a.right,b.right)-Math.max(a.left,b.left);
                const height=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
                if(width>3 && height>2) hits.push(label.textContent+' / '+other.textContent);
              }
            });
            return hits;
          });
          assert.deepEqual(overlaps,[],'Diagram labels remain distinct');
        }

        await go('why-hardware');
        const card=drawing.locator('[data-dc-part="removable-card"]');
        const recorderCase=drawing.locator('.dc-recorder-shell');
        const initialCard=await card.boundingBox();
        const sequence=['Inspect the recorder','Enter 12 on the keypad','Display the working count','Save the count',
          'Add one bird without saving','Copy the saved file','Remove the card and switch off'];
        for (let i=0;i<sequence.length;i++) {
          assert.equal(await host.getAttribute('data-dc-state'),sequence[i]);
          await geometry();
          if (i===4) {
            assert.match(await read(),/13 birds/);
            assert.deepEqual(await drawing.locator('.dc-readout').allTextContents(),['12','—']);
          }
          if (i<sequence.length-1) await next();
        }
        assert.match(await read(),/Lost/);
        assert.match(await read(),/Card removed/);
        const removed=await card.boundingBox(), enclosure=await recorderCase.boundingBox();
        assert.ok(removed.y>=enclosure.y+enclosure.height || removed.x>=enclosure.x+enclosure.width,
          'The removed card lies physically outside the recorder');
        assert.ok(initialCard.x<enclosure.x+enclosure.width && initialCard.y<enclosure.y+enclosure.height);
        assert.deepEqual(await drawing.locator('.dc-readout').allTextContents(),['12','12']);
        await back(); assert.match(await read(),/13 birds/);
        await reset(); assert.match(await read(),/Ready/);

        await go('embedded-system');
        for (const [i,count,command] of [[0,'Waiting','0'],[1,'Read key','0'],[2,'20 s','1'],[3,'10 s','1'],[4,'0 s','0']]) {
          assert.equal(await drawing.locator('.dc-chip-value').textContent(),count);
          assert.equal(await drawing.locator('.dc-lamp-on').count(),Number(command));
          assert.match(await read(),new RegExp('OUT '+command));
          await geometry();
          if (i<4) await next();
        }
        await back(); assert.equal(await drawing.locator('.dc-lamp-on').count(),1);
        await reset(); assert.equal(await drawing.locator('.dc-chip-value').textContent(),'Waiting');

        await go('ram-rom'); await geometry(); await next(); await geometry(); await next(); await geometry();
        const toolbar=page.locator('[data-dc-camera]');
        assert.match(await toolbar.innerText(),/Next step: cut power/);
        assert.match(await read(),/Photo B/);
        assert.match(await read(),/Card · A$/m);
        await next(); assert.match(await read(),/power OFF/);
        assert.match(await read(),/Empty/); assert.match(await read(),/Card · A$/m);
        await next(); await next(); assert.match(await read(),/power ON/);
        const photos=drawing.locator('[data-dc-part="display"] .dc-photo');
        assert.equal(await photos.count(),1);
        await back(); await back(); await back();
        await toolbar.locator('[data-dc-choice="save"]').click();
        assert.match(await read(),/Photo B/); assert.match(await read(),/Card · A \+ B/); await geometry();
        await next(); assert.match(await read(),/power OFF/); assert.match(await read(),/Empty/);
        assert.match(await read(),/Card · A \+ B/); await geometry();
        await next(); assert.match(await read(),/power ON/); assert.match(await read(),/START/);
        assert.match(await read(),/Card · A \+ B/); await geometry();
        assert.equal(await photos.count(),2);
        await next(); assert.notEqual(new URL(page.url()).hash,'#ram-rom');
        await back(); assert.equal(new URL(page.url()).hash,'#ram-rom');
        assert.equal(await photos.count(),2,'Returning to the gallery preserves the preceding save');
        await back(); await back(); await back(); assert.match(await toolbar.innerText(),/Next step: save photo B/);
        await toolbar.locator('[data-dc-choice="cut"]').click(); assert.match(await read(),/power OFF/);
        assert.match(await read(),/Card · A$/m);
        await reset(); await next(); await next();
        assert.match(await toolbar.innerText(),/Next step: cut power/);
        assert.deepEqual(errors,[]);
      } finally {
        await browser.close();
      }
    });
  }
}
