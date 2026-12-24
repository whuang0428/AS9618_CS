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
function messageRoutes(svg, names) {
  return svg.evaluate((el, names) => {
    const devices = [...el.querySelectorAll('.ns-symbol:has(.ns-case):not(:has(.ns-port))')];
    function endpoint(point) {
      for (const device of devices) {
        const box = device.getBoundingClientRect();
        if (point.x < box.left - 1 || point.x > box.right + 1 || point.y < box.top - 1 || point.y > box.bottom + 1) continue;
        if (names) return names[devices.indexOf(device)];
        if (device.querySelector('.ns-led')) return 'server';
        return device === devices[0] ? 'A' : 'B';
      }
      const pool = el.querySelector('.ns-provider')?.getBoundingClientRect();
      if (pool && Math.abs(point.x - pool.left) < 1 && point.y >= pool.top && point.y <= pool.bottom) return 'pool';
      return 'unattached';
    }
    return [...el.querySelectorAll('line.ns-message')].map(line => {
      const head = line.nextElementSibling;
      const reply = line.classList.contains('ns-return');
      const start = line.getPointAtLength(0).matrixTransform(line.getScreenCTM());
      const tip = new DOMPoint(0, 0).matrixTransform(head.getScreenCTM());
      const end = line.getPointAtLength(line.getTotalLength()).matrixTransform(line.getScreenCTM());
      if (!head.matches('.ns-arrow.ns-message') || head.classList.contains('ns-return') !== reply ||
          Math.hypot(end.x - tip.x, end.y - tip.y) > 0.1) return 'missing or misplaced arrow';
      return [reply ? 'reply' : 'request', endpoint(start), endpoint(tip)];
    });
  }, names);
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
      const checkSubnets = async (first,second) => {
        assert.deepEqual(await page.locator('.ip-comparison dl div:last-child dd').allTextContents(),[first,second]);
        assert.ok(await page.locator('.visual').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
      };
      await click('[data-compare]');
      await checkSubnets('192.168.8.64/26','192.168.8.64/26');
      assert.deepEqual(await page.locator('.internet-bits mark').allTextContents(),['01','01']);
      await select('[data-destination]', '192.168.8.140');
      assert.equal(await page.locator('.ip-comparison').count(),0);
      await click('[data-compare]');
      await checkSubnets('192.168.8.64/26','192.168.8.128/26');
      assert.deepEqual(await page.locator('.internet-bits mark').allTextContents(), ['01', '10']);
      assert.match(await read('.internet-result'), /frame to the router/);
      await select('[data-prefix]', '24');
      await click('[data-compare]');
      await checkSubnets('192.168.8.0/24','192.168.8.0/24');
      assert.equal(await page.locator('.internet-bits mark').count(), 0);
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

  test('URL examples preserve their delimiters and change only the final path segment', options, async () => {
    for (const viewport of [{width:1280,height:720}, {width:320,height:844}]) {
      await withChapter(entry, viewport, async page => {
        await page.goto(entry + '#url-parts');
        const addresses = page.locator('.url-address');
        const coast = 'https://atlas.example/maps/coast';
        assert.equal(await addresses.innerText(),coast);
        assert.deepEqual(await page.locator('.url-parts code').allTextContents(),['https','atlas.example','/maps/coast']);
        assert.ok(await page.locator('.visual').evaluate(el => el.scrollWidth <= el.clientWidth + 1));
        await page.click('[data-action="advance"]');
        assert.deepEqual(await addresses.evaluateAll(rows => rows.map(row => row.innerText)),
          [coast,'https://atlas.example/maps/rivers']);
        assert.deepEqual(await addresses.locator('mark').allTextContents(),['coast','rivers']);
        for (const row of await addresses.all()) {
          const url = new URL(await row.innerText());
          assert.equal(await row.locator('.url-origin').textContent(),url.origin);
          assert.equal(await row.locator('.url-path').textContent(),url.pathname);
          assert.ok(await row.locator('.url-origin, .url-path').evaluateAll(parts =>
            parts.every(part => {
              const {height} = part.getBoundingClientRect();
              return height > 0 && height <= parseFloat(getComputedStyle(part).lineHeight);
            })));
        }
        assert.ok(await page.locator('.visual').evaluate(el => el.scrollWidth <= el.clientWidth + 1));
        await page.click('[data-action="reset"]');
        assert.equal(await addresses.innerText(),coast);
      });
    }
  });

  test('DNS messages join the correct lifelines and local events have no arrows', options, async () => {
    for (const viewport of [{width:1280, height:720}, {width:320, height:844}]) {
      await withChapter(entry, viewport, async page => {
        const checkChart = async expected => {
          const routes = await page.locator('.internet-sequence').evaluate(chart => {
            const centres = [...chart.querySelectorAll('.sequence-head b')].map(node => {
              const box = node.getBoundingClientRect();
              return box.left + box.width / 2;
            });
            const endpoint = x => centres.findIndex(centre => Math.abs(x - centre) < 1);
            return [...chart.querySelectorAll('.exchange')].map(row => {
              const label = row.querySelector('.exchange-label').getBoundingClientRect();
              const box = row.getBoundingClientRect();
              if (label.left < box.left - 1 || label.right > box.right + 1 || label.bottom > box.bottom + 1) return 'overflow';
              const arrow = row.querySelector('.exchange-line');
              if (!arrow) return row.classList[1];
              const line = arrow.getBoundingClientRect();
              if (line.top < label.bottom - 1 || parseFloat(getComputedStyle(arrow,'::after').borderLeftWidth) < 1) return 'missing or obscured arrow';
              const path = [endpoint(line.left),endpoint(line.right)];
              if (getComputedStyle(arrow).transform !== 'none' && new DOMMatrix(getComputedStyle(arrow).transform).a < 0) path.reverse();
              return [...path,getComputedStyle(arrow,'::before').borderTopStyle];
            });
          });
          assert.deepEqual(routes,expected);
          if (viewport.width === 1280) await checkProjection(page,'DNS sequence');
          else await checkWidth(page,'DNS sequence');
        };
        const dns = [[0,1,'solid'],[1,0,'dashed']], request = [0,2,'solid'], reply = [2,0,'dashed'];
        await page.goto(entry + '#dns-resolution');
        for (let i=0;i<3;i++) await page.click('[data-action="advance"]');
        await checkChart(['local',...dns,request,reply]);
        assert.deepEqual(await page.locator('.exchange-label').allTextContents(),
          ['Parse URL','A query · atlas.example','A record · 192.0.2.40','HTTPS GET /maps/coast','Map data']);
        await page.goto(entry + '#dns-cache-lab');
        for (const cache of ['miss','hit']) {
          await page.selectOption('[data-cache]',cache);
          for (const failure of ['none','dns','web']) {
            await page.selectOption('[data-failure]',failure);
            const events = cache==='miss' && failure==='dns' ? ['local',dns[0],'failure'] :
              ['local',...(cache==='hit' ? ['local'] : dns),request,failure==='web' ? 'failure' : reply];
            for (let i=1;i<events.length;i++) await page.click('[data-message]');
            assert.equal(await page.locator('[data-message]').isEnabled(),false);
            await checkChart(events);
          }
        }
      });
    }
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

  test('client and peer messages reach the correct devices without changing the physical LAN', options, async () => {
    for (const viewport of [{width:1280, height:720}, {width:320, height:844}]) {
      await withChapter(entry, viewport, async page => {
        const svg = page.locator('.visual .ns-svg');
        const advance = () => page.locator('[data-action="advance"]').click();
        const cables = () => svg.locator('.ns-cable').evaluateAll(lines =>
          lines.map(line => [line.x1, line.y1, line.x2, line.y2].map(c => c.baseVal.value)));
        const messages = () => messageRoutes(svg);
        const request = ['request', 'A', 'server'], reply = ['reply', 'server', 'A'];
        const askB = ['request', 'A', 'B'], fromB = ['reply', 'B', 'A'];
        await page.goto(entry + '#server-requests');
        const desks = await cables();
        assert.equal(desks.length, 3);
        assert.deepEqual(await messages(), [request]);
        assert.match(await svg.textContent(), /Locker 12: free/);
        await advance();
        assert.deepEqual(await messages(), []);
        assert.equal(await svg.locator('.ns-arrow.ns-local').count(), 1);
        assert.match(await svg.textContent(), /Locker 12: held/);
        await advance();
        assert.deepEqual(await messages(), [reply]);
        assert.deepEqual(await cables(), desks);

        await page.goto(entry + '#peer-roles');
        const peers = await cables();
        assert.equal(peers.length, 2);
        assert.deepEqual(await messages(), [askB, fromB]);
        await advance();
        assert.deepEqual(await messages(), [['request', 'B', 'A'], ['reply', 'A', 'B']]);
        await advance();
        assert.deepEqual(await messages(), [askB]);
        assert.equal(await svg.locator('.ns-break').count(), 1);
        assert.deepEqual(await cables(), peers);

        await page.goto(entry + '#service-outage');
        const lab = await cables();
        assert.equal(lab.length, 3);
        const caption = page.locator('[data-provider-result] figcaption');
        for (const model of ['server', 'peers']) {
          const server = model === 'server', holder = server ? 'server' : 'peer-b';
          await page.selectOption('[data-sharing]', model);
          for (const offline of ['none', 'peer-b', 'server']) {
            await page.selectOption('[data-offline]', offline);
            assert.equal(await svg.locator('[data-map-holder]').getAttribute('data-map-holder'), holder);
            assert.deepEqual(await messages(), []);
            assert.equal(await svg.locator('.ns-break').count(), 0);
            assert.match(await caption.innerText(), /Predict/);
            await page.locator('[data-send]').click();
            const failed = holder === offline;
            const exchange = server ? [request, reply] : [askB, fromB];
            assert.deepEqual(await messages(), failed ? exchange.slice(0, 1) : exchange);
            assert.equal(await svg.locator('.ns-break').count(), failed ? 1 : 0);
            assert.match(await caption.innerText(), failed ? /Request fails/ : /Map received/);
            assert.deepEqual(await cables(), lab);
          }
        }
        await page.locator('[data-provider-reset]').click();
        assert.deepEqual(await messages(), []);
        assert.equal(await svg.locator('.ns-off, .ns-break').count(), 0);
        assert.equal(await page.locator('[data-sharing]').inputValue(), 'server');
        await page.goto(entry + '#client-processing');
        assert.deepEqual(await messages(), [request, reply]);
      });
    }
  });

  test('thin and thick clients keep the map and app on the correct device through prediction and reveal', options, async () => {
    for (const viewport of [{width:1280, height:720}, {width:320, height:844}]) {
      await withChapter(entry, viewport, async page => {
        await page.goto(entry + '#client-processing');
        const hosts = () => page.locator('[data-survey-host]').evaluateAll(groups => groups.map(group => {
          const zone = group.querySelector('.ns-zone').getBoundingClientRect();
          const contained = [...group.querySelectorAll('.ns-symbol, text')].every(item => {
            const box = item.getBoundingClientRect();
            return box.left >= zone.left && box.right <= zone.right && box.top >= zone.top && box.bottom <= zone.bottom;
          });
          const device = group.querySelector('.ns-glass') ? 'laptop' : group.querySelector('.ns-led') ? 'server' : null;
          return [device, contained, !!group.querySelector('.ns-sheet'), !!group.querySelector('.ns-chip')];
        }));
        const server = ['server', true, true, true], laptop = ['laptop', true, true, true];
        const screens = page.locator('.visual .ns-screen');
        const captions = page.locator('.ns-survey figcaption');
        const advance = () => page.locator('[data-action="advance"]').click();
        const predict = async () => {
          assert.deepEqual(await hosts(), [server, laptop]);
          assert.deepEqual(await screens.allTextContents(), ['', '']);
          assert.deepEqual(await captions.allTextContents(), ['New distance?', 'New distance?']);
          assert.equal(await page.locator('.ns-survey .ns-break').count(), 2);
          assert.equal(await page.locator('.ns-survey .ns-message').count(), 0);
        };
        assert.deepEqual(await hosts(), [server]);
        assert.deepEqual(await screens.allTextContents(), ['5 km']);
        await advance();
        await predict();
        await advance();
        assert.deepEqual(await hosts(), [server, laptop]);
        assert.equal(await page.locator('.ns-survey .ns-break').count(), 2);
        assert.deepEqual(await screens.allTextContents(), ['…', '✓']);
        assert.deepEqual(await captions.allTextContents(), ['No reply reaches the client', 'Local tool still runs']);
        await page.locator('[data-action="previous"]').click();
        await predict();
        await page.locator('[data-action="reset"]').click();
        assert.deepEqual(await screens.allTextContents(), ['5 km']);
        assert.equal(await page.locator('.visual .ns-break').count(), 0);
      });
    }
  });

  test('cloud diagrams connect the selected resources and show only reachable replies and recoverable versions', options, async () => {
    for (const viewport of [{width:1280, height:720}, {width:320, height:844}]) {
      await withChapter(entry, viewport, async page => {
        const svg = page.locator('.visual .ns-svg');
        const advance = () => page.locator('[data-action="advance"]').click();
        await page.goto(entry + '#cloud-resources');
        const request = ['request','shop','pool'];
        assert.equal(await svg.locator('.ns-chip').count(), 4);
        assert.deepEqual(await messageRoutes(svg, ['shop']), [request]);
        await advance();
        assert.deepEqual(await messageRoutes(svg, ['shop']), [request, ['reply','pool','shop']]);
        await advance();
        assert.equal(await svg.locator('.ns-chip').count(), 0);
        assert.deepEqual(await messageRoutes(svg, ['shop']), [request]);

        await page.goto(entry + '#cloud-deployment');
        assert.deepEqual(await svg.evaluateAll(pools => pools.map(pool => {
          const edge = pool.querySelector('.ns-provider').x.baseVal.value;
          return [...pool.querySelectorAll('.ns-cable')].map(line => line.x2.baseVal.value === edge);
        })), [[true,true],[true]]);

        await page.goto(entry + '#cloud-dependence');
        const messages = () => messageRoutes(svg, ['desk','gateway','local','remote']);
        const toGateway = ['request','desk','gateway'];
        const remote = [toGateway, ['request','gateway','remote']];
        const local = [['request','desk','local']];
        const cases = {
          remote: { none: [...remote, ['reply','remote','gateway'], ['reply','gateway','desk']], internet: [toGateway], service: remote },
          local: { none: [...local, ['reply','local','desk']], internet: [...local, ['reply','local','desk']], service: local }
        };
        for (const [host, faults] of Object.entries(cases)) {
          await page.selectOption('[data-hosting]', host);
          for (const [fault, expected] of Object.entries(faults)) {
            await page.selectOption('[data-outage]', fault);
            assert.equal(await svg.locator('[data-order-host]').getAttribute('data-order-host'), host);
            assert.deepEqual(await messages(), []);
            await page.locator('[data-retrieve]').click();
            assert.deepEqual(await messages(), expected, host + ' ' + fault);
            assert.equal(await svg.locator('.ns-failed').count(), Number(fault === 'internet'));
            assert.equal(await svg.locator('.ns-off').count(), Number(fault === 'service'));
            assert.equal(await svg.locator('.ns-break').count(), Number(fault !== 'none'));
          }
        }
        await page.locator('[data-cloud-reset]').click();
        assert.deepEqual(await messages(), []);
        assert.equal(await svg.locator('.ns-break').count(), 0);

        await page.goto(entry + '#cloud-backup');
        const restore = svg.locator('line.ns-return');
        assert.equal(await restore.count(), 0);
        assert.match(await svg.textContent(), /\?/);
        await advance();
        assert.ok(await restore.evaluate(line => line.y1.baseVal.value > line.y2.baseVal.value));
        assert.match(await svg.getAttribute('aria-label'), /Restore v2/);
      });
    }
  });

  test('transmission media connect the right devices, distinguish radio from cable and trace both satellite hops', options, async () => {
    for (const viewport of [{width:1280, height:720}, {width:320, height:844}]) {
      await withChapter(entry, viewport, async page => {
        const go = id => page.goto(entry + '#' + id);
        for (const id of ['signal-carriers','copper-and-fibre','transmission-media-summary']) {
          await go(id);
          assert.ok(await page.locator('.visual').evaluate(el => el.scrollWidth <= el.clientWidth), id);
        }
        for (const id of ['radio-wifi','wired-wireless-choice']) {
          await go(id);
          const connections = await page.locator('.tr-drawing').evaluate(svg => {
            const devices = [...svg.querySelectorAll('.tr-device > :first-child')];
            function endpoint(path, length) {
              const point = path.getPointAtLength(length).matrixTransform(path.getScreenCTM());
              return devices.findIndex(device => {
                const p = point.matrixTransform(device.getScreenCTM().inverse());
                return device.isPointInFill(p) || device.isPointInStroke(p);
              });
            }
            return [...svg.querySelectorAll('.tr-radio-link, .tr-wire')].map(path =>
              [path.classList.contains('tr-wire') ? 'cable' : 'radio', endpoint(path,0), endpoint(path,path.getTotalLength())]);
          });
          assert.deepEqual(connections, id === 'radio-wifi'
            ? [['radio',0,1],['cable',1,2]]
            : [['cable',0,1],['cable',1,2],['cable',1,4],['radio',3,4]]);
        }
        for (const id of ['microwave-link','satellite-relay']) {
          await go(id);
          await page.locator('.tr-medium img').evaluate(img => img.decode());
          const beams = await page.locator('.tr-beams').evaluate((svg, relay) => {
            const image = svg.previousElementSibling.getBoundingClientRect(), overlay = svg.getBoundingClientRect();
            if (['x','y','width','height'].some(key => Math.abs(image[key] - overlay[key]) > 1)) return 'misaligned';
            if (!svg.querySelector('marker[orient="auto"]')) return 'missing direction';
            if (relay !== Boolean(svg.querySelector('.tr-separate-link'))) return 'incorrect separate link';
            // Antenna positions in the original 1100 × 619 illustrations.
            const sites = relay
              ? [[115,392,'shore'],[519,126,'receiver'],[580,128,'transmitter'],[790,437,'ship']]
              : [[185,261,'Transmitter'],[914,264,'Receiver']];
            const site = p => sites.find(([x,y]) => Math.hypot(x-p.x, y-p.y) < 7)?.[2];
            if (!relay) {
              const labels = [...svg.querySelectorAll('text')];
              for (const [x, , name] of sites) {
                const box = labels.find(el => el.textContent === name)?.getBBox();
                if (!box || Math.abs(box.x + box.width/2 - x) > 40) return 'misplaced ' + name;
              }
            }
            return [...svg.querySelectorAll('.tr-beam')].map(path => {
              const [start, mid, end] = path.points;
              const style = getComputedStyle(path);
              if (!style.markerMid.includes('#tr-direction') || mid.x <= start.x || mid.x >= end.x) return 'missing direction';
              if (Math.hypot(mid.x - (start.x+end.x)/2, mid.y - (start.y+end.y)/2) > 1) return 'off-centre arrow';
              if (!relay && Math.abs(end.y - start.y) >= 5) return 'not horizontal';
              const painted = distance => path.isPointInStroke(path.getPointAtLength(distance));
              // A one-unit sliver at the receiver can disappear when the picture is scaled down.
              if (style.strokeDasharray === 'none' || ![1,6,12].every(d => painted(d) && painted(path.getTotalLength()-d))) return 'missing end dash';
              return [path.nextElementSibling.textContent, site(start), site(end)];
            });
          }, id === 'satellite-relay');
          assert.deepEqual(beams, id === 'microwave-link' ? [['Clear line of sight','Transmitter','Receiver']] :
            [['Uplink','shore','receiver'], ['Downlink','transmitter','ship']]);
        }
        await go('cell-phone-network');
        const fixedLinks = () => page.locator('.wire.cell-link').evaluateAll(paths => paths.map(p => p.getAttribute('d')));
        const network = await fixedLinks();
        assert.equal(network.length, 3);
        let overlapPosition;
        for (const [step, station] of ['A','A','B','B'].entries()) {
          if (step) await page.locator('[data-action="advance"]').click();
          assert.deepEqual(await fixedLinks(), network, 'station and operator links stay in place');
          const radio = await page.locator('.wire.radio').evaluate(path => {
            const svg = path.ownerSVGElement;
            const labels = [...svg.querySelectorAll('text')].map(el => el.getBoundingClientRect());
            for (let d = 0; d < path.getTotalLength(); d++) {
              const p = path.getPointAtLength(d).matrixTransform(path.getScreenCTM());
              if (labels.some(b => p.x > b.left && p.x < b.right && p.y > b.top && p.y < b.bottom)) throw Error('Radio link crosses a label');
            }
            const phone = svg.querySelector('.cell-phone');
            const corners = phone.getBoundingClientRect();
            const inside = (shape, point) => shape.isPointInFill(point.matrixTransform(shape.getScreenCTM().inverse()));
            const coverage = [...svg.querySelectorAll('.coverage')].map(cell =>
              [corners.left, corners.right].every(x => [corners.top, corners.bottom].every(y => inside(cell, new DOMPoint(x,y)))));
            const start = path.getPointAtLength(0).matrixTransform(path.getScreenCTM());
            const end = path.getPointAtLength(path.getTotalLength());
            const antenna = [...svg.querySelectorAll('.antenna')].find(a => inside(a, start));
            return {
              station: antenna?.closest('[data-station]').dataset.station,
              reachesPhone: inside(phone.querySelector('rect'), end.matrixTransform(path.getScreenCTM())),
              position: [corners.left, corners.top], coverage, dashed: getComputedStyle(path).strokeDasharray !== 'none'
            };
          });
          assert.equal(radio.station, station);
          assert.ok(radio.dashed && radio.reachesPhone, 'one dashed radio link reaches the phone');
          assert.deepEqual(radio.coverage, [step < 3, step > 0], 'the whole phone fits in the indicated cells');
          if (step === 1) overlapPosition = radio.position;
          if (step === 2) assert.deepEqual(radio.position, overlapPosition, 'handover without moving the phone');
          assert.match(await page.locator('.cell-legend').textContent(), new RegExp('radio link to ' + station));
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
        assert.ok(await campus.evaluate(svg => {
          const link = svg.querySelector('[data-edge="north-pc-wap"] .ns-wireless');
          const wap = svg.querySelector('[data-device="north-wap"] .ns-case');
          const end = link.getPointAtLength(link.getTotalLength()).matrixTransform(link.getScreenCTM());
          return wap.isPointInFill(end.matrixTransform(wap.getScreenCTM().inverse()));
        }), 'radio link reaches the access point');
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

  async function checkExchange(figure, connections) {
    const result = await figure.evaluate(root => {
      const all = selector => [...root.querySelectorAll(selector)];
      const centre = circle => [circle.cx.baseVal.value, circle.cy.baseVal.value].join(',');
      const ends = path => [0, path.getTotalLength()].map(distance => {
        const point = path.getPointAtLength(distance);
        return [Math.round(point.x), Math.round(point.y)].join(',');
      });
      const wires = all('[data-line]').flatMap(ends);
      const junction = centre(root.querySelector('.pstn-junction'));
      const ports = all('.pstn-socket').map(centre);
      const active = all('.in-call').flatMap(ends);
      return {
        branches: wires.filter(point => point === junction).length,
        attached: ports.filter(point => wires.includes(point)).length,
        active: ports.filter(point => active.includes(point)).sort(),
        selected: all('.pstn-socket.selected').map(centre).sort(),
        switched: all('.pstn-crosspoint').flatMap(ends).sort()
      };
    });
    assert.equal(result.branches, 3, 'phone and modem share one local line');
    assert.equal(result.attached, 5, 'installed lines meet all exchange ports');
    assert.equal(result.selected.length, 2 * connections);
    assert.deepEqual(result.selected, result.active, 'only ports on the active route are selected');
    assert.deepEqual(result.switched, result.selected, 'switch connections meet the selected ports');
  }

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
          await checkExchange(figure, contacts);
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
          await checkExchange(switched, connected ? 2 : 0);
          assert.equal(await leased.getAttribute('data-allocated'), 'true');
          assert.deepEqual(await pathGeometry(), initialRoute, 'fixed leased connection during ' + phase);
          assert.equal(await switched.locator('[data-signal="digits"]').count() > 0, phase === 'dialling');
          if (phase === 'dialling') {
            const digits = await switched.locator('[data-signal="digits"]').boundingBox();
            const line = await switched.locator('[data-line="local-line"]').boundingBox();
            assert.ok(digits.x + digits.width < line.x, 'dialling signal leaves the local line visible');
          }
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
  test('web and mail packets share one first hop and follow directed links to different servers', options, async () => {
    for (const viewport of [{width:1280,height:720}, {width:320,height:844}]) {
      await withChapter(entry, viewport, async page => {
        await page.goto(entry + '#internet-and-web');
        const diagram = page.locator('.internet-figure svg');
        const network = ['laptop-entry','entry-upper','upper-exit','exit-web','entry-lower','lower-exit','exit-mail'];
        for (const [step,expected] of [[],['web','web','web','web'],['shared','web','web','web','mail','mail','mail']].entries()) {
          if (step) await page.click('[data-action="advance"]');
          const hops = await diagram.evaluate(svg => {
            const names = ['laptop','entry','upper','lower','exit','web','mail'];
            const nodes = [...svg.querySelectorAll('.ns-symbol, .machine')].map(el =>
              (el.matches('.machine') ? el.parentElement : el).transform.baseVal.getItem(0).matrix);
            const name = p => names[nodes.findIndex(m => m.e===p.x && m.f===p.y)];
            return [...svg.querySelectorAll('.packet-hop')].map(group => {
              const line = group.querySelector('.wire'), tip = group.querySelector('.net-direction');
              const length = line.getTotalLength(), from = line.getPointAtLength(0), to = line.getPointAtLength(length);
              const link = name(from) + '-' + name(to);
              if (!tip) return [link,null];
              const m = svg.getScreenCTM().inverse().multiply(tip.getScreenCTM());
              const mid = line.getPointAtLength(length/2);
              if (Math.hypot(m.e-mid.x,m.f-mid.y) > .1 || m.a*(to.x-from.x)+m.b*(to.y-from.y) < length-.1) return [link,'misaligned'];
              const style = getComputedStyle(line);
              if (style.stroke !== getComputedStyle(tip).fill || (style.strokeDasharray !== 'none') !== group.classList.contains('mail')) return [link,'wrong style'];
              return [link,group.classList[1]];
            });
          });
          assert.deepEqual(hops,network.map((link,i) => [link,expected[i] ?? null]));
          if (viewport.width === 1280) await checkProjection(page,'internet-and-web');
          else await checkWidth(page,'internet-and-web');
        }
      });
    }
  });

  test('network hardware traces follow complete links and filtering leaves the outgoing cable idle', options, async () => {
    for (const viewport of [{width:1280,height:720}, {width:320,height:844}]) {
      await withChapter(entry, viewport, async page => {
        const go = id => page.goto(entry + '#' + id);
        const advance = () => page.locator('[data-action="advance"]').click();
        const drawing = page.locator('.visual .tr-drawing');
        // Compare the actual trace with each cable in either direction, including its bends.
        const traces = () => drawing.evaluate(svg => {
          const cables = [...svg.querySelectorAll('.tr-wire')];
          return [...svg.querySelectorAll('.tr-arrow')].map(path => {
            const marker = svg.querySelector('marker#' + (path.classList.contains('return') ? 'tr-return' : 'tr-forward'));
            if (!marker || marker.refX.baseVal.value !== marker.viewBox.baseVal.width || getComputedStyle(path).markerEnd === 'none') return 'missing tip';
            const length = path.getTotalLength();
            for (const [i, cable] of cables.entries()) {
              if (Math.abs(cable.getTotalLength() - length) > .1) continue;
              for (const direction of [1,-1]) {
                if ([0,.25,.5,.75,1].every(t => {
                  const p = path.getPointAtLength(length*t);
                  const q = cable.getPointAtLength(length*(direction === 1 ? t : 1-t));
                  return Math.hypot(p.x-q.x,p.y-q.y) < .1;
                })) return direction*(i+1);
              }
            }
            return 'detached';
          });
        });
        await go('switch-draw');
        assert.equal(await drawing.locator('.tr-wire').count(),5);
        assert.equal(await drawing.locator('.tr-port').count(),4);
        assert.deepEqual(await traces(),[]);
        await go('bridge-hardware');
        assert.equal(await drawing.locator('[data-device="adapter"]').count(),2);
        assert.equal(await drawing.locator('.tr-wire').count(),3);
        for (const [id, steps] of Object.entries({
          'switch-learning': [[],[1],[-2,-3],[3],[-1],[],[1],[-3]],
          'bridge-repeater': [[1,2],[1,2,3]],
          'router-next-hop': [[1],[1,2],[-2],[-2,-1]],
          'bit-streaming': [[1],[2],[1,2]],
          'real-time-chain': [[1],[2],[1,2]]
        })) {
          await go(id);
          for (const [i, expected] of steps.entries()) {
            if (i) await advance();
            assert.deepEqual(await traces(), expected, id + ' step ' + (i+1));
            if (id==='bit-streaming' || id==='real-time-chain') {
              const [send,deliver] = id==='bit-streaming' ? ['Send','Deliver'] : ['Upload','Relay'];
              const actions = [[send+' A'],[deliver+' A'],[send+' B',deliver+' B']][i];
              assert.deepEqual(await drawing.locator('.tr-transfer').allTextContents(),actions);
              assert.deepEqual(await page.locator('.tr-receiver b').allTextContents(),
                [['Empty','Waiting'],['A','Waiting'],['B','A']][i]);
              const description = await drawing.getAttribute('aria-label');
              assert.ok(actions.every(action=>description.includes(action)));
            }
          }
        }
        await go('ip-interface');
        assert.equal(await page.locator('[data-device="tablet"]').count(),1);
        await go('why-subnet');
        assert.equal(await page.locator('.arrow-tip').count(),2);
        await advance();
        assert.equal(await page.locator('.arrow-tip').count(),1);
        assert.equal(await page.locator('.net-stop').textContent(), 'Blocked');
        assert.equal(await page.locator('.wire.fault').count(),0);
        assert.ok(await page.locator('.wire.active').evaluate(path => {
          const router = path.ownerSVGElement.querySelector('.ns-symbol').getBoundingClientRect();
          return Math.abs(path.getBoundingClientRect().right - router.left) < 1;
        }));
        await advance();
        assert.equal(await page.locator('.arrow-tip').count(),0);
        assert.equal(await page.locator('.net-stop').count(),0);
        assert.equal(await page.locator('.wire.fault').count(),1);
      });
    }
  });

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
        const checkHeader = async (destination, source, selected) => {
          assert.deepEqual(await page.locator('.tr-envelope span').allTextContents(),
            ['Destination MAC '+destination, 'Source MAC '+source]);
          assert.deepEqual(await page.locator('.tr-envelope .tr-selected').allTextContents(),
            selected ? [selected] : []);
        };
        const sending = () => page.locator('.tr-port[data-state="sending"]').evaluateAll(ports => ports.map(p => p.dataset.port));
        await checkHeader('B','A');
        assert.deepEqual(await addresses(),['—','—','—']);
        await advance();
        await checkHeader('B','A','Source MAC A');
        assert.deepEqual(await addresses(),['A','—','—']);
        await advance();
        await checkHeader('B','A','Destination MAC B');
        assert.equal(await page.locator('.tr-drawing .tr-arrow.return').count(),2);
        assert.deepEqual(await sending(), ['2','3']);
        await advance();
        await checkHeader('A','B','Source MAC B');
        assert.deepEqual(await addresses(),['A','—','B']);
        await advance();
        await checkHeader('A','B','Destination MAC A');
        assert.equal(await page.locator('.tr-drawing .tr-arrow.return').count(),1);
        assert.deepEqual(await sending(), ['1']);
        await advance();
        await checkHeader('B','A');
        await advance();
        await checkHeader('B','A','Source MAC A');
        assert.deepEqual(await addresses(),['A','—','B']);
        await advance();
        await checkHeader('B','A','Destination MAC B');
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
              if (view.some(v=>['overlap','detected'].includes(v.wave) && !model[v.modelStep].collision)) return false;
              if (view.some(v=>v.wave==='jam' && !model[v.modelStep].jam)) return false;
            }
          }
          return true;
        });
        assert.ok(matchesModel,'display events follow the shared Ethernet model');

        // Read the actual arrow tips relative to the two ends of the single cable.
        const signalFronts = () => page.locator('.tr-channel svg').evaluate(svg => {
          const [cable] = svg.querySelectorAll('.tr-wire');
          const {x, width, y} = cable.getBBox();
          const fronts = [...svg.querySelectorAll('.tr-arrow')].map(path => {
            const start = path.getPointAtLength(0);
            const tip = path.getPointAtLength(path.getTotalLength());
            const reverse = path.classList.contains('return');
            if (getComputedStyle(path).markerEnd === 'none' || start.x !== (reverse ? x+width : x) ||
                (reverse ? tip.y <= y : tip.y >= y) || tip.x < x || tip.x > x+width) {
              throw Error('Missing or misplaced signal arrow');
            }
            return tip.x-x;
          });
          const zone = svg.querySelector('.tr-overlap')?.getBBox();
          if (fronts.length === 2 && fronts[0] > fronts[1]) {
            if (zone?.x !== x+fronts[1] || zone.width !== fronts[0]-fronts[1]) throw Error('Incorrect collision extent');
          } else if (zone) throw Error('Premature collision');
          return {fronts,width};
        });
        assert.equal(await page.locator('.tr-channel .tr-wire').count(),1);
        await step();
        const {fronts:[lead], width} = await signalFronts();
        assert.ok(lead > 0 && lead < width);
        await step();
        const {fronts:[earlyA,earlyB]} = await signalFronts();
        assert.ok(lead < earlyA && earlyA < earlyB && earlyB < width);
        assert.equal(earlyA-lead,width-earlyB);
        await step();
        const {fronts:[lateA,lateB]} = await signalFronts();
        assert.ok(lateB > 0 && lateA > lateB && lateA < width);
        assert.equal(lateA-earlyA,earlyB-lateB);
        assert.equal(await page.locator('.tr-burst').count(),1);
        await step();
        assert.equal(await page.locator('.tr-jam .tr-arrow').count(),2);
        const {fronts:[jamA,jamB]} = await signalFronts();
        assert.ok(jamA > 0 && jamA < jamB && width-jamB > jamA);
        await fit('detect and jam');
        await back();
        assert.equal(await page.locator('.tr-burst').count(),1);
        await page.selectOption('[name=backoff]','same');
        for (let i=0;i<6;i++) await step();
        const {fronts:[retryA,retryB]} = await signalFronts();
        assert.ok(retryA < retryB && retryA === width-retryB);
        await step();
        assert.deepEqual((await signalFronts()).fronts,[width,0]);
        assert.match(await page.locator('.tr-readout').innerText(),/jam signal.*0 to 3 slots/);
        assert.equal(await page.locator('.tr-burst').count(),1);
        await fit('equal backoff');
        await page.selectOption('[name=timing]','later');
        await step(); await step();
        assert.match(await page.locator('.tr-stations').innerText(),/Defers/);
        assert.deepEqual((await signalFronts()).fronts,[width]);
        assert.equal(await page.locator('.tr-burst').count(),0);
        await step();
        assert.deepEqual((await signalFronts()).fronts,[0]);
        await reset();
        assert.equal(await page.locator('[data-tr-prev]').isDisabled(),true);
        while(await page.locator('[data-tr-next]').isEnabled()) await step();
        assert.match(await page.locator('.tr-readout h2').innerText(),/B retries/);
        await fit('different backoff');

        const checkBuffer = async (values,scale) => {
          const meters = await page.locator('.tr-buffer-ledger [role=meter]').evaluateAll(items =>
            items.map(el => [el.getAttribute('aria-label'),Number(el.getAttribute('aria-valuenow')),
              el.getAttribute('aria-valuetext'),Number(el.getAttribute('aria-valuemax')),
              Math.round(parseFloat(el.firstElementChild.style.width)*Number(el.getAttribute('aria-valuemax'))/100)]));
          const names = ['Buffer at start','Data received','Data played','Buffer at end'];
          assert.deepEqual(meters,values.map((n,i)=>[names[i],n,n+' Mbit',scale,n]));
        };
        await go('buffer-balance');
        await checkBuffer([6,0,0,6],12);
        await advance();
        await checkBuffer([6,5,4,7],12);
        await advance();
        await checkBuffer([7,2,4,5],12);
        await go('stream-buffer-lab');
        await checkBuffer([8,0,0,8],48);
        for(const values of [[8,2,4,6],[6,2,4,4],[4,2,4,2],[2,2,4,0],[0,2,0,2]]){
          await step();
          await checkBuffer(values,48);
          assert.match(await page.locator('.tr-storage').innerText(),new RegExp(values[3]+' Mbit stored'));
        }
        assert.match(await page.locator('.tr-readout h2').innerText(),/stalled/);
        await back();
        await checkBuffer([2,2,4,0],48);
        await page.selectOption('[name=arrival]','6');
        await page.selectOption('[name=source]','live');
        await step();
        await checkBuffer([8,4,4,8],48);
        assert.match(await page.locator('.tr-readout').innerText(),/6 Mbit\/s.*4 Mbit\/s/);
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
