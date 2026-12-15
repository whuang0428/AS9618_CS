// AS9618_PLAYWRIGHT_MODULE=/path/to/playwright node scripts/test-course-v3-section6-deck.mjs
// Run the approved classroom suites against an isolated copy of the published chapter.
import { spawnSync } from 'node:child_process';
import { readdirSync, cpSync, mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { chapterFile } from './active-tests/section-6/chapter-root.mjs';

const tests = new URL('./active-tests/section-6/', import.meta.url);
if (!process.env.AS9618_PLAYWRIGHT_MODULE) {
  throw Error('Set AS9618_PLAYWRIGHT_MODULE to an installed Playwright module to run all offline Chrome checks.');
}
const files = readdirSync(tests).filter(name => name.endsWith('.test.mjs') && !name.startsWith('legacy-')).sort()
  .map(name => fileURLToPath(new URL(name, tests)));
if (!files.length) throw Error('Missing Section 6 classroom regression suites.');
const copy = mkdtempSync(join(tmpdir(), 'as9618-active-section6-'));
try {
  cpSync(new URL('../web/course-v3/section-6/', import.meta.url), copy, {
    recursive: true, filter: chapterFile,
  });
  const result = spawnSync(process.execPath, ['--test', '--test-concurrency=1', ...files], {
    stdio: 'inherit', env: { ...process.env, AS9618_SECTION6_TEST_ROOT: copy },
  });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} finally {
  rmSync(copy, { recursive: true, force: true });
}
