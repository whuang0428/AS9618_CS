import {writeFile,mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import original from './data/bookmarks.json' with {type:'json'};
import {esc,head,walkthroughs} from './render.mjs';

export const folder=n=>n===93?'lesson-093':'section-'+n;
const lesson=n=>'lesson-'+String(n).padStart(3,'0');
const pathFor=(n,key)=>folder(n)+'/index.html#'+key;
const target=(g,k)=>g.id+(k?'--'+k:'');
export function mapping(c,l){
  const n=l.sequenceIndex,gs=c.groups.filter(g=>g.lesson===n);
  const api=walkthroughs[c.n]?.api;
  const first=gs[0],intro=pathFor(c.n,first.id);
  const resolve=id=>{
    const target=c.redirects.get(id)||id;
    const lab=c.support.find(p=>p.from===([10,11,12].includes(c.n)?target:id));
    return pathFor(c.n,lab?.id||target);
  };
  const summary=resolve(target(first,'summary'));
  const tasks=folder(c.n)+'/checks.html#';
  const questions=gs.flatMap(g=>g.papers);
  const papers=c.lessons.flatMap(a=>a.pastPaperQuestions);
  const relevant=c.groups.filter(g=>g.papers.length);
  // An older exam bookmark can belong to a question now taught in another lesson.
  const exam=questions[0]||papers.find(p=>p.lesson===n)?.id||
    relevant.find(g=>g.page>=first.page)?.papers[0]||relevant.at(-1).papers[0];
  const examStart=pathFor(c.n,exam.toLowerCase());
  const links={'':intro,'visual-and-core':intro,'classroom-unit':intro,'lesson-menu':intro,'lesson-contents':intro,
    'past-paper-questions':examStart,'original-exam-style-question':examStart,practice:tasks+lesson(n),summary};
  l.unitKeys.forEach((k,i)=>{
    const g=gs.find(g=>g.unitKeys.includes(k));
    links['unit-'+(i+1)]=links[k]=pathFor(c.n,g.entry);
  });
  for(const t of [...l.practice,...l.optionalPractice])links[t.id]=tasks+t.id;
  for(const g of gs){
    links[g.id]=links[target(g,'observe')]=pathFor(c.n,g.entry);
    for(const suffix of ['prepare','check','summary','transfer',...(g.lab?['experiment']:[])])
      links[target(g,suffix)]=resolve(target(g,suffix));
    for(const suffix of ['explain','worked']){
      const id=target(g,suffix);
      links[id]=resolve(id);
      const slide=c.support.find(p=>p.id===id)||c.pages.find(p=>p.id===id);
      const count=g.originalCounts?.[suffix]??(suffix==='explain'?g.steps:g.worked.steps).length;
      for(let step=1;step<=count;step++){
        const desired=g.stepMap?.[suffix]?.[step-1]??step;
        const position=slide?.originalSteps.indexOf(desired)??-1;
        const key=id+'-'+step;
        if(position<0)links[key]=links[id];
        else if(slide.kind==='walk'&&api?.panelTarget){
          const panel=api.panelTarget(id,String(position+1));
          links[key]=pathFor(c.n,api.stepId(...panel));
        }else links[key]=pathFor(c.n,id+'-'+(position+1));
      }
    }
    links[target(g,'recap')]=resolve(target(g,'summary'));
    // Earlier routes appended a final "Key points" step after the explanations.
    links[target(g,'explain-'+((g.originalCounts?.explain??g.steps.length)+1))]=links[target(g,'recap')];
    links[target(g,'papers')]=g.papers.length?pathFor(c.n,g.papers[0].toLowerCase()):examStart;
  }
  for(const p of papers){
    if(p.lesson===n||questions.includes(p.id))links[p.id]=links[p.id.toLowerCase()]=pathFor(c.n,p.id.toLowerCase());
  }
  for(const id of original.lessons[n]){
    if(id.includes('-solution-'))links[id]=links[id.split('-')[0]];
    if(!Object.hasOwn(links,id)||!links[id])throw Error('Bookmark missing '+n+'#'+id);
  }
  return links;
}

export async function writeRoutes(out,chapters,{formal=false,section}={}){
  const all={};
  for(const c of chapters)for(const l of c.lessons){
    const n=l.sequenceIndex, links=all[n]=mapping(c,l);
    if(n===93||(section&&c.n!==section))continue;
    const dir=join(out,lesson(n));
    await mkdir(dir,{recursive:true});
    const body=head(l.title).replace('href="deck.css"','href="../'+folder(c.n)+'/deck.css"')+
      `<body class="printbook"><h1>${esc(l.title)}</h1><script>const targets=${JSON.stringify(links)};const id=decodeURIComponent(location.hash.slice(1));const url=new URL('../'+(Object.hasOwn(targets,id)?targets[id]:targets['']),location.href);url.search=location.search;location.replace(url.href);</script>
      <nav><a href="../${links['']}">Open lesson</a><a href="../${links.practice}">Practice</a><a href="../${links.summary}">Summary</a></nav></body></html>`;
    await writeFile(join(dir,'index.html'),body);
  }
  // Version-two entry points live one directory above the numbered course in the full site.
  const v2={};
  for(const [route,n] of Object.entries(original.v2))v2[route]=all[n][''];
  await writeFile(join(out,formal?'paper2-routes.json':'routes.json'),JSON.stringify({lessons:all,v2},null,2));
  return all;
}
