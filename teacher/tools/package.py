#!/usr/bin/env python3
"""Build a local-only teacher ZIP from the verified, already-built public course."""
import argparse
import hashlib
import json
from pathlib import Path, PurePosixPath
import posixpath
import runpy
import tempfile
from html.parser import HTMLParser
from urllib.parse import unquote, urlsplit
from zipfile import ZIP_DEFLATED, BadZipFile, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[2]
PREFIX = 'AS9618-CS-2027-2029-'
SOURCES = 'scripts/past-paper-source-manifest.json'
CONTRACT = 'scripts/course-v3-contract.json'
START = '''<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="refresh" content="0; url=teacher/index.html">
<title>AS 9618 教师备课室</title></head>
<body><main><h1>AS 9618 教师备课室</h1>
<p>仅供教师本机备课。请完整解压后打开。</p>
<p><a href="teacher/index.html">进入教师备课室</a></p>
<p><a href="web/course-v3/index.html">打开英文课件</a></p>
</main></body></html>
'''.encode('utf-8')


def digest(data):
    return hashlib.sha256(data).hexdigest()


def public_files(root):
    # Use the publisher's pure HTML normalizer. Do not invoke its build command.
    release = runpy.run_path(str(root / 'scripts/build-course-release.py'))
    source = root / 'dist' / (PREFIX + 'course.zip')
    if source.with_suffix('.zip.sha256').read_text(encoding='utf-8').split() != [
            release['sha256'](source), source.name]:
        raise ValueError('原课程 ZIP 与其 SHA-256 校验文件不符')
    with ZipFile(source) as archive:
        manifest = json.loads(archive.read('release-manifest.json'))
        records = {item['path']: item for item in manifest['files']}
        if (manifest['release'] != source.stem or len(records) != len(manifest['files'])
                or sorted(archive.namelist()) != sorted([*records, 'release-manifest.json'])):
            raise ValueError('原课程 ZIP 版本或文件清单异常')
        for name in records:
            if (PurePosixPath(name).is_absolute() or '\\' in name or
                    any(part in ('', '.', '..') for part in name.split('/'))):
                raise ValueError('课程 ZIP 存在不规范路径')
        files = {}
        for name, record in records.items():
            data = archive.read(name)
            if len(data) != record['bytes'] or digest(data) != record['sha256']:
                raise ValueError(f'发布清单校验失败 {name}')
            if name.startswith('web/'):
                if release['release_bytes'](root / name) != data:
                    raise ValueError(f'原课程 ZIP 与工作区不一致 {name}')
                files[name] = data

        contract = archive.read(CONTRACT)
        if (root / CONTRACT).read_bytes() != contract:
            raise ValueError('原课程 ZIP 与工作区课程契约不一致')
        course = json.loads(contract)
        for item in course['assets']:
            if digest(files[item['path']]) != item['sha256']:
                raise ValueError(f'课程契约与资源不一致 {item["path"]}')
        # This register is generated at release time. Its working-tree namesake
        # includes archived questions and is deliberately not copied.
        register = archive.read(SOURCES)
        papers = {q['id']: q for q in json.loads(register)['questions']}
        uses = [q for lesson in course['lessons'] for q in lesson['pastPaperQuestions']]
        if papers.keys() != {q['id'] for q in uses}:
            raise ValueError('正式真题登记与课时选题不一致')
        for q in uses:
            for key in ('year', 'series', 'component', 'parts', 'marks', 'qp', 'ms',
                        'inserts', 'figures', 'extractReview'):
                if papers[q['id']].get(key) != q.get(key):
                    raise ValueError(f'真题登记不符 {q["id"]} {key}')
        files['sources/past-paper-source-manifest.json'] = register
        return files, digest(contract)


class TeacherLinks(HTMLParser):
    def __init__(self, path, files):
        super().__init__()
        self.path, self.files = path, files

    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key not in ('href', 'src', 'poster') or not value:
                continue
            url = urlsplit(value)
            if url.scheme or url.netloc or not url.path:
                continue
            target = posixpath.normpath(posixpath.join(posixpath.dirname(self.path), unquote(url.path)))
            if target not in self.files:
                raise ValueError(f'{self.path} 缺少本地文件 {target}')


def collect(root):
    files, contract_hash = public_files(root)
    files['index.html'] = START
    # Local lookup tables linked from the review. No paper PDFs or test fixtures.
    for name in ('docs/knowledge-coverage.tsv', 'scripts/curriculum/coverage-review.tsv',
                 'scripts/curriculum/past-paper-review.tsv', 'scripts/curriculum/mark-scheme-review.tsv'):
        files[name] = (root / name).read_bytes()
    for path in (root / 'teacher').rglob('*'):
        name = path.relative_to(root)
        if any(part.startswith('.') or part == 'tools' for part in name.parts):
            continue
        if path.is_symlink():
            raise ValueError(f'教师包不收录符号链接 {name}')
        if path.is_file() and path.suffix in {'.html', '.css', '.js', '.md', '.tsv'}:
            files[name.as_posix()] = path.read_bytes()

    data = files['teacher/course-data.js'].decode('utf-8')
    snapshot = json.loads(data.split('window.teacherCourse = ', 1)[-1].strip().removesuffix(';'))
    if snapshot['hash'] != contract_hash:
        raise ValueError('教学快照已与当前课程契约脱节，请先核对 course-data.js')
    required = {'web/course-v3/section-8/workbench/LICENSE', 'web/course-v3/lesson-048/index.html',
                *(entry.split('#')[0] for entry in snapshot['entries'])}
    for name in sorted(required - files.keys()):
        raise ValueError(f'缺少课程入口或许可 {name}')
    for name in files:
        if name == 'index.html' or (name.startswith('teacher/') and name.endswith('.html')):
            parser = TeacherLinks(name, files)
            parser.feed(files[name].decode('utf-8'))
            parser.close()
    return files


def write_zip(path, files):
    with ZipFile(path, 'w') as bundle:
        for name, content in sorted(files.items()):
            info = ZipInfo(name, date_time=(2026, 9, 1, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o644 << 16
            bundle.writestr(info, content, compress_type=ZIP_DEFLATED, compresslevel=9)
    with ZipFile(path) as bundle:
        if bundle.namelist() != sorted(files) or bundle.testzip() is not None:
            raise ValueError('教师包文件清单或 CRC 自检失败')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='只在临时目录试打包，不写 dist')
    args = parser.parse_args()
    files = collect(ROOT)
    target = ROOT / 'dist' / (PREFIX + 'teacher.zip')
    with tempfile.TemporaryDirectory(dir=None if args.check else target.parent) as temp:
        archive = Path(temp) / target.name
        write_zip(archive, files)
        report = {'archive': 'temporary' if args.check else str(target),
                  'sha256': digest(archive.read_bytes()), 'files': len(files),
                  'teacher': sum(name.startswith('teacher/') for name in files),
                  'web': sum(name.startswith('web/') for name in files),
                  'bytes': archive.stat().st_size}
        if not args.check:
            archive.replace(target)
            target.with_suffix('.zip.sha256').write_text(
                f'{report["sha256"]}  {target.name}\n', encoding='utf-8')
        print(json.dumps(report, indent=2))


if __name__ == '__main__':
    try:
        main()
    except (ValueError, OSError, KeyError, BadZipFile) as exc:
        raise SystemExit(f'教师包构建中断 · {exc}') from None
