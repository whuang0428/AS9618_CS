# Section 6 implementation and acceptance

## Real security images and control-logic review, 2026-12-07

The ridge-ending illustration and its detailed explanation were removed; biometrics now begins with its short definition before enrolment and comparison. Four sourced photographs/screenshots accompany the software firewall, hardware firewall, anti-virus and integrated anti-spyware explanations. Each image has its own named enlarge control and source/license credit. The firewall pair stacks on narrow screens. The lesson remains 17 materials, with all existing bookmarks and original paper extracts retained.

The knowledge review corrected four visible inconsistencies: a matched firewall rule can allow or block; the protected server receives inbound requests but sends outbound requests; the anti-virus diagram ends at RESPONSE rather than implying that a quarantined file executes; and the anti-spyware password explanation distinguishes actual prior disclosure from a precautionary change. Quarantine retains an isolated file, deletion removes it, and local spyware removal cannot recall information already disclosed. Hardware/software forms and host/network deployment are explained separately, while anti-virus and anti-spyware may be features of one product. Exact sources and the limits of each real image are recorded in the source review and asset manifest.

Independent browser acceptance exercised 52 scenarios across 1366 px and 390 px: ten firewall, twelve anti-virus and four anti-spyware cases at each width, including Back, Next and Reset. Both reading modes, all four named enlarge controls and the actual A4 output passed. Narrow-screen enlargement was corrected during review: images now retain their intrinsic pixel width in a keyboard-accessible horizontal viewport rather than shrinking inside the dialog. Each image can be reached at both ends with arrow keys and returns to its original position when closed, with no document-level horizontal overflow. Print review confirmed complete images, captions and firewall table rows. The three existing opt-in browser regressions also passed, including independent activity state, no-JavaScript reading and print-state restoration.

Final verification ran the Section 6, pedagogy and browser-assets suites: 95 collected, 92 passed, no failures, and three browser checks skipped in the default command then passed separately with the browser configured. Resource checks verify all four role-to-material mappings, source/credit records, dimensions and local SHA-256 hashes. New model checks cover inbound/outbound protected-server roles and all four disclosure/password-replacement combinations. The audit is complete for 267 materials, 181 objectives and 245 concepts, with no errors or pending reviews. All 47 Section 6 fingerprints and 15 runtime witnesses were independently verified; five material bodies changed and the other 42 stayed identical to the pre-change baseline. The 667 existing asset records are unchanged, with four new references added. `git diff --check` passed.

## Guided public/private key activities, 2026-12-07

Lesson 034 introduces key pairs, public-key encryption and digital signatures through three local interactive scenes. Teacher and office retain fixed positions; every key card names its owner, public/private role and purpose, including shared copies. Each step exposes one task and one explanation of at most 30 English words. Learners make decisions rather than simply advancing through paragraphs. Key definitions precede use, and selecting encryption/signing keys follows a short statement of the rule.

The key-pair activity distinguishes the copy holder from the key pair: the teacher holds a copy of the office's public key, which still matches the office's private key. The check asks which private key matches the copy, avoiding ambiguous ownership wording. Both original keys remain with the office. Choosing the private key displays the disclosure and offers a fresh example, without claiming a leaked copy can be recalled.

Back restores the previous activity state; Reset starts that activity again. Figure enlargement moves the same DOM and retains its listeners and state. The reading-mode switch preserves progress. Full explanations are folded after JavaScript initialisation; without JavaScript the complete worked route includes each actual action and the inactive action buttons are disabled. Printing opens those explanations and restores their prior state afterwards. The simplified exam description of encrypting/decrypting the digest remains in the signature's full explanation. Key cards and opaque signature token S1 are explicitly teaching models, not production cryptography.

The encryption scene retains both public-key cards in fixed positions after either selection, labelled “Used to encrypt · unchanged” and “Not used · unchanged”. Below them, the original mark leads through “Encrypt a copy” to separate ciphertext. Sending retains the teacher's local ciphertext; decryption retains the office's received ciphertext and adds the recovered mark. The interceptor visibly holds ciphertext and a public-key copy, but no private key.

Wrong-recipient encryption is identified immediately, with a choice to correct it or inspect the failed delivery. Sending that ciphertext leads directly to a diagnosis and a request for a fresh copy encrypted for the office. It never offers an impossible decryption question or gives the office the teacher's private key. Only ciphertext encrypted for the office enters the decryption choice, where both local keys are visible and the office's private key is the single valid answer.

Signing and verification retain all available keys and the received signature. The signature token does not expose its digest, and the receiver's newly calculated digest stays neutral until checked with the correct public key. A wrong verification key leaves the check unfinished and offers a retry. Correct verification of an altered delivery finishes with “Correct key · change detected” and a separate “Signature check: FAIL” result. Testing another delivery is explicitly a simulation; changing the verification key never repairs altered content.

The following card is a complete digital-signature flowchart, replacing the former comparison table and question while retaining its bookmark. Teacher, network and office occupy separate lanes. Message M branches into a readable copy and H(M); digest D and the teacher's private key feed signature generation. Only M and S cross the network. The receiver hashes the actual received M′ into D1 and uses the previously verified teacher public key to recover D2 from S, then compares the two. Failure to process the signature has its own rejection branch. The encrypt/decrypt wording is visibly marked as the simplified exam model. The vector diagram can be enlarged, scrolled horizontally on narrow screens, and printed without cropping; labels and arrows remain editable source.

The replacement diagram passed independent browser acceptance at 1366 px and 390 px in both reading modes, including enlargement and return of the same SVG, keyboard and wheel access to the right side, no-JavaScript display and absence of document-level horizontal overflow. The scroll hint precedes the diagram on narrow screens. All nodes, arrows, outcomes and the caption fit together on page 12 of the 30-page A4 lesson PDF; that page was rendered and visually inspected. The 15 existing runtime evidence trails were replayed after the change. Section 6 automated checks passed 43 tests with no failures; the three opt-in activity browser tests were not rerun for this static diagram replacement.

The three flows and the end-to-end diagram retain the 17-card lesson route and old unit, objective and signature-lab bookmarks. The digest and signing-key bridge remain short. Two visible transfer questions still reverse sender and receiver, using separate encryption/signing pairs. Lesson 036 retains its symmetric XOR experiment and links back to public-key encryption. Original paper extracts, existing security models and the other chapters are unchanged.

The shared renderer is used by both the browser and static generation. Pedagogy evidence for an interactive step records a valid action trail, the current content/controller/model fingerprint and an independent browser observation. Hidden fallback explanations do not substitute for visible teaching; prerequisite trails must precede the relevant decision on the same branch. The ledger samples wrong-recipient recovery and correct detection of tampering as well as the successful paths. Separate domain tests check all reachable branches for completion or recovery, local private-key use, visible key availability, solvable decryption questions, and the full message/key verification matrix; renderer text equality alone does not establish those properties.

The independent review first checked a decision matrix of each task, acting person, available keys, valid action, cryptographic result and recovery. It then recorded 22 browser observations against those teaching requirements, exercised all 32 reachable states at 1366 px and 390 px (64 state checks), and witnessed 15 exact runtime evidence trails. Every step had one short explanation and one task; no page errors, failed requests or horizontal overflow were observed. Back, Reset, Enter-key operation, enlargement, both reading modes, no-JavaScript reading and print expansion/restoration passed. Desktop and narrow screenshots included the wrong-recipient recovery, neutral digest before verification, wrong verification key, and correct detection of altered content. The three opt-in browser regressions also passed. These checks do not establish student learning outcomes or physical projection readability.

Final automated verification collected 92 tests: 89 passed, none failed, and the three opt-in browser tests were skipped in the default command and then passed with their browser environment configured. The 13 key-model tests include branch recovery and key-use constraints; the browser regressions exercise the formerly impossible decryption route and the altered-message/wrong-key combination. The pedagogy audit reports 267/267 materials, 181/181 objectives and 245 concepts, with no errors or pending reviews. All 47 S6 material fingerprints and 15 runtime witnesses were independently checked against the final source, including witnesses required by the wrong-recipient and altered-message task regression. Non-S6 ledger rows, original paper assets and the 667-record asset manifest are unchanged. `git diff --check` passed.

Run the optional browser regressions against a local server using an existing Playwright installation:

```sh
AS9618_BROWSER_BASE_URL=http://127.0.0.1:8773 \
AS9618_PLAYWRIGHT_MODULE=/path/to/playwright \
node --test scripts/course-v3-section6-key-browser.test.mjs
```

## Interaction and reading follow-up, 2026-12-01

All eight published experiment instances passed next/back/reset, 42 input/option changes, enlargement/return, navigation, reading-mode changes, parity bit controls and error recovery in Chrome; no click failure or page error was reproduced. Signature, firewall, block parity and checksum explanations now separate the process steps. The optional XOR recall uses short binary lines and separate rule/result/recovery items; the whole calculation fits at 390px. Desktop/narrow screenshots were inspected. Content-based resource URLs now prevent stale cached scripts/styles across Sections 4–8. The full integration run passed 600 tests, with no failures and one optional S5 public-PDF skip. No model meaning, original question or existing workspace was changed; trial teaching and physical projection remain unverified.

Reviewed 2026-11-16. Implements the approved [redesign plan](section-6-beginner-redesign-plan.md). Original question selection, source pages, assessment limits and crop provenance are documented in the [source review](section-6-source-review.md).

## Delivered teaching sequence

| Stable lesson | Numbered content | Classroom materials / questions |
|---|---|---:|
| 033 | 6.1.1 definitions and comparison; 6.1.2 data and system protection | 6 |
| 034 | 6.1.3 accounts, passwords, symmetric/public-key encryption, key pairs, signatures, authentication and security measures | 17 |
| 035 | 6.1.4 five threats; 6.1.5 prevention, detection, removal and recovery | 6 |
| 036 | 6.1.6 encryption and access rights; Security checkpoint | 11 |
| 037 | 6.2.1 validation/verification; 6.2.2 seven checks; 6.2.3 entry/transfer verification; Integrity checkpoint | 20 |

There are 47 teaching materials, two independent checkpoint title pages and 11 original question groups. The checkpoints total **20 marks** and **17 marks**. Full reading exposes the same content as Classroom; it does not create duplicate interactive instances. Seven validation panels form one continuous strip in Full reading and appear separately in Classroom.

### 2026-12-01 beginner explanations

The follow-up audit adds concrete connections within the existing materials. A labelled ridge ending illustrates one feature that a biometric reference template can record, without altering the NIST image or teaching a matching algorithm. Both encryption instances include a closed, optional recall tracing ASCII `M` through XOR with decimal 13 to hexadecimal `40` and back. It is a fixed worked example, independent of current experiment inputs, and remains outside required exam calculations.

Pharming recalls Lesson 014's DNS-to-web-request sequence and contrasts unchanged `school.example` with returned addresses `192.0.2.10` and `198.51.100.20`, both reserved documentation addresses. Virus signature labels now explicitly mean recognised malicious-code patterns, separate from digital signatures. The four format/length/presence/existence cards share one stated Student ID rule: two uppercase letters followed by four digits. Their presence and lookup examples now use `ZZ9999`, `AB0123` and `CD0345`. This removes a field-rule ambiguity without changing official question extracts or the meanings of the seven checks.

These follow-up additions retain the existing material count, experiment behaviour, objectives and checkpoints. `node --test scripts/course-v3-section6-*.test.*` passed 27 tests with no failures or skips. A direct model check confirmed byte 77 XOR 13 gives byte 64 (hexadecimal 40) and restores `M` with the same key; both recall disclosures start closed, and the DNS target bookmark exists. Scoped generation and browser checks are complete: the four revised S6 positions passed desktop/390px navigation, collapsed-answer and page-overflow checks. The ridge-ending label was enlarged after screenshot review and checked again at 390px. The full repository run passed 596 of 597 tests with no failures and one optional S5 public-PDF skip; final S5/S6/S8 display adjustments passed 144 of 145 checks with the same skip. `git diff --check` passed. Student trial teaching and physical projection remain unverified.

The existing encryption overview now precedes signatures. A changed school mark establishes the reason to sign; two computed digests separate content comparison from sender identity; the private/public key roles then lead into the complete signature experiment. The experiment starts with an unchanged message. A following contrast card asks learners to predict unchanged content, altered content and a wrong public key, then distinguishes a valid signature from a factually correct original mark. The simplified CIE encrypt-digest/decrypt-signature explanation and original paper extracts are retained.

The first firewall card fixes the direction, server and protocol and contrasts ports 443 and 22 using one allow rule and default denial. It explains what the port number identifies before the full experiment exposes location, connection state, direction and bypass controls. That experiment remains available as the next extension; the first activity does not require configuring all six inputs.

Four nearby understanding checks have separate, initially closed teacher explanations. They are part of the teaching route and close when leaving a classroom card. Acceptance requires learners to explain the changed state and transfer the idea to a new case; passing the source/model tests does not establish that learning outcome.

Seven experiment types are implemented: signature, firewall, anti-virus, anti-spyware, encryption, parity and checksum. Encryption has two independent instances sharing one model. One parity component provides Byte and Block tabs. Controls include previous step, next step and reset; changed inputs clear obsolete results. Figures, tables, experiments and original paper extracts can be enlarged. Enlarging moves the original DOM node, preserving experiment state and event handlers.

The 32 objective IDs, 26 original unit entries, five lesson URLs and existing practice/question bookmarks remain reachable. The old Lesson 033 E045 bookmark redirects to its new Security checkpoint position in Lesson 036. Additional original questions and teacher-written practice remain separate from the checkpoints. Original QP, hint, teacher explanation and official MS are disclosed separately; answers start closed and close when leaving a classroom card.

## Evidence and model boundaries

- Nine additional question groups have original QP/MS paths, PDF page numbers, crop geometry, marks and SHA-256 hashes; 26 crops preserve the necessary question context. Existing E045–E050 remain available, with narrower objective mappings where needed.
- User-account mechanisms and the data-versus-system counterexamples are labelled teaching explanations where no directly matching question was verified. The biometric source is an AI question; its training requirements are not imported into this section.
- The NIST fingerprint illustration has a local asset, source/credit and hash manifest. Matching is taught with a process diagram, rather than inferred from the illustration.
- Signature and XOR encryption are explicitly conceptual demonstrations, not production cryptography. The signature keeps the original signature when the transmitted message changes. Encryption does not prevent interception or deletion.
- Anti-virus updates improve recognition without promising detection of unknown samples. Removing spyware does not recall information already disclosed.
- Byte parity cannot locate an error and can miss an even number of bit flips. Block correction is explicitly conditional on a single-bit error; multi-bit counterexamples are included. Sender checking bits are retained independently of received data.
- Checksum uses the labelled example algorithm sum modulo 256; independent receiver recomputation can miss cancelling changes. Passing any check means only that the check found no error.

## Rebuild and automated checks

```sh
node scripts/render-course-v3.mjs --section6
node --test scripts/course-v3-section6-*.test.*
```

The scoped build updates the six S6 pages, S6 browser resources and the necessary contract entries. It does not regenerate other sections or the resource hub. Source files are the `course-v3-section6-{journey,materials,classroom,labs,models,extra-papers}` modules and styles under `scripts/`; generated browser files are under `web/course-v3/`.

The S6 suite passed **25 tests, 0 failures, 0 skips**. It checks sequence, coverage, mark totals, retained links, duplicate IDs, closed answers, local assets, original PDF/crop hashes, independent model instances, invalid-input handling and the specified error/correction scenarios. A separate read-only comparison confirmed all **1,197 unrelated tracked web files** and all **88 non-S6 lesson contract entries** unchanged.

The existing S5 regression suite (`node --test scripts/course-v3-section5-*.test.*`) passed 38 tests with no failures and one existing skip: the optional public-original PDF directory `AS9618_PAST_PAPER_PUBLIC_ROOT` was not configured. `git diff --check` passed.

## Browser acceptance

Local HTTP preview was inspected at 1366 × 768, 1920 × 1080 and 390 px width. All five lessons were checked in narrow Full reading: no document-level horizontal overflow or broken images. Tables and original extracts retain local scrolling/enlargement where required. No runtime errors were observed in the inspected pages.

Verified interactions:

- Classroom navigation, Full reading, the nine-topic overview and both checkpoint links; return to the current material after a mode round trip.
- Legacy E045 navigation, default-closed official answers and closing answers on the next question.
- Enlarged live signature with tampered/unchanged messages; state survives enlargement and return.
- Firewall default blocking and a permitted existing connection; updated/old anti-virus definitions; spyware removal with a retained remote copy.
- Encryption with an incorrect key and reset to the original inputs.
- Byte detection and inability to locate the bit; Block keyboard-tab switching, single-bit correction and the four-corner undetected case.
- Checksum cancelling changes and out-of-range input clearing the old result.
- Seven separately enlargable validation panels; responsive controls and keyboard parity tabs.

The final review corrected low-contrast table headings, narrow flow arrows, header overlap and classroom selection of a preceding card's visible tail. S6 disables the shared smooth scrolling so rapid mode/navigation changes use a settled reading position.

Print lifecycle logic was checked using the actual beforeprint/afterprint handlers for questions, answers and the current native-print state, including restoration of details and enlarged material. **Native print completion/cancellation was not verified**: the in-app browser's print preview blocked further automation; the temporary preview tab was closed. No physical printing was performed. Actual touchscreen hardware was not available; narrow layouts, 44 px controls, clicks and keyboard behavior were checked, but physical touch gestures remain unverified.

This change is local only. No commit, push or deployment was performed; the existing untracked `参考书籍/` directory was not modified.


## Integration verification, 2026-12-01

The scoped pages were regenerated. The combined Sections 4–8 suite passed 255 tests with no failures and one optional S5 public-PDF skip; the complete repository suite passed 590 with the same skip. Chrome verified signature verification for unchanged content, altered content and the wrong public key, then Reset restoring the original untampered state and key A. The revised digest and narrow signature screenshots were inspected. No browser script errors or page-level narrow overflow occurred in the checked views. The chapter sample remained readable without JavaScript. Physical projection and student trial teaching remain unverified.


## Concept identity and first-use audit, 2026-12-01

All44 active teaching materials were read with prior chapters and basic pseudocode treated as mastered. The audit separates first mention from required use, and default visible explanations from closed answers and no-JavaScript fallbacks. The existing digest/key/signature sequence, biometric enrolment, threat mechanisms and seven validation methods were retained with specific evidence.

The encryption/key explanation now precedes the first experiment. Firewall and checksum cards state what the control/check value is before their examples. The threat table uses an independently verified destination instead of introducing an unexplained certificate warning. Byte parity now starts with its rule and a precise route to the row/column construction before the learner uses Block or rectangle-error options. These changes preserve all44 materials, IDs, model behaviour and original questions. The28 targeted checks pass; independent semantic review and final integrated/browser acceptance are recorded separately. No student trial is claimed.

Final acceptance: all 44 materials independently passed; 32 objectives and 42 concepts have evidence, five issues are resolved and none remain pending. Firewall placement/connection-state and spyware evidence cites actual observed runtime steps, inputs and visible regions, bound to current source and independent-review hashes. Hidden no-JavaScript frames do not satisfy those references. The remaining teacher-written pharming answer now uses the already taught independent-contact precaution. GPT's in-app browser exercised all eight experiment instances in normal/enlarged views, including final states and reset. The combined automated results and limits are in [README](../README.md).
