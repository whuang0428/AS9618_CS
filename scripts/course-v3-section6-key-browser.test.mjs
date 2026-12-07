import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

// Opt in against a local HTTP preview; use an existing Playwright installation.
// AS9618_BROWSER_BASE_URL=http://127.0.0.1:8773 AS9618_PLAYWRIGHT_MODULE=/path/to/playwright
const base = process.env.AS9618_BROWSER_BASE_URL;
const browserModule = process.env.AS9618_PLAYWRIGHT_MODULE;
const skip = !base || !browserModule ? 'Set AS9618_BROWSER_BASE_URL and AS9618_PLAYWRIGHT_MODULE for the real-browser check.' : false;
const flows = [
  { id: 's6-key-pair-lab', card: 's6-key-pair-basics', initial: 'create', steps: 4 },
  { id: 's6-public-key-encryption-lab', card: 's6-public-key-encryption', initial: 'choose-key', steps: 5 },
  { id: 's6-signature-lab', card: 's6-signature-process', initial: 'hash', steps: 7 },
];
const url = anchor => new URL(`/course-v3/lesson-034/#${anchor}`, base).href;
const launch = () => createRequire(import.meta.url)(browserModule).chromium.launch({ channel: 'chrome', headless: true });
const action = (flow, id) => flow.locator(`[data-s6-key-action="${id}"]`);
const step = flow => flow.getAttribute('data-key-step');
const snapshot = async flow => ({ step: await step(flow), text: await flow.locator('[data-s6-key-stage]').innerText() });
const waitReady = async page => {
  await page.waitForFunction(() => [...document.querySelectorAll('[data-s6-key-flow]')].length === 3 &&
    [...document.querySelectorAll('[data-s6-key-flow]')].every(flow => flow.dataset.keyReady === 'true'));
};

test('key activities keep independent history through reading modes and enlargement', { skip, timeout: 60000 }, async () => {
  const browser = await launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1366, height: 900 }, reducedMotion: 'reduce' });
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url(flows[0].card));
    await waitReady(page);
    await page.locator('[data-s6-mode="reading"]').click();
    const [pair, encryption, signature] = flows.map(flow => page.locator(`#${flow.id}`));
    const originalNode = await pair.elementHandle();
    const encryptionKeys = () => encryption.locator('.s6-key-teacher .s6-key-item-key strong').allTextContents();
    const initialEncryption = await snapshot(encryption);
    const initialKeys = await encryptionKeys();
    assert.deepEqual(initialKeys, ['Office public key', 'Teacher public key']);
    await action(pair, 'create-pair').click();
    await action(pair, 'share-public').click();
    const shared = await snapshot(pair);
    await action(encryption, 'encrypt-office').click();
    const beforeSend = await snapshot(encryption);
    assert.deepEqual(await encryptionKeys(), initialKeys);
    await action(encryption, 'send').click();
    const encrypted = await snapshot(encryption);
    assert.deepEqual(await encryptionKeys(), initialKeys);
    assert.equal(await encryption.locator('.s6-key-teacher .s6-key-item-ciphertext').count(), 1);
    await encryption.locator('[data-s6-key-back]').click();
    assert.deepEqual(await snapshot(encryption), beforeSend);
    assert.deepEqual(await encryptionKeys(), initialKeys);
    await encryption.locator('[data-s6-key-reset]').click();
    assert.deepEqual(await snapshot(encryption), initialEncryption);
    assert.deepEqual(await encryptionKeys(), initialKeys);
    await action(encryption, 'encrypt-teacher').click();
    const wrongBeforeSend = await snapshot(encryption);
    assert.match(wrongBeforeSend.text, /wrong recipient/i);
    await action(encryption, 'retry-encrypt').click();
    assert.deepEqual(await snapshot(encryption), initialEncryption, 'The sender can correct a wrong recipient before transmission.');
    await action(encryption, 'encrypt-teacher').click();
    await action(encryption, 'send').click();
    assert.equal(await step(encryption), 'wrong-recipient');
    assert.deepEqual(await encryption.locator('[data-s6-key-action]').evaluateAll(buttons => buttons.map(button => button.dataset.s6KeyAction)), ['retry-encrypt'], 'Wrong-recipient ciphertext must not create an all-wrong decryption question.');
    assert.deepEqual(await encryptionKeys(), initialKeys);
    assert.equal(await encryption.locator('.s6-key-teacher .s6-key-item-message .s6-key-value').innerText(), 'Student AB012: 46');
    await encryption.locator('[data-s6-key-back]').click();
    assert.deepEqual(await snapshot(encryption), wrongBeforeSend);
    await action(encryption, 'send').click();
    await action(encryption, 'retry-encrypt').click();
    assert.deepEqual(await snapshot(encryption), initialEncryption);
    await action(encryption, 'encrypt-office').click();
    await action(encryption, 'send').click();
    assert.deepEqual(await snapshot(encryption), encrypted);
    await action(signature, 'hash').click();
    const signing = await snapshot(signature);

    await pair.locator('[data-s6-key-back]').click();
    assert.equal(await step(pair), 'share');
    assert.equal(await pair.locator('.s6-key-teacher .s6-key-item-key').count(), 0, 'Back restores the pre-sharing scene.');
    await pair.locator('[data-s6-key-reset]').click();
    assert.equal(await step(pair), 'create');
    assert.equal(await pair.locator('[data-s6-key-back]').isDisabled(), true);
    assert.deepEqual(await snapshot(encryption), encrypted, 'Resetting a different activity must retain the encrypted payload.');
    assert.deepEqual(await snapshot(signature), signing, 'Resetting a different activity must retain its digest.');
    await action(pair, 'create-pair').click();
    await action(pair, 'share-public').click();
    assert.deepEqual(await snapshot(pair), shared);

    await page.goto(url(flows[0].card));
    await page.locator('[data-s6-mode="classroom"]').click();
    assert.equal(await page.locator('[data-s6-card]:visible').count(), 1);
    assert.equal(await page.locator('[data-s6-card]:visible').getAttribute('id'), flows[0].card);
    assert.deepEqual(await snapshot(pair), shared);
    await page.locator(`#${flows[0].card}`).getByRole('button', { name: 'Enlarge interactive', exact: true }).click();
    const dialog = page.locator('.s6-material-dialog');
    assert.equal(await dialog.locator(`#${flows[0].id}`).count(), 1);
    assert.deepEqual(await snapshot(pair), shared);
    await action(pair, 'owner-office').click();
    assert.equal(await step(pair), 'complete');
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    await page.locator(`#${flows[0].card} #${flows[0].id}`).waitFor({ state: 'visible' });
    assert.equal(await originalNode.evaluate(node => node === document.getElementById('s6-key-pair-lab')), true, 'Enlargement moves the same activity rather than making a state-losing copy.');
    await pair.locator('[data-s6-key-back]').click();
    assert.deepEqual(await snapshot(pair), shared, 'History and handlers survive the enlarged view.');
    await page.locator('[data-s6-mode="reading"]').click();
    assert.deepEqual(await snapshot(encryption), encrypted);
    assert.deepEqual(await snapshot(signature), signing);
    assert.equal(await page.locator('[data-s6-key-flow]').count(), 3);
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
});

test('390px key choices work by keyboard without page or card overflow', { skip, timeout: 60000 }, async () => {
  const browser = await launch();
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url(flows[0].card));
    await waitReady(page);
    const pair = page.locator(`#${flows[0].id}`);
    const checkLayout = async flow => {
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      assert.equal(await flow.locator('.s6-key-item').evaluateAll(items => items.every(item => item.scrollWidth <= item.clientWidth + 1)), true, 'Key labels and payloads fit their cards.');
      assert.equal(await flow.locator('[data-s6-key-action]').evaluateAll(buttons => buttons.every(button => button.getBoundingClientRect().height >= 44)), true);
    };
    await action(pair, 'create-pair').focus();
    await page.keyboard.press('Enter');
    assert.equal(await step(pair), 'share');
    assert.equal(await pair.locator('[data-s6-key-title]').evaluate(element => element === document.activeElement), true);
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.dataset.s6KeyAction), 'share-public');
    await page.keyboard.press('Space');
    assert.equal(await step(pair), 'owner');
    await checkLayout(pair);
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.dataset.s6KeyAction), 'owner-office');
    await page.keyboard.press('Enter');
    assert.equal(await step(pair), 'complete');

    for (const [flow, actions, expected] of [
      [flows[1], ['encrypt-office', 'send', 'decrypt-office-public', 'decrypt-office-private', 'test-interceptor'], 'complete'],
      [flows[2], ['hash', 'sign-private', 'send', 'tamper', 'hash-received', 'verify-office'], 'result'],
    ]) {
      await page.goto(url(flow.card));
      const root = page.locator(`#${flow.id}`);
      for (const id of actions) {
        await action(root, id).focus();
        await page.keyboard.press('Enter');
        await checkLayout(root);
      }
      assert.equal(await step(root), expected);
      if (flow.id === 's6-signature-lab') {
        assert.match(await root.locator('[data-s6-key-explanation]').innerText(), /does not match.*cannot establish whether/i);
        assert.deepEqual(await root.locator('[data-s6-key-action]').evaluateAll(buttons => buttons.map(button => button.dataset.s6KeyAction)), ['retry-key']);
        for (const id of ['retry-key', 'verify-teacher']) {
          await action(root, id).focus();
          await page.keyboard.press('Enter');
        }
        assert.match(await root.locator('[data-s6-key-title]').innerText(), /correct key.*change detected/i, 'A correct verification key must reveal the existing tampering instead of repairing it.');
        assert.match(await root.locator('.s6-key-office .s6-key-item-message').innerText(), /Student AB012: 64/);
        assert.equal(await root.locator('.s6-key-office .s6-key-item-signature').count(), 1);
        await checkLayout(root);
        for (const id of ['restore-message', 'hash-received', 'verify-teacher']) {
          await action(root, id).focus();
          await page.keyboard.press('Enter');
          await checkLayout(root);
        }
        assert.match(await root.locator('[data-s6-key-title]').innerText(), /PASS.*signature verified/i);
      }
      assert.equal(await root.locator('[data-s6-key-title]').evaluate(element => element.getBoundingClientRect().top >= document.querySelector('.s6-toolbar').getBoundingClientRect().bottom), true, 'The current instruction remains below the sticky toolbar.');
    }
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
});

test('complete explanations work without JavaScript and print restores the prior live state', { skip, timeout: 60000 }, async () => {
  const browser = await launch();
  try {
    const fallback = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
    await fallback.goto(url(flows[0].card));
    for (const flow of flows) {
      const root = fallback.locator(`#${flow.id}`);
      assert.equal(await root.locator('[data-s6-key-fallback]').getAttribute('open'), '');
      assert.equal(await root.locator('[data-s6-key-fallback] li').count(), flow.steps);
      assert.equal(await root.locator('[data-s6-key-fallback] li').last().isVisible(), true);
      assert.equal(await root.locator('[data-s6-key-navigation]').isVisible(), false);
    }
    const expectedActions = {
      's6-key-pair-lab': [/Create office key pair/, /Office public encryption key/, /The office’s private key/],
      's6-public-key-encryption-lab': [/Office public encryption key/, /Send ciphertext/, /Office private encryption key/, /Office public encryption key/],
      's6-signature-lab': [/Hash the message/, /Teacher private signing key/, /Send both/, /Deliver unchanged/, /Hash received message/, /Teacher public signing key/],
    };
    for (const [id, actions] of Object.entries(expectedActions)) {
      const steps = await fallback.locator(`#${id} [data-s6-key-fallback] li`).allTextContents();
      for (const [index, pattern] of actions.entries()) {
        const selectedAction = steps[index].match(/Action:\s*(.+)/)?.[1];
        assert.ok(selectedAction, `${id} step ${index + 1} must name its operation when there are no usable controls.`);
        assert.match(selectedAction, pattern, `${id} must teach the actual key owner and preserve the operation order.`);
      }
    }
    assert.match(await fallback.locator('#s6-signature-lab [data-s6-key-fallback]').innerText(), /sender encrypts the digest.*receiver decrypts the signature/s);
    await fallback.close();

    const page = await browser.newPage({ viewport: { width: 1366, height: 900 }, reducedMotion: 'reduce' });
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url(flows[0].card));
    await waitReady(page);
    assert.equal(await page.locator('[data-s6-key-fallback][open]').count(), 0, 'JavaScript initially shows only the current operation.');
    const pair = page.locator(`#${flows[0].id}`);
    await action(pair, 'create-pair').click();
    await action(pair, 'share-public').click();
    await pair.locator('[data-s6-key-fallback] > summary').click();
    const before = await snapshot(pair);
    const openBefore = await page.locator('[data-s6-key-fallback]').evaluateAll(elements => elements.map(element => element.open));
    await page.locator(`#${flows[0].card}`).getByRole('button', { name: 'Enlarge interactive', exact: true }).click();
    await page.evaluate(() => window.dispatchEvent(new Event('beforeprint')));
    await page.emulateMedia({ media: 'print' });
    await page.locator(`#${flows[0].card} #${flows[0].id}`).waitFor({ state: 'attached' });
    assert.equal(await page.locator('dialog[open]').count(), 0);
    assert.equal(await page.locator('[data-s6-key-fallback][open]').count(), 3);
    for (const flow of flows) {
      const root = page.locator(`#${flow.id}`);
      assert.equal(await root.locator('[data-s6-key-stage]').isVisible(), false);
      assert.equal(await root.locator('[data-s6-key-fallback] li').last().isVisible(), true);
    }
    assert.match(await page.locator('body').innerText(), /A public key cannot open this copy/);
    assert.match(await page.locator('body').innerText(), /PASS · signature verified/);
    await page.emulateMedia({ media: 'screen' });
    await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
    assert.deepEqual(await page.locator('[data-s6-key-fallback]').evaluateAll(elements => elements.map(element => element.open)), openBefore);
    assert.deepEqual(await snapshot(pair), before);
    assert.equal(await page.locator('[data-s6-card]:visible').count(), 1);
    assert.equal(await pair.locator('[data-s6-key-stage]').isVisible(), true);
    await pair.locator('[data-s6-key-back]').click();
    assert.equal(await step(pair), 'share', 'Print does not lose interaction handlers or history.');
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
});
