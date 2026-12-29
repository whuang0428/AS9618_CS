// Run independently with AS9618_PLAYWRIGHT_MODULE=/.../playwright node --test paper2/labs/offline.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFile, mkdtemp, writeFile, rm } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { labHTML, writeLabs } from './build.mjs';

const modulePath = process.env.AS9618_PLAYWRIGHT_MODULE;
const chapters = [9, 10, 11, 12];
const read = async n => JSON.parse(await readFile(new URL('../data/s' + n + '.json', import.meta.url), 'utf8'));
const groups = async n => (await read(n)).groups.filter(g => g.lab);
test('Every experiment has an offline view and isolated controls', async () => {
  let count = 0;
  for (const n of chapters) {
    const list = await groups(n);
    count += new Set(list.map(g => g.lab)).size;
    for (const g of list) {
      const html = labHTML(n, g);
      assert.ok(html.includes(`data-lab="${g.lab}"`));
      assert.ok(html.includes(`data-s${n}-action="reset"`));
      assert.doesNotMatch(html, /src="https?:|href="https?:|<script/);
    }
  }
  assert.equal(count, 40);
});

test('Offline Chrome can replay and rewind the complete default trace at both display sizes', {
  skip: !modulePath && 'Set AS9618_PLAYWRIGHT_MODULE to run offline Chrome.',
}, async t => {
  const browser = await createRequire(import.meta.url)(modulePath).chromium.launch({channel:'chrome',headless:true,chromiumSandbox:true});
  try {
    const diagnostics = [];
    for (const n of chapters) {
      const dir = await mkdtemp(join(tmpdir(), 'as9618-experiments-'));
      t.after(()=>rm(dir,{recursive:true,force:true}));
      await writeLabs(n,dir);
      const html = (await groups(n)).map(g => `<section id="${g.id}" class="slide">${labHTML(n,g)}</section>`).join('\n');
      const file = join(dir, 'index.html');
      await writeFile(file, `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="labs.css">
        <style>body{font-family:Arial;width:min(1190px,calc(100% - 28px));margin:14px auto}section.slide:not(.active){display:none}</style>
        ${html}<script src="labs.js"></script>`);
      for (const [width,height] of [[1280,720],[390,844]]) {
        const page = await browser.newPage({viewport:{width,height},offline:true});
        const errors = [];
        page.on('pageerror',e => errors.push(String(e)));
        await page.goto(pathToFileURL(file).href);
        const stats = await page.evaluate(n => {
          const stats = [];
          const requests = {records:'assign',array:'read',files:'open',stack:'push',queue:'enqueue',linked:'insert',booking:'book'};
          for (const slide of document.querySelectorAll('.slide')) {
            slide.classList.add('active');
            const lab = slide.querySelector('.p2-lab'), key = lab.dataset.lab;
            const button = action => lab.querySelector('[data-s' + n + '-action="' + action + '"]');
            const status = () => lab.querySelector('[role=status]').textContent;
            const sequence = [];
            let max = 0, overflow = 0;
            function inspect() {
              max = Math.max(max,Math.round(lab.offsetHeight));
              overflow = Math.max(overflow,lab.scrollWidth - lab.clientWidth);
              if (lab.querySelector('[data-error=true],[data-rejected=true]')) throw Error(slide.id + ' ' + status());
            }
            inspect();
            if (button('reveal')) {
              button('reveal').click();
              if (lab.querySelector('[data-s9-role=output]').hidden) throw Error('Check failed ' + key);
              inspect();
            } else {
              if (n === 10 && requests[key]) { button(requests[key]).click(); inspect(); window.p2LabStep(-1); }
              while (window.p2LabStep(1)) {
                inspect();
                sequence.push(status());
                if (sequence.length > 300) throw Error(slide.id + ' never completed: ' + status());
              }
              if (!sequence.length) throw Error('Empty trace ' + key);
              for (let i = sequence.length - 2; i >= -1; i--) {
                if (!window.p2LabStep(-1)) throw Error('Cannot rewind ' + slide.id + '/' + i);
                if (i >= 0 && status() !== sequence[i]) throw Error('Inconsistent rewind ' + key);
              }
              if (window.p2LabStep(-1)) throw Error('Trace starts before step 0');
            }
            button('reset').click(); inspect();
            stats.push({key,steps:sequence.length,max,overflow});
            slide.classList.remove('active');
          }
          return stats;
        },n);
        assert.deepEqual(errors,[]);
        assert.deepEqual(stats.filter(s => s.overflow>1),[]);
        diagnostics.push([n,width,stats.length,stats.reduce((t,s)=>t+s.steps,0)]);
        if (process.env.AS9618_LAB_REPORT) console.log(n,width,stats.map(s=>s.key+' '+s.max).join(', '));
        await page.close();
      }
    }
    console.log('Section · width · activities · forward steps (also rewound)',diagnostics);
  } finally { await browser.close(); }
});
