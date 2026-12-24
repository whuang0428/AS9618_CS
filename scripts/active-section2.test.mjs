import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {test} from 'node:test';
import {readSection2Deck} from './course-v3-section2-deck-contract.mjs';

const runtime = process.env.AS9618_PLAYWRIGHT_MODULE;
const skip = runtime ? false : 'Set AS9618_PLAYWRIGHT_MODULE to run the offline Chrome check.';
const entry = new URL('../web/course-v3/section-2/index.html', import.meta.url).href;

test('Section 2 · each topology has the required links and no unmarked crossings', () => {
  const slides = new Map(readSection2Deck().map(s=>[s.id,s]));
  const frame = (id,n=0)=>slides.get(id).frames[n].html;
  const bus = frame('bus-path');
  assert.equal(bus.match(/class="stop"/g).length,2);
  assert.equal(bus.match(/class="net-tap"/g).length,3);
  for (const [html,links] of [
    [bus,'Aa ab Bb bc Cc la cr'],
    [frame('star-path'),'AS SB SC SD'],
    [frame('mesh-path'),'AB AC AD BC BD CD'],
    [frame('mesh-path',1),'AR AT RU TU UB'],
    [frame('hybrid-path'),'AL CL LR LM MR RB RD'],
    [slides.get('topology-transfer').task.sampleDiagram,'AX BX XH YH XY AY']
  ]) {
    const edges = [...html.matchAll(/<line data-link="(\w\w)"[^>]+>/g)];
    assert.deepEqual(edges.map(m=>m[1]).sort(),links.split(' ').sort());
    const points = new Map();
    for (const [tag,link] of edges) {
      const coords = [...tag.matchAll(/[xy][12]="(\d+)"/g)].map(m=>Number(m[1]));
      assert.equal(coords.length,4);
      for (const [i,node] of [...link].entries()) {
        const point = coords.slice(2*i,2*i+2);
        if (points.has(node)) assert.deepEqual(points.get(node),point,node);
        points.set(node,point);
      }
    }
    const side = ([x,y],[u,v],[a,b]) => Math.sign((u-x)*(b-y)-(v-y)*(a-x));
    for (const [,ab] of edges) for (const [,cd] of edges) {
      if (cd<=ab || [...cd].some(k=>ab.includes(k))) continue;
      const [a,b,c,d] = [...ab+cd].map(key=>points.get(key));
      assert.ok(side(a,b,c)*side(a,b,d)>=0 || side(c,d,a)*side(c,d,b)>=0,ab+' crosses '+cd);
    }
  }
});

test('Section 2 · the Ethernet trace and all three frame views use the same five fields', () => {
  const models = createRequire(import.meta.url)('../web/course-v3/section-2/models.js');
  const [{fields}] = models.ethernetTrace({topic:'frames'});
  assert.deepEqual(fields,['Destination MAC','Source MAC','EtherType','Payload + pad','FCS']);
  const slide = readSection2Deck().find(s=>s.id==='ethernet-frame');
  assert.match(slide.visual,/not to scale/);
  assert.equal(slide.frames.length,3);
  for (const {html} of slide.frames) {
    assert.deepEqual([...html.matchAll(/<span[^>]*>([^<]+) <b>/g)].map(m=>m[1]), fields);
  }
});

async function checkOfficeStar(svg) {
  const devices = await svg.evaluate(el=>{
    const boxes = [...el.querySelectorAll('rect')].map(rect=>{
      const name = rect.nextElementSibling.textContent;
      const {x,y,width,height} = rect.getBBox();
      return {name, touches:p=>p.x>=x && p.x<=x+width && p.y>=y && p.y<=y+height &&
        (p.x===x || p.x===x+width || p.y===y || p.y===y+height)};
    });
    return [...el.querySelectorAll('path:not(defs *)')].map(path=>{
      if (path.hasAttribute('marker-end')) throw Error('A cable is undirected');
      const at = length=>boxes.find(b=>b.touches(path.getPointAtLength(length)))?.name;
      if (at(path.getTotalLength())!=='Switch') throw Error('Cable misses the switch');
      return at(0);
    }).sort();
  });
  assert.deepEqual(devices,['Computer 1','Computer 2','Computer 3','Computer 4','Printer 1','Printer 2','Router','Server']);
}

for (const viewport of [{width:1280,height:720}, {width:390,height:844}]) {
  test('Section 2 · prediction, topology, frame fields and stall boundary at '+viewport.width, {skip}, async () => {
    const {chromium} = createRequire(import.meta.url)(runtime);
    const browser = await chromium.launch({channel:'chrome'});
    try {
      const page = await browser.newPage({viewport,offline:true,reducedMotion:'reduce'});
      const errors = [];
      page.on('pageerror', e=>errors.push(e.message));
      page.setDefaultTimeout(5000);
      const go = id=>page.goto(entry+'#'+id);
      const read = (selector='#stage')=>page.locator(selector).innerText();
      const click = selector=>page.locator(selector).click();
      const advance = async (steps=1)=>{ for(let i=0;i<steps;i++) await click('#next'); };
      await go('network-scope-summary');
      assert.match(await read(),/manage backups.*virtual link/s);
      await go('why-network');
      await advance();
      assert.deepEqual(await page.locator('.ns-svg').evaluate(svg=>{
        const screens = [...svg.querySelectorAll('.ns-glass')].map(el=>el.getBoundingClientRect());
        return [...svg.querySelectorAll('.ns-link')].map(line=>{
          const hits = new Set();
          for (let i=0;i<line.getTotalLength();i++) {
            const {x,y} = line.getPointAtLength(i).matrixTransform(line.getScreenCTM());
            for (const box of screens) if (x>=box.left && x<=box.right && y>=box.top && y<=box.bottom) hits.add(box);
          }
          return hits.size;
        });
      }),[1,1,1,1,1,1,1,1,0],'Each spoke reaches only its own desk');
      await go('star-path');
      await advance(3);
      const centralLabel = await page.locator('.net-drawing .ns-key').boundingBox();
      const spokeX = await page.locator('[data-link="SC"]').evaluate(line=>line.getBoundingClientRect().x);
      assert.ok(centralLabel.x>spokeX || centralLabel.x+centralLabel.width<spokeX,
        'The switch label must leave the cable to C and its fault visible');
      await go('mesh-path');
      assert.match(await read(),/dedicated link.*other stations/s);
      await advance(2);
      assert.match(await read(),/without disconnecting existing links/);
      await go('switch-draw');
      assert.match(await read(),/share an attached printer.*server configured as a gateway/s);
      await go('router-hardware');
      assert.match(await read(),/MAC address of the next local interface.*IP .*address of the final destination/s);
      await go('collision-sequence');
      await advance(3);
      assert.match(await read(),/checks for collisions only while sending.*after A finishes/s);
      await advance();
      assert.match(await read(),/A would miss the collision.*both detect it in time.*jam signal/s);
      await go('public-private-ip');
      await advance();
      assert.match(await read(),/laptop in Studio A requests a web page.*frame to the gateway.*web server is the packet’s destination.*private source IP.*shared public address/s);
      await go('static-dynamic-ip');
      assert.match(await read(),/DHCP.*lease private addresses/s);
      await go('router-next-hop');
      assert.deepEqual(await page.locator('.tr-router-board tbody td:first-child').allTextContents(),
        ['10.1.0.0/24','10.2.0.0/24']);
      await advance();
      assert.match(await read(),/new frame for link E/);
      await advance();
      assert.match(await read(),/firewall to filter incoming packets/);
      await go('ip-interface');
      for (const [i,hop] of ['Tablet to router','Router to server','Server to router'].entries()) {
        if (i) await advance();
        const ips = ['192.0.2.20','198.51.100.34'];
        assert.deepEqual(await page.locator('.ip-address').allTextContents(),ips);
        assert.deepEqual(await page.locator('.internet-packet dd').allTextContents(),[hop,...(i===2 ? ips.reverse() : ips)]);
        assert.equal(await page.locator('.arrow-tip').count(),1);
      }
      await go('ipv4-format');
      assert.equal(await read('.internet-example'),'192.0.2.45');
      assert.deepEqual(await page.locator('.ip-octets code').allTextContents(),['11000000','00000000','00000010','00101101']);
      await go('ipv6-format');
      assert.equal(await page.locator('.ip-groups').textContent(),'2001:0db8:0000:0000:0000:0000:000a:002f');
      await advance(4);
      assert.equal(await page.locator('.ip-groups').textContent(),'2001:0db8:0004:0006:0000:0000:0000:0008');
      await go('subnet-prefix');
      const bitCount = selector=>page.locator('.ip-octets '+selector).evaluateAll(els=>els.map(el=>el.textContent).join('').length);
      for (const prefix of [24,26]) {
        if (prefix===26) await advance();
        assert.equal(await read('.internet-example'),'192.168.8.70/'+prefix);
        assert.equal(await bitCount('mark'),prefix);
        assert.equal(await bitCount('.internet-bits > span'),32-prefix);
        assert.equal(await page.locator('.internet-bits').last().textContent(),'01000110');
      }
      await advance();
      assert.deepEqual(await page.locator('.internet-bits').allTextContents(),['01000000','01111111']);
      await advance();
      assert.equal((await page.locator('.internet-bits').allTextContents()).join(''),'1'.repeat(26)+'0'.repeat(6));
      assert.ok(await page.locator('.visual').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
      await go('dns-resolution');
      await advance();
      assert.match(await read(),/browser can cache.*until it expires/s);
      await go('topology-paths-summary');
      assert.match(await read(),/two tablets and a wireless router/);
      assert.equal(await page.locator('.ns-topology').count(),4);
      await go('topology-fault-lab');
      const links = selector=>page.locator('.net-drawing .wire'+selector).evaluateAll(els=>els.map(el=>el.dataset.link).sort());
      for (const [kind,routes] of Object.entries({
        star:{'':'AS SB',AS:'',SC:'AS SB'},
        mesh:{'':'AR RU UB',AR:'AT TU UB',UB:''},
        hybrid:{'':'AL LR RB',LR:'AL LM MR RB',AL:''}
      })) {
        await page.selectOption('[data-layout]',kind);
        for (const [fault,route] of Object.entries(routes)) {
          await page.selectOption('[data-fault]',fault);
          assert.equal(await page.locator('.net-direction').count(),0);
          await click('[data-trace]');
          assert.deepEqual(await links('.fault'),fault?[fault]:[]);
          assert.deepEqual(await links('.in-use'),route?route.split(' ').sort():[]);
          assert.equal(await page.locator('.ns-break').count(),Number(Boolean(fault)));
        }
      }
      await click('[data-network-reset]');
      assert.equal(await page.locator('.net-drawing .wire').count(),4);
      await go('cloud-transfer');
      assert.match(await read(),/shares .*servers with other companies.*only over the internet/s);
      await go('service-evidence');
      assert.match(await read(),/archive reachable only over the internet/);
      await go('modem-pstn');
      assert.match(await read(),/010/);
      await advance();
      assert.match(await read(),/new message.*different waveform/s);
      assert.doesNotMatch(await read(),/101/);
      await advance();
      assert.match(await read(),/Four, two, four cycles give 101/);
      await go('cloud-comparison-summary');
      assert.match(await read(),/Switching providers.*500 files/s);
      await go('ethernet-summary');
      assert.match(await read(),/widen the delay range.*limits cable length.*energy use.*unpredictable delays.*automatic priority/s);
      assert.match(await read(),/urgent alarm/);
      await go('cell-access-summary');
      assert.match(await read(),/base station antenna.*low-power radio.*simultaneously/s);
      await go('subnet-summary');
      assert.match(await read(),/network ID.*host ID.*192\.168\.3\.8\/24.*192\.168\.4\.8\/24/s);
      await go('client-processing');
      assert.match(await read(),/5 km/);
      await advance();
      assert.equal(await page.locator('.ns-survey .ns-break').count(),2);
      assert.doesNotMatch(await read(),/Local tool still runs|cannot reply/);
      await advance();
      assert.match(await read(),/Local tool still runs/);
      await go('topology-transfer');
      assert.equal(await page.locator('.net-sample-map').count(),0);
      await click('[data-phase="1"]');
      await click('[data-phase="2"]');
      assert.equal(await page.locator('.net-sample-map .wire').count(),6);
      assert.equal(await page.locator('.net-sample-map .in-use').count(),1);
      await click('[data-enlarge]');
      assert.match(await read('#source[open]'),/A–Y/);
      await page.keyboard.press('Escape');
      await go('cloud-backup');
      assert.doesNotMatch(await read(),/Restore v2/);
      await advance();
      assert.match(await read(),/Restore v2/);
      await go('ethernet-frame');
      const fields = page.locator('.tr-fields span');
      assert.deepEqual(await fields.allTextContents(), [
        'Destination MAC B 6 bytes', 'Source MAC A 6 bytes', 'EtherType 0x0800 2 bytes',
        'Payload + pad IPv4 packet 46–1500 bytes', 'FCS CRC-32 4 bytes'
      ]);
      assert.equal(await page.locator('.tr-selected').count(),0);
      await advance();
      assert.match(await read('.tr-selected'),/Source MAC\s+A/);
      await advance();
      assert.match(await read('.tr-selected'),/Destination MAC\s+B/);
      assert.deepEqual(await page.locator('.tr-fields + table tbody td:first-child').allTextContents(),
        ['Destination MAC','Source MAC','EtherType','Payload + pad','Frame check sequence (FCS)']);
      assert.match(await read('.tr-fields + table'),/0x0800 identifies IPv4/);
      await go('stream-buffer-lab');
      for (let i=0;i<4;i++) await click('[data-tr-next]');
      assert.match(await read('.tr-storage'),/0 Mbit stored/);
      assert.equal(await page.locator('.tr-stall').count(),0);
      await click('[data-tr-next]');
      assert.match(await read('.tr-stall'),/Second 4 completed.*4 Mbit played, 0 left.*Second 5 missed.*2 Mbit available, 4 needed/s);
      await click('[data-tr-prev]');
      assert.equal(await page.locator('.tr-stall').count(),0);
      await page.selectOption('[name=playback]','2');
      await click('[data-tr-next]');
      assert.match(await read('.tr-storage'),/8 Mbit stored/);
      await go('main-office-wiring');
      assert.equal(await page.locator('.sample-diagram').count(),0);
      await click('[data-phase="1"]');
      await click('[data-phase="2"]');
      await checkOfficeStar(page.locator('.sample-diagram'));
      await page.goto(new URL('../web/course-v3/lesson-048/index.html#e064',import.meta.url).href);
      const solution = page.locator('#e064 [data-exam-role="solution"]');
      assert.ok(await solution.locator('svg').isHidden());
      await solution.locator('summary').click();
      await checkOfficeStar(solution.locator('svg'));
      assert.deepEqual(errors,[]);
    } finally {
      await browser.close();
    }
  });
}
