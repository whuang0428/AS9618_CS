#!/usr/bin/env python3
"""Verify the historic Paper 1 retirement and the current formal resources.

The historic snapshot lists the original paths and their SHA-256 digests.
Only the replacement copies are read now.  Building or testing an isolated
course is delegated to test-course-cleanup.py.
"""
import argparse
from collections import Counter
import csv
import hashlib
import json
from pathlib import Path
import re
import runpy
import subprocess
import sys
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
TABLE = ROOT / 'teacher/retirement.tsv'
TABLE_HASH = '0cd7691cb3fc15fa1e81f77ab8817fb060af24d774ad3a4b8d50bc6124db08bd'
CURRENT = ROOT / 'dist/retirement/paper1-current.tsv'
REVIEW = ROOT / 'teacher/deletion-review.tsv'
FOLDERS = ('web', 'scripts', 'previews', 'docs', 'tools')
OTHER = ('README.md', 'CHAPTER_AUTHORING_GUIDE.md', '.github/workflows/deploy-pages.yml')
# Resolve names from the signed inventory without changing its hashes or history.
PAPER_ARCHIVE = 'docs/practice-past-paper-review-20260915/'
MOVED_DOCUMENTS = {
    'course-v3-map.md': 'docs/课程导航-第001至093课.md',
    'assessments/assessment-bank.md': 'docs/章节测验与模拟卷-含答案.md',
    'resources/glossary.md': 'docs/学习参考/中英术语表.md',
    'resources/common-misconceptions.md': 'docs/学习参考/常见误区与纠正.md',
    'resources/cambridge-ms-conventions.md': 'docs/学习参考/剑桥评分标准解读.md',
    'resources/pseudocode-java-guide.md': 'docs/学习参考/伪代码与Java对照.md',
    PAPER_ARCHIVE + 'selection-registry.json': 'docs/真题来源/选题登记.json',
}
# The frozen inventory predates removal of these standalone review notes.
# Section 1 remains the authoring example. Keep all source and coverage records.
RETIRED_REVIEWS = {
    'docs/academic-figure-review.md',
    'docs/classroom-visual-review.md',
    'docs/section-10-classroom-preview.png',
    *(f'docs/section-{n}-classroom-review.md' for n in range(2, 13)),
    *(f'docs/section-{n}-source-review.md' for n in (2, 4, 5, 6, 7)),
}
DIRECT, MOVE, KEEP, ROUTE, OTHER_REVIEW = ORDER = ('可直接删除', '迁移后删除', '正式保留', '兼容入口', 'Paper 2 单列')
HEADER = '分类\t路径\t依据/后续动作\n'


def current_path(name):
    if name.startswith(PAPER_ARCHIVE) and name.endswith('.pdf'):
        return 'docs/真题来源/原卷插页/' + name.removeprefix(PAPER_ARCHIVE)
    return MOVED_DOCUMENTS.get(name, name)


def paths():
    for name in OTHER:
        if (ROOT / name).is_file():
            yield name
    for folder in FOLDERS:
        for file in (ROOT / folder).rglob('*'):
            rel = file.relative_to(ROOT)
            if any(p.startswith('.') or p in {'__pycache__', 'node_modules'} for p in rel.parts):
                continue
            if file.is_symlink():
                raise ValueError(f'需独立核查符号链接 {rel}')
            if file.is_file() and file.suffix != '.pyc':
                yield rel.as_posix()


def sha256(path):
    return hashlib.sha256((ROOT / path).read_bytes()).hexdigest()


def retired(path, copies, original_digest):
    if path.startswith('web/assets/past-paper-questions/'):
        name = Path(path).name
        if name in copies:
            target = f"web/course-v3/section-{copies[name]}/papers/{name}"
            if sha256(target) != original_digest:
                raise ValueError(f'正式题图与退役前核验的同字节副本不符 {target}')
            return DIRECT, f'原题图快照与 {target} 的 SHA-256 相同。保留章内副本和题源登记。'
        return MOVE, '无同名同字节章内副本。先归档原裁切、试卷身份、评分图及旧题到拆分题的对应关系。'
    if re.fullmatch(r'web/course-v3/section[1-8][^/]*\.(js|css)', path):
        return DIRECT, '已被章内实现替代的顶层脚本或样式。第 7 章补充页与后四章均有独立样式。'
    if path in ('web/course-v3/section-2/course.css', 'web/course-v3/section-2/course.js'):
        if sha256('scripts/shared/' + Path(path).name) != original_digest:
            raise ValueError('公共源与原快照不符 ' + path)
        return DIRECT, '公共源已逐字节迁入 scripts/shared，构建从该目录取用。'
    if path.endswith('windows-defender-sality.jpg'):
        return MOVE, '待归档原图及使用依据。正式版采用原创模拟记录 simulated-scan-report.svg，排除旧图。'
    if path.startswith('web/assets/vendor/pglite/') or '/workbench/' in path:
        return MOVE, '待归档历史 SQL 运行库、版本和许可。正式第 8 章使用章内 workbench 并保留 LICENSE。'
    if '/tests/' in path or path.endswith(('.test.cjs', '.test.mjs')):
        return MOVE, '待归档旧测试和历史预期。现用断言检查正式页面、题源及书签，旧运行时专属断言仅供追溯。'
    if path.startswith('docs/') or path.endswith('.md'):
        return MOVE, '待归档设计记录、原始证据和审查意见。正式审查与教学入口分开保留。'
    if path.endswith(('.json', 'LICENSE')) or 'extra-papers' in path or 'paper-selections' in path:
        return MOVE, '待归档原始数据、对应关系、授权和审查依据。正式版本使用独立登记。'
    if path.startswith('scripts/'):
        if path.endswith('journey.mjs'):
            return MOVE, '待归档旧教学顺序。书签、题号及目标由独立映射与正式课件接管。'
        if '/past-paper-teaching/' in path:
            return MOVE, '待归档旧题讲解和历史评分批注。正式课堂从章内题目提供提示、评分点与范答。'
        return MOVE, '待归档旧版源码，保留版本历史。正式构建与回归使用 active-course、现行章内文件和独立数据。'
    if '/legacy/' in path:
        return MOVE, '待归档旧课时、旧交互或原图，保留其版本和出处。现用书签由正式入口解析。'
    if path.startswith('previews/'):
        return MOVE, '待归档预览副本，保全其与正式课件的差异、图片来源及授权。正式测试读取 web 中的课件。'
    if path.startswith('web/assets/'):
        return MOVE, '待归档历史共享图库与出处。未确认每张图都有独立副本，保留可追溯的授权和修改记录。'
    raise ValueError('出现尚未核查的旧件类型 ' + path)


def active(path, assets):
    if re.fullmatch(r'web/course-v3/lesson-0(49|[5-8]\d|9[0-2])/index.html', path):
        return ROUTE, '保留 Paper 2 课号入口与章节定位。'
    if re.fullmatch(r'web/(?:lesson-\d{3}|course-v3/(?:lesson-0(?:0[1-9]|[1-3]\d|4[0-7])|section-2/unit-\d{2}))/index.html', path) or path == 'web/course-v3/section-6/presentation.html':
        return ROUTE, '保留地址和定位。覆盖旧课号、章节锚点、练习及无脚本回退。'
    if path.startswith('web/course-v3/section-7/lessons/'):
        return KEEP, '原地址下的新版阅读与打印页，保留配套样式、练习、中文提示和课堂定位。'
    if path.startswith('web/course-v3/lesson-048/') or path in ('scripts/curriculum/review-48.json', 'scripts/curriculum/review-48-sources.json'):
        return KEEP, 'Paper 1 综合复习。保留八个单元、独立练习及 E064–E066，特别是完整 E065。'
    if re.match(r'web/course-v3/section-[1-8]/', path):
        return KEEP, '正式章内文件。保留主课件、实验、题图、阅读、授权及离线资源。'
    if path in assets:
        return KEEP, '现行课程契约中的资源，保留正式路径与内容哈希。'
    if path.startswith('web/assessments/') or path == MOVED_DOCUMENTS['assessments/assessment-bank.md']:
        return KEEP, '独立题库、题图和题源。保留 12 个章测及两套模拟卷。'
    if path.startswith(('web/resources/', 'docs/学习参考/')):
        return KEEP, '课程资源与实践材料，保持独立入口及离线访问。'
    if path.startswith('web/'):
        return KEEP, '现行站点共用文件、复习课或后续课时，保护跨章使用及离线入口。'
    if path.startswith('scripts/'):
        if path == 'scripts/retired-course-files.json':
            return KEEP, '退役路径登记和同字节题图的哈希依据，不含旧教学正文。完整隔离测试据此排除旧件。'
        if path.endswith(('redirects.mjs', 'course-v2-migration.json', '-links.json', 'bookmark-fixtures.json')):
            return KEEP, '保留旧编号、别名与现行课堂目标的对应关系，验证所有书签。'
        if path.startswith('scripts/active-tests/') or path.endswith(('.test.mjs', '.test.cjs')) or 'browser' in path or '/test-' in path:
            return KEEP, '现行正式回归及其入口。仅对独立课件、来源、兼容入口和离线包执行。'
        if path.startswith(('scripts/curriculum/', 'scripts/shared/')) or '/active-' in path:
            return KEEP, '现行独立构建源、题目与考纲登记、图源、共享样式或后四章渲染逻辑。'
        return KEEP, '保留公共生成和验证工具、课程登记、题源、复习及后四章所需文件。'
    if path.startswith('previews/'):
        raise ValueError('新增预览文件需核查并登记 ' + path)
    return KEEP, '保留课程规范、正式审查记录、试卷原始证据、工具或发布配置。'


def inventory():
    data = json.loads((ROOT / 'scripts/retired-course-files.json').read_text(encoding='utf-8'))
    initial = set(data['initial'])
    digests = {**data['initial'], **data['additional']}
    if any(not re.fullmatch(r'[0-9a-f]{64}', value) for value in digests.values()):
        raise ValueError('退役核查基线的 SHA-256 格式错误。')
    excluded = set(digests)
    if len(excluded) != len(data['initial']) + len(data['additional']):
        raise ValueError('退役路径登记重复。')
    contract = json.loads((ROOT / 'scripts/course-v3-contract.json').read_text(encoding='utf-8'))
    assets = {item['path'] for item in contract['assets']}
    if assets & excluded:
        raise ValueError(f'隔离范围涉及正式资源 {sorted(assets & excluded)}')
    # The approved register is historical evidence. Missing retired files must
    # still have rows, while any reappearance in the checkout is a regression.
    remaining = sorted(p for p in excluded if (ROOT / p).exists() or (ROOT / p).is_symlink())
    if remaining:
        sys.exit(f'发现 {len(remaining)} 个已退役路径重新出现，请核对 {remaining[:5]}')
    # The P1 inventory was signed off before the new P2 chapters were installed.
    # Keep the historic table intact. Apply later retirements only to the path check.
    if not TABLE.is_file() or sha256(TABLE) != TABLE_HASH:
        sys.exit('Paper 1 历史分类表指纹不符，请对照原始归档。')
    paper2 = set(runpy.run_path(str(ROOT / 'scripts/paper2-retirement.py'))['retirement_register']())
    if paper2 & (excluded | assets):
        raise ValueError('Paper 2 单列范围涉及 Paper 1 退役清单或正式资源')
    with TABLE.open(encoding='utf-8') as source:
        old_keep = {row['路径'] for row in csv.DictReader(source, delimiter='\t')
                    if row['分类'] in (KEEP, ROUTE)}
    current = set(paths())
    required = {current_path(name) for name in old_keep - paper2 - RETIRED_REVIEWS}
    missing = required - current
    if missing:
        raise ValueError(f'Paper 1 历史保留项或兼容入口缺失 {sorted(missing)}')
    rows = {}
    for path in sorted(current | excluded):
        if any(ch in path for ch in '\r\n\t'):
            raise ValueError(f'路径不能直接表示为 TSV {path!r}')
        if path in excluded:
            category, reason = retired(path, data['paperCopies'], digests[path])
            rows[path] = category, ('原清单 · ' if path in initial else '扩展清单 · ') + reason
        elif path in paper2:
            rows[path] = OTHER_REVIEW, '仅列入 Paper 2 独立核查，不在 Paper 1 已执行清单内。'
        else:
            rows[path] = active(path, assets)
    for asset in contract['assets']:
        path = asset['path']
        if path not in rows or rows[path][0] != KEEP or sha256(path) != asset['sha256']:
            raise ValueError('正式资源缺失、分类异常或哈希已变化，请先重建并核对 ' + path)
    return rows, initial, excluded, digests


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--check', action='store_true', help='只读核对 Paper 1 历史表及正式资源（默认）')
    mode.add_argument('--write', action='store_true', help='另存当前分类到 dist/retirement/paper1-current.tsv')
    parser.add_argument('--release-status', action='store_true', help='输出未跟踪的现用网页与整课包对照表')
    parser.add_argument('--rehearse', action='store_true', help='运行完整双副本隔离、重建、打包与正式测试')
    args = parser.parse_args()
    rows, batch, excluded, digests = inventory()
    untracked = set()
    if (ROOT / '.git').exists():
        untracked = set(subprocess.check_output(['git', 'ls-files', '--others', '--exclude-standard', '--', 'web'],
                                                cwd=ROOT, text=True).splitlines())
    if args.release_status:
        if not (ROOT / '.git').exists():
            sys.exit('需在 Git 工作区中核对未跟踪文件。')
        with ZipFile(ROOT / 'dist/AS9618-CS-2027-2029-course.zip') as archive:
            published = set(archive.namelist())
        print('路径\t退役分类\t整课ZIP\t工作区SHA-256')
        for path in sorted(untracked - excluded):
            print(path, rows[path][0], '已收录' if path in published else '未收录', sha256(path), sep='\t')
        return
    text = HEADER + ''.join(f'{kind}\t{path}\t{reason}\n' for category in ORDER
                            for path, (kind, reason) in rows.items() if kind == category)
    for title, keys in [('历史与现用合计', rows), ('原清单', batch), ('已退役', excluded),
                        ('当前在盘', rows.keys() - excluded)]:
        counts = Counter(rows[p][0] for p in keys)
        print(title, len(keys), ' '.join(f'{k} {counts[k]}' for k in ORDER))
    if (ROOT / '.git').exists():
        chapters = {p for p in untracked - excluded if re.match(r'web/course-v3/section-[1-8]/', p)}
        print(f'web 未跟踪 {len(untracked)}，完整隔离范围外 {len(untracked - excluded)}，其中八章目录 {len(chapters)}')
    review = '分类\t路径\tSHA256\t依据\n' + ''.join(
        f'{kind}\t{path}\t{digests[path]}\t{reason}\n' for category in (DIRECT, MOVE)
        for path, (kind, reason) in rows.items() if kind == category)
    if not REVIEW.is_file() or REVIEW.read_bytes() != review.encode('utf-8'):
        sys.exit('已批准的退役清单与归档登记不符，停止更新。请对照原始备份。')
    if args.write:
        if CURRENT.resolve() != CURRENT:
            raise ValueError('当前分类报告路径不能经过符号链接')
        CURRENT.parent.mkdir(parents=True, exist_ok=True)
        CURRENT.write_bytes(text.encode('utf-8'))
    if args.rehearse:
        subprocess.run([sys.executable, '-B', 'scripts/test-course-cleanup.py'], cwd=ROOT, check=True)


if __name__ == '__main__':
    main()
