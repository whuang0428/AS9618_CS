// The suite makes its own isolated copy before opening the formal chapter offline.
import { fileURLToPath } from 'node:url';

if (!process.env.AS9618_PLAYWRIGHT_MODULE) {
  throw Error('Set AS9618_PLAYWRIGHT_MODULE to an installed Playwright module to run all offline Chrome checks.');
}
process.env.AS9618_SECTION7_TEST_ROOT = fileURLToPath(new URL('../web/course-v3/section-7/', import.meta.url));
await import('./active-tests/section-7/deck.test.mjs');
