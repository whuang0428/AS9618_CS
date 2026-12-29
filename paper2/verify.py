"""Rebuild from isolated P2 sources, validate evidence and package offline previews."""
from collections import Counter
from hashlib import sha256
from html.parser import HTMLParser
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit, unquote
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import json
import os
import re
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
SRC, DIST = ROOT/'paper2', ROOT/'dist'
OUT, QA = DIST/'paper2-preview', DIST/'paper2-qa'
CHAPTERS = [9, 10, 11, 12, 93]
COURSE = ROOT/'scripts/curriculum'
EXTERNAL = Path(os.environ.get('AS9618_PAST_PAPER_ROOT', Path.home()/'Documents/Teaching/AS CS 9618 exercise/past-papers'))


def read(path):
    return json.loads(path.read_text(encoding='utf8'))


def run(args, cwd=ROOT):
    subprocess.run(args, cwd=cwd, check=True)


def checksums(root):
    return {p.relative_to(root).as_posix():sha256(p.read_bytes()).hexdigest()
            for p in sorted(root.rglob('*')) if p.is_file() and not p.name.startswith('.')}


def rebuild():
    # No web tree, previous chapter renderers, or old lesson implementations are available here.
    with TemporaryDirectory(prefix='paper2-clean-') as tmp:
        base=Path(tmp)
        shutil.copytree(SRC,base/'paper2',ignore=shutil.ignore_patterns('__pycache__','.DS_Store'))
        for rel in ['teacher/teacher.css', *['scripts/curriculum/'+key+'-review.tsv'
                                             for key in ['coverage','mark-scheme','past-paper']]]:
            dest=base/rel
            dest.parent.mkdir(parents=True,exist_ok=True)
            shutil.copyfile(ROOT/rel,dest)
        run(['node','paper2/build.mjs'],base)
        isolated=checksums(base/'dist/paper2-preview')
        current=checksums(OUT)
        assert isolated==current, [k for k in current.keys() | isolated.keys() if current.get(k)!=isolated.get(k)]
        return len(isolated)


class Links(HTMLParser):
    def __init__(self,html):
        super().__init__()
        self.links=[]
        self.ids=set()
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        attrs=dict(attrs)
        if 'id' in attrs:
            assert attrs['id'] not in self.ids,attrs['id']
            self.ids.add(attrs['id'])
        for key in ('src','href'):
            val=attrs.get(key,'')
            if val and not val.startswith(('data:', 'https:')):
                self.links.append(val)


def links(root,teacher=True):
    docs={p:Links(p.read_text()) for p in root.rglob('*.html')}
    pages={p.parent:{s['id']:s for s in read(p)+read(p.with_name("support.json"))} for p in root.glob('*/pages.json')}
    def valid(here,url):
        parts=urlsplit(url)
        assert not parts.scheme and not parts.netloc, url
        file=(here.parent/unquote(parts.path)).resolve() if parts.path else here
        assert file.is_relative_to(root) and file.is_file(),(here,url)
        frag=unquote(parts.fragment)
        if not frag or file.parent.name=='teacher':
            return
        if frag in docs[file].ids:
            return
        match=re.fullmatch(r'(.+)-(\d+)',frag)
        assert match and 1<=int(match[2])<=pages[file.parent][match[1]]['steps'],(here,url)
    for here,doc in docs.items():
        for url in doc.links:
            valid(here,url)
    registry=read(root/'routes.json')
    original=read(SRC/'data/bookmarks.json')
    for lesson,keys in original['lessons'].items():
        aliases=registry['lessons'][lesson]
        for key in keys:
            valid(root/'index.html',aliases[key])
        for target in aliases.values():
            valid(root/'index.html',target)
    for target in registry['v2'].values():
        valid(root/'index.html',target)
    if not teacher:
        assert not (root/'beginners.tsv').exists() and not (root/'supplements.tsv').exists()
        assert not (root/'teacher').exists() and not (root/'review.html').exists()
        for p in root.rglob('*'):
            if p.suffix in ('.html','.js','.json'):
                assert 'paper2Teacher' not in p.read_text(),p
    return sum(len(x.links) for x in docs.values()),sum(map(len,original['lessons'].values())),len(registry['v2'])


def records(name):
    return [r.split('\t') for r in (COURSE/(name+'-review.tsv')).read_text().splitlines()[1:]]


def verify_supplements(n,path,ids,extra):
    if n==93:
        return set()
    # SHA-256 of newline-joined support IDs in the independent pre-review preview.
    baseline={
        9:'05891a4c53c7868e0b20c1ebe53a1632513747b7073c4751090a4bc86c876ec2',
        10:'987367a0da0c406ecf64e715fea5fb94ac27e91083987a64c4f4548df696d645',
        11:'1d304487fe28f2b81b3e45af2c779f78ada52c58740aea39863d7b234688602c',
        12:'fb2fd4660a9a8fad8edd64518d388b086ae944d03e70c20cba567799b12d4285',
    }
    rows=[line.split('\t') for line in (OUT/'supplements.tsv').read_text().splitlines()[1:]
          if line.startswith(str(n)+'\t')]
    assert sha256('\n'.join(r[3] for r in rows).encode()).hexdigest()==baseline[n]
    assert len({r[7] for r in rows})==len(rows)
    anchors=Links((path/'index.html').read_text()).ids
    redirects=set()
    for i,(_,lesson,old,key,phase,title,action,reason,current,target,link,teacher) in enumerate(rows,1):
        assert int(old)==i and key in anchors and title and reason.strip(),key
        assert target in extra or target in ids,key
        assert link==f'section-{n}/index.html#{target}' and teacher.startswith('teacher/index.html#segment/')
        assert current==('选用' if target in extra else str(ids.index(target)+1))
        if key!=target:
            assert key not in extra and key not in ids,key
            redirects.add(key)
        if action=='主线':
            assert target in ids,key
        elif action=='合并':
            assert key in redirects,key
        else:
            assert action in ('精修','保留') and key==target and key in extra,key
    labs={}
    if n in (9,10,11,12):
        labs={key+'--lab':key for key in ids if key.endswith('--experiment')}
        support=read(path/'support.json')
        assert len(labs)=={9:11,10:12,11:13,12:6}[n]
        assert labs=={p['id']:p['from'] for p in support if p.get('from') and p['kind']=='experiment'}
        if n==11:
            assert {p['id'] for p in support if p['kind']=='experiment' and not p.get('from')}=={'program-booking-div-mod--experiment'}
        if n==12:
            assert {p['id'] for p in support if p['kind']=='experiment' and not p.get('from')}=={'develop-booking-requirement--experiment'}
    assert extra=={r[3] for r in rows if r[6] in ('精修','保留')} | labs.keys()
    return redirects


def verify_evidence():
    required={r[0]+'.A'+str(i+1).zfill(2) for r in records('coverage')
              if int(r[0][1:].split('.')[0]) in CHAPTERS for i in range(int(r[2]))}
    reviewed={row[0]:row[1:] for row in records('past-paper') if row[0].startswith('9618/2')}
    criteria={row[0]:row[1:] for row in records('mark-scheme') if row[0].startswith('9618/2')}
    assert len(required)==103 and len(criteria)==384 and reviewed.keys()==criteria.keys()
    docs={p.name:p for directory in [EXTERNAL,ROOT/'docs/真题来源/原卷插页']
          for p in directory.rglob('*.pdf')}
    sources=set()
    taught,practised=set(),set()
    order,first,marks={},{},{}
    totals=Counter()
    for n in CHAPTERS:
        c=read(SRC/'data'/f's{n}.json')
        path=OUT/(f'section-{n}' if n!=93 else 'lesson-093')
        deck=read(path/'pages.json')
        ids=[p['id'] for p in deck]
        assert len(set(ids))==len(ids)
        support=read(path/'support.json')
        extra={p['id'] for p in support}
        redirects=verify_supplements(n,path,ids,extra)
        if n!=93:
            totals['supplements']+=len((SRC/'author'/f'extras{n}.tsv').read_text().splitlines())
        segments=read(path/'segments.json')
        segment_of={k:s for s in segments for k in s['groups']}
        assert [k for s in segments for k in s['groups']]==[g['id'] for g in c['groups']]
        assert not extra.intersection(ids) and len(extra)==len(support)
        assert [p['id'] for s in segments for p in s['slides']]==ids
        for seg in segments:
            part=deck[seg['page']-1:seg['endPage']]
            assert part[0]['id']==seg['id'] and all(p['group']==seg['id'] for p in part)
            assert [p['id'] for p in part if p['kind']=='exam']==[t.lower() for t in seg['papers']]
        if n==9:
            assert ids[:2]==['s9-u01','e067']
        if n==10:
            at=ids.index('e079b')
            assert ids[at-3:at]==['booking-bubble-pass--flags','booking-bubble-complete--experiment','booking-bubble-pass--bubble']
            assert [p['steps'] for p in deck[at-3:at]]==[5,20,18]
            assert sum(p['kind']=='walk' for p in deck)==52
            assert sum(p['kind']=='walk' for p in support)==24
        if n==11:
            assert Counter(p['kind'] for p in deck)=={'walk':57,'independent':8,'exam':12}
            assert sum(p['kind']=='walk' for p in support)==21
            assert sum(p['steps'] for p in deck)==630
            assert ids[-2:]==['program-booking-complete-interfaces--experiment','e097']
        if n==12:
            assert Counter(p['kind'] for p in deck)=={'walk':45,'independent':6,'exam':10}
            assert Counter(p['kind'] for p in support)=={'walk':29,'independent':41,'summary':28,'recall':10,'experiment':7}
            assert sum(p['steps'] for p in deck)==300
            assert sum(p['steps'] for p in support)==282
            assert ids[-2:]==['develop-amend-interface--join','e107']
        for p in deck:
            assert p['kind'] not in ('opening','recall','summary','sequence')
        totals['segments']+=len(segments)
        totals['support']+=len(support)
        tasks={t['id']:t for l in c['lessons'] for t in l['pastPaperQuestions']}
        totals['pages']+=len(ids)
        totals['lessons']+=len(c['lessons'])
        for l in c['lessons']:
            for q in l['practice']+l['optionalPractice']:
                if n!=93:
                    practised.update(q['objectiveIds'])
                assert q['prompt'] and q['answerPoints']
                totals['practice']+=1
        for g in c['groups']:
            key=g['id']
            sequence=[key]+[key+'--'+x for x in ('prepare','explain','worked')]
            if g.get('lab'):
                sequence.append(key+'--experiment')
                totals['labs']+=1
            sequence += [key+'--summary',key+'--check',*[q.lower() for q in g['papers']],key+'--transfer']
            totals['original']+=len(sequence)
            assert set(sequence[1:])<=extra.union(ids,redirects),key
            order[key]=(n,ids.index(segment_of[key]['id']))
            if n!=93:
                taught.update(g['objectiveIds'])
            for qid in g['papers']:
                q=tasks[qid]
                for original in [q['qp'],q['ms'],*q['inserts']]:
                    file=original['filename']
                    checksum=original.get('sourceSha256') or original['sha256']
                    assert sha256(docs[file].read_bytes()).hexdigest()==checksum,file
                    sources.add(file)
                for img in [*q['qp']['extracts'],*q['ms']['extracts'],*q['inserts']]:
                    target=path/c['files'][img['asset']]['file']
                    assert sha256(target.read_bytes()).hexdigest()==img['sha256'],target
                    totals['extracts']+=1
                for part in q['parts']:
                    season='S' if q['series'].startswith('May') else 'W'
                    ref=f"9618/{q['component']}/{season}/{q['year']%100} Q{part['part']}"
                    assert int(reviewed[ref][0])==part['marks'],ref
                    first.setdefault(ref,(n,ids.index(qid.lower())))
                    marks[ref]=part['marks']
                    totals['placements']+=1
                totals['groups']+=1
    assert required==taught==practised,(required-taught,required-practised)
    assert len(first)==66 and sum(marks.values())==209
    for ref,(points,ms,anchors,credits) in criteria.items():
        assert [points,ms]==[reviewed[ref][0],reviewed[ref][2]] and credits.strip(),ref
        for key in anchors.split():
            if ref in first:
                assert key in order and order[key]<first[ref],(ref,key)
    assert totals['lessons']==45 and totals['labs']==51 and totals['placements']==69
    assert totals['original']==1035
    migration=(OUT/'migration.tsv').read_text().splitlines()[1:]
    assert len(migration)==totals['original']
    files={path.relative_to(OUT).as_posix():Links(path.read_text()).ids for path in OUT.glob('*/index.html')}
    revisions=(OUT/'beginners.tsv').read_text().splitlines()[1:]
    assert Counter(r.split('\t')[0] for r in revisions)=={'9':35,'10':46,'11':46,'12':39}
    assert len({r.split('\t')[5] for r in revisions})==len(revisions)
    totals['reviewed']=len(revisions)
    supplements=(OUT/'supplements.tsv').read_text().splitlines()[1:]
    assert totals['supplements']==len(supplements)==783
    for row in migration+revisions+supplements:
        rel,frag=row.split('\t')[-2].split('#')
        assert frag in files[rel], (rel,frag)
    return dict(totals,sourceFiles=len(sources),unique=len(first))


def package(root,teacher):
    name='teacher' if teacher else 'student'
    archive=DIST/('AS9618-Paper2-'+name+'-preview.zip')
    records=checksums(root)
    # Retain original illustrations in the authoring tree. Ship only teaching media in use.
    for n in CHAPTERS:
        directory=root/(f'section-{n}' if n!=93 else 'lesson-093')
        pages=''.join((directory/file).read_text() for file in ('index.html','checks.html'))
        for media in (directory/'media').glob('*'):
            if media.name not in pages:
                records.pop(media.relative_to(root).as_posix(),None)
    if not teacher:
        records={k:v for k,v in records.items() if not k.startswith('teacher/') and
                 k not in ('review.html','verification.html','pages.tsv','migration.tsv','beginners.tsv','supplements.tsv')}
    with ZipFile(archive,'w') as z:
        for k in sorted(records):
            z.writestr(ZipInfo(k),(root/k).read_bytes(),compress_type=ZIP_DEFLATED)
        z.writestr(ZipInfo('manifest.json'),json.dumps(records,indent=2),compress_type=ZIP_DEFLATED)
    digest=sha256(archive.read_bytes()).hexdigest()
    archive.with_suffix('.zip.sha256').write_text(digest+'  '+archive.name+'\n')
    with TemporaryDirectory(prefix='paper2-zip-') as tmp:
        unpacked=Path(tmp).resolve()
        with ZipFile(archive) as z:
            assert z.testzip() is None
            z.extractall(unpacked)
        hashes=checksums(unpacked)
        hashes.pop('manifest.json')
        assert read(unpacked/'manifest.json')==hashes==records
        links(unpacked,teacher)
        if '--all' in sys.argv:
            run(['node','paper2/smoke.mjs',str(unpacked),name])
    print(archive.name,len(records),digest)


def check_browser():
    run(['node','paper2/browser.mjs'])
    run(['node','paper2/teacher/verify.mjs'])
    result=read(QA/'report.json')
    assert not result['failures']
    for r in result['report']:
        assert not any(r[t] for t in ('wrong','invalid','wide','hidden','cuts','summaries')),r['n']
    assert len(result['report'])==10
    steps=sum(r['steps'] for r in result['report'] if r['width']==1280)
    routes=sum(r['routes'] for r in result['report'] if r['width']==1280)
    counts=[sum(len(r['long']) for r in result['report'] if r['width']==w) for w in [1280,390]]
    import fitz
    sheets=0
    expected=read(QA/'teacher/print-counts.json')
    assert len(expected)==7
    for name,segments in expected.items():
        with fitz.open(QA/'teacher'/(name+'.pdf')) as pdf:
            for i,page in enumerate(pdf):
                body=page.get_text()
                assert len(body.strip())>20,(name,i,'blank sheet')
                assert abs(page.rect.width-595)<2 and abs(page.rect.height-842)<2
                if i<segments:
                    assert '英文第' in body and '复习衔接' in body,(name,i,'split teaching segment')
                for x,y,right,bottom,*_ in page.get_text('words'):
                    assert 0<=x<=right<=page.rect.width+1 and 0<=y<=bottom<=page.rect.height+1,(name,i)
                sheets+=1
    return steps,routes,counts,sheets


def log(values):
    source=(OUT/'review.html').read_text()
    report=source.split('<body class="hub">')[0].replace('Paper 2 教师审阅','验收记录')
    report+='<body class="hub"><a href="review.html">返回审阅总览</a><h1>Paper 2 预览验收记录</h1>'
    for title,body in values:
        report+=f'<h2>{title}</h2><p>{body}</p>'
    report+='<h2>尚待验证</h2><p>学生独立作答表现需由课堂试教判断。正式替换和正式发布包复验留到联合审核通过后进行。本预览不删除旧材料。</p></body></html>'
    (OUT/'verification.html').write_text(report)


if __name__=='__main__':
    if not __debug__:
        raise RuntimeError('Run without -O to enable assertions')
    run(['node','paper2/build.mjs'])
    count=rebuild()
    stats=verify_evidence()
    references,bookmarks,aliases=links(OUT)
    print(count,stats,references,bookmarks,aliases,flush=True)
    checks=[
        ('独立构建',f'排除旧版网页和渲染器，在临时目录只保留新版制作源、三份共用考纲和真题登记以及教师站公共样式。生成的 {count} 个文件与预览逐字节一致。'),
        ('初学者逐页审查',f'第 9–12 章原 {stats["reviewed"]} 页主线与本轮 {stats["supplements"]} 页补充材料各有审查记录。已比对整改前补充页书签序列和调整后的实际去向。检查课件入口、原书签和新页码的映射。第 093 课保留在全套回归验证中。'),
        ('逐页重排',f'已核验 {stats["original"]} 条首轮页面去向。{stats["segments"]} 个教学段共 {stats["pages"]} 页。另有 {stats["support"]} 个可选页面，包含兼容旧书签的补讲步骤和 {stats["labs"]} 个完整实验。可通过 Extras 或主线演示的 Full lab 进入实验。'),
        ('教学与题源',f'37 项考纲要求、103 个细分目标均有主线和配套练习。384 条评分记录与题卷登记对应。{stats["unique"]} 个不同的入选小问合计 209 分，逐项检查首次使用前的教学位置。已比对 {stats["sourceFiles"]} 份选用原 PDF 与 {stats["extracts"]} 处题图、评分图及插页的 SHA-256。'),
        ('入口与书签',f'检查 {references} 处本地静态链接及资源引用。原课号下 {bookmarks} 个书签、{aliases} 个早期课号入口均有有效目标。教师教案只进入教师审核包。')]
    if '--all' in sys.argv:
        if not os.getenv('AS9618_PLAYWRIGHT_MODULE'):
            raise RuntimeError('Set AS9618_PLAYWRIGHT_MODULE to run all browser suites')
        os.environ.setdefault('AS9618_PAST_PAPER_ROOT',str(EXTERNAL))
        tests=sorted(p.relative_to(ROOT).as_posix() for p in SRC.rglob('*.test.*') if p.suffix in ('.mjs','.cjs'))
        run(['node','--test',*tests])
        steps,routes,counts,sheets=check_browser()
        checks.append(('卷面核验','已对照 18 套原始 QP 与 MS 验证 384 条登记的题号、题目结束页、评分页与分值。评分提示按考法归纳，未逐字转录所有答案。'))
        checks.append(('教师打印',f'整章、整课和单段共七份 A4 校样，合计 {sheets} 页。检查纸张尺寸、文字边界、空白页和教学段分页。逐题讲评另页。'))
        checks.append(('断网 Chrome',f'1280×720 和 390×844 各检查 {steps} 个主线与备选显示状态。每种尺寸以按钮和方向键检查 {routes} 次教学段推进，答案默认收起。全部总结首屏完整，未检测到横向越界。两种尺寸分别有 {counts[0]} 和 {counts[1]} 个状态需要纵向滚动，长答案和放大原图可滚动查看。另测分场余票、数组查表、两种循环并排追踪、按表绘制状态图、断点监视、输入设备量程、流程图条件交换、阶梯收费、二维选座、整除余数、组合总量、状态切换、分支覆盖、长度前缀还原，以及 51 个实验的逐步推进、后退、复位和代表性换输入，以及教师网站、逐课和整章 A4 导出。'))
    else:
        checks.append(('验证范围','本次仅复核静态页面、源文件、登记、独立构建及离线压缩包。运行 --all 可复测 Chrome 课堂和教学模型。'))
    log(checks)
    for teacher in (False,True):
        package(OUT,teacher)
