// Copy only student-facing files. A working absolute link to the author's
// computer must fail this test even if the original course is still installed.
import {after, test as nodeTest} from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { cpSync, rmSync, mkdtempSync, readdirSync, realpathSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const runtime = process.env.AS9618_PLAYWRIGHT_MODULE;
const test = (name, fn) => nodeTest(name, {skip:runtime ? false : 'Set AS9618_PLAYWRIGHT_MODULE to run offline Chrome.'}, fn);
const chromium = runtime && createRequire(import.meta.url)(runtime).chromium;
const temp = mkdtempSync(join(tmpdir(), 's8-relocation-'));
const copy = join(temp, 'My offline lesson');
after(() => rmSync(temp, {recursive:true, force:true}));
cpSync((process.env.AS9618_SECTION8_TEST_ROOT ? pathToFileURL(join(process.env.AS9618_SECTION8_TEST_ROOT, '/')) : new URL('../../../web/course-v3/section-8/', import.meta.url)), copy, {
  recursive:true,
  filter:file => basename(file) !== 'tests' && !/\.md$|sources\.json$/.test(file)
});
const base = pathToFileURL(copy + sep).href;
const pages = readdirSync(copy,{recursive:true}).filter(name => name.endsWith('.html'));
const home = new URL('index.html',base).href;

test('Every chapter link stays inside the renamed classroom folder', async () => {
  const browser=await chromium.launch({channel:'chrome',headless:true, chromiumSandbox:true});
  const errors=[], targets=new Map(), links=new Set();
  try {
    const context=await browser.newContext({offline:true,viewport:{width:1280,height:720}});
    context.on('request',r=>{
      if(!r.url().startsWith(base) && !/^(blob:|data:)/.test(r.url())) errors.push(r.url());
    });
    context.on('requestfailed',r=>errors.push(r.url()));
    const page=await context.newPage();
    page.on('pageerror',e=>errors.push(e.message));
    for(const name of pages){
      const source=new URL(name,base).href;
      await page.goto(source);
      if(name==='workbench/index.html') await page.locator('main[aria-busy=false]').waitFor({timeout:18000});
      const result=await page.evaluate(()=>{
        const anchors=[...document.querySelectorAll('[id]')].map(item=>item.id);
        const found=new Set();
        const collect=(root)=>{
          for(const attr of ['src','href','srcset','data-next-page','data-prev-page']){
            for(const el of root.querySelectorAll('['+attr+']')){
              const target=el.getAttribute(attr);
              if(target && !target.startsWith('data:')) found.add(new URL(target,location.href).href);
            }
          }
        };
        collect(document);
        if(window.S8){
          const stage=document.querySelector('#stage');
          document.querySelector('#contents').click();
          collect(document.querySelector('#outline'));
          document.querySelector('#outline .close').click();
          anchors.push('opening',...S8.slides.map(s=>s.id));
          for(const s of S8.slides){
            for(let n=0;n<(s.frames?.length||1);n++){
              document.querySelector('#next').click();
              collect(stage);
            }
            // Discover links that only a non-default case exposes. Render into
            // an inert template so this traversal cannot advance the live lesson.
            if(s.draw){
              const choices = new Map();
              const template = document.createElement('template');
              const inspect = (n,state) => {
                template.innerHTML = s.draw(n,state).html;
                collect(template.content);
                for(const option of template.content.querySelectorAll('[data-pick]')){
                  const {pick,value}=option.dataset;
                  choices.set(pick+'='+value,{[pick]:value});
                }
              };
              for(let n=0;n<s.frames.length;n++) inspect(n,{});
              for(const state of choices.values()){
                for(let n=0;n<s.frames.length;n++) inspect(n,state);
              }
            }
          }
          for(const part of Object.values(S8Papers)){
            for(const clip of [...part.images,...part.markImages]) found.add(new URL(clip.src,location.href).href);
          }
        }
        return {anchors,found:[...found]};
      });
      // The Previous control resolves this bookmark to the final teaching
      // card at run time. Verify the actual destination before registering it.
      if(await page.locator('[data-s8-classroom]').count()){
        await page.goto(source+'#last-material');
        await page.locator('[data-s8-card]').last().waitFor({state:'visible',timeout:3000});
        result.anchors.push('last-material');
      }
      targets.set(source,new Set(result.anchors));
      for(const link of result.found)links.add(link);
    }
    for(const href of links){
      assert.ok(href.startsWith(base),href);
      const target=new URL(href);
      const anchor=decodeURIComponent(target.hash.slice(1));
      const from=target.searchParams.get('from');
      target.hash=''; target.search='';
      const file=realpathSync(fileURLToPath(target));
      assert.ok(file.startsWith(realpathSync(copy)+sep) && statSync(file).isFile(),href);
      if(anchor)assert.ok(targets.get(target.href)?.has(anchor),href);
      if(from)assert.ok(targets.get(home).has(from),href);
    }
    assert.deepEqual(errors,[]);
    assert.deepEqual(new Set(pages),new Set([
      'index.html','checks.html','workbench/index.html','reading/labs.html',
      ...[42,43,44,45,46,47].map(n=>'reading/lesson-0'+n+'/index.html')
    ]));
    assert.equal([...links].filter(h=>h.includes('/papers/') && h.endsWith('.png')).length,58);
    assert.equal([...links].filter(h=>h.includes('/media/') && h.endsWith('.png')).length,25);
    console.log('Offline destinations',links.size,'in',pages.length,'HTML files');
  } finally {await browser.close();}
});
