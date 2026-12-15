"""Verify the retirement archive. Creation requires the complete reviewed originals."""
import csv
import hashlib
import io
import json
from pathlib import Path, PurePosixPath
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[2]
TABLE = 'teacher/deletion-review.tsv'


def digest(data):
    return hashlib.sha256(data).hexdigest()


def register():
    table = (ROOT / TABLE).read_bytes()
    rows = list(csv.DictReader(io.StringIO(table.decode('utf-8-sig')), delimiter='\t'))
    paths = {row['路径']: row['SHA256'] for row in rows}
    snapshot = json.loads((ROOT / 'scripts/retired-course-files.json').read_bytes())
    if len(rows) != len(paths) or paths != {**snapshot['initial'], **snapshot['additional']}:
        raise ValueError('清单路径或指纹与退役登记不符')
    return table, paths


def check_originals(paths):
    for name in paths:
        path = ROOT / name
        if (PurePosixPath(name).is_absolute() or '..' in path.parts or '\\' in name or
                path.resolve() != path or not path.is_file() or digest(path.read_bytes()) != paths[name]):
            raise ValueError('原件缺失或已改变，需重新审核 ' + name)


def main():
    table, entries = register()
    dest = ROOT / 'dist' / 'retirement' / ('originals-' + digest(table)[:12] + '.zip')
    expected = {**entries, TABLE: digest(table)}
    checksum_file = dest.with_suffix('.zip.sha256')
    creating = not dest.exists()
    if creating:
        check_originals(entries)
        dest.parent.mkdir(parents=True, exist_ok=True)
        with ZipFile(dest, 'x', compression=ZIP_DEFLATED) as backup:
            for name in sorted(expected):
                file = ROOT / name
                info = ZipInfo.from_file(file, name)
                info.date_time = (2026, 12, 14, 0, 0, 0)
                backup.writestr(info, file.read_bytes(), compress_type=ZIP_DEFLATED)
    with ZipFile(dest) as backup:
        if sorted(backup.namelist()) != sorted(expected):
            raise ValueError('归档文件与清单不符')
        for name, sha in expected.items():
            if digest(backup.read(name)) != sha:
                raise ValueError('归档校验失败 ' + name)
    with dest.open('rb') as stream:
        checksum = hashlib.file_digest(stream, 'sha256').hexdigest()
    if creating and not checksum_file.exists():
        checksum_file.write_text(f'{checksum}  {dest.name}\n', encoding='utf-8')
    elif not checksum_file.is_file() or checksum_file.read_text(encoding='utf-8').split() != [checksum, dest.name]:
        raise ValueError('归档 SHA-256 与保留的指纹不符')
    print(f'{len(entries)} original files and table verified in {dest}')
    print(checksum)


if __name__ == '__main__':
    main()
