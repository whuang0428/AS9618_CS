// Isolate the published chapter and all browser storage before exercising the deck.
import {after, test as nodeTest} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {cpSync, rmSync, mkdtempSync, readFileSync, existsSync} from 'node:fs';
import {createContext,runInContext} from 'node:vm';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';

const runtime = process.env.AS9618_PLAYWRIGHT_MODULE;
const test = (name, fn) => nodeTest(name, {skip:runtime ? false : 'Set AS9618_PLAYWRIGHT_MODULE to run offline Chrome.'}, fn);
const chromium = runtime && createRequire(import.meta.url)(runtime).chromium;
const folder = mkdtempSync(join(tmpdir(),'s8-teaching-'));
const copy = join(folder,'section-8');
after(() => rmSync(folder, {recursive:true, force:true}));
cpSync((process.env.AS9618_SECTION8_TEST_ROOT ? pathToFileURL(join(process.env.AS9618_SECTION8_TEST_ROOT, '/')) : new URL('../../../web/course-v3/section-8/', import.meta.url)),copy,{recursive:true});
const url = pathToFileURL(join(copy,'index.html')).href;
console.log('Offline copy and screenshots',folder);
const sizes=[{width:1280,height:720},{width:390,height:844}];
function chromeTest(name,fn) {
  for(const viewport of sizes) test(name+' · '+viewport.width,async()=>{
    const browser=await chromium.launch({channel:'chrome',headless:true, chromiumSandbox:true});
    try {
      const context=await browser.newContext({viewport,offline:true,reducedMotion:'reduce',hasTouch:viewport.width===390});
      const errors=[];
      context.on('request',r=>{ if(/^https?:/.test(r.url())) errors.push(r.url()); });
      context.on('page',p=>{p.on('pageerror',error=>errors.push(error.message));p.on('requestfailed',r=>{
        if(!r.failure()?.errorText?.includes('ABORTED')) errors.push(r.url());
      });p.setDefaultTimeout(6000);});
      const page=await context.newPage();
      await page.goto(url);
      assert.deepEqual(errors,[]);
      await fn(page,viewport.width);
      assert.deepEqual(errors,[]);
    } finally {await browser.close();}
  });
}
const shot=(page,w,id)=>page.screenshot({path:join(folder,w+'-'+id+'.png'),fullPage:true});
const hash = async (page,id,n=0) => {
  await page.goto(url+'#'+id+'~step='+n);
  await page.locator('#stage[data-slide="'+id+'"][data-frame="'+n+'"]').waitFor();
};
const state = page=>page.evaluate(()=>{
  const stage=document.querySelector('#stage');
  return {id:stage.dataset.slide,step:Number(stage.dataset.frame),phase:stage.querySelector('.exam')?.dataset.phaseCurrent,
    paths:stage.querySelectorAll('svg path').length};
});

// This check also runs without a browser. Exercise the distributed scripts, not the authoring sources.
nodeTest('Published assets, all 149 bookmarks and the complete set of classroom choices',()=>{
  const html=readFileSync(join(copy,'index.html'),'utf8');
  assert.match(html,/href="classroom\.css"/);
  assert.doesNotMatch(html,/href="preview\.css"|\bPreview\b/);
  const sandbox=createContext({});
  sandbox.window=sandbox;
  for(const [,file] of html.matchAll(/<script defer src="([^"?]+\.js)(?:\?[^"]*)?"><\/script>/g)){
    if(file!=='deck.js')runInContext(readFileSync(join(copy,file),'utf8'),sandbox,{filename:file});
  }
  const {slides}=sandbox.S8;
  const count=f=>slides.filter(f).length;
  assert.equal(new Set(['opening',...slides.map(s=>s.id)]).size,149);
  assert.deepEqual([slides.length,count(s=>s.summary),count(s=>s.paper),count(s=>s.task)],[148,18,20,13]);
  assert.equal(slides.reduce((total,s)=>total+(s.task?.marks||0),0),53);
  const before=JSON.stringify(sandbox.S8Records);
  let states=1, buttons=0;
  for(const s of slides){
    states+=s.frames?.length||1;
    if(!s.frames)continue;
    assert.ok(s.frames.every(label=>typeof label==='string'&&label.trim()),s.id);
    const branches=new Map();
    for(let n=0;n<s.frames.length;n++){
      const rendered=s.draw(n,{}).html;
      for(const [attrs] of rendered.matchAll(/<button\b[^>]*data-(?:pick|go)="[^"]+"[^>]*>/g)){
        buttons++;
        const [,key]=attrs.match(/data-pick="([^"]+)"/)||[];
        const [,value]=attrs.match(/data-value="([^"]+)"/)||[];
        const go=attrs.match(/data-go="([^"]+)"/)?.[1];
        if(go!==undefined)assert.ok(/^\d+$/.test(go)&&Number(go)<s.frames.length,s.id+' '+attrs);
        if(!key)continue;
        assert.ok(value,s.id+' '+attrs);
        if(!branches.has(key))branches.set(key,new Set());
        branches.get(key).add(value);
      }
    }
    // Check combinations as well as individual options, including choices introduced on later steps.
    const choices=[...branches].reduce((states,[key,values])=>
      states.flatMap(state=>[...values].map(v=>({...state,[key]:v}))),[{}]);
    for(const choice of choices)for(let n=0;n<s.frames.length;n++){
      const rendered=s.draw(n,choice).html;
      assert.ok(rendered.trim().length>0,s.id);
      assert.doesNotMatch(rendered,/undefined|NaN\b|\[object Object\]/,s.id+' '+JSON.stringify(choice));
    }
  }
  assert.deepEqual([states,buttons],[409,578]);
  assert.equal(JSON.stringify(sandbox.S8Records),before,'Paper variants must not change the starting records');
});

chromeTest('Every slide, step, choice and two-stage response',async(page,width)=>{
  const stats=await page.evaluate(async()=>{
    const one=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
    const items=[{id:'opening'},...S8.slides],stage=one('#stage');
    const fail=(ok,detail)=>{if(!ok)throw Error(stage.dataset.slide+' step '+stage.dataset.frame+' · '+detail);};
    const controls=()=>all('#stage [data-pick],#stage [data-go]');
    const go=async(id,n)=>{
      const changed=new Promise(resolve=>addEventListener('hashchange',resolve,{once:true}));
      location.hash=id+'~step='+n;
      await changed;
    };
    const actions=[], photos=new Set();
    let views=0, frames=0, exams=0;
    const inspect=async(s,n,phase=null)=>{
      views++;
      for(const image of all('#stage img')){
        await image.decode();
        if(image.getClientRects().length){
          const anchor=image.closest('a');
          fail(image.alt&&image.naturalWidth>0&&anchor?.href===image.src,'Unlinked or unreadable evidence '+image.src);
          photos.add(anchor.getAttribute('href'));
        }
      }
      fail(stage.dataset.slide===s.id&&Number(stage.dataset.frame)===n,'Expected '+s.id+' '+n);
      fail((one('#stage .exam')?.dataset.phaseCurrent??null)===(phase===null?null:String(phase)),'Incorrect reveal');
      if(phase===0)fail(!one('#stage .sample,#stage [data-phase="2"],.question-box h2'),'Early answer');
      if(phase===1)fail(one('.question-box li')&&!one('#stage .sample'),'Marking points');
      if(phase===2)fail(one('#stage .sample')?.textContent.trim()||one('#stage .sample svg'),'Sample answer');
      const steps=s.frames?.length;
      fail(one('#step').textContent===(steps?(n+1)+' / '+steps:''),'Step count');
      fail(one('#reset').hidden===!steps,'Reset state');
      if(n+1<steps)fail(one('#next').textContent.trim().startsWith(s.frames[n+1]),'Wrong action label');
      fail(!/undefined|NaN\b|\[object Object\]|[\u4e00-\u9fff]/.test(stage.innerText),'Placeholder or non-English text');
      const ids=all('[id]').map(el=>el.id);
      fail(ids.length===new Set(ids).size,'Duplicate ID');
      fail(document.documentElement.scrollWidth<=innerWidth+1,'Page too wide');
      if(innerWidth>=1280)fail(document.documentElement.scrollHeight<=innerHeight+1,'Page too tall');
      for(const el of all('#stage *,#next,#step,.controls,.mast')){
        if(el instanceof SVGTextElement&&el.getClientRects().length){
          const b=el.getBoundingClientRect(),r=el.ownerSVGElement.getBoundingClientRect(),matrix=el.getScreenCTM();
          if(!r.width||!b.width)continue;
          fail(b.left>=r.left-2&&b.right<=r.right+2&&b.top>=r.top-2&&b.bottom<=r.bottom+2,'SVG edge · '+el.textContent);
          fail(parseFloat(getComputedStyle(el).fontSize)*Math.hypot(matrix.c,matrix.d)>=11.9,'SVG too small · '+el.textContent);
        }
        if(!(el instanceof HTMLElement)||!el.clientWidth)continue;
        const dx=el.scrollWidth-el.clientWidth,dy=el.scrollHeight-el.clientHeight;
        if(dx<=2&&dy<=2)continue;
        const css=getComputedStyle(el);
        if(dx>2)fail(!/hidden|clip/.test(css.overflowX)&&!el.matches('.visual,pre,th,td,.question-box,.frame,.sample,.split section'),'Horizontal clipping · '+el.className);
        if(dy>2)fail(!/hidden|clip/.test(css.overflowY),'Vertical clipping · '+el.className);
      }
    };
    for(const [i,s] of items.entries()){
      const exam=s.paper||s.task;
      for(let n=0;n<(s.frames?.length||1);n++){
        if(i)one('#next').click();
        frames++;
        await inspect(s,n,exam?0:null);
        for(const [j,button] of controls().entries()){
          if(button.disabled||!button.getClientRects().length)continue;
          const {pick,value,go}=button.dataset;
          actions.push({s,n,j,pick,value,step:go===undefined?n:Number(go)});
        }
      }
      if(exam){
        exams++;
        for(const phase of [1,2]){
          one('#stage [data-phase="'+phase+'"]').click();
          await inspect(s,0,phase);
        }
        one('#stage [data-phase="0"]').click();
      }
    }
    for(const {s,n,j,pick,value,step} of actions){
      await go(s.id,n);
      const button=controls()[j];
      fail(button.dataset.pick===pick&&button.dataset.value===value,'Choice order');
      button.click();
      await inspect(s,step);
      if(pick){
        const selected=controls().find(b=>b.dataset.pick===pick&&b.dataset.value===value);
        if(selected?.hasAttribute('aria-pressed'))fail(selected.ariaPressed==='true','Lost selection '+pick+'='+value);
      }
      if(step+1<s.frames.length){
        one('#next').click();
        await inspect(s,step+1);
      }
    }
    for(const slide of items.filter(s=>s.frames)){
      await go(slide.id,0);
      const initial=one('#stage .visual').innerHTML;
      await go(slide.id,slide.frames.length-1);
      one('#reset').click();
      fail(stage.dataset.frame==='0'&&one('#stage .visual').innerHTML===initial,'Reset changed the initial example');
    }
    return {frames,exams,views,choices:actions.length,photos:[...photos]};
  });
  assert.deepEqual([stats.frames,stats.exams,stats.choices,stats.views],[409,33,578,1586]);
  for(const file of ['members','loans','member-design','new-field','nulls','groups','denied','allowed','error','correct'])
    assert.ok(stats.photos.includes('media/dbms-'+file+'.png'),file);
  console.log(width,stats.views,'states checked with',stats.choices,'choices');
  for(const [id,step] of Object.entries({opening:0,lookup:2,'library-er':4,'er-answer':2,format:1,rights:0,order:3,'files-summary':0,'split-2nf':0,'nf-summary':0,grants:3,interface:0,'member-definition':0,filter:3,groups:4,join:4,'combine-trace':5,'paper-e062':0,'paper-e065a':0,'paper-e8n04':0})){
    await hash(page,id,step);
    await shot(page,width,id);
  }
});

chromeTest('Open full-size workbench evidence without losing the current decision',async(page,width)=>{
  for(const [key,file,n] of [['opening','library-desk',0],['interface','editor',1],['designer','designer',1],
    ['schema-instance','member-design',1],['rights-results','allowed',2],['dictionary',width<760?'fields':'metadata',2]]){
    await hash(page,key,n);
    const href='media/'+(n&& !['interface','designer'].includes(key)?'dbms-':'')+file+'.png';
    const link=page.locator('#stage a[href="'+href+'"]:visible').first();
    await link.locator('img').evaluate(img=>img.decode());
    await link.click();
    const image=page.locator('#source[open] img').first();
    await image.evaluate(img=>img.decode());
    assert.equal(await image.getAttribute('src'),href);
    await page.click('#sheet-zoom');
    assert.equal(await page.locator('#sheet-zoom').getAttribute('aria-pressed'),'true');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Escape');
    await page.locator('#source').waitFor({state:'hidden'});
    const current=await state(page);
    assert.deepEqual([current.id,current.step],[key,n]);
    await shot(page,width,key+'-evidence');
  }
});

chromeTest('Real arrow keys go through all steps in both directions without revealing answers',async page=>{
  const route=await page.evaluate(()=>[{id:'opening'},...S8.slides].flatMap(s=>
    Array.from({length:s.frames?.length||1},(_,n)=>[s.id,n,s.paper||s.task?'0':undefined])));
  assert.equal(route.length,409);
  for(const [key,steps] of [['ArrowRight',route.slice(1)],['ArrowLeft',route.slice(0,-1).reverse()]]){
    for(const [id,n,phase] of steps){
      await page.keyboard.press(key);
      const actual=await state(page);
      assert.deepEqual([actual.id,actual.step,actual.phase],[id,n,phase],key+' '+id+' '+n);
    }
  }
});

// Compare the visible rows with independent calculations on the original library and order data.
chromeTest('Library, normalisation, access, DDL and SQL decisions replay in either direction',async(page,width)=>{
  const checks=await page.evaluate(async()=>{
    const stage=document.querySelector('#stage');
    const $=sel=>document.querySelector(sel),all=sel=>[...document.querySelectorAll(sel)];
    const values=selector=>all(selector).map(e=>e.textContent.trim());
    const body=()=>stage.innerText.replace(/\s+/g,' ');
    const marks=()=>values('#stage mark');
    const grid=(index=-1)=>[...all('#stage table').at(index).tBodies[0].rows].map(r=>[...r.cells].map(c=>c.textContent.trim()));
    const click=selector=>$(selector).click();
    const choose=(value,key='')=>click('#stage '+(key?'[data-pick="'+key+'"]':'')+'[data-value="'+value+'"]');
    const next=()=>click('#next'),back=()=>click('#prev');
    let checks=0;
    function eq(actual,expected){
      checks++;
      if(JSON.stringify(actual)!==JSON.stringify(expected)){
        throw Error(stage.dataset.slide+' '+stage.dataset.frame+' · '+JSON.stringify({actual,expected}));
      }
    }
    const contains=text=>eq(body().includes(text),true);
    const go=async(id,n=0)=>{
      const changed=new Promise(resolve=>addEventListener('hashchange',resolve,{once:true}));
      location.hash=id+'~step='+n;
      await changed;
      eq([stage.dataset.slide,+stage.dataset.frame],[id,n]);
    };
    // Returning through an adjacent slide must preserve the trial, including its final frame.
    function walk(last,verify){
      const id=stage.dataset.slide;
      const check=n=>{eq([stage.dataset.slide,+stage.dataset.frame],[id,n]);verify(n);};
      for(let n=0;n<=last;n++){if(n)next();check(n);}
      const final=$('#stage .visual').innerHTML;
      next();back();
      eq($('#stage .visual').innerHTML,final);
      for(let n=last-1;n>=0;n--){back();check(n);}
    }
    const loans=['201','202','203','204','205'];
    const people=['Asha','Asha','Ben','Chen','Ben'];
    const copies=['101','102','102','103','103'];
    const ids=['1','1','2','3','2'];
    const fees=[2,4,6,0,3],returned=[false,true,false,true,false];
    const original=[['501','C7','Amina','P1','Pen','2','3'],['501','C7','Amina','P2','Pad','5','1'],['502','C7','Amina','P1','Pen','2','2']];
    const sales=[['501','C7','Amina'],['502','C7','Amina']];
    const products=[['P1','Pen','2'],['P2','Pad','5']];
    const orderLines=[['501','P1','3'],['501','P2','1'],['502','P1','2']];
    const email=fresh=>fresh?'asha.new@school.example':'asha@school.example';
    await go('flat-file');
    walk(2,n=>{
      eq(grid().map(r=>r[0]),n?['198*','199*','200*',...loans]:loans.slice(0,2));
      if(n)eq(grid().map(r=>r.at(-1)),['asha','ben','asha','asha','asha','ben','chen','ben'].map(v=>v+'@school.example'));
    });
    eq(S8Records.rows.Loan.map(r=>String(r[0])),loans);
    await go('flat-count',2);
    eq(all('.cx-mails > div').map(row=>[row.querySelectorAll('svg').length,row.querySelectorAll('.cx-extra').length]),[[4,3],[3,2],[1,0]]);
    contains('8 stored − 3 needed = 5');
    await go('repeat');
    walk(4,n=>{
      eq(grid(0),['198','200','201','202'].map((id,i)=>[id,'1',email(i<n)]));
      eq(grid(1),[['1',email(n>0)]]);
    });
    await go('lookup');
    for(const [i,id] of loans.entries()){
      choose(id);
      walk(2,n=>{
        eq(marks(),[id,...(n?[ids[i]]:[]),...(n===2?[ids[i],people[i],ids[i]==='1'?email(true):people[i].toLowerCase()+'@school.example']:[])]);
        if(n===2)contains(people[i]+' borrowed copy '+copies[i]);
      });
    }
    await go('copies');
    for(const [id,title,shelf] of [[101,'Atlas','A1'],[102,'Atlas','A1'],[103,'Orbit','B1'],[104,'River','B2']]){
      choose(id);next();contains('Shelf '+shelf);next();contains('Return slip · '+title+' · Copy '+id);
    }
    await go('cards');
    for(const id of [1,2,3,4]){
      choose(id);next();next();
      eq(marks().filter((_,i)=>i%4===0),loans.filter((_,i)=>+ids[i]===id&&!returned[i]));
    }
    await go('format');
    walk(2,n=>eq(marks(),[[],[email(false),'8A'],[email(false),email(false)]][n]));
    await go('isolation');
    walk(4,n=>{
      if(n<2)eq(marks(),n?['1','1']:[]);
      else for(const locked of [0,1]){
        const rows=grid(locked);
        eq(rows[0][2],locked?'Wait':'Read 5');
        eq(rows.map(r=>r.at(-1)),['5',n>=3?'6':'—',n===4?'6':'—',n===4?String(6+locked):'?']);
      }
    });
    await go('entities');
    for(const name of [1,2,3,4])for(const field of [1,2,3]){
      choose(name,'member');choose(field,'field');
      walk(3,n=>{
        eq(values('#stage tbody .cx-axis').length,[0,4,4,6][n]);
        eq(values('#stage .cx-focus'),n===3?[String(S8Records.rows.Member[name-1][field])]:[]);
      });
    }
    await go('keys');
    for(const key of ['id','group','pair','email']){
      choose(key);
      walk(3,n=>eq(marks().length,n===3?4:n===2?4:key==='pair'?8:4));
    }
    await go('foreign');
    for(const v of ['1','4','99','nil']){
      choose(v);next();next();contains(['1','4'].includes(v)?'Accept 207':'Reject 207');
    }
    await go('delete-parent');
    for(const [v,answer] of Object.entries({restrict:'Change blocked',cascade:'Four rows deleted',update:'Four rows updated',nil:'Change blocked'})){
      choose(v);next();next();contains(answer);
    }
    await go('association');
    walk(4,n=>eq(marks(),[[],['202'],['1','201','1'],['1','102','1','203','102'],['1','102','1','102']][n]));
    await go('library-er');
    const matches=[[],[['1','1','201'],['1','1','202']],[['102','102','202'],['102','102','203']],
      [['1','1','101'],['1','1','102']],[['1','1','CARD01'],['2','2','CARD02']]];
    walk(4,n=>{
      eq(all('.cx-model path,.cx-narrow path').filter(p=>p.getClientRects().length).length,n);
      if(n)eq(grid(),matches[n]);
    });
    await go('library-er',4);
    for(const id of [1,2,3,4]){choose(id);eq(grid(),matches[id]);}
    await go('index');
    walk(3,n=>{eq(all('.cx-index .cx-on').length,Math.max(0,n-1));contains('Found · '+['—','—','Chen','Chen, Dara'][n]);});
    await go('scan');
    for(const group of ['8B','8A']){
      choose(group);
      walk(4,n=>{
        const start=group==='8B'?2:0, names=start?['Chen','Dara']:['Asha','Ben'];
        eq(values('.cx-meter b'),[n+' / 4',Math.min(n,2)+' / 4']);
        eq(values('.cx-meter strong'),[names.slice(0,Math.max(0,n-start)).join(', ')||'—',names.slice(0,n).join(', ')||'—']);
        eq(grid().map(r=>r.slice(-2)),S8Records.rows.Member.map((_,i)=>{
          const keep=i>=start&&i<start+2;
          return [i>=n?'—':(i+1)+' · '+(keep?'Keep':'Skip'),!keep?'Not read':i-start>=n?'—':(i-start+1)+' · Keep'];
        }));
      });
    }
    click('#reset');eq($('[data-value="8B"]').ariaPressed,'true');
    await go('index-update');
    for(const [member,names] of [[2,'Ben, Chen, Dara'],[3,'Asha, Ben, Chen']]){
      choose(member);
      walk(3,n=>{
        eq(all('.cx-index .cx-wire').length,n===1?3:4);
        if(n===3)contains(names);
      });
    }
    await go('atomic');
    walk(3,n=>eq(grid(),original.map((r,i)=>i<n?r:r.map(()=>'·'))));
    await go('second-nf');
    walk(3,n=>{
      eq(grid(0),original);
      if(n>0)eq(grid(1),products);
      if(n>1)eq(grid(2),sales);
      if(n>2)eq(grid(3),orderLines);
    });
    await go('third-nf');
    walk(3,n=>{
      eq(grid(0),sales);
      if(n>=2)eq(grid(1),[['C7','Amina']]);
      if(n===3)eq(grid(2),sales.map(row=>row.slice(0,2)));
    });
    await go('nf-journey');
    choose('all');
    walk(3,n=>{
      eq(grid().map(r=>r[0]),['UNF','1NF','2NF','3NF']);
      eq(grid()[3][2],'SalesOrder (501, C7) · Customer (C7, Amina)');
      eq(marks(),grid()[n]);
    });
    await go('name-change');
    for(const id of [501,502]){
      choose(id);
      walk(3,n=>eq(grid(),sales.map(([key],i)=>[key,n>i+1?(+key===id?'Amina Khan':'Amina'):'—',n>i+1?'Amina Khan':'—'])));
    }
    await go('rebuild');
    for(let i=0;i<=2;i++){
      choose(i);
      walk(3,n=>eq(grid(),original.map((r,j)=>r.map((x,k)=>n===3?x:i!==j?'·':([0,3,6].includes(k)||n>=(k<3?1:2))?x:'—'))));
    }
    await go('judge-3nf');
    walk(7,n=>{
      const answer=['Fails 1NF','Fails 2NF','Fails 3NF','in 3NF'][Math.floor(n/2)];
      eq(body().includes(answer),n%2===1);
    });

    await go('constraints');
    for(const [k,part] of ['No parent with ID 99','Asha already has ID 1','negative fee','still reference Asha'].entries()){
      choose(k);
      walk(2,n=>eq(body().includes(part),n===2));
    }
    await go('grants');
    for(const rev of ['direct','group']){
      choose(rev);
      walk(4,n=>eq(grid().map(row=>row.slice(1).join(' ')),
        ['No No No','Yes No Yes','Yes Yes Yes',rev==='direct'?'No Yes Yes':'Yes No Yes','No No No'].map((s,i)=>i<=n?s:'· · ·')));
    }
    await go('backup');
    for(const v of ['before','after']){
      choose(v);
      const a='FALSE · 6',b='TRUE · 0',copy=v==='before'?a:b;
      walk(4,n=>eq(all('.st-tick').slice(1).map(el=>[...el.querySelectorAll('b')].map(b=>b.textContent)),
        [[a,'None'],v==='before'?[a,a]:[b,'None'],[b,copy],['Unavailable',copy],[copy,copy]].map((r,i)=>i<=n?r:['—','—'])));
    }
    await go('processor');
    for(const v of ['up','down']){
      choose(v);
      walk(5,n=>eq(grid().map(r=>r[0]),n===5&&v==='down'?['4','3','2','1']:['1','2','3','4']));
    }
    await go('interpret',3);
    for(const [group,v,names] of [['8A','stay','Asha, Ben'],['8B','stay','Chen, Dara'],['8B','move','Ben, Chen, Dara'],['8A','move','Asha']]){
      choose(group);choose(v);contains('· '+names);
    }
    await go('create-table');
    walk(3,n=>{
      if(n)eq(grid(),[['MemberID','INTEGER',n===3?'PK':'—'],...(n>=2?[['MemberName','VARCHAR(40)','—']]:[])]);
    });
    await go('build');
    walk(2,n=>{
      if(n)eq(grid().map(r=>Number(r.at(-1))),n===1?[0,0,0,0,0]:[4,4,3,4,5]);
    });
    await go('alter-pk',2);
    for(const [v,ok] of [['valid',true],['missing',false],['repeat',false]]){
      choose(v);eq(body().includes('Key added'),ok);
    }
    await go('filter');
    for(const cut of [3,4,6]){
      choose(cut);
      walk(5,n=>eq(grid().map(r=>r.slice(3)),fees.map((fee,i)=>{
        const out=!returned[i],high=fee>=cut;
        return i<n?[out?'Yes':'No',high?'Yes':'No',out&&high?'Keep':'Skip',out||high?'Keep':'Skip']:Array(4).fill('—');
      })));
    }
    await go('order');
    for(const choice of ['3','4','two']){
      choose(choice);
      const sorted=loans.map((id,i)=>[id,i===4?(choice==='two'?'2':choice):String(fees[i])]).sort((a,b)=>b[1]-a[1]||a[0]-b[0]);
      walk(5,n=>eq(grid(),sorted.map((r,i)=>i<n?r:['—','—'])));
    }
    await go('aggregates');
    walk(5,n=>{
      eq(grid(0).map(r=>r.slice(2)),fees.map((_,i)=>{
        const sum=fees.slice(0,i+1).reduce((a,b)=>a+b,0);
        return i<n?[String(sum),String(i+1),sum+' ÷ '+(i+1)+' = '+sum/(i+1)]:['—','—','—'];
      }));
      if(n===5)eq(grid(),[['15','5','3']]);
    });
    await go('null-aggregate');
    for(const v of ['missing','zero']){
      choose(v);
      walk(4,n=>{
        eq(grid(0).map(r=>r.at(-1)),['Yes',v==='missing'?'No':'Yes','Yes'].map((r,i)=>i<n?r:'—'));
        if(n===4)eq(grid(),[['3',...(v==='missing'?['2','3']:['3','2'])]]);
      });
    }
    await go('groups');
    walk(5,n=>{
      const sums=new Map();
      for(let i=0;i<n;i++){
        if(!sums.has(ids[i]))sums.set(ids[i],[]);
        sums.get(ids[i]).push(fees[i]);
      }
      eq(grid(),n?[...sums].map(([id,f])=>[id,f.join(' + '),String(f.length),String(f.reduce((a,b)=>a+b,0))]):[Array(4).fill('—')]);
    });
    await go('join');
    walk(5,n=>{
      eq(grid().map(r=>r[2]),people.map((name,i)=>i<n?name:'—'));
      const links=all('.q8-links path');
      eq(links.length,n);
      const centre=e=>{const b=e.getBoundingClientRect();return (b.top+b.bottom)/2;};
      for(const [j,path] of links.entries()){
        const src=all('.q8-links table:first-of-type tbody tr')[Number(ids[j])-1],end=all('.q8-links table:last-of-type tbody tr')[j];
        const y=k=>path.getPointAtLength(k).matrixTransform(path.getScreenCTM()).y;
        eq(Math.abs(centre(src)-y(0))<2&&Math.abs(centre(end)-y(path.getTotalLength()))<2,true);
      }
    });
    await go('combine-trace');
    for(const flag of ['FALSE','TRUE'])for(const variant of ['original','tie']){
      choose(flag);choose(variant);
      const trial=variant==='tie'?[9,4,6,4,3]:fees;
      const records=loans.map((id,i)=>[id,ids[i],people[i],String(trial[i]),String(returned[i]).toUpperCase()]);
      const kept=records.filter(r=>r.at(-1)===flag);
      const groups=[...new Set(kept.map(r=>r[1]))].map(id=>{
        const selected=kept.filter(r=>r[1]===id);
        return [id,selected[0][2],selected.map(r=>r[3]).join(' + ')];
      });
      const totals=groups.map(([id,name,amounts])=>{
        const nums=amounts.split(' + ').map(Number);
        return [id,name,String(nums.length),String(nums.reduce((sum,v)=>sum+v,0))];
      });
      const byID=(a,b)=>a[0]-b[0];
      const sorted=totals.slice().sort((a,b)=>b[3]-a[3]||byID(a,b));
      walk(5,n=>{
        const actual=grid();
        // An intermediate GROUP BY has no guaranteed order, the final ORDER BY does.
        if(n===3||n===4)actual.sort(byID);
        eq(actual,[records.map(([id,m,,fee,flag])=>[id,m,fee,flag]),records,kept,groups,totals,sorted][n]);
      });
    }
    await go('correct');
    walk(4,n=>{
      if(n===1)contains('0 rows');
      if(n>1)eq(grid(),[[['Chen','0'],['Asha','4']],[['Asha','2'],['Ben','3'],['Ben','6']],[['Ben','6'],['Ben','3'],['Asha','2']]][n-2]);
    });
    await go('insert');
    for(const variant of ['same','email']){
      choose(variant);
      walk(2,n=>{
        eq(grid().length,n?5:4);
        if(n)eq(grid().at(-1),['5','Elena','elena@school.example','8B','TRUE']);
      });
    }
    for(const id of ['update','delete']){
      await go(id);
      for(const [k,targets] of [['one',id==='update'?[203]:[204]],['broad',id==='update'?[203,205]:[202,203,204]],['missing',[]],['all',[201,202,203,204,205]]]){
        choose(k);
        walk(2,n=>{
          if(n===1)contains('Loan IDs · '+(targets.join(', ')||'none'));
          if(n===2){
            const selected=r=>targets.includes(Number(r[0]));
            const prior=grid(0);
            eq(grid(),id==='update'?prior.map(r=>selected(r)?[r[0],r[1],'0','TRUE']:r):prior.filter(r=>!selected(r)));
          }
        });
      }
    }
    for(const id of ['paper-e058','paper-e062','paper-e8n04']){
      await go(id);
      click('.paper-views button:last-child');
      eq($('.paper-split').dataset.part,'1');eq($('.exam').dataset.phaseCurrent,'0');
      click('.paper-views button:first-child');eq($('.paper-split').dataset.part,'0');
    }
    eq(S8Records.rows.Loan.map(r=>r[5]),fees);
    eq(S8Records.rows.Loan.map(r=>r[6]),returned);
    return checks;
  });
  console.log(width,checks,'visible stage assertions');
});

chromeTest('Contents, summary links, material dialogs and browser history',async(page,width)=>{
  const ids=await page.evaluate(()=>S8.slides.filter(s=>s.summary).map(s=>s.id));
  for(const [term,id] of [['41','name-change'],['referential','reference-summary'],['why use','files-summary'],['SQL, DDL','language-summary']]){
    await page.click('#contents');
    await page.fill('#find-page',term);
    const link=page.locator('#outline-list a[href="#'+id+'"]');
    assert.ok(await link.isVisible(),term);
    if(term==='41')await page.press('#find-page','Enter');
    else await link.click();
    await page.locator('#stage[data-slide="'+id+'"]').waitFor();
  }
  assert.equal(ids.length,18);
  for(const key of ids){
    await page.click('#contents');
    await page.click('#summary-filter');
    const links=page.locator('#outline-list a:visible');
    assert.equal(await links.count(),ids.length);
    const anchor=page.locator('#outline-list a[href="#'+key+'"]');
    const title=await anchor.innerText();
    await anchor.click();
    assert.equal(await page.locator('h1').innerText(),title);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1 && (innerWidth<760||document.documentElement.scrollHeight<=innerHeight+1)),key);
  }
  const attachments=await page.evaluate(()=>{
    const list=[];
    for(const page of S8.slides){
      const group=document.createElement('div');
      group.innerHTML=(page.visual||'')+(page.draw?page.draw(0,{}).html:'');
      for (const a of group.querySelectorAll('a')) list.push([page.id,a.getAttribute('href')]);
    }
    return list;
  });
  const config=JSON.parse(readFileSync(join(copy,'workbench','index.html'),'utf8').match(/data-dbms-config>([\s\S]*?)<\/script>/)[1]);
  const scripts=await page.evaluate(()=>S8Records.sql);
  // Projection wraps the combined SELECT list onto two lines.
  const align = sql=>sql.replace(/,\s+COUNT\(\*\) AS LoanCount/,', COUNT(*) AS LoanCount');
  assert.deepEqual({...scripts,combined:align(scripts.combined)},
    Object.fromEntries(Object.entries(config.examples).map(([k,v])=>[k,k==='combined'?align(v.sql):v.sql])));
  for(const [id,path] of attachments){
    if(path.startsWith('#')){assert.ok(await page.evaluate(key=>S8.slides.some(s=>s.id===key),path.slice(1)),path);continue;}
    const target=new URL(path,url);
    assert.equal(target.protocol,'file:');
    const local=path.split(/[?#]/)[0];
    assert.ok(existsSync(join(copy,local)),path);
    if(local.startsWith('workbench')){
      const key=target.searchParams.get('example');
      if(key)assert.ok(config.examples[key],key);
      continue;
    }
    if(!local.startsWith('reading')) continue;
    const node=target.hash.slice(1);
    await hash(page,id);
    await page.locator('#stage a[href="'+path+'"]').first().click();
    const frame=page.frameLocator('#reader-page');
    await frame.locator('#'+node).waitFor({state:'attached'});
    await frame.locator('#'+node).waitFor({state:'visible'});
    if (node==='practice') assert.equal(await frame.locator('#practice').getAttribute('open'),'');
    await page.locator('#reader .close').click();
    assert.equal((await state(page)).id,id);
  }
  await page.click('#contents');
  await page.click('#outline a[href="reading/lesson-042/index.html?view=reading"]');
  await page.frameLocator('#reader-page').locator('#s8-flat-file').waitFor();
  assert.equal(await page.locator('#reader .close').textContent(),'Return to contents ×');
  await page.locator('#reader .close').click();
  await page.click('#outline a[href="reading/lesson-047/index.html#practice"]');
  await page.frameLocator('#reader-page').locator('#practice[open]').waitFor();
  await page.locator('#reader .close').click();
  await page.click('a[href="reading/labs.html"]');
  await page.frameLocator('#reader-page').locator('#normalisation summary').first().waitFor();
  await page.locator('#reader .close').click();
  await page.locator('#outline .close').click();
  await hash(page,'paper-e056');await page.click('[data-phase="1"]');
  await page.click('#next');
  await page.goBack();await page.locator('[data-exam=paper-e056][data-phase-current="0"]').waitFor();
  await page.goForward();await page.locator('[data-exam=paper-e8d01][data-phase-current="0"]').waitFor();
  await page.goto(url+'#s8-2-1');
  await page.locator('#stage[data-slide="dbms-tour"]').waitFor();
  await page.goto(url+'#s8-checkpoint-sql');
  await page.locator('#stage[data-slide="paper-e061b"]').waitFor();
  console.log(width,ids.length,'summaries and',attachments.length,'local links');
});

chromeTest('Teacher controls, originals and all marking restrictions',async(page,width)=>{
  const questions=await page.evaluate(()=>S8.slides.filter(s=>s.task||s.paper).map(s=>s.id));
  let images=0;
  for(const key of questions){
    await hash(page,key);
    for(const phase of [0,1,2]){
      assert.equal((await state(page)).phase,String(phase));
      const panel=page.locator('.question-box');
      const bottom=await panel.evaluate(el=>{
        el.scrollTop=el.scrollHeight;
        return el.scrollHeight-el.clientHeight-el.scrollTop;
      });
      assert.ok(bottom<=1,key);
      if(key.startsWith('paper-')&&phase!==2){
        await page.locator('[data-original]').click();
        const list=await page.locator('#source img').evaluateAll(async entries=>{
          await Promise.all(entries.map(img=>img.decode()));
          return entries.map(img=>img.src);
        });
        assert.ok(list.length&&list.every(path=>path.startsWith('file:')&&path.includes(phase===0?'-qp-':'-ms-')));
        images+=list.length;
        const oldWidth=await page.locator('#source img').first().evaluate(e=>e.clientWidth);
        await page.click('#sheet-zoom');
        assert.ok(await page.locator('#source img').first().evaluate(e=>e.clientWidth)>oldWidth);
        await page.locator('#source img').last().scrollIntoViewIfNeeded();
        await page.keyboard.press('ArrowRight');
        assert.equal((await state(page)).id,key);
        await page.keyboard.press('Escape');
        await page.locator('#source').waitFor({state:'hidden'});
      }
      if(phase!==2) await page.locator('[data-phase="'+(phase+1)+'"]').click();
    }
    if(key==='paper-e065a'||key==='berths'){
      assert.equal((await state(page)).paths,key==='berths'?1:3);
      await shot(page,width,key+'-answer');
    }
    await page.click('[data-phase="0"]');
    assert.equal((await state(page)).phase,'0');
    await page.click('[data-phase="1"]');
    await page.click('#prev');await page.click('#next');
    assert.equal((await state(page)).phase,'0');
  }
  assert.equal(images,58);
  console.log(width,questions.length,'staged questions',images,'originals');
});

chromeTest('No-script entry to lessons and homework',async(page)=>{
  const context=await page.context().browser().newContext({
    viewport:page.viewportSize(),offline:true,javaScriptEnabled:false
  });
  try {
    const reader=await context.newPage();
    await reader.goto(url);
    const links=reader.locator('.fallback a');
    assert.equal(await links.count(),2);
    for(const [i,target] of ['lesson-042/index.html','lesson-047/index.html#practice'].entries()){
      const box=await links.nth(i).boundingBox();
      assert.ok(box && box.y+box.height<=reader.viewportSize().height);
      await links.nth(i).click();
      assert.ok(reader.url().endsWith(target));
      await reader.locator(i?'#practice':'[data-s8-card]').first().waitFor({state:'visible'});
      await reader.goBack();
    }
  } finally { await context.close(); }
});

chromeTest('Slide to offline PostgreSQL and back',async(page,width)=>{
  const launch=async selector=>{
    const [child]=await Promise.all([page.context().waitForEvent('page'),page.locator(selector).click()]);
    await child.locator('main[aria-busy=false]').waitFor({timeout:18000});
    return child;
  };
  await hash(page,'constraints');
  await page.click('#next');
  const first=await launch('#stage a.run:first-of-type');
  assert.equal(await first.inputValue('[data-dbms-field=example]'),'integrity-orphan');
  assert.ok((await first.locator('[data-dbms-field=example-note]').innerText()).includes('not executed'));
  await first.click('[data-dbms-action=run]');
  await first.locator('main[aria-busy=false]').waitFor();
  assert.equal(await first.locator('[data-dbms-field=status]').getAttribute('data-error'),'true');
  await first.click('[data-dbms-panel=data]');
  await first.selectOption('[data-dbms-field=table]','loan');
  assert.equal(await first.locator('[data-dbms-field=records] tbody tr').count(),5);
  await first.click('[data-return]');
  await first.locator('#stage[data-slide=constraints]').waitFor();
  await first.close();
  await hash(page,'combined');
  const second=await launch('#stage a.run:first-of-type');
  await second.click('[data-dbms-action=run]');
  await second.locator('main[aria-busy=false]').waitFor();
  assert.deepEqual(await second.locator('[data-dbms-field=results] tbody tr').evaluateAll(all=>all.map(r=>[...r.cells].map(c=>c.textContent))),[['2','Ben','2','9'],['1','Asha','1','2']]);
  await shot(second,width,'dbms');
  await second.close();
});
