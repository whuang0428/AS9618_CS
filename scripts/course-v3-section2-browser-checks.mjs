import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';

const moduleName = process.env.AS9618_PLAYWRIGHT_MODULE;
const options = { skip: moduleName ? false : 'Set AS9618_PLAYWRIGHT_MODULE to the installed Playwright package.' };

async function withChapter(entry, viewport, run) {
  const { chromium } = createRequire(import.meta.url)(moduleName);
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ viewport, reducedMotion: 'reduce' });
    const failures = [];
    page.on('pageerror', error => failures.push(error.message));
    page.on('requestfailed', request => failures.push(request.url()));
    page.on('request', request => {
      const url = new URL(request.url());
      if (!url.href.startsWith(new URL('.', entry).href)) failures.push('External dependency ' + url);
    });
    await page.goto(entry + '#opening');
    const slides = await page.evaluate(() => [{ id: 'opening', title: 'Communication' },
      ...window.NetworkSlides, ...window.TransportSlides, ...window.InternetSlides].map(s =>
      ({ id: s.id, title: s.title, unit: s.unit || 0, steps: s.frames?.length || 1,
        frames: Boolean(s.frames?.length), paper: s.paper, exercise: Boolean(s.task || s.paper) })));
    assert.equal(new Set(slides.map(s => s.id)).size, slides.length, 'unique slide links');
    await run(page, slides);
    assert.deepEqual(failures, []);
  } finally {
    await browser.close();
  }
}

async function checkWidth(page, id) {
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'Horizontal overflow on ' + id);
}
async function checkProjection(page, id) {
  await checkWidth(page, id);
  const bottom = await page.locator('#stage article').evaluate(el => el.getBoundingClientRect().bottom);
  const controls = await page.locator('.controls').boundingBox();
  assert.ok(bottom <= controls.y + 2, id + ' extends below the navigation by ' + Math.round(bottom - controls.y) + ' px');
}
async function reveal(page, slide) {
  const original = page.locator('[data-original]');
  for (const phase of [0, 1]) {
    if (slide.paper) {
      await original.click();
      await page.locator('#source .sheet').first().waitFor();
      assert.ok(await page.locator('#source .sheet').evaluateAll(async imgs => {
        await Promise.all(imgs.map(img => img.decode()));
        return imgs.every(img => img.naturalWidth > 0);
      }));
      await page.keyboard.press('Escape');
    }
    await page.locator('[data-phase="' + (phase + 1) + '"]').click();
    assert.ok((await page.locator(phase ? '.sample' : '.question-box ul').innerText()).trim(), slide.id);
    await checkProjection(page, slide.id + ' reveal ' + (phase + 1));
  }
  await page.locator('[data-phase="0"]').click();
}

export function presentationChecks(entry) {
  test('both classroom controls visit every teaching step, questions stay closed, and all originals open offline', options, async () => {
    await withChapter(entry, { width: 1280, height: 720 }, async (page, slides) => {
      for (const method of ['keyboard', 'button']) {
        await page.goto(entry + '#opening');
        const next = () => method === 'keyboard' ? page.keyboard.press('ArrowRight') : page.locator('#next').click();
        for (const slide of slides) {
          assert.equal(new URL(page.url()).hash, '#' + slide.id);
          assert.equal(await page.locator('#stage h1').innerText(), slide.title);
          if (slide.exercise) {
            assert.equal(await page.locator('.question-text').count(), 1);
            assert.equal(await page.locator('.sample, .question-box h2, [data-phase="2"]').count(), 0);
            if (method === 'button') await reveal(page, slide);
          }
          for (let step = 1; step <= slide.steps; step++) {
            if (slide.frames) assert.equal(await page.locator('.step-count').innerText(), 'Step ' + step + ' / ' + slide.steps);
            await checkProjection(page, slide.id + ' step ' + step);
            await next();
          }
        }
        assert.ok(await page.locator('#outline').evaluate(d => d.open), 'final next opens contents');
        await page.keyboard.press('Escape');
      }
      const facts = slides.filter(s => s.id.endsWith('-summary'));
      assert.ok(facts.length >= 7);
      await page.locator('#contents').click();
      await page.locator('#summary-filter').click();
      assert.deepEqual(await page.locator('#outline-list a:visible').allTextContents(), facts.map(s => s.title));
      await page.keyboard.press('Escape');
      for (const id of ['why-network', 'copper-and-fibre', 'internet-web-summary']) {
        await page.goto(entry + '#opening');
        await page.locator('#contents').click();
        const group = page.locator('#outline-list details').filter({ has: page.locator('a[href="#' + id + '"]') });
        await group.locator('summary').click();
        await group.locator('a[href="#' + id + '"]').click();
        await page.getByRole('heading', { name: slides.find(s => s.id === id).title, exact: true }).waitFor();
      }
      console.log(slides.length + ' slides, ' + facts.length + ' summaries, ' +
        slides.filter(s => s.paper).length + ' past-paper screens, ' + slides.filter(s => s.exercise && !s.paper).length + ' teacher-written tasks.');
    });
  });

  test('narrow layout preserves reading width, link navigation and deliberate marking controls', options, async () => {
    await withChapter(entry, { width: 390, height: 844 }, async (page, slides) => {
      for (const s of slides) {
        await page.goto(entry + '#' + s.id);
        await checkWidth(page, s.id);
        assert.equal(await page.locator('#stage h1').innerText(), s.title);
        const button = await page.locator('#next').boundingBox();
        assert.ok(button.x >= 0 && button.x + button.width <= 390);
        if (s.exercise) {
          assert.equal(await page.locator('.sample, [data-phase="2"]').count(), 0);
          await page.locator('[data-phase="1"]').click();
          await page.locator('[data-phase="2"]').click();
          await checkWidth(page, s.id + ' answer');
        }
      }
      await page.locator('#contents').click();
      await page.locator('#summary-filter').click();
      await page.locator('#outline-list a[href="#url-dns-summary"]').click();
      await page.waitForURL(url => url.hash === '#url-dns-summary');
      await page.getByRole('heading', { name: 'URL, DNS and web server roles', exact: true }).waitFor();
    });
  });

  test('experiments change the predicted result, reset, and keep their controls separate from slide navigation', options, async () => {
    await withChapter(entry, { width: 1280, height: 720 }, async (page, slides) => {
      async function go(id) {
        const slide = slides.find(s => s.id === id);
        await page.goto(entry + '#' + id);
        await page.getByRole('heading', { name: slide.title, exact: true }).waitFor();
      }
      const click = selector => page.locator(selector).click();
      const select = (selector, value) => page.locator(selector).selectOption(value);
      const read = selector => page.locator(selector).innerText();
      async function finish(sequence) {
        for (let i = 0; i < 15 && await page.locator(sequence).isEnabled(); i++) await click(sequence);
        assert.equal(await page.locator(sequence).isEnabled(), false);
      }

      await click('#fullscreen');
      await page.waitForFunction(() => Boolean(document.fullscreenElement));
      await click('#fullscreen');
      await page.waitForFunction(() => !document.fullscreenElement);

      await go('why-network');
      await click('[data-action="advance"]');
      assert.match(await read('.step-count'), /Step 2/);
      await click('[data-action="reset"]');
      assert.match(await read('.step-count'), /Step 1/);

      await go('service-outage');
      await select('[data-offline]', 'peer-b');
      await click('[data-send]');
      assert.match(await read('[data-provider-result]'), /Map received/);
      await select('[data-sharing]', 'peers');
      await click('[data-send]');
      assert.match(await read('[data-provider-result]'), /Request fails/);
      await click('[data-provider-reset]');
      assert.equal(await page.locator('[data-offline]').inputValue(), 'none');

      await go('topology-fault-lab');
      await select('[data-layout]', 'hybrid');
      await select('[data-fault]', 'LR');
      await click('[data-trace]');
      assert.match(await read('.net-caption'), /A → S1 → S3 → S2 → B/);
      await select('[data-fault]', 'AL');
      await click('[data-trace]');
      assert.match(await read('.net-caption'), /No path/);
      await click('[data-network-reset]');
      assert.equal(await page.locator('[data-layout]').inputValue(), 'star');
      await page.locator('[data-layout]').focus();
      await page.keyboard.press('ArrowRight');
      assert.equal(new URL(page.url()).hash, '#topology-fault-lab');

      await go('cloud-dependence');
      await select('[data-outage]', 'internet');
      await click('[data-retrieve]');
      assert.match(await read('[data-cloud-result]'), /lost its route/);
      await select('[data-hosting]', 'local');
      await click('[data-retrieve]');
      assert.match(await read('[data-cloud-result]'), /can reach the on-site service/);
      await click('[data-cloud-reset]');
      assert.equal(await page.locator('[data-hosting]').inputValue(), 'remote');

      await go('collision-lab');
      await select('[name="backoff"]', 'same');
      await finish('[data-tr-next]');
      assert.match(await read('.tr-readout'), /again|another|repeat/i);
      await click('[data-tr-reset]');
      assert.equal(await page.locator('[name="backoff"]').inputValue(), 'different');
      assert.match(await read('.tr-readout'), /Event 1/);

      await go('stream-buffer-lab');
      for (const expected of [6, 4, 2, 0, 2]) {
        await click('[data-tr-next]');
        assert.match(await read('.tr-readout'), new RegExp(expected + ' Mbit stored'));
      }
      assert.match(await read('.tr-readout'), /Playback stalled/);
      await select('[name="arrival"]', '6');
      await select('[name="source"]', 'live');
      await click('[data-tr-next]');
      assert.match(await read('.tr-readout'), /8 Mbit stored/);
      await click('[data-tr-reset]');
      assert.equal(await page.locator('[name="arrival"]').inputValue(), '2');
      assert.equal(await page.locator('[name="source"]').inputValue(), 'demand');

      await go('subnet-next-hop');
      await select('[data-destination]', '192.168.8.140');
      await click('[data-compare]');
      assert.match(await read('.internet-result'), /frame to the router/);
      await select('[data-prefix]', '24');
      await click('[data-compare]');
      assert.match(await read('.internet-result'), /towards the destination interface/);
      await click('[data-reset]');
      assert.equal(await page.locator('[data-prefix]').inputValue(), '26');
      assert.equal(await page.locator('[data-destination]').inputValue(), '192.168.8.90');

      await go('dns-cache-lab');
      const messages = () => page.locator('.exchange-log li').evaluateAll(rows => rows.map(row => row.classList[1]));
      await finish('[data-message]');
      assert.deepEqual(await messages(), ['local', 'dns-query', 'dns-reply', 'web-request', 'web-reply']);
      await click('[data-message-back]');
      assert.deepEqual(await messages(), ['local', 'dns-query', 'dns-reply', 'web-request']);
      await select('[data-failure]', 'dns');
      await finish('[data-message]');
      assert.deepEqual(await messages(), ['local', 'dns-query', 'failure']);
      assert.match(await read('.internet-result'), /no address|no usable|cannot obtain|unavailable/i);
      await select('[data-cache]', 'hit');
      await finish('[data-message]');
      assert.deepEqual(await messages(), ['local', 'local', 'web-request', 'web-reply']);
      assert.match(await read('.exchange-log li:nth-child(2)'), /Cached IP/);
      assert.match(await read('.internet-result'), /returns the requested page/);
      await click('[data-dns-reset]');
      assert.equal(await page.locator('[data-failure]').inputValue(), 'none');
      assert.equal(await page.locator('[data-cache]').inputValue(), 'miss');

      await go('paper-e012');
      await click('[data-phase="1"]');
      await click('[data-phase="2"]');
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('ArrowLeft');
      assert.equal(await page.locator('.question-text').count(), 1);
      assert.equal(await page.locator('.sample').count(), 0);
    });
  });

  test('the six offline device photographs retain their identifying labels at both presentation sizes', options, async () => {
    const examples = [
      ['network-interfaces', 'nic'], ['wireless-interface', 'wnic'], ['wireless-access-point', 'wap'],
      ['bridge-hardware', 'bridge'], ['repeater-hardware', 'repeater'], ['router-hardware', 'router']
    ];
    for (const viewport of [{width:1280, height:720}, {width:390, height:844}]) {
      await withChapter(entry, viewport, async (page, slides) => {
        for (const [id, device] of examples) {
          await page.goto(entry + '#' + id);
          const figure = page.locator('figure[data-hardware="' + device + '"]');
          const image = figure.locator('img');
          await image.evaluate(img => img.decode());
          const bounds = await image.boundingBox();
          assert.ok(bounds.width >= 220 && bounds.height >= 110, id + ' photograph size');
          assert.deepEqual(await figure.locator('.hw-number').allTextContents(), ['1','2']);
          assert.deepEqual(await figure.locator('.hw-key').allTextContents(), ['1','2']);
          assert.equal(await figure.locator('figcaption ol li strong').count(), 2);
          for (const mark of await figure.locator('.hw-pin, .hw-number').all()) {
            const item = await mark.boundingBox();
            assert.ok(item.x >= bounds.x && item.y >= bounds.y && item.x+item.width <= bounds.x+bounds.width &&
              item.y+item.height <= bounds.y+bounds.height, id + ' callout within image');
          }
          assert.ok(await figure.locator('a[href*="commons.wikimedia.org/wiki/File:"]').count(), id + ' credit');
          assert.equal(await page.locator('#stage h1').innerText(), slides.find(s => s.id === id).title);
          if (viewport.width === 1280) await checkProjection(page, id);
          else await checkWidth(page, id);
        }
      });
    }
  });

  test('a broken carrier leaves the Wi-Fi to local printer path intact on the visible campus diagram', options, async () => {
    for (const viewport of [{width:1280, height:720}, {width:390, height:844}]) {
      await withChapter(entry, viewport, async page => {
        await page.goto(entry + '#lan-wan-sites');
        const campus = page.locator('.ns-campus-svg:visible');
        const edges = () => campus.locator('[data-active="true"]')
          .evaluateAll(paths => paths.map(path => path.dataset.edge).sort());
        const advance = () => page.locator('[data-action="advance"]').click();
        assert.equal(await campus.locator('[data-campus="south"]').count(), 0);
        assert.deepEqual(await edges(), ['north-pc-switch','north-switch-printer']);
        await advance();
        assert.deepEqual(await edges(), ['carrier','north-pc-switch','north-switch-router','south-switch-router','south-switch-server']);
        await advance();
        assert.deepEqual(await edges(), ['carrier','north-pc-wap','north-switch-router','north-wap-switch','south-switch-router','south-switch-server']);
        await advance();
        assert.equal(await campus.locator('[data-edge="carrier"].ns-failed').count(), 1);
        assert.deepEqual(await edges(), []);
        await advance();
        assert.deepEqual(await edges(), ['north-pc-wap','north-switch-printer','north-wap-switch']);
        await page.locator('[data-action="previous"]').click();
        assert.equal(await campus.locator('[data-edge="carrier"].ns-failed').count(), 1);
        assert.deepEqual(await edges(), []);
        await page.locator('[data-action="reset"]').click();
        assert.deepEqual(await edges(), ['north-pc-switch','north-switch-printer']);
      });
    }
  });

  test('dialling and hanging up change the circuit while the installed telephone lines stay in place', options, async () => {
    for (const viewport of [{width:1280, height:720}, {width:390, height:844}]) {
      await withChapter(entry, viewport, async page => {
        await page.goto(entry + '#pstn-circuit');
        const figure = page.locator('.pstn-call');
        const lines = figure.locator('[data-line]');
        const wiring = () => lines.evaluateAll(paths => paths.map(p => [p.dataset.line, p.getAttribute('d')]));
        const initial = await wiring();
        assert.equal(initial.length, 6);
        async function check(state, activeLines, contacts) {
          assert.equal(await figure.getAttribute('data-call'), state);
          assert.deepEqual(await wiring(), initial);
          assert.deepEqual(await figure.locator('.in-call').evaluateAll(paths => paths.map(p => p.dataset.line)), activeLines);
          assert.equal(await figure.locator('.pstn-crosspoint').count(), contacts);
          if (viewport.width === 1280) await checkProjection(page, state);
          else await checkWidth(page, state);
        }
        const next = () => page.keyboard.press('ArrowRight');
        await check('idle', [], 0);
        await next();
        await check('clinic', ['phone','local-line','clinic-line'], 1);
        await next();
        await check('released', [], 0);
        await next();
        await check('isp', ['modem','local-line','trunk','isp-line'], 2);
        await page.keyboard.press('ArrowLeft');
        await check('released', [], 0);
        await page.locator('[data-action="reset"]').click();
        await check('idle', [], 0);
      });
    }
  });

  test('PSTN calls release their circuit while a leased line retains capacity through silence and hang-up', options, async () => {
    for (const viewport of [{width:1280, height:720}, {width:390, height:844}]) {
      await withChapter(entry, viewport, async page => {
        await page.goto(entry + '#dedicated-lines');
        const comparison = page.locator('.circuit-comparison');
        const switched = comparison.locator('[data-service="pstn"]');
        const leased = comparison.locator('[data-service="leased"]');
        const leasedPaths = leased.locator('[data-leased-path]');
        const pathGeometry = () => leasedPaths.evaluateAll(paths => paths.map(path => path.getAttribute('d')));
        const initialRoute = await pathGeometry();
        assert.ok(initialRoute.length > 0 && initialRoute.every(Boolean), 'drawn leased connection');

        async function check(phase) {
          const connected = phase === 'connected' || phase === 'silent';
          const payload = phase === 'connected';
          assert.equal(await comparison.getAttribute('data-phase-label'), phase);
          assert.equal(await switched.getAttribute('data-allocated'), String(connected));
          assert.equal(await switched.locator('.pstn-crosspoint').count() > 0, connected);
          assert.equal(await leased.getAttribute('data-allocated'), 'true');
          assert.deepEqual(await pathGeometry(), initialRoute, 'fixed leased connection during ' + phase);
          assert.equal(await switched.locator('[data-signal="digits"]').count() > 0, phase === 'dialling');
          assert.equal(await leased.locator('[data-signal="digits"]').count(), 0);
          for (const service of [switched, leased]) {
            assert.equal(await service.locator('[data-signal="payload"]').count() > 0, payload);
          }
          if (viewport.width === 1280) await checkProjection(page, 'dedicated-lines ' + phase);
          else await checkWidth(page, 'dedicated-lines ' + phase);
        }

        await check('ready');
        for (const phase of ['dialling', 'connected', 'silent', 'released']) {
          await page.keyboard.press('ArrowRight');
          await check(phase);
        }
        await page.keyboard.press('ArrowLeft');
        await check('silent');
        await page.locator('[data-action="reset"]').click();
        await check('ready');
      });
    }
  });
}

export function mechanismChecks(entry) {
  test('visible ports, signals and buffer counts track the predicted state at both sizes', options, async () => {
    const { chromium } = createRequire(import.meta.url)(moduleName);
    const browser = await chromium.launch({ channel:'chrome' });
    try {
      for (const viewport of [{width:1280,height:720},{width:390,height:844}]) {
        const page = await browser.newPage({viewport,reducedMotion:'reduce'});
        const failures = [];
        page.on('pageerror',e=>failures.push(e.message));
        const go = async id => {
          await page.goto(entry+'#'+id);
          await page.locator('#stage h1').waitFor();
        };
        const advance = () => page.locator('[data-action="advance"]').click();
        const step = () => page.locator('[data-tr-next]').click();
        const back = () => page.locator('[data-tr-prev]').click();
        const reset = () => page.locator('[data-tr-reset]').click();
        const fit = async id => {
          const fits = await page.evaluate(() => {
            const article=document.querySelector('#stage article').getBoundingClientRect();
            const footer=document.querySelector('.controls').getBoundingClientRect();
            return document.documentElement.scrollWidth <= innerWidth+1 && (innerWidth<700 || article.bottom<=footer.top+2);
          });
          assert.ok(fits,id+' at '+viewport.width);
        };
        await go('switch-learning');
        const addresses = () => page.locator('.tr-side tbody td').allTextContents();
        const sending = () => page.locator('.tr-port[data-state="sending"]').evaluateAll(ports => ports.map(p => p.dataset.port));
        assert.deepEqual(await addresses(),['—','—','—']);
        await advance();
        assert.deepEqual(await addresses(),['A','—','—']);
        await advance();
        assert.equal(await page.locator('.tr-drawing .tr-arrow.return').count(),2);
        assert.deepEqual(await sending(), ['2','3']);
        await advance();
        assert.deepEqual(await addresses(),['A','—','B']);
        await advance();
        assert.equal(await page.locator('.tr-drawing .tr-arrow.return').count(),1);
        assert.deepEqual(await sending(), ['1']);
        await advance();
        assert.equal(await page.locator('.tr-envelope').innerText(),'Source A\nDestination B');
        await advance();
        assert.deepEqual(await addresses(),['A','—','B']);
        await advance();
        assert.match(await page.locator('.frame-note').innerText(),/Only port 3/);
        assert.equal(await page.locator('[data-outgoing-port="3"]').count(),1);
        assert.equal(await page.locator('[data-outgoing-port]').count(),1);
        assert.deepEqual(await sending(), ['3']);
        assert.match(await page.locator('.tr-side .tr-match').innerText(), /P3\s+B/);
        await fit('switch-learning');
        await page.locator('[data-action="reset"]').click();
        assert.deepEqual(await addresses(),['—','—','—']);

        await go('bridge-repeater');
        assert.equal(await page.locator('.tr-stop').count(),1);
        await advance();
        assert.equal(await page.locator('.tr-stop').count(),0);
        assert.equal(await page.locator('.tr-arrow.return').count(),1);
        await go('repeater-signal');
        assert.equal(await page.locator('.tr-wave').count(),3);

        await go('router-next-hop');
        assert.equal(await page.locator('.tr-match').count(),0);
        await advance();
        assert.match(await page.locator('.tr-match').innerText(),/East/);
        await advance();
        assert.equal(await page.locator('.tr-match').count(),0);
        await advance();
        assert.match(await page.locator('.tr-match').innerText(),/West/);
        await fit('router-next-hop');

        await go('collision-lab');
        const matchesModel = await page.evaluate(() => {
          for (const timing of ['together','later']) {
            for (const backoff of ['same','different']) {
              const model=window.Section2Models.ethernetTrace({mode:'shared',timing,backoff});
              const view=window.TransportDiagrams.collisionStates(timing,backoff);
              if (new Set(view.map(v=>v.modelStep)).size!==model.length) return false;
              if (view.some(v=>v.slots && v.slots.join()!==model[v.modelStep].slots.join())) return false;
              if (view.some(v=>v.wave==='overlap' && !model[v.modelStep].collision)) return false;
              if (view.some(v=>v.wave==='jam' && !model[v.modelStep].jam)) return false;
            }
          }
          return true;
        });
        assert.ok(matchesModel,'display events follow the shared Ethernet model');

        await step();
        assert.equal(await page.locator('.tr-channel .tr-arrow').count(),1);
        await step();
        assert.equal(await page.locator('.tr-channel .tr-arrow').count(),2);
        await step();
        assert.equal(await page.locator('.tr-burst').count(),1);
        await step();
        assert.equal(await page.locator('.tr-jam').count(),1);
        await back();
        assert.equal(await page.locator('.tr-burst').count(),1);
        await page.selectOption('[name=backoff]','same');
        while(await page.locator('[data-tr-next]').isEnabled()) await step();
        assert.equal(await page.locator('.tr-burst').count(),1);
        await fit('equal backoff');
        await page.selectOption('[name=timing]','later');
        await step(); await step();
        assert.match(await page.locator('.tr-stations').innerText(),/Defers/);
        assert.equal(await page.locator('.tr-burst').count(),0);
        await reset();
        assert.equal(await page.locator('[data-tr-prev]').isDisabled(),true);
        while(await page.locator('[data-tr-next]').isEnabled()) await step();
        assert.match(await page.locator('.tr-readout h2').innerText(),/B retries/);
        await fit('different backoff');

        await go('stream-buffer-lab');
        for(const amount of [6,4,2,0,2]){
          await step();
          assert.equal(await page.locator('.incoming [role=meter]').getAttribute('aria-valuenow'),'2');
          assert.equal(await page.locator('.incoming [role=meter] > div').evaluate(bar=>Math.round(parseFloat(bar.style.width)*48/100)),2);
          assert.match(await page.locator('.tr-storage').innerText(),new RegExp(amount+' Mbit stored'));
        }
        assert.equal(await page.locator('.played [role=meter]').getAttribute('aria-valuenow'),'0');
          assert.equal(await page.locator('.played [role=meter] > div').evaluate(bar=>Math.round(parseFloat(bar.style.width)*48/100)),0);
        assert.match(await page.locator('.tr-readout h2').innerText(),/stalled/);
        await back();
        assert.equal(await page.locator('.played [role=meter]').getAttribute('aria-valuenow'),'4');
          assert.equal(await page.locator('.played [role=meter] > div').evaluate(bar=>Math.round(parseFloat(bar.style.width)*48/100)),4);
        await page.selectOption('[name=arrival]','6');
        await page.selectOption('[name=source]','live');
        await step();
        assert.equal(await page.locator('.incoming [role=meter]').getAttribute('aria-valuenow'),'4');
          assert.equal(await page.locator('.incoming [role=meter] > div').evaluate(bar=>Math.round(parseFloat(bar.style.width)*48/100)),4);
        await reset();
        assert.equal(await page.locator('[name=source]').inputValue(),'demand');
        assert.match(await page.locator('.tr-storage').innerText(),/8 Mbit stored/);
        await fit('stream-buffer-lab');
        assert.deepEqual(failures,[]);
        await page.close();
      }
    } finally { await browser.close(); }
  });
}
