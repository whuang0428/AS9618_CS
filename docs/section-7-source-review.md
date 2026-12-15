# Section 7 source verification

## Approved presentation · 14 December 2026

The [current source audit](../web/course-v3/section-7/papers/sources.json) lists 17 groups, 19 assessed parts and 55 marks. The [published register](../web/course-v3/section-7/papers/sources.json) identifies the source PDFs and 41 extracts. The [coverage notes](../teacher/index.html#goals/7) distinguish taught examples, recall and transfer. The eight teacher-written tasks carry a separate 30 marks.

## Historical record for the supplementary lessons

Updated on 2026-11-16 for the five-subsection rebuild. This is a working source record; student explanations and original QP/MS extracts remain separately labelled.

## Official syllabus and teaching scope

The current [Cambridge 9618 syllabus for 2027–2029](https://www.cambridgeinternational.org/Images/721397-2027-2029-syllabus.pdf) is **Version 3, published October 2026**. Its change log on printed page 48 lists a web-link update on page 43; Section 7 content has not changed. Section 7.1 is on printed page 25, while detailed AI learning methods are in A Level Section 18.1 on printed page 36.

The requested **7.1.1–7.1.5** labels are this course’s teaching subdivisions, not extra numbering printed in the official syllabus. They cover professional ethics and bodies, ethical conduct, copyright, software licensing, and AI applications and impacts. The local S7.01–S7.06 requirement IDs, 19 atomic objectives and 18 original knowledge units remain the coverage contract.

The local Version 2 PDF previously inspected remains a historical source, not the current version identifier:

- Path: `/Users/kw/Documents/Teaching/AS CS 9618/syllabus/9618-2027-2029-syllabus-v2.pdf`
- SHA-256: `c8a4c6d033c07c6d8025689abed5ef481d581c28bae640986d275303ed6c08bc`

The Version 3 text and change log were verified using the official web PDF. No byte-for-byte comparison with the historical local Version 2 file is claimed.

## Published question allocation

The new route displays **10 independently placed selections, 12 selected parts, 33 marks**, derived from the eight previously verified source groups. Splitting two combined groups does not add marks or repeat an assigned part.

| Teaching subsection | Selection | Original source | QP / MS pages | Marks | Direct focus |
| --- | --- | --- | --- | ---: | --- |
| 7.1.1 | E051 | 9618/13 O/N 2024, Q5(b) | 9 / 6 | 3 | Benefits of professional membership |
| 7.1.1 | E052 | 9618/12 O/N 2025, Q2(b) | 3 / 5 | 2 | Purpose of a professional code of conduct |
| 7.1.2 | E053 | 9618/12 O/N 2024, Q5(a) | 7 / 6 | 4 | Responsibilities towards colleagues and the public |
| 7.1.2 | E7D03B | 9618/11 O/N 2025, Q8(b) | 14 / 13 | 3 | Other ethical considerations on a school network |
| 7.1.3 | E054B | 9618/12 O/N 2024, Q5(b)(ii) | 7 / 6 | 2 | Why copyright protection is needed |
| 7.1.4 | E054A | 9618/12 O/N 2024, Q5(b)(i) | 7 / 6 | 3 | Source modification and paid maintenance |
| 7.1.4 | E7D01 | 9618/11 O/N 2024, Q7(a–b) | 13 / 9 | 4 | Benefits of shareware and commercial distribution |
| 7.1.5 | E055 | 9618/12 M/J 2025, Q3(a–b) | 5 / 6 | 6 | Reading/translation/speech process and social benefits |
| 7.1.5 | E7D02 | 9618/13 O/N 2025, Q7(a) | 12 / 11 | 2 | One ethical impact of classroom AI monitoring |
| 7.1.5 | E7D03C | 9618/11 O/N 2025, Q8(c) | 14 / 13 | 4 | Social impacts of AI homework help |

### Splitting combined questions

`scripts/course-v3-section7-paper-selections.mjs` records four child selections: E054A/E054B from E054, and E7D03B/E7D03C from E7D03. Their original PDF identities are unchanged. It contains selected parts, marks, source paths and hashes, crop geometry, extract dimensions and hashes, and teacher guidance appropriate to each selected part.

Ten new image extracts were produced from the original PDFs at 144 dpi. Required context remains present: E054B retains the shared business introduction; E7D03B retains Q8’s opening statement, which already supplies spreading malware. Unassigned adjacent parts are excluded from the child extracts. The original combined extracts remain in the repository for existing references.

Before recording the new crop reviews, the original PDF hashes and complete relevant pages were checked, visible glyph boundaries were checked, and all ten final extracts were visually inspected. No wording inside the source regions was edited or reconstructed.

## What the official schemes support

- **E051:** ethical guidelines and known standards, reputation/recognition or entry requirements, professional help or legal advice, and training to update skills. Each accepted point earns one mark, up to three. The teaching links a benefit to its practical value. The scheme does not establish that all membership grades or bodies promise identical services.
- **E052:** expectations of conduct, consequences, good practice or situation-specific rules, safe professional working, and public trust or reputation. Two accepted purpose points earn the available marks. A conduct code is not program source code.
- **E053:** fair treatment, constructive criticism, acknowledgement of contributions, help with development, protection of health/safety or personal information, and honest claims about software. There is a **two-mark cap for colleagues and a separate two-mark cap for the public**. The lesson develops actions and their effects; teacher-created alternative scenarios are not extra official marking points.
- **E7D03B:** privacy, avoiding cyberbullying and plagiarism, following network rules, lawful network use and avoiding unauthorised access. The question asks for three **other** considerations, because the opening context already supplies malware.
- **E054B:** identification of the author or ownership, legal consequences for unauthorised copying, and the scheme’s competition-related point. The main explanation develops ownership and legal protection. Encouraging investment can be discussed as teacher explanation, but is not claimed as another point listed by this specific MS.
- **E054A:** one mark for the intended category and up to two for accepted reasons, including source access/modification and the developer’s ability to earn income. The original scheme names OSI/FSF. These are organisations associated with the categories, not two individual licence documents.
- **E7D01:** shareware may allow trying before purchase, no initial cost, promotion by users and feedback. Commercial distribution may earn fees and usually provide support or well-tested software. Each part has a two-mark cap. There is no required one-user/one-developer split, and support/testing benefits are typical rather than universal guarantees.
- **E055:** image recognition/OCR converts image patterns to characters, language processing interprets/combines/translates text, and text-to-speech produces audio. The process has a four-mark cap; two social benefits have a separate two-mark cap. Benefits include help for people with visual impairments, language barriers or reading/learning difficulties. Its later licensing subquestion is not selected.
- **E7D02:** one developed ethical impact may concern identification of struggling students and timely support, personalisation, privacy or data sharing, pressure or anxiety. The question does not demand one positive and one negative impact.
- **E7D03C:** extra learning support, own-paced learning/confidence, less independent reasoning or collaboration, unequal access, inaccurate information, isolation/anxiety and other listed impacts. The MS awards accepted bullets up to four marks in total; it does not impose a fixed two-mark cap per impact or a compulsory positive/negative quota.

## Concept sources and terminology

The diagrams are original editable HTML/SVG, with explanatory text checked against these primary sources:

- [BCS Code of Conduct](https://www.bcs.org/membership-and-registrations/become-a-member/bcs-code-of-conduct/): professional duties, public interest, competence and integrity. The diagram introduces the organisation; the exam membership table is separately based on E051.
- [IEEE Code of Ethics, hosted by the IEEE Circuits and Systems Society](https://ieee-cas.org/about/ieee-code-ethics): professional integrity, public welfare, honest claims, competence, fair treatment and support for ethical conduct. The central IEEE page was blocked to the web retrieval tool; this official society reproduction was read instead. IEEE’s full name is Institute of Electrical and **Electronics** Engineers.
- [FSF’s four-freedoms handout](https://static.fsf.org/nosvn/posters/handout-four-freedoms.pdf) and [FSF’s explanation of free software](https://www.fsf.org/about/what-is-free-software): running, studying/changing, sharing original copies, and sharing modified versions. Source access supports study and modification. Freedom is distinct from a zero purchase price.
- [Open Source Definition](https://opensource.org/osd): source access plus modification and redistribution permissions, with applicable licence conditions. Merely publishing readable source is insufficient. The source explicitly permits commercial use and redistribution; commercial and proprietary are different properties.
- [WIPO copyright FAQ](https://www.wipo.int/en/web/copyright/faq-copyright): copyright protects expression rather than ideas, including program expression; protection generally arises without mandatory registration. E054’s wording must not become a claim that every programmer has to register a copyright.
- Google’s primary introductory material on [machine learning](https://developers.google.com/machine-learning/intro-to-ml/what-is-ml), [supervised learning](https://developers.google.com/machine-learning/intro-to-ml/supervised), and its [AI glossary](https://developers.google.com/machine-learning/glossary#artificial_intelligence): concept support for models, learning from examples, neural networks and learning categories. The AI material separates architecture from learning feedback, and training from later inference. Its invented labelled records, reward example and numerical comparisons are teacher-written, not empirical data or official marking schemes.

The software comparison deliberately distinguishes permissions, trial distribution and business activity. Its columns are overlapping descriptions, not four mutually exclusive legal categories. Actual support, term, deployment and redistribution rights must be read from the offered licence and service agreement.

## Search scope and assessment gaps

On 2026-11-16, the local archive was searched again across **18 Paper 1 question papers**: all three variants in May/June and Oct/Nov for 2023, 2024 and 2025. Ten AI-related question locations were found; they addressed recognition, speech, applications, social impacts or ethical impacts. Relevant selected answers were reread directly from seven original MS pages covering the eight original groups.

No direct question on AI’s **economic or environmental impacts**, or on **machine/supervised/unsupervised/reinforcement learning**, was found in this bounded sample. This does not claim that Cambridge has never assessed those topics elsewhere.

Economic and environmental impacts remain AS syllabus requirements and are taught with explicitly labelled teacher-written explanation and transfer checks. Learning terminology and relations are concept-level supporting material: detailed ML/DL/RL, supervised/unsupervised learning, neural networks, back propagation and regression occur in A Level Section 18.1. The S7 route does not introduce the A Level mathematical or algorithmic depth as an AS requirement.

The selected real questions also do not independently assess every FSF freedom, the names of both professional bodies, or a complete ethical-decision framework. Dedicated teacher-written checks cover those aspects. Source coverage does not determine syllabus importance.

## Verification record and limits

- Existing Section 7 baseline checks: **39 passed, 0 failed, 0 skipped**, including the fourteen original QP/MS PDF identities and extract checks.
- Existing original crops were fully reviewed in the 2026-09-29 source pass; they remain unchanged in this rebuild.
- New split selections: original hashes, context, part/mark totals, glyph edges and all ten final image crops were reviewed on 2026-11-16.
- New materials module: JavaScript syntax and import checks passed; each of 7.1.1–7.1.4 declares its original units and objectives.
- Generation, updated route tests and browser acceptance are recorded separately in the classroom review when the implementation is complete. A source review alone does not establish page layout or navigation quality.

No source archive file, original combined crop, deployment configuration or remote repository state was changed by this source work.

## 2026-11-19 Cambridge wording review

Reviewed the active five-subsection materials, lesson objectives and teacher-written practice, selected-paper explanations, and optional activity labels and output. This pass uses the local Version 2 syllabus directly (printed pp25 and 36) and original Cambridge QP/MS PDFs. A new download of the current official URL returned HTTP 403; this pass does not independently reverify the earlier Version 3 claim above. It does not claim that a term absent from this bounded source set has never appeared in any Cambridge document.

| Area | Wording aligned with Cambridge | Evidence read directly |
| --- | --- | --- |
| Professional ethics | Retain professional ethical body, code of conduct, fair treatment, constructive criticism, credit for contributions, public safety and honest software claims. No new compulsory ethical-decision formula is introduced. | Syllabus p25; 9618/13 O/N 2024 Q5(b), MS p6; 9618/12 O/N 2025 Q2(b), MS p5; 9618/12 O/N 2024 Q5(a), MS p6 |
| Commercial software | Teach the examined features: usually sold for a fee, no user access to source code, restrictions on alteration/sharing and installations, protection of intellectual property, and usually provided support/maintenance. The comparison explicitly identifies the Cambridge example. Retain the separate fact that open-source software or support can be sold, without using it to displace the features asked for in that question. | 9618/12 M/J 2025 Q3(c)(i), QP p6 and MS p6; 9618/11 O/N 2024 Q7(b), MS p9 |
| Free software / open source / shareware / copyright | Keep FSF and OSI names and source-access/modification permissions, trying before purchase, ownership and legal consequences. FSF and OSI remain identified as organisations rather than two individual licence documents. | Syllabus p25; 9618/12 O/N 2024 Q5(b), MS p6; 9618/11 O/N 2024 Q7(a), MS p9 |
| Reading and translation application | Replace the vague language-processing step with combining characters into words, matching words against a database in the source language, matching words in the selected language, and generating audio waveforms using text-to-speech. Apply this consistently to diagrams, practice, the optional demonstration and E055 teacher explanation. | 9618/12 M/J 2025 Q3(a), QP p5 and MS p6 |
| Social impacts | Name the **digital divide** alongside the plain-language explanation of unequal technology access. Retain privacy, personalisation, reasoning skills and communication consequences in context. | 9618/11 O/N 2025 Q8(b–c), MS p13; 9618/13 O/N 2025 Q7(a), MS p11 |
| AI background terminology | Use **artificial neural network**. State that the named learning methods themselves belong to A Level Section 18, rather than suggesting only detailed algorithms are beyond AS. Use “using the trained model” in the main training/use diagram; explain inference only as supporting terminology. | Syllabus pp25 and 36; AS Section 7 names AI, applications and social/economic/environmental impacts, while Section 18 names the networks and learning categories |

The additional commercial-licence part is terminology evidence only; question allocation, marks and official extracts are unchanged. Google/FSF/OSI/IEEE/BCS supporting explanations are not presented as Cambridge marking rules. IEEE retains its organisation's correct name, “Institute of Electrical and Electronics Engineers”; the syllabus's “Electronic” spelling is not silently copied into the organisation explanation.

Validation for the wording sources: seven edited MJS files passed `node --check`; `node --test scripts/course-v3-section7-models.test.cjs` passed all 14 tests after retaining the explicit warning that language processing is not guaranteed to recover an OCR error. Page regeneration, classroom checks and browser review are handled by the combined Sections 4–7 verification.

Combined verification completed on 2026-11-19: scoped pages regenerated and all 39 Section 7 tests passed. Browser spot-check of lesson-040 confirmed the commercial-software features, typical benefits and the distinction between the Cambridge example and wider licensing usage.

## 2026-12-01 Beginner route and Cambridge licence consistency

The commercial-software card and comparison now explicitly identify the Cambridge commercial-licence context. They retain payment, source-access restrictions, restrictions on alteration/sharing and installations, intellectual property protection, and usually provided support/maintenance from 9618/12/M/J/25 Q3(c)(i). The benefits from 9618/11/O/N/24 Q7(b) retain fees, usually available support and usually well-tested software. The original QP/MS extracts, selected question IDs, marks and objective IDs are unchanged.

The contrasting source-modification and paid-maintenance case is explained through Cambridge 9618/12/O/N/24 Q5(b)(i), whose scheme accepts OSI/FSF. Main teaching, comparison checks, S7-L03-Q5, commercial-licence practice, retained teaching sources, summary and REV-P1-S7-Q2 now use this question-specific explanation. A general business-activity definition no longer replaces the examined commercial-licence features. OSI material is supplementary where it explains compatible source permissions; it is not used as an alternative marking rule. The historical price/permissions bitmap and its generation record remain unchanged; its retained teaching description labels it supplementary.

Nine AI learning-method materials are retained in a closed optional background section within the introductory AI material. Their original identifiers and complete explanations remain present. Classroom Next moves from the AS AI introduction to impacts without traversing those nine materials. Full reading can expand the background, and old background bookmarks open and scroll to the requested material. No learning-method terminology has been added as a compulsory AS outcome.

Source-level verification: `node --test scripts/course-v3-section7-classroom.test.mjs scripts/course-v3-section7-models.test.cjs` passed 42 tests, including rendered-content checks, execution of the classroom controller for optional deep links and default navigation, licence wording in the final lesson/review objects, and unchanged official-extract/source identities. The generated-page portion of that run checked the existing pages, not a newly regenerated optional route. Page generation and browser verification are handled by the combined Sections 4–8 pass.


Integrated verification, 2026-12-01: regenerated S7 and the dependent Lesson 048 review through `--section7`; the command now refreshes that review and its contract entry as well as the four S7 routes. The complete test suite passed 590 tests, with zero failures and one optional S5 public-PDF skip. After the final practice wording clarification, all 42 S7 tests passed again. Chrome verified core-only AI navigation, all nine retained optional materials, automatic opening of a former background bookmark, both modes, 390px layouts, commercial-licence content, and the revised Lesson 048 exercise. Print-with-answers produced a readable PDF containing the paid-maintenance question and restored the previous page state. Current official 2027–2029 Version 3 syllabus Section 7 and the three cited commercial/open-source MS pages were checked in the preceding source-verification turn. No student trial or physical projector/printing test is claimed.
