import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

// Opt in against a local HTTP preview, using the existing Chrome/Playwright setup.
const base = process.env.AS9618_BROWSER_BASE_URL;
const browserModule = process.env.AS9618_PLAYWRIGHT_MODULE;
const skip = !base || !browserModule ? 'Set AS9618_BROWSER_BASE_URL and AS9618_PLAYWRIGHT_MODULE for the real-browser check.' : false;
const url = hash => new URL(`/course-v3/section-6/presentation.html${hash ? `#${hash}` : ''}`, base).href;
const launch = () => createRequire(import.meta.url)(browserModule).chromium.launch({ channel: 'chrome', headless: true });
const root = page => page.locator('[data-s6-presentation]');
const active = page => page.locator('[data-deck-slide][data-deck-active="true"]');
const step = async page => Number(await root(page).getAttribute('data-deck-step'));
const ready = page => page.waitForFunction(() => document.querySelector('[data-s6-presentation]')?.dataset.deckReady === 'true');
const currentId = page => active(page).getAttribute('id');
const next = page => page.locator('[data-deck-next]');
const previous = page => page.locator('[data-deck-prev]');

async function go(page, id, revealed = 0) {
  const hash = id + (revealed ? `~step=${revealed}` : '');
  await page.evaluate(value => { location.hash = value; }, hash);
  await page.waitForFunction(({ id, revealed }) => {
    const root = document.querySelector('[data-s6-presentation]');
    return document.querySelector('[data-deck-slide][data-deck-active="true"]')?.id === id && Number(root.dataset.deckStep) === revealed;
  }, { id, revealed });
}
async function showElement(page, id) {
  const slide = await page.locator(`#${id}`).evaluate(element => {
    const slide = element.closest('[data-deck-slide]');
    return { id: slide.id, steps: slide.querySelectorAll('[data-deck-fragment]').length };
  });
  await go(page, slide.id, slide.steps);
  return slide;
}
async function revealAll(page) {
  const count = await active(page).locator('[data-deck-fragment]').count();
  while (await step(page) < count) await next(page).click();
}
async function newPage(browser, viewport = { width: 1366, height: 768 }) {
  const page = await browser.newPage({ viewport, reducedMotion: 'reduce' });
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url());
  await ready(page);
  return { page, errors };
}

async function antivirusSnapshot(lab) {
  return {
    response: await lab.locator('[data-s6-field="response"]').inputValue(),
    progress: await lab.locator('[data-s6-progress]').innerText(),
    stage: await lab.locator('[data-s6-stage]').innerText(),
    result: await lab.locator('[data-s6-result]').innerText(),
  };
}

async function inspectAntivirus(page, lab) {
  const choice = lab.locator('[data-s6-field="response"]');
  const stage = lab.locator('[data-s6-stage]');
  const value = label => stage.locator('.s6-lab-node').filter({ has: page.locator('span', { hasText: new RegExp(`^${label}$`) }) }).locator('strong');
  const advance = lab.locator('[data-s6-action="next"]');
  const back = lab.locator('[data-s6-action="previous"]');
  assert.equal(await lab.getAttribute('data-s6-variant'), 'exam');
  assert.equal(await lab.locator('input,select,textarea').count(), 1);
  assert.deepEqual(await choice.locator('option').evaluateAll(options => options.map(option => option.value)), ['quarantine', 'delete']);
  assert.equal(await choice.inputValue(), 'quarantine');
  for (const [response, action, fileState] of [
    ['quarantine', 'QUARANTINE', 'Kept in isolation; cannot run normally'],
    ['delete', 'DELETE', 'Removed from this computer'],
  ]) {
    if (response === 'delete') {
      await choice.selectOption(response);
      assert.match((await antivirusSnapshot(lab)).result, /Previous conclusions cleared/);
    }
    assert.equal((await antivirusSnapshot(lab)).progress, 'Step 1 / 3');
    assert.equal(await back.isDisabled(), true);
    assert.equal(await advance.isDisabled(), false);
    assert.equal(await stage.locator('h5').innerText(), '1 · Scan the file');
    assert.equal(await value('File').innerText(), 'download.exe');
    assert.equal(await value('Action').count(), 0, 'Changing the response clears the former quarantine/delete outcome.');
    await advance.click();
    assert.equal((await antivirusSnapshot(lab)).progress, 'Step 2 / 3');
    assert.equal(await stage.locator('h5').innerText(), '2 · Compare with known signatures');
    assert.equal(await value('File pattern').innerText(), 'V1');
    assert.equal(await value('Signature database').innerText(), 'V1');
    assert.equal(await value('Match').innerText(), 'Virus detected');
    assert.equal(await value('Action').count(), 0);
    const comparison = await antivirusSnapshot(lab);
    await advance.click();
    assert.equal((await antivirusSnapshot(lab)).progress, 'Step 3 / 3');
    assert.equal(await advance.isDisabled(), true);
    assert.equal(await stage.locator('h5').innerText(), '3 · Quarantine or delete');
    assert.equal(await value('Action').innerText(), action);
    assert.equal(await value('File state').innerText(), fileState);
    assert.equal(await value('File state').isVisible(), true);
    assert.match((await antivirusSnapshot(lab)).result, /scans regularly.*definitions up to date/);
    const completed = await antivirusSnapshot(lab);
    await back.click();
    assert.deepEqual(await antivirusSnapshot(lab), comparison, 'Back restores the comparison without retaining a final outcome.');
    await advance.click();
    assert.deepEqual(await antivirusSnapshot(lab), completed);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
  }
}

async function resetAntivirus(lab) {
  await lab.locator('[data-s6-action="reset"]').click();
  const reset = await antivirusSnapshot(lab);
  assert.equal(reset.response, 'quarantine');
  assert.equal(reset.progress, 'Step 1 / 3');
  assert.doesNotMatch(reset.stage, /QUARANTINE|DELETE|Kept in isolation|Removed from this computer/);
  assert.match(reset.result, /reset to its original inputs/);
  assert.equal(await lab.locator('[data-s6-action="previous"]').isDisabled(), true);
}

async function antispywareSnapshot(lab) {
  return {
    progress: await lab.locator('[data-s6-progress]').innerText(),
    stage: await lab.locator('[data-s6-stage]').innerText(),
    result: await lab.locator('[data-s6-result]').innerText(),
  };
}

async function inspectAntispyware(page, lab) {
  const stage = lab.locator('[data-s6-stage]');
  const value = label => stage.locator('.s6-lab-node').filter({ has: page.locator('span', { hasText: new RegExp(`^${label}$`) }) }).locator('strong');
  const advance = lab.locator('[data-s6-action="next"]');
  const back = lab.locator('[data-s6-action="previous"]');
  assert.equal(await lab.getAttribute('data-s6-variant'), 'exam');
  assert.equal(await lab.locator('input,select,textarea,.s6-lab-controls').count(), 0);
  assert.deepEqual(await lab.locator('button').evaluateAll(buttons => buttons.map(button => button.dataset.s6Action)), ['previous', 'next', 'reset']);
  assert.equal((await antispywareSnapshot(lab)).progress, 'Step 1 / 3');
  assert.equal(await back.isDisabled(), true);
  assert.equal(await advance.isDisabled(), false);
  assert.equal(await stage.locator('h5').innerText(), '1 · Scan installed programs');
  assert.equal(await value('Program').innerText(), 'Key recorder');
  assert.equal(await value('Secret activity').innerText(), 'Records and sends keystrokes');
  assert.equal(await value('Anti-spyware').innerText(), 'Scan installed software');
  assert.equal(await value('Match').count(), 0);
  assert.equal(await value('Anti-spyware action').count(), 0);
  const initial = await antispywareSnapshot(lab);
  await advance.click();
  assert.equal((await antispywareSnapshot(lab)).progress, 'Step 2 / 3');
  assert.equal(await stage.locator('h5').innerText(), '2 · Compare with known spyware');
  assert.equal(await value('Program').innerText(), 'Key recorder');
  assert.equal(await value('Database').innerText(), 'Known spyware patterns');
  assert.equal(await value('Match').innerText(), 'Spyware detected');
  assert.equal(await value('Anti-spyware action').count(), 0);
  const detected = await antispywareSnapshot(lab);
  await advance.click();
  assert.equal((await antispywareSnapshot(lab)).progress, 'Step 3 / 3');
  assert.equal(await advance.isDisabled(), true);
  assert.equal(await stage.locator('h5').innerText(), '3 · Remove the detected spyware');
  assert.equal(await value('Detected spyware').innerText(), 'Key recorder');
  assert.equal(await value('Anti-spyware action').innerText(), 'Removed');
  assert.equal(await value('Further recording and sending').innerText(), 'Stopped');
  assert.equal(await value('Further recording and sending').isVisible(), true);
  const complete = await antispywareSnapshot(lab);
  assert.match(complete.result, /scans regularly.*spyware definitions up to date/);
  assert.equal(new Set([initial.stage, detected.stage, complete.stage]).size, 3);
  await back.click();
  assert.deepEqual(await antispywareSnapshot(lab), detected, 'Back restores the detection before removal.');
  await back.click();
  assert.deepEqual(await antispywareSnapshot(lab), initial, 'Back to the scan clears the subsequent detection and removal states.');
  await advance.click();
  await advance.click();
  assert.deepEqual(await antispywareSnapshot(lab), complete);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
  return { initial, complete };
}

async function resetAntispyware(lab, initial) {
  await lab.locator('[data-s6-action="reset"]').click();
  const reset = await antispywareSnapshot(lab);
  assert.equal(reset.progress, initial.progress);
  assert.equal(reset.stage, initial.stage);
  assert.equal(reset.result, 'Walkthrough restarted. Predict what the scan will find.');
  assert.equal(await lab.locator('[data-s6-action="previous"]').isDisabled(), true);
  assert.equal(await lab.locator('[data-s6-action="next"]').isDisabled(), false);
}

test('fragments, backwards navigation, directory and reload preserve the requested slide and step', { skip, timeout: 60000 }, async () => {
  const browser = await launch();
  try {
    const { page, errors } = await newPage(browser);
    assert.equal(await root(page).getAttribute('data-mode'), 'presentation');
    const fragmented = await page.locator('[data-deck-slide]').evaluateAll(slides => slides.find(slide => slide.querySelector('[data-deck-fragment]')).id);
    await go(page, fragmented);
    const firstFragment = active(page).locator('[data-deck-fragment]').first();
    assert.equal(await firstFragment.getAttribute('aria-hidden'), 'true');
    assert.equal(await firstFragment.evaluate(element => element.inert), true);
    await next(page).click();
    assert.equal(await currentId(page), fragmented);
    assert.equal(await step(page), 1);
    assert.notEqual(await firstFragment.getAttribute('aria-hidden'), 'true');
    assert.equal(await firstFragment.evaluate(element => element.inert), false);
    await previous(page).click();
    assert.equal(await step(page), 0);
    await revealAll(page);
    const completeStep = await step(page);
    await next(page).click();
    assert.notEqual(await currentId(page), fragmented);
    await previous(page).click();
    assert.equal(await currentId(page), fragmented);
    assert.equal(await step(page), completeStep, 'Returning to the previous slide shows its last reveal.');

    const directory = page.locator('[data-deck-directory]');
    const firstSlides = await page.locator('[data-deck-slide]').evaluateAll(slides => {
      const first = new Map();
      for (const slide of slides) {
        if (!first.has(slide.dataset.topicId)) first.set(slide.dataset.topicId, slide.id);
      }
      return [...first];
    });
    for (const [topic, destination] of firstSlides) {
      await directory.locator('summary').click();
      await directory.locator(`[data-deck-topic-link="${topic}"]`).click();
      assert.equal(await currentId(page), destination, topic);
      assert.equal(await step(page), 0);
      assert.equal(await directory.evaluate(element => element.open), false);
    }
    await go(page, fragmented, 1);
    assert.match(new URL(page.url()).hash, /~step=1$/);
    await page.reload();
    await ready(page);
    assert.equal(await currentId(page), fragmented);
    assert.equal(await step(page), 1);
    assert.equal(await page.locator('[data-deck-slide]:visible').count(), 1);
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
});

test('Lesson 036 prints the permissions stimulus and separate exit ticket with answers closed', { skip, timeout: 60000 }, async () => {
  const browser = await launch();
  try {
    const page = await browser.newPage();
    await page.goto(new URL('/course-v3/lesson-036/#S6-L04-Q3', base).href);
    const exercise = page.locator('[data-question-id="S6-L04-Q3"]');
    assert.match(await exercise.getByRole('row', { name: /Payroll clerk/ }).innerText(), /Allow\s+Allow\s+Deny/);
    assert.match(await exercise.getByRole('row', { name: /Department manager/ }).innerText(), /Allow\s+Deny\s+Deny/);
    assert.equal(await exercise.locator('details').evaluate(element => element.open), false);

    await page.evaluate(() => { window.print = () => window.dispatchEvent(new Event('beforeprint')); });
    await page.locator('[data-s6-print="questions"]').click();
    await page.emulateMedia({ media: 'print' });
    const exitTicket = page.locator('#s6-security-exit-ticket');
    assert.equal(await exercise.getByRole('table').isVisible(), true);
    assert.equal(await exercise.locator('details').isVisible(), false);
    assert.equal(await exitTicket.getByText(/protect its computer system/i).isVisible(), true);
    assert.equal(await exitTicket.locator('.practice-question details').isVisible(), false);
  } finally { await browser.close(); }
});

test('the parity question offers keyboard access to named data tables before any answers', { skip, timeout: 60000 }, async () => {
  const browser = await launch();
  try {
    const { page, errors } = await newPage(browser, { width: 390, height: 844 });
    await go(page, 'attempt-e6i03');
    await active(page).getByRole('button', { name: /Open question and answer controls/ }).click();
    const question = page.getByRole('dialog').locator('[data-question-id="E6I03"]');
    const text = question.locator('[data-exam-role="question-text"]');
    await text.locator('summary').focus();
    await page.keyboard.press('Enter');
    const byte = text.getByRole('table', { name: 'Byte with the parity bit left blank' });
    const block = text.getByRole('table', { name: 'Bytes received by computer B' });
    assert.equal(await byte.getByRole('cell', { name: 'Blank' }).isVisible(), true);
    assert.equal(await block.getByRole('columnheader', { name: 'Column 8 (parity bit)' }).isVisible(), true);
    assert.equal(await block.getByRole('rowheader', { name: 'Parity byte', exact: true }).isVisible(), true);
    assert.equal(await block.getByRole('row').count(), 6);
    assert.equal(await question.locator('[data-exam-role="solution"]').evaluate(element => element.open), false);
    assert.equal(await question.locator('[data-exam-role="mark-scheme"]').evaluate(element => element.open), false);
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
});

test('cross-lesson navigation and mode changes keep independent live experiments in one document', { skip, timeout: 60000 }, async () => {
  const browser = await launch();
  try {
    const { page, errors } = await newPage(browser);
    const pair = page.locator('#s6-key-pair-lab');
    const pairNode = await pair.elementHandle();
    await showElement(page, 's6-key-pair-lab');
    await pair.locator('[data-s6-key-action="create-pair"]').click();
    await pair.locator('[data-s6-key-action="share-public"]').click();
    const pairState = await pair.locator('[data-s6-key-stage]').textContent();
    const earlier = page.locator('#s6-encryption-overview-lab');
    const later = page.locator('#s6-encryption-full-lab');
    for (const [id, text] of [['s6-encryption-overview-lab', 'First classroom message'], ['s6-encryption-full-lab', 'Second classroom message']]) {
      await showElement(page, id);
      const lab = page.locator(`#${id}`);
      await lab.locator('[data-s6-field="message"]').fill(text);
      await lab.locator('[data-s6-action="next"]').click();
    }
    const earlierState = await earlier.locator('[data-s6-stage]').textContent();
    const laterState = await later.locator('[data-s6-stage]').textContent();
    const timeOrigin = await page.evaluate(() => performance.timeOrigin);
    const boundary = await page.locator('[data-deck-slide]').evaluateAll(slides => {
      const index = slides.findIndex((slide, index) => index && slide.dataset.lesson !== slides[index - 1].dataset.lesson);
      return { before: slides[index - 1].id, after: slides[index].id, steps: slides[index - 1].querySelectorAll('[data-deck-fragment]').length };
    });
    await go(page, boundary.before, boundary.steps);
    await next(page).click();
    assert.equal(await currentId(page), boundary.after);
    assert.equal(await page.evaluate(() => performance.timeOrigin), timeOrigin, 'Crossing a lesson boundary must not navigate or reload the document.');
    assert.equal(await pairNode.evaluate(node => node === document.getElementById('s6-key-pair-lab')), true);
    assert.equal(await pair.locator('[data-s6-key-stage]').textContent(), pairState);
    assert.equal(await earlier.locator('[data-s6-field="message"]').inputValue(), 'First classroom message');
    assert.equal(await later.locator('[data-s6-field="message"]').inputValue(), 'Second classroom message');
    assert.equal(await earlier.locator('[data-s6-stage]').textContent(), earlierState);
    assert.equal(await later.locator('[data-s6-stage]').textContent(), laterState);

    await showElement(page, 's6-key-pair-lab');
    await page.locator('[data-deck-mode="reading"]').click();
    assert.equal(await root(page).getAttribute('data-mode'), 'reading');
    assert.equal(await page.locator('[data-deck-fragment][aria-hidden="true"]').count(), 0);
    const explanations = page.locator('[data-deck-notes],[data-s6-key-fallback]');
    assert.ok(await explanations.count());
    assert.equal(await explanations.evaluateAll(elements => elements.every(element => element.open)), true, 'Full reading includes explanations without requiring every disclosure to be opened.');
    const sourceCopies = page.locator('.s6-deck-source-copy');
    assert.ok(await sourceCopies.count());
    assert.equal(await sourceCopies.evaluateAll(elements => elements.every(element => !element.open)), true, 'Full reading must not automatically repeat optional source wording.');
    assert.equal(await page.locator('.exam-reveal[open]').count(), 0, 'Reading explanations must not reveal practice answers.');
    const schemes = page.locator('[data-exam-role="mark-scheme"]');
    assert.equal(await schemes.count(), 11);
    assert.equal(await schemes.evaluateAll(elements => elements.every(element => !element.open)), true, 'Official mark schemes stay closed.');
    assert.equal(await pair.locator('[data-s6-key-fallback] li').last().isVisible(), true, 'The full key walkthrough is actually visible, not only marked open.');
    await pair.scrollIntoViewIfNeeded();
    await page.locator('[data-deck-mode="presentation"]').click();
    assert.equal(await root(page).getAttribute('data-mode'), 'presentation');
    assert.equal(await explanations.evaluateAll(elements => elements.every(element => !element.open)), true, 'Returning to presentation closes the expanded reading explanations.');
    assert.equal(await pairNode.evaluate(node => node === document.getElementById('s6-key-pair-lab')), true);
    assert.equal(await pair.locator('[data-s6-key-stage]').textContent(), pairState);
    assert.equal(await earlier.locator('[data-s6-stage]').textContent(), earlierState);
    assert.equal(await later.locator('[data-s6-stage]').textContent(), laterState);
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
});

test('keyboard controls keep their own keys and enlargement moves the live node back intact', { skip, timeout: 60000 }, async () => {
  const browser = await launch();
  try {
    const { page, errors } = await newPage(browser);
    await showElement(page, 's6-encryption-full-lab');
    const before = await currentId(page);
    const beforeStep = await step(page);
    const input = page.locator('#s6-encryption-full-lab [data-s6-field="message"]');
    await input.focus();
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Space');
    assert.equal(await currentId(page), before);
    assert.equal(await step(page), beforeStep);
    await showElement(page, 's6-byte-parity-lab');
    const paritySlide = await currentId(page);
    const parity = page.locator('#s6-byte-parity-lab');
    await parity.locator('[data-s6-mode="byte"]').focus();
    await page.keyboard.press('ArrowRight');
    assert.equal(await parity.locator('[data-s6-field="mode"]').inputValue(), 'block');
    assert.equal(await currentId(page), paritySlide);

    await showElement(page, 's6-key-pair-lab');
    const pair = page.locator('#s6-key-pair-lab');
    const original = await pair.elementHandle();
    const slideId = await currentId(page);
    await pair.locator('[data-s6-key-action="create-pair"]').focus();
    await page.keyboard.press('ArrowRight');
    assert.equal(await currentId(page), slideId);
    await page.keyboard.press('Enter');
    assert.equal(await pair.getAttribute('data-key-step'), 'share');
    const enlarge = active(page).locator('[data-deck-enlarge]').first();
    await enlarge.click();
    const dialog = page.locator('[data-deck-dialog]');
    await dialog.waitFor({ state: 'visible' });
    assert.equal(await dialog.locator('#s6-key-pair-lab').count(), 1);
    assert.equal(await original.evaluate(node => node === document.getElementById('s6-key-pair-lab')), true);
    await pair.locator('[data-s6-key-action="share-public"]').click();
    assert.equal(await pair.getAttribute('data-key-step'), 'owner');
    await page.keyboard.press('ArrowRight');
    assert.equal(await currentId(page), slideId, 'An open overlay must not turn the deck.');
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    await active(page).locator('#s6-key-pair-lab').waitFor({ state: 'visible' });
    assert.equal(await active(page).locator('#s6-key-pair-lab').count(), 1);
    assert.equal(await original.evaluate(node => node === document.getElementById('s6-key-pair-lab')), true);
    assert.equal(await pair.getAttribute('data-key-step'), 'owner');
    assert.equal(await enlarge.evaluate(button => document.activeElement === button), true);
    await pair.locator('[data-s6-key-back]').click();
    assert.equal(await pair.getAttribute('data-key-step'), 'share');

    const answerSlide = await page.locator('.s6-deck-body .s6-deck-composite .exam-reveal').first().evaluate(answer => {
      const slide = answer.closest('[data-deck-slide]');
      return { id: slide.id, steps: slide.querySelectorAll('[data-deck-fragment]').length };
    });
    await go(page, answerSlide.id, answerSlide.steps);
    const answer = active(page).locator('.s6-deck-composite .exam-reveal').first();
    const originalAnswer = await answer.elementHandle();
    const originalParent = await answer.locator('..').elementHandle();
    const answerText = await answer.textContent();
    await answer.locator(':scope > summary').click();
    await dialog.waitFor({ state: 'visible' });
    assert.equal(await originalAnswer.evaluate(node => node === document.querySelector('[data-deck-dialog] .exam-reveal')), true, 'A composite answer opens in the dialog using the original details node.');
    assert.equal(await originalAnswer.evaluate(node => node.open), true);
    assert.equal(await dialog.locator('.exam-reveal > :not(summary)').first().isVisible(), true);
    assert.equal(await dialog.locator('.exam-reveal').textContent(), answerText);
    await page.keyboard.press('Escape');
    await answer.waitFor({ state: 'visible' });
    assert.equal(await originalAnswer.evaluate((node, parent) => node.parentElement === parent, originalParent), true);
    assert.equal(await answer.evaluate(node => node.open), false, 'Closing an answer dialog restores its collapsed state.');
    await page.locator('[data-deck-mode="reading"]').click();
    await answer.locator(':scope > summary').click();
    assert.equal(await answer.evaluate(node => node.open), true, 'The same answer opens inline in Full reading.');
    assert.equal(await dialog.evaluate(node => node.open), false);
    assert.equal(await originalAnswer.evaluate((node, parent) => node.parentElement === parent, originalParent), true);
    assert.equal(await answer.locator(':scope > :not(summary)').first().isVisible(), true);
    await page.locator('[data-deck-mode="presentation"]').click();
    assert.equal(await originalAnswer.evaluate(node => node.open), false);
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
});

test('the short security labs and complete signature diagram retain their original nodes and state in every view', { skip, timeout: 120000 }, async () => {
  const browser = await launch();
  try {
    for (const viewport of [{ width: 1366, height: 768 }, { width: 1920, height: 1080 }, { width: 390, height: 844 }]) {
      const { page, errors } = await newPage(browser, viewport);
      const mobile = viewport.width < 600;
      if (mobile) await page.locator('[data-deck-mode="reading"]').click();
      else await showElement(page, 's6-firewall-lab');
      const lab = page.locator('#s6-firewall-lab');
      const originalLab = await lab.elementHandle();
      const labParent = await lab.locator('..').elementHandle();
      const port = lab.locator('[data-s6-field="port"]');
      const progress = lab.locator('[data-s6-progress]');
      const stage = lab.locator('[data-s6-stage]');
      const advance = lab.locator('[data-s6-action="next"]');
      const back = lab.locator('[data-s6-action="previous"]');
      const result = lab.locator('[data-s6-result]');
      const action = stage.locator('.s6-lab-node').filter({ has: page.locator('span', { hasText: /^Firewall action$/ }) }).locator('strong');
      const snapshot = async () => ({ port: await port.inputValue(), progress: await progress.innerText(), stage: await stage.innerText(), result: await result.innerText() });
      assert.equal(await lab.getAttribute('data-s6-variant'), 'exam');
      assert.equal(await lab.locator('input,select,textarea').count(), 1, 'Extended options must not remain as hidden controls.');
      assert.deepEqual(await port.locator('option').evaluateAll(options => options.map(option => option.value)), ['443', '22']);
      assert.equal(await port.inputValue(), '443');
      for (const [request, decision, delivery] of [['443', 'ALLOW', 'Receives the data'], ['22', 'BLOCK', 'Does not receive this data']]) {
        if (await port.inputValue() !== request) {
          await port.selectOption(request);
          assert.match(await result.innerText(), /Previous conclusions cleared/);
        }
        assert.equal(await progress.innerText(), 'Step 1 / 3');
        assert.equal(await back.isDisabled(), true);
        assert.equal(await advance.isDisabled(), false);
        assert.match(await stage.innerText(), /Inspect the traffic/);
        assert.match(await stage.innerText(), new RegExp(`Destination port\\s*${request}`));
        assert.equal(await action.count(), 0, 'Changing the request must clear the earlier final decision.');
        await advance.click();
        assert.equal(await progress.innerText(), 'Step 2 / 3');
        assert.match(await stage.innerText(), /Compare with the rules/);
        assert.match(await stage.innerText(), request === '443' ? /Matches the rule/ : /Does not match the rule/);
        assert.equal(await action.count(), 0);
        await advance.click();
        assert.equal(await progress.innerText(), 'Step 3 / 3');
        assert.equal(await advance.isDisabled(), true);
        assert.equal(await action.innerText(), decision);
        assert.ok((await stage.innerText()).includes(delivery));
        assert.match(await result.innerText(), /outgoing traffic.*does not prove.*harmless/);
      }
      const blockedState = await snapshot();
      if (!mobile) {
        await page.locator('[data-deck-mode="reading"]').click();
        assert.deepEqual(await snapshot(), blockedState, 'Reading mode retains the selected request and its result.');
        await lab.scrollIntoViewIfNeeded();
        await page.locator('[data-deck-mode="presentation"]').click();
        assert.deepEqual(await snapshot(), blockedState);
      }
      const labSlide = lab.locator('xpath=ancestor::*[@data-deck-slide]');
      const zoom = labSlide.locator('[data-deck-enlarge]').first();
      await zoom.click();
      const dialog = page.locator('[data-deck-dialog]');
      await dialog.waitFor({ state: 'visible' });
      assert.equal(await originalLab.evaluate(node => node === document.querySelector('[data-deck-dialog] #s6-firewall-lab')), true);
      assert.deepEqual(await snapshot(), blockedState, 'Enlargement preserves the live walkthrough.');
      await back.click();
      assert.equal(await progress.innerText(), 'Step 2 / 3');
      await advance.click();
      assert.deepEqual(await snapshot(), blockedState, 'The original controller still operates inside the enlarged view.');
      await page.keyboard.press('Escape');
      await labSlide.locator('#s6-firewall-lab').waitFor({ state: 'visible' });
      assert.equal(await originalLab.evaluate((node, parent) => node.parentElement === parent, labParent), true);
      assert.equal(await page.locator('#s6-firewall-lab').count(), 1);
      assert.deepEqual(await snapshot(), blockedState);
      await lab.locator('[data-s6-action="reset"]').click();
      assert.equal(await port.inputValue(), '443');
      assert.equal(await progress.innerText(), 'Step 1 / 3');
      assert.equal(await back.isDisabled(), true);
      assert.equal(await action.count(), 0);
      assert.match(await result.innerText(), /reset to its original inputs/);

      if (!mobile) await showElement(page, 's6-antivirus-lab');
      const antivirus = page.locator('#s6-antivirus-lab');
      const originalAntivirus = await antivirus.elementHandle();
      const antivirusParent = await antivirus.locator('..').elementHandle();
      const antivirusSlide = antivirus.locator('xpath=ancestor::*[@data-deck-slide]');
      await inspectAntivirus(page, antivirus);
      const deletedState = await antivirusSnapshot(antivirus);
      if (!mobile) {
        await page.locator('[data-deck-mode="reading"]').click();
        assert.deepEqual(await antivirusSnapshot(antivirus), deletedState);
        await antivirus.scrollIntoViewIfNeeded();
        await page.locator('[data-deck-mode="presentation"]').click();
        assert.deepEqual(await antivirusSnapshot(antivirus), deletedState, 'The anti-virus response and its final state survive both mode transitions.');
      }
      await antivirusSlide.locator('[data-deck-enlarge]').first().click();
      await dialog.waitFor({ state: 'visible' });
      assert.equal(await originalAntivirus.evaluate(node => node === document.querySelector('[data-deck-dialog] #s6-antivirus-lab')), true);
      assert.deepEqual(await antivirusSnapshot(antivirus), deletedState);
      await antivirus.locator('[data-s6-action="previous"]').click();
      assert.equal((await antivirusSnapshot(antivirus)).progress, 'Step 2 / 3');
      await antivirus.locator('[data-s6-action="next"]').click();
      assert.deepEqual(await antivirusSnapshot(antivirus), deletedState);
      await page.keyboard.press('Escape');
      await antivirusSlide.locator('#s6-antivirus-lab').waitFor({ state: 'visible' });
      assert.equal(await originalAntivirus.evaluate((node, parent) => node.parentElement === parent, antivirusParent), true);
      assert.equal(await page.locator('#s6-antivirus-lab').count(), 1);
      assert.deepEqual(await antivirusSnapshot(antivirus), deletedState);
      await resetAntivirus(antivirus);

      if (!mobile) await showElement(page, 's6-antispyware-lab');
      const antispyware = page.locator('#s6-antispyware-lab');
      const originalAntispyware = await antispyware.elementHandle();
      const antispywareParent = await antispyware.locator('..').elementHandle();
      const antispywareSlide = antispyware.locator('xpath=ancestor::*[@data-deck-slide]');
      const spywareStates = await inspectAntispyware(page, antispyware);
      if (!mobile) {
        await page.locator('[data-deck-mode="reading"]').click();
        assert.deepEqual(await antispywareSnapshot(antispyware), spywareStates.complete);
        await antispyware.scrollIntoViewIfNeeded();
        await page.locator('[data-deck-mode="presentation"]').click();
        assert.deepEqual(await antispywareSnapshot(antispyware), spywareStates.complete, 'The no-input walkthrough retains its removal state through mode transitions.');
      }
      await antispywareSlide.locator('[data-deck-enlarge]').first().click();
      await dialog.waitFor({ state: 'visible' });
      assert.equal(await originalAntispyware.evaluate(node => node === document.querySelector('[data-deck-dialog] #s6-antispyware-lab')), true);
      assert.deepEqual(await antispywareSnapshot(antispyware), spywareStates.complete);
      await antispyware.locator('[data-s6-action="previous"]').click();
      assert.equal((await antispywareSnapshot(antispyware)).progress, 'Step 2 / 3');
      await antispyware.locator('[data-s6-action="next"]').click();
      assert.deepEqual(await antispywareSnapshot(antispyware), spywareStates.complete);
      await page.keyboard.press('Escape');
      await antispywareSlide.locator('#s6-antispyware-lab').waitFor({ state: 'visible' });
      assert.equal(await originalAntispyware.evaluate((node, parent) => node.parentElement === parent, antispywareParent), true);
      assert.equal(await page.locator('#s6-antispyware-lab').count(), 1);
      assert.deepEqual(await antispywareSnapshot(antispyware), spywareStates.complete);
      await resetAntispyware(antispyware, spywareStates.initial);

      if (!mobile) await showElement(page, 's6-signature-lab');
      const signature = page.locator('#s6-signature-lab');
      const originalSignature = await signature.elementHandle();
      const signatureSlide = signature.locator('xpath=ancestor::*[@data-deck-slide]');
      await signature.locator('[data-s6-key-action="hash"]').click();
      const signatureState = await signature.locator('[data-s6-key-stage]').textContent();
      const figure = page.locator('#s6-signature-complete-figure');
      const originalFigure = await figure.elementHandle();
      const originalSvg = await figure.locator('svg').elementHandle();
      const figureParent = await figure.locator('..').elementHandle();
      const figureMarkup = await figure.innerHTML();
      const sourceCopy = figure.locator('xpath=ancestor::details[contains(@class,"s6-deck-source-copy")]');
      const open = signatureSlide.locator('.s6-deck-slide-heading [data-deck-open="s6-signature-complete-figure"]');
      for (const mode of mobile ? ['reading'] : ['presentation', 'reading']) {
        if (await root(page).getAttribute('data-mode') !== mode) await page.locator(`[data-deck-mode="${mode}"]`).click();
        assert.equal(await sourceCopy.evaluate(node => node.open), false, 'The optional reference stays collapsed until requested.');
        await open.scrollIntoViewIfNeeded();
        assert.equal(await open.isVisible(), true, `${viewport.width}px ${mode}: the complete diagram has a visible one-click entry.`);
        await open.click();
        await dialog.waitFor({ state: 'visible' });
        assert.equal(await dialog.locator('#s6-signature-complete-figure svg').isVisible(), true);
        assert.equal(await originalFigure.evaluate(node => node === document.querySelector('[data-deck-dialog] #s6-signature-complete-figure')), true);
        assert.equal(await originalSvg.evaluate(node => node === document.querySelector('[data-deck-dialog] #s6-signature-complete-figure svg')), true, 'The complete original SVG moves into the overlay without being redrawn or cloned.');
        assert.equal(await figure.innerHTML(), figureMarkup);
        assert.equal(await page.locator('#s6-signature-complete-figure,#s6-signature-map-title').count(), 2);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
        await page.locator('[data-deck-close]').click();
        await dialog.waitFor({ state: 'hidden' });
        assert.equal(await originalFigure.evaluate((node, parent) => node.parentElement === parent, figureParent), true);
        assert.equal(await sourceCopy.evaluate(node => node.open), false);
        assert.equal(await open.evaluate(node => document.activeElement === node), true);
        assert.equal(await originalSignature.evaluate(node => node === document.getElementById('s6-signature-lab')), true);
        assert.equal(await signature.locator('[data-s6-key-stage]').textContent(), signatureState);
      }
      await sourceCopy.locator(':scope > summary').click();
      assert.equal(await figure.locator('svg').isVisible(), true, 'Full reading can still expand the same diagram inline.');
      assert.equal(await page.locator('#s6-signature-complete-figure svg').count(), 1);
      assert.equal(await originalSvg.evaluate(node => node === document.querySelector('#s6-signature-complete-figure svg')), true);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);

      await page.goto(new URL('/course-v3/lesson-034/#s6-antivirus-process', base).href);
      const lessonAntivirus = page.locator('#s6-antivirus-lab.s6-lab-enhanced');
      await lessonAntivirus.waitFor();
      await page.locator('[data-s6-mode="reading"]').click();
      assert.equal(await page.locator('#s6-antivirus-lab').count(), 1);
      await inspectAntivirus(page, lessonAntivirus);
      await resetAntivirus(lessonAntivirus);
      const lessonAntispyware = page.locator('#s6-antispyware-lab.s6-lab-enhanced');
      assert.equal(await page.locator('#s6-antispyware-lab').count(), 1);
      const lessonSpywareStates = await inspectAntispyware(page, lessonAntispyware);
      await resetAntispyware(lessonAntispyware, lessonSpywareStates.initial);
      assert.deepEqual(errors, []);
      await page.close();
    }
  } finally { await browser.close(); }
});

test('fullscreen enters and exits, while a refused request leaves a usable windowed deck', { skip, timeout: 60000 }, async () => {
  const browser = await launch();
  try {
    const { page, errors } = await newPage(browser);
    const button = page.locator('button[data-deck-fullscreen]');
    assert.equal(await page.evaluate(() => document.fullscreenElement), null);
    await button.click();
    await page.waitForFunction(() => document.fullscreenElement === document.querySelector('[data-s6-presentation]') && document.fullscreenElement.dataset.deckFullscreenActive === 'true');
    assert.equal(await root(page).getAttribute('data-deck-fullscreen-active'), 'true');
    await button.click();
    await page.waitForFunction(() => !document.fullscreenElement && document.querySelector('[data-s6-presentation]').dataset.deckFullscreenActive === 'false');
    assert.equal(await root(page).getAttribute('data-deck-fullscreen-active'), 'false');
    await page.evaluate(() => {
      window.__deckFullscreenRequests = 0;
      Element.prototype.requestFullscreen = function () {
        window.__deckFullscreenRequests += 1;
        return Promise.reject(new DOMException('Fullscreen denied for this test', 'NotAllowedError'));
      };
    });
    await button.click();
    assert.equal(await page.evaluate(() => window.__deckFullscreenRequests), 1);
    assert.equal(await root(page).getAttribute('data-mode'), 'presentation');
    assert.equal(await page.evaluate(() => document.fullscreenElement), null);
    assert.notEqual(await root(page).getAttribute('data-deck-fullscreen-active'), 'true');
    const before = { id: await currentId(page), step: await step(page) };
    await next(page).click();
    assert.ok(await currentId(page) !== before.id || await step(page) !== before.step);
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
});

for (const viewport of [{ width: 1366, height: 768 }, { width: 1920, height: 1080 }]) {
  test(`${viewport.width}×${viewport.height}: every fully revealed slide fits without clipped teaching content`, { skip, timeout: 180000 }, async () => {
    const browser = await launch();
    try {
      const { page, errors } = await newPage(browser, viewport);
      await page.evaluate(() => document.fonts.ready);
      const slides = await page.locator('[data-deck-slide]').evaluateAll(slides => slides.map(slide => ({ id: slide.id, steps: slide.querySelectorAll('[data-deck-fragment]').length })));
      let centeredParagraphs = 0;
      const checkLayout = async label => {
        const layout = await active(page).evaluate(slide => {
          const visible = element => element.getClientRects().length && getComputedStyle(element).visibility !== 'hidden' && getComputedStyle(element).display !== 'none' && !element.closest('[data-deck-notes],dialog,[hidden],[data-deck-pending]');
          const clipped = [...slide.querySelectorAll('*')].filter(element => element instanceof HTMLElement && visible(element)).flatMap(element => {
            const bounds = element.getBoundingClientRect();
            const outside = bounds.left < -2 || bounds.right > innerWidth + 2 || bounds.top < -2 || bounds.bottom > innerHeight + 2;
            const style = getComputedStyle(element);
            const scrolls = element.clientWidth > 0 && element.clientHeight > 0 && !['INPUT', 'TEXTAREA', 'SELECT'].includes(element.tagName) && (style.overflowY !== 'visible' && element.scrollHeight > element.clientHeight + 2 || style.overflowX !== 'visible' && element.scrollWidth > element.clientWidth + 2);
            return outside || scrolls ? [{ tag: element.tagName, class: element.className, text: element.textContent.trim().slice(0, 70), outside, scrolls, bounds: { top: bounds.top, bottom: bounds.bottom, left: bounds.left, right: bounds.right }, scrollHeight: element.scrollHeight, clientHeight: element.clientHeight }] : [];
          });
          const body = slide.querySelector('.s6-deck-body');
          const bodyBounds = body.getBoundingClientRect();
          const outsideBody = [...body.children].filter(visible).flatMap(element => {
            const bounds = element.getBoundingClientRect();
            return bounds.top < bodyBounds.top - 2 || bounds.bottom > bodyBounds.bottom + 2 || bounds.left < bodyBounds.left - 2 || bounds.right > bodyBounds.right + 2
              ? [{ tag: element.tagName, class: element.className, top: bounds.top, bottom: bounds.bottom, left: bounds.left, right: bounds.right, body: { top: bodyBounds.top, bottom: bodyBounds.bottom, left: bodyBounds.left, right: bodyBounds.right } }] : [];
          });
          const paragraph = body?.children.length === 1 && body.firstElementChild.matches('p:not([class])') ? body.firstElementChild : null;
          let paragraphPosition = null;
          if (paragraph && visible(paragraph)) {
            const area = body.getBoundingClientRect();
            const content = paragraph.getBoundingClientRect();
            paragraphPosition = { offset: Math.abs((content.top + content.bottom) / 2 - (area.top + area.bottom) / 2), bodyTop: area.top, bodyBottom: area.bottom, paragraphTop: content.top, paragraphBottom: content.bottom };
          }
          return { width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight, clipped, outsideBody, paragraphPosition };
        });
        assert.ok(layout.width <= viewport.width + 1 && layout.height <= viewport.height + 1, `${label}: page overflow ${JSON.stringify(layout)}`);
        assert.deepEqual(layout.clipped, [], `${label}: teaching content is clipped or requires scrolling`);
        assert.deepEqual(layout.outsideBody, [], `${label}: teaching content extends beyond its body area and can overlap the heading or footer`);
        if (layout.paragraphPosition) {
          centeredParagraphs++;
          assert.ok(layout.paragraphPosition.offset < 3, `${label}: the only paragraph must be vertically centred in its content area, not pushed to its bottom: ${JSON.stringify(layout.paragraphPosition)}`);
        }
      };
      for (const slide of slides) {
        await go(page, slide.id, slide.steps);
        await active(page).locator('img').evaluateAll(images => Promise.all(images.filter(image => image.getClientRects().length).map(image => image.decode().catch(() => {}))));
        await checkLayout(slide.id);
      }
      assert.ok(centeredParagraphs > 0, 'The layout audit must include standalone explanatory paragraphs.');

      await go(page, 's6-security-example');
      await go(page, 's6-privacy-example');
      await page.evaluate(() => { location.hash = 's6-security-example--3'; });
      await page.waitForFunction(() => document.querySelector('[data-deck-slide][data-deck-active="true"]')?.id === 's6-security-example' && document.querySelector('[data-s6-presentation]').dataset.deckStep === '0');
      assert.equal(await currentId(page), 's6-security-example', 'The former third security slide still resolves to the combined security page.');
      assert.equal(await step(page), 0);
      const riskMap = active(page).locator('figure.s6-deck-risk-map.s6-deck-visual');
      const originalRiskMap = await riskMap.elementHandle();
      const riskPairs = [
        ['Read or copy', 'Read permissions'],
        ['Change a mark', 'Edit permissions'],
        ['Loss or damage', 'Separate backup'],
      ];
      const inspectRiskMap = async figure => {
        const lanes = figure.locator('section.s6-deck-risk-lane');
        assert.equal(await lanes.count(), riskPairs.length);
        for (const [index, [risk, control]] of riskPairs.entries()) {
          const event = lanes.nth(index).locator('.s6-deck-risk-event h4');
          const measure = lanes.nth(index).locator('.s6-deck-risk-control strong');
          assert.equal(await event.innerText(), risk);
          assert.equal(await measure.innerText(), control);
          for (const text of [event, measure]) {
            assert.equal(await text.isVisible(), true);
            assert.equal(await text.evaluate(element => {
              const bounds = element.getBoundingClientRect();
              for (let current = element; current; current = current.parentElement) if (Number(getComputedStyle(current).opacity) === 0) return false;
              return bounds.top >= 0 && bounds.bottom <= innerHeight && bounds.left >= 0 && bounds.right <= innerWidth &&
                !element.closest('[data-deck-pending],[inert],[aria-hidden="true"]');
            }), true, `${risk}: the risk and its measure must be visible before any reveal click.`);
          }
        }
      };
      await inspectRiskMap(riskMap);
      await checkLayout('security risk map at initial state');
      const originalBounds = await riskMap.boundingBox();
      const enlarge = active(page).locator('[data-deck-enlarge]').first();
      await enlarge.click();
      const dialog = page.locator('[data-deck-dialog]');
      await dialog.waitFor({ state: 'visible' });
      const enlargedRiskMap = dialog.locator('figure.s6-deck-risk-map');
      await inspectRiskMap(enlargedRiskMap);
      assert.equal(await originalRiskMap.evaluate(node => node === document.querySelector('[data-deck-dialog] .s6-deck-risk-map')), true, 'Enlarging the risk map moves its original node.');
      await page.keyboard.press('Escape');
      await riskMap.waitFor({ state: 'visible' });
      assert.equal(await originalRiskMap.evaluate(node => node === document.querySelector('[data-deck-active="true"] .s6-deck-risk-map')), true, 'Closing enlargement restores the original risk map.');
      await inspectRiskMap(riskMap);
      const restoredBounds = await riskMap.boundingBox();
      for (const dimension of ['x', 'y', 'width', 'height']) assert.ok(Math.abs(restoredBounds[dimension] - originalBounds[dimension]) < 1, `Risk map ${dimension} changed after returning from enlargement.`);
      assert.equal(await enlarge.evaluate(button => button === document.activeElement), true);
      await checkLayout('security risk map after enlargement');
      const labIds = await page.locator('[data-s6-lab]').evaluateAll(labs => labs.map(lab => lab.id));
      const inspectSteps = async lab => {
        const advance = lab.locator('[data-s6-action="next"]');
        while (!await advance.isDisabled()) {
          await advance.click();
          await checkLayout(`${await lab.getAttribute('id')} ${await lab.locator('[data-s6-progress]').textContent()}`);
        }
      };
      for (const id of labIds) {
        await showElement(page, id);
        await inspectSteps(page.locator(`#${id}`));
      }
      await showElement(page, 's6-firewall-lab');
      const firewall = page.locator('#s6-firewall-lab');
      await firewall.locator('[data-s6-field="port"]').selectOption('22');
      await checkLayout('firewall port 22: inspect');
      await inspectSteps(firewall);
      await showElement(page, 's6-antivirus-lab');
      const antivirus = page.locator('#s6-antivirus-lab');
      await antivirus.locator('[data-s6-field="response"]').selectOption('delete');
      await checkLayout('anti-virus deletion: scan');
      await inspectSteps(antivirus);
      await showElement(page, 's6-byte-parity-lab');
      const parity = page.locator('#s6-byte-parity-lab');
      await parity.locator('[data-s6-mode="block"]').click();
      await parity.locator('[data-s6-field="preset"]').selectOption('rectangle');
      await inspectSteps(parity);
      for (const [id, actions] of [
        ['s6-key-pair-lab', ['create-pair', 'share-public', 'owner-office']],
        ['s6-public-key-encryption-lab', ['encrypt-office', 'send', 'decrypt-office-private', 'test-interceptor']],
        ['s6-signature-lab', ['hash', 'sign-private', 'send', 'keep', 'hash-received', 'verify-teacher']],
        ['s6-public-key-encryption-lab', ['encrypt-teacher', 'send', 'retry-encrypt', 'encrypt-office', 'send', 'decrypt-office-public', 'decrypt-office-private', 'test-interceptor']],
        ['s6-signature-lab', ['hash', 'sign-public', 'retry-sign', 'sign-private', 'send', 'tamper', 'hash-received', 'verify-office', 'retry-key', 'verify-teacher', 'restore-message', 'hash-received', 'verify-teacher']],
      ]) {
        await showElement(page, id);
        const flow = page.locator(`#${id}`);
        await flow.locator('[data-s6-key-reset]').click();
        for (const action of actions) {
          await flow.locator(`[data-s6-key-action="${action}"]`).click();
          await checkLayout(`${id}: ${action}`);
        }
      }
      assert.deepEqual(errors, []);
    } finally { await browser.close(); }
  });
}

test('390px reading remains usable without horizontal overflow or duplicated experiments', { skip, timeout: 60000 }, async () => {
  const browser = await launch();
  try {
    const { page, errors } = await newPage(browser, { width: 390, height: 844 });
    await page.locator('[data-deck-mode="reading"]').click();
    assert.equal(await root(page).getAttribute('data-mode'), 'reading');
    assert.equal(await page.locator('[data-s6-lab]').count(), 7);
    assert.equal(await page.locator('[data-s6-key-flow]').count(), 3);
    const slides = await page.locator('[data-deck-slide]').all();
    for (const slide of slides) {
      await slide.scrollIntoViewIfNeeded();
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true, `${await slide.getAttribute('id')}: mobile page overflow`);
    }
    const pair = page.locator('#s6-key-pair-lab');
    await pair.locator('[data-s6-key-action="create-pair"]').click();
    assert.equal(await pair.getAttribute('data-key-step'), 'share');
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
});
