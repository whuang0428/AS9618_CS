import test from 'node:test';
import assert from 'node:assert/strict';
import { cpSync,mkdtempSync,rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { chapterFile, chapterPath } from './chapter-root.mjs';

const groups = {
  'public-key-pair':['shared-key','key-pair','public-key'], 'signature-summary':['sign-verify','signature-map'],
  'firewall-rules':['firewall'], 'antivirus-response':['antivirus'], 'antispyware-response':['antispyware'],
  'data-methods-summary':['stored-file','access-rights'], 'parity-summary':['parity'], 'checksum-summary':['checksum'],
};
const runtime=process.env.AS9618_PLAYWRIGHT_MODULE;
const opt={skip:runtime?false:'Set AS9618_PLAYWRIGHT_MODULE to run the detached activity checks.'};

test('all twelve activities open from their owner slide in a detached, offline chapter', opt, async t=>{
  const dir=mkdtempSync(join(tmpdir(),'s6-standalone-activities-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  cpSync(chapterPath,dir,{recursive:true,filter:chapterFile});
  const url=pathToFileURL(join(dir,'index.html')).href;
  const browser=await createRequire(import.meta.url)(runtime).chromium.launch({channel:'chrome',headless:true});
  try {
    for(const viewport of [{width:1280,height:720},{width:390,height:844}]) {
      const context=await browser.newContext({viewport,offline:true}),page=await context.newPage(),errors=[];
      page.setDefaultTimeout(5000);page.on('pageerror',e=>errors.push(e.message));
      page.on('requestfailed',r=>errors.push(r.url()));
      page.on('request',r=>{if(!r.url().startsWith(pathToFileURL(dir+'/').href)&&!r.url().startsWith('data:'))errors.push(r.url());});
      await page.goto(url);
      for(const [slide,ids] of Object.entries(groups)) {
        await page.evaluate(id=>{location.hash=id;},slide);
        await page.locator('#stage[data-slide="'+slide+'"]').waitFor();
        for(const id of ids) {
          const trigger=page.locator('[data-s6-activity="'+id+'"]');
          await trigger.click();
          const dialog=page.locator('#activity-viewer[open][data-activity="'+id+'"]');
          await dialog.waitFor();
          const before=await page.locator('#stage').getAttribute('data-frame');
          const outcome=await dialog.evaluate((root,id)=>{
            const $=s=>root.querySelector(s);
            const click=s=>{const item=$(s);if(!item||item.disabled)throw Error(id+' disabled or missing '+s);item.click();};
            const field=(k,v)=>{const e=$('[data-s6-field="'+k+'"]');e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));};
            const action=s=>click('[data-s6-action="'+s+'"]'), key=s=>click('[data-s6-key-action="'+s+'"]');
            const stage=()=>($('[data-s6-stage]')||$('[data-s6-key-stage]')||$('[data-rights-stage]')||$('.activity-map')).innerText;
            const seen=[];
            const has=(...labels)=>{for(const label of labels)if(!stage().includes(label))throw Error(id+' missing '+label+' in '+stage());};
            function walk(patterns) {
              for(const [index,labels] of patterns.entries()){if(index)action('next');has(...labels);seen.push(stage());}
              for(let i=seen.length-2;i>=0;i--){action('previous');if(stage()!==seen[i])throw Error(id+' lost state at step '+(i+1));}
            }
            if(id==='shared-key'||id==='stored-file'){
              field('message','A');field('key','13');field('decryptionKey','12');
              walk([['"A" · key 13'],['4C'],['4C'],['"A"','"@"'],['MATCH','DIFFERENT']]);
              field('decryptionKey','13');for(let i=1;i<5;i++)action('next');has('MATCH');if(stage().includes('DIFFERENT'))throw Error('Correct key failed');
              action('reset');if($('[data-s6-field="message"]').value!=='Meet at 8')throw Error('Plaintext reset');
            }else if(id==='firewall'){
              field('port','22');walk([['Await decision'],['443 = 443','22 ≠ 443'],['ALLOW','BLOCK','Request delivered','No request delivered']]);action('reset');
            }else if(id==='antivirus'){
              field('response','delete');walk([['Same file on PC'],['File V1 = stored V1'],['Retained in isolation','Removed from PC']]);action('reset');
            }else if(id==='antispyware'){
              walk([['Scan in progress'],['Matches known spyware'],['Stopped','Removed from PC','already disclosed']]);action('reset');
            }else if(id==='access-rights'){
              for(const [user,op,result] of [['Teacher','Modify','46 to 48'],['Teacher','Read','mark 46 returned'],['Reviewer','Delete','Denied · mark stays 46'],['Visitor','Read','Denied · mark stays 46']]){
                field('account',user);field('operation',op);for(let i=0;i<3;i++)action('next');has(result);action('reset');
              }
            }else if(id==='key-pair'){
              key('create-pair');key('share-private');if($('[data-s6-key-flow]').dataset.keyStep!=='leaked')throw Error('Private key leak not shown');
              key('undo-share');key('share-public');key('owner-teacher');click('[data-s6-key-back]');key('owner-office');has('Office');click('[data-s6-key-reset]');
            }else if(id==='public-key'){
              const reply=$('[data-confidential-reply]'), answer=reply.querySelector('details');
              if(answer.open||!reply.innerText.includes('whose public key should the office choose?')||reply.innerText.includes('trusted public encryption key'))throw Error('Reply-key check reveals its answer too early');
              answer.querySelector('summary').click();
              if(!reply.innerText.includes('teacher’s trusted public encryption key')||!reply.innerText.includes('corresponding private encryption key'))throw Error('Reply-key feedback must reverse sender and recipient');
              answer.querySelector('summary').click();
              key('encrypt-teacher');key('send');key('retry-encrypt');key('encrypt-office');key('send');key('decrypt-office-public');
              key('decrypt-office-private');key('test-interceptor');has('Office');click('[data-s6-key-back]');click('[data-s6-key-reset]');
            }else if(id==='sign-verify'){
              key('hash');key('sign-public');key('retry-sign');key('sign-private');key('send');key('tamper');key('hash-received');
              key('verify-office');has('Cannot verify');key('retry-key');key('verify-teacher');has('FAIL · altered');
              key('restore-message');key('hash-received');key('verify-teacher');has('PASS · unchanged');click('[data-s6-key-back]');click('[data-s6-key-reset]');
            }else if(id==='signature-map'){
              click('[data-map-scale]');if($('[data-map-scale]').getAttribute('aria-pressed')!=='true'||$('.map-window svg').getBoundingClientRect().width<1200)throw Error('Full diagram did not enlarge');
              const regions=[];for(let i=0;i<5;i++){if(i)action('next');regions.push($('[data-map-label]').textContent);}
              if(new Set(regions).size!==5||!regions.at(-1).includes('digests'))throw Error('Map detail steps');
              action('previous');action('reset');if(!$('.activity-map').querySelector('image').getAttribute('href').includes('signature-complete.svg'))throw Error('Map file');
            }else if(id==='parity'){
              field('data','0000001');field('preset','none');action('next');
              if([...$('tbody tr').querySelectorAll('td')].map(c=>c.textContent).join('')!=='00000011')throw Error('Even parity output');
              click('[data-s6-mode="block"]');field('preset','rectangle');action('next');action('next');
              const bit=$('[data-s6-bit="0:0"]').textContent;click('[data-s6-bit="0:0"]');if(bit===$('[data-s6-bit="0:0"]').textContent)throw Error('Toggle bit');
              action('next');has('5×','3×','2✓');action('previous');action('reset');
              field('data','10');if($('.s6-lab-error').hidden||!$('[data-s6-action="next"]').disabled)throw Error('Invalid bits must clear result');action('reset');
            }else if(id==='checksum'){
              field('original','140, 130');field('scenario','custom');field('received','139, 130');
              walk([['140, 130'],['270','14'],['139, 130'],['269','13'],['13 ≠ 14']]);
              field('scenario','cancelling');for(let i=0;i<4;i++)action('next');has('14 = 14');action('reset');
            }
            return {overflow:root.scrollWidth-root.clientWidth,remaining:$('[data-s6-progress]')?.textContent||$('[data-s6-key-flow]')?.dataset.keyStep};
          },id);
          assert.ok(outcome.overflow<=1,viewport.width+' '+id+' overflow '+outcome.overflow);
          assert.ok(outcome.remaining);
          const progress=()=>dialog.locator('[data-s6-progress], [data-s6-key-title]').first().textContent();
          const isKey=await dialog.locator('[data-s6-key-flow]').count();
          const initial=await progress();
          if(isKey) await dialog.locator('[data-s6-key-action]').first().click();
          else { await dialog.locator('[data-activity-close]').focus(); await page.keyboard.press('ArrowRight'); }
          const middle=await progress();
          assert.notEqual(middle,initial,id+' must advance');
          await page.keyboard.press('Escape');assert.equal(await dialog.count(),0);
          assert.equal(await page.locator('#stage').getAttribute('data-slide'),slide);
          assert.equal(await page.locator('#stage').getAttribute('data-frame'),before);
          await trigger.click();await dialog.waitFor();
          assert.equal(await progress(),middle,id+' must retain its step across closing');
          await dialog.locator('[data-activity-close]').focus();await page.keyboard.press('ArrowLeft');
          assert.equal(await progress(),initial,id+' must step back');
          await dialog.locator('[data-activity-close]').click();assert.equal(await dialog.count(),0);
        }
      }
      assert.deepEqual(errors,[]);await context.close();
    }
  } finally { await browser.close(); }
});
