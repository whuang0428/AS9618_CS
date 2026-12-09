import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { section6ReleaseSources } from './course-v3-section6-release-sources.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const env = { ...process.env, PYTHONDONTWRITEBYTECODE: '1' };
const python = code => execFileSync('python3', ['-c', code], { cwd: root, env, encoding: 'utf8' });
const build = () => JSON.parse(execFileSync('python3', ['scripts/build-course-release.py', '--section6'], { cwd: root, env, encoding: 'utf8' }));
let release;
before(() => { release = build(); });

test('S6 release evidence preserves reviewed geometry and rejects changed contract identities', () => {
  const contract = JSON.parse(readFileSync(resolve(root, 'scripts/course-v3-contract.json'), 'utf8'));
  const evidence = section6ReleaseSources(contract);
  assert.equal(evidence.lessons.length, 5);
  assert.equal(evidence.questions.length, 15);
  for (const question of evidence.questions) {
    assert.equal(question.extractReview.status, 'verified');
    assert.ok(question.cropSpec.qp.length && question.cropSpec.ms.length);
  }
  const changed = structuredClone(contract);
  const first = changed.lessons.find(lesson => lesson.section === 6 && lesson.pastPaperQuestions.length).pastPaperQuestions[0];
  first.qp.extracts[0].sha256 = '0'.repeat(64);
  assert.throws(() => section6ReleaseSources(changed), /S6 contract\/source mismatch/);
  const changedGeometry = structuredClone(contract);
  changedGeometry.lessons.find(lesson => lesson.section === 6 && lesson.pastPaperQuestions.length).pastPaperQuestions[0].qp.extracts[0].bbox[1]++;
  assert.throws(() => section6ReleaseSources(changedGeometry), /S6 contract\/source mismatch/);
  const missing = structuredClone(contract);
  for (const lesson of missing.lessons.filter(lesson => lesson.section === 6)) lesson.pastPaperQuestions = lesson.pastPaperQuestions.filter(question => question.id !== 'E045');
  assert.throws(() => section6ReleaseSources(missing), /preserve all current base and additional questions/);
});

test('the scoped archive is complete, deterministic and contains only resolving local links', () => {
  const result = JSON.parse(python(String.raw`
import hashlib, json, posixpath, struct, zipfile
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
archive = Path('dist/AS9618-CS-2027-2029-section-6.zip')
class Document(HTMLParser):
 def __init__(self):
  super().__init__(); self.ids=set(); self.refs=[]; self.disabled=0; self.external=0; self.classroom_links=None
 def handle_starttag(self, tag, pairs):
  attrs=dict(pairs)
  if 'id' in attrs:self.ids.add(attrs['id'])
  if tag=='span' and attrs.get('aria-disabled')=='true':self.disabled+=1
  for key in ['href','src','xlink:href']:
   if key in attrs:self.refs.append(attrs[key])
  if 'data-s6-classroom' in attrs:
   self.classroom_links=(attrs['data-prev-page'],attrs['data-next-page'])
  if tag=='a' and attrs.get('href','').startswith('https://'):self.external+=1
 handle_startendtag=handle_starttag
with zipfile.ZipFile(archive) as z:
 names=set(z.namelist())
 assert all(not name.startswith('/') and '..' not in name.split('/') for name in names)
 assert not any(name.endswith('.pdf') for name in names)
 manifest=json.loads(z.read('release-manifest.json'))
 assert manifest['scope']=='Section 6 only'
 assert {entry['path'] for entry in manifest['files']}==names-{'release-manifest.json'}
 for entry in manifest['files']:
  data=z.read(entry['path']); assert hashlib.sha256(data).hexdigest()==entry['sha256']; assert len(data)==entry['bytes']
 sources=json.loads(z.read('section-6-source-manifest.json'))
 for q in sources['questions']:
  encoded=json.dumps(q['cropSpec'],sort_keys=True,separators=(',',':')).encode()
  assert hashlib.sha256(encoded).hexdigest()==q['extractReview']['cropSpecSha256']
  for image in q['qp']['extracts']+q['ms']['extracts']+q.get('inserts',[]):
   data=z.read('web'+image['asset']); assert hashlib.sha256(data).hexdigest()==image['sha256']
   assert struct.unpack('>II',data[16:24])==(image['width'],image['height'])
 docs={}
 for name in names:
  if name.endswith('.html'):
   doc=Document();doc.feed(z.read(name).decode());docs[name]=doc
 for name,doc in docs.items():
  for ref in doc.refs:
   url=urlsplit(ref)
   if url.scheme or url.netloc:continue
   assert not url.path.startswith('/'),(name,ref)
   target=posixpath.normpath(posixpath.join(posixpath.dirname(name),unquote(url.path))) if url.path else name
   assert target in names,(name,ref,target)
   if url.fragment and target in docs:
    assert unquote(url.fragment) in docs[target].ids,(name,ref)
 for number in range(33,38):
  name=f'web/course-v3/lesson-{number:03d}/index.html'
  previous=f'../lesson-{number-1:03d}/index.html#last-material' if number>33 else ''
  following=f'../lesson-{number+1:03d}/index.html' if number<37 else ''
  assert docs[name].classroom_links==(previous,following),(name,docs[name].classroom_links)
 assert sum(doc.disabled for doc in docs.values())>0
 assert sum(doc.external for doc in docs.values())>0
 assert len(docs)==8
 print(json.dumps({'files':len(names),'html':len(docs),'questions':len(sources['questions'])}))
`));
  assert.equal(result.questions, 15);
  assert.equal(result.html, 8);
  assert.equal(result.files, release.files);
  assert.equal(build().sha256, release.sha256);
});

test('package transforms retain link text and reject dependencies escaping the public tree', () => {
  assert.equal(python(String.raw`
import importlib.util,tempfile
from pathlib import Path
spec=importlib.util.spec_from_file_location('release','scripts/build-course-release.py')
module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)
with tempfile.TemporaryDirectory() as tmp:
 module.ROOT=Path(tmp).resolve()
 web=module.ROOT/'web';(web/'chapter').mkdir(parents=True);(web/'inside').mkdir()
 source=web/'chapter/index.html';inside=web/'inside/index.html'
 source.write_text('');inside.write_text('')
 parser=module.Section6Html(source,{source,inside})
 parser.feed('<a href="../inside/#kept"><strong>Keep</strong></a><a href="../outside/"><em>Read later</em></a><a href="https://example.com/source">Source</a><svg viewBox="0 0 5 5"><path d="M0 0H5"/></svg>')
 result=''.join(parser.output)
 assert 'href="../inside/index.html#kept"' in result
 assert '<em>Read later</em></span>' in result and 'href="../outside/"' not in result
 assert '<a href="https://example.com/source">Source</a>' in result
 assert '<svg viewBox="0 0 5 5"><path d="M0 0H5"/></svg>' in result
 source.write_text('<main data-prev-page="../inside/#last-material" data-next-page="../inside/?lesson=6"></main>')
 result=module.release_bytes(source).decode()
 assert 'data-prev-page="../inside/index.html#last-material"' in result
 assert 'data-next-page="../inside/index.html?lesson=6"' in result
 try:module.local_web_reference(source,'../../../outside.png')
 except ValueError:pass
 else:raise AssertionError('Escaped public tree')
 parser=module.Section6Dependencies(source,{source})
 try:parser.feed('<img src="../../../outside.png">')
 except ValueError:pass
 else:raise AssertionError('Unsafe image dependency accepted')
 print('passed')
`).trim(), 'passed');
});
