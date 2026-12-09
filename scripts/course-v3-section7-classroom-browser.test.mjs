import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';

const base = process.env.AS9618_BROWSER_BASE_URL;
const browserModule = process.env.AS9618_PLAYWRIGHT_MODULE;
const skip = !base || !browserModule ? 'Set the preview URL and Playwright module for Chrome checks.' : false;
const launch = () => createRequire(import.meta.url)(browserModule).chromium.launch({ channel: 'chrome', headless: true });

async function assertHeadingClear(page, heading) {
  await heading.waitFor({ state: 'visible' });
  const box = await heading.boundingBox();
  const toolbar = await page.locator('.s7-toolbar').boundingBox();
  assert.ok(box.y >= toolbar.y + toolbar.height - 1, 'The sticky toolbar covers the destination heading.');
  assert.ok(box.y + box.height <= page.viewportSize().height, 'The destination heading is below the viewport.');
}

test('a narrow classroom scrolls each topic and optional bookmark below its sticky toolbar', { skip }, async () => {
  const browser = await launch();
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 720 } });
    await page.goto(new URL('/course-v3/lesson-038/', base).href);
    for (const topic of ['s7-1-1', 's7-1-2', 's7-1-3', 's7-1-4', 's7-1-5']) {
      await page.locator('.s7-directory > summary').click();
      await page.locator(`.s7-directory a[href$="#${topic}"]`).click();
      await page.waitForURL(url => url.hash === `#${topic}`);
      await assertHeadingClear(page, page.locator(`#${topic} > header > h2`));
      assert.equal(await page.locator(`#${topic} [data-s7-card]`).first().isVisible(), true);
    }
    await page.goto(new URL('/course-v3/lesson-041/#s7-ai-neural-networks', base).href);
    await assertHeadingClear(page, page.locator('#s7-ai-neural-networks h4').first());
  } finally {
    await browser.close();
  }
});

test('hiding or leaving an AI experiment clears its answer and preserves its selected conditions', { skip }, async () => {
  const browser = await launch();
  try {
    const page = await browser.newPage();
    await page.goto(new URL('/course-v3/lesson-041/#s7-ai-economic-impacts', base).href);
    const cost = page.locator('[data-s7-lab="costs"]');
    const costToggle = page.locator('#s7-ai-economic-impacts .s7-ai-extension > summary');
    const period = cost.locator('[data-s7-role="months"]');
    const condition = cost.locator('[data-s7-role="case"]');
    const result = cost.locator('[data-s7-role="output"]');
    await costToggle.click();
    await period.selectOption('6');
    await condition.selectOption('highReview');
    await cost.locator('[data-s7-action="reveal"]').click();
    assert.match(await result.innerText(), /6-month period/);

    await page.locator('[data-s7-hide]').click();
    await costToggle.click();
    assert.equal(await period.inputValue(), '6');
    assert.equal(await condition.inputValue(), 'highReview');
    assert.equal(await result.isVisible(), false);

    await cost.locator('[data-s7-action="reveal"]').click();
    await page.locator('[data-s7-next]').click();
    await page.locator('[data-s7-prev]').click();
    await costToggle.click();
    assert.equal(await period.inputValue(), '6');
    assert.equal(await condition.inputValue(), 'highReview');
    assert.equal(await result.isVisible(), false);

    await cost.locator('[data-s7-action="reset"]').click();
    assert.equal(await period.inputValue(), '1');
    assert.equal(await condition.inputValue(), 'planned');
    assert.equal(await result.isVisible(), false);

    await page.goto(new URL('/course-v3/lesson-041/#s7-ai-reading-pipeline', base).href);
    const pipeline = page.locator('[data-s7-lab="pipeline"]');
    const pipelineToggle = page.locator('#s7-ai-reading-pipeline .s7-ai-extension > summary');
    const image = pipeline.locator('[data-s7-role="condition"]');
    const nextStep = pipeline.locator('[data-s7-action="next"]');
    const correct = pipeline.locator('[data-s7-action="correct"]');
    await pipelineToggle.click();
    await image.selectOption('blurred');
    await nextStep.click();
    await nextStep.click();
    assert.match(await pipeline.locator('[data-s7-role="output"]').innerText(), /Sorte/);
    await correct.click();
    await nextStep.click();
    await page.locator('[data-s7-hide]').click();
    await pipelineToggle.click();
    assert.equal(await image.inputValue(), 'blurred');
    assert.equal(await correct.isDisabled(), true);
    assert.equal(await pipeline.locator('[data-s7-role="output"]').isVisible(), false);
    assert.equal(await pipeline.locator('[aria-current="step"]').count(), 0);
    await nextStep.click();
    await nextStep.click();
    assert.match(await pipeline.locator('[data-s7-role="output"]').innerText(), /Sortie/);
  } finally {
    await browser.close();
  }
});
