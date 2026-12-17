// Pass AS9618_PAST_PAPER_ROOT to include the local, licensed QP/MS archive.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {evidence,reviewNotes} from './evidence.mjs';

const rows = name => readFileSync(new URL('../../scripts/curriculum/'+name+'-review.tsv',import.meta.url),'utf8')
  .trimEnd().split(/\r?\n/).slice(1).map(line=>line.split('\t'));
const paper2 = ([ref]) => ref.startsWith('9618/2');
const questions = rows('past-paper').filter(paper2);
const marking = rows('mark-scheme').filter(paper2);
const tags = new Map(questions.map(([ref,,,,requirements])=>[ref,requirements.split(' ')]));
const syllabus = rows('coverage').map(([id])=>id).filter(id=>/^S(9|10|11|12)\./.test(id));
const total = parts => parts.reduce((sum,[,marks])=>sum+Number(marks),0);

test('Every Paper 2 sub-question has a matching scoring entry and each paper totals 75 marks',()=>{
  const schemes = new Map(marking.map(([ref,...rest])=>[ref,rest]));
  for(const n of [questions.length,marking.length,tags.size,schemes.size]) assert.equal(n,384);
  for(const [ref,marks,end,pages] of questions){
    const [award,source,anchors,criteria] = schemes.get(ref);
    assert.deepEqual([award,source],[marks,pages],ref);
    assert.ok(+end>1 && +marks>0 && anchors && criteria,ref);
  }
  const papers = new Set(questions.map(([ref])=>ref.split(' ')[0]));
  assert.equal(papers.size,18);
  for(const paper of papers) assert.equal(total(questions.filter(([ref])=>ref.startsWith(paper))),75,paper);
});

test('Bilingual teaching points use a tagged part or identify a syllabus-only gap',()=>{
  assert.deepEqual(Object.keys(evidence),syllabus);
  const gaps = [];
  for(const [id,points] of Object.entries(evidence)){
    assert.ok(points.length,id);
    const sources = [...tags].filter(([,requirements])=>requirements.includes(id)).map(([ref])=>ref);
    if(!sources.length) gaps.push(id);
    for(const {ref,en,zh} of points){
      assert.match(en,/[a-z]/i,id);
      assert.doesNotMatch(en,/\p{Script=Han}/u,id);
      assert.match(zh,/\p{Script=Han}/u,id);
      if(sources.length) assert.ok(sources.includes(ref),id+' '+ref);
      else {
        assert.equal(ref,'');
        assert.match(zh,/按考纲编写/);
      }
    }
  }
  assert.deepEqual(gaps,['S9.03','S10.08']);
  assert.deepEqual(evidence['S9.01'].map(p=>p.ref),[
    '9618/23/S/23 Q7(a)(i)','9618/21/S/24 Q7(a)(i)','9618/22/S/23 Q7(a)(i)','9618/22/S/23 Q7(a)(ii)'
  ]);
  assert.ok(evidence['S10.06'].some(p=>p.ref==='9618/21/S/25 Q6(b)'));
});

test('Review counts include cross-topic marks only once in the paper totals',()=>{
  const all = [...tags.values()];
  assert.equal(all.filter(t=>t.length>1).length,246);
  const other = questions.filter(([ref])=>!syllabus.includes(tags.get(ref)[0]));
  assert.deepEqual([other.length,total(other),all.filter(t=>!t.some(id=>syllabus.includes(id))).length],[7,13,2]);
  const notes = reviewNotes.join(' ');
  assert.ok(notes.includes(total(questions)+' 分'));
  for(const [id,label] of Object.entries({'S11.03':'内置和库函数涉及','S11.06':'过程','S10.07':'文件处理','S10.05':'数组','S11.07':'函数'})){
    assert.ok(notes.includes(label+' '+all.filter(t=>t.includes(id)).length+' '),id);
  }
});

// Cambridge 2023–25 layout. Check right-margin QP marks in printed order and
// align each MS mark with its question number. Continuations repeat the number only.
if(process.env.AS9618_PAST_PAPER_ROOT) test('All 384 parts agree with local QP and MS pages',()=>{
  execFileSync('python3',['-B','-c',String.raw`
from pathlib import Path
import json, os, re, sys
import fitz
archive = Path(os.environ['AS9618_PAST_PAPER_ROOT'])
files = {p.name:p for p in archive.rglob('9618_*.pdf')}
papers = {}
for ref, marks, end, pages, _ in json.load(sys.stdin):
    paper, part = ref.split(' Q')
    papers.setdefault(paper, []).append((part, marks, int(end), pages))
for paper, rows in papers.items():
    _, component, season, year = paper.lower().split('/')
    def pages_of(kind):
        with fitz.open(files[f'9618_{season}{year}_{kind}_{component}.pdf']) as doc:
            return {p.number + 1:p.get_text('words') for p in doc}
    qp, ms = pages_of('qp'), pages_of('ms')
    printed = [(page, n) for page, words in qp.items() for w in words
               if w[2] > 535 for n in re.findall(r'\[(\d+)\]', w[4])]
    assert printed == [(end, marks) for _, marks, end, _ in rows], paper
    for part, marks, _, pages in rows:
        for i, page in enumerate(map(int, pages.split(','))):
            left = [w[1] for w in ms[page] if w[0] < 109 and w[4] == part]
            assert left, (paper, part, page)
            if i == 0:
                right = [w[1] for w in ms[page] if w[0] > 492 and w[4] == marks]
                assert any(abs(l-r) < 10 for l in left for r in right), (paper, part, page, marks)
`],{input:JSON.stringify(questions)});
});
