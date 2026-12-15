# Section 6 source review

## Approved presentation · 14 December 2026

The [question-by-question source audit](../web/course-v3/section-6/papers/sources.json) records the six 2023–2025 sessions, QP and MS page numbers, marks, prerequisites and direct-evidence gaps. The [published extract register](../web/course-v3/section-6/papers/sources.json) identifies the 17 groups and their 46 images. These include two Paper 2 transfer questions on date checks and check digits. The notes below retain the sources and image credits from the supplementary lessons.


## Worm syllabus scope and real threat images, 2026-12-08

The live Cambridge [2027–2029 syllabus, Version 3](https://www.cambridgeinternational.org/Images/721397-2027-2029-syllabus.pdf#page=24) was checked against the [official update](https://www.cambridgeinternational.org/Images/747147-2027-2029-syllabus-update.pdf). Page 24, AS section 6.1, names malware (virus, spyware), hackers, phishing and pharming; neither worm nor worms appears in the complete document. Page 11 maps AS to Papers 1–2 and sections 1–12. The 2024–2025 and 2026 official syllabuses have the same p24 threat list. This supports treating worm as unlisted supplementary material, not claiming that the word can never appear in an examination scenario. No new compulsory worm topic was added.

Five original photographs/screenshots were inspected and copied locally with author, source, licence, dimensions and SHA-256 recorded in `scripts/course-v3-section6-teaching-assets.json`. These are static illustrations; no malware or scanning program was downloaded or run.

- **Virus (Windows):** a 9 August 2015 Microsoft Community contributor screenshot of Windows 10 Defender reporting Virus:Win32/Sality.AT. The Microsoft threat description independently identifies Sality.AT as a file-infector. The unchanged image supports detection, not a visible replication sequence or proof of complete removal. The migrated contributor is labelled Anonymous. Microsoft terms and the source are recorded; no Creative Commons or public-domain licence is claimed. External redistribution permission was not established by this source check.
- **Spyware:** FlippyFlink’s PyKeylogger example log, with its attribution and GPL screenshot terms retained. It shows typed text and application-window titles; the caption identifies demonstration data and does not invent a victim or secret installation.
- **Hackers:** Gordon Lyon’s historical Zenmap interface, licensed as a GPL screenshot on Commons. It shows services on a host, not a completed intrusion. The caption distinguishes authorised testing from an attacker finding targets; the original unauthorised-access explanation remains the teaching definition.
- **Phishing:** Chris Lappas’s CC BY-SA 4.0 screenshot of an English email impersonating Apple. The visible account-lock warning and verification button support the caption. The source’s partly obscured recipient details are preserved; no destination link was opened or added as a working lesson link.
- **Pharming:** CCPSupporter’s CC BY-SA 4.0 DNS-hijacking record. It supports the changed name-to-address mechanism only. The caption does not relabel this record as a confirmed fake-login or credential-theft incident; the existing pharming diagram supplies that complete process.

Each image remains unedited, and has a named enlarge control in the lesson. The presentation gives each image a separate screen so the original cannot crowd out the mechanism diagram. Full citations remain accessible in the figure’s source notes.

## Biometric examples beside the fingerprint image, 2026-12-08

A new source check searched the local **2023–2025 Paper 1** archive: May/June and October/November variants 11/12/13, 18 question papers and 18 mark schemes, totalling 491 pages. Keyword matches were checked against the original page images. **9618/11 M/J 2024 Q5(c)(ii), QP p12 / MS p6**, explicitly uses facial recognition as biometric authentication; **9618/11 M/J 2025 Q4(a), QP/MS p7**, also uses facial recognition to identify a customer and associate an account. E6S05 (9618/13 O/N 2025 Q5(d), MS p9) mentions biometrics without specifying a type. Speech-to-text for food orders, face detection for camera focus and face-to-face communication were excluded.

The short list next to **Fingerprint features in context** therefore labels facial recognition with its exact QP/MS reference, and fingerprint recognition and iris recognition as additional teaching examples. The latter two were not found as named methods in the checked set; this is not a claim about every historical paper. The local archive does not include 2021 or 2022, and no prediction of a future exam question is made. The NIST image and credit remain unchanged.

## Anti-spyware example simplification, 2026-12-08

The official MS pages were inspected again: **9618/13 M/J 2023 Q6(b), MS p9** supports scanning/checking a database of known spyware, removal or quarantine, and updates. **9618/13 O/N 2023 Q8(c), MS p9** supplies the broader anti-malware points of regular scans, quarantine/removal and definition updates. Their totals remain two marks for the two-software question and three marks respectively; the three demonstration steps are not labelled as three awarded marks. **E047: 9618/12 O/N 2023 Q5(c), MS p6**, and **E6S02: 9618/12 O/N 2025 Q5(e), MS p8**, explicitly associate spyware with secretly recording activity/keystrokes and sending records to another person.

The revised walkthrough therefore follows one installed spyware program: scan, identify a match with known spyware, then remove the detected program and stop its further recording/sending. It needs no configuration choices. The final reminder retains regular scanning and definition updates. Prior disclosure and replacement of an exposed password remain in the full explanation and a closed optional extension; no removal step claims to retrieve already sent information or clear every possible threat. The unchanged Microsoft screenshot remains labelled as a history view with no detected threat, not evidence of this simulated detection. All official extracts remain unchanged.

## Anti-virus example simplification, 2026-12-08

The official **9618/13 M/J 2023 Q6(b), MS p9** and **9618/13 O/N 2023 Q8(c), MS p9** were inspected again. They support scanning, comparing against known virus signatures/definitions, quarantine or removal, and regular definition updates. The former is a two-software question capped at two marks; the latter is capped at three marks. The three teaching steps are not labelled as one mark each. E6S04 (9618/13 M/J 2025 Q3(b), MS p6) also accepts anti-malware finding and deleting or quarantining malicious software.

The main example now fixes a file containing known pattern V1 and gives only a quarantine/delete choice. It shows scan, signature comparison and the chosen action. Regular scanning and keeping definitions updated remain visible. Quarantine retains the file in isolation; deletion removes the detected file. Unknown signatures, missed infections and recovery of previously damaged data are separate optional explanations. The preceding EICAR screenshot remains explicitly labelled a harmless test file; it is not the infected sample in the interactive example. Original QP/MS extracts are unchanged.

## Firewall example simplification, 2026-12-08

The official mark-scheme pages were inspected again before simplifying the activity. **9618/11 M/J 2024 Q5(c)(i), MS p6** awards up to three marks for comparing incoming/outgoing transmissions with criteria and blocking transmissions that do not meet them; examples include permitted or blocked ports and address lists. **E046 is a different question: 9618/12 M/J 2024 Q3(a)(i), QP/MS p5**. It allows one mark for naming a security measure and up to two for explaining it, including a firewall checking incoming connections against criteria and blocking specified ports. E046 excludes authentication.

The activity fixes the school web server and incoming direction, with a choice between ports 443 and 22. Its visible rule permits port 443 and blocks other ports. Three steps expose inspection, comparison and the resulting action. The surrounding explanation explicitly includes outgoing traffic, and the conclusion distinguishes permission under these rules from harmless contents. Host/network placement, established connections, bypass paths and first-match rules remain optional explanation; they are not presented as necessary steps in answering either three-mark question. Original QP/MS extracts are unchanged.

## Real security-product references, 2026-12-07

The standalone ridge-ending figure and explanation were removed. The biometric enrolment, feature-template comparison and authentication teaching remain. The [2027–2029 syllabus, Version 3, p24](https://www.cambridgeinternational.org/Images/721397-2027-2029-syllabus.pdf#page=24) names biometrics, firewall, anti-virus and anti-spyware; the removed detail is not a separately named requirement.

Four real reference images are stored locally with source pages, licenses, dimensions, SHA-256 hashes and visual checks in `scripts/course-v3-section6-teaching-assets.json`:

| Topic | Reference | What the picture supports |
|---|---|---|
| Software firewall | Historical Gufw interface, GPL 2 or later | Enabled firewall, default deny for incoming traffic, empty custom-rule list. The rule-entry controls are not active rules. |
| Hardware firewall | FortiGate 6501F appliance, Premeditated / Wikimedia Commons, CC BY-SA 4.0 | A real dedicated firewall with network ports; no configuration or performance is inferred from its appearance. The local file is Wikimedia's proportional 1280 px thumbnail. |
| Anti-virus | ClamTk / ClamAV EICAR test detection, GPL 2 or later / Artistic 1.0 | A test signature and quarantine/delete actions. EICAR is harmless; the foreground Analysis window contains several engines' reports, not only local ClamAV results. |
| Integrated anti-spyware | Microsoft Defender Antivirus / Windows Security, Microsoft screenshot permission | The Protection history page where protection actions can be reviewed. This particular image has no detected or quarantined threat. The whole screenshot and required Microsoft credit are retained. |

The [Canadian Centre for Cyber Security firewall guidance](https://www.cyber.gc.ca/en/guidance/firewall-security-considerations-itsap80039) distinguishes hardware/software implementation from network/host deployment: network firewalls can be software based. The classroom examples therefore do not make these categories equivalent. A matching rule's action may be allow or block; the port-rule experiment does not inspect file contents for malware.

[Microsoft's protection-history documentation](https://support.microsoft.com/en-us/windows/security/windows-security/protection-history-in-the-windows-security-app) distinguishes quarantine from removal. Its [anti-malware FAQ](https://support.microsoft.com/en-us/defender/antivirus-and-antimalware-software-faq) confirms that protection against viruses and spyware can be integrated into one product. The [EICAR reference](https://www.eicar.org/download-anti-malware-testfile/) establishes that the pictured sample is a test file. These sources support the mechanisms and captions, not product recommendations or additional exam requirements.

Reviewed 2026-11-16. The original 9618 question papers and mark schemes were read from the teacher-owned archive at `/Users/kw/Documents/Teaching/AS CS 9618/past-papers`. The search covered all 18 Paper 1 variants from May/June and October/November 2023–2025. This is a source and assessment review, not evidence that every taught detail has appeared in an examination.

## Checkpoint selections

The security checkpoint uses six groups for **20 marks**; the integrity checkpoint uses five groups for **17 marks**. The existing verified E045 and E049 extracts remain unchanged. Nine new groups and 26 original-page extracts are recorded in `scripts/course-v3-section6-extra-papers.mjs`.

| ID | Original paper and selected parts | Marks | QP / MS PDF pages | Assessed capability |
|---|---|---:|---|---|
| E045, retained | 9618/12 O/N 2023, 5(a), 5(b) | 2 | 8 / 5–6 | Define privacy and integrity. |
| E6S01 | 9618/13 O/N 2023, 8(b) | 2 | 12 / 8 | State one difference and one similarity between phishing and pharming. |
| E6S02 | 9618/12 O/N 2025, 5(e) | 3 | 8 context, 9 task / 8 | Identify one threat, describe it and name matching prevention. |
| E6S03 | 9618/11 M/J 2025, 7(b) | 5 | 12 / 11 | Explain signature creation and received-data digest comparison. |
| E6S04 | 9618/13 M/J 2025, 3(b) | 4 | 6 / 6 | Select different additional controls for transmitted and stored files. |
| E6S05 | 9618/13 O/N 2025, 5(d) | 4 | 6 context, 8 task / 9 | Explain two methods protecting customer data in a DBMS. |
| E6I01 | 9618/13 M/J 2023, 4(d)(i–iii) | 5 | 7 context, 8–9 tasks / 7 | Apply format/length rules; describe visual/double-entry checking; explain source-data limitations. |
| E049, retained | 9618/12 O/N 2025, 1 | 2 | 2 / 4 | Connect four verification methods to data-entry or transfer contexts. |
| E6I02 | 9618/11 M/J 2024, 5(b) | 5 | 11 / 6 | Complete a byte/block parity process description. |
| E6I03 | 9618/12 O/N 2025, 6(c)(i–ii) | 2 | 11 / 9 | Calculate an even-parity bit; locate a single altered bit in a parity block. |
| E6I04 | 9618/11 M/J 2025, 7(c) | 3 | 12 context, 13 task / 11 | Explain checksum generation, sending, recalculation and comparison. |

Only the named parts are assigned. Separate crops retain required shared scenarios without including unrelated answer tasks. E6I04 retains the original transfer-context sentence from 7(a); this is context, not an assigned additional question. E049 remains the whole four-connection task: two or three correct connections earn one mark, and all four earn two.

The module records explicit objective IDs, assessment focus and coverage limits. E6S02 maps directly to the spyware worked answer and threat prevention: the other four threats in its official scheme are alternative choices, not five simultaneously tested answers. E6S04 does not map to the data-versus-system requirement. E6I02 describes parity but does not assess calculation; E6I03 supplies that calculation and location evidence. E6I04 does not assess a numerical checksum calculation. E6I01 does not assess every validation rule.

## Evidence used to design teaching materials

| Teaching material | Verified source | What the source supports |
|---|---|---|
| Protect data and the computer system | 9618/13 O/N 2023, 3(a)(iii), 3 marks, QP/MS p4; 9618/13 M/J 2023, 6(b), 2 marks, QP p11/MS p9 | The first explicitly asks how firewall, encryption and passwords protect computer systems. The second asks for installed software protecting a computer from network threats. These support a paired data/system scene. E6S04 adds storage/transmission context but does not directly test why data and systems both need security. |
| Accounts and passwords | 9618/13 O/N 2023, 3(a)(iii); E6S05 | A correct password permits access and authentication prevents unauthorised access. No direct user-account mechanism question was found in this search window; account identity and credential-matching diagrams are teacher explanation. |
| Biometrics | 9618/11 M/J 2024, 5(c)(ii), 4 marks, QP p12/MS p6; E6S05 | Bank facial recognition: image capture, feature analysis and probability of a match. The first is an AI question with cross-section training points; it does not establish that the whole enrolment/template process was directly tested. |
| Firewall | 9618/11 M/J 2024, 5(c)(i), 3 marks, QP p12/MS p6; E046: 9618/12 M/J 2024, 3(a)(i), 3 marks, QP/MS p5 | Compare incoming/outgoing traffic against rules and block disallowed transmissions. E046 expressly excludes authentication and must not be used as signature, password or biometric assessment. |
| Anti-virus and anti-spyware | 9618/13 M/J 2023, 6(b), 2 marks, QP p11/MS p9; anti-malware: 9618/13 O/N 2023, 8(c), 3 marks, QP p12/MS p9 | Scan and compare with a definitions database; update definitions; quarantine/delete or prevent downloads. The M/J two-software task is two marks. O/N additionally supports regular scans and definition updates. |
| Virus and pharming | 9618/11 O/N 2025, 8(a), 2 marks, QP p14/MS p13 | Virus replication and damage; malicious redirection to a false site to obtain personal information. |
| Spyware and phishing | Retained E047, 9618/12 O/N 2023, 5(c), 4 marks, QP p8/MS p6 | Secret activity/keystroke collection and third-party disclosure; impersonation and induced disclosure through email. Each threat has a two-mark maximum. |
| Five threats and controls | E6S02; 9618/13 O/N 2023, 8(c), 3 marks, QP p12/MS p9 | The five-row MS supplies accepted alternatives; the latter supports reputable sources, backups, scanning/removal/updates, restricted privileges and removable-media precautions. |
| Encryption | Retained E048; 9618/11 M/J 2025, 7(a), 3 marks, QP p12/MS p11 | Encode with a key; intercepted ciphertext is unintelligible without decryption. Encryption does not prevent interception itself. |
| Access rights | E6S05; 9618/12 O/N 2023, 2(b), 4 marks, QP/MS p4 | Different users/tables have read-only, read/write or full permissions. Authentication and permission decisions are separate. |

The digital-signature scheme uses a simplified digest-encryption model. Teacher explanations label this model, show the receiver's independent hash and use a trusted sender public key for checking. The signature does not itself provide document confidentiality.

The anti-spyware row in the 2023/13 6(b) MS says “database of viruses” in its first option and “known spyware” in its second. Original source wording is retained; teacher explanations use spyware definitions. The pharming prevention alternatives in E6S02 are not a claim that any VPN or avoiding email links prevents every form of pharming. Teaching explanations tie controls to the route they can affect.

The seven validation checks and detailed checksum arithmetic remain teaching content even where these selected questions do not directly assess each rule or computation. A source gap means no matching question was verified in this search window, not that Cambridge has never examined it.

## Verification

- Rechecked original QP/MS identities, selected parts, marks and necessary shared context.
- Extracted unchanged original regions at 144 dpi; checked every crop boundary against visible glyph boxes.
- Visually reviewed all 26 final PNGs, including complete question tables, the parity grid and the circled official error location. The single erroneous bit is row 2, column 5; the standalone parity bit is 0.
- Recorded original PDF SHA-256, exact crop specifications and their hash, PNG SHA-256, dimensions and page numbers. The module validates crop metadata, PNG hashes, dimensions and mark totals on import.
- Rendered all nine records through the existing `renderPastPaperQuestion` interface. Separate teacher guidance and official schemes remain collapsed initially.
- This source work does not claim browser or full-site acceptance; the chapter integration checks report those separately.


## 2026-11-19 terminology review

Reviewed the active Lessons 033–037: all nine journey subsections, their teaching materials and tables, seven interactive models (including dynamic labels), base and enhanced explanations, Practice answers, and teacher guidance for the selected papers. The syllabus terminology was checked against printed/PDF page 24 of the locally available 2027–2029 Version 2 syllabus. This pass does not claim a fresh verification of the current online PDF version.

| Wording corrected | Preferred classroom wording | Direct Cambridge evidence |
|---|---|---|
| `stored password verifier` | Check whether the supplied password is correct for the user account. | 9618/13 O/N 2023, Q3(a)(iii), MS p4: correct password permits access and prevents unauthorised access. Password-storage implementation is not required for this description. |
| Abstract `sign`, `check` and `digest evidence` in the signature procedure and answers | Hash the message to produce a digest; **encrypt the digest** to create the signature; **decrypt the signature** at the receiver; hash the received message with the same algorithm; compare the two digests. | 9618/11 M/J 2025, Q7(b), MS p11. The simplified model remains explicitly identified; modern algorithm details do not replace the expected process description. |
| `Receiver’s public key` control label | `Public key used by the receiver`, with `Sender public key A` as the matching choice. | Preserves the sender/receiver key roles already taught; the cited 2025 scheme assesses the digest process without allocating a separate key-role mark. |
| `payload`, `credentials`, `traffic-policy decision`, `malware verdict`, `hash token` in the active explanation | Virus actions, passwords, firewall rules and digest values, respectively. | 9618/12 O/N 2023 Q5(c), MS p6; 9618/13 M/J 2023 Q6(b), MS p9; 9618/12 O/N 2025 Q5(e), MS p8; 9618/11 M/J 2025 Q7(b), MS p11. These are clarity changes, not a claim that Cambridge has never used the replaced words. |
| `checking digit`, `column-parity row`, diagram label `Column parity` | `check digit`; `parity byte` for the transmitted row containing column parity bits. | Syllabus p24 lists `check digit`; 9618/11 M/J 2024 Q5(b), MS p6 calls the transmitted checking byte a `parity byte`. |

Original QP/MS wording, extract images, source identities and hashes were not edited. Limits of the simplified models and error-detection methods remain stated. The existing parity-label assertion was updated to the corrected terminology; numerical model behaviour was unchanged.

Combined verification completed on 2026-11-19: scoped pages regenerated and all 25 Section 6 tests passed. Browser spot-check of lesson-034 confirmed the revised public-key label and all six signature steps; changing the message produces different digests and a failed comparison.
