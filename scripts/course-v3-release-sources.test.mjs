import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import test from 'node:test';
import { courseV3Lessons } from './active-course.mjs';
import { publishedPaperAsset } from './course-v3-published-paper-asset.mjs';
import { courseReleaseSources } from './course-v3-release-sources.mjs';
import { readReleaseJson } from './course-v3-release-source-validation.mjs';

const contract = readReleaseJson('./course-v3-contract.json');

test('the packaged contract lists assets in one canonical path order', () => {
  const paths = contract.assets.map(asset => asset.path);
  assert.deepEqual(paths, paths.toSorted());
});

test('the whole-course source manifest tracks the active questions and their reviewed geometry', () => {
  const activeIds = new Set(contract.lessons.flatMap(lesson => lesson.pastPaperQuestions.map(question => question.id)));
  const sources = courseReleaseSources(contract).questions;
  assert.deepEqual(new Set(sources.map(source => source.id)), activeIds);
  const chapter1Transfers = sources.filter(source => /^X0[1-8]$/.test(source.id));
  assert.equal(chapter1Transfers.length, 8);
  const extracts = chapter1Transfers.flatMap(source => [...source.qp.extracts, ...source.ms.extracts]);
  assert.equal(extracts.length, 22);
  const assetPaths = new Set(contract.assets.map(asset => asset.path));
  for (const extract of extracts) assert.ok(assetPaths.has('web' + extract.asset), extract.asset);
  const paperPath = '/course-v3/section-2/papers/';
  const section2 = sources.filter(source => source.qp.extracts.some(extract => extract.asset.startsWith(paperPath)));
  assert.equal(section2.length, 24);
  assert.equal(section2.reduce((sum, source) => sum + source.marks, 0), 94);
  const section2Extracts = section2.flatMap(source => [...source.qp.extracts, ...source.ms.extracts]);
  assert.equal(section2Extracts.length, 67);
  const localPapers = readdirSync(new URL('../web' + paperPath, import.meta.url)).filter(name => name.endsWith('.png'));
  assert.deepEqual(new Set(section2Extracts.map(extract => extract.asset)), new Set(localPapers.map(name => paperPath + name)));
  for (const extract of section2Extracts) assert.ok(assetPaths.has('web' + extract.asset), extract.asset);
  const hardwarePath = '/course-v3/section-3/papers/';
  const hardware = sources.filter(source => source.qp.extracts.some(extract => extract.asset.startsWith(hardwarePath)));
  assert.equal(hardware.length, 21);
  assert.equal(hardware.reduce((sum, source) => sum + source.marks, 0), 72);
  const sheets = hardware.flatMap(source => [...source.qp.extracts, ...source.ms.extracts]);
  const figures = hardware.flatMap(source => source.figures ?? []);
  assert.equal(sheets.length, 47);
  assert.equal(figures.length, 3);
  const hardwarePngs = readdirSync(new URL('../web' + hardwarePath, import.meta.url)).filter(name => name.endsWith('.png'));
  const used = [...sheets, ...figures].map(extract => extract.asset);
  assert.deepEqual(new Set(used), new Set(hardwarePngs.map(name => hardwarePath + name)));
  for (const file of used) assert.ok(assetPaths.has('web' + file), file);
  const processorPath = '/course-v3/section-4/papers/';
  const processor = sources.filter(source => source.qp.extracts.some(extract => extract.asset.startsWith(processorPath)));
  const processorIds = contract.lessons.filter(lesson => lesson.section === 4)
    .flatMap(lesson => lesson.pastPaperQuestions.map(question => question.id));
  assert.equal(processor.length, 32);
  assert.deepEqual(processor.map(source => source.id).sort(), processorIds.sort());
  assert.equal(processor.reduce((sum, source) => sum + source.marks, 0), 85);
  const qp = processor.flatMap(source => source.qp.extracts);
  const ms = processor.flatMap(source => source.ms.extracts);
  assert.equal(qp.length, 41);
  assert.equal(ms.length, 32);
  const processorPngs = readdirSync(new URL('../web' + processorPath, import.meta.url)).filter(name => name.endsWith('.png'));
  const displayed = [...qp, ...ms].map(extract => extract.asset);
  assert.deepEqual(new Set(displayed), new Set(processorPngs.map(name => processorPath + name)));
  for (const file of displayed) assert.ok(assetPaths.has('web' + file), file);
  assert.equal(processor.find(source => source.id === 'E035').lesson, 25);
  assert.equal(processor.find(source => source.id === 'E4P10').cropSpec.qp[1].length, 5);
  const softwarePath = '/course-v3/section-5/papers/';
  const software = sources.filter(source => source.qp.extracts.some(extract => extract.asset.startsWith(softwarePath)));
  const softwareIds = contract.lessons.filter(lesson => lesson.section === 5)
    .flatMap(lesson => lesson.pastPaperQuestions.map(question => question.id));
  assert.equal(software.length, 14);
  assert.deepEqual(software.map(source => source.id).sort(), softwareIds.sort());
  assert.equal(software.reduce((sum, source) => sum + source.marks, 0), 47);
  const softwareQp = software.flatMap(source => source.qp.extracts);
  const softwareMs = software.flatMap(source => source.ms.extracts);
  assert.equal(softwareQp.length, 23);
  assert.equal(softwareMs.length, 14);
  const softwareFiles = [...softwareQp, ...softwareMs].map(extract => extract.asset);
  const softwarePngs = readdirSync(new URL('../web' + softwarePath, import.meta.url)).filter(name => name.endsWith('.png'));
  assert.deepEqual(new Set(softwareFiles), new Set(softwarePngs.map(name => softwarePath + name)));
  for (const file of softwareFiles) assert.ok(assetPaths.has('web' + file), file);
  assert.equal(software.find(source => source.id === 'S5R4').qp.filename, '9618_w23_qp_23.pdf');
  assert.equal(software.find(source => source.id === 'S5R1').cropSpec.qp[2].length, 5);
  assert.ok(!sources.some(source => ['E041', 'E042', 'E5D02'].includes(source.id)));
  const integrityPath = '/course-v3/section-6/papers/';
  const section6 = sources.filter(source => source.qp.extracts.some(extract => extract.asset.startsWith(integrityPath)));
  assert.equal(section6.length, 17);
  assert.equal(section6.reduce((marks, question) => marks + question.marks, 0), 55);
  const questionFiles = section6.flatMap(source => [...source.qp.extracts, ...source.ms.extracts]).map(extract => extract.asset);
  const localFiles = readdirSync(new URL('../web' + integrityPath, import.meta.url)).filter(name => name.endsWith('.png'));
  assert.equal(questionFiles.length, 46);
  assert.deepEqual(new Set(questionFiles), new Set(localFiles.map(name => integrityPath + name)));
  for (const file of questionFiles) assert.ok(assetPaths.has('web' + file), file);
  for (const id of ['P2DATE', 'P2CHECK']) assert.equal(section6.find(q => q.id === id).cropSpec.qp[0].length, 5);
  assert.equal(sources.find(source => source.id === 'E079L').cropSpec.qp[0].length, 5);
  assert.ok(!sources.some(source => ['E054', 'E7D03', 'E061'].includes(source.id)));
});

test('Section 7 packages the reviewed splits and additional selections from its own paper directory', () => {
  const path = '/course-v3/section-7/papers/';
  const sources = courseReleaseSources(contract).questions.filter(source => source.qp.extracts[0].asset.startsWith(path));
  const ids = contract.lessons.filter(lesson => lesson.section === 7)
    .flatMap(lesson => lesson.pastPaperQuestions.map(question => question.id));
  assert.deepEqual(sources.map(source => source.id).sort(), ids.sort());
  assert.equal(sources.length, 17);
  assert.equal(sources.flatMap(source => source.parts).length, 19);
  assert.equal(sources.reduce((marks, question) => marks + question.marks, 0), 55);
  assert.equal(sources.find(source => source.id === 'E054A').parentId, 'E054');
  assert.equal(sources.find(source => source.id === 'E054A').qp.filename, '9618_w24_qp_12.pdf');
  assert.equal(sources.find(source => source.id === 'E7D03C').parentId, 'E7D03');
  const qp = sources.flatMap(source => source.qp.extracts);
  const ms = sources.flatMap(source => source.ms.extracts);
  assert.equal(qp.length, 24);
  assert.equal(ms.length, 17);
  const files = [...qp, ...ms].map(extract => extract.asset);
  const local = readdirSync(new URL('../web' + path, import.meta.url)).filter(name => name.endsWith('.png'));
  assert.deepEqual(new Set(files), new Set(local.map(name => path + name)));
  const assets = new Set(contract.assets.map(asset => asset.path));
  for (const file of [...files, path + 'sources.json']) assert.ok(assets.has('web' + file), file);
  for (const id of ['NOBODY', 'FREE', 'COMM', 'TYPES', 'PLATE', 'VOICE', 'GAMES']) {
    const { cropSpec } = sources.find(source => source.id === id);
    for (const region of [...cropSpec.qp, ...cropSpec.ms]) assert.equal(region.length, 5);
  }
});

test('Section 8 keeps three checkpoints, their extensions and the separate full review question', () => {
  const path = '/course-v3/section-8/papers/';
  const sources = courseReleaseSources(contract).questions;
  const papers = sources.filter(source => source.qp.extracts[0].asset.startsWith(path));
  const checkpoints = {
    43: ['E056','E8D01','E065A','E058','E8N01','E057','E8D02'],
    44: ['E8N02','E059','E060','E065D'],
    47: ['E061B','E061C','E065C','E062','E063','E8N03','E8N04','E065B','E8N05'],
  };
  const lessons = contract.lessons.filter(lesson => lesson.section === 8);
  assert.equal(lessons.length, 6);
  const goals = lessons.flatMap(lesson => lesson.objectives.map(goal => goal.id));
  assert.equal(new Set(goals).size, 40);
  assert.deepEqual(goals.filter((id, i) => goals.indexOf(id) !== i), ['S8.08.A01', 'S8.08.A02']);
  const assets = new Set(contract.assets.map(asset => asset.path));
  for (const lesson of lessons) {
    const ids = checkpoints[lesson.sequenceIndex] ?? [];
    const live = courseV3Lessons.find(item => item.sequenceIndex === lesson.sequenceIndex);
    assert.deepEqual(live.pastPaperQuestions.map(question => question.id), ids);
    assert.deepEqual(lesson.pastPaperQuestions.map(question => question.id), ids);
    assert.deepEqual(lesson.pastPaperSlides.map(slide => slide.sourceId), ids);
    for (const id of ids) assert.equal(papers.find(paper => paper.id === id).lesson, lesson.sequenceIndex);
  }
  assert.equal(papers.length, 20);
  assert.equal(papers.reduce((marks, paper) => marks + paper.marks, 0), 68);
  const main = papers.filter(paper => !['E057','E8D02','E065B','E8N05'].includes(paper.id));
  assert.deepEqual([43, 44, 47].map(n => main.filter(paper => paper.lesson === n)
    .reduce((sum, paper) => sum + paper.marks, 0)), [14, 14, 23]);
  for (const paper of papers) {
    if (/^E06[15][A-D]$/.test(paper.id)) assert.equal(paper.parentId, paper.id.slice(0, 4));
    for (const region of [...paper.cropSpec.qp, ...paper.cropSpec.ms]) assert.equal(region.length, 3);
  }
  assert.equal(sources.find(question => question.id === 'E065').lesson, 48);
  assert.equal(sources.find(question => question.id === 'E065').marks, 16);
  assert.equal(publishedPaperAsset(8, 'E061', '/assets/past-paper-questions/e061-qp-1.png'), null);
  assert.equal(publishedPaperAsset(8, 'E056', '/assets/past-paper-questions/e056-qp-1.png'), path + 'e056-qp-1.png');
  const files = papers.flatMap(paper => [...paper.qp.extracts, ...paper.ms.extracts]).map(clip => clip.asset);
  const local = readdirSync(new URL('../web' + path, import.meta.url)).filter(name => name.endsWith('.png'));
  assert.equal(files.length, 58);
  assert.deepEqual(new Set(files), new Set(local.map(name => path + name)));
  for (const file of [...files, path + 'sources.json']) assert.ok(assets.has('web' + file), file);
});

test('Paper 2 and review 093 publish all reviewed pages and inserts once across the 45 lessons', () => {
  const lessons = contract.lessons.filter(lesson => lesson.sequenceIndex >= 49);
  const placements = lessons.flatMap(lesson => lesson.pastPaperQuestions);
  const ids = new Set(placements.map(question => question.id));
  assert.equal(lessons.length, 45);
  assert.equal(placements.length, 46);
  assert.equal(ids.size, 45);
  const shared = lessons.filter(lesson => lesson.pastPaperQuestions.some(q => q.id === 'E086'));
  assert.deepEqual(shared.map(lesson => lesson.sequenceIndex), [53, 72]);
  assert.deepEqual(lessons.at(-1).pastPaperQuestions.map(q => q.id), ['E108', 'E109']);
  const sources = courseReleaseSources(contract).questions.filter(source => ids.has(source.id));
  assert.equal(sources.length, ids.size);
  assert.equal(sources.reduce((n, q) => n + q.marks, 0), 221);
  assert.deepEqual(sources.find(q => q.id === 'E086').lessonPlacements, [53, 72]);
  for (const [id, previous, current] of [['E077',60,62], ['E083',69,70], ['E092',78,79], ['E096',82,81]]) {
    const source = sources.find(q => q.id === id);
    assert.equal(source.originalLesson, previous, id);
    assert.equal(source.lesson, current, id);
  }
  for (const id of ['E079L', 'E079B']) {
    const { cropSpec } = sources.find(q => q.id === id);
    for (const region of [...cropSpec.qp, ...cropSpec.ms]) assert.equal(region.length, 5);
  }
  const qp = sources.flatMap(q => q.qp.extracts);
  const ms = sources.flatMap(q => q.ms.extracts);
  const inserts = sources.flatMap(q => q.inserts ?? []);
  assert.deepEqual([qp.length, ms.length, inserts.length], [71, 49, 18]);
  const files = new Set([...qp, ...ms, ...inserts].map(clip => 'web' + clip.asset));
  assert.equal(files.size, 138);
  const bundled = contract.assets.map(asset => asset.path)
    .filter(path => /^web\/course-v3\/(?:section-(?:9|1[0-2])|lesson-093)\/papers\//.test(path));
  assert.deepEqual(new Set(bundled), files);
  for (const lesson of lessons) for (const q of lesson.pastPaperQuestions) {
    const section = lesson.sequenceIndex === 93 ? 93 : lesson.section;
    for (const clip of [...q.qp.extracts, ...q.ms.extracts, ...(q.inserts ?? [])]) {
      assert.equal(clip.asset, publishedPaperAsset(section, q.id, clip.asset));
    }
  }
});

test('the whole-course manifest rejects missing or altered active sources', () => {
  const missing = structuredClone(contract);
  const lesson = missing.lessons.find(lesson => lesson.pastPaperQuestions.some(question => question.id === 'E6S05'));
  lesson.pastPaperQuestions = lesson.pastPaperQuestions.filter(question => question.id !== 'E6S05');
  assert.throws(() => courseReleaseSources(missing), /Missing: E6S05/);

  const changed = structuredClone(contract);
  const question = changed.lessons.flatMap(lesson => lesson.pastPaperQuestions).find(question => question.id === 'E079L');
  question.qp.extracts[0].bbox[2]++;
  assert.throws(() => courseReleaseSources(changed), /Course contract\/source mismatch: E079L qp/);

  const changedFigure = structuredClone(contract);
  const drawing = changedFigure.lessons.flatMap(lesson => lesson.pastPaperQuestions).find(question => question.id === 'E028');
  drawing.figures[0].bbox[0]++;
  assert.throws(() => courseReleaseSources(changedFigure), /Course contract\/source mismatch: E028 figures/);

  const changedProcessor = structuredClone(contract);
  const processor = changedProcessor.lessons.flatMap(lesson => lesson.pastPaperQuestions).find(q => q.id === 'E4P11');
  processor.qp.extracts[1].bbox[0]++;
  assert.throws(() => courseReleaseSources(changedProcessor), /Course contract\/source mismatch: E4P11 qp/);

  const changedSoftware = structuredClone(contract);
  const software = changedSoftware.lessons.flatMap(lesson => lesson.pastPaperQuestions).find(q => q.id === 'S5R3');
  software.ms.extracts[0].bbox[2]++;
  assert.throws(() => courseReleaseSources(changedSoftware), /Course contract\/source mismatch: S5R3 ms/);

  const changedEthics = structuredClone(contract);
  const ethics = changedEthics.lessons.flatMap(lesson => lesson.pastPaperQuestions).find(q => q.id === 'VOICE');
  ethics.qp.extracts[1].bbox[1]++;
  assert.throws(() => courseReleaseSources(changedEthics), /Course contract\/source mismatch: VOICE qp/);

  const changedDatabase = structuredClone(contract);
  const database = changedDatabase.lessons.flatMap(lesson => lesson.pastPaperQuestions).find(q => q.id === 'E8N04');
  database.qp.extracts[2].bbox[1]++;
  assert.throws(() => courseReleaseSources(changedDatabase), /Course contract\/source mismatch: E8N04 qp/);

  const changedReview = structuredClone(contract);
  const review = changedReview.lessons.at(-1).pastPaperQuestions.find(q => q.id === 'E109');
  review.inserts[0].bbox[1]++;
  assert.throws(() => courseReleaseSources(changedReview), /Course contract\/source mismatch: E109 inserts/);

  const changedReuse = structuredClone(contract);
  const related = changedReuse.lessons.find(lesson => lesson.sequenceIndex === 53);
  const reuse = related.pastPaperQuestions.find(q => q.id === 'E086');
  reuse.qp.extracts[0].asset = reuse.qp.extracts[0].asset.replace('section-11', 'section-9');
  assert.throws(() => courseReleaseSources(changedReuse), /Course contract\/source mismatch: E086 qp/);
  related.pastPaperQuestions = related.pastPaperQuestions.filter(q => q.id !== 'E086');
  assert.throws(() => courseReleaseSources(changedReuse), /lesson 53 question selection/);
});
