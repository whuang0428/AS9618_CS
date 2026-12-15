// Source identity, crop geometry and marks are independent of the classroom renderer.
import { readFileSync } from 'node:fs';
import sources from './curriculum/paper1-sources.json' with {type:'json'};

const { additions, figures } = JSON.parse(readFileSync(new URL('./course-v3-section3-deck-extra-paper-sources.json', import.meta.url), 'utf8'));
export const section3FullBboxIds = additions.map(question => question.id);
export const section3DeckPapers = [...sources[3], ...additions].map(question =>
  figures[question.id] ? { ...question, figures: figures[question.id] } : question
);
