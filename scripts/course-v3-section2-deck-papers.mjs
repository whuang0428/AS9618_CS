// Source identity, crop geometry and marks are independent of the classroom renderer.
import { readFileSync } from 'node:fs';
import sources from './curriculum/paper1-sources.json' with {type:'json'};

const additions = JSON.parse(readFileSync(new URL('./course-v3-section2-deck-extra-paper-sources.json', import.meta.url), 'utf8'));
export const section2FullBboxIds = additions.map(paper => paper.id);
export const section2DeckPapers = [...sources[2], ...additions];
