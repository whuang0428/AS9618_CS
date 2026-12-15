import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { section6ReleaseSources } from './course-v3-section6-release-sources.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const env = { ...process.env, PYTHONDONTWRITEBYTECODE: '1' };
const python = code => execFileSync('python3', ['-c', code], { cwd: root, env, encoding: 'utf8' });
const build = (...args) => JSON.parse(execFileSync('python3', ['scripts/build-course-release.py', ...args], { cwd: root, env, encoding: 'utf8' }));
let release, course;
before(() => { release = build('--section6'); course = build(); });

test('S6 release evidence preserves reviewed geometry and rejects changed contract identities', () => {
  const contract = JSON.parse(readFileSync(resolve(root, 'scripts/course-v3-contract.json'), 'utf8'));
  const evidence = section6ReleaseSources(contract);
  assert.equal(evidence.lessons.length, 5);
  assert.equal(evidence.questions.length, 17);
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
chapter = 'web/course-v3/section-6/'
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
 # The interactive chapter renders bookmark targets when a slide is selected.
 import subprocess
 read_slides = """const vm=require('node:vm'),fs=require('node:fs');
 const ctx=vm.createContext({window:{}});
 for (const file of ['security','integrity','review']) vm.runInContext(fs.readFileSync('web/course-v3/section-6/'+file+'.js','utf8'),ctx);
 const w=ctx.window; console.log(JSON.stringify(['opening',...[...w.S6Security,...w.S6Integrity,...w.S6Review].map(slide=>slide.id)]));"""
 docs[chapter+'index.html'].ids.update(json.loads(subprocess.check_output(['node','-e',read_slides])))
 for name,doc in docs.items():
  for ref in doc.refs:
   url=urlsplit(ref)
   if url.scheme or url.netloc:continue
   assert not url.path.startswith('/'),(name,ref)
   target=posixpath.normpath(posixpath.join(posixpath.dirname(name),unquote(url.path))) if url.path else name
   assert target in names,(name,ref,target)
   if url.fragment and target in docs:
    assert unquote(url.fragment) in docs[target].ids,(name,ref)
 assert not any('/legacy/' in name for name in names)
 assert chapter+'checks.html' in docs and chapter+'checkpoints.html' in docs and chapter+'reading.html' in docs
 for number in range(33,38):
  assert f'lesson-{number:03d}' in docs[chapter+'reading.html'].ids
  assert f'web/course-v3/lesson-{number:03d}/index.html' in docs
 assert all(f'web/lesson-{number:03d}/index.html' in docs for number in range(31,35))
 contract=json.loads(Path('scripts/course-v3-contract.json').read_text())
 teaching_files={asset['path'] for asset in contract['assets'] if asset['path'].startswith(chapter)}
 assert teaching_files <= names,teaching_files-names
 assert set(p.name for p in Path(chapter+'papers').glob('*.png'))=={name.split('/')[-1] for name in names if name.startswith(chapter+'papers/') and name.endswith('.png')}
 assert chapter+'media/records-office.png' in names and chapter+'papers/sources.json' in names
 photo_register=json.loads(Path('scripts/active-section6-images.json').read_text())
 assert len(photo_register['assets'])==10
 assert not any(n.endswith('/windows-defender-sality.jpg') for n in names)
 for photo in photo_register['assets']:
  local=chapter+'media/'+Path(photo['asset']).name
  assert local in teaching_files and local in names,local
  assert hashlib.sha256(z.read(local)).hexdigest()==photo['sha256'],local
 assert not any(name.startswith('previews/') or name.endswith('.test.mjs') for name in names)
 assert sum(doc.disabled for doc in docs.values())==0
 assert sum(doc.external for doc in docs.values())>0
 assert len(docs)==15
 with zipfile.ZipFile('dist/AS9618-CS-2027-2029-course.zip') as full:
  full_names=set(full.namelist())
  required={name for name in names if name.startswith('web/')}
  assert required<=full_names,required-full_names
  all_sources=json.loads(full.read('scripts/past-paper-source-manifest.json'))['questions']
  active_ids={q['id'] for q in sources['questions']}
  assert sources['questions']==[q for q in all_sources if q['id'] in active_ids]
  for name in teaching_files:
   assert full.read(name)==z.read(name)==Path(name).read_bytes(),name
 print(json.dumps({'files':len(names),'html':len(docs),'questions':len(sources['questions'])}))
`));
  assert.equal(result.questions, 17);
  assert.equal(result.html, 15);
  assert.equal(result.files, release.files);
  assert.equal(build('--section6').sha256, release.sha256);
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

test('extracted full-course and chapter packages work in offline Chrome', {
  skip: !process.env.AS9618_PLAYWRIGHT_MODULE && 'Set AS9618_PLAYWRIGHT_MODULE to the installed Playwright package',
}, async () => {
  const { chromium } = createRequire(import.meta.url)(process.env.AS9618_PLAYWRIGHT_MODULE);
  const browser = await chromium.launch({ channel: 'chrome' });
  const copy = mkdtempSync(resolve(tmpdir(), 'as9618-s6-release-'));
  try {
    for (const [label, archive] of [['chapter', release.archive], ['course', course.archive]]) {
      const directory = resolve(copy, label);
      execFileSync('python3', ['-m', 'zipfile', '-e', archive, directory]);
      const url = path => pathToFileURL(resolve(directory, path)).href;
      for (const viewport of [{ width: 1280, height: 720 }, { width: 390, height: 844 }]) {
        const context = await browser.newContext({ offline: true, viewport });
        const page = await context.newPage();
        const failures = [];
        page.on('pageerror', error => failures.push(error.message));
        page.on('requestfailed', request => failures.push(request.url()));
        page.on('request', request => { if (/^https?:/.test(request.url())) failures.push(request.url()); });
        await page.goto(url(label === 'chapter' ? 'index.html' : 'web/index.html'));
        if (label === 'course') await page.locator('a[href="./course-v3/index.html"]').click();
        await page.locator('a[href$="section-6/index.html"]').first().click();
        await page.locator('#stage[data-slide="opening"] .workstation img').evaluate(img => img.decode());
        await page.locator('#next').click();
        assert.equal(await page.locator('#stage').getAttribute('data-slide'), 'personal-record');
        await page.goto(url('web/course-v3/lesson-037/index.html') + '#6.2.1');
        await page.locator('#stage[data-slide="validation-verification"]').waitFor();
        await page.goto(url('web/lesson-031/index.html'));
        await page.locator('#stage[data-slide="personal-record"]').waitFor();
        await page.goto(url('web/course-v3/section-6/index.html') + '#antivirus-response');
        await page.locator('#stage a[data-photo="clamtk-eicar.webp"]').click();
        const capture = page.locator('#photo-viewer[open] [data-photo-image]');
        assert.equal(await capture.evaluate(async img => { await img.decode(); return img.naturalWidth; }), 610);
        await page.locator('[data-photo-close]').click();
        await page.goto(url('web/course-v3/section-6/index.html') + '#paper-p2check');
        for (const phase of [0, 1]) {
          await page.locator('[data-original]').click();
          const sheets = page.locator('#source[open] .sheet');
          assert.ok(await sheets.count());
          await sheets.evaluateAll(images => Promise.all(images.map(img => img.decode())));
          await page.locator('#source .close').click();
          await page.locator('[data-phase="' + (phase + 1) + '"]').click();
        }
        await page.locator('[data-phase-current="2"] .sample').waitFor();
        await page.goto(url('web/course-v3/section-6/presentation.html') + '#s6-checksum--2');
        const lab = page.locator('#activity-viewer[open][data-activity="checksum"]');
        await lab.locator('[data-s6-action="next"]').click();
        assert.match(await lab.locator('[data-s6-progress]').textContent(), /Step 2/);
        await lab.locator('[data-activity-close]').click();
        await page.locator('#contents').click();
        await page.locator('a[href="checkpoints.html#integrity"]').click();
        const check = page.frameLocator('#reader-page').locator('#integrity');
        await check.waitFor({state:'visible'});
        assert.deepEqual(failures, [], label + ' at ' + viewport.width);
        await context.close();
      }
    }
  } finally {
    await browser.close();
    rmSync(copy, { recursive: true, force: true });
  }
});
