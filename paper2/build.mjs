import {createHash} from 'node:crypto';
import {readFile, writeFile, mkdir, copyFile} from 'node:fs/promises';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {presentation,worksheet,walkthroughs} from './render.mjs';
import {prepareReview} from './review.mjs';
import {writeLabs} from './labs/build.mjs';
import {folder,writeRoutes} from './routes.mjs';
import {buildTeacher} from './teacher/build.mjs';

const source=dirname(fileURLToPath(import.meta.url)),root=dirname(source);
const out=join(root,'dist','paper2-preview');
const write=(dir,name,body)=>writeFile(join(dir,name),body);
const digest=buf=>createHash('sha256').update(buf).digest('hex');
export {folder};
export async function load(n){
  const c=JSON.parse(await readFile(join(source,'data/s'+n+'.json'),'utf8'));
  if(n===93)prepareReview(c);
  else {
    const items=(await import('./author/s'+n+'.mjs')).default;
    for(const g of c.groups){
      g.summary=structuredClone(items[g.id]);
      g.originalTitles={prepare:g.prerequisite.title,explain:g.title,worked:g.worked.title,summary:g.summary.title};
      g.originalCounts={explain:g.steps.length,worked:g.worked.steps.length};
      if(!g.summary)throw Error('Missing teaching data '+g.id);
    }
    const {refine}=await import('./author/lessons'+n+'.mjs');
    refine?.(c);
    c.extraRows=(await readFile(join(source,'author/extras'+n+'.tsv'),'utf8')).trimEnd().split(/\r?\n/);
  }
  return c;
}
export function prepareChapter(c){
  const {html,pages,support}=presentation(c);
  Object.assign(c,{pages,support});
  return {html:html.replace(/^[ \t]+$/gm,''),checks:worksheet(c)};
}
export async function buildChapter(c,destination=out,content=prepareChapter(c),assets=Object.values(c.files)){
  const dir=join(destination,folder(c.n));
  const {html,checks}=content;
  const {pages,support}=c;
  await mkdir(dir,{recursive:true});
  for(const item of assets){
    const buf=await readFile(join(source,item.file));
    if(digest(buf)!==item.sha256)throw Error('Changed image '+item.file);
    await mkdir(join(dir,dirname(item.file)),{recursive:true});
    await write(dir,item.file,buf);
  }
  const player=join(source,'player');
  const chapter=walkthroughs[c.n];
  const files=chapter?['deck.js',...chapter.styles,...chapter.scripts]:['deck.js'];
  const sourceDir=chapter?join(player,'section'+c.n):player;
  await copyFile(join(player,'deck.css'),join(dir,'deck.css'));
  await Promise.all(files.map(f=>copyFile((f==='viewer.js'?join(player,'section9',f):join(sourceDir,f)),join(dir,f))));
  if(c.n===93){for(const f of ['labs.css','labs.js'])await write(dir,f,'');}
  else await writeLabs(c.n,dir);
  await write(dir,'index.html',html);
  await write(dir,'checks.html',checks);
  await write(dir,'pages.json',JSON.stringify(pages,null,2));
  await write(dir,'support.json',JSON.stringify(support,null,2));
  await write(dir,'segments.json',JSON.stringify(c.segments.map(({items,groups,...seg})=>({...seg,groups:groups.map(g=>g.id)})),null,2));
  console.log(folder(c.n),pages.length,'pages',pages.reduce((n,p)=>n+p.steps,0),'states');
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const chapters=[];
  for(const n of [9,10,11,12,93]){
    const c=await load(n);
    await buildChapter(c);
    chapters.push(c);
  }
  await writeRoutes(out,chapters);
  const {writeSite}=await import('./site.mjs');
  await writeSite({root,out,chapters});
  await buildTeacher({root,out,chapters});
}
