// The review is keyed by original bookmark, never by the current page number.
export function applyReview(c,source,available,pages,segmentOf){
  const main=new Map(pages.map((p,i)=>[p.id,i+1]));
  const originals=new Map(source.map(p=>[p.id,p]));
  const review=new Map();
  if(c.n!==93){
    for(const [i,line] of c.extraRows.entries()){
      const [id,action,target,reason,other]=line.split('\t');
      const slide=originals.get(id);
      if(!slide||review.has(id)||other!==undefined||!reason?.trim()||!target||
         !['主线','合并','保留','精修'].includes(action)||['opening','exam'].includes(slide.kind))
        throw Error('Invalid supplement review '+line);
      if(action==='主线'&&!main.has(target) || action==='合并'&&target===id ||
        ['保留','精修'].includes(action)&&(target!==id||!available.has(id)))
        throw Error('Review does not match destination '+line);
      if(id!==target&&!available.delete(id))throw Error('Still projected '+id);
      const g=c.groups.find(g=>g.id===slide.group);
      const title=g.originalTitles[id.split('--')[1]]||g.originalTitles.summary;
      review.set(id,{old:i+1,id,action,target,reason,lesson:slide.lesson,phase:slide.phase,title,
        current:main.get(target),segment:pages[main.get(target)-1]?.group||segmentOf.get(slide.group).id});
    }
    for(const {id,target} of review.values()){
      if(!main.has(target)&&!available.has(target))throw Error('Broken or chained redirect '+id+' to '+target);
    }
    for(const id of available.keys())if(!review.has(id))throw Error('Unreviewed extra '+id);
  }
  c.supplements=[...review.values()];
  c.redirects=new Map(c.supplements.filter(r=>r.id!==r.target).map(r=>[r.id,r.target]));
  const support=Array.from(available.values(),p=>({...p,group:segmentOf.get(p.group).id}));
  if(support.some(p=>p.kind==='exam'))throw Error('Unassigned paper');
  for(const g of c.groups){
    g.extras=['summary','experiment','worked','check','transfer','prepare','explain']
      .filter(k=>available.has(g.id+'--'+k));
    if(g.id===g.segment&&!g.extras.includes('summary'))throw Error('Missing segment summary '+g.id);
  }
  const reason={opening:'用教学段首屏的任务或程序引入',recall:'遇到前置困难时回顾',sequence:'保留分步讲解供补讲',summary:'按需查阅术语与评分提示',independent:'按作答情况追加迁移检查',experiment:'按需更换输入再演示'};
  c.audit=source.map(({id,group,title,phase,kind},i)=>{
    const s=segmentOf.get(group),r=review.get(id);
    const merged=kind==='opening'||r?.action==='合并',optional=available.has(id);
    const target=r?.target||(kind==='opening'&&!main.has(id)?s.id:id);
    return {page:i+1,id,title:r?.title||title,phase,target,segment:r?.segment||s.id,mode:merged?'合并重写':optional?'按需选用':'课堂主线',
      reason:r?.reason||(merged||optional?reason[kind]:kind==='exam'?'原题作答与分步讲评':kind==='experiment'?'观察算法执行状态':'独立完成本段关键步骤')};
  });
  return support;
}
