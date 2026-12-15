(() => {
  'use strict';
  const topics = ['Chapter opening','Hardware roles and embedded systems','Input, output and storage devices',
    'Buffers and memory','Monitoring and control','Logic gates','Logic circuits, expressions and truth tables'];
  const papers = window.HardwarePapers;
  // Insert each original question only once its last prerequisite is taught.
  const after = {
    'embedded-summary': ['E021'],
    'touch-summary': ['E023'],
    'vr-summary': ['E022'],
    'printers-summary': ['E3D01'],
    'storage-summary': ['E3D02','E3P02'],
    'buffer-summary': ['E3D03'],
    'sram-dram-summary': ['E024','E3P01','E3P09'],
    'rom-updates-summary': ['E3D04','E3P03'],
    'control-summary': ['E025','E026'],
    'gates-summary': ['E027'],
    'statement-summary': ['E3P08'],
    'circuit-summary': ['E028','E3P07','E3P04','E3P05'],
    'table-design-summary': ['E3P06'],
  };
  const recall = new Set(['E021','E022','E027','E3D01','E3D02','E3D04']);
  const slides = [{ id:'opening',unit:0,title:'Hardware' }];
  const teaching = [...window.SystemSlides,...window.DeviceSlides,...window.LogicSlides];
  teaching.sort((a,b) => a.unit-b.unit);
  for (const slide of teaching) {
    slides.push(slide);
    for (const id of after[slide.id] || []) {
      slides.push({ id:'paper-'+id.toLowerCase(), title:papers[id].title, unit:slide.unit, paper:id, recall:recall.has(id) });
    }
  }
  window.HardwareChapter = {topics,slides,papers};
})();
