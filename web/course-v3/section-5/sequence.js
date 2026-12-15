(() => {
  'use strict';
  const topics = ['Chapter opening', 'Operating systems', 'Utility software', 'Program libraries and DLLs',
    'Language translators', 'Partial compilation and interpretation', 'Integrated development environments', 'Chapter review'];
  const papers = window.SoftwarePapers;
  const teaching = [...window.SystemsSlides, ...window.LibrarySlides, ...window.DevelopmentSlides];
  const byTopic = new Map();
  for (const [key, paper] of Object.entries(papers)) {
    if (!teaching.some(slide => slide.id === paper.afterTopic)) throw new Error('Missing prerequisite for ' + key + ': ' + paper.afterTopic);
    if (!byTopic.has(paper.afterTopic)) byTopic.set(paper.afterTopic, []);
    byTopic.get(paper.afterTopic).push(key);
  }
  const slides = [{id:'opening',title:'System Software',unit:0}];
  for (const slide of teaching) {
    slides.push(slide);
    for (const key of byTopic.get(slide.id) || []) {
      const paper = papers[key];
      slides.push({id:'paper-'+key.toLowerCase(),title:paper.title,unit:slide.unit,paper:key,recall:paper.recall});
    }
  }
  slides.push({
    id:'software-review', title:'System software · choosing an explanation', unit:7, summary:true, kicker:'Chapter recap',
    visual:'<table><thead><tr><th>Question to ask</th><th>Evidence to use in your answer</th></tr></thead><tbody>' +
      '<tr><th>Which resource or file is affected?</th><td>Name the management task or utility. Explain what it changes and how that meets the need.</td></tr>' +
      '<tr><th>Where is the reusable code?</th><td>Trace the call to a library routine. For a DLL change, check whether the existing caller can still use its interface.</td></tr>' +
      '<tr><th>Which version will actually run?</th><td>Follow the source to its executable, interpreter or class file. Check what the target computer needs.</td></tr>' +
      '<tr><th>What happened at this line?</th><td>Distinguish the next statement, the stored variable, the watched expression and the output so far.</td></tr></tbody></table>'
  }, {
    id:'museum-kiosk', title:'The museum kiosk', unit:7,
    task:{marks:5, prompt:'At 09:00 a museum kiosk backs up its Java class file, which prints “North”, and a bookings file containing 40 records. At 10:00 the kiosk runs a rebuilt class that prints “East”. The bookings file now contains 46 records. Its disk then fails.\n\nThe 09:00 backup is restored to a replacement kiosk with a compatible JVM. The developer also has the revised source. No other booking records exist.\n\n(a) Predict the message and record count after restoration. Explain both predictions. [3]\n(b) Explain how to recover the new message and whether this will recover the six later bookings. [2]',
      points:['The restored class file prints North.','The restored bookings file has 40 records.','The backup captured both files before either change. The replacement JVM executes the restored bytecode.','Compile the revised source, deploy the resulting class file and run it to show East.','The six later records are absent from the only surviving copy of the data. Rebuilding the program cannot recreate them.'],
      sample:'The kiosk prints “North” and opens 40 records. Both restored files came from the 09:00 backup, before either change. Compile the developer’s revised source, deploy the new class file and run it to display “East”. The six later bookings were never backed up, so rebuilding the program cannot recover them.'}
  });
  window.SoftwareChapter = {topics,slides,papers};
})();
