// Source identity, crop geometry and marks are independent of the classroom renderer.
import { readFileSync } from 'node:fs';
import sources from './curriculum/paper1-sources.json' with {type:'json'};

const additions = JSON.parse(readFileSync(new URL('./course-v3-section1-extra-paper-sources.json', import.meta.url), 'utf8'));
export const section1FullBboxIds = additions.map(question => question.id);
export const section1DeckPapers = [...sources[1], ...additions];
