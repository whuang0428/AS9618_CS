// Reuse the reviewed classroom checks on an isolated copy of the published chapter or an extracted ZIP.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

if (!process.env.AS9618_PLAYWRIGHT_MODULE) {
  throw Error('Set AS9618_PLAYWRIGHT_MODULE to an installed Playwright module to run all offline Chrome checks.');
}
const path = name => fileURLToPath(new URL(name, import.meta.url));
const checks = ['deck.test', 'standalone.test', 'reading.test', 'workbench.test', 'papers']
  .map(name => path('./active-tests/section-8/' + name + '.mjs'));
const result = spawnSync(process.execPath, ['--test', ...checks], {
  stdio: 'inherit',
  env: {...process.env, AS9618_SECTION8_TEST_ROOT: process.argv[2] || path('../web/course-v3/section-8/')}
});
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
