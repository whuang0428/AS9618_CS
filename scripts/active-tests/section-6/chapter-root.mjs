import { basename, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const defaultChapter = new URL('../../../web/course-v3/section-6/', import.meta.url);
export const chapterRoot = process.env.AS9618_SECTION6_TEST_ROOT
  ? pathToFileURL(resolve(process.env.AS9618_SECTION6_TEST_ROOT) + sep)
  : defaultChapter;
export const chapterPath = fileURLToPath(chapterRoot);

// A direct suite run must exercise the same independent chapter as a release.
export const chapterFile = source => !['legacy','tests','windows-defender-sality.jpg'].includes(basename(source));
