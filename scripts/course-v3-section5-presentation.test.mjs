import { describe } from 'node:test';
import { presentationChecks } from './course-v3-section5-browser/presentation.mjs';
import { systemsChecks } from './course-v3-section5-browser/systems.mjs';
import { developmentChecks } from './course-v3-section5-browser/development.mjs';

const chapter = new URL('../web/course-v3/section-5/index.html', import.meta.url);

describe('Presentation and paper sources', () => presentationChecks(chapter, [
  '../../../docs/section-5-classroom-review.md', '../../../docs/section-5-source-review.md'
]));
describe('Operating systems, utilities and libraries', () => systemsChecks(chapter));
describe('Translators and development tools', () => developmentChecks(chapter));
