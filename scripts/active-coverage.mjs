// Teacher lookup by objective. Only link a paper to a goal when a live lesson
// actually assigns that goal to the extract. The broader QP index is separate.
export function coverageTable(course, bank, syllabus) {
  const goals = new Map();
  const page = new Map(syllabus.map(([id,n])=>[id,n]));
  const lessons = course.lessons.filter(l=>l.kind==='teaching');
  for(const l of lessons) for(const {id,description} of l.objectives) {
    if(!goals.has(id)) goals.set(id,{description,teaching:[],practice:[],papers:new Set(),checks:[]});
  }
  for(const l of lessons) {
    const n = String(l.sequenceIndex).padStart(3,'0');
    const url = (l.presentation || l.route).split('#')[0];
    for(const u of l.knowledgeUnits) for(const id of u.objectiveIds)
      goals.get(id).teaching.push([n,'../'+url+'#'+(u.entry||u.id),u.heading]);
    for(const q of [...l.practice,...l.optionalPractice]) for(const id of q.objectiveIds)
      goals.get(id).practice.push(n+' / '+q.id);
    for(const [i,c] of (l.independentChecks||[]).entries()) if(c.objective)
      goals.get(c.objective).practice.push(n+' / checks.html#check-'+n+'-'+(i+1));
    for(const q of l.pastPaperQuestions) for(const id of q.objectiveIds)
      goals.get(id).papers.add(n+' / '+q.id+' / '+q.sourceRef);
  }
  for(const set of bank.sets) for(const q of set.questions)
    for(const id of q.objectiveIds) goals.get(id).checks.push(q.id);

  const table = [['考纲页','项目目标','教学目标','首次课号','首次教学入口','首次教学主题','课堂练习或独立检查','课堂真题组','章节测验与模拟题']];
  for(const req of course.syllabusOrder){
    const ids = [...goals.keys()].filter(id=>id.startsWith(req+'.A')).sort();
    for(const id of ids){
      const {description,teaching,practice,papers,checks}=goals.get(id);
      if(!page.has(req) || !teaching.length || !(practice.length || papers.size))
        throw Error('Missing teaching or assessment evidence for '+id);
      table.push([page.get(req),id,description,...teaching[0],practice.join(' | '),[...papers].join(' | '),checks.join(' | ')]);
    }
  }
  return '\uFEFF'+table.map(row=>row.map(cell=>cell.replace(/[\t\r\n]+/g,' ').replace(/^([=+@-])/,"'$1")).join('\t')).join('\n')+'\n';
}
