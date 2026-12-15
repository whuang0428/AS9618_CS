import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

export function systemsChecks(entry) {
  const runtime = process.env.AS9618_PLAYWRIGHT_MODULE;
  const options = {skip:runtime ? false : 'Set AS9618_PLAYWRIGHT_MODULE to run offline Chrome checks.'};
  let browser;
  before(async () => {
    if (runtime) browser = await createRequire(import.meta.url)(runtime).chromium.launch({channel:'chrome'});
  });
  after(async () => { await browser?.close(); });

  async function offline(viewport, inspect) {
    const page = await browser.newPage({viewport,offline:true,reducedMotion:'reduce'});
    const errors = [];
    page.on('pageerror',error=>errors.push(error.message));
    page.on('requestfailed',request=>errors.push(request.url()));
    page.setDefaultTimeout(4000);
    try {
      await inspect(page);
      assert.deepEqual(errors,[]);
    } finally {
      await page.close();
    }
  }
  async function open(page,id) {
    await page.goto(new URL('#'+id,entry).href);
    await page.waitForFunction(id=>location.hash === '#'+id &&
      document.querySelector('h1')?.textContent === window.SoftwareChapter?.slides.find(s=>s.id===id)?.title,id);
  }
  async function textAt(page,selector) {
    return (await page.locator(selector).allTextContents()).map(s=>s.trim());
  }
  async function checkFrames(page,expected,read) {
    const snapshots = [];
    for (const [i,value] of expected.entries()) {
      if (i) await page.locator('#next').click();
      assert.equal(await page.locator('.step-count').innerText(),'Step '+(i+1)+' / '+expected.length);
      assert.deepEqual(await read(),value);
      snapshots.push(await page.locator('.frame').innerHTML());
    }
    assert.equal(await page.locator('[data-action="advance"]').isDisabled(),true);
    for (let i=expected.length-2;i>=0;i--) {
      await page.keyboard.press('ArrowLeft');
      assert.equal(await page.locator('.frame').innerHTML(),snapshots[i]);
    }
    await page.locator('[data-action="advance"]').click();
    await page.locator('[data-action="reset"]').click();
    assert.equal(await page.locator('.frame').innerHTML(),snapshots[0]);
  }
  const desktop = {width:1280,height:720};
  const phone = {width:390,height:844};

  test('one standalone OS management summary covers all five demonstrations before independent work',options,async()=>{
    const concepts = [
      ['Memory management', /allocat/i, /free|release|protect|overwrit/i],
      ['Process management', /schedul|select|choos/i, /switch|resume|share|processor time|CPU time/i],
      ['File management', /director|folder|allocat/i, /locat|find|retriev|read|rename/i],
      ['Security management', /authenticat|identit|password/i, /permission|right|authoris|authoriz/i],
      ['Hardware management', /driver/i, /communicat|transfer|speed|buffer|interrupt/i]
    ];
    for (const viewport of [desktop,phone]) {
      await offline(viewport,async page=>{
        await open(page,'opening');
        await page.locator('#contents').click();
        await page.getByRole('button',{name:'Summaries only'}).click();
        await page.locator('#outline').getByRole('link',{name:'Operating system management tasks',exact:true}).click();
        assert.equal(await page.locator('#stage').getAttribute('data-slide'),'os-management-summary');
        const unit = await page.evaluate(()=>window.SoftwareChapter.slides.filter(slide=>slide.unit===1)
          .map(slide=>({id:slide.id,independent:Boolean(slide.paper || slide.task)})));
        const summaryPosition = unit.findIndex(slide=>slide.id==='os-management-summary');
        for (const id of ['os-memory','os-process','os-files','os-security','os-hardware']) {
          const position = unit.findIndex(slide=>slide.id===id);
          assert.ok(position>=0 && position<summaryPosition,id+' should precede the summary');
        }
        assert.ok(unit.findIndex(slide=>slide.independent)>summaryPosition);

        const table = page.locator('#stage').getByRole('table');
        assert.equal(await table.count(),1);
        assert.equal(await table.getByRole('rowheader').count(),concepts.length);
        for (let n=0; n<=concepts.length; ++n) {
          const rows = await table.locator('tbody tr').evaluateAll(list=>list.map(row=>row.cells[1].textContent.trim()!=='—'));
          assert.deepEqual(rows, concepts.map((_,i)=>i<n));
          if(n<concepts.length) await page.locator('[data-action="advance"]').click();
        }
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
        const visibleAboveControls = element=>{
          const rect = element.getBoundingClientRect();
          return rect.top>=0 && rect.bottom<=document.querySelector('.controls').getBoundingClientRect().top+1 &&
            rect.left>=0 && rect.right<=innerWidth+1;
        };
        if (viewport===desktop) assert.ok(await table.evaluate(visibleAboveControls),'All five tasks should fit on the projector');
        for (const [name,action,consequence] of concepts) {
          const row = table.getByRole('row').filter({has:page.getByRole('rowheader',{name,exact:true})});
          const text = await row.innerText();
          assert.match(text,action,name);
          assert.match(text,consequence,name);
          if (viewport===phone) await row.evaluate(el=>el.scrollIntoView({block:'center'}));
          assert.ok(await row.evaluate(visibleAboveControls),name+' should be readable above the slide controls');
        }
      });
    }
  });

  for (const viewport of [desktop,phone]) {
    test('HDD layouts stay together at every head position · '+viewport.width,options,async () => offline(viewport,async page=>{
      await open(page,'utility-hdd-read');
      const read = async ()=>page.locator('.sys-lane').evaluateAll(lanes=>lanes.map(lane=>[
        Number(lane.querySelector('.sys-active small').textContent),
        Number.parseInt(lane.querySelector('.sys-reading b').textContent,10),
        Number.parseInt(lane.querySelectorAll('.sys-reading span')[0].textContent,10),
        Number.parseInt(lane.querySelectorAll('.sys-reading span')[1].textContent,10)
      ]));
      const before = [[1,0,0,0],[1,1,0,1],[2,1,1,2],[3,1,2,3],[4,1,3,4],[4,2,3,5],[5,2,4,6],[6,2,5,7],[6,3,5,8]];
      const after = [[1,0,0,0],[1,1,0,1],[2,1,1,2],[2,2,1,3],[3,2,2,4],[3,3,2,5]];
      await checkFrames(page,before.map((v,i)=>[v,after[Math.min(i,5)]]),read);
      await page.locator('.sys-setting select').selectOption('5');
      await page.locator('#stage').focus();
      for (let i=1;i<=5;i++) await page.keyboard.press('ArrowRight');
      assert.deepEqual(await read(),[[5,1,4,5],[3,3,2,5]]);
      const shown = await page.locator('.sys-reading').evaluateAll(readings=>readings.map(node=>{
        const rect = node.getBoundingClientRect();
        return rect.top>=0 && rect.bottom<=document.querySelector('.controls').getBoundingClientRect().top &&
          rect.left>=0 && rect.right<=innerWidth;
      }));
      assert.deepEqual(shown,[true,true]);
      await page.locator('[data-action="reset"]').click();
      assert.equal(await page.locator('select').inputValue(),'4');
    }));
  }

  test('OS resource and security records follow every event',options,async()=>offline(desktop,async page=>{
    await open(page,'os-memory');
    await checkFrames(page,[
      ['6 / 6','None'],['4 / 6','None'],['2 / 6','None'],['2 / 6','None'],['2 / 6','Pending'],
      ['2 / 6','Denied'],['4 / 6','Denied'],['2 / 6','Denied']
    ],()=>textAt(page,'.sys-tiles dd'));
    await page.locator('select').selectOption('13');
    for (let i=0;i<5;i++) await page.locator('[data-action="advance"]').click();
    assert.deepEqual(await textAt(page,'.sys-blocks em'),['·','7','·','9','·','·']);
    assert.deepEqual(await textAt(page,'.sys-tiles dd'),['2 / 6','Allowed']);

    await open(page,'os-process');
    await checkFrames(page,[
      ['Ready','Ready','Idle'],['Running','Ready','Editor'],['Waiting','Ready','OS'],['Waiting','Running','Player'],
      ['Ready','Running','Player'],['Ready','Ready','OS'],['Running','Ready','Editor']
    ],async()=>[...await textAt(page,'.sys-table tbody tr td:first-of-type'),...await textAt(page,'.sys-tiles dd')]);

    await open(page,'os-security');
    await checkFrames(page,[
      ['Signed out','Signed out','No request','No request','C','C','—','—'],
      ['Identity checked','Identity checked','No request','No request','C','C','—','—'],
      ['Signed in','Signed in','Write D requested','Write D requested','C','C','—','—'],
      ['Signed in','Signed in','Allowed','Denied','C','C','—','—'],
      ['Signed in','Signed in','Result returned','Result returned','D','C','—','—'],
      ['Signed in','Signed in','Event logged','Event logged','D','C','Editor · write · allowed','Visitor · write · denied']
    ],()=>textAt(page,'.sys-table tbody tr:not(:first-child) td'));
  }));

  for (const viewport of [desktop,phone]) {
    test(viewport.width+'px: directory, block allocation, RAM and print jobs follow every event',options,async()=>offline(viewport,async page=>{
      const checkDiagram = async () => {
        assert.ok(await page.locator('.frame figure').evaluate(figure=>{
          const rect = figure.getBoundingClientRect();
          return rect.top>=0 && rect.bottom<=document.querySelector('.controls').getBoundingClientRect().top &&
            rect.left>=0 && rect.right<=innerWidth && figure.scrollWidth<=figure.clientWidth+1;
        }));
      };
      await open(page,'os-files');
      await checkFrames(page,[
        ['—','—','Free','—','—','None'],['note.txt','—','Free','—','—','Closed'],['note.txt','—','Free','—','—','Open'],
        ['note.txt','3','Used','BLUE','—','Open'],['note.txt','3','Used','BLUE','—','Closed'],
        ['flag.txt','3','Used','BLUE','—','Closed'],['flag.txt','3','Used','BLUE','—','Open'],
        ['flag.txt','3','Used','BLUE','BLUE','Open'],['flag.txt','3','Used','BLUE','BLUE','Closed'],['—','—','Free','—','BLUE','None']
      ],async()=>{
        await checkDiagram();
        return textAt(page,'.sys-directory tbody :is(th,td), .sys-block3 :is(small,samp), .sys-chip samp, .sys-file-access');
      });

      await open(page,'os-hardware');
      await checkFrames(page,[
        ['','—','','Idle','','0','—'],['A','—','','Idle','','0','—'],['AB','—','','Idle','','0','—'],
        ['B','A','','Ready for A','','0','—'],['B','—','A','Printing A','','0','—'],
        ['B','—','','A complete','A','1','A complete'],['','B','','Ready for B','A','1','Handled A'],
        ['','—','B','Printing B','A','1','—'],['','—','','B complete','AB','2','B complete']
      ],async()=>{
        await checkDiagram();
        const letters = async selector => (await textAt(page,selector+' svg text')).join('');
        const [buffer,status,count,interrupt] = await textAt(page,'.sys-print-jobs :is(samp,b)');
        return [await letters('.sys-print-jobs ol'),buffer,await letters('.sys-device'),status,await letters('.sys-tray'),count,interrupt];
      });
    }));
  }

  for (const viewport of [desktop,phone]) {
    test(viewport.width+'px: utility records and byte counts follow every operation',options,async()=>offline(viewport,async page=>{
      const records = () => textAt(page,'.sys-utility tbody :is(th,td), .sys-totals b');
      const disk = async () => [(await textAt(page,'.sys-blocks b')).join(' '),...await records()];
      await open(page,'utility-format');
      const plain = '· · · · · ·', stored = '· A · · B ·';
      await checkFrames(page,[
        [plain,'None','—','—','None','—',''],[plain,'Empty','—','—','All free','—',''],
        [stored,'bird.img','Block 2','Block 5','2 and 5 used','—',''],
        [stored,'bird.img','Block 2','Block 5','2 and 5 used','File open',''],
        [stored,'bird.img','Block 2','Block 5','2 and 5 used','Part A','2'],
        [stored,'bird.img','Block 2','Block 5','2 and 5 used','Part A + B','5']
      ],async()=>[...await disk(),(await textAt(page,'.sys-active small')).join('')]);

      await open(page,'utility-defragment');
      await checkFrames(page,[
        ['A1 · B1 A2 · A3','Block','1','4','6','3','0','2 / 6'],
        ['A1 A2 B1 · · A3','Block','1','2','6','3','1','2 / 6'],
        ['A1 A2 · B1 · A3','Block','1','2','6','4','2','2 / 6'],
        ['A1 A2 A3 B1 · ·','Block','1','2','3','4','3','2 / 6']
      ],disk);

      await open(page,'utility-virus');
      await checkFrames(page,[
        ['K','M','—','0','Not checked','Held for scanning'],
        ['K','M','—','M','M','—','0','Not checked','Held for scanning'],
        ['K','M','—','M','M','—','0','Reading file','Held for scanning'],
        ['K','M','No','M','M','Yes','1','Match','Held for scanning'],
        ['K','M','No','M','M','Yes','1','Match','Quarantined']
      ],records);
      await page.locator('select').selectOption('Z');
      for (let i=0;i<4;i++) await page.locator('[data-action="advance"]').click();
      assert.deepEqual(await records(),['K','Z','No','M','Z','No','1','No match','Released by this check']);

      await open(page,'utility-compress');
      await checkFrames(page,[
        ['XXXYYYYY','8','—','0','—','0'],['XXXYYYYY','8','3X','2','—','0'],
        ['XXXYYYYY','8','3X5Y','4','—','0'],['XXXYYYYY','8','3X5Y','4','XXX','3'],
        ['XXXYYYYY','8','3X5Y','4','XXXYYYYY','8']
      ],()=>textAt(page,'.sys-bytes tbody td'));
    }));
  }

  test('Backup schedules capture the right versions',options,async()=>offline(desktop,async page=>{
    await open(page,'utility-backup');
    await checkFrames(page,[
      ['V1','V1','None','None','None','None'],['V1','V1','V1','V1','None','None'],
      ['V2','V2','V1','V1','None','None'],['V2','V2','V1','V2','None','None'],
      ['Lost','Lost','V1','V2','None','None'],['Lost','Lost','V1','V2','V1','V2']
    ],()=>textAt(page,'.sys-table tbody td'));
    await page.locator('select').selectOption('09:22');
    for (let i=0;i<5;i++) await page.locator('[data-action="advance"]').click();
    assert.deepEqual(await textAt(page,'.sys-table tbody td'),['Lost','Lost','V1','V1','V1','V1']);
  }));
}
