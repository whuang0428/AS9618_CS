(() => {
  'use strict';
  const topics = ['Chapter opening','CPU architecture, registers and buses','Performance and peripheral ports',
    'The fetch-execute cycle','Interrupts and service routines','Machine code and two-pass assembly',
    'Assembly programs and addressing','Bit manipulation and device control'];
  const papers = window.ProcessorPapers;
  const teaching = [...window.ArchitectureSlides,...window.AssemblySlides,...window.BitSlides];
  const byTopic = new Map();
  for (const [key, paper] of Object.entries(papers)) {
    if (!teaching.some(slide => slide.id === paper.afterTopic)) throw new Error('Missing prerequisite for ' + key + ': ' + paper.afterTopic);
    if (!byTopic.has(paper.afterTopic)) byTopic.set(paper.afterTopic, []);
    byTopic.get(paper.afterTopic).push(key);
  }
  const slides = [{id:'opening',title:'Processor Fundamentals',unit:0}];
  for (const slide of teaching) {
    slides.push(slide);
    for (const key of byTopic.get(slide.id) || []) {
      const paper = papers[key];
      slides.push({id:'paper-'+key.toLowerCase(),title:paper.title,unit:slide.unit,paper:key,recall:paper.recall});
    }
  }
  window.ProcessorChapter = {topics,slides,papers};
})();
