import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';

export function presentationChecks(entry) {
  const directory = new URL('.', entry).href;
  const modulePath = process.env.AS9618_PLAYWRIGHT_MODULE;
  const options = {skip: modulePath ? false : 'Set AS9618_PLAYWRIGHT_MODULE to the installed Playwright package.'};

  async function withChapter(viewport, run) {
    const {chromium} = createRequire(import.meta.url)(modulePath);
    const browser = await chromium.launch({channel:'chrome'});
    try {
      const page = await browser.newPage({viewport, offline:true, reducedMotion:'reduce'});
      const failures = new Set();
      page.on('request', req => { if (!req.url().startsWith(directory)) failures.add(req.url()); });
      page.on('requestfailed', req => failures.add(req.url() + ' ' + req.failure().errorText));
      page.on('pageerror', e => failures.add(e.message));
      page.setDefaultTimeout(3500);
      await page.goto(entry.href + '#opening');
      const slides = await page.evaluate(() => window.HardwareChapter.slides.map(s => ({
        id:s.id, title:s.title, steps:s.frames?.length || 1, frames:!!s.frames, paper:s.paper, question:!!(s.paper || s.task),
      })));
      assert.equal(new Set(slides.map(s=>s.id)).size, slides.length);
      assert.deepEqual(slides.filter(s=>s.paper).map(s=>s.paper).sort(),
        await page.evaluate(()=>Object.keys(window.HardwareChapter.papers).sort()));
      await run(page,slides);
      assert.deepEqual([...failures],[]);
    } finally {
      await browser.close();
    }
  }
  async function checkLayout(page,key,issues,projected) {
    const measured = await page.evaluate(async () => {
      await Promise.all([...document.querySelectorAll('#stage img')].map(img=>img.decode()));
      const box = document.querySelector('#stage article').getBoundingClientRect();
      const footer = document.querySelector('.controls').getBoundingClientRect();
      return { overflow: document.documentElement.scrollWidth - innerWidth, underneath: box.bottom-footer.top };
    });
    if (measured.overflow > 1) issues.add(key + ' x+' + Math.round(measured.overflow));
    if (projected && measured.underneath > 2) issues.add(key + ' y+' + Math.round(measured.underneath));
  }
  async function inspectOriginal(page) {
    await page.locator('[data-original]').click();
    assert.ok(await page.locator('#source').evaluate(el=>el.open));
    assert.ok(await page.locator('#source .sheet').evaluateAll(async imgs=>{
      await Promise.all(imgs.map(img=>img.decode()));
      return imgs.length && imgs.every(img=>img.naturalWidth && img.naturalHeight);
    }));
    await page.keyboard.press('Escape');
  }
  async function walk(page,slides,{button,projected,inspect}) {
    const issues=new Set();
    for (const slide of slides) {
      assert.equal(await page.locator('#stage h1').innerText(),slide.title,slide.id);
      if (slide.question) {
        assert.equal(await page.locator('.question-text').count(),1);
        assert.equal(await page.locator('.sample, [data-phase="2"], .question-box h2').count(),0);
        if (inspect) {
          if (slide.paper) await inspectOriginal(page);
          await page.locator('[data-phase="1"]').click();
          assert.ok(await page.locator('.question-box li').count());
          await checkLayout(page,slide.id+' marking',issues,projected);
          if (slide.paper) await inspectOriginal(page);
          await page.locator('[data-phase="2"]').click();
          assert.ok(await page.locator('.sample').innerText());
          await checkLayout(page,slide.id+' sample',issues,projected);
          await page.locator('[data-phase="0"]').click();
        }
      }
      for(let step=1;step<=slide.steps;step++){
        if(slide.frames) assert.equal(await page.locator('.step-count').innerText(),'Step '+step+' / '+slide.steps);
        await checkLayout(page,slide.id+'/'+step,issues,projected);
        if(button) await page.locator('#next').click();
        else await page.keyboard.press('ArrowRight');
      }
    }
    assert.ok(await page.locator('#outline').evaluate(d=>d.open));
    assert.deepEqual([...issues],[]);
  }

  test('offline projection: main button, every frame, all papers and both teacher reveals',options,async()=>{
    await withChapter({width:1280,height:720},async(page,slides)=>{
      await walk(page,slides,{button:true,projected:true,inspect:true});
    });
  });
  test('offline projection: keyboard progression and chapter contents',options,async()=>{
    await withChapter({width:1280,height:720},async(page,slides)=>{
      await walk(page,slides,{button:false,projected:true,inspect:false});
      await page.locator('#summary-filter').click();
      assert.deepEqual(await page.locator('#outline-list a:visible').allTextContents(),
        slides.filter(s=>s.id.endsWith('-summary')).map(s=>s.title));
      await page.locator('#outline-list a[href="#sram-dram-summary"]').click();
      assert.equal(await page.locator('#stage h1').innerText(),'SRAM and DRAM: choose for the device');
      for(const id of ['why-hardware','buffer','not-gate']){
        await page.goto(entry.href+'#opening');
        await page.locator('#contents').click();
        const group=page.locator('#outline-list details').filter({has:page.locator('a[href="#'+id+'"]')});
        await group.locator('summary').click();
        await group.locator('a[href="#'+id+'"]').click();
        assert.equal(new URL(page.url()).hash,'#'+id);
      }
      await page.locator('#fullscreen').click();
      assert.ok(await page.evaluate(()=>!!document.fullscreenElement));
      await page.locator('#fullscreen').click();
      assert.ok(await page.evaluate(()=>!document.fullscreenElement));
    });
  });
  test('offline narrow screen: every question, image, frame and answer',options,async()=>{
    await withChapter({width:390,height:844},async(page,slides)=>{
      await walk(page,slides,{button:true,projected:false,inspect:true});
    });
  });
  test('water tank: sensor readings, heater feedback, warning and return to a failed heater',options,async()=>{
    for(const viewport of [{width:1280,height:720},{width:390,height:844}]) await withChapter(viewport,async page=>{
      const modes=['Working heater','Failed heater','Warning only'];
      const check=async(mode,step)=>{
        const reading=mode===0 && step===3?'21 °C':'19 °C';
        const water=mode===0 && step>=2?'21 °C':'19 °C';
        const command=!step?'Waiting':mode===2?'LOW':reading==='19 °C'?'ON':'OFF';
        const diagram=page.locator('.hw-picture svg');
        const labels=await diagram.locator('text').allTextContents();
        assert.ok(labels.includes('Sample '+reading) && labels.includes('Water '+water) && labels.includes(command));
        assert.ok(labels.includes(step===0 || step===3?'New sample':'Sample held'));
        assert.equal(labels.includes('Heater failed'),mode===1 && step>=2);
        const links=['water probe','probe adc','adc controller'];
        if(mode===2) links.push('controller display');
        else links.push('controller switch','switch heater');
        if(mode===0 && command==='ON') links.push('heater water');
        const paths=await diagram.evaluate(svg=>{
          const labels=[...svg.querySelectorAll('text')].map(t=>t.getBBox());
          return [...svg.querySelectorAll('[data-tank-link]')].map(path=>{
            const key=path.dataset.tankLink;
            const tip=svg.querySelector('marker[id="'+path.getAttribute('marker-end')?.slice(5,-1)+'"]');
            if(!tip || tip.refX.baseVal.value!==tip.viewBox.baseVal.width) return key+' missing arrowhead';
            const length=path.getTotalLength();
            for(const [i,name] of key.split(' ').entries()){
              const node=svg.querySelector('[data-tank-node="'+name+'"] > rect');
              if(!node?.isPointInStroke(path.getPointAtLength(i?length:0))) return key+' misses '+name;
            }
            for(let j=0;j<=length;j++){
              const p=path.getPointAtLength(j);
              if(labels.some(b=>p.x>b.x && p.x<b.x+b.width && p.y>b.y && p.y<b.y+b.height)) return key+' crosses text';
            }
            return key;
          });
        });
        assert.deepEqual(paths.sort(),links.sort());
        if(await page.locator('.hw-tank-compare').count()){
          const row=page.locator('.hw-tank-compare tr:has(strong)');
          assert.deepEqual(await row.locator('th,td').allTextContents(),[modes[mode],water,reading,command]);
        }
      };
      await page.goto(entry.href+'#actuators');
      await check(0,1);
      await page.goto(entry.href+'#monitoring-control');
      for(let step=0;step<4;step++){
        if(step) await page.keyboard.press('ArrowRight');
        for(const mode of [0,2,1]){
          await page.locator('[data-hw-choice="'+mode+'"]').click();
          await check(mode,step);
        }
      }
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('ArrowLeft');
      await check(1,3);
      await page.locator('[data-action="reset"]').click();
      await check(0,0);
    });
  });
  test('offline hardware diagrams: sample a voltage, read back a mark and follow the state tables',options,async()=>{
    for(const viewport of [{width:1280,height:720},{width:390,height:844}]) await withChapter(viewport,async page=>{
      const go=id=>page.goto(entry.href+'#'+id);
      const next=()=>page.keyboard.press('ArrowRight');
      const graph=page.locator('.visual .hw-schematic');
      const signalPath=async(svg,expected)=>{
        const links=await svg.evaluate(root=>[...root.querySelectorAll('[data-signal]')].map(wire=>{
          const link=wire.dataset.signal;
          const marker=root.querySelector('marker');
          if(wire.getAttribute('marker-end')!=='url(#'+marker.id+')' || marker.refX.baseVal.value!==marker.viewBox.baseVal.width)
            return link+' missing arrowhead';
          for(const [i,id] of link.split(' ').entries()){
            const shape=root.querySelector('[data-audio="'+id+'"]').firstElementChild;
            if(!shape.isPointInStroke(wire.getPointAtLength(i?wire.getTotalLength():0))) return link+' misses '+id;
          }
          return link;
        }));
        assert.deepEqual(links,expected);
      };
      await go('microphone');
      await next(); await next();
      assert.equal(await graph.locator('circle').count(),0);
      assert.deepEqual((await graph.locator('text').allTextContents()).slice(-4),Array(4).fill('?'));
      await next();
      await signalPath(graph,['coil analogue','analogue adc','adc words']);
      const dots=await graph.locator('circle').evaluateAll(nodes=>nodes.map(c=>[c.cx.baseVal.value,c.cy.baseVal.value]));
      const words=(await graph.locator('text').allTextContents()).slice(-4);
      assert.deepEqual(words,['01','11','10','00']);
      // Equal sampling intervals. Higher values appear higher on the trace.
      assert.equal(dots.length,4);
      assert.ok(dots.slice(1).every(([x],i)=>x-dots[i][0]===dots[1][0]-dots[0][0] && x>dots[i][0]));
      assert.deepEqual(dots.map(([,y])=>dots.filter(([,other])=>other>y).length),[1,3,2,0]);
      const levels=await graph.locator('[data-level]').evaluateAll(nodes=>nodes.map(n=>[+n.dataset.level,n.getBBox().y]));
      assert.deepEqual(levels.map(([level])=>level),words.map(word=>parseInt(word,2)));
      const spacing=(levels[3][1]-levels[1][1])/3;
      assert.deepEqual(dots.map(([,y])=>+((levels[3][1]-y)/spacing).toFixed(1)),[0.6,2.7,1.6,0.3]);
      await go('speakers');
      const playback=page.locator('.hw-playback svg');
      await signalPath(playback,['words dac','dac analogue','analogue amp','amp speaker']);
      assert.deepEqual((await playback.locator('text').allTextContents()).slice(1,5),words);
      const held=await playback.locator('[data-dac-hold]').evaluate(path=>{
        const box=path.getBBox();
        return [0,1,2,3].map(i=>{
          const x=box.x+(i+.5)*box.width/4;
          for(let n=0;n<=3;n++) if(path.isPointInStroke(new DOMPoint(x,box.y+(3-n)*box.height/3))) return n;
        });
      });
      assert.deepEqual(held,[1,3,2,0]);

      await go('optical-disc');
      await page.locator('[data-hw-choice="1"]').click();
      const track=()=>graph.locator(':scope > rect').evaluateAll(nodes=>{
        const fills=nodes.slice(-5).map(node=>node.getAttribute('fill'));
        return fills.map(fill=>fill===fills[0]?'light':'dark');
      });
      const before=['light','dark','light','light','dark'];
      const after=['light','dark','dark','light','dark'];
      assert.deepEqual(await track(),before);
      await next();
      assert.deepEqual(await track(),after);
      assert.match(await graph.textContent(),/Write laser/);
      await next();
      assert.deepEqual(await track(),after);
      assert.match(await graph.textContent(),/Read laser.*Detector signal/);
      await page.keyboard.press('ArrowLeft');
      await page.keyboard.press('ArrowLeft');
      assert.deepEqual(await track(),before);
      await page.locator('[data-action="reset"]').click();
      assert.equal(await page.locator('[data-hw-choice="0"]').getAttribute('aria-pressed'),'true');
      for(let i=0;i<3;i++){
        if(i) await next();
        assert.deepEqual(await track(),after,'reading leaves all marks intact');
      }

      await go('feedback-rule');
      const transitions=()=>page.locator('.visual tbody tr').evaluateAll(rows=>
        rows.map(row=>[0,1,3].map(i=>row.cells[i].textContent)));
      const expected=[['17 °C','OFF','ON'],['19 °C','ON','ON'],['20 °C','ON','OFF'],['19 °C','OFF','OFF']];
      for(let shown=0;shown<=4;shown++){
        if(shown) await next();
        assert.deepEqual(await transitions(),expected.map(([water,before,after],i)=>
          [water,i<=shown?before:'—',i<shown?after:'?']));
      }
      await go('statement-expression');
      const tests=()=>page.locator('.lg-feed tbody td:last-child').allTextContents();
      assert.deepEqual(await tests(),['?','?','?']);
      await next();
      assert.deepEqual(await tests(),['R = 1','L = 0, so NOT L = 1','?']);
      await next();
      assert.deepEqual(await tests(),['R = 1','L = 0, so NOT L = 1','P = R AND (NOT L)']);
    });
  });
  test('follow the buffer bookmark to its capacity comparison, repeat experiments and return to a hidden question',options,async()=>{
    await withChapter({width:1280,height:720},async(page)=>{
      const go=id=>page.goto(entry.href+'#'+id);
      const next=()=>page.locator('#next').click();
      const back=()=>page.locator('#prev').click();
      const reset=()=>page.locator('[data-action="reset"]').click();
      await go('buffer');
      assert.equal(await page.locator('#stage h1').innerText(),'Why devices need a buffer');
      const bufferSteps = await page.evaluate(() => window.BufferSlides[0].frames.length);
      for (let step=0; step<bufferSteps; step++) await next();
      assert.equal(new URL(page.url()).hash,'#buffer-capacity');
      assert.equal(await page.locator('#stage h1').innerText(),'How buffer capacity affects waiting');
      await back();
      assert.equal(new URL(page.url()).hash,'#buffer');
      assert.equal(await page.locator('.step-count').innerText(),'Step '+bufferSteps+' / '+bufferSteps);
      await reset();
      assert.equal(await page.locator('.step-count').innerText(),'Step 1 / '+bufferSteps);
      await go('sram-dram-refresh');
      await page.locator('[name="refresh"]').selectOption('off');
      await next();
      await back();
      assert.equal(await page.locator('[name="refresh"]').inputValue(),'off');
      await reset();
      assert.equal(await page.locator('[name="refresh"]').inputValue(),'on');
      await go('trace-circuit'); await next(); await next(); await next();
      const row=()=>page.locator('.lg-readings tbody tr:last-child td').allTextContents();
      assert.deepEqual(await row(),['0','1','0','1','1','1']);
      await page.locator('[data-lg-switch="C"]').click();
      assert.deepEqual(await row(),['0','1','1','1','0','0']);
      await page.keyboard.press('ArrowLeft');
      assert.deepEqual(await row(),['0','1','1','1','0','?']);
      await reset();
      assert.deepEqual(await row(),['0','1','0','?','?','?']);
      await go('paper-e023');
      await page.locator('[data-phase="1"]').click(); await page.locator('[data-phase="2"]').click();
      await next(); await back();
      assert.equal(await page.locator('.sample,.question-box h2').count(),0);
    });
  });
}
