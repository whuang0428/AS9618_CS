// Run with AS9618_PLAYWRIGHT_MODULE pointing at an existing Playwright installation.
// Every browser uses a fresh profile and a directory containing only the published chapter.
import {after, test as nodeTest} from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { cpSync, rmSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const runtime = process.env.AS9618_PLAYWRIGHT_MODULE;
const test = (name, fn) => nodeTest(name, {skip:runtime ? false : 'Set AS9618_PLAYWRIGHT_MODULE to run offline Chrome.'}, fn);
const chromium = runtime && createRequire(import.meta.url)(runtime).chromium;
const temp = mkdtempSync(join(tmpdir(), 's8-library-'));
const copy = join(temp, 'section-8');
after(() => rmSync(temp, {recursive:true, force:true}));
cpSync((process.env.AS9618_SECTION8_TEST_ROOT ? pathToFileURL(join(process.env.AS9618_SECTION8_TEST_ROOT, '/')) : new URL('../../../web/course-v3/section-8/', import.meta.url)), copy, { recursive: true });
const base = pathToFileURL(join(copy, 'workbench', 'index.html'));
console.log('Isolated test directory', temp);

const queries = {
  select: [['1','Asha'],['2','Ben'],['3','Chen'],['4','Dara']],
  where: [['203','6'],['205','3']],
  order: [['203','6'],['202','4'],['205','3'],['201','2'],['204','0']],
  group: [['1','2','6'],['2','2','9'],['3','1','0']],
  join: [['Asha','201'],['Asha','202'],['Ben','203'],['Chen','204'],['Ben','205']],
  aggregate: [['15','5','3']],
  combined: [['2','Ben','2','9'],['1','Asha','1','2']],
};
const panels = ['data','schema','dictionary','integrity','users','backup','sql'];
const sizes = [{width:1280,height:720}, {width:390,height:844}];

function app(page) {
  const field = name => page.locator(`[data-dbms-field="${name}"]`);
  const button = name => page.locator(`[data-dbms-action="${name}"]`);
  const text = name => field(name).innerText();
  const wait = () => page.locator('main[aria-busy=false]').waitFor({ timeout: 48000 });
  const check = async error => assert.equal(await field('status').getAttribute('data-error'), String(error), await text('status'));
  const open = async query => {
    await page.goto(new URL(query, base).href);
    await wait();
    await check(false);
  };
  const panel = async name => {
    await page.locator(`[data-dbms-panel="${name}"]`).click();
    assert.equal(await page.locator('[data-dbms-view]:visible').getAttribute('data-dbms-view'), name);
  };
  const action = async (name, error = false) => {
    await button(name).click();
    await wait();
    await check(error);
  };
  const select = async (key, name) => field(key).selectOption(name);
  const run = async (name, error = false) => {
    await panel('sql');
    await select('example', name);
    await action('run', error);
  };
  const write = async (sql, error = false) => {
    await panel('sql');
    await button('free').click();
    await field('editor').fill(sql);
    await action('run', error);
  };
  const user = async id => { await select('user',id); await action('user'); };
  const rows = name => field(name).locator('tbody tr').evaluateAll(list => list.map(row => [...row.cells].map(td => td.textContent)));
  const data = async table => { await panel('data'); await select('table',table); return rows('records'); };
  const form = async (key, values = {}) => {
    const root = page.locator(`[data-dbms-form="${key}"]`);
    if (!await root.isVisible()) await root.locator('..').locator('summary').click();
    for (const [key,value] of Object.entries(values)) await root.locator(`[name="${key}"]`).selectOption(value);
    await root.locator('[type=submit]').click();
    await wait(); await check(false);
  };
  return { field, button, text, wait, check, open, panel, action, select, run, write, user, rows, data, form };
}

test('Recovery and rights exercises use the same tab and the same teaching backup', async () => {
  const browser = await chromium.launch({channel:'chrome', headless:true, chromiumSandbox:true});
  try {
    const context = await browser.newContext({viewport:sizes[0], offline:true});
    const slides = await context.newPage();
    await slides.goto(new URL('../index.html#rights-lab',base).href);
    const stage = slides.locator('#stage');
    assert.match(await stage.innerText(), /Do this live only after slide 75.*Predict the result/s);
    // Finish the prediction first. The hands-on link only appears after recovery.
    const complete = async (id,count) => {
      for(let i=0;i<count;i++) {
        assert.equal(await stage.getAttribute('data-slide'),id);
        assert.equal(await stage.getAttribute('data-frame'),String(i));
        await slides.click('#next');
      }
    };
    await complete('rights-lab',5);
    await complete('backup',5);
    assert.equal(await stage.getAttribute('data-slide'),'restore');
    assert.match(await stage.innerText(), /existing backup.*Stay on paper/);
    const [page] = await Promise.all([context.waitForEvent('page'), stage.locator('a.run').click()]);
    const {wait,text,panel,action,data,user,run,form} = app(page);
    const confirmations = [];
    page.on('dialog', dialog => { confirmations.push(dialog.message()); return dialog.accept(); });
    await wait();
    assert.match(await text('backup-label'), /No teaching backup/);
    const loan203 = async () => (await data('loan')).find(row=>row[0]==='203').slice(-2);
    assert.deepEqual(await loan203(), ['6','FALSE']);
    await panel('backup'); await action('backup');
    const saved = await text('backup-label');
    await page.locator('[data-dbms-example=backup-change]').click();
    await action('run');
    assert.deepEqual(await loan203(), ['0','TRUE']);
    await panel('backup'); await action('outage'); await action('restore');
    assert.deepEqual(await loan203(), ['6','FALSE']);
    await complete('restore',4);
    await stage.locator('a[href="#rights-lab"]').click();
    await slides.locator('#stage[data-slide="rights-lab"]').waitFor();
    assert.match(await stage.innerText(), /same practice tab/);
    await complete('rights-lab',3);
    assert.match(await stage.innerText(), /switch to Student.*Try UPDATE as Student and press Run SQL/);
    await slides.click('#next');
    assert.match(await stage.innerText(), /Restore that same teaching backup/);
    assert.equal(await stage.locator('a[href^="workbench/"]').count(),0);
    await user('student_user'); await run('security-read'); await run('security-write',true);
    await user('librarian_user'); await run('security-write');
    assert.deepEqual(await loan203(), ['6','TRUE']);
    for(const [operation,subject,denied] of [['GRANT','student_user',false],['GRANT','library_readers',false],
      ['REVOKE','student_user',false],['REVOKE','library_readers',true]]) {
      await user('postgres'); await panel('users');
      await form('grant',{operation,subject,privilege:'UPDATE',table:'loan'});
      await user('student_user'); await run('security-write',denied);
    }
    await user('postgres'); await panel('backup');
    assert.equal(await text('backup-label'),saved);
    await action('restore');
    assert.deepEqual(await loan203(), ['6','FALSE']);
    assert.equal(confirmations.length,2);
    for(const message of confirmations) assert.match(message,/^Restore the teaching backup/);
    await stage.locator('a[href="#security-summary"]').click();
    await slides.locator('#stage[data-slide="security-summary"]').waitFor();
  } finally { await browser.close(); }
});

for (const viewport of sizes) test('Offline Library DBMS · ' + viewport.width, async () => {
  const browser = await chromium.launch({channel:'chrome', headless:true, chromiumSandbox:true});
  try {
    const context = await browser.newContext({viewport, offline:true});
    const errors = [];
    context.on('request', request => { if (/^https?:/.test(request.url())) errors.push(request.url()); });
    context.on('page', page => {
      page.on('pageerror', err => errors.push(err.message));
      page.on('dialog', dialog => dialog.accept());
      page.setDefaultTimeout(8000);
    });
    const page = await context.newPage();
    const {field,button,text,wait,check,open,panel,action,select,run,write,user,rows,data,form} = app(page);
    async function inspect(name) {
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),false,name);
      await page.screenshot({path: join(temp, viewport.width+'-'+name+'.png'), fullPage:true});
    }
    await open('?panel=sql&example=integrity-orphan&from=library-er');
    assert.match(await text('storage'), /Saved in this browser/);
    assert.deepEqual(await page.evaluate(async () => (await indexedDB.databases()).map(db => db.name)), ['as9618-s8-course']);
    assert.equal(await page.locator('[data-return]').evaluate(el => el.hash), '#library-er');
    assert.match(await text('example-note'), /not executed/);
    assert.match(await field('editor').inputValue(), /207, 99/);
    assert.equal((await data('loan')).length, 5);
    for (const name of panels) { await panel(name); await inspect(name); }
    await action('run',true);
    assert.match(await text('status'), /foreign-key/);
    assert.equal((await data('loan')).length, 5);
    await page.locator('[data-dbms-panel=data]').focus();
    await page.keyboard.press('ArrowLeft');
    assert.equal(await page.locator('[role=tab][aria-selected=true]').getAttribute('data-dbms-panel'),'sql');
    for (const [name,pattern] of [['duplicate',/unique|primary/], ['negative',/CHECK/], ['delete-parent',/foreign-key/]]) {
      await panel('integrity');
      await page.locator(`[data-dbms-example="integrity-${name}"]`).click();
      assert.match(await text('example-note'), /not executed/);
      await action('run',true);
      assert.match(await text('status'), pattern);
    }
    for (const [id,expected] of Object.entries(queries)) {
      await run(id);
      assert.deepEqual(await rows('results'),expected,id);
    }
    await inspect('combined');
    assert.ok(await field('editor').evaluate(e => e.scrollHeight <= e.clientHeight + 1));
    assert.ok(await field('results').locator('.s8-dbms-table').evaluate(e => e.scrollWidth <= e.clientWidth + 1));
    await write('SELECT MembrName FROM Member;',true);
    assert.match(await text('status'),/does not exist/);
    await write('SELECT 47 + 12 AS mycalculation;');
    assert.deepEqual(await rows('results'), [['59']]);
    await write('BEGIN; DELETE FROM Loan; SELECT Missing FROM Member;',true);
    assert.equal((await data('loan')).length,5);
    await panel('sql'); await select('example','update'); await action('plan');
    assert.match(await text('plan'), /ModifyTable/);
    assert.equal((await data('loan'))[2][5], '6');
    await panel('backup'); await action('backup');
    await page.locator('[data-dbms-example=backup-change]').click();
    await action('run');
    assert.deepEqual(await rows('results'), [['loanid 203','fee','6','0'],['loanid 203','returned','FALSE','TRUE']]);
    await inspect('changes');
    assert.ok(await page.evaluate(() => {
      const input = document.querySelector('[data-dbms-field=editor]').getBoundingClientRect();
      const output = document.querySelector('[data-dbms-field=results]').getBoundingClientRect();
      return input.top >= 0 && input.bottom <= innerHeight && output.top >= 0 && output.bottom <= innerHeight + 1;
    }), 'the changed fields and the UPDATE must be visible together');
    assert.equal((await data('loan'))[2][5],'0');
    await open('?panel=schema&example=dictionary-add-note');
    assert.equal(await page.locator('[data-dbms-view]:visible').getAttribute('data-dbms-view'),'schema');
    assert.match(await field('editor').inputValue(), /ALTER TABLE Member ADD Note/);
    await form('column', {table:'member'});
    await panel('dictionary');
    assert.ok((await rows('dictionary')).some(r=>r[0]==='member' && r[1]==='note' && r[3]==='80' && r[4]==='YES'));
    assert.ok((await data('member')).every(r=>r.at(-1)==='NULL'));
    await run('dictionary-add-note',true);
    assert.match(await text('status'), /already exists/);
    await panel('users'); await user('student_user');
    await run('security-read'); assert.deepEqual(await rows('results'),queries.select);
    await run('security-write',true); assert.match(await text('status'),/access right/);
    await user('postgres');
    await panel('users');
    await form('grant',{operation:'GRANT',subject:'student_user',privilege:'UPDATE',table:'loan'});
    await form('grant',{operation:'REVOKE',subject:'library_readers',privilege:'SELECT',table:'member'});
    await user('student_user');
    await run('security-write');
    const second = await context.newPage();
    const other = app(second);
    await other.open('?panel=data&table=member');
    assert.equal(await other.field('user').inputValue(), 'student_user');
    assert.match(await other.text('records'), /Access denied/);
    await second.close();
    await user('librarian_user'); await run('insert');
    assert.equal((await data('member')).length,5);
    await panel('backup'); await action('outage',true); await user('postgres'); await action('outage');
    await panel('data'); assert.match(await text('records'),/unavailable/);
    await open('?panel=backup');
    await action('restore');
    assert.equal((await data('loan'))[2][5],'6');
    await user('student_user');
    const members = await data('member');
    assert.equal(members.length,4); assert.equal(members[0].length,5);
    await run('security-write',true);
    await user('postgres');
    await run('create-database');
    assert.equal(await field('database').inputValue(),'schoollibrary');
    await select('database','librarybuild'); await action('connect');
    await panel('data'); assert.match(await text('records'),/No user tables/);
    await run('create-tables');
    assert.equal((await data('loan')).length,0);
    await run('insert-fixture');
    await run('alter-column'); await run('add-primary-key'); await run('add-foreign-key');
    await panel('integrity');
    assert.match(await text('constraints'), /readinggroupmember/);
    await run('insert'); await run('update'); await run('delete');
    await open('?panel=data&table=loan');
    assert.equal(await field('database').inputValue(),'librarybuild');
    assert.deepEqual((await rows('records')).map(row=>row[0]),['201','202','203','205']);
    assert.equal((await rows('records'))[2][5],'0');
    assert.equal((await data('member')).length,5);
    await select('database','schoollibrary'); await action('connect');
    assert.equal((await data('member')).length,4);
    await form('member');
    assert.equal((await data('member'))[4][1],'Elena');
    if (viewport.width===1280) {
      await write('BEGIN; DELETE FROM Member WHERE MemberID=5; SELECT pg_sleep(25); COMMIT;',true);
      assert.match(await text('status'),/too long/);
      await write('SELECT MemberName FROM Member WHERE MemberID=5;');
      assert.deepEqual(await rows('results'),[['Elena']]);
    }
    await action('reset');
    assert.equal((await data('member')).length,4);
    assert.equal((await data('loan')).length,5);
    assert.equal(await field('database').locator('option[value=librarybuild]').count(),0);
    await panel('backup'); assert.match(await text('backup-label'),/No teaching backup/);
    await page.reload(); await wait(); await check(false);
    assert.equal((await data('member')).length,4);
    if (viewport.width === 1280) {
      const staleTab = await context.newPage();
      const stale = app(staleTab);
      await stale.open('?example=delete');
      await run('insert');
      await stale.action('run', true);
      assert.match(await stale.text('status'), /Another tab/);
      assert.equal((await stale.data('loan')).length, 5);
      assert.equal((await stale.data('member')).length, 5);
      await staleTab.close();
      // In the isolated copy only, simulate a newer course saving an
      // incompatible snapshot. A reset here must not overwrite it.
      const version = async (modify = false) => page.evaluate(async modify => {
        const store = createSnapshotStore();
        const config = JSON.parse(document.querySelector('[data-dbms-config]').textContent);
        const id = [location.pathname,config.id,config.engineVersion,config.seedVersion,config.formatVersion].join(':');
        let record = await store.read(id);
        if (modify) record = await store.commit(id, record.revision, {...record,seedVersion:77});
        return [record.seedVersion,record.revision,record.snapshot.dump.size];
      }, modify);
      const saved = await version(true);
      await page.reload(); await wait(); await check(false);
      assert.match(await text('storage'), /incompatible/);
      await action('reset');
      await action('retry-save', true);
      assert.deepEqual(await version(),saved);
    }
    await page.close();
    const noStorage = await context.newPage();
    await noStorage.addInitScript(() => Object.defineProperty(globalThis, 'indexedDB', {value:undefined}));
    const isolated = app(noStorage);
    await isolated.open('?example=aggregate');
    assert.match(await isolated.text('storage'), /Temporary mode/);
    await isolated.action('run'); assert.deepEqual(await isolated.rows('results'),queries.aggregate);
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
});
