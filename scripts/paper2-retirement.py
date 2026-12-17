#!/usr/bin/env python3
"""Prepare the Paper 2 review list. No deletion, renaming or retirement mode.

The input register comes from the snapshot before the switch, never from a
wildcard scan of the current tree. Only reports under dist/retirement/paper2
are written. --check and --list are read-only.
"""
import argparse
from collections import Counter
import csv
import hashlib
import json
from pathlib import Path
import re
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
REGISTER = ROOT / 'scripts/retired-paper2-files.tsv'
REGISTER_HASH = 'c1979c9618200663f0ba0a4ff31040c351bc47d3cc7adee40f8fb0ee5da95cbe'
EVIDENCE_HASH = '134b97cba6326fc70bd1153d1578cc7e256720f2ce714ac6aaf58fc1127b106b'
OUTPUT = ROOT / 'dist/retirement/paper2'
REASONS = {
    'chapter': '旧版章节源码 · 新版授课内容、演示与练习由 paper2 独立构建',
    'curriculum': '旧版课程数据 · 第 049–093 课已由 paper2/data 独立登记',
    'solutions': '旧版真题讲评 · 新版题解已纳入章节和综合复习',
    'renderer': '旧版共用渲染 · 正式课程及配套工具不再引入该实现',
    'old-test': '旧版专项测试 · 仅针对退役的界面或模型，保留正式验证套件',
    'runtime': '旧版网页脚本与样式 · 新版从各正式章内加载独立文件',
    'diagram': '旧版章节图示 · 未列入现行课程资源，原始版本随旧件备份',
    'infographic': '旧版编程信息图 · 原课号 099–146 的旧图，保留课号跳转入口',
    'evidence': '已迁移题源 · 第 048 课独立登记，其余题源含第十章补题归入 paper2/data',
    'provenance': '已迁移图源记录 · 原始出处及生成说明已在 paper2/data 对应章节核对',
    'question-copy': '旧题图副本 · paper2/papers 和正式课件均有 SHA-256 相同的文件',
    'media-copy': '旧配图副本 · paper2/media 已保留 SHA-256 相同的文件',
}


def digest(data):
    return hashlib.sha256(data).hexdigest()


def checked_file(path):
    if path.resolve() != path or not path.is_file():
        raise ValueError(f'文件缺失或经过符号链接 {path}')
    return path.read_bytes()


def register():
    raw = checked_file(REGISTER)
    if digest(raw) != REGISTER_HASH:
        raise ValueError('切换前清单指纹不匹配，停止生成')
    rows = list(csv.DictReader(raw.decode().splitlines(), delimiter='\t'))
    names = [row['path'] for row in rows]
    if names != sorted(set(names)):
        raise ValueError('切换前清单排序异常或含有重复路径')
    for row in rows:
        path = Path(row['path'])
        if (path.parts[0] not in ('web', 'scripts') or '..' in path.parts
                or path.as_posix() != row['path'] or path.suffix == '.html'
                or row['category'] not in REASONS):
            raise ValueError(f'清单路径或分类无效 {path}')
    return rows


def retirement_register():
    """The complete frozen exclusion list, including paths already absent."""
    return [row['path'] for row in register()]


def retirement_paths():
    """Return the intact list or an empty list after full removal. Reject drift."""
    names = []
    rows = register()
    for row in rows:
        path = ROOT / row['path']
        if not path.exists() and not path.is_symlink():
            continue
        raw = checked_file(path)
        if len(raw) != int(row['bytes']) or digest(raw) != row['sha256']:
            raise ValueError(f'与替换前字节数或 SHA-256 不符 {path}')
        names.append(row['path'])
    if names and len(names) != len(rows):
        missing = {row['path'] for row in rows} - set(names)
        raise ValueError(f'只找到部分旧件，缺失 {sorted(missing)}')
    return names


def verify_archive(rows):
    """The local pre-switch backup is never a build or teaching dependency."""
    archive = OUTPUT / 'before-switch.zip'
    checksum = archive.with_suffix('.zip.sha256')
    if not archive.exists() and not checksum.exists():
        print('本机没有切换前备份，未核查归档副本')
        return
    if checked_file(checksum).decode().split() != [digest(checked_file(archive)), archive.name]:
        raise ValueError('替换前整份备份的 SHA-256 校验失败')
    with ZipFile(archive) as backup:
        names = Counter(backup.namelist())
        for row in rows:
            name = row['path']
            if names[name] != 1 or digest(backup.read(name)) != row['sha256']:
                raise ValueError(f'归档中缺失、重复或已改变的候选文件 {name}')
    print(f'已核验备份 {archive.name} 和其中的 {len(rows)} 份原件')


def verify_replacements(rows):
    """Match source evidence and official resources without loading old lessons."""
    contract = json.loads(checked_file(ROOT / 'scripts/course-v3-contract.json'))
    active = {item['path']: item['sha256'] for item in contract['assets']}
    overlap = set(active).intersection(row['path'] for row in rows)
    if overlap:
        raise ValueError(f'候选与正式资源重叠 {sorted(overlap)}')
    for name, checksum in active.items():
        if digest(checked_file(ROOT / name)) != checksum:
            raise ValueError(f'正式资源哈希不符 {name}')

    # Compare canonical QP, MS and insert records (including the two S10 extras)
    # and image provenance. The teaching objective tags can legitimately differ.
    questions = json.loads(checked_file(ROOT / 'scripts/curriculum/review-48-sources.json'))
    media = []
    for section in (9, 10, 11, 12, 93):
        chapter = json.loads(checked_file(ROOT / f'paper2/data/s{section}.json'))
        if section != 93:
            media.append(chapter['media'])
        for lesson in chapter['lessons']:
            questions.extend(lesson['pastPaperQuestions'])
    keys = ('id', 'year', 'series', 'component', 'parts', 'marks', 'qp', 'ms', 'inserts')
    records = {}
    for item in questions:
        record = {key: item[key] for key in keys}
        if records.setdefault(item['id'], record) != record:
            raise ValueError(f'同一题源存在不同记录 {item["id"]}')
    evidence = json.dumps([records, media], sort_keys=True, separators=(',', ':')).encode()
    if digest(evidence) != EVIDENCE_HASH:
        raise ValueError('迁移的原题、评分、插页或配图来源与切换前不符')

    published = {sha for path, sha in active.items()
                 if re.match(r'web/course-v3/(section-(9|1[012])|lesson-093)/papers/', path)}
    for row in rows:
        if row['category'] in ('question-copy', 'media-copy'):
            is_paper = row['category'] == 'question-copy'
            folder = 'papers' if is_paper else 'media'
            copy = ROOT / 'paper2' / folder / Path(row['path']).name
            if digest(checked_file(copy)) != row['sha256']:
                raise ValueError(f'新版独立源副本不一致 {copy}')
            if is_paper and row['sha256'] not in published:
                raise ValueError(f'正式课件未包含题图 {copy}')


def protected_paths(excluded):
    # Identify adjacent files explicitly. New files are never added as candidates.
    for folder, reason in (
        ('web', '正式网站、共用资源、题库或独立工作台'),
        ('paper2', 'Paper 2 独立源码、教学登记、题图、实验与验证'),
        ('teacher', '独立中文教案、打印入口及审查档案'),
        ('scripts', '正式生成器、课纲、证据登记、公共模块或验证工具'),
        ('tools', '题源再生与维护工具'),
        ('docs', '历史审查与出处记录，保留原始依据'),
        ('assessments', '独立 Assessment Bank'),
        ('resources', '独立课程资源'),
    ):
        for file in (ROOT / folder).rglob('*'):
            path = file.relative_to(ROOT)
            if (not file.is_file() or path.as_posix() in excluded or file.suffix == '.pyc'
                    or any(p.startswith('.') or p in ('__pycache__', 'node_modules') for p in path.parts)):
                continue
            name = path.as_posix()
            if re.fullmatch(r'web/lesson-\d{3}/index.html', name):
                why = '兼容入口 · 保留历史课号跳转'
            elif re.fullmatch(r'web/course-v3/lesson-(?!048|093)\d{3}/index.html', name):
                why = '兼容入口 · 保留课号与章节定位'
            elif (re.fullmatch(r'web/course-v3/section-2/unit-\d{2}/index.html', name)
                  or name == 'web/course-v3/section-6/presentation.html'):
                why = '兼容入口 · 保留原单元或演示地址'
            elif (name.startswith('web/course-v3/lesson-048/')
                  or re.match(r'web/assets/past-paper-questions/e06[456]-', name)):
                why = '正式保留 · 第 048 课综合复习及 E064–E066 题图'
            elif name.startswith('web/course-v3/lesson-093/'):
                why = '正式保留 · 第 093 课综合复习及配套资源'
            elif re.match(r'web/course-v3/section-(9|1[012])/', name):
                why = '正式保留 · Paper 2 课堂页面、练习、互动演示及配套资源'
            elif name.startswith('web/assets/diagrams/stage10-infographics/'):
                why = '范围外保留 · 未确认为旧版 Paper 2 专属'
            else:
                why = '正式保留 · ' + reason
            yield name, why


def reports(rows):
    text = 'path\tsha256\tbytes\treason\n' + ''.join(
        f'{r["path"]}\t{r["sha256"]}\t{r["bytes"]}\t{REASONS[r["category"]]}\n' for r in rows)
    keep = sorted(protected_paths({row['path'] for row in rows}))
    return {
        'manifest.tsv': text.encode(),
        'manifest.tsv.sha256': f'{digest(text.encode())}  manifest.tsv\n'.encode(),
        'retained.tsv': ('path\treason\n' + ''.join(f'{p}\t{r}\n' for p, r in keep)).encode(),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group()
    group.add_argument('--check', action='store_true', help='只读复核现有清单、旧文件和正式副本')
    group.add_argument('--list', action='store_true', help='仅列出磁盘上仍存在且通过校验的候选')
    args = parser.parse_args()
    names = retirement_paths()
    if args.list:
        for name in names:
            print(name)
        return
    if not names:
        raise SystemExit('所有旧件已移除，保留原确认清单，不再生成或核验待删除清单')
    rows = register()
    verify_replacements(rows)
    if OUTPUT.resolve() != OUTPUT:
        raise ValueError('报告目录不能经过符号链接')
    verify_archive(rows)
    if not args.check:
        OUTPUT.mkdir(parents=True, exist_ok=True)
    for name, data in reports(rows).items():
        path = OUTPUT / name
        if args.check:
            if checked_file(path) != data:
                raise ValueError(f'报告与当前盘点不一致 {path}')
        elif path.is_symlink() or (path.exists() and path.stat().st_nlink > 1):
            raise ValueError(f'拒绝写入链接文件 {path}')
        else:
            path.write_bytes(data)
    print(f'待确认 {len(rows)} 个文件，{sum(int(row["bytes"]) for row in rows):,} 字节，未删除任何文件')
    for category, count in sorted(Counter(row['category'] for row in rows).items()):
        print(count, REASONS[category])
    print('SHA-256', digest(checked_file(OUTPUT / 'manifest.tsv')), OUTPUT / 'manifest.tsv')


if __name__ == '__main__':
    main()
