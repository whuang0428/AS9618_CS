// Run with AS9618_PLAYWRIGHT_MODULE pointing to an installed Playwright package.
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
const temp = mkdtempSync(join(tmpdir(), 's8-reading-'));
const copy = join(temp, 'section-8');
after(() => rmSync(temp, {recursive:true, force:true}));
cpSync((process.env.AS9618_SECTION8_TEST_ROOT ? pathToFileURL(join(process.env.AS9618_SECTION8_TEST_ROOT, '/')) : new URL('../../../web/course-v3/section-8/', import.meta.url)), copy, { recursive: true });
const root = pathToFileURL(copy + '/').href;
const lesson = n => root + 'reading/lesson-0' + n + '/index.html';
const models = root + 'reading/labs.html';
console.log('Offline reading copy and captures', temp);

// Lesson, teaching cards, teacher-written questions, exam parts, original extracts.
const lessons = [[42,17,7,0,0], [43,11,6,7,18], [44,8,9,4,11],
  [45,4,3,0,0], [46,8,7,0,0], [47,17,13,9,29]];
const card = '[data-s8-card]';
const answers = '.s8-choice[open],.practice-question details[open],.exam-reveal[open]';
const orderLines = [['501','C7','Amina','P1','Pen','2','3'], ['501','C7','Amina','P2','Pad','5','1'],
  ['502','C7','Amina','P1','Pen','2','2']];
const rows = locator => locator.locator('tbody tr').evaluateAll(all => all.map(tr => [...tr.cells].map(td => td.textContent)));
async function shot(page, name, subject) {
  if (subject) await subject.evaluate(el => el.scrollIntoView({block:'center'}));
  return page.screenshot({path:join(temp, page.viewportSize().width + '-' + name + '.png')});
}

async function fit(page, label) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.ok(overflow <= 1, label + ' exceeds screen by ' + overflow + 'px');
}

async function allDetails(page, hasScript) {
  const result = await page.evaluate(async useScript => {
    const all = selector => [...document.querySelectorAll(selector)];
    const details = all('main details:not(.s8-directory)');
    const problems = [];
    for (const detail of details) {
      const head = detail.querySelector(':scope > summary');
      if (!head?.getBoundingClientRect().width) {
        problems.push('Missing or hidden disclosure ' + detail.outerHTML.slice(0, 110));
        continue;
      }
      // Use native disclosure controls for both scripted and noscript reading.
      if (detail.open) head.click();
      head.click();
      if (!detail.open || !(detail.textContent.slice(head.textContent.length).trim() || detail.querySelector('img,svg'))) {
        problems.push('Empty or closed ' + head.textContent);
      }
    }
    for (const img of all('main img')) {
      await img.decode();
      const link = img.closest('.official-extract')?.querySelector('a');
      if (!img.getBoundingClientRect().width || img.naturalWidth !== +img.getAttribute('width') ||
          img.naturalHeight !== +img.getAttribute('height') || !img.alt || link?.href !== img.src ||
          link?.target !== '_blank' || !img.src.startsWith('file:')) problems.push(img.src);
    }
    for (const item of all('main p,main h3,main summary,main button,main pre')) {
      if (!item.getBoundingClientRect().width) continue;
      const style = getComputedStyle(item);
      if (parseFloat(style.fontSize) < 12 ||
          (style.overflowX === 'hidden' && item.scrollWidth > item.clientWidth + 2)) {
        problems.push('Small or clipped ' + item.innerText.slice(0, 100));
      }
    }
    const zoom = all('.s8-enlarge');
    if (useScript) {
      // Test the dispatch separately from the workbench's SQL engine. No
      // additional window or database is needed to observe the requested URL.
      const originalOpen = window.open;
      let requested;
      window.open = (url,target,flags) => { requested = [url.href,target,flags]; };
      for (const opener of all('[data-s8-open-dbms]')) {
        requested = undefined;
        opener.click();
        const expected = new URL('../../workbench/index.html',location.href);
        expected.searchParams.set('panel',opener.dataset.panel);
        if (opener.dataset.example) expected.searchParams.set('example',opener.dataset.example);
        if (requested?.[0] !== expected.href || requested?.[1] !== '_blank' || requested?.[2] !== 'noopener') {
          problems.push('Missing workbench request ' + expected.href);
        }
      }
      window.open = originalOpen;
      const dialog = document.querySelector('dialog.s8-material-dialog');
      const originals = all('.official-extract');
      const seen = new Set();
      for (const button of zoom) {
        if (!button.getBoundingClientRect().width) problems.push('Hidden zoom ' + button.textContent);
        button.click();
        const material = dialog.lastElementChild;
        if (!dialog.open || !material.getBoundingClientRect().width || material.matches('form')) problems.push('Zoom did not open');
        if (material.matches('.official-extract')) {
          seen.add(material);
          if (material.querySelector('img').getBoundingClientRect().width < 799) problems.push('Unreadable zoom');
        }
        await new Promise(resolve => {
          dialog.addEventListener('close', resolve, { once:true });
          dialog.querySelector('form button').click();
        });
        if (!material.isConnected || material.closest('dialog') || document.activeElement !== button) {
          problems.push('Zoom material or keyboard focus not restored');
        }
      }
      if (seen.size !== originals.length) problems.push('Missing zoom for an original');
    }
    return {details:details.length, zoom:zoom.length, problems};
  }, hasScript);
  assert.deepEqual(result.problems, [], page.url() + ' ' + JSON.stringify(result.problems.slice(0, 5)));
  if (!hasScript) assert.equal(result.zoom, 0);
  await fit(page, page.url() + ' fully expanded');
  return result;
}

async function printChecks(page, n, practice, papers, extracts) {
  // Exercise each print control. Pause at beforeprint to inspect the rendered
  // print media without a native print dialog or a physical printer.
  const state = () => page.locator('details').evaluateAll(ds => ds.map(d => d.open));
  const before = await state();
  await page.evaluate(() => { window.print = () => window.dispatchEvent(new Event('beforeprint')); });
  for (const mode of ['questions','answers']) {
    await page.locator('[data-s8-print="' + mode + '"]').click();
    await page.emulateMedia({media:'print'});
    assert.equal(await page.locator('main').getAttribute('data-print-mode'), mode);
    assert.equal(await page.locator('.practice-question:visible').count(), practice);
    assert.equal(await page.locator('.exam-question:visible').count(), papers);
    assert.equal(await page.locator('.exam-source-link:visible').count(), papers);
    assert.equal(await page.locator('.s8-enlarge:visible,.s8-navigation:visible').count(), 0);
    assert.equal(await page.locator('.exam-question-sheet img:visible').count(),
      await page.locator('.exam-question-sheet img').count());
    const reveal = page.locator('.practice-question details,.exam-reveal');
    assert.equal(await page.locator('.practice-question details[open]:visible,.exam-reveal[open]:visible').count(),
      mode === 'answers' ? await reveal.count() : 0);
    if (mode === 'answers') assert.equal(await page.locator('main img:visible').count(), extracts);
    if (page.viewportSize().width === 1280) {
      // The print layout cannot rely on horizontal scrolling. Check A4 at
      // 96 CSS pixels per inch before generating the real paginated PDF.
      const viewport = page.viewportSize();
      await page.setViewportSize({width:794,height:1123});
      const clipped = await page.locator('main pre:visible,main .official-page-scroll:visible').evaluateAll(nodes =>
        nodes.filter(el => el.scrollWidth > el.clientWidth + 1).map(el => el.innerText || el.querySelector('img')?.alt)
      );
      assert.deepEqual(clipped,[], 'A4 print overflow in lesson ' + n + ': ' + clipped.join(', '));
      await page.pdf({format:'A4', path:join(temp, 'lesson-0' + n + '-' + mode + '.pdf')});
      await page.setViewportSize(viewport);
    }
    await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
    await page.emulateMedia({media:'screen'});
    assert.deepEqual(await state(), before);
    assert.equal(await page.locator('main').getAttribute('data-print-mode'), null);
    assert.equal(await page.locator(card + ':visible').count(), 1);
  }
}

async function demos(page) {
  for (const [id, attr, choices] of [
    ['s8-entities-and-rows','data-s8-vocabulary',['entity','table','record','field']],
    ['s8-library-er','data-s8-er-highlight',['member-loan','copy-loan','member-card','book-copy']]
  ]) {
    await page.goto(lesson(42) + '#' + id);
    const container = page.locator('#' + id);
    const last = '[' + attr + '="' + choices.at(-1) + '"]';
    for (const value of choices) {
      const button = container.locator('[' + attr + '="' + value + '"]');
      await button.click();
      assert.equal(await button.getAttribute('aria-pressed'), 'true');
      assert.equal(await container.locator('[' + attr + '][aria-pressed=true]').count(), 1);
    }
    await container.locator('.s8-enlarge').first().click();
    const dialog = page.locator('dialog[open]');
    assert.equal(await dialog.locator(last).getAttribute('aria-pressed'), 'true');
    if (id === 's8-library-er') {
      await page.waitForFunction(() => getComputedStyle(document.querySelector('dialog [data-s8-er-edge=book-copy]')).stroke === 'rgb(182, 107, 32)');
    } else {
      assert.equal(await dialog.locator('tbody tr:first-child td:first-of-type').first().evaluate(td => getComputedStyle(td).backgroundColor), 'rgb(255, 231, 173)');
    }
    await shot(page, id);
    await page.keyboard.press('ArrowLeft');
    assert.equal(await dialog.count(), 1);
    await page.keyboard.press('Escape');
    await container.locator(last).waitFor();
    assert.equal(await container.locator(last).getAttribute('aria-pressed'), 'true');
  }
}

async function navigation(page) {
  await page.goto(lesson(42));
  const current = () => page.locator(card + ':visible').getAttribute('id');
  const next = page.locator('[data-s8-next]');
  const previous = page.locator('[data-s8-prev]');
  assert.ok(await previous.isDisabled());
  await page.locator('.s8-choice:visible summary').first().click();
  await next.click();
  assert.equal(await page.locator(answers).count(), 0);
  await previous.click();
  assert.equal(await current(), 's8-flat-file');
  await page.locator('.s8-directory > summary').click();
  await page.locator('.s8-directory a[href="#s8-1-2"]').click();
  await page.waitForURL(lesson(42) + '#s8-1-2');
  await page.locator('#s8-entities-and-rows').waitFor();
  assert.equal(await current(), 's8-entities-and-rows');
  await page.goBack();
  await page.locator('#s8-flat-file').waitFor();
  assert.equal(await current(), 's8-flat-file');
  await page.locator('#s8-flat-file h3').first().focus();
  await page.keyboard.press('ArrowRight');
  assert.equal(await current(), 's8-flat-update-gap');
  await page.keyboard.press('ArrowLeft');
  assert.equal(await current(), 's8-flat-file');
  let redirects = 0;
  for (const [n] of lessons) {
    await page.goto(lesson(n));
    const bookmarks = await page.locator('[data-s8-moved]').evaluateAll(links => links.map(a => [a.id, a.href]));
    for (const [id,href] of bookmarks) {
      await page.goto(lesson(n) + '#' + id, {waitUntil:'commit'});
      await page.waitForURL(href);
      await page.locator(new URL(href).hash).waitFor();
      redirects++;
    }
  }
  assert.equal(redirects,29);
  await page.goto(lesson(42) + '#last-material');
  await next.click();
  await page.waitForURL(lesson(43));
  assert.equal(await current(), 's8-1nf-case');
  await previous.click();
  await page.waitForURL(lesson(42) + '#last-material');
  assert.equal(await current(), 's8-indexing');
  await page.goto(lesson(43) + '#e056');
  const original = page.locator('#e056 .exam-question-sheet .official-extract a').first();
  const source = await original.evaluate(a => a.href);
  const [popup] = await Promise.all([page.context().waitForEvent('page'), original.click()]);
  await popup.waitForURL(source);
  assert.ok(await popup.locator('img').evaluate(img => img.complete && img.naturalWidth > 0));
  await popup.close();
  assert.equal(await current(), 'attempt-e056');
  await page.goto(lesson(47) + '#last-material');
  assert.ok(await next.isDisabled());
}

async function pages(page, script) {
  let details = 0, zoom = 0;
  const practiceIDs = new Set(), examIDs = new Set();
  for (const [n, topics, practice, papers, extracts] of lessons) {
    await page.goto(lesson(n));
    assert.equal(await page.locator(card + '[data-objectives]').count(), topics);
    assert.equal(await page.locator('.practice-question details').count(), practice);
    assert.equal(await page.locator('.exam-question').count(), papers);
    assert.equal(await page.locator('main img').count(), extracts);
    assert.equal(await page.locator(answers).count(), 0);
    assert.equal(await page.locator('.exam-question [data-exam-role=marking-explanation] [data-exam-role=solution]').count(), papers);
    for (const [selector, ids] of [['.practice-question',practiceIDs],['.exam-question',examIDs]]) {
      for (const id of await page.locator(selector).evaluateAll(items => items.map(i => i.dataset.questionId))) ids.add(id);
    }
    const ids = await page.locator(card).evaluateAll(cards => cards.map(c => c.id));
    if (script) {
      assert.equal(await page.locator('main').getAttribute('data-mode'), 'classroom');
      // Follow the actual next action through all teaching and checkpoint cards.
      for (const [index, id] of ids.entries()) {
        if (index) await page.locator('[data-s8-next]').click();
        assert.equal(await page.locator(card + ':visible').getAttribute('id'), id);
        await fit(page, id);
        if (id === 'attempt-e056') {
          const mark = page.locator('#e056 [data-exam-role=marking-explanation] > summary');
          const solution = page.locator('#e056 [data-exam-role=solution] > summary');
          assert.ok(await solution.isHidden());
          await mark.click();
          assert.ok(await solution.isVisible());
          await solution.click();
          await mark.click();
          await page.waitForFunction(() => !document.querySelector('#e056 [data-exam-role=solution]').open);
          await mark.click();
          assert.equal(await solution.locator('..').getAttribute('open'),null);
          await solution.click();
          await shot(page,'revealed',solution);
          await page.locator('[data-s8-hide]').click();
          assert.ok(await solution.isHidden());
        }
        if (id === 's8-1nf-case' || id === 's8-query-start') await shot(page,id);
      }
      await page.locator('[data-s8-mode=reading]').click();
    }
    assert.equal(await page.locator('main').getAttribute('data-mode'), 'reading');
    assert.equal(await page.locator(card + ':visible').count(), ids.length);
    const counts = await allDetails(page, script);
    if (n === 42) {
      const flat = await rows(page.locator('#s8-library-complete-records table').filter({hasText:'Flat-file database'}));
      assert.deepEqual(flat.map(row => row[2]),['Asha','Asha','Ben','Chen','Ben']);
      assert.deepEqual(flat.map(row => row[6]),['Atlas','Atlas','Atlas','Orbit','Orbit']);
    } else if (n === 43) {
      for (const id of ['s8-1nf-case','s8-dependency-bridge','s8-2nf-case','s8-normalisation-reconstruct']) {
        assert.deepEqual(await rows(page.locator('#' + id + ' table:has(thead th:nth-child(7))')),orderLines);
      }
    } else if (n === 44) {
      assert.ok(await page.locator('#s8-query-processor summary').filter({hasText:'Optional'}).isVisible());
    }
    details += counts.details;
    zoom += counts.zoom;
    if (script) {
      await page.locator('[data-s8-mode=classroom]').click();
      assert.equal(await page.locator(answers).count(), 0);
      await page.locator('#practice > summary').click();
      await page.locator('.practice-question details > summary').first().click();
      await printChecks(page,n,practice,papers,extracts);
    }
  }
  assert.equal(practiceIDs.size,45);
  assert.equal(examIDs.size,20);
  if (!script) {
    await page.goto(models);
    assert.equal(await page.locator('noscript:visible').count(),1);
    await fit(page,'models without JS');
  }
  console.log(page.viewportSize().width, {script,details,zoom});
}

async function run(width, height, script, check) {
  const browser = await chromium.launch({ channel:'chrome', headless:true, chromiumSandbox:true });
  const errors = [];
  try {
    const context = await browser.newContext({viewport:{width,height},javaScriptEnabled:script,offline:true,reducedMotion:'reduce'});
    context.on('request', req => {
      if (!req.url().startsWith(root) && !req.url().startsWith('data:')) errors.push(req.url());
    });
    context.on('requestfailed', req => errors.push(req.url() + ' ' + req.failure()?.errorText));
    const page = await context.newPage();
    page.setDefaultTimeout(5500);
    page.on('pageerror', error => errors.push(error.message));
    try {
      await check(page);
      assert.deepEqual(errors,[]);
    } catch (error) {
      console.log(page.url(),errors);
      await shot(page, 'failure-' + (check.name || (script ? 'reading' : 'noscript')));
      throw error;
    }
  } finally {
    await browser.close();
  }
}

for (const [width,height] of [[1280,720],[390,844]]) {
  test(width + ' reading, extracts, zoom and print', () => run(width,height,true,page => pages(page,true)));
  test(width + ' noscript', () => run(width,height,false,page => pages(page,false)));
  test(width + ' navigation and return', () => run(width,height,true,navigation));
  test(width + ' vocabulary and ER', () => run(width,height,true,demos));
  test(width + ' all eight experiments and resets', () => run(width,height,true,experiments));
}

async function experiments(page) {
  await page.goto(models);
  assert.match(await page.locator('#relationships').textContent(),/101 and 102.*Book 1/);
  const clipped = [];
  const labs = page.locator('[data-s8-lab]');
  assert.equal(await labs.count(), 8);
  for (const lab of await labs.all()) {
    const id = await lab.getAttribute('data-s8-lab');
    const toggle = page.locator('#' + id + ' > summary');
    await toggle.click();
    const field = name => lab.locator('[data-s8-role="' + name + '"]');
    const action = name => lab.locator('[data-s8-action="' + name + '"]');
    const choose = (name, value) => field(name).selectOption(value);
    const status = field('status');
    const display = field(id === 'relationships' ? 'rules' : 'display');
    const initial = await display.innerText();
    const check = async ok => {
      assert.equal(await status.getAttribute('data-result'), ok ? 'accepted' : 'rejected',await status.innerText());
      await fit(page,id);
    };
    const apply = async (name, ok=true) => {
      await action(name).click();
      await check(ok);
    };
    const reset = async () => {
      await action('reset').click();
      assert.equal(await display.innerText(), initial);
      assert.equal(await status.getAttribute('data-result'),null);
    };
    assert.ok(initial.length > 10);
    await fit(page,id);
    switch (id) {
      case 'records':
        await choose('copy','1');
        await apply('write-name');
        assert.deepEqual((await rows(display)).map(r => r[2]),['Asha','Asha Patel','Asha','Asha','Asha','Asha']);
        await choose('storage','shared');
        assert.ok(await field('copy').isDisabled());
        await apply('write-name');
        assert.deepEqual((await rows(display)).map(r => r[2]),['Asha','Asha Patel','Asha','Asha Patel','Asha Patel','Asha Patel']);
        break;
      case 'keys':
        await apply('add-loan');
        await apply('add-loan',false);
        assert.deepEqual((await rows(display)).at(-1),['206','1','1','FALSE']);
        await choose('key-operation','member');
        await apply('add-member');
        assert.match(await display.innerText(),/Elena/);
        await choose('key-operation','delete');
        await apply('delete-member',false);
        await field('delete-member').fill('5');
        await apply('delete-member');
        assert.doesNotMatch(await display.innerText(),/Elena/);
        await field('delete-member').fill('4');
        await apply('delete-member');
        assert.doesNotMatch(await display.innerText(),/Dara/);
        assert.match(await lab.innerText(),/CARD04/);
        break;
      case 'relationships':
        await lab.locator('[data-choice="M:1"]').click();
        await check(false);
        for (const [pair,answer] of Object.entries({memberLoan:'1:M',bookCopy:'1:M',copyLoan:'1:M',memberCard:'1:1',memberCopy:'M:N'})) {
          await choose('relationship',pair);
          assert.ok(await field('relationship-result').isHidden());
          await lab.locator('[data-choice="' + answer + '"]').click();
          await check(true);
          assert.ok((await field('relationship-result').innerText()).includes(answer));
          if (pair === 'memberCard') assert.match(await display.innerText(),/zero or one/);
          if (pair === 'copyLoan') assert.match(await field('relationship-result').innerText(),/102.*202.*203/);
        }
        break;
      case 'normalisation': {
        await apply('normal-submit',false);
        const stages = ['ProductID ProductName UnitPrice Quantity','OrderID ProductID',
          'ProductID ProductName UnitPrice','OrderID CustomerID CustomerName','CustomerID CustomerName'];
        for (const [step,fields] of [...stages, stages.at(-1)].entries()) {
          if (step === 5) await action('normal-previous').click();
          for (const name of fields.split(' ')) await lab.locator('[data-s8-field][value="' + name + '"]').check();
          await apply('normal-submit');
          if (step === 0) {
            assert.ok(await display.locator('details[open] table').isVisible());
            assert.deepEqual(await rows(display.locator('table').last()),orderLines);
          }
        }
        const output = field('reconstruction');
        await apply('normal-reconstruct');
        assert.deepEqual(await rows(output),orderLines);
        const firstLine = output.locator('tbody tr').first();
        if (page.viewportSize().width === 390) {
          assert.equal(await firstLine.locator('td').first().evaluate(cell => getComputedStyle(cell,'::before').content), '"CustomerID"');
        }
        await shot(page,'normalisation',firstLine);
        for (const row of orderLines) {
          await choose('normal-line',row[0] + '|' + row[3]);
          await action('normal-inspect').click();
          assert.deepEqual((await rows(output)).at(-1),row);
        }
        await apply('normal-rename');
        assert.ok(await output.isHidden());
        await apply('normal-reconstruct');
        assert.deepEqual((await rows(output)).map(r => r[2]), Array(3).fill('Amina Khan'));
        break;
      }
      case 'metadata':
        await apply('metadata-name');
        await apply('metadata-length',false);
        await apply('metadata-note');
        assert.deepEqual((await rows(display)).at(-1),['Note','VARCHAR','80','Optional']);
        assert.equal((await rows(display)).filter(r => r.at(-1) === 'NULL').length,4);
        await apply('metadata-note',false);
        await reset();
        await apply('metadata-length');
        await apply('metadata-name',false);
        break;
      case 'integrity':
        await choose('role','reader');
        await apply('integrity-apply',false);
        assert.match(await status.innerText(),/denied/);
        await choose('role','librarian');
        for (const request of ['duplicate','missing','negative']) {
          await choose('request',request);
          if (request === 'negative') await shot(page,'negative-fee',field('request'));
          await apply('integrity-apply',false);
          assert.equal(await display.innerText(),initial);
        }
        await choose('request','valid');
        await apply('integrity-apply');
        assert.deepEqual((await rows(display)).at(-1),['206','4','1','FALSE']);
        await choose('request','return');
        await apply('integrity-apply');
        assert.equal((await rows(display)).find(r => r[0] === '203').at(-1),'TRUE');
        break;
      case 'backup':
        await apply('backup-restore',false);
        await apply('backup-snapshot');
        await apply('backup-return');
        assert.deepEqual((await rows(display)).filter(r => r[0] === '203'),[['203','2','6','TRUE'],['203','2','6','FALSE']]);
        await apply('backup-add');
        assert.equal((await rows(display)).length,11);
        await apply('backup-fail');
        assert.ok(await action('backup-snapshot').isDisabled());
        await apply('backup-restore');
        assert.match(await status.innerText(),/203.*206/);
        assert.deepEqual((await rows(display)).slice(0,5),(await rows(display)).slice(5));
        await lab.locator('.s8-history summary').click();
        assert.equal(await lab.locator('.s8-history li').count(),6);
        break;
      case 'index': {
        const trace = async (method, target, expected) => {
          await field('target-key').fill(target);
          await choose('lookup',method);
          await action('index-start').click();
          const seen = [];
          for (const _ of expected) {
            await action('index-step').click();
            const row = display.locator('.is-current');
            seen.push(await row.evaluate(tr => tr.cells[tr.cells.length === 2 ? 0 : 1].textContent));
          }
          assert.deepEqual(seen, expected);
          assert.ok(await action('index-step').isDisabled());
          await fit(page,'index');
        };
        await trace('scan','201',['205','204','203','202','201']);
        assert.deepEqual(await rows(field('index-trace')),[['Scan','0','5'],['Index','2','1']]);
        await trace('index','201',['203','201','201']);
        assert.match(await field('index-trace').innerText(),/Found Loan 201/);
        assert.deepEqual(await rows(field('index-trace')),[['Scan','0','5'],['Index','2','1']]);
        await shot(page,'index-comparison',field('index-trace'));
        await shot(page,'index',display);
        await trace('index','207',['203','204','205']);
        assert.match(await field('index-trace').innerText(),/No matching record/);
        assert.deepEqual(await rows(field('index-trace')),[['Scan','0','5'],['Index','3','0']]);
        await apply('index-update');
        const final = await rows(display);
        assert.equal(final[0][1],'209');
        assert.deepEqual(final.at(-1),['209','1']);
        await apply('index-update',false);
        break;
      }
      default: assert.fail('Unknown paper model ' + id);
    }
    clipped.push(...await lab.locator('select:visible').evaluateAll(selects => {
      const ctx = document.createElement('canvas').getContext('2d');
      return selects.flatMap(select => {
        const style = getComputedStyle(select);
        ctx.font = style.font;
        const space = select.clientWidth - parseFloat(style.paddingLeft) - 16;
        return [...select.options].filter(o => ctx.measureText(o.text).width > space + 1).map(o => o.text);
      });
    }));
    clipped.push(...await lab.locator('tbody :is(td,th):visible').evaluateAll(cells =>
      cells.filter(cell => {
        if (!/^[a-z0-9]+$/i.test(cell.textContent)) return false;
        const range = new Range();
        range.selectNodeContents(cell);
        return range.getClientRects().length > 1;
      }).map(cell => cell.textContent)
    ));
    await shot(page,'lab-' + id,display);
    await reset();
    await toggle.click();
    assert.ok(await lab.isHidden());
  }
  assert.deepEqual(clipped,[]);
}
