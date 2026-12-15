import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';

import { chapterFile, chapterPath as root } from './chapter-root.mjs';
const directory = mkdtempSync(join(tmpdir(), 'as9618-section6-approved-'));
const copy = join(directory, 'section-6');
cpSync(root, copy, { recursive: true, filter: chapterFile });
const url = pathToFileURL(join(copy, 'index.html')).href;
const script = vm.createContext({ window: {} });
for (const file of ['security.js', 'integrity.js', 'papers.js', 'review.js']) {
  vm.runInContext(readFileSync(join(copy, file), 'utf8'), script, { filename: file });
}
const { S6Security, S6Integrity, S6Papers, S6Review } = script.window;
const slides = [{ id: 'opening' }, ...S6Security, ...S6Integrity, ...S6Review];
const ids = slides.map(s => s.id);
test('Alternative marking points have a prior lesson, a summary and independent practice', () => {
  for (const [topic,summary,paper,task,rule] of [
    ['type-check','validation-methods-summary','E6I01','type-transfer',/alphanumeric/i],
    ['proxy-server','firewall-scanners-summary','E046','proxy-transfer',/own IP address/i],
  ]) {
    const positions=[topic,summary,'paper-'+paper.toLowerCase(),task].map(id=>ids.indexOf(id));
    assert.ok(positions.every((n,i)=>n>=0 && (!i || positions[i-1]<n)),topic);
    const lesson=slides[positions[0]],recap=slides[positions[1]];
    assert.match(lesson.visual+(lesson.readingFrame?.(0) || ''),rule);
    assert.ok(recap.summary);
    assert.match(recap.visual,rule);
    assert.match(S6Papers[paper].points.join(' '),rule);
    assert.match(slides[positions[3]].task.points.join(' '),rule);
  }
  assert.match(slides[ids.indexOf('validation-algorithms')].task.points.join(' '),/Range check.*Existence.*Format check/i);
});
const runtime = process.env.AS9618_PLAYWRIGHT_MODULE;
const chrome = { skip: runtime ? false : 'Set AS9618_PLAYWRIGHT_MODULE to run the offline Chrome checks.' };
let browser;
before(async () => {
  if (runtime) browser = await createRequire(import.meta.url)(runtime).chromium.launch({ channel: 'chrome' });
});
after(async () => {
  await browser?.close();
  rmSync(directory, { recursive: true, force: true });
});

test('each assessment, summary, original extract and offline chapter reference resolves in the copied directory', () => {
  assert.equal(new Set(ids).size, slides.length);
  assert.deepEqual(new Set(slides.filter(s => s.paper).map(s => s.paper)), new Set(Object.keys(S6Papers)));
  const sources = JSON.parse(readFileSync(join(copy, 'papers/sources.json'), 'utf8'));
  for (const [key, paper] of Object.entries(S6Papers)) {
    assert.ok(paper.question && paper.points.length && paper.sample);
    for (const [type, images] of [['qp', paper.images], ['ms', paper.markImages]]) {
      assert.equal(images.length, sources[key][type].clips.length);
      for (const [i, img] of images.entries()) {
        const clip = sources[key][type].clips[i];
        assert.equal(img.src, 'papers/' + clip.image);
        assert.equal(createHash('sha256').update(readFileSync(join(copy,img.src))).digest('hex'), clip.sha256);
      }
    }
  }
  const contract = JSON.parse(readFileSync(new URL('../../course-v3-contract.json', import.meta.url)));
  const lessons = contract.lessons.filter(lesson => lesson.section === 6);
  for (const lesson of lessons) {
    assert.ok(ids.includes(lesson.presentation.split('#')[1]));
    for (const {id} of [...lesson.knowledgeUnits, ...lesson.pastPaperSlides]) assert.ok(ids.includes(id),id);
  }
  for (const name of ['classroom','source']) {
    const md=readFileSync(new URL('../../../docs/section-6-'+name+'-review.md',import.meta.url),'utf8');
    for (const [, id] of md.matchAll(/section-6\/index\.html#([a-z0-9-]+)/g)) assert.ok(ids.includes(id),id);
  }
  for (const file of readdirSync(copy, { recursive:true }).filter(name => name.endsWith('.html'))) {
    const html = readFileSync(join(copy,file),'utf8');
    for (const [,attr,ref] of html.matchAll(/\s(href|src|data-prev-page|data-next-page)="([^"]+)"/g)) {
      if (/^(https?:|mailto:|data:|#)/.test(ref)) {
        if (attr === 'src') assert.match(ref,/^data:/);
        continue;
      }
      const target = resolve(copy,dirname(file),ref.split(/[?#]/)[0]);
      assert.ok(!relative(copy,target).startsWith('..') && statSync(target).isFile(),file+' → '+ref);
    }
  }
});

async function open(viewport, action, chapter = copy) {
  const context = await browser.newContext({ viewport, offline:true, reducedMotion:'reduce' });
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  const issues = [];
  page.on('pageerror', e => issues.push(e.message));
  page.on('requestfailed', r => issues.push(r.url()+' '+r.failure()?.errorText));
  page.on('request', r => {
    if (r.url().startsWith('file:')) {
      if (relative(chapter,fileURLToPath(r.url())).startsWith('..')) issues.push(r.url());
    } else if (!/^(data:|about:)/.test(r.url())) issues.push(r.url());
  });
  try {
    await page.goto(pathToFileURL(join(chapter, 'index.html')).href);
    await action(page);
    assert.deepEqual(issues, []);
  } finally { await context.close(); }
}
async function go(page, id) {
  await page.evaluate(key => { location.hash = key; }, id);
  await page.waitForFunction(key => document.querySelector('#stage')?.dataset.slide === key,id);
}
async function phase(page, expected) {
  assert.equal(await page.locator('[data-phase-current]').getAttribute('data-phase-current'), String(expected));
}
const desktop = {width:1280,height:720}, mobile = {width:390,height:844};

for (const [method, viewport] of [['button',desktop],['keyboard',mobile]]) {
  test(method+' route advances each frame, keeps all questions closed and fits the viewport', chrome, async () => {
    await open(viewport, async page => {
      const next = page.locator('#next');
      for (const [position, slide] of slides.entries()) {
        assert.equal(await page.locator('#stage').getAttribute('data-slide'),slide.id);
        for (let i=0; i<(slide.frames?.length || 1); i++) {
          assert.equal(await page.locator('#stage').getAttribute('data-frame'),String(i));
          if (slide.paper || slide.task) await phase(page,0);
          const geometry = await page.evaluate(() => {
            const figure=document.querySelector('.visual'), stage=document.querySelector('#stage article');
            return { width:document.body.scrollWidth, visual:figure ? figure.scrollWidth-figure.clientWidth : 0,
              bottom:stage.getBoundingClientRect().bottom, footer:document.querySelector('.controls').getBoundingClientRect().top };
          });
          assert.ok(geometry.width<=viewport.width+1 && geometry.visual<=2,slide.id+' horizontal '+JSON.stringify(geometry));
          if (method==='button') assert.ok(geometry.bottom<=geometry.footer+1,slide.id+' frame '+i+' '+JSON.stringify(geometry));
          if (slide.id === 'opening') await page.locator('.cover img').evaluate(img => img.decode());
          if (position===slides.length-1) continue;
          if (method==='button') await next.click();
          else await page.keyboard.press('ArrowRight');
        }
      }
    });
  });
}

test('contents links directly to each summary; all paper sources and staged teacher reveals work offline', chrome, async () => {
  await open(desktop,async page => {
    await page.locator('#contents').click();
    await page.locator('#summary-filter').click();
    assert.deepEqual(new Set(await page.locator('#outline-list a:visible').evaluateAll(a => a.map(x=>x.hash.slice(1)))),
      new Set(slides.filter(s=>s.summary).map(s=>s.id)));
    await page.locator('#outline-list a[href="#threat-controls-summary"]').click();
    assert.equal(await page.locator('#stage h1').innerText(),slides.find(s=>s.id==='threat-controls-summary').title);
    for (const slide of slides.filter(s=>s.paper || s.task)) {
      await go(page,slide.id);
      await phase(page,0);
      assert.equal(await page.getByRole('button',{name:'Show sample answer'}).count(),0);
      for (const phaseNumber of [0,1]) {
        if (slide.paper) {
          await page.locator('[data-original]').click();
          const all = page.locator('#source img');
          assert.equal(await all.count(),S6Papers[slide.paper][phaseNumber ? 'markImages':'images'].length);
          await all.evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
          await page.locator('#sheet-zoom').click();
          assert.equal(await page.locator('#sheet-zoom').getAttribute('aria-pressed'),'true');
          await page.keyboard.press('Escape');
        }
        await page.locator('[data-phase="'+(phaseNumber+1)+'"]').click();
        await phase(page,phaseNumber+1);
        const fits = await page.evaluate(() => document.querySelector('#stage article').getBoundingClientRect().bottom <=
          document.querySelector('.controls').getBoundingClientRect().top+1);
        assert.ok(fits,slide.id+' teacher phase '+(phaseNumber+1)+' fits projection');
      }
      await page.keyboard.press('ArrowLeft');
      await page.keyboard.press('ArrowRight');
      await phase(page,0);
    }
  });
});

for (const viewport of [desktop,mobile]) {
  test(viewport.width+'px · comparison outputs, input changes, back and reset stay in sync', chrome, async () => {
    await open(viewport,async page => {
      const step=() => page.locator('[data-action=advance]').click();
      for (const [id,n,selector,tokens] of [
        ['account-rights',3,'.frame table',['16','18']],
        ['digital-signature-trace',6,'.frame table',['PASS','FAIL']],
        ['firewall-rules',3,'.frame table',['Delivered','Blocked']],
        ['block-parity-check',13,'.int-cards',['Fail','R3','cols 2']],
        ['checksum',10,'.int-cards',['26','Mismatch']]]) {
        await go(page,id);
        for(let i=0;i<n;i++) await page.keyboard.press('ArrowRight');
        const evidence=page.locator(selector).first();
        const value=await evidence.innerText();
        for (const token of tokens) assert.ok(value.includes(token),id+' '+value);
        const box=await evidence.boundingBox(), footer=await page.locator('.controls').boundingBox();
        assert.ok(box.y>=0 && box.y+box.height<=footer.y+1,id+' results should fit before footer '+JSON.stringify(box));
        await page.keyboard.press('ArrowLeft');
        assert.equal(await page.locator('#stage').getAttribute('data-frame'),String(n-1));
        await step();
        assert.equal(await evidence.innerText(),value);
        await page.locator('[data-action=reset]').click();
        assert.equal(await page.locator('#stage').getAttribute('data-frame'),'0');
      }
      await go(page,'checksum');
      const input=page.locator('[data-int-input=change]');
      await input.selectOption('1');
      await page.locator('#next').focus();
      for(let i=0;i<10;i++) await page.keyboard.press('ArrowRight');
      assert.match(await page.locator('.int-cards').innerText(),/Match/);
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('ArrowLeft');
      assert.equal(await input.inputValue(),'1');
      assert.match(await page.locator('.int-cards').innerText(),/Match/);
      await page.locator('[data-action=reset]').click();
      assert.equal(await input.inputValue(),'0');
    });
  });
}

test('every local teaching image decodes offline, including the original chapter photographs and captures', chrome, async () => {
  const images=readdirSync(copy,{ recursive:true }).filter(name => /\.(png|jpg|webp|svg)$/i.test(name));
  await open(desktop, async page => {
    const sizes=await page.evaluate(async paths => Promise.all(paths.map(async src => {
      const img = new Image();
      img.src = src;
      await img.decode();
      return [img.naturalWidth,img.naturalHeight];
    })),images);
    assert.ok(sizes.every(([w,h]) => w>0 && h>0));
  });
});

test('the ten teaching images open from their teaching slides with the old lessons absent', chrome, async () => {
  const standalone = join(directory, 'without-old-lessons');
  cpSync(root, standalone, { recursive: true, filter: chapterFile });
  const pictures = {
    'biometric-examples': ['nist-biometric-fingerprints.jpg'],
    'firewall-rules': ['gufw-firewall.png', 'fortigate-6501f.png'],
    'antivirus-response': ['clamtk-eicar.webp'],
    'antispyware-response': ['microsoft-defender-protection-history.png'],
    'virus-and-spyware': ['simulated-scan-report.svg', 'keylogger-example-log.jpg'],
    'hackers-access': ['zenmap-network-scan.png'],
    'phishing-pharming': ['phishing-apple-email.png', 'dns-hijack-record.png'],
  };
  for (const viewport of [desktop, mobile]) {
    await open(viewport, async page => {
      const viewer = page.locator('#photo-viewer');
      for (const [id, files] of Object.entries(pictures)) {
        await go(page, id);
        const anchors = page.locator('#stage a[data-photo]');
        assert.deepEqual(await anchors.evaluateAll(items => items.map(el => el.dataset.photo).sort()), [...files].sort(), id);
        for (const file of files) {
          const anchor = anchors.locator('img[src="media/' + file + '"]');
          assert.ok(await anchor.isVisible(), id + ' embeds ' + file);
          const width = await anchor.evaluate(async img => { await img.decode(); return img.naturalWidth; });
          assert.ok(width > 0 && await anchor.getAttribute('alt'), file);
          const trigger = page.locator('#stage a[data-photo="' + file + '"]');
          await trigger.click();
          await viewer.waitFor({ state: 'visible' });
          const full = viewer.locator('[data-photo-image]');
          assert.equal(await full.evaluate(async img => { await img.decode(); return img.naturalWidth; }), width);
          assert.equal(fileURLToPath(await full.evaluate(img => img.currentSrc)), join(standalone, 'media', file));
          const localFile = new URL(await viewer.locator('[data-photo-file]').getAttribute('href'), page.url());
          assert.equal(fileURLToPath(localFile), join(standalone, 'media', file));
          if (file === 'simulated-scan-report.svg') {
            assert.equal(await viewer.locator('[data-photo-source]').getAttribute('href'),'media/' + file);
            assert.ok(await viewer.locator('[data-photo-rights]').isHidden());
          } else for (const selector of ['[data-photo-source]', '[data-photo-rights]']) {
            assert.match(await viewer.locator(selector).getAttribute('href'), /^https:\/\//, file);
          }
          for (const selector of ['[data-photo-caption]', '[data-photo-credit]', '[data-photo-license]']) {
            assert.ok((await viewer.locator(selector).innerText()).trim(), file + ' ' + selector);
          }
          const zoom = viewer.locator('[data-photo-zoom]');
          await zoom.click();
          assert.equal(await zoom.getAttribute('aria-pressed'), 'true');
          await page.keyboard.press('ArrowRight');
          assert.equal(await page.locator('#stage').getAttribute('data-slide'), id);
          if (viewport === mobile) await viewer.locator('[data-photo-close]').click();
          else await page.keyboard.press('Escape');
          await viewer.waitFor({ state: 'hidden' });
          assert.equal(await page.locator('#stage').getAttribute('data-frame'), '0');
          assert.equal(await trigger.evaluate(el => el === document.activeElement), true);
        }
      }
    }, standalone);
  }
});

test('integrated experiments open inside the running slide and password recall is teacher-paced', chrome, async () => {
  await open(desktop,async page=>{
    await go(page,'public-key-pair');
    await page.locator('[data-s6-activity="key-pair"]').click();
    const activity=page.locator('#activity-viewer[open]');
    const heading=activity.locator('[data-s6-key-title]');
    const firstHeading=await heading.innerText();
    await activity.locator('[data-s6-key-action]').first().click();
    assert.notEqual(await heading.innerText(),firstHeading);
    await activity.locator('[data-s6-key-reset]').click();
    assert.equal(await heading.innerText(),firstHeading);
    await activity.locator('[data-activity-close]').click();
    assert.equal(await page.locator('#stage').getAttribute('data-slide'),'public-key-pair');
    await go(page,'password-authentication');
    await page.clock.install();
    await page.locator('[data-deck-password]').click();
    await page.clock.pauseAt(new Date(Date.now()+1500));
    const text=page.locator('[data-s6-password-display]'),next=page.locator('[data-s6-password-action=next]');
    assert.equal(await text.innerText(),'');
    for (const value of ['19880606','sdts300HAND']) {
      await next.click();
      assert.equal(await text.innerText(),value);
      assert.equal(await next.isDisabled(),true);
      await page.clock.runFor(499);
      assert.equal(await text.innerText(),value);
      await page.clock.runFor(1);
      assert.equal(await text.innerText(),'');
    }
    assert.equal(await next.isDisabled(),true);
    await page.locator('[data-s6-password-action=replay]').click();
    assert.equal(await next.isEnabled(),true);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#stage').getAttribute('data-slide'),'password-authentication');
  });
});


test('contents opens both current checkpoints and returns to the same teaching step', chrome, async () => {
  for (const viewport of [desktop,mobile]) {
    await open(viewport,async page => {
      await go(page,'checksum');
      await page.locator('[data-action=advance]').click();
      for (const key of ['security','integrity']) {
        await page.locator('#contents').click();
        await page.locator('#outline a[href="checkpoints.html#' + key + '"]').click();
        const sheet = page.frameLocator('#reader-page').locator('#'+key);
        await sheet.waitFor({state:'visible'});
        const first = sheet.locator('details.marking').first();
        assert.ok(!await first.evaluate(el => el.open));
        await first.locator('> summary').click();
        const sample = first.locator('details.sample');
        assert.ok(!await sample.evaluate(el => el.open));
        await sample.locator('summary').click();
        await page.locator('#reader .close').click();
        assert.equal(await page.locator('#outline').isVisible(), false);
        assert.equal(await page.locator('#stage').getAttribute('data-slide'),'checksum');
        assert.equal(await page.locator('#stage').getAttribute('data-frame'),'1');
      }
    });
  }
});

test('script-free reading and print contain the five lessons, worked steps and staged paper feedback',chrome,async () => {
  for (const viewport of [desktop,mobile]) {
    const ctx = await browser.newContext({viewport,offline:true,javaScriptEnabled:false});
    try {
      const page=await ctx.newPage();
      await page.goto(url);
      await page.locator('noscript a').click();
      assert.equal(await page.locator('section[id^="lesson-"]').count(),5);
      assert.equal(await page.locator('article[id^="s6-l"]').count(),35);
      assert.equal(await page.locator('#checksum .snapshot').count(),11);
      assert.match(await page.locator('#checksum .snapshot').last().innerText(), /Mismatch/);
      await page.locator('#paper-e045 details').first().locator('> summary').click();
      assert.ok(await page.locator('#paper-e045 details details summary').isVisible());
      const fig=page.locator('#signature-summary img');
      assert.ok(await fig.getAttribute('src')==='media/signature-complete.svg');
      assert.equal(await page.locator('a[href*="legacy/"], [src*="legacy/"]').count(),0);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1));
    } finally { await ctx.close(); }
  }
});
