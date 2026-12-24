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
        '.asm-runs table','.asm-fields table','.asm-subtract','.asm-lookup','.asm-operands','.asm-path',
        '.bit-routing','.bit-compare table','.mask-calc','.operand-pair','.cover-open','.cover-closed'
      ].join(',');
      const ports={
        pcMar:'PC MAR',incPC:'PC PC',clockCu:'CLOCK CU',mdrCir:'MDR CIR',cirCu:'CIR CU',cirMar:'CIR MAR',
        mdrAcc:'MDR ACC',accMdr:'ACC MDR',mdrAlu:'MDR ALU',accAlu:'ACC ALU',aluAcc:'ALU ACC',aluSr:'ALU SR',
        ixAlu:'IX ALU',cirAlu:'CIR ALU',aluMar:'ALU MAR',marAddress:'MAR IAS',cuControl:'CU IAS',dataMdr:'IAS MDR'
      };
      function shiftConnections(step) {
        const svg=get('.bit-routing');
        if(!svg) return;
        const node=name=>svg.querySelector('[data-node="'+name+'"]');
        const digit=name=>node(name).nextElementSibling.textContent;
        const paths=svg.querySelectorAll('.bit-wire');
        if(!step){
          if(paths.length || svg.querySelector('circle') || Array.from({length:8},(_,i)=>digit('out'+i)).join('')!=='????????')
            return 'shift revealed before prediction';
          return;
        }
        const left=get('[data-bit-setting="direction"]').value==='left';
        const cyclic=location.hash==='#cyclic-shifts', sign=location.hash==='#arithmetic-shifts' && !left;
        const edge=left?7:0, entry=7-edge;
        const routes=new Set();
        for(let bit=0;bit<8;bit++){
          const source=bit===entry?(cyclic?'in'+edge:sign?'in7':'fill'):'in'+(bit+(left?-1:1));
          routes.add(source+'-out'+bit);
        }
        if(!cyclic) routes.add('in'+edge+'-out');
        if(!cyclic && !sign && digit('fill')!=='0') return 'nonzero fill';
        for(const path of paths){
          const route=path.dataset.route;
          if(!routes.delete(route)) return 'wrong shift route '+route;
          const [from,to]=route.split('-');
          const marker=svg.querySelector(path.getAttribute('marker-end')?.slice(4,-1) || 'missing');
          if(!marker || marker.refX.baseVal.value!==marker.viewBox.baseVal.width ||
             !node(from).isPointInStroke(path.getPointAtLength(0)) ||
             !node(to).isPointInStroke(path.getPointAtLength(path.getTotalLength()))) return 'disconnected '+route;
          if(digit(from)!==digit(to)) return 'wrong bit on '+route;
          if(cyclic && from==='in'+edge){
            const loop=path.getBBox(), row=node(to).getBBox();
            if(loop.y+loop.height<=row.y+row.height) return 'wrap crosses the shift lanes';
          }
        }
        if(routes.size) return 'missing '+[...routes].join(', ');
      }
      function maskConnections() {
        for(const table of document.querySelectorAll('.mask-calc')){
          for(let i=1;i<=8;i++){
            const head=table.rows[0].cells[i];
            if(head.textContent!=='b'+(8-i)) return 'wrong bit order';
            for(const row of table.rows){
              const bit=row.cells[i];
              if(bit.className!==head.className || Math.abs(bit.getBoundingClientRect().x-head.getBoundingClientRect().x)>1)
                return 'misaligned '+head.textContent;
            }
          }
        }
        const bus=get('.lamp-scenes [data-bus]');
        if(bus && bus.querySelectorAll('path').length!==8) return 'incomplete data bus';
        for(const wire of document.querySelectorAll('.lamp-scenes [data-bus] path,.safety-wiring [data-pin]')){
          const svg=wire.ownerSVGElement;
          const tip=bus?.dataset.bus==='Idle'?null:'url(#'+svg.querySelector('marker').id+')';
          if(wire.getAttribute('marker-end')!==tip) return 'incorrect device arrow';
          const ends=bus ? (bus.dataset.bus==='READ'?['port','acc']:['acc','port']).map(name=>
            '[data-byte="'+name+'"] [data-bit="'+wire.dataset.bit+'"]') :
            wire.dataset.pin==='4'?['circle:last-of-type','svg > rect']:['svg > rect','g rect'];
          for(const [i,selector] of ends.entries()){
            const shape=svg.querySelector(selector);
            const point=wire.getPointAtLength(i?wire.getTotalLength():0);
            if(!shape.isPointInStroke(point.matrixTransform(shape.getCTM().inverse().multiply(wire.getCTM()))))
              return 'device wire misses '+selector;
          }
        }
      }
      function processorConnections() {
        for(const path of document.querySelectorAll('.ar-chip [data-link],.ar-component-diagram [data-link]')){
          const svg=path.ownerSVGElement, link=path.dataset.link;
          const marker=svg.querySelector('marker');
          if(path.getAttribute('marker-end')!=='url(#'+marker.id+')' || marker.refX.baseVal.value!==marker.viewBox.baseVal.width)
            return link+' missing or displaced arrowhead';
          for(const [i,part] of ports[link].split(' ').entries()){
            const node=svg.querySelector('[data-part="'+part+'"]');
            const shape=node.matches('g')?node.firstElementChild:node;
            const point=path.getPointAtLength(i?path.getTotalLength():0);
            const local=point.matrixTransform(shape.getCTM().inverse().multiply(path.getCTM()));
            if(!shape.isPointInStroke(local)) return link+' misses '+part;
          }
        }
        for(const line of document.querySelectorAll('.ar-lane i')){
          const box=line.getBoundingClientRect(), group=line.parentElement.parentElement;
          const from=(group.matches('.ar-cable')?get('.ar-transfer .ar-smallcpu'):group.previousElementSibling).getBoundingClientRect();
          const to=group.nextElementSibling.getBoundingClientRect();
          const gap=box.height>box.width?[box.top-from.bottom,to.top-box.bottom]:[box.left-from.right,to.left-box.right];
          if(gap.some(d=>Math.abs(d)>1)) return 'disconnected bus '+gap;
          for(const [tip,dir] of [['::before','in'],['::after','out']]){
            const visible=getComputedStyle(line,tip).content!=='none';
            if(visible!==(line.className===dir || line.className==='both')) return 'wrong arrowhead '+line.className;
          }
        }
        for(const box of document.querySelectorAll('.asm-path > div + div')){
          const line=box.querySelector('.asm-transfer');
          if(!!line!==(box.querySelector('code').textContent!=='?')) return 'incorrect addressing step';
          if(!line) continue;
          const from=box.previousElementSibling.getBoundingClientRect(), to=box.getBoundingClientRect();
          const edge=line.getBoundingClientRect(), tip=getComputedStyle(line,'::after');
          if(Math.abs(edge.left-from.right)>1 || Math.abs(edge.right-to.left)>1 ||
             tip.content==='none' || parseFloat(tip.borderLeftWidth)<=0) return 'disconnected addressing arrow';
        }
      }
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
          const connection=processorConnections() || shiftConnections(i) || maskConnections();
          if(connection) return position+' '+connection;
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
        for(const ghz of [1,2]){
          const pulses=page.locator('[data-ghz="'+ghz+'"] .pf-ticked');
          assert.equal(await pulses.count(),i);
          if(i) assert.deepEqual(await pulses.last().evaluate(p=>{
            const {x,y}=p.getPointAtLength(p.getTotalLength());
            return [x,y];
          }),[100*i/ghz,17],'cycle ends on the next rising edge');
        }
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
      await next(); assert.match(await frame(),/Overflow began on move 1.*46 × 2 = 92.*-105 × 4 = -420/s);
      await reset(); assert.equal(await page.locator('[data-bit-setting="direction"]').inputValue(),'right');
      await choose('word',251); await choose('count',2); await next(); await next();
      assert.deepEqual(await readings(),['Value','-5','-3','-2']);
      await go('cyclic-shifts'); await next();
      assert.match(await page.locator('.bit-routing').getAttribute('aria-label'),/Result 00101101/);
      await go('shift-comparison'); await next();
      const result=()=>page.locator('.bit-compare tr td:nth-child(3)').allTextContents();
      assert.deepEqual(await page.locator('.bit-compare tr td:nth-child(2)').allTextContents(),
        ['00101100','01001011','00101100','11001011','00101101','01001011']);
      assert.deepEqual(await result(),Array(6).fill('????????'));
      await next();
      assert.deepEqual(await result(),['01011000','00100101','01011000','11100101','01011010','10100101']);
      assert.deepEqual(await page.locator('.bit-compare td:nth-child(3) mark').allTextContents(),['00','00','00','11','10','10']);
      await go('build-mask');
      const bytes=row=>page.locator('.mask-calc tbody tr:nth-child('+row+')').evaluateAll(rows=>
        rows.map(r=>[...r.cells].slice(1).map(c=>c.textContent).join('')));
      assert.deepEqual(await bytes(1),Array(4).fill('10100001'));
      assert.deepEqual(await bytes(2),Array(4).fill('????????'));
      await next();
      assert.deepEqual(await bytes(2),['????1???','????0???','????1???','????1???']);
      await next();
      assert.deepEqual(await bytes(2),['00001000','11110111','00001000','00001000']);
      assert.deepEqual(await bytes(3),Array(4).fill('????????'));
      await next();
      assert.deepEqual(await bytes(3),['10101001','10100001','10101001','00000000']);
      await choose('bit',5); await next(); await next(); await next();
      assert.deepEqual(await page.locator('.mask-calc thead .mask-target').allTextContents(),Array(4).fill('b5'));
      assert.deepEqual(await bytes(3),['10100001','10000001','10000001','00100000']);
      assert.match(await frame(),/AND #32 gives 32, so b5 was 1/);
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
      assert.deepEqual(await bytes(2),['00000010']);
      assert.deepEqual(await bytes(3),[three]);
      await next(); await checkLights(three,three,'WRITE','ON');
      await next(); await next(); await checkLights(one,three,'Idle','ON');
      await next(); await checkLights(one,one,'WRITE','OFF');
      await next(); await next(); await back(); await checkLights(one,one,'Idle','OFF');
      await back(); await back(); await checkLights(one,three,'Idle','ON');
      await reset(); await checkLights('————————',one,'Idle','OFF');
      await go('interlock'); await next(); await next();
      assert.deepEqual(await bytes(2),['00010000','00010000']);
      assert.deepEqual(await bytes(3),['00010000','00000000']);
      for(let i=0;i<4;i++) await next();
      assert.deepEqual(await bytes(2),['11110111']);
      assert.deepEqual(await bytes(3),['00010001']);
      assert.match(await page.locator('.cover-open').textContent(),/Heater ON/);
      await next();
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
      const stage=()=>page.locator('.ar-cycle').getAttribute('data-stage');
      assert.equal(await stage(),'Fetch');
      assert.equal(await page.locator('[data-part="IX"] .ar-value').textContent(),'0');
      await next(); await next(); assert.match(await frame(),/PC ← \[PC\] \+ 1/);
      await next(); assert.match(await frame(),/MDR ← \[\[MAR\]\]/);
      await back(); assert.match(await frame(),/PC ← \[PC\] \+ 1/);
      const read=selector=>page.locator(selector).allTextContents();
      await go('cpu-components');
      const links=()=>page.locator('.ar-component-diagram [data-link]').evaluateAll(a=>a.map(x=>x.dataset.link).sort());
      assert.deepEqual(await links(),['cuControl','dataMdr','marAddress']);
      assert.deepEqual(await page.locator('.ar-component-diagram [marker-start]').evaluateAll(a=>a.map(x=>x.dataset.link).sort()),['cuControl','dataMdr']);
      await next();
      assert.deepEqual(await links(),['cirCu','cirMar','clockCu','cuControl','dataMdr','marAddress','mdrAcc']);
      await next();
      assert.deepEqual(await links(),['accAlu','aluAcc','cirCu','cirMar','clockCu','cuControl','dataMdr','marAddress','mdrAlu']);
      assert.deepEqual(await read('.ar-component-diagram [data-part="ACC"] text'),['ACC','18 → 42']);
      await go('system-buses');
      assert.deepEqual(await read('[data-access="read"] .ar-bus-chip small'),['MAR','CU','MDR']);
      assert.deepEqual(await page.locator('[data-access="read"] .ar-lane i').evaluateAll(a=>a.map(x=>x.className)),['out','both','both']);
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
        const expected=i===30?'Return to OS':[5,14,23].includes(i)?'Check interrupts':
          [1,10,19,28].includes(i)?'Decode':i>5 && (i-6)%9<4?'Fetch':'Execute';
        assert.equal(await stage(),expected,'cycle stage '+i);
        assert.deepEqual(await read('.step-jumps [aria-pressed="true"]'),[i<6?'LDD 4':i<15?'ADD 5':i<24?'STO 6':'END']);
        const registers=await page.locator('.ar-chip g').evaluateAll(a=>Object.fromEntries(a.map(g=>[...g.querySelectorAll('text')].map(t=>t.textContent))));
        if(i===2) assert.equal(registers.MAR,'4');
        if(i===3) assert.equal(registers.MDR,'18');
        if(i===4) assert.equal(registers.ACC,'18');
        if(i===13) assert.deepEqual([registers.ALU,registers.ACC],['18 + 24','42']);
        if(i===20) assert.equal(registers.MAR,'6');
        if(i===21) assert.equal(registers.MDR,'42');
        assert.equal(await page.locator('.ar-store tbody tr:last-child td:last-child').innerText(),i<22?'0':'42','store at frame '+i);
      }
      assert.ok(await page.locator('[data-action="advance"]').isDisabled());
      await go('fetch-summary');
      const flows=()=>page.locator('svg [data-flow]').evaluateAll(paths=>paths.map(path=>{
        const svg=path.ownerSVGElement;
        const marker=svg.querySelector('marker');
        const [from,to]=path.dataset.flow.split('-');
        const touches=(name,distance)=>svg.querySelector('[data-node="'+name+'"]').isPointInStroke(path.getPointAtLength(distance));
        if(!touches(from,0) || !touches(to,path.getTotalLength()) || marker.refX.baseVal.value!==marker.viewBox.baseVal.width ||
          path.getAttribute('marker-end')!=='url(#'+marker.id+')')
          return 'disconnected '+path.dataset.flow;
        return path.dataset.flow;
      }));
      assert.deepEqual((await flows()).sort(),['start-fetch','fetch-decode','decode-execute','execute-end','end-return',
        'end-interrupt','interrupt-service','interrupt-fetch','service-fetch'].sort());
      await go('interrupt-events');
      await page.locator('select[name="event"]').selectOption('timer');
      await next(); await next();
      assert.match(await frame(),/saves A’s context before the timer handler runs/);
      await go('interrupt-priority'); await next(); await next();
      assert.deepEqual(await read('.ar-priorities tbody td:last-child'),['Alarm','Disk','Main task','Alarm']);
      await go('interrupt-context');
      const stackTransfer=()=>page.locator('.ar-stack-transfer > path').evaluateAll(paths=>paths.map(path=>{
        const boxes=path.closest('.ar-stack-pair').querySelectorAll('.ar-context');
        const left=boxes[0].getBoundingClientRect().right, right=boxes[1].getBoundingClientRect().left;
        const x=d=>path.getPointAtLength(d).matrixTransform(path.getScreenCTM()).x;
        const start=x(0), end=x(path.getTotalLength());
        if(Math.abs(Math.min(start,end)-left)>1 || Math.abs(Math.max(start,end)-right)>1 ||
          path.getAttribute('marker-end')!=='url(#stack-head)') return 'disconnected';
        return end>start?'save':'restore';
      }));
      for(let i=0;i<4;i++) await next();
      assert.deepEqual(await read('.ar-status b'),['Pending','—','0']);
      assert.deepEqual(await read('.ar-context dd'),['2','42','0','—','—','—']);
      assert.deepEqual(await read('.ar-memory .ar-on'),[]);
      await next();
      assert.deepEqual(await stackTransfer(),['save']);
      assert.deepEqual(await read('.ar-context dd'),['2','42','0','2','42','0']);
      assert.deepEqual(await read('.ar-memory .ar-on'),[]);
      await next();
      assert.deepEqual(await read('.ar-context dd'),['200','42','0','2','42','0']);
      await next(); assert.deepEqual(await read('.ar-context dd'),['201','0','1','2','42','0']);
      assert.deepEqual(await stackTransfer(),[]);
      assert.match(await frame(),/No higher-priority request is pending/);
      await next();
      assert.deepEqual(await stackTransfer(),['restore']);
      assert.deepEqual(await read('.ar-context dd'),['2','42','0','—','—','—']);
      assert.deepEqual(await read('.ar-memory .ar-on td'),['2','STO 6']);
      await finish(); assert.match(await frame(),/stores 42 at location 6/i);
      await go('interrupt-summary');
      assert.deepEqual((await flows()).sort(),['boundary-check','check-eligible','eligible-fetch','eligible-save',
        'save-select','select-service','service-higher','higher-select','higher-restore','restore-enable','enable-fetch'].sort());
      await go('two-pass-assembler'); await page.getByLabel('First address').selectOption('10');
      const activeSymbol=()=>read('.asm-lookup .asm-active td');
      for(let i=0;i<5;i++) await next();
      assert.deepEqual(await activeSymbol(),['FIRST','14']);
      assert.deepEqual(await read('.asm-object'),Array(7).fill('—'));
      for(let i=0;i<3;i++) await next();
      assert.deepEqual(await activeSymbol(),[]);
      for(const [label,address] of [['FIRST',14],['SECOND',15],['TOTAL',16]]) {
        await next();
        assert.deepEqual(await activeSymbol(),[label,String(address),String(address-10)]);
      }
      await next();
      assert.deepEqual(await activeSymbol(),[]);
      assert.match(await frame(),/END has no operand/);
      await finish(); const first=await page.locator('.asm-listing table').first().locator('tbody tr').first().innerText();
      assert.match(first,/00000001 00001110/); assert.match(await frame(),/FIRST\s+14/);
      assert.deepEqual((await read('.asm-object')).slice(3),['11111111 00000000','00000000 00010010','00000000 00011000','00000000 00000000']);
      await go('assembler-worked-figure');
      const diagram=new URL(await page.locator('.asm-source').getAttribute('href'),entry).href;
      assert.equal(await page.locator('.asm-original').isVisible(),viewport.width>760);
      assert.deepEqual(await read('.asm-phone-figure .asm-active td'),['FIRST: 18','FIRST','4']);
      await next();
      assert.deepEqual(await read('.asm-phone-figure code'),['LDD FIRST → LDD 4','00000001','00000100']);
      await go('two-pass-summary');
      assert.ok(await page.locator('.ar-cycle-diagram').isVisible());
      assert.equal(new URL(await page.locator('.ar-cycle-diagram image').getAttribute('href'),entry).href,diagram);
      await page.goto(diagram);
      assert.deepEqual((await flows()).sort(),['definition-symbol','input-lookup','lookup-output','original-moved',
        'start-init','init-read1','read1-record','record-more1','more1-read1','more1-rewind',
        'rewind-read2','read2-encode','encode-emit','emit-more2','more2-read2','more2-finish'].sort());
      await go('immediate-direct');
      await page.getByLabel('Operand pair').selectOption('3');
      const pathValues=mode=>read('.asm-path[data-mode="'+mode+'"] code');
      const reads=()=>read('.asm-memory .asm-active td:first-child');
      await next(); await next();
      const addressingRow=i=>page.locator('.asm-split table').first().locator('tbody tr').nth(i).locator('th,td').allTextContents();
      assert.deepEqual(await addressingRow(2),['Data read','None','24']);
      assert.deepEqual(await addressingRow(3),['ACC','—','—']);
      assert.deepEqual(await reads(),['301']);
      await next(); assert.deepEqual(await addressingRow(3),['ACC','18','24']);
      assert.deepEqual(await pathValues('immediate'),['LDM #18','18']);
      assert.deepEqual(await pathValues('direct'),['LDD 301','24','24']);
      assert.deepEqual(await reads(),[]);
      await go('indirect-address');
      await page.getByLabel('Pointer location').selectOption('2');
      await next(); assert.deepEqual(await reads(),['312']);
      assert.deepEqual(await pathValues('indirect'),['LDI 312','302','?','?']);
      await next(); assert.deepEqual(await reads(),['302']);
      await next(); assert.deepEqual(await reads(),[]);
      assert.deepEqual(await pathValues('indirect'),['LDI 312','302','42','42']);
      await go('indexed-address');
      await page.getByLabel('IX · offset').selectOption('1');
      await next(); assert.deepEqual(await reads(),[]);
      await next(); assert.deepEqual(await reads(),['301']);
      await next(); assert.deepEqual(await reads(),[]);
      assert.deepEqual(await pathValues('indexed'),['LDX 298','298 + 3','24','24']);
      await go('relative-address');
      for(const [offset,addr,word,instruction] of [[-4,97,52,'LDD 8'],[3,104,16,'OUT'],[0,101,38,'ADD #1']]){
        await page.getByLabel('Signed offset').selectOption(String(offset));
        await next(); await next();
        assert.deepEqual((await pathValues('relative-load')).slice(1),[String(word),'?']);
        assert.deepEqual((await pathValues('relative-branch')).slice(1),[String(addr),'?']);
        await next();
        assert.deepEqual((await pathValues('relative-load')).slice(1),[String(word),String(word)]);
        assert.deepEqual((await pathValues('relative-branch')).slice(1),[String(addr),instruction]);
      }
      await go('indirect-compare'); await next(); await next();
      const runs=selector=>read('.asm-runs tbody tr:'+selector+' > *');
      assert.deepEqual(await runs('first-child'),['Just done','M[340] = 341','M[340] = 341']);
      await next();
      assert.deepEqual(await runs('first-child'),['Just done','M[341] = 65','M[341] = 65']);
      assert.deepEqual(await runs('nth-child(3)'),['Equal?','—','—']);
      await next(); assert.deepEqual(await runs('nth-child(3)'),['Equal?','Yes','No']);
      await next(); assert.deepEqual(await runs('last-child'),['Next PC','183','186']);
      await go('indexed-register-flow');
      const cpu=()=>page.locator('.ar-chip [data-part]:has(.ar-value)').evaluateAll(nodes=>Object.fromEntries(
        nodes.map(g=>[g.dataset.part,g.querySelector('.ar-value').textContent])));
      for(let i=1;i<=15;i++) {
        if(i>1) await next();
        assert.equal(await stage(),[6,14].includes(i)?'Decode':i<=5 || (i>=10 && i<=13)?'Fetch':'Execute');
        if(i===3 || i===11) assert.equal(await page.locator('.ar-wire[data-link="clockCu"]').count(),1);
        if(i===4 || i===8 || i===12) assert.equal(await page.locator('.ar-formula').innerText(),'MDR ← [[MAR]]');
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
