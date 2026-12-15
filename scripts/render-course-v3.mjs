import { coverageTable } from './active-coverage.mjs';
import { renderPastPaperQuestions, minuteRange } from './course-v3-past-paper-render.mjs';
import { renderPracticalLabs } from "./course-v3-practical-labs.mjs";
const section7Only = process.argv.includes("--section7");
const section6Only = process.argv.includes("--section6");
const section5Only = process.argv.includes("--section5");
const section4Only = process.argv.includes("--section4");
const section3Only = process.argv.includes("--section3");
if (!section7Only && !section6Only && !section5Only && !section4Only && !section3Only && !process.argv.includes("--section2") && !process.argv.includes("--section1") && !process.argv.includes("--section8") && !process.argv.includes("--section9") && !process.argv.includes("--section10") && !process.argv.includes("--section11") && !process.argv.includes("--section12")) await import("./generate-resource-hub.mjs");
import { mechanismDiagramFiles } from "./course-v3-mechanism-diagrams.mjs";
import { imageDimensions } from "./image-dimensions.mjs";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

import { courseV3Lessons, courseV3Meta, sectionMeta, unitMaterials } from "./active-course.mjs";
import illustrations from "./curriculum/illustrations.json" with {type:"json"};
import { renderChecks } from './active-checks.mjs';
import { renderSection7Reading } from "./active-reading7.mjs";
import { officialAsMapping } from "./syllabus-official-as-mapping.mjs";
import { section3DeckAssets } from "./course-v3-section3-deck-contract.mjs";
import { renderSection3LessonRedirect, renderSection3LegacyRedirect } from "./course-v3-section3-redirects.mjs";
import { section2DeckAssets } from "./course-v3-section2-deck-contract.mjs";
import { renderSection2LessonRedirect, renderSection2UnitRedirect, renderSection2LegacyRedirect } from "./course-v3-section2-redirects.mjs";
import { section2DeckPapers } from "./course-v3-section2-deck-papers.mjs";
import { section1DeckPapers } from "./course-v3-section1-deck-papers.mjs";
import { renderSection1LessonRedirect } from "./course-v3-section1-redirects.mjs";
import { section4Assessment, section4MockQuestion } from './active-assessment4.mjs';
import { section4DeckAssets } from "./course-v3-section4-deck-contract.mjs";
import { renderSection4LessonRedirect, renderSection4LegacyRedirect } from "./course-v3-section4-redirects.mjs";
import { section5DeckAssets } from "./course-v3-section5-deck-contract.mjs";
import { renderSection5LessonRedirect, renderSection5LegacyRedirect } from "./course-v3-section5-redirects.mjs";
import { section11Assessments } from "./course-v3-section11-assessments.mjs";
import { section11DiagramFiles } from "./course-v3-section11-diagrams.mjs";
import { section9DiagramFiles } from "./course-v3-section9-diagrams.mjs";
import { section10DiagramFiles } from "./course-v3-section10-diagrams.mjs";
import { section12DiagramFiles } from "./course-v3-section12-diagrams.mjs";
import { section12ClassroomFigures } from "./course-v3-section12-classroom-figures.mjs";
import { section12Assessment, section12MockQuestions } from "./course-v3-section12-assessments.mjs";
import { section10Assessments } from "./course-v3-section10-content.mjs";
import { section6DeckAssets } from "./course-v3-section6-deck-contract.mjs";
import { renderSection6Reading } from './course-v3-section6-reading.mjs';
import { renderSection6LessonRedirect, renderSection6LegacyRedirect, renderSection6PresentationRedirect } from "./course-v3-section6-redirects.mjs";
import { section7DeckAssets } from "./course-v3-section7-deck-contract.mjs";
import { renderSection7LessonRedirect, renderSection7LegacyRedirect } from "./course-v3-section7-redirects.mjs";
import { section8DeckAssets } from "./course-v3-section8-deck-contract.mjs";
import { renderSection8LessonRedirect, renderSection8LegacyRedirect } from "./course-v3-section8-redirects.mjs";
import { renderSection9Classroom, renderSection9Overview, section9GroupObjectives, section9PapersForLesson } from "./course-v3-section9-classroom.mjs";
import { section9Journey, section9Sessions, section9PaperCoverageNotes } from "./course-v3-section9-journey.mjs";
// A Section 9 rebuild does not evaluate another classroom that may be in progress.
const { renderSection10Classroom, renderSection10Overview, section10GroupObjectives, section10PapersForLesson } = process.argv.includes('--section9') ? {} : await import("./course-v3-section10-classroom.mjs");
const { section10Journey = {}, section10Sessions, section10PaperCoverageNotes } = process.argv.includes('--section9') ? {} : await import("./course-v3-section10-journey.mjs");

const section11Enabled = !['--section3', '--section2', '--section1', '--section8', '--section9', '--section10', '--section12'].some(flag => process.argv.includes(flag));
const { renderSection11Classroom, renderSection11Overview, section11GroupObjectives, section11PapersForLesson } = section11Enabled ? await import("./course-v3-section11-classroom.mjs") : {};
const { section11Journey = {}, section11Sessions, section11PaperCoverageNotes } = section11Enabled ? await import("./course-v3-section11-journey.mjs") : {};

const section12Enabled = !['--section3', '--section2', '--section1', '--section8', '--section9', '--section10', '--section11'].some(flag => process.argv.includes(flag));
const { renderSection12Classroom, renderSection12Overview, section12GroupObjectives, section12PapersForLesson } = section12Enabled ? await import('./course-v3-section12-classroom.mjs') : {};
const { section12Journey = {}, section12Sessions, section12PaperCoverageNotes } = section12Enabled ? await import('./course-v3-section12-journey.mjs') : {};

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const section9PaperPool = courseV3Lessons.flatMap(lesson => lesson.pastPaperQuestions);
const section9ObjectiveText = new Map(courseV3Lessons.filter(lesson => lesson.section === 9).flatMap(lesson => lesson.objectives));
for (const lesson of courseV3Lessons.filter(lesson => lesson.section === 9)) {
  // A teaching session may revisit a foundation owned by another stable lesson route.
  const objectives = new Set([...lesson.objectives.map(([id]) => id), ...section9Journey[lesson.sequenceIndex].groups.flatMap(group => group.objectiveIds)]);
  lesson.objectives = [...objectives].map(id => {
    if (!section9ObjectiveText.has(id)) throw new Error(`Unknown Section 9 learning goal ${id}`);
    return [id, section9ObjectiveText.get(id)];
  });
  lesson.pastPaperQuestions = section9PapersForLesson(lesson, section9PaperPool);
}
const section10PaperPool = courseV3Lessons.flatMap(lesson => lesson.pastPaperQuestions);
const section10ObjectiveText = new Map(courseV3Lessons.filter(lesson => lesson.section === 10).flatMap(lesson => lesson.objectives));
if (!process.argv.includes('--section9')) for (const lesson of courseV3Lessons.filter(lesson => lesson.section === 10)) {
  const objectives = new Set([...lesson.objectives.map(([id]) => id), ...section10Journey[lesson.sequenceIndex].groups.flatMap(group => group.objectiveIds)]);
  lesson.objectives = [...objectives].map(id => {
    if (!section10ObjectiveText.has(id)) throw new Error(`Unknown Section 10 learning goal ${id}`);
    return [id, section10ObjectiveText.get(id)];
  });
  lesson.pastPaperQuestions = section10PapersForLesson(lesson, section10PaperPool);
}
const section11PaperPool = courseV3Lessons.filter(lesson => lesson.section === 11).flatMap(lesson => lesson.pastPaperQuestions);
const section11ObjectiveText = new Map(courseV3Lessons.filter(lesson => lesson.section === 11).flatMap(lesson => lesson.objectives));
if (section11Enabled) for (const lesson of courseV3Lessons.filter(lesson => lesson.section === 11)) {
  lesson.legacyPastPaperQuestions = [...lesson.pastPaperQuestions];
  const objectives = new Set([...lesson.objectives.map(([id]) => id), ...section11Journey[lesson.sequenceIndex].groups.flatMap(group => group.objectiveIds)]);
  lesson.objectives = [...objectives].map(id => {
    if (!section11ObjectiveText.has(id)) throw new Error(`Unknown Section 11 learning goal ${id}`);
    return [id, section11ObjectiveText.get(id)];
  });
  lesson.pastPaperQuestions = section11PapersForLesson(lesson, section11PaperPool);
}
const section12PaperPool = courseV3Lessons.filter(lesson => lesson.section === 12).flatMap(lesson => lesson.pastPaperQuestions);
const section12ObjectiveText = new Map(courseV3Lessons.filter(lesson => lesson.section === 12).flatMap(lesson => lesson.objectives));
if (section12Enabled) for (const lesson of courseV3Lessons.filter(lesson => lesson.section === 12)) {
  lesson.legacyPastPaperQuestions = [...lesson.pastPaperQuestions];
  const objectives = new Set([...lesson.objectives.map(([id]) => id), ...section12Journey[lesson.sequenceIndex].groups.flatMap(group => group.objectiveIds)]);
  lesson.objectives = [...objectives].map(id => {
    if (!section12ObjectiveText.has(id)) throw new Error(`Unknown Section 12 learning goal ${id}`);
    return [id, section12ObjectiveText.get(id)];
  });
  lesson.pastPaperQuestions = section12PapersForLesson(lesson, section12PaperPool);
}
const outRoot = join(root, "web", "course-v3");
const reviewedAssetRoot = join(root, "web");
const sourceCss = readFileSync(join(root, "scripts", "shared", "course.css"), "utf8");
const sourceJs = readFileSync(join(root, "scripts", "shared", "course.js"), "utf8") + "\n" + readFileSync(join(root, "scripts/course-v3-classroom.js"), "utf8") + "\n" + readFileSync(join(root, "scripts/course-v3-past-paper.js"), "utf8");
const legacyMigration = JSON.parse(readFileSync(join(root, "scripts", "course-v2-migration.json"), "utf8"));
const assessmentBank = JSON.parse(readFileSync(join(root, "scripts", "assessment-bank-contract.json"), "utf8"));
assessmentBank.sets = assessmentBank.sets.map(set => set.id === section4Assessment.id ? section4Assessment : set.id === section12Assessment.id ? section12Assessment : set);
for (const replacement of [section4MockQuestion, ...section10Assessments, ...section11Assessments, ...section12MockQuestions]) {
  let matches = 0;
  for (const set of assessmentBank.sets) set.questions = set.questions.map(question => {
    if (question.id !== replacement.id) return question;
    matches += 1;
    return replacement;
  });
  if (matches !== 1) throw new Error(`Expected one assessment slot for ${replacement.id}, found ${matches}`);
}

const escapeHtml = (value = "") => String(value)
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;")
  .replaceAll("'", "&#039;");
const sha256 = (path) => createHash("sha256").update(readFileSync(path)).digest("hex");
const guidedClassroomFiles = ["guided-classroom.css", "guided-classroom.js"];
const guidedClassroomVersions = Object.fromEntries(guidedClassroomFiles.map(file => [file, sha256(join(root, "scripts/shared", file)).slice(0, 16)]));
const section2Only = process.argv.includes('--section2');
const section1Only = process.argv.includes('--section1');
const section8Only = process.argv.includes('--section8');
const section9Only = process.argv.includes('--section9');
const section10Only = process.argv.includes('--section10');
const section11Only = process.argv.includes('--section11');
const section12Only = process.argv.includes('--section12');
if ([section7Only, section6Only, section5Only, section4Only, section3Only, section2Only, section1Only, section8Only, section9Only, section10Only, section11Only, section12Only].filter(Boolean).length > 1) throw new Error('Choose one scoped section per rebuild.');
const selectedSection = section7Only ? 7 : section6Only ? 6 : section5Only ? 5 : section4Only ? 4 : section3Only ? 3 : section2Only ? 2 : section1Only ? 1 : section12Only ? 12 : section11Only ? 11 : section10Only ? 10 : section9Only ? 9 : section8Only ? 8 : null;
// Section 7 also supplies licensing explanations and questions in Paper 1 review.
const includesLesson = lesson => !selectedSection || lesson.section === selectedSection || (section7Only && lesson.sequenceIndex === 48);
// A scoped rebuild preserves unrelated work in this shared generated checkout.
const writeIfChanged = (path, contents) => {
  mkdirSync(dirname(path), { recursive: true });
  if (!existsSync(path) || readFileSync(path, 'utf8') !== contents) writeFileSync(path, contents);
};
const write = (path, contents) => {
  const name = relative(root, path);
  if (section7Only && name !== 'scripts/course-v3-contract.json' && name !== 'web/course-v3/index.html' &&
      !/^web\/course-v3\/(?:(?:section-7\/lessons\/)?lesson-(?:03[89]|04[01])\/index\.html|lesson-048\/index\.html|section7[^/]*)$/.test(name) &&
      !/^web\/lesson-03[5-8]\/index\.html$/.test(name) && !name.startsWith('web/assets/course-v3/section-7/')) return;
  if (section6Only && name !== 'scripts/course-v3-contract.json' && name !== 'web/course-v3/index.html' &&
      !['web/course-v3/section-6/presentation.html','web/course-v3/section-6/reading.html'].includes(name) &&
      !/^web\/course-v3\/lesson-03[3-7]\/index\.html$/.test(name) &&
      !/^web\/lesson-03[1-4]\/index\.html$/.test(name)) return;
  if (section5Only && name !== 'scripts/course-v3-contract.json' && name !== 'web/course-v3/index.html' &&
      !/^web\/course-v3\/lesson-(?:02[89]|03[0-2])\/index\.html$/.test(name) &&
      !/^web\/lesson-(?:02[6-9]|030)\/index\.html$/.test(name)) return;
  if (section4Only && name !== 'scripts/course-v3-contract.json' && name !== 'web/course-v3/index.html' &&
      !/^web\/course-v3\/lesson-02[1-7]\/index\.html$/.test(name) &&
      !/^web\/lesson-(?:019|02[0-5])\/index\.html$/.test(name)) return;
  if (section3Only && name !== 'scripts/course-v3-contract.json' && name !== 'web/course-v3/index.html' &&
      !/^web\/course-v3\/lesson-(?:01[5-9]|020)\/index\.html$/.test(name) &&
      !/^web\/lesson-01[3-8]\/index\.html$/.test(name)) return;
  if (section2Only && name !== 'scripts/course-v3-contract.json' && name !== 'web/course-v3/index.html' &&
      !/^web\/course-v3\/(?:lesson-0(?:0[7-9]|1[0-4])|section-2\/unit-0[1-8])\/index\.html$/.test(name) &&
      !/^web\/lesson-0(?:0[7-9]|1[0-2])\/index\.html$/.test(name)) return;
  if (section1Only && name !== 'scripts/course-v3-contract.json' && name !== 'web/course-v3/index.html' && name !== 'web/course-v3/section-1/models.js' &&
      !/^web\/(?:course-v3\/)?lesson-00[1-6]\/index\.html$/.test(name)) return;
  if (section8Only && name !== 'scripts/course-v3-contract.json' && name !== 'web/course-v3/index.html' &&
      !/^web\/course-v3\/lesson-04[2-7]\/index\.html$/.test(name) &&
      !/^web\/lesson-(?:039|04[0-4])\/index\.html$/.test(name)) return;
  if (section9Only && name !== 'scripts/course-v3-contract.json' && !/^web\/course-v3\/(?:lesson-(?:049|05[0-7])\/index\.html|section-9\/index\.html|section9[^/]*|shared\/guided-classroom\.(?:css|js))$/.test(name) && !name.startsWith('web/assets/course-v3/section-9/')) return;
  if (section10Only && name !== 'scripts/course-v3-contract.json' && !/^web\/course-v3\/(?:lesson-(?:05[89]|06[0-9]|07[01])\/index\.html|section-10\/index\.html|section10[^/]*|shared\/guided-classroom\.(?:css|js))$/.test(name) && !name.startsWith('web/assets/course-v3/section-10/')) return;
  if (section11Only && name !== 'scripts/course-v3-contract.json' && !/^web\/course-v3\/(?:lesson-(?:07[2-9]|08[0-3])\/index\.html|section-11\/index\.html|section11[^/]*|shared\/guided-classroom\.(?:css|js))$/.test(name) && !name.startsWith('web/assets/course-v3/section-11/')) return;
  if (section12Only && name !== 'scripts/course-v3-contract.json' && !/^web\/course-v3\/(?:lesson-(?:08[4-9]|09[0-2])\/index\.html|section-12\/index\.html|section12[^/]*|shared\/guided-classroom\.(?:css|js))$/.test(name) && !name.startsWith('web/assets/course-v3/section-12/')) return;
  writeIfChanged(path, contents);
};
const requirementCount = (lessons) => [3, 4, 9, 10, 11, 12].includes(lessons[0]?.section)
  ? new Set(lessons.flatMap((lesson) => lesson.syllabusIds)).size
  : lessons.flatMap((lesson) => lesson.syllabusIds).length;
const objectiveBadges = (ids) => ids.map((id) => `<span class="objective-badge">${escapeHtml(id)}</span>`).join("");
const webAssetPath = (asset, section) => asset.startsWith("/") ? asset : `/assets/course-v3/section-${section}/${asset}`;
const lessonAssetSource = (asset, section) => `../../${webAssetPath(asset, section).replace(/^\//, "")}`;

function renderTable(material) {
  const rows = material.rows.length ? material.rows : [["Read the exact explanation", "This topic is taught through the adjacent definition, worked example and practice rather than an invented comparison."]];
  return `<section class="teaching-material material-table" data-material-type="table" data-objectives="${material.objectiveIds.join(" ")}">
    <h4>${escapeHtml(material.title)}</h4><div class="table-scroll" role="region" aria-label="${escapeHtml(material.title)}" tabindex="0"><table>
      <thead><tr>${material.headers.map((cell) => `<th scope="col">${escapeHtml(cell)}</th>`).join("")}</tr></thead>
      <tbody>${rows.map((row) => `<tr>${row.map((cell, index) => index === 0 ? `<th scope="row">${escapeHtml(cell)}</th>` : `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`).join("")}</tbody>
    </table></div><p class="swipe-cue" aria-hidden="true">Swipe horizontally to compare every column →</p></section>`;
}

function renderCards(material) {
  const items = material.items.length ? material.items : [["Technical explanation", "Use the adjacent default-visible explanation and complete worked example."]];
  return `<section class="teaching-material material-cards" data-material-type="cards" data-objectives="${material.objectiveIds.join(" ")}"><h4>${escapeHtml(material.title)}</h4><div class="concept-grid">${items.map(([heading, body]) => `<article><h5>${escapeHtml(heading)}</h5><p>${escapeHtml(body)}</p></article>`).join("")}</div></section>`;
}

function renderList(material) {
  const items = material.items.length ? material.items : [["Required item", "Read the adjacent core explanation."]];
  return `<section class="teaching-material material-list" data-material-type="list" data-objectives="${material.objectiveIds.join(" ")}"><h4>${escapeHtml(material.title)}</h4><ul>${items.map(([heading, body]) => `<li><strong>${escapeHtml(heading)}</strong><span>${escapeHtml(body)}</span></li>`).join("")}</ul></section>`;
}

function renderFlow(material) {
  return `<section class="teaching-material material-flow" data-material-type="flow" data-objectives="${material.objectiveIds.join(" ")}"><h4>${escapeHtml(material.title)}</h4><ol class="process-list">${material.steps.map(([heading, body]) => `<li><div><strong>${escapeHtml(heading.replace(/^\d+\s*·\s*/, ""))}</strong><span>${escapeHtml(body)}</span></div></li>`).join("")}</ol></section>`;
}

function renderAnalogy(material, section) {
  return `<figure class="teaching-material material-analogy" data-material-type="analogy" data-objectives="${material.objectiveIds.join(" ")}"><h4>${escapeHtml(material.title)}</h4><img src="${escapeHtml(lessonAssetSource(material.asset, section))}"${imageSizeAttributes(material, section)} alt="${escapeHtml(material.alt)}" loading="lazy" decoding="async"><figcaption>${escapeHtml(material.caption)}</figcaption><aside class="analogy-boundary"><strong>${escapeHtml(material.boundaryLabel ?? "Analogy boundary")}</strong><p>${escapeHtml(material.boundary)}</p></aside></figure>`;
}

function renderWorkedExample(material) {
  return `<section class="teaching-material worked-example" data-material-type="worked-example" data-objectives="${material.objectiveIds.join(" ")}"><h4>Worked example · ${escapeHtml(material.title)}</h4><ol class="worked-steps">${material.steps.map(([label, text]) => `<li><strong>${escapeHtml(label)}</strong>${text.includes("\n") ? `<pre${material.objectiveIds.some(id=>/^S(?:4|5|6|9|10|11|12)\./.test(id)) ? ` tabindex="0" aria-label="${escapeHtml(label)}"` : ""}><code>${escapeHtml(text)}</code></pre>` : `<p>${escapeHtml(text)}</p>`}</li>`).join("")}</ol></section>`;
}

function imageSizeAttributes(material, section) {
  if (material.layout !== "mechanism" && ![1, 4, 7, 8, 9, 10, 11, 12].includes(section)) return "";
  const dimensions = imageDimensions(join(reviewedAssetRoot, webAssetPath(material.asset, section).replace(/^\//, "")));
  if (!dimensions) throw new Error(`Missing intrinsic dimensions for S${section} image ${material.asset}`);
  const readableDiagram = material.asset.endsWith(".svg") && ([4, 5].includes(section) || material.asset.startsWith("/assessments/figures/") || (section === 3 && material.asset.includes("/section-3/")));
  const minimumWidth = readableDiagram ? Math.round(dimensions.width * 0.8) : section === 7 && material.asset.endsWith(".png") ? 960 : null;
  return ` width="${dimensions.width}" height="${dimensions.height}"${minimumWidth ? ` style="min-width:${minimumWidth}px"` : ""}`;
}

function renderReviewedVisual(material, section) {
  const source = escapeHtml(lessonAssetSource(material.asset, section));
  const region = ` tabindex="0" role="region" aria-label="${escapeHtml(material.title)}"`;
  const fullSize = ` <a class="diagram-full-size" href="${source}" target="_blank" rel="noopener">Open full-size diagram ↗</a>`;
  return `<figure class="teaching-material reviewed-visual${material.layout === "mechanism" ? " mechanism-visual" : ""}" data-material-type="reviewed-visual" data-objectives="${material.objectiveIds.join(" ")}"><h4>${escapeHtml(material.title)}</h4>${section === 4 ? '<p class="swipe-cue" aria-hidden="true">Swipe horizontally to follow the complete diagram →</p>' : ""}<div class="visual-scroll"${region}><img src="${source}"${imageSizeAttributes(material, section)} alt="${escapeHtml(material.alt)}" loading="lazy" decoding="async"></div><figcaption>${escapeHtml(material.caption)}${fullSize}</figcaption><details class="visual-transcript"><summary>Visual transcript</summary><ul>${material.facts.map((fact) => `<li>${escapeHtml(fact)}</li>`).join("")}</ul></details></figure>`;
}

function renderTopologyGallery(material, section) {
  return `<section class="teaching-material topology-gallery" data-material-type="topology-gallery" data-objectives="${material.objectiveIds.join(" ")}"><h4>${escapeHtml(material.title)}</h4><div class="topology-grid">${material.entries.map(([name, asset, alt, steps]) => `<article class="topology-plate${asset.endsWith(".svg") ? " topology-precise" : ""}"><h5>${escapeHtml(name)}</h5>${asset.endsWith(".svg") ? `<div class="visual-scroll" tabindex="0" role="region" aria-label="Hybrid topology diagram"><img src="${escapeHtml(lessonAssetSource(asset, section))}" alt="${escapeHtml(alt)}" loading="lazy" decoding="async"></div>` : `<img src="${escapeHtml(lessonAssetSource(asset, section))}" alt="${escapeHtml(alt)}" loading="lazy" decoding="async">`}<ol>${steps.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol></article>`).join("")}</div><aside class="precision-note"><strong>Technical reading rule</strong><p>The reviewed image establishes the link pattern. The numbered path is authoritative: count each physical segment and name every forwarding device.</p></aside></section>`;
}

function renderReservoir(material, section) {
  return `<figure class="teaching-material material-reservoir" data-material-type="reservoir" data-objectives="${material.objectiveIds.join(" ")}"><h4>${escapeHtml(material.title)}</h4><div class="reservoir-stage"><img src="${escapeHtml(lessonAssetSource(material.asset, section))}"${imageSizeAttributes(material, section)} alt="A reservoir with an inlet, stored water and an outlet, used only as an analogy for a streaming buffer." loading="lazy" decoding="async"><span class="reservoir-label label-in">arrival rate</span><span class="reservoir-label label-level">buffer level</span><span class="reservoir-label label-out">playback bit rate</span></div><figcaption>Data arriving from the network fills the buffer; playback drains it at the media bit rate.</figcaption><aside class="analogy-boundary"><strong>Critical limit</strong><p>If the long-term arrival rate is lower than the playback bit rate, any finite buffer eventually empties. A larger buffer delays the pause; it cannot repair sustained insufficient input.</p></aside></figure>`;
}

function renderAddressDemo(material) {
  const entries = [["IPv4", "32 bits · four decimal octets", material.ipv4.join("."), "Each octet represents 8 bits and is written from 0 to 255."], ["IPv6", "128 bits · eight hexadecimal groups", material.ipv6.join(":"), "Each full group represents 16 bits; hexadecimal digits compact the notation."]];
  return `<section class="teaching-material address-demo" data-material-type="address-demo" data-objectives="${material.objectiveIds.join(" ")}"><h4>${escapeHtml(material.title)}</h4><div class="address-plates">${entries.map(([label, bits, example, note]) => `<article><header><strong>${label}</strong><span>${bits}</span></header><code>${escapeHtml(example)}</code><p>${note}</p></article>`).join("")}</div></section>`;
}

function renderUrlDemo(material) {
  const parts = [["Scheme", `${material.scheme}://`], ["Domain", material.domain], ["Path", material.path], ["Query", material.query], ["Fragment", material.fragment]];
  return `<section class="teaching-material url-demo" data-material-type="url-demo" data-objectives="${material.objectiveIds.join(" ")}"><h4>${escapeHtml(material.title)}</h4><div class="url-strip" aria-label="URL split into components">${parts.map(([label, value]) => `<span><small>${label}</small><code>${escapeHtml(value)}</code></span>`).join("")}</div><p class="precision-note"><strong>DNS reads the domain:</strong> ${escapeHtml(material.domain)}. The browser, not DNS, uses the remaining URL parts.</p></section>`;
}

function renderMaterial(material, section) {
  if (material.type === "table") return renderTable(material);
  if (material.type === "cards") return renderCards(material);
  if (material.type === "list") return renderList(material);
  if (material.type === "flow") return renderFlow(material);
  if (material.type === "analogy") return renderAnalogy(material, section);
  if (material.type === "worked-example") return renderWorkedExample(material);
  if (material.type === "reviewed-visual") return renderReviewedVisual(material, section);
  if (material.type === "topology-gallery") return renderTopologyGallery(material, section);
  if (material.type === "reservoir") return renderReservoir(material, section);
  if (material.type === "address-demo") return renderAddressDemo(material);
  if (material.type === "url-demo") return renderUrlDemo(material);
  throw new Error(`Unsupported material type: ${material.type}`);
}

function renderLessonContents(lesson) {
  if (![1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].includes(lesson.section)) return "";
  return `<nav class="lesson-toc${lesson.section === 10 ? " s10-lesson-toc" : ""}" id="lesson-contents" aria-label="In this lesson"><h2>In this lesson</h2><ol>${lesson.units.map((unit, index) => `<li><a href="#unit-${index + 1}">${escapeHtml(unit.heading)}</a></li>`).join("")}</ol><p><a href="#practice">Practice questions</a> · <a href="#past-paper-questions">Past-paper questions</a> · <a href="#summary">Summary</a></p></nav>`;
}

function renderLearningRoute(lesson) {
  if ([2, 3, 4, 5, 6, 7, 8].includes(lesson.section)) {
    const link = n => { const item=courseV3Lessons[n-1]; return `<li><a href="../${item.route}/">Lesson ${String(n).padStart(3,"0")} · ${escapeHtml(item.title)}</a></li>`; };
    return `<aside class="learning-route" aria-label="Preparation and related learning"><p><strong>Before this lesson</strong></p>${lesson.prerequisiteLessons.length ? `<ul>${lesson.prerequisiteLessons.map(link).join("")}</ul>` : '<p>Start with familiar uses of shared files, printers and internet access. This lesson establishes the networking vocabulary.</p>'}${lesson.relatedLessons?.length ? `<p><strong>Related review and later applications</strong></p><p>These connections are not additional prerequisites.</p><ul>${lesson.relatedLessons.map(link).join("")}</ul>` : ''}</aside>`;
  }
  if (lesson.section === 11) {
    const link=n=>{const l=courseV3Lessons[n-1];return `<li><a href="../${l.route}/">Lesson ${String(n).padStart(3,"0")} · ${escapeHtml(l.title)}</a></li>`;};
    return `<aside class="learning-route" aria-label="Preparation and related learning"><p><strong>Before this lesson</strong></p>${lesson.prerequisiteLessons.length ? `<p>Check these foundations before continuing.</p><ul>${lesson.prerequisiteLessons.map(link).join("")}</ul>` : '<p>This lesson supplies the basic declaration and assignment rules needed for the programming learning route.</p>'}${lesson.relatedLessons?.length ? `<p><strong>Related review and later applications</strong></p><p>These links connect the topic to the wider course; they are not additional prerequisites.</p><ul>${lesson.relatedLessons.map(link).join("")}</ul>` : ''}<p><a href="../../resources/practical-labs/#learning-route">Programming learning route</a>${lesson.practicalLab ? ` · <a href="../../resources/practical-labs/#${lesson.practicalLab}">Related practical task</a>` : ''}</p></aside>`;
  }
  if (!lesson.prerequisiteLessons.length && !lesson.practicalLab) return "";
  const links = lesson.prerequisiteLessons.map(number => courseV3Lessons[number - 1]);
  if (lesson.section === 1) return `<aside class="learning-route" aria-label="Prerequisite lessons"><p><strong>Before this lesson</strong></p><p>Check these foundations before continuing.</p><ul>${links.map(item => `<li><a href="../${item.route}/">Lesson ${String(item.sequenceIndex).padStart(3, "0")} · ${escapeHtml(item.title)}</a></li>`).join("")}</ul></aside>`;
  return `<aside class="learning-route" aria-label="Preparation and practical work"><p><strong>Before this lesson</strong></p>${links.length ? `<p>Check these foundations first. You can follow these links before returning to the current syllabus section.</p><ul>${links.map(item => `<li><a href="../${item.route}/">Lesson ${String(item.sequenceIndex).padStart(3, "0")} · ${escapeHtml(item.title)}</a></li>`).join("")}</ul>` : ""}<p><a href="../../resources/practical-labs/#learning-route">Programming learning route</a>${lesson.practicalLab ? ` · <a href="../../resources/practical-labs/#${lesson.practicalLab}">Related practical task</a>` : ""}</p></aside>`;
}

function renderClassroomToolbar(lesson) {
  return `<section class="classroom-toolbar" aria-label="Lesson display" hidden><button type="button" data-classroom-toggle aria-pressed="false">Teach one unit</button><div class="unit-controls" hidden><div class="unit-selector"><label for="classroom-unit">Knowledge unit</label><select id="classroom-unit">${lesson.units.map((unit, index) => `<option value="${index}">${escapeHtml(unit.heading)}</option>`).join("")}</select><button type="button" data-unit-previous>Previous unit</button><button type="button" data-unit-next>Next unit</button></div><div class="unit-stage-controls">${[["visual-and-core", "Explanation"], ["practice", "Practice"], ["past-paper-questions", "Exam questions"], ["summary", "Lesson summary"]].map(([stage, label]) => `<button type="button" data-unit-stage="${stage}" aria-pressed="${stage === "visual-and-core"}">${label}</button>`).join("")}</div><p role="status" aria-live="polite"></p><p class="unit-empty" hidden>No separate question targets this unit here. Use its understanding check or choose another unit.</p></div></section>`;
}

function renderUnitCheckpoint(unit) {
  if (!unit.checkpoint) return "";
  return `<aside class="unit-checkpoint"><h4>Check your understanding</h4><p>${escapeHtml(unit.checkpoint.prompt)}</p><details><summary>Check your answer</summary><p>${escapeHtml(unit.checkpoint.answer)}</p></details>${unit.unitKey === "S7-REVIEW" || ["REVIEW-1-2", "REVIEW-1-3", "REVIEW-1-6", "REVIEW-2-3", "REVIEW-2-4"].includes(unit.syllabusId) ? "" : `<a class="back-to-contents" href="#lesson-contents">Back to lesson contents</a>`}</aside>`;
}

function renderCoreBlock(block, headingLevel = 5) {
  const title = block.title ? `<h${headingLevel}>${escapeHtml(block.title)}</h${headingLevel}>` : "";
  if (block.type === "paragraph") return `<div class="core-block" data-core-type="paragraph">${title}<p>${escapeHtml(block.text)}</p></div>`;
  if (block.type === "list" || block.type === "steps") {
    const tag = block.type === "steps" ? "ol" : "ul";
    return `<div class="core-block" data-core-type="${block.type}">${title}<${tag}>${block.items.map(([label, text]) => `<li><strong>${escapeHtml(label)}:</strong> ${escapeHtml(text)}</li>`).join("")}</${tag}></div>`;
  }
  if (block.type === "table") return `<div class="core-block" data-core-type="table">${title}<div class="table-scroll" role="region" aria-label="${escapeHtml(block.title)}" tabindex="0"><table${block.headers.length === 2 ? ' class="core-pair-table"' : ""}><thead><tr>${block.headers.map(cell => `<th scope="col">${escapeHtml(cell)}</th>`).join("")}</tr></thead><tbody>${block.rows.map(row => `<tr>${row.map((cell, i) => i ? `<td>${escapeHtml(cell)}</td>` : `<th scope="row">${escapeHtml(cell)}</th>`).join("")}</tr>`).join("")}</tbody></table></div><p class="swipe-cue" aria-hidden="true">Swipe horizontally to compare every column →</p></div>`;
  throw new Error(`Unsupported core block: ${block.type}`);
}

function renderUnit(unit, unitIndex, lesson) {
  const supporting = (unit.supportingMaterials ?? []).map((material) => `<div class="unit-comparison" data-role="supporting-material">${renderMaterial(material, lesson.section)}</div>`).join("");
  const supportingAfterExample = lesson.section === 1 || Boolean(unit.teachingBlocks);
  const extensions = (unit.extensions ?? []).map(extension => `<details class="unit-extension"><summary>${escapeHtml(extension.title)}</summary><p>${escapeHtml(extension.explanation)}</p>${extension.materials.map(material => renderMaterial(material, lesson.section)).join("")}</details>`).join("");
  const core = `<section class="explanation-copy core-explanation" data-role="core-explanation"><h4>Core explanation${unit.teachingBlocks ? " · Exam essentials" : ""}</h4>${unit.teachingBlocks ? `<ul>${unit.coreExplanation.map(point => `<li>${escapeHtml(point)}</li>`).join("")}</ul>` : unit.coreBlocks ? unit.coreBlocks.map(block => renderCoreBlock(block)).join("") : unit.coreExplanation.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("")}</section>`;
  const teaching = unit.teachingBlocks ? `<section class="explanation-copy teaching-explanation" data-role="detailed-explanation" aria-label="Detailed explanation">${unit.teachingBlocks.map(block => renderCoreBlock(block, 4)).join("")}</section>` : "";
  return `<article class="knowledge-unit"${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].includes(lesson.section) || ["S6-REVIEW", "S7-REVIEW"].includes(unit.unitKey) ? ` id="unit-${unitIndex + 1}"` : ""} data-unit-index="${unitIndex + 1}" data-syllabus-id="${escapeHtml(unit.syllabusId)}" data-objectives="${unit.objectiveIds.join(" ")}"><header class="unit-heading"><span class="section-number">${String(unitIndex + 1).padStart(2, "0")}</span><div><h3>${escapeHtml(unit.heading)}</h3><div class="objective-row">${objectiveBadges(unit.objectiveIds)}</div></div></header><div class="lead-visual" data-role="lead-visual"><p class="unit-stage-label">Visual overview</p>${renderMaterial(unit.leadVisual, lesson.section)}</div>${teaching || core}${supportingAfterExample ? "" : supporting}${unit.method ? `<div class="unit-method" data-role="method">${renderMaterial(unit.method, lesson.section)}</div>` : ""}${unit.workedExample ? `<div class="unit-worked-example" data-role="worked-example">${renderMaterial(unit.workedExample, lesson.section)}</div>` : ""}${supportingAfterExample ? supporting : ""}${teaching ? core : ""}${extensions}<aside class="misconception"><strong>Common misconception</strong>${unit.misconceptions.map((item) => `<p>${escapeHtml(item)}</p>`).join("")}</aside>${([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].includes(lesson.section) || unit.unitKey === "S7-REVIEW" || ["REVIEW-1-2", "REVIEW-1-3", "REVIEW-1-6", "REVIEW-2-3", "REVIEW-2-4"].includes(unit.syllabusId)) ? renderUnitCheckpoint(unit) : ""}</article>`;
}

function renderQuestionDiagram(question) {
  if (!question.diagram) return "";
  const diagramSection = Number(question.diagram.match(/\/section-(2|3|9|11|12)\//)?.[1]);
  const bankDiagram = question.diagram.startsWith("/assessments/figures/");
  const fullSize = bankDiagram || Boolean(diagramSection);
  return `<figure class="reviewed-visual question-diagram"><div class="visual-scroll" tabindex="0" role="region" aria-label="${escapeHtml(question.diagramLabel ?? "Logic circuit")}"><img src="${escapeHtml(lessonAssetSource(question.diagram, 3))}" alt="${escapeHtml(question.diagramAlt)}"${fullSize ? imageSizeAttributes({asset:question.diagram,layout:"mechanism"},diagramSection) : ""} loading="lazy"></div>${fullSize ? `<figcaption><a class="diagram-full-size" href="${escapeHtml(lessonAssetSource(question.diagram,9))}" target="_blank" rel="noopener">Open full-size ${bankDiagram || [2, 3, 12].includes(diagramSection) ? "diagram" : "flowchart"} ↗</a></figcaption>` : ""}</figure>`;
}

function renderQuestionStimulus(question) {
  return `${question.code ? `<section class="question-code"><p>${escapeHtml(question.codeCaption)}</p><pre tabindex="0" aria-label="${escapeHtml(question.codeLabel ?? "Supplied assembly program")}"><code>${escapeHtml(question.code)}</code></pre></section>` : ""}${question.table ? renderTable({ ...question.table, objectiveIds: question.objectiveIds ?? [] }) : ""}${(question.tables ?? []).map((table) => renderTable({ ...table, objectiveIds: question.objectiveIds ?? [] })).join("")}`;
}

function renderQuestionAnswerTable(question) {
  const codeLabel = question.answerCodeLabel ?? (question.answerLanguage === "text" ? "One valid pseudocode answer" : "One valid SQL answer");
  return `${question.answerCode ? `<section class="question-code"><p>${escapeHtml(codeLabel)}</p><pre tabindex="0" aria-label="${escapeHtml(codeLabel)}"><code>${escapeHtml(question.answerCode)}</code></pre></section>` : ""}${question.answerTable ? renderTable({ ...question.answerTable, objectiveIds: question.objectiveIds ?? [] }) : ""}${question.answerDiagram ? renderQuestionDiagram({diagram:question.answerDiagram,diagramAlt:question.answerDiagramAlt,diagramLabel:question.answerDiagramLabel ?? (question.answerDiagram.includes("section-12/") ? "One valid structure chart" : "One valid flowchart solution")}) : ""}`;
}

function renderPractice(question, index, section) {
  return `<article class="practice-question" data-question-id="${escapeHtml(question.id)}" data-command-word="${escapeHtml(question.commandWord)}" data-objectives="${question.objectiveIds.join(" ")}"><header><span>${[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].includes(section) ? `Question ${index + 1} · ` : ""}Command word: ${escapeHtml(question.commandWord)}</span><strong>${question.marks} teacher marks</strong></header>${question.afterLesson ? `<p class="practice-dependency">Use after <a href="../lesson-${String(question.afterLesson).padStart(3,"0")}/">Lesson ${String(question.afterLesson).padStart(3,"0")}</a>.</p>` : ""}<p class="question-prompt">${escapeHtml(question.prompt)}</p>${renderQuestionDiagram(question)}${renderQuestionStimulus(question)}<div class="objective-row">${objectiveBadges(question.objectiveIds)}</div><details><summary>Answer and checking points — teacher-written</summary>${renderQuestionAnswerTable(question)}<ol>${question.answerPoints.map((point) => `<li>${escapeHtml(point)}</li>`).join("")}</ol><p class="common-error"><strong>Common error:</strong> ${escapeHtml(question.commonError)}</p></details></article>`;
}


function pageShell(options) {
  const html = pageShellMarkup(options);
  if (!["20261111s5", "20261116s6r3", "20261116s7"].includes(options.assetVersion)) return html;
  // Browser assets are written before pages. Use their actual bytes so a cached
  // model/controller cannot be paired with newly generated teaching markup.
  const end = html.indexOf('</head>');
  const head = html.slice(0, end).replace(/((?:src|href)="(?:\.\.\/)?)([^"/?]+\.(?:js|css))\?v=[^"]+/g,
    (_, prefix, file) => `${prefix}${file}?v=${sha256(join(outRoot, file)).slice(0, 16)}`);
  return head + html.slice(end);
}

function pageShellMarkup({ title, description, body, depth = "lesson", assetVersion = "20260901g" }) {
  const prefix = depth === "root" ? "" : "../";
  const version = assetVersion === "20260929s9" ? "20260929s9r4" : ["20260930s1", "20260930s12", "20260930s11", "20260929s10", "20261116s7"].includes(assetVersion) ? assetVersion : "20260915pastpapers";
  if (assetVersion === "20260930s12") return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="${escapeHtml(description)}"><title>${escapeHtml(title)} · AS 9618</title><link rel="icon" href="data:"><link rel="stylesheet" href="${prefix}course.css?v=${version}"><link rel="stylesheet" href="${prefix}shared/guided-classroom.css?v=${guidedClassroomVersions["guided-classroom.css"]}"><link rel="stylesheet" href="${prefix}section12.css?v=${version}"><link rel="stylesheet" href="${prefix}section12-labs.css?v=${version}"><script src="${prefix}course.js?v=${version}" defer></script><script src="${prefix}section12-models.js?v=${version}" defer></script><script src="${prefix}section12-labs.js?v=${version}" defer></script><script src="${prefix}section12-classroom.js?v=${version}" defer></script><script src="${prefix}shared/guided-classroom.js?v=${guidedClassroomVersions["guided-classroom.js"]}" defer></script></head><body>${body}</body></html>`;
  if (assetVersion === "20260930s11") return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="${escapeHtml(description)}"><title>${escapeHtml(title)} · AS 9618</title><link rel="icon" href="data:"><link rel="stylesheet" href="${prefix}course.css?v=${version}"><link rel="stylesheet" href="${prefix}shared/guided-classroom.css?v=${guidedClassroomVersions["guided-classroom.css"]}"><link rel="stylesheet" href="${prefix}section11.css?v=${version}"><link rel="stylesheet" href="${prefix}section11-labs.css?v=${version}"><script src="${prefix}course.js?v=${version}" defer></script><script src="${prefix}section11-models.js?v=${version}" defer></script><script src="${prefix}section11-labs.js?v=${version}" defer></script><script src="${prefix}section11-classroom.js?v=${version}" defer></script><script src="${prefix}shared/guided-classroom.js?v=${guidedClassroomVersions["guided-classroom.js"]}" defer></script></head><body>${body}</body></html>`;
  if (assetVersion === "20260929s10") return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="${escapeHtml(description)}"><title>${escapeHtml(title)} · AS 9618</title><link rel="icon" href="data:"><link rel="stylesheet" href="${prefix}course.css?v=${version}"><link rel="stylesheet" href="${prefix}shared/guided-classroom.css?v=${guidedClassroomVersions["guided-classroom.css"]}"><link rel="stylesheet" href="${prefix}section10.css?v=${version}"><link rel="stylesheet" href="${prefix}section10-labs.css?v=${version}"><script src="${prefix}course.js?v=${version}" defer></script><script src="${prefix}section10-models.js?v=${version}" defer></script><script src="${prefix}section10-labs.js?v=${version}" defer></script><script src="${prefix}section10-classroom.js?v=${version}" defer></script><script src="${prefix}shared/guided-classroom.js?v=${guidedClassroomVersions["guided-classroom.js"]}" defer></script></head><body>${body}</body></html>`;
  if (assetVersion === "20260929s9") return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="${escapeHtml(description)}"><title>${escapeHtml(title)} · AS 9618</title><link rel="icon" href="data:"><link rel="stylesheet" href="${prefix}course.css?v=${version}"><link rel="stylesheet" href="${prefix}shared/guided-classroom.css?v=${guidedClassroomVersions["guided-classroom.css"]}"><link rel="stylesheet" href="${prefix}section9.css?v=${version}"><script src="${prefix}course.js?v=${version}" defer></script><script src="${prefix}section9-models.js?v=${version}" defer></script><script src="${prefix}section9-labs.js?v=${version}" defer></script><script src="${prefix}section9-classroom.js?v=${version}" defer></script><script src="${prefix}shared/guided-classroom.js?v=${guidedClassroomVersions["guided-classroom.js"]}" defer></script></head><body>${body}</body></html>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="${escapeHtml(description)}"><title>${escapeHtml(title)} · AS 9618</title><link rel="icon" href="data:"><link rel="stylesheet" href="${prefix}course.css?v=${version}"><script src="${prefix}course.js?v=${version}" defer></script></head><body>${body}</body></html>`;
}

function renderHeader(currentLesson) {
  const currentSection = currentLesson?.section;
  return `<header class="site-header"><a class="brand" href="../"><span>Cambridge International AS Level</span><strong>9618 Computer Science · Visual course</strong></a><button class="menu-button" aria-expanded="false" aria-controls="lesson-menu">Sections</button><nav id="lesson-menu">${Object.entries(sectionMeta).map(([section, meta]) => `<a ${String(currentSection) === section ? 'aria-current="page"' : ""} href="../section-${section}/">S${section}</a>`).join("")}</nav></header>`;
}

function renderLesson(lesson, index) {
  const previous = courseV3Lessons[index - 1];
  const next = courseV3Lessons[index + 1];
  const navLink = (target, label) => target ? `<a href="../${target.route}/"><span>${label}</span><strong>${escapeHtml(target.lessonKey)} · ${escapeHtml(target.title)}</strong></a>` : `<a href="../"><span>${label}</span><strong>Course overview</strong></a>`;
  if (lesson.section === 6) return renderSection6LessonRedirect(lesson.sequenceIndex);
  if (lesson.section === 5) return renderSection5LessonRedirect(lesson.sequenceIndex);
  if (lesson.section === 4) return renderSection4LessonRedirect(lesson.sequenceIndex);
  if (lesson.section === 3) return renderSection3LessonRedirect(lesson.sequenceIndex);
  if (lesson.section === 2) return renderSection2LessonRedirect(lesson.sequenceIndex);
  if (lesson.section === 1) return renderSection1LessonRedirect(lesson.sequenceIndex);
  if (lesson.section === 12) return pageShell({
    title: `${lesson.lessonKey} ${section12Journey[lesson.sequenceIndex].title}`, description: section12Journey[lesson.sequenceIndex].intro, assetVersion: "20260930s12",
    body: `${renderHeader(lesson)}${renderSection12Classroom(lesson, { renderPractice, renderPastPaperQuestions })}`,
  }).replace(/^[\t ]+$/gm, '');
  if (lesson.section === 11) return pageShell({
    title: `${lesson.lessonKey} ${section11Journey[lesson.sequenceIndex].title}`, description: section11Journey[lesson.sequenceIndex].intro, assetVersion: "20260930s11",
    body: `${renderHeader(lesson)}${renderSection11Classroom(lesson, { renderPractice, renderPastPaperQuestions })}`,
  }).replace(/^[\t ]+$/gm, '');
  if (lesson.section === 10) return pageShell({
    title: `${lesson.lessonKey} ${section10Journey[lesson.sequenceIndex].title}`, description: section10Journey[lesson.sequenceIndex].intro, assetVersion: "20260929s10",
    body: `${renderHeader(lesson)}${renderSection10Classroom(lesson, { renderPractice, renderPastPaperQuestions })}`,
  });
  if (lesson.section === 9) return pageShell({
    title: `${lesson.lessonKey} ${section9Journey[lesson.sequenceIndex].title}`, description: section9Journey[lesson.sequenceIndex].intro, assetVersion: "20260929s9",
    body: `${renderHeader(lesson)}${renderSection9Classroom(lesson, { renderPractice, renderPastPaperQuestions })}`,
  });
  if (lesson.section === 8) return renderSection8LessonRedirect(lesson.sequenceIndex);
  if (lesson.section === 7) return renderSection7Reading(lesson);

  return pageShell({ title: `${lesson.lessonKey} ${lesson.title}`, assetVersion: lesson.section === 1 ? "20260906s1" : lesson.section === 6 ? "20260915s6" : lesson.section === 7 ? "20260906s7" : lesson.section === 11 ? "20260915s11" : lesson.section === 9 ? "20260907s9" : lesson.section === 10 ? "20260907s10" : lesson.section === 12 ? "20260907s12" : "20260901g", description: lesson.subtitle, body: `${renderHeader(lesson)}<main><section class="lesson-hero"><p class="eyebrow">Lesson ${String(lesson.sequenceIndex).padStart(3, "0")} · ${lesson.lessonKey} · ${lesson.syllabusIds.join("–")}</p><h1>${escapeHtml(lesson.title)}</h1><p class="lead">${escapeHtml(lesson.subtitle)}</p>${lesson.diagnostic?.prompt && lesson.diagnostic?.answer ? `<p class="guiding-question">${escapeHtml(lesson.guidingQuestion)}</p><details class="diagnostic"><summary>Before you start</summary><p>${escapeHtml(lesson.diagnostic.prompt)}</p><details><summary>Check your answer</summary><p>${escapeHtml(lesson.diagnostic.answer)}</p></details></details>${lesson.teachingCheckpoints ? `<details class="diagnostic"><summary>Teaching checkpoints</summary><ul>${lesson.teachingCheckpoints.map((point) => `<li>${escapeHtml(point)}</li>`).join("")}</ul></details>` : ""}` : ""}${lesson.section === 3 ? `<details class="diagnostic"><summary>Jump to a knowledge point</summary><ol>${lesson.units.map((unit, index) => `<li><a href="#unit-${index + 1}">${escapeHtml(unit.heading)}</a></li>`).join("")}</ol></details>` : ""}<div class="objective-ledger"><h2>Learning objectives</h2><ul>${lesson.objectives.map(([id, text]) => `<li data-objective-id="${id}"><span>${id}</span>${escapeHtml(text)}</li>`).join("")}</ul></div>${renderLearningRoute(lesson)}${renderClassroomToolbar(lesson)}${renderLessonContents(lesson)}<div class="exam-print-controls" hidden><button type="button" data-print-exam="questions">Print Practice and exam questions</button><button type="button" data-print-exam="answers">Print with answers</button></div></section>
  <section class="lesson-stage" id="visual-and-core" data-stage="1-visual-and-core"><header class="stage-heading"><span>01</span><div><p>Concept teaching</p><h2>${lesson.units.some(unit => unit.teachingBlocks) ? "Concept explanations and worked examples" : "Visual overview and core explanation"}</h2></div></header>${lesson.units.map((unit, unitIndex) => renderUnit(unit, unitIndex, lesson)).join("")}</section>
  <section class="lesson-stage" id="practice" data-stage="2-practice"><header class="stage-heading"><span>02</span><div><p>Check understanding</p><h2>Practice questions</h2></div></header><p class="practice-allocation">${lesson.practice.length} core tasks · ${lesson.practice.reduce((n,q)=>n+q.marks,0)} teacher marks · ${minuteRange(lesson.practiceTiming)} minutes (teacher estimate). Explain your reasoning before checking the answer.</p><div class="practice-stack">${lesson.practice.map((question, index) => renderPractice(question, index, lesson.section)).join("")}</div>${lesson.optionalPractice.length ? `<details class="optional-practice"><summary>Optional consolidation · ${lesson.optionalPractice.length} tasks · ${lesson.optionalPractice.reduce((n,q)=>n+q.marks,0)} teacher marks</summary><p>Choose a task when you need another check of this idea.</p>${lesson.optionalPractice.map((question,index)=>renderPractice(question,index,lesson.section)).join("")}</details>` : ""}</section>
  <section class="lesson-stage" id="past-paper-questions" data-stage="3-past-paper-questions"><span id="original-exam-style-question" class="legacy-anchor"></span><header class="stage-heading"><span>03</span><div><p>Exam response</p><h2>Past-paper questions and exam technique</h2></div></header>${renderPastPaperQuestions(lesson)}</section>
  <section class="lesson-stage" id="summary" data-stage="4-summary"><header class="stage-heading"><span>04</span><div><p>Lesson review</p><h2>Summary</h2></div></header><div class="summary-grid">${lesson.summary.map(([heading, body]) => `<article><h3>${escapeHtml(heading)}</h3><p>${escapeHtml(body)}</p></article>`).join("")}</div><details class="source-note"><summary>Syllabus scope and sources</summary><ul>${lesson.sources.map((source) => `<li>${escapeHtml(source)}</li>`).join("")}</ul></details></section></main><nav class="lesson-pagination" aria-label="Lesson navigation">${navLink(previous, "Previous")}${navLink(next, "Next")}</nav><footer><p>Cambridge International AS Level Computer Science 9618 · 2027–2029</p></footer>` });
}

function renderCourseIndex(lessonRecords) {
  const chapterStarts = new Map(lessonRecords.filter(lesson => lesson.section <= 8)
    .map(lesson => [lesson.sequenceIndex, lesson.presentation.replace(/^web\/course-v3\//, '')]));
  const teachingCount = courseV3Lessons.filter((lesson) => lesson.kind === "teaching").length;
  return pageShell({ title: "AS 9618 visual teaching course", description: "Complete AS Sections 1–12 in official order with visual materials, practice and verified past-paper questions.", depth: "root", body: `<header class="site-header"><a class="brand" href="./"><span>Cambridge International AS Level</span><strong>9618 Computer Science · Visual course</strong></a></header><main><section class="course-hero"><p class="eyebrow">2027–2029 syllabus · AS Sections 1–12</p><h1>Teach every requirement.</h1><p class="lead">Each knowledge unit begins with a visual overview, followed by its core explanation, any required method or worked example, practice questions and a concise summary.</p><div class="coverage-band"><strong>121/121 requirements</strong><span>${teachingCount} teaching lessons</span><span>2 integrated reviews</span><span>official order</span></div></section><section class="course-sequence"><header><p>Course sequence</p><h2>Paper 1 foundations · Paper 2 problem-solving</h2></header><div class="section-grid">${Object.entries(sectionMeta).map(([section, meta]) => { const lessons = courseV3Lessons.filter((lesson) => lesson.section === Number(section)); return `<article><p>Paper ${meta.paper} · Section ${section}</p><h3>${escapeHtml(meta.title)}</h3><span>${lessons.length} lessons · ${requirementCount(lessons)} requirements</span><a href="section-${section}/index.html">Open section →</a></article>`; }).join("")}</div><h2 class="all-lessons-heading">Complete numbered sequence</h2><ol>${courseV3Lessons.map((lesson) => `<li><a href="${chapterStarts.get(lesson.sequenceIndex) ?? lesson.route + '/index.html'}"><span class="course-number">${String(lesson.sequenceIndex).padStart(3, "0")}</span><div><p>${lesson.lessonKey} · ${lesson.syllabusIds.join("–")}</p><h3>${escapeHtml(lesson.title)}</h3><span>${escapeHtml(lesson.guidingQuestion)}</span></div><b aria-hidden="true">→</b></a></li>`).join("")}</ol></section></main><footer><p>Cambridge International AS Level Computer Science 9618 · 2027–2029</p></footer>` });
}

function renderSectionIndex(section) {
  const meta = sectionMeta[section];
  const lessons = courseV3Lessons.filter((lesson) => lesson.section === section);
  if (section === 12) return pageShell({ title: `Section 12 ${meta.title}`, description: "Develop, test and maintain a booking program through concrete examples, experiments and past-paper practice.", assetVersion: "20260930s12", body: `${renderHeader({ section })}${renderSection12Overview(lessons)}` });
  if (section === 11) return pageShell({ title: `Section 11 ${meta.title}`, description: "Learn how to write a booking program through guided examples, experiments and past-paper practice.", assetVersion: "20260930s11", body: `${renderHeader({ section })}${renderSection11Overview(lessons)}` });
  if (section === 10) return pageShell({ title: `Section 10 ${meta.title}`, description: "Learn how to store and process bookings through guided examples, experiments and past-paper practice.", assetVersion: "20260929s10", body: `${renderHeader({ section })}${renderSection10Overview(lessons)}` });
  if (section === 9) return pageShell({ title: `Section 9 ${meta.title}`, description: "Design a school ticket system through guided examples, experiments and past-paper practice.", assetVersion: "20260929s9", body: `${renderHeader({ section })}${renderSection9Overview(lessons)}` });
  return pageShell({ title: `Section ${section} ${meta.title}`, description: `Section ${section} lessons in official syllabus order.`, body: `${renderHeader({ section })}<main><section class="course-hero"><p class="eyebrow">Paper ${meta.paper} · Section ${section}</p><h1>${escapeHtml(meta.title)}</h1><p class="lead">${lessons.length} ${[3, 4, 5, 6, 7, 8, 9, 10, 11, 12].includes(section) ? "lessons" : "continuous teaching units"}. Every knowledge unit presents its visual overview before the core explanation and maps practice to explicit objectives.</p><div class="coverage-band"><strong>${lessons.length} lessons</strong><span>${requirementCount(lessons)} requirements</span><span>default-visible teaching</span><span>responsive materials</span></div></section><section class="course-sequence"><header><p>Official sequence</p><h2>Teach the section in order</h2></header><ol>${lessons.map((lesson) => `<li><a href="../${lesson.route}/"><span class="course-number">${String(lesson.sequenceIndex).padStart(3, "0")}</span><div><p>${lesson.lessonKey} · ${lesson.syllabusIds.join("–")}</p><h3>${escapeHtml(lesson.title)}</h3><span>${escapeHtml(lesson.guidingQuestion)}</span></div><b aria-hidden="true">→</b></a></li>`).join("")}</ol></section></main><footer><p>AS 9618 · Section ${section} ${escapeHtml(meta.title)}</p></footer>` });
}

function renderGateway() {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="Cambridge International AS Level Computer Science 9618 course, assessment bank and resources."><title>AS 9618 Computer Science</title><link rel="icon" href="data:"><link rel="stylesheet" href="./course-v3/course.css?v=20260901h"></head><body><header class="site-header"><a class="brand" href="./"><span>Cambridge International AS Level</span><strong>9618 Computer Science</strong></a></header><main><section class="course-hero"><p class="eyebrow">2027–2029 syllabus · AS Sections 1–12</p><h1>Course, assessment and resources.</h1><p class="lead">Use the visual course as the single lesson sequence. Assessment and reference materials remain available as separate supporting collections.</p><div class="coverage-band"><strong>121/121 requirements</strong><span>93 course pages</span><span>12 syllabus sections</span><span>2 AS papers</span></div></section><section class="course-sequence gateway-sequence"><header><p>Student access</p><h2>Choose one destination</h2></header><div class="section-grid gateway-grid"><article><p>Course</p><h3>Visual teaching course</h3><span>Visual overview first, then explanations, understanding checks and past-paper exam technique.</span><a href="./course-v3/">Open course →</a></article><article><p>Assessment</p><h3>Assessment Bank</h3><span>Section checks and paper-level practice.</span><a href="./assessments/">Open Assessment Bank →</a></article><article><p>Reference</p><h3>Resources</h3><span>Course references and supporting material.</span><a href="./resources/">Open resources →</a></article></div></section></main><footer><p>Cambridge International AS Level Computer Science 9618 · 2027–2029</p></footer></body></html>`;
}

function v2LessonSuccessors(v2Lesson) {
  if (v2Lesson >= 1 && v2Lesson <= 6) return [v2Lesson];
  const section2 = { 7: [7], 8: [8], 9: [9, 10], 10: [11], 11: [12, 13], 12: [14] };
  if (section2[v2Lesson]) return section2[v2Lesson];
  if (v2Lesson >= 13 && v2Lesson <= 30) return [v2Lesson + 2];
  if (v2Lesson === 31) return [33];
  if (v2Lesson === 32) return [35];
  if (v2Lesson === 33) return [34, 36];
  if (v2Lesson === 34) return [37];
  if (v2Lesson >= 35 && v2Lesson <= 42) return [v2Lesson + 3];
  if (v2Lesson === 43 || v2Lesson === 44) return [46, 47];
  if (v2Lesson === 45) return [48];
  if (v2Lesson >= 46 && v2Lesson <= 90) return [v2Lesson + 3];
  throw new Error(`No successor mapping for archived lesson ${v2Lesson}`);
}

function legacySuccessors(oldLesson) {
  const v2Lesson = oldLesson <= 90
    ? oldLesson
    : legacyMigration.rows.find((row) => row.oldLesson === oldLesson)?.primaryNewLesson;
  if (!v2Lesson) throw new Error(`No migration row for legacy lesson ${oldLesson}`);
  return v2LessonSuccessors(v2Lesson).map((sequence) => {
    const lesson = courseV3Lessons.find((candidate) => candidate.sequenceIndex === sequence);
    if (!lesson) throw new Error(`No course page for successor ${sequence}`);
    return lesson;
  });
}

function renderLegacyEntry(oldLesson) {
  const successors = legacySuccessors(oldLesson);
  if (successors.every(lesson => lesson.section === 8)) return renderSection8LegacyRedirect(oldLesson);
  if (successors.every(lesson => lesson.section === 7)) return renderSection7LegacyRedirect(oldLesson);
  if (successors.every(lesson => lesson.section === 6)) return renderSection6LegacyRedirect(oldLesson);
  if (successors.every(lesson => lesson.section === 5)) return renderSection5LegacyRedirect(oldLesson);
  if (successors.every(lesson => lesson.section === 4)) return renderSection4LegacyRedirect(oldLesson);
  if (successors.every(lesson => lesson.section === 3)) return renderSection3LegacyRedirect(oldLesson);
  if (successors.every(lesson => lesson.section === 2)) return renderSection2LegacyRedirect(oldLesson);
  const pageTitle = `Lesson ${String(oldLesson).padStart(3, "0")} has moved`;
  const commonHead = `<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,follow"><title>${pageTitle} · AS 9618</title><link rel="icon" href="data:"><link rel="stylesheet" href="../course-v3/course.css?v=20260901h">`;
  if (successors.length === 1) {
    const successor = successors[0];
    if (successor.section === 1) {
      const href = `../course-v3/${successor.route}/index.html`;
      return `<!doctype html><html lang="en"><head>${commonHead}<link rel="canonical" href="${href}"><script>location.replace(${JSON.stringify(href)} + location.search + location.hash)</script><noscript><meta http-equiv="refresh" content="0; url=${href}"></noscript></head><body><main><p><a href="${href}">Open ${escapeHtml(successor.title)}</a></p></main></body></html>`;
    }
    const href = `../course-v3/${successor.route}/`;
    return `<!doctype html><html lang="en"><head>${commonHead}<link rel="canonical" href="${href}"><meta http-equiv="refresh" content="0; url=${href}"></head><body><main><section class="course-hero migration-notice"><p class="eyebrow">Course link updated</p><h1>This lesson has moved.</h1><p class="lead">Continue with ${escapeHtml(successor.lessonKey)} · ${escapeHtml(successor.title)}.</p><p><a class="migration-link" href="${href}">Open the current lesson →</a></p></section></main></body></html>`;
  }
  return `<!doctype html><html lang="en"><head>${commonHead}</head><body><main><section class="course-hero migration-notice"><p class="eyebrow">Course link updated</p><h1>This lesson now has more than one successor.</h1><p class="lead">Choose the current lesson that matches the topic you need.</p><ul class="migration-options">${successors.map((successor) => `<li><a href="../course-v3/${successor.route}/"><strong>${escapeHtml(successor.lessonKey)} · ${escapeHtml(successor.title)}</strong><span>${escapeHtml(successor.syllabusIds.join("–"))}</span></a></li>`).join("")}</ul><p><a class="migration-link" href="../course-v3/">Open the complete course →</a></p></section></main></body></html>`;
}

function assessmentPrompt(question) {
  return question.prompt
    .replace(/^Connect two syllabus ideas from (Section \d+) and explain why the connection matters in a new scenario\.$/i, "Explain one technical relationship between two syllabus ideas from $1 in a new scenario.")
    .replace(/^Correct a plausible student error about (.+?) and justify the corrected answer\.$/i, "Explain the error in a response about $1, then write and justify a corrected answer.")
    .replace(/^Apply the main method from (.+?) to a different context from the lesson\.$/i, "Explain how $1 operates in a different stated context.")
    .replace(/then recommend/gi, "then suggest")
    .replace(/^Use a fresh context to demonstrate and connect the key ideas from (.+?)\.$/i, "Explain the key ideas from $1 in a fresh context and link each idea to its consequence.");
}

function assessmentAnswer(answer) {
  return answer
    .replace(/\s*S(?:[1-9]|1[0-2])\.\d{2}\s+method:\s*[^.]+(?:\.\s*|$)/gi, " ")
    .replace(/Correction to remember:\s*/gi, "")
    .replace(/\s+/g, " ")
    .trim();
}

function renderAssessmentBank() {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AS 9618 Assessment Bank</title><style>.v2-question .question-diagram{min-width:0;max-width:100%;margin:18px 0}.v2-question .visual-scroll{max-width:100%;overflow-x:auto}.v2-question .question-diagram img{width:100%;height:auto}.question-code{min-width:0;max-width:100%}.question-code pre{max-width:100%;overflow-x:auto;padding:16px;background:#101c2c;color:#eef5f7;white-space:pre;font:600 .9rem/1.6 ui-monospace,monospace;box-sizing:border-box}.v2-question .material-table{min-width:0;margin:22px 0}.v2-question .table-scroll{max-width:100%;overflow-x:auto}.v2-question .material-table table{width:100%;border-collapse:collapse}.v2-question .material-table th,.v2-question .material-table td{padding:10px 12px;border:1px solid #ccd8e4;text-align:left;white-space:nowrap}.v2-question .material-table thead{background:#102e4f;color:#fff}.v2-question .material-table tbody th{font-weight:500}.v2-question .swipe-cue{font-size:.8rem;color:#176b75}</style><link rel="icon" href="data:"><link rel="stylesheet" href="../academic-theme.css?v=7"><link rel="stylesheet" href="../course-v2.css?v=3"></head><body><header class="v2-topbar"><div><p class="v2-eyebrow">Cambridge International AS Level</p><h1>Assessment Bank</h1></div><nav class="v2-actions"><a href="../">Course home</a></nav></header><main class="v2-content" style="width:min(1100px,100%);margin:0 auto;padding:24px 14px 56px"><section class="v2-hero"><div><p class="v2-eyebrow">14 original cumulative sets</p><h2>Section checks and paper-level practice</h2><p>Each question states a Cambridge command word. Answers are separated into guidance and marking points.</p></div><div class="v2-time-grid"><div><strong>12</strong><span>section checks</span></div><div><strong>2</strong><span>paper mocks</span></div></div></section>${assessmentBank.sets.map((set) => `<section class="v2-panel"><div class="v2-heading"><p class="v2-eyebrow">${set.totalMarks} marks</p><h2>${escapeHtml(set.title)}</h2></div>${set.questions.map((question, index) => { const prompt = assessmentPrompt(question); const commandWord = question.answerPoints ? question.commandWord : prompt.match(/^(Explain|Compare|Describe|State|Identify|Suggest|Justify|Evaluate|Write|Calculate|Draw|Give|Construct|Complete)\b/i)?.[1] ?? "Explain"; return `<article class="v2-question"><div class="v2-question-head"><span class="v2-badge">Command word: ${escapeHtml(sentenceCase(commandWord))}</span><span class="v2-badge">${question.marks} marks</span></div><p><strong>${index + 1}.</strong> ${escapeHtml(prompt)}</p>${renderQuestionStimulus(question)}<details><summary>Answer and marking guidance</summary><div class="v2-answer-grid">${renderQuestionAnswerTable(question).replaceAll("../../assets/", "../assets/").replaceAll("../../assessments/", "")}${question.answerPoints ? `<ol>${question.answerPoints.map((point) => `<li>${escapeHtml(point)}</li>`).join("")}</ol>` : `<p>${escapeHtml(assessmentAnswer(question.answer))}</p>`}<p>${escapeHtml(question.guidance)}</p></div></details></article>`; }).join("")}</section>`).join("")}</main></body></html>`;
}

function sentenceCase(value) {
  const text = String(value ?? "");
  return text ? `${text[0].toUpperCase()}${text.slice(1).toLowerCase()}` : text;
}

const globalCss = `${sourceCss}\n.question-code{min-width:0;max-width:100%;margin:20px 0}.question-code pre{box-sizing:border-box;max-width:100%;overflow-x:auto;padding:18px;background:#101c2c;color:#eef5f7;font:600 .9rem/1.6 ui-monospace,SFMono-Regular,Menlo,monospace;white-space:pre}.question-code p{overflow-wrap:anywhere}\n/* S1 classroom navigation and formative checks */\nhtml:has(.lesson-toc){scroll-behavior:auto}.lesson-toc{margin-top:32px;padding:24px;background:var(--blue-pale);border:1px solid var(--line)}.lesson-toc h2{font-size:1.35rem;margin:0 0 16px}.lesson-toc ol{columns:2;column-gap:32px;margin:0;padding-left:24px}.lesson-toc li{break-inside:avoid;padding:4px 0}.lesson-toc p{margin-bottom:0}.unit-checkpoint{margin-top:24px;padding:20px;border-left:4px solid var(--teal);background:var(--teal-pale)}.unit-checkpoint h4{margin-top:0}.unit-checkpoint details{margin:12px 0}.back-to-contents{display:inline-block;font-size:.85rem}.knowledge-unit[data-syllabus-id^="S1."],.lesson-toc[id]{scroll-margin-top:110px}@media(max-width:680px){.lesson-toc ol{columns:1}.lesson-toc{padding:18px}.unit-checkpoint{padding:16px}}\n\n/* S8 SQL used during classroom explanation */\n.knowledge-unit[data-syllabus-id^="S8."] .worked-steps pre,[data-question-id^="S8-"] .question-code pre{font-size:.95rem;font-weight:500;line-height:1.6}.knowledge-unit[data-syllabus-id^="S8."] .worked-steps pre code,[data-question-id^="S8-"] .question-code pre code{font:inherit}\n\n/* S9 pseudocode legibility */\n.knowledge-unit[data-syllabus-id^="S9."] .worked-steps pre,.knowledge-unit[data-syllabus-id="REVIEW-2-1"] .worked-steps pre,[data-question-id^="S9-"] .question-code pre{font-size:.95rem;font-weight:500;line-height:1.6}.knowledge-unit[data-syllabus-id^="S9."] .worked-steps pre code,.knowledge-unit[data-syllabus-id="REVIEW-2-1"] .worked-steps pre code,[data-question-id^="S9-"] .question-code pre code{font:inherit}\n\n/* S10 pseudocode legibility */\n@media(max-width:680px){.knowledge-unit[data-syllabus-id^="S10."] .worked-steps li:has(pre)::after{content:"Scroll horizontally to read each complete statement →";display:block;margin-top:8px;font-size:.75rem;color:var(--teal)}}\nbody:has(.lesson-hero [data-objective-id^="S10."]) .source-note{overflow-wrap:anywhere}\n.knowledge-unit[data-syllabus-id^="S10."] .reviewed-visual img{min-width:960px}\n.knowledge-unit[data-syllabus-id^="S10."] .worked-steps pre,.knowledge-unit[data-syllabus-id="REVIEW-2-2"] .worked-steps pre,[data-question-id^="S10-"] .question-code pre{font-size:.95rem;font-weight:500;line-height:1.6}.knowledge-unit[data-syllabus-id^="S10."] .worked-steps pre code,[data-question-id^="S10-"] .question-code pre code{font:inherit}\n\n/* S11 pseudocode legibility */\n.knowledge-unit[data-syllabus-id^="S11."] .reviewed-visual img{min-width:960px}\n.knowledge-unit[data-syllabus-id^="S11."] .worked-steps pre,.knowledge-unit[data-syllabus-id="REVIEW-2-3"] .worked-steps pre,[data-question-id^="S11-"] .question-code pre{font-size:.95rem;font-weight:500;line-height:1.6}.knowledge-unit[data-syllabus-id^="S11."] .worked-steps pre code,[data-question-id^="S11-"] .question-code pre code{font:inherit}\n\n/* S12 diagram and pseudocode legibility */\n.knowledge-unit[data-syllabus-id^="S12."] .reviewed-visual img,[data-question-id^="S12-"] .reviewed-visual img{min-width:1050px}\n.knowledge-unit[data-syllabus-id^="S12."] .worked-steps pre,[data-question-id^="S12-"] .question-code pre{font-size:.95rem;font-weight:500;line-height:1.6}.knowledge-unit[data-syllabus-id^="S12."] .worked-steps pre code,[data-question-id^="S12-"] .question-code pre code{font:inherit}\n\n/* Whole-course additions */\n.knowledge-unit[id^="unit-"]{scroll-margin-top:100px}.question-diagram{margin:18px 0}\n.lead,.stage-heading>*:last-child,.unit-heading>*:last-child,.course-sequence a>*,.worked-steps li{min-width:0}.lead,.unit-heading h3,.teaching-material>h4,.course-sequence h3,.course-sequence div>span{overflow-wrap:anywhere}.lesson-hero .objective-ledger{margin-top:34px}.lead-visual{margin-top:30px;padding:18px;border:1px solid var(--line-dark);background:#f8fbfc}.unit-stage-label{margin:0 0 12px;color:var(--teal);font-size:.72rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase}.core-explanation{margin-top:18px;padding:22px;border-left:4px solid var(--navy);background:white}.core-explanation h4{margin:0 0 10px;color:var(--navy-dark)}.unit-method,.unit-worked-example{margin-top:18px}.material-list ul{display:grid;gap:12px;margin:0;padding:0;list-style:none}.material-list li{display:grid;grid-template-columns:minmax(150px,.42fr) minmax(0,1fr);gap:18px;padding:16px 18px;border-left:4px solid var(--teal);background:#fff}.material-list li strong{color:var(--navy-dark)}.material-list li span{color:var(--ink-soft)}.reviewed-visual .visual-scroll{max-width:100%;overflow-x:auto;border:1px solid var(--line);background:#fff}.reviewed-visual img{width:100%;min-width:720px;height:auto;object-fit:contain}.visual-transcript{margin-top:14px;padding:12px 14px;border-left:4px solid var(--teal);background:var(--teal-pale)}.visual-transcript summary{cursor:pointer;color:var(--navy-dark);font-weight:800}.visual-transcript ul{margin:8px 0 0;padding-left:20px;font-size:.88rem}.worked-steps{display:grid;min-width:0;gap:12px;margin:0;padding:0;list-style:none;counter-reset:worked}.worked-steps li{max-width:100%;padding:16px 18px;overflow:hidden;border-left:3px solid var(--teal);background:var(--blue-pale)}.worked-steps strong{display:block;color:var(--teal);font-size:.76rem;letter-spacing:.05em;text-transform:uppercase}.worked-steps p{margin:6px 0 0}.worked-steps pre{width:100%;min-width:0;max-width:100%;margin:9px 0 0;padding:15px;overflow-x:auto;background:#101c2c;color:#eef5f7;font:700 .82rem/1.55 ui-monospace,SFMono-Regular,Menlo,monospace;white-space:pre}.exam-question+.exam-question{margin-top:34px;padding-top:34px;border-top:2px solid var(--line-dark)}.exam-question h3{color:var(--navy-dark)}.section-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1px;border:1px solid var(--line-dark);background:var(--line-dark)}.section-grid article{display:flex;min-width:0;min-height:220px;flex-direction:column;padding:24px;background:white}.section-grid p{margin:0;color:var(--teal);font-size:.72rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase}.section-grid h3{margin:8px 0;font-size:1.4rem;overflow-wrap:anywhere}.section-grid span{color:var(--ink-soft);font-size:.86rem;overflow-wrap:anywhere}.section-grid a{margin-top:auto;padding-top:22px;color:var(--teal);font-weight:800}.gateway-sequence{padding-top:0}.gateway-grid article{min-height:260px}.migration-notice{max-width:900px;margin:72px auto}.migration-link{display:inline-flex;margin-top:20px;padding:13px 18px;background:var(--teal);color:white;font-weight:800}.migration-options{display:grid;gap:12px;margin:30px 0;padding:0;list-style:none}.migration-options a{display:flex;justify-content:space-between;gap:18px;padding:18px;border:1px solid var(--line-dark);background:white}.migration-options span{color:var(--ink-soft)}.topology-precise{grid-column:1/-1;min-width:0}.topology-precise .visual-scroll{max-width:100%;overflow-x:auto}.topology-precise img{min-width:720px}.all-lessons-heading{margin:72px 0 26px}.course-sequence>ol{border-top:1px solid var(--line-dark)}@media(max-width:820px){.section-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:520px){.course-hero h1{font-size:3rem;overflow-wrap:anywhere}.section-grid{grid-template-columns:1fr}.material-list li{grid-template-columns:1fr;gap:6px}.reviewed-visual img{min-width:680px}.visual-scroll::after{content:'Swipe horizontally to inspect the full visual →';display:block;padding:8px;color:var(--teal);font-size:.72rem;font-weight:700}.migration-options a{align-items:flex-start;flex-direction:column}}`;

mkdirSync(outRoot, { recursive: true });
const activeFigures = new Set(Object.values(illustrations));
for (const [name, svg] of Object.entries(mechanismDiagramFiles())) if (activeFigures.has(name)) write(join(root, "web/assets/course-v3/mechanisms", name), svg);
for (const [name, svg] of Object.entries(section11DiagramFiles())) write(join(root, "web/assets/course-v3/section-11", name), svg);
for (const [name, svg] of Object.entries(section9DiagramFiles())) write(join(root, "web/assets/course-v3/section-9", name), svg);
for (const [name, svg] of Object.entries(section12DiagramFiles())) write(join(root, "web/assets/course-v3/section-12", name), svg);
for (const [name, svg] of Object.entries(section12ClassroomFigures())) write(join(root, "web/assets/course-v3/section-12", name), svg);
for (const [name, svg] of Object.entries(section10DiagramFiles())) write(join(root, "web/assets/course-v3/section-10", name), svg);
write(join(outRoot, "course.css"), globalCss + `
/* Supplied three-column truth tables remain fully visible on phones. */
:is([data-question-id="S3-L06-Q4"],[data-question-id="S3-L06-EXAM-3"]) .table-scroll{max-width:420px}
:is([data-question-id="S3-L06-Q4"],[data-question-id="S3-L06-EXAM-3"]) table{min-width:0;table-layout:fixed;font-variant-numeric:tabular-nums}
:is([data-question-id="S3-L06-Q4"],[data-question-id="S3-L06-EXAM-3"]) :is(th,td){width:33.333%;text-align:center}
:is([data-question-id="S3-L06-Q4"],[data-question-id="S3-L06-EXAM-3"]) .swipe-cue{display:none}
/* Authored core explanations and mechanism diagrams */
.s10-lesson-toc li>a{display:block}
.unit-extension{margin:24px 0;padding:18px;border:1px solid var(--line-dark);border-left:4px solid var(--navy);background:var(--blue-pale)}.unit-extension>summary{cursor:pointer;font-weight:700;color:var(--navy-dark)}.unit-extension>p{margin:16px 0;line-height:1.65}
.core-block + .core-block{margin-top:20px}.core-block h5{margin:0 0 8px;font:700 1rem/1.4 system-ui,sans-serif;color:var(--navy-dark)}
.core-block ul,.core-block ol{margin:0;padding-left:1.4em}.core-block li{padding-left:.2em;margin-bottom:10px;line-height:1.65}.core-block li:last-child{margin-bottom:0}.core-block li strong{color:var(--navy-dark)}
.core-block table{width:100%;min-width:600px;border-collapse:collapse;font-size:.93rem;line-height:1.5}.core-block th,.core-block td{padding:12px;text-align:left;vertical-align:top;border:1px solid var(--line-dark)}.core-block thead{background:var(--navy);color:white}.core-block tbody th{background:var(--blue-pale)}
.knowledge-unit .mechanism-visual img{width:100%;min-width:760px;max-width:100%;height:auto}.mechanism-visual .visual-scroll{background:white}.mechanism-visual figcaption{max-width:85ch}
@media(max-width:520px){.core-block th,.core-block td{padding:10px}.core-block li{line-height:1.58}
.core-block .core-pair-table,.core-pair-table tbody,.core-pair-table tr{display:block;min-width:0;width:100%}.core-pair-table thead{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.core-pair-table tbody th,.core-pair-table td{display:block;width:100%}.core-pair-table tbody th{border-bottom:0}.core-pair-table td{border-top:0}.core-pair-table tr+tr{margin-top:12px}.core-block:has(.core-pair-table) .swipe-cue{display:none}}
`);
write(join(outRoot, "course.css"), readFileSync(join(outRoot, "course.css"), "utf8") + readFileSync(join(root, "scripts/course-v3-classroom.css"), "utf8") + readFileSync(join(root, "scripts/course-v3-past-paper.css"), "utf8"));
write(join(outRoot, "course.js"), sourceJs);
for (const file of guidedClassroomFiles) write(join(outRoot, "shared", file), readFileSync(join(root, "scripts/shared", file), "utf8"));
write(join(root, "web/resources/practical-labs/index.html"), renderPracticalLabs());
for (const [source, target] of [["classroom.css", "section9.css"], ["models.js", "section9-models.js"], ["labs.js", "section9-labs.js"], ["classroom.js", "section9-classroom.js"]]) write(join(outRoot, target), readFileSync(join(root, `scripts/course-v3-section9-${source}`), "utf8"));
if (!section9Only) for (const [source, target] of [["labs.css", "section10-labs.css"], ["classroom.css", "section10.css"], ["models.js", "section10-models.js"], ["labs.js", "section10-labs.js"], ["classroom.js", "section10-classroom.js"]]) write(join(outRoot, target), readFileSync(join(root, `scripts/course-v3-section10-${source}`), "utf8"));
if (section11Enabled) for (const [source, target] of [["labs.css", "section11-labs.css"], ["classroom.css", "section11.css"], ["models.js", "section11-models.js"], ["labs.js", "section11-labs.js"], ["classroom.js", "section11-classroom.js"]]) write(join(outRoot, target), readFileSync(join(root, `scripts/course-v3-section11-${source}`), "utf8"));
if (section12Enabled) for (const [source, target] of [["labs.css", "section12-labs.css"], ["classroom.css", "section12.css"], ["models.js", "section12-models.js"], ["labs.js", "section12-labs.js"], ["classroom.js", "section12-classroom.js"]]) write(join(outRoot, target), readFileSync(join(root, `scripts/course-v3-section12-${source}`), "utf8"));
for (const [index, lesson] of courseV3Lessons.entries()) if (includesLesson(lesson)) {
  if (lesson.section === 7) {
    write(join(outRoot, 'section-7', 'lessons', lesson.route, 'index.html'), renderLesson(lesson, index));
    write(join(outRoot, lesson.route, 'index.html'), renderSection7LessonRedirect(lesson.sequenceIndex));
  } else {
    write(join(outRoot, lesson.route, 'index.html'), renderLesson(lesson, index));
  }
}
// The approved presentations for Sections 1–8 live in their public directories.
for (const section of Object.keys(sectionMeta).map(Number)) {
  if (![1, 2, 3, 4, 5, 6, 7, 8].includes(section) && (!selectedSection || section === selectedSection)) write(join(outRoot, `section-${section}`, "index.html"), renderSectionIndex(section));
}
if (!selectedSection || section6Only) {
  write(join(outRoot, 'section-6', 'presentation.html'), renderSection6PresentationRedirect());
  write(join(outRoot, 'section-6', 'reading.html'), renderSection6Reading());
}
write(join(root, "web", "index.html"), renderGateway());
write(join(root, "web", "assessments", "index.html"), renderAssessmentBank());
const assessmentMarkdownPath = join(root, "assessments", "assessment-bank.md");
let assessmentMarkdown = readFileSync(assessmentMarkdownPath, "utf8");
const assessmentTableMarkdown = (t) => `${t.title}\n\n| ${t.headers.join(" | ")} |\n| ${t.headers.map(() => "---").join(" | ")} |\n${t.rows.map((row) => `| ${row.join(" | ")} |`).join("\n")}\n\n`;
const renderAssessmentQuestionMarkdown = (question, index) => `### ${index + 1}. ${question.commandWord} - ${question.marks} marks\n\n${question.prompt}\n\n${question.code ? `${question.codeCaption}\n\n\`\`\`text\n${question.code}\n\`\`\`\n\n` : ""}${[...(question.table ? [question.table] : []), ...(question.tables ?? [])].map(assessmentTableMarkdown).join("")}**Answer and guidance:**\n\n${question.answerCode ? `\`\`\`${question.answerLanguage ?? "sql"}\n${question.answerCode}\n\`\`\`\n\n` : ""}${question.answerTable ? assessmentTableMarkdown(question.answerTable) : ""}${question.answerDiagram ? `![${question.answerDiagramAlt}](../web${question.answerDiagram})\n\n` : ""}${question.answerPoints.map((point) => `- ${point}`).join("\n")}\n\n${question.guidance}\n`;
for (const section of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) {
  const check = assessmentBank.sets.find((set) => set.id === `SECTION-${section}-CHECK`);
  const pattern = new RegExp(`^## Section ${section}:[\\s\\S]*?(?=^## ${section === 12 ? "Paper 1" : `Section ${section + 1}:`})`, "m");
  if (!pattern.test(assessmentMarkdown)) throw new Error(`S${section} Assessment Bank Markdown section is missing`);
  const markdown = `## ${check.title} (${check.totalMarks} marks)\n\n${check.questions.map(renderAssessmentQuestionMarkdown).join("\n")}\n`;
  assessmentMarkdown = assessmentMarkdown.replace(pattern, () => markdown);
}
const paper1S2 = assessmentBank.sets.find((set) => set.id === "PAPER-1-MOCK").questions.find((question) => question.id === "A-P1-2");
const paper1S3 = assessmentBank.sets.find((set) => set.id === "PAPER-1-MOCK").questions.find((question) => question.id === "A-P1-3");
const paper1Start = assessmentMarkdown.indexOf("## Paper 1 original cumulative mock");
if (paper1Start < 0) throw new Error("Paper 1 Assessment Bank Markdown section is missing");
const paper1Prefix = assessmentMarkdown.slice(0, paper1Start);
const paper1Markdown = assessmentMarkdown.slice(paper1Start);
if (!/^### 3\.[\s\S]*?(?=^### 4\.)/m.test(paper1Markdown)) throw new Error("Paper 1 S3 question is missing");
if (!/^### 2\.[\s\S]*?(?=^### 3\.)/m.test(paper1Markdown)) throw new Error("Paper 1 S2 question is missing");
assessmentMarkdown = paper1Prefix + paper1Markdown
  .replace(/^### 3\.[\s\S]*?(?=^### 4\.)/m, () => renderAssessmentQuestionMarkdown(paper1S3, 2) + "\n")
  .replace(/^### 2\.[\s\S]*?(?=^### 3\.)/m, () => renderAssessmentQuestionMarkdown(paper1S2, 1) + "\n");
const paper1S1 = assessmentBank.sets.find((set) => set.id === "PAPER-1-MOCK").questions.find((question) => question.id === "A-P1-1");
assessmentMarkdown = assessmentMarkdown.replace(/(^## Paper 1[^\n]*\n\n)### 1\.[\s\S]*?(?=^### 2\.)/m, (_, heading) => `${heading}${renderAssessmentQuestionMarkdown(paper1S1, 0)}\n`);
const paper1S5 = assessmentBank.sets.find((set) => set.id === "PAPER-1-MOCK").questions.find((question) => question.id === "A-P1-5");
const paper1S5Start = assessmentMarkdown.indexOf("## Paper 1 original cumulative mock");
const paper1S5Body = assessmentMarkdown.slice(paper1S5Start);
if (!/^### 5\.[\s\S]*?(?=^### 6\.)/m.test(paper1S5Body)) throw new Error("Paper 1 S5 question is missing");
assessmentMarkdown = assessmentMarkdown.slice(0, paper1S5Start) + paper1S5Body.replace(/^### 5\.[\s\S]*?(?=^### 6\.)/m, () => renderAssessmentQuestionMarkdown(paper1S5, 4) + "\n");
const paper1S6 = assessmentBank.sets.find((set) => set.id === "PAPER-1-MOCK").questions.find((question) => question.id === "A-P1-6");
const paper1S6Start = assessmentMarkdown.indexOf("## Paper 1 original cumulative mock");
const paper1S6Body = assessmentMarkdown.slice(paper1S6Start);
if (!/^### 6\.[\s\S]*?(?=^### 7\.)/m.test(paper1S6Body)) throw new Error("Paper 1 S6 question is missing");
assessmentMarkdown = assessmentMarkdown.slice(0, paper1S6Start) + paper1S6Body.replace(/^### 6\.[\s\S]*?(?=^### 7\.)/m, () => renderAssessmentQuestionMarkdown(paper1S6, 5) + "\n");
const paper1S7 = assessmentBank.sets.find((set) => set.id === "PAPER-1-MOCK").questions.find((question) => question.id === "A-P1-7");
const paper1S7Start = assessmentMarkdown.indexOf("## Paper 1 original cumulative mock");
const paper1S7Body = assessmentMarkdown.slice(paper1S7Start);
if (!/^### 7\.[\s\S]*?(?=^### 8\.)/m.test(paper1S7Body)) throw new Error("Paper 1 S7 question is missing");
assessmentMarkdown = assessmentMarkdown.slice(0, paper1S7Start) + paper1S7Body.replace(/^### 7\.[\s\S]*?(?=^### 8\.)/m, () => renderAssessmentQuestionMarkdown(paper1S7, 6) + "\n");
const paper1S4 = assessmentBank.sets.find((set) => set.id === "PAPER-1-MOCK").questions.find((question) => question.id === "A-P1-4");
const paper1OffsetS4 = assessmentMarkdown.indexOf("## Paper 1 original cumulative mock");
const paper1TailS4 = assessmentMarkdown.slice(paper1OffsetS4);
if (!/^### 4\.[\s\S]*?(?=^### 5\.)/m.test(paper1TailS4)) throw new Error("Paper 1 S4 question is missing");
assessmentMarkdown = assessmentMarkdown.slice(0, paper1OffsetS4) + paper1TailS4.replace(/^### 4\.[\s\S]*?(?=^### 5\.)/m, () => renderAssessmentQuestionMarkdown(paper1S4, 3) + "\n");
const paper1S8 = assessmentBank.sets.find((set) => set.id === "PAPER-1-MOCK").questions.find((question) => question.id === "A-P1-8");
const paper1S8Start = assessmentMarkdown.indexOf("## Paper 1 original cumulative mock");
const paper1S8Body = assessmentMarkdown.slice(paper1S8Start);
if (!/^### 8\.[\s\S]*?(?=^## Paper 2)/m.test(paper1S8Body)) throw new Error("S8 mock Markdown question is missing");
assessmentMarkdown = assessmentMarkdown.slice(0, paper1S8Start) + paper1S8Body.replace(/^### 8\.[\s\S]*?(?=^## Paper 2)/m, () => renderAssessmentQuestionMarkdown(paper1S8, 7) + "\n");
for (const number of [1, 2, 3, 4, 5, 6, 7, 8]) {
  const question = assessmentBank.sets.find(set=>set.id === "PAPER-2-MOCK").questions.find(q=>q.id === `A-P2-${number}`);
  const start = assessmentMarkdown.indexOf("## Paper 2 original cumulative mock");
  if (start < 0) throw new Error("Paper 2 Assessment Bank Markdown section is missing");
  const body = assessmentMarkdown.slice(start);
  const pattern = new RegExp(`^### ${number}\\.[\\s\\S]*?${number === 8 ? "$(?![\\s\\S])" : `(?=^### ${number + 1}\\.)`}`, "m");
  if (!pattern.test(body)) throw new Error(`Paper 2 question ${number} is missing`);
  assessmentMarkdown = assessmentMarkdown.slice(0, start) + body.replace(pattern,()=>renderAssessmentQuestionMarkdown(question,number-1)+"\n");
}
write(assessmentMarkdownPath, `${assessmentMarkdown.trimEnd()}\n`);
write(join(root, "scripts", "assessment-bank-contract.json"), `${JSON.stringify(assessmentBank, null, 2)}\n`);

// Keep old S2 bookmarks on the same authored content as the active course.
for (const lesson of courseV3Lessons.filter((item) => item.section === 2)) {
  const unitNumber = lesson.lessonKey.match(/L(\d+)$/)[1];
  write(join(outRoot, "section-2", `unit-${unitNumber}`, "index.html"), renderSection2UnitRedirect(Number(unitNumber)));
}

for (let oldLesson = 1; oldLesson <= legacyMigration.sourceLessonCount; oldLesson += 1) {
  write(join(root, "web", `lesson-${String(oldLesson).padStart(3, "0")}`, "index.html"), renderLegacyEntry(oldLesson));
}

const requirementOwners = new Map();
for (const lesson of courseV3Lessons.filter((item) => item.kind === "teaching")) for (const id of lesson.syllabusIds) {
  const owners = requirementOwners.get(id) ?? [];
  owners.push(lesson.route);
  requirementOwners.set(id, owners);
}
const lessonUnitAssets = lesson => lesson.units.flatMap(unit => unitMaterials(unit).flatMap(material => {
  if (material.type === "topology-gallery") return material.entries.map(entry => webAssetPath(entry[1], lesson.section));
  return material.asset ? [webAssetPath(material.asset, lesson.section)] : [];
}));
const unitAssets = courseV3Lessons.filter(lesson => ![1, 2, 3, 4, 5, 6, 7, 8].includes(lesson.section)).flatMap(lessonUnitAssets);
const questionAssets = courseV3Lessons.filter(lesson => ![1, 2, 3, 4, 5, 6, 7, 8].includes(lesson.section)).flatMap((lesson) => [...lesson.practice, ...lesson.optionalPractice].flatMap((question) => [question.diagram, question.answerDiagram].filter(Boolean).map(asset=>webAssetPath(asset, lesson.section))));
const officialAssets = courseV3Lessons.flatMap(l=>l.pastPaperQuestions.flatMap(q=>[...q.qp.extracts,...q.ms.extracts,...(q.inserts??[])].map(e=>e.asset)));
const assessmentAssets = assessmentBank.sets.flatMap(set => set.questions.flatMap(question => [question.diagram, question.answerDiagram].filter(Boolean).map(asset => webAssetPath(asset, question.section ?? set.section))));
const s2Assets = section2DeckAssets();
const s1Assets = ['/course-v3/section-1/models.js', '/course-v3/section-1/media/information-sources.png'];
const s3Assets = section3DeckAssets();
const s4Assets = section4DeckAssets();
const s5Assets = section5DeckAssets();
const s6Assets = section6DeckAssets();
const s7Assets = section7DeckAssets();
const s8Assets = section8DeckAssets();
const s9Assets = ['/assets/course-v3/section-9/ticket-desk-scene.png', ...Object.values(section9Journey).flatMap(topic => topic.groups.flatMap(group =>
  [group.image?.asset, group.worked.image?.asset, group.check.image?.asset, ...(group.check.solutions ?? []).map(answer => answer.image?.asset)].filter(Boolean)))];
const s10Assets = Object.values(section10Journey).flatMap(topic => topic.groups.flatMap(group => [group.image?.asset].filter(Boolean)));
const s11Assets = Object.values(section11Journey).flatMap(topic => topic.groups.flatMap(group => [group.image?.asset].filter(Boolean)));
const s12Assets = Object.values(section12Journey).flatMap(topic => topic.groups.flatMap(group => [group.image?.asset, ...group.steps.map(step => step.image?.asset), ...group.worked.steps.map(step => step.image?.asset)].filter(Boolean)));
const assets = [...new Set([...s2Assets, ...s1Assets, ...s12Assets, ...s11Assets, ...s10Assets, ...unitAssets, ...questionAssets, ...officialAssets, ...assessmentAssets, ...s3Assets, ...s4Assets, ...s5Assets, ...s6Assets, ...s7Assets, ...s8Assets, ...s9Assets])];
for (const asset of assets) if (!existsSync(join(reviewedAssetRoot, asset.replace(/^\//, "")))) throw new Error(`Missing V3 asset ${asset}`);

const contract = {
  ...courseV3Meta,
  generatedAt: "deterministic",
  syllabusOrder: Object.keys(officialAsMapping),
  requirementOwners: Object.fromEntries(requirementOwners),
  lessons: courseV3Lessons.filter(includesLesson).map(lesson => lesson.contract ?? ({
    sequenceIndex: lesson.sequenceIndex,
    lessonKey: lesson.lessonKey,
    kind: lesson.kind,
    route: `web/course-v3/${lesson.route}/index.html`,
    section: lesson.section,
    syllabusIds: lesson.syllabusIds,
    objectives: lesson.objectives.map(([id, description]) => ({
      id,
      description,
      explanationUnits: lesson.section === 12 ? section12Journey[lesson.sequenceIndex].groups.filter(g => section12GroupObjectives(g, lesson).includes(id)).map(g => g.title) : lesson.section === 11 ? section11Journey[lesson.sequenceIndex].groups.filter(g => section11GroupObjectives(g, lesson).includes(id)).map(g => g.title) : lesson.section === 10 ? section10Journey[lesson.sequenceIndex].groups.filter(g => section10GroupObjectives(g, lesson).includes(id)).map(g => g.title) : lesson.section === 9 ? section9Journey[lesson.sequenceIndex].groups.filter(g => section9GroupObjectives(g, lesson).includes(id)).map(g => g.title) : lesson.units.filter((unit) => unit.objectiveIds.includes(id)).map((unit) => unit.heading),
      materialTitles: lesson.section === 12 ? section12Journey[lesson.sequenceIndex].groups.filter(g => section12GroupObjectives(g, lesson).includes(id)).map(g => g.lab ? `Interactive experiment: ${g.lab}` : g.title) : lesson.section === 11 ? section11Journey[lesson.sequenceIndex].groups.filter(g => section11GroupObjectives(g, lesson).includes(id)).map(g => g.lab ? `Interactive experiment: ${g.lab}` : g.title) : lesson.section === 10 ? section10Journey[lesson.sequenceIndex].groups.filter(g => section10GroupObjectives(g, lesson).includes(id)).map(g => g.lab ? `Interactive experiment: ${g.lab}` : g.title) : lesson.section === 9 ? section9Journey[lesson.sequenceIndex].groups.filter(g => section9GroupObjectives(g, lesson).includes(id)).map(g => g.lab ? `Interactive experiment: ${g.lab}` : g.title) : lesson.units.flatMap((unit) => unitMaterials(unit).filter((material) => material.objectiveIds.includes(id)).map((material) => material.title)),
      questionIds: [...lesson.practice,...lesson.optionalPractice].filter((question) => question.objectiveIds.includes(id)).map((question) => question.id),
      pastPaperAnalysis: lesson.pastPaperQuestions.filter((question) => question.objectiveIds.includes(id)).map((question) => question.sourceRef),
    })),
    ...(lesson.section === 12 ? {
      classroomSessions: section12Sessions.filter(session => session.groups.some(id => section12Journey[lesson.sequenceIndex].groups.some(group => group.id === id))),
      pastPaperCoverageNotes: Object.fromEntries(lesson.pastPaperQuestions.map(question => [question.id, section12PaperCoverageNotes[question.id]])),
    } : {}),
    ...(lesson.section === 11 ? {
      classroomSessions: section11Sessions.filter(session => session.groups.some(id => section11Journey[lesson.sequenceIndex].groups.some(group => group.id === id))),
      pastPaperCoverageNotes: Object.fromEntries(lesson.pastPaperQuestions.map(question => [question.id, section11PaperCoverageNotes[question.id]])),
    } : {}),
    ...(lesson.section === 10 ? {
      classroomSessions: section10Sessions.filter(session => session.groups.some(id => section10Journey[lesson.sequenceIndex].groups.some(group => group.id === id))),
      pastPaperCoverageNotes: Object.fromEntries(lesson.pastPaperQuestions.map(question => [question.id, section10PaperCoverageNotes[question.id]])),
    } : {}),
    ...(lesson.section === 9 ? {
      classroomSessions: section9Sessions.filter(session => session.groups.some(id => section9Journey[lesson.sequenceIndex].groups.some(group => group.id === id))),
      pastPaperCoverageNotes: Object.fromEntries(lesson.pastPaperQuestions.map(question => [question.id, section9PaperCoverageNotes[question.id]])),
    } : {}),
    knowledgeUnits: lesson.section === 12 ? section12Journey[lesson.sequenceIndex].groups.map(group => ({
      id: group.id, syllabusId: group.objectiveIds[0].replace(/\.A\d+$/, ''), heading: group.title, objectiveIds: section12GroupObjectives(group, lesson),
      leadVisual: {type: group.lab ? 'interactive-model' : 'guided-material', title: group.title}, coreExplanation: group.steps.map(step => step.body),
      learningCycle: {observe: group.observe, stimulus: group.stimulus, question: group.question, prerequisite: group.prerequisite, prerequisites: group.prerequisites, steps: group.steps, worked: group.worked, lab: group.lab ?? null, labConfig: group.labConfig ?? {}, check: group.check, pastPapers: group.papers, takeaway: group.takeaway, bridge: group.bridge},
      method: null, workedExample: group.worked,
    })) : lesson.section === 11 ? section11Journey[lesson.sequenceIndex].groups.map(group => ({
      id: group.id, syllabusId: group.objectiveIds[0].replace(/\.A\d+$/, ''), heading: group.title, objectiveIds: section11GroupObjectives(group, lesson),
      leadVisual: {type: group.lab ? 'interactive-model' : 'guided-material', title: group.title}, coreExplanation: group.steps.map(step => step.body),
      learningCycle: {observe: group.observe, stimulus: group.stimulus, question: group.question, prerequisite: group.prerequisite, prerequisites: group.prerequisites, steps: group.steps, worked: group.worked, lab: group.lab ?? null, labConfig: group.labConfig ?? {}, check: group.check, pastPapers: group.papers, takeaway: group.takeaway, bridge: group.bridge},
      method: null, workedExample: group.worked,
    })) : lesson.section === 10 ? section10Journey[lesson.sequenceIndex].groups.map(group => ({
      id: group.id, syllabusId: group.objectiveIds[0].replace(/\.A\d+$/, ''), heading: group.title, objectiveIds: section10GroupObjectives(group, lesson),
      leadVisual: {type: group.lab ? 'interactive-model' : 'guided-material', title: group.title}, coreExplanation: group.steps.map(step => step.body),
      learningCycle: {observe: group.observe, stimulus: group.stimulus, question: group.question, prerequisite: group.prerequisite, prerequisites: group.prerequisites, steps: group.steps, worked: group.worked, lab: group.lab ?? null, labConfig: group.labConfig ?? {}, check: group.check, pastPapers: group.papers, takeaway: group.takeaway, bridge: group.bridge},
      method: null, workedExample: group.worked,
    })) : lesson.section === 9 ? section9Journey[lesson.sequenceIndex].groups.map(group => ({
      id: group.id, syllabusId: group.objectiveIds[0].replace(/\.A\d+$/, ''), heading: group.title, objectiveIds: section9GroupObjectives(group, lesson),
      leadVisual: {type: group.lab ? 'interactive-model' : 'guided-material', title: group.title}, coreExplanation: group.steps.map(step => step.body),
      learningCycle: {observe: group.observe, stimulus: group.stimulus, question: group.question, prerequisite: group.prerequisite, steps: group.steps, worked: group.worked, lab: group.lab ?? null, labConfig: group.labConfig ?? {}, check: group.check, challenge: group.challenge, pastPapers: group.papers, takeaway: group.takeaway, bridge: group.bridge},
      method: null, workedExample: group.worked,
    })) : lesson.units.map((unit) => ({
      syllabusId: unit.syllabusId,
      heading: unit.heading,
      objectiveIds: unit.objectiveIds,
      leadVisual: { type: unit.leadVisual.type, title: unit.leadVisual.title },
      coreExplanation: unit.coreExplanation,
      ...(unit.coreBlocks ? { coreBlocks: unit.coreBlocks } : {}),
      ...(unit.teachingBlocks ? { teachingBlocks: unit.teachingBlocks } : {}),
      method: unit.method ? { type: unit.method.type, title: unit.method.title } : null,
      workedExample: unit.workedExample ? { type: unit.workedExample.type, title: unit.workedExample.title } : null,
    })),
    practice: lesson.practice.map((question) => ({
      id: question.id,
      commandWord: question.commandWord,
      marks: question.marks,
      objectiveIds: question.objectiveIds,
    })),
    optionalPractice: lesson.optionalPractice.map(({id,commandWord,marks,objectiveIds,previousLesson,afterLesson})=>({id,commandWord,marks,objectiveIds,previousLesson,afterLesson})),
    practiceTiming: lesson.practiceTiming,
    examTiming: lesson.examTiming,
    reviewMenu: lesson.reviewMenu,
    examConnection: lesson.examConnection,
    pastPaperQuestions: lesson.pastPaperQuestions.map(({id,sourceRef,commandWord,marks,objectiveIds,syllabusCode,year,series,component,parts,qp,ms,inserts,sourceType,extractReview})=>({id,sourceRef,commandWord,marks,objectiveIds,syllabusCode,year,series,component,parts,qp,ms,inserts,sourceType,extractReview})),
  })),
  assets: assets.map((asset) => ({ path: `web${asset}`, sha256: sha256(join(reviewedAssetRoot, asset.replace(/^\//, ""))) })),
};
if (selectedSection) {
  const scopedSection = selectedSection;
  const previous = JSON.parse(readFileSync(join(root, 'scripts/course-v3-contract.json'), 'utf8'));
  // A teaching deck can retire shared-directory images as well as chapter-local
  // assets. Collect the old extract paths before replacing the lesson records.
  const retiredDeckPaths = (section3Only || section4Only || section5Only || section6Only || section7Only || section8Only) ? new Set([
    ...courseV3Lessons.filter(lesson => lesson.section === scopedSection && !lesson.presentation).flatMap(lessonUnitAssets).map(path => 'web' + path),
    ...previous.lessons.filter(lesson => lesson.section === scopedSection).flatMap(lesson => lesson.pastPaperQuestions)
      .flatMap(paper => [...paper.qp.extracts, ...paper.ms.extracts].map(extract => 'web' + extract.asset)),
  ]) : new Set();
  const replacements = new Map(contract.lessons.map(lesson => [lesson.sequenceIndex, lesson]));
  previous.lessons = previous.lessons.map(lesson => replacements.get(lesson.sequenceIndex) ?? lesson);
  const retiredSection2Assets = section2Only ? new Set([
    ...courseV3Lessons.filter(lesson => lesson.section === 2).flatMap(lessonUnitAssets).map(path => 'web' + path),
    ...section2DeckPapers.flatMap(paper => [...paper.qp.extracts, ...paper.ms.extracts].map(extract =>
      'web/assets/past-paper-questions/' + extract.asset.split('/').pop())),
  ]) : new Set();
  const retiredSection1Extracts = section1Only ? new Set(section1DeckPapers
    .filter(paper => /^E\d{3}$/.test(paper.id))
    .flatMap(paper => [...paper.qp.extracts, ...paper.ms.extracts])
    .map(extract => 'web/assets/past-paper-questions/' + extract.asset.split('/').pop())) : new Set();
  const belongsToSection = asset => asset.path.startsWith(`web/assets/course-v3/section-${scopedSection}/`) || asset.path.startsWith(`web/assets/past-paper-questions/s${scopedSection}-`)
    || (section1Only && (asset.path.startsWith('web/course-v3/section-1/') || retiredSection1Extracts.has(asset.path)))
    || (section3Only && asset.path === 'web/assessments/figures/logic-sectionCheck.svg')
    || (section2Only && (asset.path.startsWith('web/course-v3/section-2/') || retiredSection2Assets.has(asset.path)))
    || ((section3Only || section4Only || section5Only || section6Only || section7Only || section8Only) && (asset.path.startsWith(`web/course-v3/section-${scopedSection}/`) || retiredDeckPaths.has(asset.path)));
  const ownAssets = contract.assets.filter(belongsToSection);
  const retained = (section1Only || section2Only || section3Only || section4Only || section5Only || section6Only || section7Only || section8Only)
    ? previous.assets.filter(asset => !belongsToSection(asset)) : previous.assets;
  const merged = new Map(retained.map(asset => [asset.path, asset]));
  ownAssets.forEach(asset => merged.set(asset.path, asset));
  previous.assets = [...merged.values()];
  if (section8Only) for (const [id, owners] of Object.entries(contract.requirementOwners)) {
    if (id.startsWith('S8.')) previous.requirementOwners[id] = owners;
  }
  Object.assign(contract, previous);
}
for (let s = 1; s <= 8; s++) {
  if (!selectedSection || selectedSection === s) {
    writeIfChanged(join(outRoot, 'section-' + s, 'checks.html'), renderChecks(s, contract.lessons));
  }
}
// Build the shared contents from the merged contract, including lessons outside this rebuild.
write(join(outRoot, "index.html"), renderCourseIndex(contract.lessons));
// Use the same path order after a full render or a scoped merge.
contract.assets.sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
contract.pastPaperQuestionCount = contract.lessons.reduce((sum, lesson) => sum + lesson.pastPaperQuestions.length, 0);
contract.practiceQuestionCount = contract.lessons.reduce((sum, lesson) => sum + lesson.practice.length, 0);
contract.optionalPracticeQuestionCount = contract.lessons.reduce((sum, lesson) => sum + lesson.optionalPractice.length, 0);
write(join(root, "scripts", "course-v3-contract.json"), `${JSON.stringify(contract, null, 2)}\n`);
if (!selectedSection) {
  const syllabus = readFileSync(join(root, 'scripts/curriculum/coverage-review.tsv'), 'utf8')
    .trimEnd().split(/\r?\n/).slice(1).map(line=>line.split('\t'));
  write(join(root, 'docs/knowledge-coverage.tsv'), coverageTable(contract, assessmentBank, syllabus));
}
console.log(section8Only ? "Section 8: preserved the approved presentation and rebuilt the lesson redirects and course contract." : section7Only ? "Section 7: preserved the approved presentation and rebuilt lesson redirects, supplementary reading and the course contract." : section6Only ? "Section 6: preserved the approved presentation and rebuilt the lesson redirects and course contract." : section5Only ? "Section 5: preserved the approved presentation and rebuilt the lesson redirects and course contract." : section4Only ? "Section 4: preserved the approved presentation and rebuilt the lesson redirects and course contract." : section3Only ? "Section 3: preserved the approved presentation and rebuilt the lesson redirects and course contract." : section2Only ? "Section 2: preserved the approved presentation and rebuilt the lesson redirects and course contract." : section1Only ? "Section 1: preserved the approved presentation; rebuilt lesson redirects, model and course contract." : section12Only ? "Rendered Section 12: nine lesson pages, section overview and local browser assets." : section11Only ? "Rendered Section 11: twelve lesson pages, section overview and local browser assets." : section10Only ? "Rendered Section 10: fourteen lesson pages, section overview and local browser assets." : section9Only ? "Rendered Section 9: nine lesson pages, section overview and local browser assets." : section8Only ? "Rendered Section 8: eleven subsections, three checkpoints, six lesson pages and one shared Library DBMS." : `Rendered ${courseV3Meta.lessonCount} course pages, ${Object.keys(sectionMeta).length} sections, ${legacyMigration.sourceLessonCount} compatibility entries and ${assets.length} assets.`);
