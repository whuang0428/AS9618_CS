import lessons9 from './author/lessons9.mjs';
import lessons10 from './author/lessons10.mjs';
import lessons11 from './author/lessons11.mjs';
import lessons12 from './author/lessons12.mjs';
// Teaching order is explicit. Nothing is appended automatically except the registered papers.
// Numbers are the one-based positions in the prerequisite-ordered chapter sources.
const S=(end,title,...items)=>({end,title,items});
const table=(headers,...rows)=>({headers,rows});
const note=(body,example,title)=>({body,example,title});
const compare=(body,headers,...rows)=>note(body,table(headers,...rows));
const trace=(body,code,proof,title)=>({body,code,example:proof,title});
const lab=(position,prompt)=>({lab:position,prompt});
const write=key=>({write:key});
const task=(position,variant='transfer')=>({position,variant});
const graphic=(file,alt)=>({file,alt});
const show=position=>({position});
const author={S,table,note,compare,trace,lab,write,task,graphic,show};
const titles={
  9:lessons9(author),
  10:lessons10(author),
  11:lessons11(author),
  12:lessons12(author),
  93:[
    S(1,'Design and trace an algorithm',{review:true},task(1)),
    S(2,'Choose a data structure',{review:true},task(2)),
    S(3,'Combine subroutines',{review:true},task(3)),
    S(4,'Test and amend a program',{review:true},task(4))
  ]
};

export function segments(c){
  let from=0;
  const result=titles[c.n].map(({end,title,items})=>{
    const groups=c.groups.slice(from,end);
    from=end;
    const {id,lesson}=groups[0];
    if(groups.some(g=>g.lesson!==lesson))throw Error('Crossed lesson '+id);
    return {id,lesson,title,items,groups,papers:groups.flatMap(g=>g.papers)};
  });
  if(from!==c.groups.length)throw Error('Unassigned group '+c.n);
  return result;
}
