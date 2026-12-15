import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
import {createRequire} from 'node:module';

export function developmentChecks(entry) {
  const runtime = process.env.AS9618_PLAYWRIGHT_MODULE;
  const options = {skip:runtime ? false : 'Set AS9618_PLAYWRIGHT_MODULE to an installed Playwright package.'};
  let browser;
  before(async () => {
    if (runtime) {
      const {chromium}=createRequire(import.meta.url)(runtime);
      browser=await chromium.launch({channel:'chrome'});
    }
  });
  after(async () => {await browser?.close();});

  async function at(width,run) {
    const page=await browser.newPage({offline:true,viewport:{width,height:width===390?844:720},reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('requestfailed',r=>errors.push(r.url()));
    page.setDefaultTimeout(3000);
    try {
      const open=async id=>{
        await page.goto(entry.href+'#'+id);
        await page.waitForFunction(id=>document.title.startsWith(window.DevelopmentSlides.find(s=>s.id===id).title+' ·'),id);
      };
      const next=()=>page.locator('#next').click();
      const rows=()=>page.locator('.frame .dv-table tbody tr').evaluateAll(elements=>
        elements.map(tr=>Array.from(tr.cells,td=>td.textContent)));
      const visible=async locator=>{
        const box=await locator.boundingBox();
        const top=await page.locator('.controls').evaluate(node=>node.getBoundingClientRect().top);
        assert.ok(box && box.y>=0 && box.y+box.height<=top+1 && box.x>=0 && box.x+box.width<=width+1,
          'Readings must fit together '+JSON.stringify(box)+' before '+top+' at '+width);
      };
      await run({page,open,next,rows,visible});
      assert.deepEqual(errors,[]);
    } finally { await page.close(); }
  }

  for (const width of [1280,390]) {
    test('Development traces and unchanged completed lanes at '+width+'px',options,async () => {
      await at(width,async ({page,open,next,rows,visible})=>{
        await open('compiler-executable');
        for (const edit of [7,4]) {
          await page.getByLabel('Value after editing').selectOption(String(edit));
          const expected=[[null,'—','—',0],[2,'—','—',0],[2,2,2,1],[2,2,2,1],[2,2,edit,2],[edit,2,edit,2],[edit,edit,edit,3]];
          for (const [index,[file,c,i,runs]] of expected.entries()) {
            if (index) await next();
            assert.deepEqual(await rows(),[
              ['Compiler',file===null?'No build yet':'Executable prints '+file,String(c),String(runs)],
              ['Interpreter','Current source',String(i),String(runs)]
            ]);
            if (index===4) {
              await visible(page.locator('.frame .dv-table'));
              for(const label of ['Interpreter','Runs']){
                const lines=await page.locator('.dv-compiler-table').getByText(label,{exact:true}).evaluate(cell=>{
                  const range=document.createRange();
                  range.selectNodeContents(cell);
                  return range.getClientRects().length;
                });
                assert.equal(lines,1,label+' should fit on one line at '+width+'px');
              }
            }
          }
        }
        await open('interpreter-loop');
        const expectedB=[
          ['Start',1,'—','—','—'],['L1',2,0,'—','—'],['L2',3,0,0,'—'],['L3 · true',4,0,0,'—'],
          ['L4',5,0,1,'—'],['L5',6,1,1,'—'],['L6',3,1,1,'—'],['L3 · true',4,1,1,'—'],
          ['L4',5,1,2,'—'],['L5',6,2,2,'—'],['L6',3,2,2,'—'],['L3 · false',7,2,2,'—'],['L7','End',2,2,2]
        ];
        const expectedA=[['Start',1,'—','—','—'],['L1',2,0,'—','—'],['L2',3,0,0,'—'],['L3 · false',7,0,0,'—'],['L7','End',0,0,0]];
        for (const amount of [2,4]) {
          await page.getByLabel('Amount added each time').selectOption(String(amount));
          for(let step=0;step<expectedB.length;step++){
            if(step) await page.keyboard.press('ArrowRight');
            const readings=await rows();
            const b=expectedB[step].map((value,j)=>(j===3||j===4)&&typeof value==='number'?String(value*amount):String(value));
            assert.deepEqual(readings.map(row=>row[2]),[...b,String(step)]);
            assert.deepEqual(readings.map(row=>row[1]),[...expectedA[Math.min(4,step)].map(String),String(Math.min(4,step))]);
            if(step===8) await visible(page.locator('.frame .dv-table'));
            if(width===1280) await visible(page.locator('.lesson'));
            const markers=await page.locator('.dv-lanes b').allTextContents();
            for(const [j,lane] of [[1,'A'],[2,'B']]) {
              const line=readings[1][j];
              assert.equal(markers.findIndex(text=>text.includes(lane))+1,line==='End'?0:Number(line));
            }
          }
        }
        await page.keyboard.press('ArrowRight');
        await page.keyboard.press('ArrowLeft');
        assert.equal((await rows())[4][2],'8');
        await page.getByRole('button',{name:'Reset',exact:true}).click();
        assert.equal(await page.getByLabel('Amount added each time').inputValue(),'2');
        assert.deepEqual((await rows())[5],['Line visits','0','0']);
        await open('assembler-mapping');
        await page.getByLabel('Literal operand').selectOption('1');
        for(let step=0;step<5;step++){
          if(step) await next();
          assert.deepEqual((await rows())[0],[String(step),step>=3?'00100001':'—',step===4?'1':'0']);
          assert.equal(await page.locator('.dv-number').textContent(),step===4?'6':'5');
        }
      });
    });
    test('Java distribution, debugger evidence and folded execution at '+width+'px',options,async () => {
      await at(width,async ({page,open,next,rows,visible})=>{
        await open('java-console');
        for(let step=0;step<10;step++){
          if(step) await next();
          const readings=await rows();
          const version=step<2?'—':step<8?'Score.class · v1':'Score.class · v2';
          assert.deepEqual(readings[0],['Installed copy',version,version]);
          assert.deepEqual(readings[1],['Host software','Compatible JVM',step>=4?'Compatible JVM':'No JVM']);
          assert.deepEqual(readings[3],['Console output',step<3?'—':step<9?'7':'9',step<5?'—':step<9?'7':'9']);
          if(step===3) await visible(page.locator('.frame .dv-table'));
        }
        await open('debugger-workbench');
        for (const qty of [3,5]){
          await page.getByLabel('Quantity').selectOption(String(qty));
          const visits=[0,0,1,1,2,3,3,0,1,1,2,3];
          const actual=['unset','unset',0,0,qty*2,qty*2,qty*2,'unset',0,0,qty*4,qty*4];
          for(let step=0;step<12;step++){
            if(step) await next();
            assert.deepEqual(await rows(),[
              ['Cost',String(actual[step])],['Qty × Price',String(qty*4)],
              ['Console output',String(step===5||step===6?qty*2:step===11?qty*4:'—')],['Lines executed',String(visits[step])]
            ]);
            assert.equal(await page.locator('.dv-paused').count(),[3,4,9,10].includes(step)?1:0);
            if(step===4) await visible(page.locator('.frame .dv-table'));
            if(width===1280) await visible(page.locator('.lesson'));
          }
        }
        await open('ide-folding');
        await page.locator('.dv-fold summary').click();
        assert.equal(await page.locator('.dv-fold pre').isVisible(),false);
        await page.getByLabel('Quantity').selectOption('3');
        await page.getByRole('button',{name:'Run program'}).click();
        assert.equal(await page.locator('.dv-console samp').textContent(),'12');
        await page.locator('.dv-fold summary').click();
        assert.equal(await page.locator('.dv-fold pre').isVisible(),true);
        assert.equal(await page.locator('.dv-console samp').textContent(),'12');
        await open('translator-errors');
        for(let step=0;step<7;step++){
          if(step) await next();
          const states=await rows();
          assert.equal(states[1][2],['Waiting','Waiting','Stopped here','Stopped here','Retry ready','Stored 1','Stored 1'][step]);
          assert.equal(states[2][2],step===6?'Stops here':'Unreached');
        }
        for(const [id,answer] of [['transfer-encoded-instruction','1100 1001'],['transfer-editor-view','both versions print 5']]){
          await open(id);
          assert.equal(await page.locator('[data-phase-current="0"]').count(),1);
          assert.equal(await page.locator('.sample').count(),0);
          if(id==='transfer-editor-view') await visible(page.locator('.dv-question-code'));
          await page.getByRole('button',{name:'Reveal marking points'}).click();
          assert.equal(await page.locator('[data-phase-current="1"]').count(),1);
          await page.getByRole('button',{name:'Show sample answer'}).click();
          assert.ok((await page.locator('.sample').textContent()).includes(answer));
        }
      });
    });
  }
}
