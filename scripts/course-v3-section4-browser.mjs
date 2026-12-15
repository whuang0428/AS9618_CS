import assert from 'node:assert/strict';
import { test, before, after } from 'node:test';
import { cp, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

export function presentationChecks(chapter) {
  const local = fileURLToPath(new URL('.', chapter));
  const runtime = process.env.AS9618_PLAYWRIGHT_MODULE;
  const options = {skip:runtime ? false : 'Set AS9618_PLAYWRIGHT_MODULE to the installed Playwright package.'};
  let directory, entry, browser;

  before(async () => {
    if (!runtime) return;
    directory = await mkdtemp(path.join(tmpdir(),'9618-processor-preview-'));
    await cp(local, directory, {recursive:true, filter:p=>!p.endsWith('/tests')&&!p.endsWith('.md')});
    entry = pathToFileURL(path.join(directory,'index.html')).href;
    const {chromium} = createRequire(import.meta.url)(runtime);
    browser = await chromium.launch({channel:'chrome'});
  });
  after(async () => {
    await browser?.close();
    if (directory) await rm(directory,{recursive:true,force:true});
  });

  async function offline(viewport, run) {
    const page=await browser.newPage({viewport,offline:true,reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('requestfailed',r=>errors.push(r.url()+' '+r.failure()?.errorText));
    page.on('request',r=>{if(!r.url().startsWith(new URL('.',entry).href)) errors.push(r.url());});
    page.setDefaultTimeout(4000);
    try {
      await page.goto(entry+'#opening');
      assert.ok(await page.evaluate(()=>!!window.ProcessorChapter),errors.join('\n'));
      await run(page);
      assert.deepEqual(errors,[]);
    } finally { await page.close(); }
  }
  async function original(page) {
    await page.locator('[data-original]').click();
    const sizes=await page.locator('#source[open] img').evaluateAll(async sheets=>{
      await Promise.all(sheets.map(img=>img.decode()));return sheets.map(img=>img.naturalWidth);
    });
    assert.ok(sizes.length && sizes.every(n=>n>0));
    await page.keyboard.press('Escape');
  }
  async function layout(page, key, wide, issues) {
    const measure = await page.evaluate(async ()=>{
      await Promise.all([...document.querySelectorAll('#stage img')].map(i=>i.decode()));
      const lesson=document.querySelector('#stage article').getBoundingClientRect();
      return [document.documentElement.scrollWidth-innerWidth,lesson.bottom-document.querySelector('.controls').getBoundingClientRect().top];
    });
    if(measure[0]>1 || (wide && measure[1]>2)) issues.add(key+' '+measure.join('/'));
  }
  // Run the controls in the copied page. A different input can change the length of a loop.
  async function replay(page, id) {
    const problem=await page.evaluate(()=>{
      const get=selector=>document.querySelector(selector);
      const fields=()=>[...document.querySelectorAll('#stage select')];
      const button=action=>get('[data-action="'+action+'"]');
      const snapshot=()=>get('.frame').innerHTML;
      const defaults=()=>JSON.stringify([fields().map(el=>el.value),snapshot()]);
      const initial=defaults();
      // Reset starts a fresh run at 0. Sequential entry retains the preceding fetch.
      const expectedReset=location.hash==='#execute-cycle' ?
        initial.replace('Continue from address 0','Replay from address 0') : initial;
      const variants=fields().reduce((rows,select)=>rows.flatMap(row=>
        [...select.options].map(option=>[...row,option.value])),[[]]);
      const comparisons=[
        '.pf-pixels','.pf-schedule','.pf-bus','.pf-address','.pf-requests','.pf-clock',
        '.ar-bus-pair','.ar-program-pair','.ar-priorities table','.ar-context',
        '.asm-runs table','.asm-fields table','.asm-subtract','.asm-lookup','.asm-operands',
        '.bit-compare table','.operand-pair','.cover-open','.cover-closed'
      ].join(',');
      for(const values of variants){
        values.forEach((value,i)=>{
          const select=fields()[i];
          select.value=value;
          select.dispatchEvent(new Event('change',{bubbles:true}));
        });
        const frames=[];
        for(let i=0;;i++){
          const position=values.join(',')+' step '+(i+1);
          const rendered=snapshot();
          if(!rendered || rendered===frames.at(-1)) return position+' missing change';
          if(!get('.step-count').textContent.startsWith('Step '+(i+1)+' / ')) return position+' incorrect counter';
          if(i>=100) return position+' did not stop';
          frames.push(rendered);
          const top=get('header').getBoundingClientRect().bottom;
          const bottom=get('.controls').getBoundingClientRect().top;
          if(document.documentElement.scrollWidth>innerWidth+1) return position+' horizontal overflow';
          if(innerWidth===1280 && get('#stage article').getBoundingClientRect().bottom>bottom+2) return position+' below controls';
          for(const node of document.querySelectorAll(comparisons)){
            const r=node.getBoundingClientRect();
            if(!r.width || !r.height || r.left<0 || r.right>innerWidth || r.top<top-1 || r.bottom>bottom+1)
              return position+' comparison not visible: '+node.className;
          }
          if(button('advance').disabled) break;
          button('advance').click();
        }
        for(let i=frames.length-2;i>=0;i--){
          button('previous').click();
          if(snapshot()!==frames[i]) return values+' back to step '+(i+1);
        }
        button('advance').click();
        button('reset').click();
        if(defaults()!==expectedReset) return values+' reset';
      }
      return null;
    });
    assert.equal(problem,null,id+' '+problem);
  }
  async function walk(page, wide, keyboard) {
    const slides=await page.evaluate(()=>window.ProcessorChapter.slides.map(s=>({id:s.id,title:s.title,paper:s.paper,
      task:!!s.task,summary:!!(s.summary||s.id.endsWith('-summary'))})));
    assert.equal(slides.length,new Set(slides.map(s=>s.id)).size);
    assert.deepEqual(slides.filter(s=>s.paper).map(s=>s.paper).sort(),await page.evaluate(()=>Object.keys(window.ProcessorPapers).sort()));
    const issues=new Set();
    for (const slide of slides) {
      assert.equal(await page.locator('#stage h1').innerText().then(s=>s.replace(/\s+/g,' ').trim()),slide.title,slide.id);
      if(slide.paper||slide.task){
        assert.equal(await page.locator('[data-phase-current="0"]').count(),1,slide.id);
        assert.equal(await page.locator('.sample,.question-box li').count(),0);
        if(!keyboard){
          if(slide.paper) await original(page);
          await page.locator('[data-phase="1"]').click();
          assert.ok(await page.locator('.question-box li').count());
          await layout(page,slide.id+'/marking',wide,issues);
          if(slide.paper) await original(page);
          await page.locator('[data-phase="2"]').click();
          assert.ok((await page.locator('.sample').innerText()).trim());
          await layout(page,slide.id+'/answer',wide,issues);
          await page.locator('[data-phase="0"]').click();
        }
      }
      const count=await page.locator('.step-count').allTextContents();
      const steps=count.length ? Number(count[0].split('/')[1].trim()) : 1;
      if(count.length && !keyboard) await replay(page,slide.id);
      for(let i=1;i<=steps;i++){
        if(count.length) assert.equal(await page.locator('.step-count').innerText(),'Step '+i+' / '+steps,slide.id);
        await layout(page,slide.id+'/'+i,wide,issues);
        if(keyboard) await page.keyboard.press('ArrowRight'); else await page.locator('#next').click();
      }
    }
    assert.ok(await page.locator('#outline').evaluate(el=>el.open));
    await page.locator('#summary-filter').click();
    assert.deepEqual(await page.locator('#outline-list a:visible').allTextContents(),slides.filter(s=>s.summary).map(s=>s.title));
    assert.deepEqual([...issues],[]);
  }
  test('projected offline copy: all steps, questions, official extracts and teacher reveals',options,()=>offline({width:1280,height:720},page=>walk(page,true,false)));
  test('projected offline copy: keyboard from cover to contents and summary filter',options,()=>offline({width:1280,height:720},page=>walk(page,true,true)));
  test('narrow offline copy: every step, question and marking phase',options,()=>offline({width:390,height:844},page=>walk(page,false,false)));

  for(const viewport of [{width:1280,height:720},{width:390,height:844}]){
    test('local hardware photos enlarge with source credits at '+viewport.width,options,()=>offline(viewport,async page=>{
      for(const [id,count] of [['opening',1],['eniac',1],['usb-connection',1],['hdmi-connection',2],['vga-connection',1],['ports-summary',3]]) {
        await page.goto(entry+'#'+id);
        const originals=page.locator('#stage .ar-zoom');
        assert.equal(await originals.count(),count,id);
        for(let n=0;n<count;n++) {
          const photo=originals.nth(n);
          await photo.click();
          const expanded=page.locator('#source[open] img');
          await expanded.evaluate(img=>img.decode());
          assert.equal(await expanded.getAttribute('src'),await photo.getAttribute('href'));
          assert.ok(await page.locator('#source .ar-credit a').count());
          await page.locator('#photo-size').click();
          assert.equal(await expanded.evaluate(img=>img.offsetWidth),await expanded.evaluate(img=>img.naturalWidth));
          await page.keyboard.press('Escape');
        }
      }
    }));

    test('side-by-side performance comparisons at every instruction, transfer and cycle at '+viewport.width,options,()=>offline(viewport,async page=>{
      const go=id=>page.goto(entry+'#'+id);
      const next=()=>page.locator('#next').click();
      const read=selector=>page.locator(selector).allTextContents();
      const visible=async (selector,count)=>{
        const rows=await page.locator(selector).evaluateAll(nodes=>{
          const top=document.querySelector('header').getBoundingClientRect().bottom;
          const bottom=document.querySelector('.controls').getBoundingClientRect().top;
          return nodes.map(node=>{
            const r=node.getBoundingClientRect();
            return r.height>0 && r.width>0 && r.left>=0 && r.right<=innerWidth && r.top>=top && r.bottom<=bottom;
          });
        });
        assert.deepEqual(rows,Array(count).fill(true),selector);
      };
      await go('processor-type');
      assert.equal(await page.locator('#stage select').count(),0);
      const scalar=['10 20 30 40','15 20 30 40','15 25 30 40','15 25 35 40','15 25 35 45'];
      for(let i=0;i<=4;i++){
        if(i) await page.keyboard.press('ArrowRight');
        await visible('.pf-pixels[data-width]',2);
        assert.deepEqual(await read('.pf-total b'),[String(i),i?'1':'0']);
        assert.equal((await read('[data-width="1"] .pf-pixel b')).join(' '),scalar[i]);
        assert.equal((await read('[data-width="4"] .pf-pixel b')).join(' '),scalar[i?4:0]);
        assert.deepEqual(await read('.pf-current b'),[[],['15','15','25','35','45'],['25'],['35'],['45']][i]);
      }
      await next(); await page.locator('#prev').click();
      for(let i=4;i>=0;i--) {
        assert.equal((await read('[data-width="1"] .pf-pixel b')).join(' '),scalar[i]);
        if(i) await page.keyboard.press('ArrowLeft');
      }
      await go('processor-cores');
      for(const elapsed of [0,20,40,60,64,80,100]){
        if(elapsed) await next();
        await visible('.pf-track',5);
        const widths=await page.locator('.pf-track').evaluateAll(nodes=>nodes.map(row=>
          [...row.children].reduce((sum,part)=>sum+parseFloat(part.style.width),0)));
        const parallel=Math.min(64,elapsed);
        assert.deepEqual(widths,[elapsed,parallel,parallel,elapsed,elapsed]);
      }
      await go('bus-width');
      for(let i=0;i<=8;i++){
        if(i) await next();
        await visible('.pf-bus',2);
        for(const width of [32,64]){
          const count=Math.min(i,256/width);
          const row=page.locator('[data-bus="'+width+'"]');
          assert.equal(await row.locator('.pf-new,.pf-sent').count(),count*width/32);
          assert.equal(await row.locator('span b').innerText(),count+(count===1?' transfer':' transfers'));
          assert.ok((await row.innerText()).includes('· '+count*width+' bits'));
        }
      }
      await go('address-bus-width');
      for(const pair of [['????????','?????????'],['00000000','000000000'],['11111111','011111111'],['11111111','111111111']]){
        if(pair[0][0]!=='?') await next();
        await visible('.pf-address',2);
        assert.deepEqual(await read('.pf-address div'),pair);
      }
      await go('clock-speed');
      for(let i=0;i<=6;i++){
        if(i) await next();
        await visible('.pf-clock[data-ghz]',2);
        assert.deepEqual(await read('.pf-clock strong'),[i+' ns',i/2+' ns']);
        for(const ghz of [1,2]) assert.equal(await page.locator('[data-ghz="'+ghz+'"] .pf-ticked').count(),i);
      }
      await go('cache-memory');
      const stream=page.locator('select[name="stream"]');
      for(const [input,expected] of [
        ['AABA',[['A','A—',1,1],['A','A—',1,1],['B','AB',2,2],['A','AB',3,2]]],
        ['ABCD',[['A','A—',1,1],['B','AB',2,2],['C','BC',3,3],['D','CD',4,4]]]
      ]){
        if(input!=='AABA') await stream.selectOption(input);
        assert.deepEqual(await read('.pf-requests strong'),['0','0']);
        for(const [small,large,a,b] of expected){
          await next();
          await visible('.pf-requests[data-slots]',2);
          assert.deepEqual(await read('.pf-slots'),[small,large]);
          assert.deepEqual(await read('.pf-requests strong'),[String(a),String(b)]);
        }
      }
      await page.locator('[data-action="reset"]').click();
      assert.equal(await stream.inputValue(),'AABA');
      assert.deepEqual(await read('.pf-slots'),['—','——']);
    }));

    test('repeatable changes to bit routes and device outputs at '+viewport.width,options,()=>offline(viewport,async page=>{
      const go=id=>page.goto(entry+'#'+id);
      const next=()=>page.locator('#next').click();
      const back=()=>page.locator('#prev').click();
      const reset=()=>page.locator('[data-action="reset"]').click();
      const choose=(name,value)=>page.locator('[data-bit-setting="'+name+'"]').selectOption(String(value));
      const frame=()=>page.locator('.frame').innerText();
      await go('arithmetic-shifts');
      await choose('count',2); await next(); await next();
      const readings=()=>page.locator('.bit-shift .bit-table tbody td').allTextContents();
      assert.deepEqual(await readings(),['Value','-105','-53','-27']);
      await back(); assert.deepEqual(await readings(),['Value','-105','-53','?']);
      await choose('direction','left'); assert.match(await frame(),/Predict/);
      await next(); assert.match(await frame(),/Overflow/);
      await reset(); assert.equal(await page.locator('[data-bit-setting="direction"]').inputValue(),'right');
      await go('cyclic-shifts'); await next();
      assert.match(await page.locator('.bit-routing').getAttribute('aria-label'),/Result 00101101/);
      await go('shift-comparison'); await next();
      const result=()=>page.locator('.bit-compare tr td:nth-child(3)').allTextContents();
      assert.deepEqual(await page.locator('.bit-compare tr td:nth-child(2)').allTextContents(),
        ['00101100','01001011','00101100','11001011','00101101','01001011']);
      assert.deepEqual(await result(),Array(6).fill('????????'));
      await next();
      assert.deepEqual(await result(),['01011000','00100101','01011000','11100101','01011010','10100101']);
      await go('build-mask'); await next(); await next(); await next();
      assert.deepEqual(await result(),['10101001','10100001','10101001','00000000']);
      await go('device-lights'); await choose('control','toggle');
      const checkLights=async (acc,port,bus,desk)=>{
        const bits=async name=>(await page.locator('[data-byte="'+name+'"] text').allTextContents()).join('');
        assert.equal(await bits('acc'),acc);
        assert.equal(await bits('port'),port);
        assert.equal(await page.locator('.lamp-scenes [data-bus]').getAttribute('data-bus'),bus);
        assert.equal(await page.locator('[data-pin="1"] .lamp-state').textContent(),desk);
        assert.equal(await page.locator('[data-pin="0"] .lamp-state').textContent(),'ON');
      };
      const one='00000001',three='00000011';
      await next(); await checkLights(one,one,'READ','OFF');
      await next(); await checkLights(three,one,'Idle','OFF');
      await next(); await checkLights(three,three,'WRITE','ON');
      await next(); await next(); await checkLights(one,three,'Idle','ON');
      await next(); await checkLights(one,one,'WRITE','OFF');
      await next(); await next(); await back(); await checkLights(one,one,'Idle','OFF');
      await back(); await back(); await checkLights(one,three,'Idle','ON');
      await reset(); await checkLights('————————',one,'Idle','OFF');
      await go('interlock'); for(let i=0;i<7;i++) await next();
      const open=await page.locator('.cover-open').textContent(),closed=await page.locator('.cover-closed').textContent();
      assert.match(open,/00010001/); assert.match(open,/Heater OFF/);
      assert.match(closed,/00001001/); assert.match(closed,/Heater ON/); assert.match(closed,/Finished/);
      await go('bit-operands'); await next(); await next();
      const both=(await frame()).replace(/\s/g,'');
      assert.match(both,/ACCout01011010/); assert.match(both,/ACCout10100101/);
      await go('pump-status'); await page.locator('[data-phase="1"]').click(); await page.locator('[data-phase="2"]').click();
      await back(); await next(); assert.equal(await page.locator('[data-phase-current="0"]').count(),1);
    }));
  }

  for (const viewport of [{width:1280,height:720},{width:390,height:844}]) {
    test('register transfers, interrupt context, forward labels and variable trace length at '+viewport.width,options,()=>offline(viewport,async page=>{
      const go=id=>page.goto(entry+'#'+id);
      const next=()=>page.locator('#next').click();
      const back=()=>page.locator('#prev').click();
      const frame=()=>page.locator('.frame').innerText();
      async function finish() {
        const button=page.locator('[data-action="advance"]');
        while(await button.isEnabled()) await button.click();
      }
      await go('fetch-cycle'); await page.locator('select[name="start"]').selectOption('1');
      await next(); await next(); assert.match(await frame(),/PC ← \[PC\] \+ 1/);
      await next(); assert.match(await frame(),/MDR ← \[\[MAR\]\]/);
      await back(); assert.match(await frame(),/PC ← \[PC\] \+ 1/);
      const read=selector=>page.locator(selector).allTextContents();
      await go('system-buses');
      for(let i=0;i<3;i++) await next();
      assert.deepEqual(await read('.ar-lane:nth-child(2).ar-live b'),['READ','WRITE']);
      assert.deepEqual(await read('[data-access="write"] .ar-bus-store b'),['24','0']);
      await next();
      assert.deepEqual(await read('.ar-lane:nth-child(3).ar-live b'),['24','42']);
      assert.deepEqual(await page.locator('.ar-lane:nth-child(3).ar-live i').evaluateAll(a=>a.map(x=>x.className)),['in','out']);
      assert.deepEqual(await read('[data-access="write"] .ar-bus-store b'),['24','42']);
      await go('peripheral-transfer');
      for(let i=0;i<3;i++) await next();
      assert.match(await page.locator('.ar-smallcpu h3').innerText(),/MDR 65/);
      assert.deepEqual(await read('.ar-cable .ar-live b'),['40','READ','65']);
      assert.equal(await page.locator('.ar-cable .ar-live .in').count(),1);
      for(let i=4;i<7;i++){
        assert.deepEqual(await read('.ar-cells span'),['—']);
        await next();
      }
      assert.deepEqual(await read('.ar-cells span'),['65']);
      assert.deepEqual(await read('.ar-cable .ar-live b'),['80','WRITE','65']);
      assert.equal(await page.locator('.ar-cable .ar-live .out').count(),3);
      await go('execute-cycle');
      for(let i=1;i<=30;i++){
        if(i>1) await next();
        const registers=await page.locator('.ar-chip g').evaluateAll(a=>Object.fromEntries(a.map(g=>[...g.querySelectorAll('text')].map(t=>t.textContent))));
        if(i===2) assert.equal(registers.MAR,'4');
        if(i===3) assert.equal(registers.MDR,'18');
        if(i===4) assert.equal(registers.ACC,'18');
        if(i===13) assert.equal(registers.ACC,'42');
        if(i===20) assert.equal(registers.MAR,'6');
        if(i===21) assert.equal(registers.MDR,'42');
        assert.equal(await page.locator('.ar-store tbody tr:last-child td:last-child').innerText(),i<22?'0':'42','store at frame '+i);
      }
      assert.ok(await page.locator('[data-action="advance"]').isDisabled());
      await go('interrupt-priority'); await next(); await next();
      assert.deepEqual(await read('.ar-priorities tbody td:last-child'),['Alarm','Disk','Main task','Alarm']);
      await go('interrupt-context');
      for(let i=0;i<6;i++) await next();
      assert.deepEqual(await read('.ar-context dd'),['200','42','0','2','42','0']);
      await next(); assert.deepEqual(await read('.ar-context dd'),['201','0','1','2','42','0']);
      await next(); assert.deepEqual(await read('.ar-context:first-child dd'),['2','42','0']);
      await finish(); assert.match(await frame(),/stores 42 at location 6/i);
      await go('two-pass-assembler'); await page.getByLabel('First address').selectOption('10');
      await finish(); const first=await page.locator('.asm-listing table').first().locator('tbody tr').first().innerText();
      assert.match(first,/00000001 00001110/); assert.match(await frame(),/FIRST\s+14/);
      await go('immediate-direct');
      await page.getByLabel('Operand pair').selectOption('3');
      await next(); await next();
      const addressingRow=i=>page.locator('.asm-split table').first().locator('tbody tr').nth(i).locator('th,td').allTextContents();
      assert.deepEqual(await addressingRow(2),['Data read','None','24']);
      assert.deepEqual(await addressingRow(3),['ACC','—','—']);
      await next(); assert.deepEqual(await addressingRow(3),['ACC','18','24']);
      await go('indirect-compare'); await next(); await next();
      const runs=selector=>read('.asm-runs tbody tr:'+selector+' > *');
      assert.deepEqual(await runs('first-child'),['Just done','M[340] = 341','M[340] = 341']);
      await next();
      assert.deepEqual(await runs('first-child'),['Just done','M[341] = 65','M[341] = 65']);
      assert.deepEqual(await runs('nth-child(3)'),['Equal?','—','—']);
      await next(); assert.deepEqual(await runs('nth-child(3)'),['Equal?','Yes','No']);
      await next(); assert.deepEqual(await runs('last-child'),['Next PC','183','186']);
      await go('indexed-register-flow');
      const cpu=()=>page.locator('.ar-chip [data-part]').evaluateAll(nodes=>Object.fromEntries(
        nodes.map(g=>[g.dataset.part,g.querySelector('.ar-value').textContent])));
      for(let i=1;i<=15;i++) {
        if(i>1) await next();
        const {PC,MAR,MDR,CIR,IX,ACC,SR,ALU}=await cpu();
        assert.deepEqual([PC,MAR,MDR,CIR,IX,ACC,SR],[
          i<3?'0':i<11?'1':'2',i<2?'—':i<7?'0':i<10?'6':'1',i<4?'—':i<8?'LDX 4':i<12?'42':'CMP #42',
          i<5?'—':i<13?'LDX 4':'CMP #42','2',i<9?'0':'42',i===15?'Z = 1':'Z = 0'
        ],'registers at step '+i);
        if(i===7 || i===15){
          assert.equal(ALU,i===7?'4 + 2':'42 − 42');
          assert.deepEqual(await page.locator('.ar-wire').evaluateAll(paths=>paths.map(p=>p.dataset.link).sort()),
            i===7?['aluMar','cirAlu','ixAlu']:['accAlu','aluSr','cirAlu']);
        }
        if([4,8,12].includes(i))assert.deepEqual(await read('.ar-lane.ar-live b'),[MAR,'READ',MDR]);
      }
      await go('indexed-search'); await finish();
      const full=await page.locator('.step-count').innerText(); assert.deepEqual(await read('.asm-state > table:first-of-type tbody td:last-child'),['K']);
      assert.deepEqual(await read('.asm-lines tbody tr:nth-child(4) td:nth-child(3)'),['4, 9']);
      await page.getByLabel('Keyboard input').selectOption('I');
      assert.match(await page.locator('.step-count').innerText(),/^Step 1 \/ /);
      await finish(); assert.notEqual(await page.locator('.step-count').innerText(),full);
      assert.deepEqual(await read('.asm-state > table:first-of-type tbody td:last-child'),['I']);
      assert.deepEqual(await read('.asm-lines tbody tr:nth-child(4) td:nth-child(3)'),['4']);
      const final=await frame(); await next(); await back(); assert.equal(await frame(),final);
      await page.locator('[data-action="reset"]').click();
      assert.equal(await page.getByLabel('Keyboard input').inputValue(),'K');
    }));
  }
}
