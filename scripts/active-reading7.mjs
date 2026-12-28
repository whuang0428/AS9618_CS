// Accessible reading pages use the same worked examples, questions and marking as the projection.
import {readSection7Deck} from './course-v3-section7-deck-contract.mjs';
import {routesFor} from './course-v3-section7-redirects.mjs';
import {escapeHtml as esc} from './shared/escape-html.mjs';
import workbook from './curriculum/written-practice.json' with {type:'json'};
const chapters = {
  38:['Professional conduct','职业规范','学校会根据测试报告作什么决定？先替测试员写下报告内容和理由，再看职业行为准则如何指导他的选择。'],
  39:['Ethical decisions','伦理决策','找出受影响的人，区分已证实的事实与可能的后果。用案例中的一条证据支持决定，再说明谁可能承担代价。'],
  40:['Copyright and licensing','版权与许可','先看作者授予了哪些权利，再决定能否复制、修改或分发。价格与源代码是否开放是两个不同的问题。'],
  41:['Artificial intelligence','人工智能','从输入追踪到输出，定位第一个出错的环节。对照各方利益，分别说明社会、经济和环境影响。']
};
const supports={
  'professional-ethics':'朗读助手读对了考场号，却把周一读成了周二。只写考场号这一项，记录虽然属实，却可能让老师停止核对日期，导致 Leo 错过考试。职业诚信要求 Omar 如实说明会影响学校决定的风险。',
  'professional-duties':'面对发布压力，说明需要保留的证据和必须上报的风险。不要把个人利益置于公众安全之上。',
  bcs:'BCS 提供职业规范、专业发展和交流机会。加入组织并不保证每次判断都正确。',
  ieee:'IEEE 涉及技术标准和职业伦理。先识别当前争议属于哪一类。',
  feedback:'反馈系统会影响被评价者。先说明评分依据，再考虑如何纠正不准确的记录。',
  access:'能够访问记录不代表有正当理由使用它。判断目的和授权范围。',
  copyright:'版权保护作品的表达。许可说明使用者在什么条件下可以做什么。',
  'open-source':'开放源代码许可可以附带署名或再分发条件。读清具体条款。',
  shareware:'共享软件可能限制试用期或部分功能。区分试用与长期使用许可。',
  training:'训练时从样本中找出规律。新输入与训练样本的差异可能影响结果。',
  translation:'先核对图片识别出的原文，再判断翻译和语音环节。不要把最初的识别错误归因于翻译。',
  speech:'麦克风采集声音，系统识别词语并判断意图。一个步骤正确不保证最终路线正确。',
  faces:'检测回答人脸在哪里。识别要与参考特征比对，可能无法匹配。',
  fairness:'分组比较错误数量时同时检查样本总数。讨论谁承担错误判断的后果。',
  costs:'把一次性投入和每月成本分开。比较两种方案时使用同一时间跨度。',
  energy:'比较相同任务和时间段内的总能耗。用电量变化不能单独证明整个生命周期的排放变化。'
};
const snapshots=readSection7Deck();
const answer=(points,sample)=>`<details class="answer"><summary>Check your answer</summary><ol>${points.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>${sample?`<p>${sample}</p>`:''}</details>`;
function exercise(q) {
  const sheets=(list,text)=>(list??[]).map((img,i)=>`<a href="../../${esc(img.src)}">${text} ${i+1}</a>`).join(' · ');
  return `<p><b>${q.marks} marks</b> · ${esc(q.source||q.kind)} ${sheets(q.images,'Question')}</p>
    ${q.question}${answer(q.points,q.sample)}${sheets(q.markImages,'Mark scheme')}`;
}
function content(slide) {
  if(slide.task||slide.material)return exercise(slide.task||slide.material);
  const choices=Object.fromEntries([...slide.visual.matchAll(/<select name="([^"]+)"><option value="([^"]+)"/g)].map(m=>m.slice(1)));
  const sequence=Array.from(slide.frames??[],(_,i)=>{
    const frame=slide.draw(i,choices);
    return `<section class="step"><h3>Step ${i+1}</h3>${frame.html}<p>${esc(frame.note)}</p></section>`;
  }).join('');
  let diagram=0;
  const scenes=(slide.visual+sequence)
    .replace(/<svg\b[\s\S]*?<\/svg>/g,svg=>{
      const prefix=slide.id+'-'+(++diagram)+'-';
      return svg.replaceAll('id="','id="'+prefix).replaceAll('url(#','url(#'+prefix);
    })
    .replaceAll('href="reading/','href="../../reading/')
    .replace(/<button data-audio="(command|exit|type)">(.*?)<\/button>/g,'<audio controls preload="none" src="../../media/$1.wav">$2</audio>')
    .replace(/<button\b[^>]*>[\s\S]*?<\/button>|<label\b[^>]*>[\s\S]*?<\/label>/gi,'')
    .replaceAll('src="media/','src="../../media/');
  return `<div class="visual">${scenes}</div>${slide.lines.map(t=>`<p>${esc(t)}</p>`).join('')}
    ${supports[slide.id]?`<details><summary>中文提示</summary><p lang="zh-CN">${supports[slide.id]}</p></details>`:''}`;
}
const exit = `<section id="s7-ai-exit-ticket"><h2>AI impacts exit ticket</h2>
  <p>Explain one benefit, one cost and one effect on workers when a factory predicts machine faults using AI. [3]</p>
  ${answer(['Earlier repairs can reduce production time lost to unexpected failures.','Installing sensors and operating the system cost money.','Maintenance staff may need training to interpret predictions.'])}
  <p>Monthly route energy falls from 6000 to 5700 kWh-equivalent. Calculate the change including an AI service using 200 kWh, then 400 kWh. Explain one limitation of these totals. [3]</p>
  ${answer(['5900 kWh-equivalent, a saving of 100.','6100 kWh-equivalent, an increase of 100.','They omit manufacture and disposal, so they cannot establish the whole-life impact.'])}</section>`;

export function renderSection7Reading({sequenceIndex:n}) {
  const slides=snapshots.filter(s=>s.lesson===n);
  const [title,zh,context]=chapters[n];
  const aliases=new Map(slides.map(s=>[s.id,new Set()]));
  const anchors=new Set(['practice','s7-ai-exit-ticket',...workbook[n].map(q=>q.id)]);
  for(const [page,owner,anchor] of [...Object.values(routesFor(n)),...Object.values(routesFor(n,n-3))]){
    if(owner!==n||!anchor||anchors.has(anchor))continue;
    const target=page?.split('#')[1];
    const key=aliases.has(target)?target:slides[0].id;
    aliases.get(key).add(anchor);
    anchors.add(anchor);
  }
  const html=slides.map(slide=>`<article>
    ${[...aliases.get(slide.id)].map(id=>`<span class="anchor" id="${esc(id)}"></span>`).join('')}
    <h2><a href="../../index.html#${slide.id}">${esc(slide.title)}</a></h2>${content(slide)}</article>`).join('');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>${title} · AS 9618</title><link rel="icon" href="data:,"><link rel="stylesheet" href="../../chapter.css">
    <link rel="stylesheet" href="../../reading/lesson.css"></head><body><main data-s7-classroom data-mode="reading">
    <nav><a href="../../index.html#${slides[0].id}">Interactive lesson</a><a href="#practice">Practice</a><a href="../../reading/index.html">AI extension</a><a href="../../../index.html">Course</a></nav>
    <nav aria-label="Reading by lesson">${Object.keys(chapters).map(key=>Number(key)===n?'Lesson 0'+key:'<a href="../lesson-0'+key+'/index.html?view=reading">Lesson 0'+key+'</a>').join('')}</nav>
    <p>AS 9618 · Section 7 · Lesson 0${n}</p><h1>${title}</h1><details><summary lang="zh-CN">${zh} · 阅读提示</summary><p lang="zh-CN">${context}</p></details>
    ${html}
    <details open id="practice"><summary>Additional written practice</summary>
      ${workbook[n].map(q=>`<article id="${q.id}" data-question-id="${q.id}"><h3>${q.id} · ${q.marks} marks</h3>
      <p>${esc(q.prompt)}</p>${answer(q.answerPoints,esc(q.commonError))}</article>`).join('')}
    </details>${n===41?exit:''}
    </main></body></html>\n`;
}
