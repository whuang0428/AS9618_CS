# AS9618 Assessment Bank

The active bank contains 12 section checks and two original 75-mark paper mocks. Questions test transfer and are not copied from lesson practice or Cambridge papers.

## Section 1: Information representation - cumulative check (20 marks)

### 1. calculate - 5 marks

A weather station stores a 2,048,000-byte log and displays temperature 26 using BCD. (a) Calculate the log size in MB, showing your working. [2] (b) Give the 8-bit BCD code for 26, showing each digit separately. [2] (c) Explain one reason to display its binary memory addresses in hexadecimal. [1]

**Answer and guidance:**

- Divide 2,048,000 by 1,000,000 bytes per MB.
- The log size is 2.048 MB.
- The digit 2 has BCD code 0010.
- The digit 6 has BCD code 0110, giving 0010 0110.
- Hexadecimal groups each four address bits into one digit, making the address more compact to read.

Award one mark for each distinct point, within the mark allocation for each part. Accept equivalent correct working and explanations. Do not award the same point twice.

### 2. calculate - 5 marks

The station needs the value of −6 − 3. (a) Calculate it using 8-bit two's-complement addition, showing both encoded operands and the retained result with its denary meaning. [3] (b) Explain whether signed overflow occurs. [1] (c) Explain why Unicode is more suitable than standard ASCII for notes in English and Chinese. [1]

**Answer and guidance:**

- Rewrite as −6 + (−3), using operands 11111010 and 11111101.
- The full sum is 1 11110111, so the retained result is 11110111.
- The retained result represents −9.
- No signed overflow occurs because −9 lies within −128 to +127.
- Unicode includes the required Chinese characters as well as English letters; standard ASCII does not.

Award one mark for each distinct point, within the mark allocation for each part. Accept equivalent correct working and explanations. Do not award the same point twice.

### 3. calculate - 5 marks

The station stores a 32 by 16 pixel bitmap at 4 bits per pixel and a vector line from (4,6) to (12,6), thickness 2. (a) Calculate the bitmap pixel-data size in bytes, showing your working; ignore headers. [2] (b) State the line endpoints and thickness after scaling all coordinates and thickness by 2. [2] (c) Explain why the vector line can be enlarged without bitmap pixelation. [1]

**Answer and guidance:**

- 32 × 16 × 4 = 2048 bits of pixel data.
- 2048 / 8 = 256 bytes.
- The scaled line joins (8,12) to (24,12).
- Its thickness becomes 4.
- Software redraws the line from its geometry at the new size instead of enlarging a fixed pixel grid.

Award one mark for each distinct point, within the mark allocation for each part. Accept equivalent correct working and explanations. Do not award the same point twice.

### 4. state - 5 marks

The station measures sound amplitudes 0.6 and 2.7. Its teaching model rounds to the nearest level from 0, 1, 2, 3, encoded as 00, 01, 10, 11 respectively. (a) State both quantised levels and their stored codes in order. [2] (b) A one-bit bitmap row is 0000000011111111. RLE stores each run as an 8-bit count and a 1-bit colour. Give its count-and-colour pairs, calculate the encoded size and decide whether it is smaller than the original 16-bit row. [3]

**Answer and guidance:**

- The quantised levels are 1 and 3.
- Their stored codes are 01 and 11 in that order.
- The pairs are (8, 0) and (8, 1).
- Two pairs require 2 × (8 + 1) = 18 bits.
- The encoded row is 2 bits larger; count overhead outweighs the saving.

Award one mark for each distinct point, within the mark allocation for each part. Accept equivalent correct working and explanations. Do not award the same point twice.

## Section 2: Communication - cumulative check (20 marks)

### 1. identify - 5 marks

A museum has one LAN in each of two cities and links the sites using a telecommunications provider. (a) Identify the overall network type and give a reason. [1] (b) Suggest client-server or peer-to-peer for centrally controlled ticket records and explain one benefit in this context. [2] (c) Each reception LAN uses a star with one switch. Compare the effect of one reception computer cable failing with the effect of the switch failing. [2]

**Answer and guidance:**

- The overall network is a WAN because it links LANs at geographically distant sites.
- Client-server is suitable for the ticket-record service.
- Central permissions or a managed shared copy allow staff to control access or keep ticket records consistent.
- One computer cable failure normally isolates that computer; the other switch links can still work.
- Switch failure prevents communication through the star for all computers attached to it.

Award one mark for each distinct marking point, up to the stated maximum for each part. Accept equivalent technically accurate explanations. Do not credit the same point twice.

### 2. compare - 5 marks

The museum needs exclusive cloud infrastructure for its collection catalogue and a 400-metre wired link through an electrically noisy workshop. (a) Compare who can use the underlying infrastructure in a public cloud and in a private cloud, then state one cost drawback of the option that meets the exclusivity requirement. [3] (b) Suggest copper or fibre-optic cable for the workshop and explain your choice using the stated conditions. [2]

**Answer and guidance:**

- Public-cloud physical infrastructure serves several customers.
- A private cloud is dedicated to one organisation and meets the exclusivity requirement.
- Dedicated private-cloud infrastructure normally costs more to operate or requires more specialist administration.
- Fibre-optic cable is suitable for the workshop link.
- Light in fibre is unaffected by the motors’ electromagnetic interference, or fibre can carry the signal over the long run with less attenuation.

Award one mark for each distinct marking point, up to the stated maximum for each part. Accept equivalent technically accurate explanations. Do not credit the same point twice.

### 3. calculate - 5 marks

A museum guide streams live video at 7 Mbit/s. The connection supplies 5 Mbit/s and the player has 48 Mbit buffered. (a) Calculate the time until the buffer empties, showing your working. [2] (b) The guide moves between outdoor locations every day. Suggest a dedicated line or cell phone network for internet access, justify the choice and state one limitation. [3]

**Answer and guidance:**

- The buffer loses data at 7 − 5 = 2 Mbit/s.
- Time until empty = 48 / 2 = 24 seconds.
- A cell phone network is suitable.
- Radio access through base stations supports movement without installing a fixed line at each location.
- Coverage, shared cell capacity, interference or radio conditions can limit performance.

Award one mark for each distinct marking point, up to the stated maximum for each part. Accept equivalent technically accurate explanations. Do not credit the same point twice.

### 4. identify - 5 marks

A museum laptop at 192.168.40.25/24 opens https://archive.example.org/exhibits/map.html. DNS returns 203.0.113.60. (a) Identify the domain name and describe the DNS operation. [2] (b) Explain whether the laptop sends the request directly within its subnet or to a router. [2] (c) Describe what the browser requests after contacting the web server. [1] Treat the returned 203.0.113.60 as a documentation address in this hypothetical network, with working routing and an appropriate IPv4 NAT arrangement supplied.

**Answer and guidance:**

- The domain name is archive.example.org.
- DNS resolves this domain name to the IP address 203.0.113.60.
- The laptop subnet is 192.168.40.0/24; the returned address has a different network prefix.
- The laptop sends the packet to a router for delivery outside its local subnet.
- The browser requests the web page or file exhibits/map.html from the web server.

Award one mark for each distinct marking point, up to the stated maximum for each part. Accept equivalent technically accurate explanations. Do not credit the same point twice.

## Section 3: Hardware - cumulative check (20 marks)

### 1. explain - 5 marks

Explain why a laser label printer with a dedicated built-in controller is an embedded system. Describe the two roles of its photosensitive drum and heated pressure rollers. Give one drawback if the dedicated controller needs a new, memory-intensive function.

**Answer and guidance:**

- The controller is a computer system built into the larger printer.
- It performs the dedicated task of operating the printer.
- The drum receives a charge pattern representing the page and attracts toner to the required areas.
- The heated pressure rollers fuse transferred toner to the paper.
- Limited memory or processing resources may make the new function require replacement hardware.

Award one mark for each listed point, or an equivalent correct response. Do not award the same idea twice.

### 2. explain - 5 marks

Explain why a handheld recorder uses RAM for changing sound samples, non-volatile firmware memory for start-up instructions, and a buffer between sampling and storage. State why PROM cannot be repeatedly updated and identify a ROM type that permits electrical rewriting.

**Answer and guidance:**

- RAM can be read and written repeatedly as the current samples are processed.
- Non-volatile firmware memory keeps the start-up instructions available after the power is removed.
- The buffer holds samples temporarily when sampling and storage transfer data at different rates.
- PROM is programmed only once, so it cannot support repeated updates.
- EEPROM permits electrical erasure and rewriting.

Award one mark for each listed point, or an equivalent correct response. Do not award the same idea twice.

### 3. explain - 5 marks

Explain how an automatic air pump uses a pressure sensor, a stored target and a motor to regulate tyre pressure. Explain what an accurate new reading shows if the motor fails and the pressure does not rise, and why displaying pressure alone is monitoring.

**Answer and guidance:**

- The pressure sensor supplies a reading of the tyre pressure to the controller.
- The controller compares that reading with the stored target and decides whether further pumping is needed.
- The motor is the actuator whose operation raises the physical pressure.
- An accurate unchanged reading provides feedback that pumping did not achieve the intended pressure rise; feedback does not itself repair the failed motor.
- A display only reports the measurement; by itself it does not change tyre pressure.

Award one mark for each listed point, or an equivalent correct response. Do not award the same idea twice.

### 4. construct - 5 marks

Construct a Boolean expression and draw a circuit for Q that is 1 when A is 0 and B is 1, or whenever C is 1. Construct the complete truth table in input order ABC = 000 to 111. Use NOT and two-input gates.

**Answer and guidance:**

Complete truth table

| A | B | C | Q |
| --- | --- | --- | --- |
| 0 | 0 | 0 | 0 |
| 0 | 0 | 1 | 1 |
| 0 | 1 | 0 | 1 |
| 0 | 1 | 1 | 1 |
| 1 | 0 | 0 | 0 |
| 1 | 0 | 1 | 1 |
| 1 | 1 | 0 | 0 |
| 1 | 1 | 1 | 1 |

![NOT A and B feed AND; its output and C feed OR to produce Q.](../web/assessments/figures/logic-sectionCheck.svg)

- Q = ((NOT A) AND B) OR C.
- A feeds NOT; its output and B feed a two-input AND.
- The AND output and C feed a two-input OR with final output Q.
- The truth table contains all eight input combinations in 000–111 order.
- The output column is 0, 1, 1, 1, 0, 1, 0, 1 in that order.

Award one mark for each listed point, or an equivalent correct response. Do not award the same idea twice.

## Section 4: Processor fundamentals - cumulative check (20 marks)

### 1. describe - 5 marks

(a) PC=160 and Memory[160] contains LDD 300. Describe the fetch, including the address, data and control buses, in a one-location-per-instruction model (3 marks). (b) An empty cache retains both A and B during reads A,B,A,B. State the hits/misses and explain the RAM-read count (2 marks).

**Answer and guidance:**

- (a) MAR receives 160 from PC. The address bus selects location 160 and PC advances to 161.
- (a) A read signal on the control bus causes the instruction to return on the data bus into MDR.
- (a) CIR receives the instruction from MDR and the CU decodes LDD.
- (b) The sequence is miss,miss,hit,hit.
- (b) Only the first A and B require RAM reads, giving two; later reads use retained copies.

Original marking guidance: award one mark per numbered point within the stated allocation. Accept equivalent correct explanations. A completed trace is evidence; its rows are not separate automatic marks.

### 2. give - 5 marks

(a) Give the complete pass-one symbol table for the supplied program (2 marks). (b) Give the resolved load and store instructions and explain why the data value 25 is not VALUE’s symbol-table address (2 marks). (c) Explain why execution ends before the data declarations (1 mark).

Initial ACC=0, IX=0, PC=60; comparison result unset. Data declarations are included below. No input is needed. Addresses are denary; each listed instruction or data item occupies one location.

```text
060  ENTRY: LDD VALUE
061  STO COPY
062  END
063  VALUE: 25
064  COPY: 0
```

**Answer and guidance:**

- (a) ENTRY=60.
- (a) VALUE=63 and COPY=64.
- (b) The instructions are LDD 63 and STO 64.
- (b) VALUE names address 63; 25 is the separate initial content at that address.
- (c) END at 62 returns control to the OS before addresses 63–64 would be fetched as instructions.

Original marking guidance: award one mark per numbered point within the stated allocation. Accept equivalent correct explanations. A completed trace is evidence; its rows are not separate automatic marks.

### 3. complete - 5 marks

Complete the supplied indexed-output trace. ASCII uppercase letters have consecutive codes from A (65) to Z (90). State the effective data address, loaded value and output, and show unchanged register state and termination (5 marks).

Initial ACC=0, IX=0, PC=30; comparison result unset. Memory[202]=72. No input is needed. Addresses are denary; each listed instruction or data item occupies one location.

```text
030  LDR #2
031  LDX 200
032  OUT
033  END
```

Trace table: state after each executed instruction

| Executed address | ACC | IX | Next PC | Last CMP/CMI | Memory write | Output this step |
| --- | --- | --- | --- | --- | --- | --- |
| Step 1 |  |  |  |  |  |  |
| Step 2 |  |  |  |  |  |  |
| Step 3 |  |  |  |  |  |  |
| Step 4 |  |  |  |  |  |  |

**Answer and guidance:**

Completed trace

| Executed address | ACC | IX | Next PC | Last CMP/CMI | Memory write | Output this step |
| --- | --- | --- | --- | --- | --- | --- |
| 30 | 0 | 2 | 31 | Unset | — | — |
| 31 | 72 | 2 | 32 | Unset | — | — |
| 32 | 72 | 2 | 33 | Unset | — | H |
| 33 | 72 | 2 | Return to OS | Unset | — | — |

- LDR sets IX=2 while ACC remains 0.
- LDX forms effective address 200+2=202.
- It loads Memory[202]=72 into ACC and keeps IX=2.
- OUT outputs ASCII H and retains ACC=72.
- The execution addresses are 30,31,32,33 with next PC 31,32,33,then return to OS.

Original marking guidance: award one mark per numbered point within the stated allocation. Accept equivalent correct explanations. A completed trace is evidence; its rows are not separate automatic marks.

### 4. use - 5 marks

An 8-bit interface byte uses bit 4 for ready and bit 2 for motor enable. It is stable during this sequence and writes replace the byte. Use the supplied program. State the AND test result and final stored byte for initial 00010001 (2 marks) and 00000001 (2 marks), then explain why reloading before OR is necessary (1 mark).

Initial ACC=0, IX=0, PC=100; comparison result unset. Start two independent runs at the PC above. Set Memory[900]=17 for run 1 and Memory[900]=1 for run 2. No input is needed. Addresses are denary; each listed instruction or data item occupies one location.

```text
100  LDD 900
101  AND B00010000
102  CMP #0
103  JPE DONE
104  LDD 900
105  OR B00000100
106  STO 900
107  DONE: END
```

**Answer and guidance:**

- Ready case: AND produces 00010000, which is not zero.
- The ready case stores 00010101.
- Not-ready case: AND produces 00000000, so JPE DONE is taken.
- The not-ready byte remains 00000001 because no store executes.
- Reloading recovers unselected original bits before OR sets bit 2; storing the AND result would corrupt the status.

Original marking guidance: award one mark per numbered point within the stated allocation. Accept equivalent correct explanations. A completed trace is evidence; its rows are not separate automatic marks.

## Section 5: System software - cumulative check (20 marks)

### 1. explain - 5 marks

A school computer runs an editor and a browser on one CPU core. Explain how the OS protects their separate working memory and uses CPU time while one waits for input. Yesterday's timetable was deleted, and another large file is fragmented on a magnetic disk. Identify an appropriate utility action for each of these two storage problems.

**Answer and guidance:**

- Memory protection restricts either process from overwriting the other process's allocated RAM.
- A process waiting for input is not ready to continue the dependent operation.
- The scheduler can allocate that interval to the other process if it is ready.
- Restore the timetable from an available backup containing yesterday's version.
- Use a defragmenter to bring separated HDD file blocks into more contiguous groups.

Award one mark per distinct point: memory protection (1), waiting and scheduling (2), and the two matched utility actions (2). Do not credit formatting as recovery.

### 2. explain - 5 marks

Two applications call a documented image routine in SharedImage.dll. Explain what this program library supplies and one development benefit of reusing it. Explain one disk-storage benefit and one maintenance benefit of the shared DLL, and state a condition needed when installing an updated version.

**Answer and guidance:**

- The library supplies existing image-processing code that the applications can call through its documented interface.
- Reuse reduces the need to design, implement and test that image-processing algorithm from scratch.
- A single shared library file can avoid an incorporated copy of the same code in every application executable.
- A suitable library correction can be deployed without recompiling each of the calling applications.
- The replacement must remain compatible with the interfaces and behaviour the callers expect; running callers may need to reload it.

Award one mark for each requested aspect. Accept another distinct development benefit, such as access to specialist, tested routines. Compatibility is required for the update claim.

### 3. identify - 5 marks

Identify the translator for a routine written in assembly language. A separate, completed high-level program will run repeatedly as a native executable: explain one reason for compiling it. For a Java program, describe the output of javac, the requirement on the destination computer, and how that destination can execute the translated code.

**Answer and guidance:**

- An assembler translates the assembly-language routine for its target instruction set.
- Compilation permits repeated execution of the resulting native build without retranslating the original source at every run.
- javac produces class files containing JVM bytecode.
- The destination requires a compatible JVM for its platform.
- The JVM interprets bytecode and may compile it just in time to native instructions.

Award one mark for each requested element. Do not describe a Java class file as native machine code that every processor executes directly.

### 4. describe - 5 marks

A student is editing a nested decision and tracing a wrong result. Describe five IDE features that meet these needs: suggest arguments for a routine call; highlight a missing keyword during entry; show nesting clearly; hide an unrelated block temporarily; and execute exactly the next statement while debugging.

**Answer and guidance:**

- Context-sensitive prompts display the routine's expected parameters at the call.
- Dynamic syntax checking flags the missing keyword as a language-rule violation.
- Pretty-printing applies consistent indentation to make the decision's nested structure visible.
- Code folding collapses the unrelated block in the editor while retaining its statements in the program.
- Single stepping advances execution by one statement and pauses again for inspection.

Award one mark for each matched feature and purpose. Hiding a block must not be described as disabling its execution.

## Section 6: Security, privacy and data integrity - cumulative check (20 marks)

### 1. explain - 5 marks

A clinic stores accurate medical records. A receptionist sends an unchanged copy to an advertiser without permission. Later, malware stops the clinic's computer from starting. Explain the privacy and integrity implications of the disclosure, then explain why the clinic needs both data protection and a recoverable computer system. [5]

**Answer and guidance:**

- The medical information has been disclosed to an unauthorised recipient, affecting privacy.
- The unchanged copy can retain accuracy and completeness, so the disclosure alone does not demonstrate lost integrity.
- The records need protection against unauthorised reading, alteration or loss.
- A computer that cannot start makes the processing service unavailable even if its data still exists.
- A trusted system backup or replacement computer allows staff to restore access to the records.

Award one mark for each distinct point applied to the clinic. Do not award an integrity breach merely for disclosure of unchanged data.

### 2. explain - 5 marks

An employee follows a fake payroll text-message link and enters a password. A colleague types the correct payroll address but a corrupted local lookup sends them to another site. Identify the threat in each case, explain the difference between the routes, and suggest one suitable precaution for each. [5]

**Answer and guidance:**

- The fake message is phishing.
- The corrupted lookup is pharming.
- Phishing persuades the user to follow a supplied route, while pharming redirects name resolution even for a correctly typed address.
- The first employee should use an independently known payroll address or verified support contact.
- The colleague's system should restrict and repair unauthorised changes to name-resolution settings.

Award one mark for each point. A generic instruction to be careful does not identify a precaution's mechanism.

### 3. describe - 5 marks

An online invoicing service loses an encrypted backup drive. It still has another encrypted copy and the key. An auditor may read invoices but cannot edit them. The service blocks unsolicited external administration connections. Visitors can request web pages only through an intermediary. Describe how a firewall blocks these administration requests and how a reverse proxy prevents direct contact with the internal web server. Explain how encryption protects the lost copy, how the service restores its invoices from the remaining copy and what the auditor can do. [5]

**Answer and guidance:**

- The firewall checks the destination port or service against its rules and blocks disallowed administration traffic.
- The proxy accepts the visitor's request and forwards a permitted request itself, so the visitor connects only to the proxy.
- Encryption turns backup plaintext into ciphertext that a finder without the required key cannot normally read.
- The service decrypts the remaining copy with the correct key to restore the invoices.
- The auditor may read invoices but may not modify or delete them.

Award one mark per point. Credit a rule and its action for the firewall and a separate connection made by the proxy for the second mark.

### 4. calculate - 5 marks

An identifier has data digits 7315. Calculate its check digit using weights 3,1,3,1 and append the digit that makes the weighted total a multiple of 10. Explain whether 73159 passes. Separately, a clerk copies source code BD507 as BD570 twice: explain the results of double entry and visual verification against the source. [5]

**Answer and guidance:**

- The weighted sum is 21 + 3 + 3 + 5 = 32.
- The check digit is 8, giving full identifier 73158.
- 73159 fails because supplied digit 9 differs from expected 8.
- Double entry accepts the two matching BD570 entries despite the repeated error.
- Visual comparison against BD507 reveals the transposed digits.

Award one mark per point. Use the supplied check-digit rule; do not add weights for the final check digit.

## Section 7: Ethics and ownership - cumulative check (20 marks)

### 1. Explain - 5 marks

In a test, a flood-warning system sounded no alarm when water rose above the danger level. A supervisor asks the programmer to omit this failure from the report. The council will use that report to decide whether to launch the system. Explain why professional ethics is needed, identify BCS and IEEE, and explain two ways membership of either body could help the programmer respond.

**Answer and guidance:**

- People exposed to flooding depend on the programmer's specialist judgement, so duties of honest disclosure help protect the public from a hidden safety risk.
- BCS is the British Computer Society.
- IEEE is the Institute of Electrical and Electronics Engineers.
- A professional code provides standards the programmer can cite when challenging concealment of the failed detections.
- Continuing development or experienced peers can help the programmer recognise limitations and obtain informed guidance on the fault.

Award one mark for each of the five requested points. Membership benefits must help the stated professional response; membership does not certify the warning system.

### 2. Explain - 5 marks

A mobile-app developer discovers that family photos are being made public despite a private setting. The developer can notify users and disable sharing until it is fixed, or hide the fault to avoid bad publicity. Explain one consequence for users and one for the company under each action, then justify a response.

**Answer and guidance:**

- Notification and disabling sharing allow users to stop further exposure of photos while the fault is repaired.
- The company must fund a fix and may face immediate criticism, but an honest response can support recovery of trust.
- Concealment leaves users unknowingly exposing personal photos and unable to protect themselves.
- If concealment is discovered, the company may face stronger complaints and loss of confidence because it knowingly withheld the problem.
- Notify and correct the problem because protecting affected users and enabling an informed choice outweighs merely hiding immediate bad publicity.

Award one mark per developed consequence and one for the justified response. Accept equivalent context-linked consequences; distinguish all four stakeholder/action combinations.

### 3. Justify - 5 marks

A charity must modify a scheduling program and share it with branches. Offer A uses an OSI-approved open-source licence permitting both acts if notices are retained. Offer B is a 15-day shareware trial with no modification rights. Justify one choice, state an obligation, explain a limitation of B, and explain why copyright remains relevant even with permission to share.

**Answer and guidance:**

- A permits the charity to adapt the source to its scheduling needs.
- A also allows branches to receive copies of the adaptation under the licence, meeting the distribution requirement.
- The charity must preserve the notices specified by A.
- B lacks the required modification right and its trial alone does not authorise continued use beyond 15 days.
- The rights holder retains copyright and can enforce its licence conditions; sharing permission does not make the program ownerless.

Award one mark per point. An alternative licence can only be justified if it meets the supplied requirements; inventing broader rights for B is not acceptable.

### 4. Evaluate - 5 marks

A bus service tests AI to recognise spoken destinations. It could make booking easier and reduce call-handling work, but speech from some passengers is often misrecognised and the service requires additional computing hardware. Evaluate the proposal using social, economic and environmental effects, one safeguard and a supported conclusion.

**Answer and guidance:**

- Voice booking could improve access, but frequent errors for some speakers may exclude those passengers or create wrong bookings.
- Reduced routine call handling can save staff time, while buying, integrating and maintaining the service adds costs.
- Operating and replacing the extra computing hardware consumes energy and materials, so its footprint must be considered.
- Offer confirmation of the recognised destination and an accessible human booking alternative to address recognition failures.
- Use a monitored service alongside that alternative only if testing shows acceptable booking accuracy across affected passengers and the benefits justify its costs.

Award one mark for each requested dimension, one for a risk-linked safeguard and one for a reasoned conclusion. Accept rejection or a conditional pilot when supported by the given evidence.

## Section 8: Databases - cumulative check (20 marks)

### 1. Explain - 3 marks

A volunteering service repeats VolunteerName and Phone in separate visit files. It proposes Volunteer(VolunteerID, VolunteerName, Phone) and Visit(VisitID, VolunteerID, VisitDate). Each visit has one volunteer, who may make many visits. Explain how this reduces inconsistent phone numbers, draw the relationship with its cardinalities, and state the referential-integrity rule for Visit.VolunteerID.

**Answer and guidance:**

- A single Volunteer row holds the phone number, so an update need not be repeated across visit files that could otherwise disagree.
- Show Volunteer 1 — many Visit, with the identifiers marking the respective entity keys.
- Every non-null Visit.VolunteerID must match an existing Volunteer.VolunteerID. This service also requires a volunteer for every visit, so the field cannot be null.

Award one mark for each requested element. Accept a clearly labelled equivalent E-R notation.

### 2. Explain - 4 marks

Task(TaskID, TaskName, TeamID, TeamName) has atomic values and primary key TaskID. A team has one name and can own many tasks. Explain why the relation meets 2NF but fails 3NF, and produce a 3NF design with its keys and reference.

**Answer and guidance:**

- The stated single-attribute key has no proper subset on which a partial dependency could occur, so with atomic values the table meets 2NF.
- TeamName depends on the non-key TeamID, creating a transitive dependency from TaskID and violating 3NF.
- Create Team(TeamID PK, TeamName).
- Retain Task(TaskID PK, TaskName, TeamID FK referencing Team.TeamID).

Award one mark per point; moving TeamName without keeping the reference is incomplete.

### 3. Describe - 4 marks

A college DBMS must record field definitions, execute a tutor's query, prevent tutors changing payroll records, and recover after storage failure. Describe one DBMS feature or tool for each of these four needs.

**Answer and guidance:**

- The data dictionary records metadata such as each field's type and constraints.
- The query processor interprets and plans the tutor's query and coordinates execution.
- Individual or group access rights can allow teaching access while withholding payroll modification permission.
- A tested backup and restore procedure restores data after the failed storage is replaced; its recovery point depends on the available backup and log strategy.

Award one mark for each correctly matched need and mechanism; four names without their uses are insufficient.

### 4. Describe - 3 marks

Describe the effect of the supplied SQL, identify its language category, and state the permitted values for Code and the constraint on RouteID. No INSERT statement has been executed.

Supplied SQL definition

```text
CREATE TABLE Route (RouteID INTEGER, Code VARCHAR(6), PRIMARY KEY (RouteID));
```

**Answer and guidance:**

- This SQL DDL creates the Route table definition; it does not insert route records.
- Code is a character string with a maximum length of six characters.
- RouteID is an integer primary key, so values must be unique and not null.

Award one mark per point, distinguishing structure creation from data insertion.

### 5. Write - 4 marks

Write a query returning the name and total paid receipt amount of each stall with at least one paid receipt, ordered by stall name. Use an INNER JOIN and GROUP BY. Give the exact result using the supplied tables.

Stall

| StallID (PK) | StallName |
| --- | --- |
| 1 | Art |
| 2 | Food |
| 3 | Games |

Receipt

| ReceiptID (PK) | StallID (FK) | Amount | Paid |
| --- | --- | --- | --- |
| 10 | 1 | 12 | TRUE |
| 11 | 2 | 5 | TRUE |
| 12 | 1 | 8 | FALSE |
| 13 | 2 | 7 | TRUE |

**Answer and guidance:**

```sql
SELECT Stall.StallName, SUM(Receipt.Amount) AS Total
FROM Stall INNER JOIN Receipt ON Stall.StallID = Receipt.StallID
WHERE Receipt.Paid = TRUE
GROUP BY Stall.StallID, Stall.StallName
ORDER BY Stall.StallName;
```

Expected result

| StallName | Total |
| --- | --- |
| Art | 12 |
| Food | 12 |

- INNER JOIN matches Stall.StallID with Receipt.StallID.
- WHERE selects only Paid = TRUE records.
- SELECT requests StallName and SUM(Amount), with the stall grouping fields and alphabetical StallName ordering.
- The result contains (Art, 12) and (Food, 12); Games has no matching receipt.

Award one mark per point. A different valid grouping syntax is acceptable if it gives the requested defined result.

### 6. Write - 2 marks

Receipt 12 has now been paid. Write the SQL needed to record this change, identify whether it is DDL or DML, and state what happens to the other receipts.

**Answer and guidance:**

```sql
UPDATE Receipt SET Paid = TRUE WHERE ReceiptID = 12;
```

- UPDATE Receipt SET Paid = TRUE WHERE ReceiptID = 12; targets the required field and record.
- This is DML maintenance; the other receipt records remain unchanged.

Award one mark for the complete targeted update and one for its category and effect.

## Section 9: Algorithm design and problem-solving - cumulative check (20 marks)

### 1. produce - 5 marks

A school allocates study rooms by capacity and current availability. Room R1 has capacity 4 and is free; R2 has capacity 8 and is occupied. Produce a table model for choosing a free room large enough for a group. Explain why wall colour can be omitted and decompose allocation into selecting, checking and confirming a room.

**Answer and guidance:**

One suitable room model

| RoomID | Capacity | Occupied |
| --- | --- | --- |
| R1 | 4 | FALSE |
| R2 | 8 | TRUE |

- The model records RoomID, Capacity and Occupied (or equivalent availability state).
- It correctly represents R1 as capacity 4 and free, and R2 as capacity 8 and occupied.
- Wall colour does not affect capacity or availability under the stated choice rule.
- One part receives the requested group size and selects a candidate room.
- A checking part compares capacity and availability; confirmation uses the accepted room identifier.

Award one mark for each listed independent point, accepting equivalent correct solutions. Apply the rules and data stated in this question.

### 2. write - 5 marks

A printing algorithm inputs a document title and a positive whole-number page count, calculates Cost at 0.04 per page and displays the title and cost. Write an identifier table for Title, Pages and Cost. Explain what makes the steps an algorithm and state the result for a 25-page document named Notes.

**Answer and guidance:**

- Title: STRING, the document name to display.
- Pages: INTEGER, the entered number of pages.
- Cost: REAL, the calculated charge in currency units.
- The described solution specifies an ordered input, multiplication and output rather than leaving the processing rule undefined.
- The displayed result is Notes and 1.00.

Award one mark for each listed independent point, accepting equivalent correct solutions. Apply the rules and data stated in this question.

### 3. write - 5 marks

Write successive refinements of this structured English into complete pseudocode: obtain the page counts of exactly three documents, total them, and display the total once. Give an intermediate Input–Process–Output (IPO) outline before the final algorithm, and state the output for page counts 12, 5 and 8. Assume non-negative integer inputs.

**Answer and guidance:**

```text
DECLARE Index : INTEGER
DECLARE Pages : INTEGER
DECLARE TotalPages : INTEGER
TotalPages <- 0
FOR Index <- 1 TO 3
    INPUT Pages
    TotalPages <- TotalPages + Pages
NEXT Index
OUTPUT TotalPages
```

- An intermediate outline separates obtaining the counts, accumulating them and reporting the sum.
- TotalPages is initialised to 0 before repetition.
- Exactly three page counts are input and each is added to TotalPages.
- OUTPUT TotalPages occurs after the completed loop.
- The supplied page counts produce 25.

Award one mark for each listed independent point, accepting equivalent correct solutions. Apply the rules and data stated in this question.

### 4. write - 5 marks

Write a condition for entry when Age is at least 16 and Permission is TRUE. Complete the results for (15, TRUE), (16, FALSE), (16, TRUE) and (18, TRUE). Explain the error in using Age = 16 and write the condition for refusing entry.

**Answer and guidance:**

- The entry condition is (Age >= 16) AND Permission.
- The first two cases are FALSE because age or permission fails.
- The last two cases are TRUE because both requirements hold.
- Age = 16 would incorrectly exclude older people with permission.
- Refusal can be expressed as (Age < 16) OR NOT Permission.

Award one mark for each listed independent point, accepting equivalent correct solutions. Apply the rules and data stated in this question.

## Section 10: Data types and structures - cumulative check (20 marks)

### 1. write - 5 marks

Write pseudocode for the following task. A stock record must store ItemName, UnitPrice and Available. Available records only whether the item can be sold now. No quantity is needed. Define StockRecord with suitable types, declare Item of that type and write an assignment that sets its price to 4.75.

**Answer and guidance:**

```text
TYPE StockRecord
    DECLARE ItemName : STRING
    DECLARE UnitPrice : REAL
    DECLARE Available : BOOLEAN
ENDTYPE
DECLARE Item : StockRecord
Item.UnitPrice <- 4.75
```

- TYPE StockRecord and ENDTYPE enclose the field definitions.
- DECLARE ItemName : STRING.
- DECLARE UnitPrice : REAL and DECLARE Available : BOOLEAN.
- DECLARE Item : StockRecord.
- Item.UnitPrice <- 4.75.

Award one mark for each listed point. Accept equivalent correct declarations, algorithms and explanations that satisfy the stated task.

### 2. write - 5 marks

Write an array declaration for the following task. Each of three teams receives one INTEGER score in each of four rounds. Store every score. Declare a suitable array, describe complete nested traversal, and give its capacity. Separately, give the first matching 1-based position for target 6 in [4,6,2,6] and the result of one ascending bubble-sort pass on that array.

**Answer and guidance:**

- DECLARE Score : ARRAY[1:3, 1:4] OF INTEGER.
- Loop over teams 1 to 3 and rounds 1 to 4, processing Score[Team, Round].
- The inclusive bounds give 3 × 4 = 12 elements.
- Linear search finds target 6 first at index 2.
- One bubble-sort pass produces [4,2,6,6].

Award one mark for each listed point. Accept equivalent correct declarations, algorithms and explanations that satisfy the stated task.

### 3. explain - 5 marks

A saved register contains the lines Ada, a blank line, and Dan. Explain why file storage is needed between sessions, describe safe reading of every line and give the line count. State the mode for adding Eve without losing existing lines.

**Answer and guidance:**

- The file retains the register after the running program's variables cease to exist.
- Open the file FOR READ and test NOT EOF before each READFILE.
- Read and process each line, then close the input file after the loop.
- The count is 3 because the blank line is still a line.
- Use APPEND to add Eve while keeping existing contents.

Award one mark for each listed point. Accept equivalent correct declarations, algorithms and explanations that satisfy the stated task.

### 4. explain - 5 marks

Explain suitable data structures for the following tasks. A printer processes jobs in arrival order; an editor undoes its latest change; a playlist inserts tracks between known neighbours. Suggest suitable ADTs and explain their access rules. State what an ADT specifies and how an array-backed linked list represents its links.

**Answer and guidance:**

- A queue serves the printer's earliest waiting job first (FIFO).
- A stack removes the editor's latest remaining change first (LIFO).
- A linked list permits playlist insertion by updating neighbour links without shifting every later track.
- An ADT specifies a collection of data and the operations on those data.
- An array implementation stores node data and next-node indices, with a head index and a null-link convention.

Award one mark for each listed point. Accept equivalent correct declarations, algorithms and explanations that satisfy the stated task.

## Section 11: Programming - cumulative check (20 marks)

### 1. write - 5 marks

Write pseudocode for this design: input a non-negative integer Quantity of items costing 2.50 each; calculate complete packs of 6, loose items and the total cost; output all three. Declare the data and use a constant for the price. State the outputs for Quantity 14.

**Answer and guidance:**

```text
CONSTANT Price = 2.50
DECLARE Quantity, Packs, Loose : INTEGER
DECLARE Cost : REAL
INPUT Quantity
Packs <- Quantity DIV 6
Loose <- Quantity MOD 6
Cost <- Quantity * Price
OUTPUT Packs, Loose, Cost
```

- Declare Quantity, Packs and Loose as INTEGER and Cost as REAL; use CONSTANT Price = 2.50.
- INPUT Quantity precedes all calculations using that value.
- Packs <- Quantity DIV 6 and Loose <- Quantity MOD 6 split the whole quantity.
- Cost <- Quantity * Price and OUTPUT Packs, Loose, Cost report the required results.
- Quantity 14 produces 2 complete packs, 2 loose items and cost 35.

Award one mark for each listed independent point. Accept equivalent correct pseudocode and explanations that implement the stated rules.

### 2. calculate - 5 marks

LENGTH(S) returns a string's length; MID(S, Start, Count) returns Count characters starting at one-based Start. INT(X) takes the integer part and RAND(N) returns a real from 0 inclusive to N exclusive. For S = "SCIENCE", calculate LENGTH(S), MID(S, 2, 3), MID(S, 2, 3) & "!" and INT(7.8). Write an expression generating an integer from 1 to 10 inclusive.

**Answer and guidance:**

- LENGTH(S) is 7.
- MID(S, 2, 3) is "CIE".
- The concatenation produces the STRING "CIE!".
- INT(7.8) is 7.
- INT(RAND(10)) + 1 produces the specified integers.

Award one mark for each listed independent point. Accept equivalent correct pseudocode and explanations that implement the stated rules.

### 3. describe - 5 marks

A program inputs exactly three valid integer ratings. It initialises Count to zero. For each rating it tests Rating >= 4 to increment Count, then tests the same unchanged Rating >= 4 again to output "High". It outputs Count at the end. Describe an efficient control structure that retains all these outputs, justify the loop and state the final Count for ratings 3, 4, 5.

**Answer and guidance:**

- A FOR loop is suitable because the three iterations are known in advance.
- Keep Count <- 0 before the loop, with one new INPUT Rating in each iteration.
- Use one IF Rating >= 4 block containing both the increment and OUTPUT "High".
- Combining the unchanged comparison removes one test per iteration while preserving both true-branch actions.
- OUTPUT Count remains after the loop and gives 2 for 3, 4, 5.

Award one mark for each listed independent point. Accept equivalent correct pseudocode and explanations that implement the stated rules.

### 4. explain - 5 marks

The supplied parking program receives positive integer hours until sentinel 0 and charges 3 per hour. Explain the interfaces and value flow: identify the parameter and argument in Charge(Hours), describe its return, explain both AddCharge parameter modes, and state the final output for 3, 2, 0.

Use this complete program for the question.

```text
FUNCTION Charge(Hours : INTEGER) RETURNS INTEGER
    RETURN Hours * 3
ENDFUNCTION
PROCEDURE AddCharge(BYVAL Amount : INTEGER, BYREF Total : INTEGER)
    Total <- Total + Amount
ENDPROCEDURE
DECLARE Hours, Total : INTEGER
Total <- 0
INPUT Hours
WHILE Hours <> 0
    CALL AddCharge(Charge(Hours), Total)
    INPUT Hours
ENDWHILE
OUTPUT Total
```

**Answer and guidance:**

- Hours in the function header is a formal parameter; Hours in the caller supplies the argument value, despite using the same spelling.
- Charge returns an INTEGER fee using RETURN Hours * 3, which supplies the Amount argument to AddCharge.
- Amount is BYVAL because the procedure only needs a copy of the fee.
- Total is BYREF so each addition changes the caller's running total.
- The final output is 15 for sessions of three and two hours.

Award one mark for each listed independent point. Accept equivalent correct pseudocode and explanations that implement the stated rules.

## Section 12: Software development - cumulative check (20 marks)

### 1. explain - 5 marks

(a) A museum needs a prototype interface in ten days and staff can review it daily. Explain why RAD could suit this project and give one limitation (3 marks). (b) In the ticketing program, the parent module Main calls ReadTicket and PrintTicket. TicketID is obtained by ReadTicket and supplied to PrintTicket. Describe the hierarchy and data transfers (2 marks).

**Answer and guidance:**

- (a) Rapid prototyping provides an early interface for the museum staff to inspect.
- (a) Time-boxed work and daily staff feedback fit the short prototype deadline.
- (a) Frequent changes still require scope control, or the time box may not deliver the intended usable features.
- (b) The controlling parent sits above the two modules it calls.
- (b) TicketID flows from ReadTicket to the parent and then from the parent to PrintTicket.

Award one mark per numbered point, up to the stated subpart allocation. Accept equivalent correct charts, wording and pseudocode that satisfy the supplied requirements.

### 2. state - 5 marks

(a) A scanner begins Ready. scan changes Ready to Busy, and finish changes Busy to Ready. State the state after each event in the sequence scan, finish. What would a state-transition diagram for this scanner show? (2 marks). (b) A pass-selection program uses IF Mark > 40 THEN OUTPUT "Pass" ELSE OUTPUT "Fail" ENDIF; the requirement says 40 or more passes. Give a revealing input, its actual and expected result, and a correction (3 marks).

**Answer and guidance:**

- (a) The states are Busy and then Ready.
- (a) The diagram records persistent scanner conditions and the events that change them.
- (b) Mark 40 exposes the defect.
- (b) The actual output is Fail whereas Pass is required.
- (b) The Pass condition must include equality: Mark >= 40.

Award one mark per numbered point, up to the stated subpart allocation. Accept equivalent correct charts, wording and pseudocode that satisfy the supplied requirements.

### 3. identify - 5 marks

(a) A tester checks branches using the source code, while a customer checks contracted reports. Identify the appropriate testing approach or method for each (2 marks). (b) Distinguish the role of a test strategy from a test plan (1 mark). (c) An integer reservation count must be 1–6 inclusive. Give values at and immediately outside both limits, with expected outcomes (2 marks).

**Answer and guidance:**

- (a) Source-based branch checks use white-box testing.
- (a) Checking contracted reports for customer approval is acceptance testing.
- (b) A strategy coordinates the overall approach; a plan specifies individual cases and records expected and actual outcomes.
- (c) 0 is rejected and 1 is accepted at the lower boundary.
- (c) 6 is accepted and 7 is rejected at the upper boundary.

Award one mark per numbered point, up to the stated subpart allocation. Accept equivalent correct charts, wording and pseudocode that satisfy the supplied requirements.

### 4. identify - 5 marks

(a) A school repairs an incorrect report total and adds a requested configurable pass threshold. Identify the type of each change (2 marks). (b) The supplied program uses a fixed threshold of 50. The new threshold and all four marks have already been validated as integers from 0 to 100. Describe three coordinated amendments needed to read one INTEGER PassMark in 0–100 before the four valid marks and use that threshold while retaining one final pass count (3 marks).

Use this supplied program and the stated assumptions.

```text
FUNCTION IsPass(Mark : INTEGER) RETURNS BOOLEAN
    RETURN Mark >= 50
ENDFUNCTION

DECLARE Index : INTEGER
DECLARE Mark : INTEGER
DECLARE PassCount : INTEGER
PassCount <- 0
FOR Index <- 1 TO 4
    INPUT Mark
    IF IsPass(Mark) THEN
        PassCount <- PassCount + 1
    ENDIF
NEXT Index
OUTPUT PassCount
```

**Answer and guidance:**

```text
FUNCTION IsPass(Mark : INTEGER, PassMark : INTEGER) RETURNS BOOLEAN
    RETURN Mark >= PassMark
ENDFUNCTION

DECLARE Index : INTEGER
DECLARE Mark : INTEGER
DECLARE PassCount : INTEGER
DECLARE PassMark : INTEGER
INPUT PassMark
PassCount <- 0
FOR Index <- 1 TO 4
    INPUT Mark
    IF IsPass(Mark, PassMark) THEN
        PassCount <- PassCount + 1
    ENDIF
NEXT Index
OUTPUT PassCount
```

- (a) Repairing the incorrect existing total is corrective.
- (a) Adding the requested threshold choice is perfective.
- (b) Declare and input PassMark once before the four-mark loop.
- (b) Add the typed PassMark parameter to IsPass and compare Mark >= PassMark.
- (b) Update each call to IsPass(Mark, PassMark), retaining the four-input traversal, counter and final output.

Award one mark per numbered point, up to the stated subpart allocation. Accept equivalent correct charts, wording and pseudocode that satisfy the supplied requirements.

## Paper 1 original cumulative mock (75 marks)

### 1. calculate - 8 marks

A digital field guide contains a 1.5 MiB image, an RLE text block and a vector icon. (a) Calculate the image size in bytes and MB. [2] (b) Each RLE pair uses an 8-bit count and an 8-bit character. Each pair below is written as a decimal count followed by one letter. Decode 5D 2E 2F, calculate its encoded bit size and the saving relative to the original 8-bit characters. [3] (c) Explain what a dictionary-based decoder must preserve for the guide text to remain lossless. [1] (d) Explain how the vector icon is stored and why it can be resized without pixelation. [2]

**Answer and guidance:**

- 1.5 × 2^20 = 1,572,864 bytes.
- 1,572,864 / 1,000,000 = 1.572864 MB.
- The original text is DDDDDEEFF.
- There are three pairs, requiring 3 × 16 = 48 bits.
- The original nine characters require 9 × 8 = 72 bits, so RLE saves 24 bits.
- Dictionary references must expand to the exact original words and preserve separators.
- A vector icon stores drawing objects and properties rather than a colour for every pixel.
- Resizing recalculates coordinates and dimensions and redraws the objects, avoiding bitmap pixelation.

Award one mark per distinct point within each part. Accept equivalent working. Byte prefixes and the RLE storage format are as stated; do not assume additional compression.

### 2. describe - 9 marks

A science centre connects PCs P, Q and R to a central switch in a star. Its inter-building routers A, B, C and D form a partial mesh with links A-B, B-D, A-C and C-D; all four links initially work. (a) Describe delivery of a frame from P to Q when the switch already knows Q's port. State the effect of P's cable failing and of the central switch failing. [3] (b) Give two routes from A to D. Link B-D then fails: explain how delivery can continue and state one hardware cost of providing the alternative route. [3] (c) PC P has address 192.168.50.70/26, mask 255.255.255.192 and gateway 192.168.50.65. Explain whether delivery to 192.168.50.100 and 192.168.50.130 is local or routed. For the remote case, distinguish the immediate LAN recipient from the destination IP address. [3]

**Answer and guidance:**

- (a) P sends the frame to the switch, which forwards it through the known port for Q.
- (a) Failure of P's cable isolates P; Q and R can still communicate through their working switch links.
- (a) Failure of the central switch prevents communication through that star for all three PCs.
- (b) The two routes are A-B-D and A-C-D.
- (b) After B-D fails, routing can use the still-working A-C-D path.
- (b) The alternative path requires additional links, router ports or router hardware compared with a single-path connection.
- (c) P is in 192.168.50.64/26; .100 has the same network result, so delivery is local.
- (c) .130 belongs to 192.168.50.128/26, so delivery goes via gateway 192.168.50.65.
- (c) The gateway is the immediate LAN recipient; the IP packet still targets 192.168.50.130 as routers forward it towards that network.

Award one mark for each listed point, with a maximum of three marks per part. Accept equivalent technically accurate wording. For the route point, both complete A-to-D routes must be given; do not assume a link that is absent from the stated network. For part (c), accept correct mask calculations or equivalent block reasoning.

### 3. explain - 9 marks

(a) Explain why a desktop uses SRAM for a small processor cache and DRAM for large main memory. Compare how they store a bit, their need for refresh and what happens without power. [5] (b) Explain why EEPROM suits firmware that may need updating. [2] (c) A peripheral sends a burst of six data blocks into an empty buffer of capacity six; the computer then removes one block per millisecond with no further arrivals. State how many blocks remain after 4 ms and explain why the buffer cannot accommodate a permanently higher incoming rate. [2]

**Answer and guidance:**

- SRAM provides fast access for the small cache, reducing processor waiting time.
- DRAM has lower cost per bit and higher density, making large main memory practical.
- SRAM stores a bit in a powered bistable latch, whereas DRAM stores capacitor charge.
- DRAM requires periodic refresh because charge leaks; SRAM does not require that refresh while powered.
- Both SRAM and DRAM lose stored data when power is removed.
- EEPROM retains firmware when the desktop computer is switched off.
- Its electrical erase and rewrite capability permits later firmware updates.
- After 4 ms, four blocks have been removed, leaving two blocks in the buffer.
- A sustained excess arrival rate eventually fills the finite buffer; transfer must pause or data can be lost.

Award one mark for each listed point, or an equivalent correct response. Do not award the same idea twice.

### 4. explain - 10 marks

(a) An interrupt saves PC=330 and a comparison result of TRUE. The ISR changes the comparison result to FALSE. On return, PC and ACC are restored but the comparison result is not. The next user instruction at 330 is JPE 410, which should branch when the saved comparison is TRUE. Explain the incorrect next address and why restoring PC alone does not repair the fault (3 marks). (b) Start a separate run at PC=50. The program, initial values and trace table below apply only to this part. Complete the indirect-load trace and state the final contents of Memory[302] (4 marks). (c) Separately, logically shift unsigned 8-bit 00110110 right by two places, then set bit 7 using OR; give the intermediate byte, mask and result (3 marks).

Initial ACC=0, IX=0, PC=50; comparison result unset. Memory[300]=301, Memory[301]=5. No input is needed. Addresses are denary; each listed instruction or data item occupies one location.

```text
050  LDI 300
051  SUB #2
052  STO 302
053  END
```

Trace table: state after each executed instruction

| Executed address | ACC | IX | Next PC | Last CMP/CMI | Memory write | Output this step |
| --- | --- | --- | --- | --- | --- | --- |
| Step 1 |  |  |  |  |  |  |
| Step 2 |  |  |  |  |  |  |
| Step 3 |  |  |  |  |  |  |
| Step 4 |  |  |  |  |  |  |

**Answer and guidance:**

Completed trace

| Executed address | ACC | IX | Next PC | Last CMP/CMI | Memory write | Output this step |
| --- | --- | --- | --- | --- | --- | --- |
| 50 | 5 | 0 | 51 | Unset | — | — |
| 51 | 3 | 0 | 52 | Unset | — | — |
| 52 | 3 | 0 | 53 | Unset | Memory[302]=3 | — |
| 53 | 3 | 0 | Return to OS | Unset | — | — |

- (a) The ISR’s FALSE comparison result prevents the conditional jump, so execution incorrectly continues at 331.
- (a) Restoring the saved TRUE comparison result makes JPE take its target address 410.
- (a) The comparison result is separate saved processor state; restoring the instruction address and ACC does not reconstruct it.
- (b) LDI follows Memory[300]=301 and reads Memory[301]=5 into ACC.
- (b) SUB #2 gives ACC=3.
- (b) STO 302 writes 3, retaining ACC=3 and IX=0.
- (b) Execute addresses 50,51,52,53 and return to OS at END; final Memory[302]=3.
- (c) Logical right by two gives 00001101.
- (c) The OR mask is 10000000.
- (c) The final byte is 10001101.

Original marking guidance: award one mark per numbered point within the stated allocation. Accept equivalent correct explanations. A completed trace is evidence; its rows are not separate automatic marks.

### 5. explain - 9 marks

A programmer wants Total to become 15. The program sets Total ← 9 and Bonus ← 6, then executes Total ← Total - Bonus followed by OUTPUT Total. It has valid syntax. (a) Explain why dynamic syntax checking may accept it, and describe how context-sensitive prompts and pretty-printing help during editing. [3] (b) A breakpoint pauses before the subtraction. State Total at the pause and after one step. Describe how to inspect Total + Bonus after that step without changing Total, and how to observe the program's actual output. [4] (c) State the correction and the expected output when the corrected program is rerun from its initial state. [2]

**Answer and guidance:**

- (a) Subtraction is permitted by the language grammar, so the wrong operator can be a logic error without a syntax error.
- (a) Context-sensitive prompts can suggest available identifiers or required parameters while source is entered.
- (a) Pretty-printing uses indentation or syntax colouring to make source easier to read.
- (b) At the pause before subtraction, Total is still 9.
- (b) Single stepping the subtraction makes Total equal to 3.
- (b) Inspect or watch Total + Bonus: it evaluates to 9 after the faulty step, while Total remains 3.
- (b) After the subtraction Total is 3. Step OUTPUT Total and read 3 in the console.
- (c) Replace the subtraction with Total ← Total + Bonus.
- (c) Rerunning from Total = 9 and Bonus = 6 should output 15.

Award one mark for each point, with maxima (a) 3, (b) 4 and (c) 2. Distinguish the value before the breakpointed statement from the value after it. Accept equivalent IDE facilities and notation.

### 6. explain - 10 marks

An urgent email claims to come from laboratory IT staff. Its link asks for credentials on an imitation sign-in page. One encrypted results drive is stolen. The lab retains an encrypted copy and its key. Reviewers have read-only access. Results must be whole numbers from 0 to 100 inclusive. A source result of 36 is entered as 63. A transfer of bytes 90,80,100 uses a sum-modulo-256 checksum. (a) Identify the email threat and suggest a suitable precaution. [2] (b) Explain how encryption protects a stolen archive, how an authorised user restores the results from the retained copy, and how read-only rights control reviewers. [4] (c) Name the check that rejects 63.5. Explain why 63 passes the range check but fails source verification, calculate the checksum for the given bytes, and explain why changing them to 91,79,100 evades this checksum. [4]

**Answer and guidance:**

- (a) The deceptive credential request is phishing.
- (a) Use the independently known laboratory service or a verified support contact instead of the supplied link.
- (b) Encryption transforms the archive into ciphertext, concealing readable results from a finder without the key.
- (b) The authorised user decrypts the retained copy with the correct key to recover the results.
- (b) Reviewers may read the results.
- (b) The system rejects their requests to modify or delete results.
- (c) A type check rejects 63.5 because it is not an integer.
- (c) The integer 63 is within 0 to 100, but comparison with the source reveals that 36 was copied incorrectly.
- (c) The total is 270, so the checksum is 14 modulo 256.
- (c) 91 + 79 + 100 is also 270; the matching checksum misses these cancelling changes.

Award up to 2 marks for (a), 4 for (b) and 4 for (c). In (c), credit type, range with source comparison, the checksum and the cancelling changes separately.

### 7. Explain - 10 marks

A museum proposes AI captions that recognise speech in recorded interviews. Tests show frequent errors in minority-language names, but the developer wants to describe the captions as fully reliable. The museum also needs to adapt and redistribute the captioning software. Licence A permits these acts if notices remain; licence B permits only an unmodified installation. (a) Explain the developer's ethical responsibility, one consequence of honest reporting and one way a professional body could support the response. [3] (b) Explain why copyright matters and justify a licence choice with an obligation. [3] (c) Describe the AI application, explain one social risk and one environmental cost, then suggest a relevant safeguard. [4]

**Answer and guidance:**

- (a) The developer should disclose the known language errors rather than mislead the museum about reliability.
- (a) Honest reporting allows the museum to correct captions or delay release, reducing misinformation about the people interviewed.
- (a) Professional conduct guidance can support the developer in explaining the duty to give competent, honest advice.
- (b) Copyright gives the software rights holder control over restricted uses, so purchasing or possessing the software does not itself authorise adaptation and redistribution.
- (b) A covers both planned acts, whereas B's unmodified-installation permission does not cover the museum's plan.
- (b) Retain A's required notices when distributing the adapted software.
- (c) The AI interprets patterns in interview audio to infer words and produce caption text.
- (c) Incorrect minority-language names can misrepresent interviewees and give some audiences poorer access to accurate information.
- (c) Processing the recordings and operating the supporting hardware uses electricity and contributes to equipment lifecycle impacts.
- (c) Have competent language reviewers check and correct names before publication and provide a correction channel.

Award 3 marks for (a), 3 for (b) and 4 for (c), one per distinct point. Accept equivalent ethical consequences and safeguards linked to the reported language errors; do not award unrelated generic AI claims.

### 8. Explain - 10 marks

A hotel records GuestData(GuestID, GuestName, AgentID, AgentName) with atomic values, primary key GuestID and the dependency AgentID → AgentName. Each guest uses one agent; an agent can serve many guests. (a) Explain why it is not in 3NF, give a 3NF design with keys, and state the Agent-to-Guest relationship. [5] Use the displayed Room and Stay data for the remaining parts. (b) Write a two-table INNER JOIN returning RoomType and Nights for stays of at least four nights, longest first, and state the result. [3] (c) Write SQL changing StayID 1 to three nights and state why RoomID 101 is an unsuitable filter. [2]

Room

| RoomID (PK) | RoomType |
| --- | --- |
| 101 | Single |
| 102 | Double |

Stay

| StayID (PK) | RoomID (FK) | Nights |
| --- | --- | --- |
| 1 | 101 | 2 |
| 2 | 102 | 5 |
| 3 | 101 | 4 |

**Answer and guidance:**

```sql
SELECT Room.RoomType, Stay.Nights
FROM Room INNER JOIN Stay ON Room.RoomID = Stay.RoomID
WHERE Stay.Nights >= 4
ORDER BY Stay.Nights DESC;

UPDATE Stay SET Nights = 3 WHERE StayID = 1;
```

Part (b): expected result

| RoomType | Nights |
| --- | --- |
| Double | 5 |
| Single | 4 |

- (a) AgentName depends on non-key AgentID, giving a transitive dependency from GuestID.
- Create Agent(AgentID PK, AgentName).
- Create Guest(GuestID PK, GuestName, AgentID).
- Guest.AgentID is a foreign key referencing Agent.AgentID.
- Agent has a one-to-many relationship with Guest: one agent can serve several guests.
- (b) Select Room.RoomType and Stay.Nights using INNER JOIN with ON Room.RoomID = Stay.RoomID.
- Filter Stay.Nights >= 4 and use ORDER BY Stay.Nights DESC.
- Return (Double, 5), followed by (Single, 4).
- (c) UPDATE Stay SET Nights = 3 WHERE StayID = 1;
- RoomID 101 also identifies StayID 3; using it would change an additional stay.

Award the marks stated for (a), (b) and (c). Credit equivalent relation names and valid SQL when all information and the specified result are preserved.

## Paper 2 original cumulative mock (75 marks)

### 1. describe - 8 marks

A lift controller chooses whether one arriving group can enter. It needs the number already inside, the arriving group size and a fixed capacity of 12 people; all counts are non-negative integers. It permits entry only if the combined count is at most 12. Describe a suitable abstract model and one omitted detail. Decompose the task into three modules with a stated interface for the decision. Write an identifier table and an explicit calculation and condition for admission.

**Answer and guidance:**

Identifier table for the lift controller

| Identifier | Type | Purpose |
| --- | --- | --- |
| Occupants | INTEGER | People already in the lift |
| GroupSize | INTEGER | People waiting to enter |
| Capacity | INTEGER constant | Maximum of 12 people |
| Combined | INTEGER | Number of people if the group enters |
| CanEnter | BOOLEAN | Whether the group may enter |

- The model retains current occupancy, arriving group size and the capacity of 12.
- A detail such as passengers' shoe colours is irrelevant to the specified count-based decision.
- Separate responsibilities obtain counts, decide admission and report the result.
- The decision module receives both counts and returns a Boolean admission result.
- Occupants and GroupSize are meaningful INTEGER identifiers for the two counts.
- Capacity is an INTEGER constant 12 and CanEnter is a BOOLEAN result.
- Combined is an INTEGER. Combined <- Occupants + GroupSize gives the proposed occupancy.
- CanEnter <- Combined <= Capacity permits the inclusive maximum.

Award one mark for each listed independent point, accepting equivalent correct solutions. Apply the rules and data stated in this question.

### 2. write - 9 marks

Write pseudocode for the following task and explain your type and storage choices. A sensor record contains Code (text, retaining leading zeros), Reading (may be fractional) and Valid (a logical state). Define SensorRecord, declare Sensor, input Code and Reading, set Valid to TRUE and display Reading. Explain why the code is text and why saving these fields in a record does not by itself preserve them between program executions.

**Answer and guidance:**

```text
TYPE SensorRecord
    DECLARE Code : STRING
    DECLARE Reading : REAL
    DECLARE Valid : BOOLEAN
ENDTYPE
DECLARE Sensor : SensorRecord
INPUT Sensor.Code
INPUT Sensor.Reading
Sensor.Valid <- TRUE
OUTPUT Sensor.Reading
```

- TYPE SensorRecord and ENDTYPE enclose the definition.
- Code is declared STRING.
- Reading is declared REAL and Valid is declared BOOLEAN.
- DECLARE Sensor : SensorRecord creates the variable.
- INPUT Sensor.Code and INPUT Sensor.Reading save both inputs in their fields.
- Sensor.Valid <- TRUE initialises the logical state.
- OUTPUT Sensor.Reading reads and displays that field.
- Code is an identifier with significant leading zeros; arithmetic is not required.
- A record variable alone is not persistent; the fields must be written to a file for later runs.

Award one mark for each listed point. Accept equivalent correct declarations, algorithms and explanations that satisfy the stated task.

### 3. write - 9 marks

A shop packs a non-negative integer Quantity of items into boxes of 12. Each item costs 1.50. A purchase of at least 24 items receives 10% off the whole pre-discount total. Write complete pseudocode using a named price constant, appropriate declarations and a Boolean discount decision. Input Quantity and output complete boxes, loose items and the amount due. State all outputs for Quantity 25 and explain the boundary at 24.

**Answer and guidance:**

```text
CONSTANT UnitPrice = 1.50
DECLARE Quantity, Boxes, Loose : INTEGER
DECLARE Total : REAL
DECLARE Discount : BOOLEAN
INPUT Quantity
Boxes <- Quantity DIV 12
Loose <- Quantity MOD 12
Total <- Quantity * UnitPrice
Discount <- Quantity >= 24
IF Discount THEN
    Total <- Total * 0.90
ENDIF
OUTPUT Boxes, Loose, Total
```

- Declare Quantity, Boxes and Loose as INTEGER.
- Declare Total as REAL and Discount as BOOLEAN; use CONSTANT UnitPrice = 1.50.
- Obtain Quantity with INPUT before its first calculation.
- Boxes <- Quantity DIV 12 calculates complete boxes.
- Loose <- Quantity MOD 12 calculates remaining items.
- Total <- Quantity * UnitPrice calculates the pre-discount charge.
- Discount <- Quantity >= 24 includes exactly 24 in the discount condition.
- IF Discount THEN Total <- Total * 0.90 ENDIF applies the discount once, followed by output of the three results.
- Quantity 25 produces Boxes 2, Loose 1 and Total 33.75.

Award one mark for each listed independent point. Accept equivalent correct pseudocode and explanations that implement the stated rules.

### 4. identify - 10 marks

(a) A supplied rule accepts integer scores 10–90 inclusive, but the implementation uses (Score > 10) AND (Score < 90). Identify the error type, explain the defect and write the correction (3 marks). (b) Give a normal test and tests of both valid extremes with expected outcomes, and describe what must be recorded to decide whether each passes (4 marks). (c) Explain why testing both branches of the implementation is insufficient to prove the rule correct, and describe how specification-based testing and a planned strategy help (3 marks).

**Answer and guidance:**

- (a) This is a logic error: the syntax can be valid while the accepted set is wrong.
- (a) The implementation rejects both required endpoint scores.
- (a) Use (Score >= 10) AND (Score <= 90).
- (b) A normal score such as 50 should be accepted.
- (b) The lower extreme 10 should be accepted.
- (b) The upper extreme 90 should be accepted.
- (b) Record the actual result against each pre-specified expected result and its pass/fail outcome.
- (c) Branch coverage can succeed with interior and far-outside values that miss endpoint defects.
- (c) Black-box cases derived from the inclusive specification exercise its required boundaries.
- (c) The strategy assigns responsibility, methods and resources and schedules correction and regression checks.

Award one mark per numbered point, up to the stated subpart allocation. Accept equivalent correct charts, wording and pseudocode that satisfy the supplied requirements.

### 5. write - 9 marks

Write a refined pseudocode algorithm that reads exactly five integer temperatures. Accept only readings from 10 to 30 inclusive and output the arithmetic mean of accepted readings. If none are accepted, output the literal text "No valid readings". State the output for 9, 10, 20, 30, 31 and explain why division must follow a non-zero-count check.

**Answer and guidance:**

```text
DECLARE Index : INTEGER
DECLARE Temperature : INTEGER
DECLARE AcceptedCount : INTEGER
DECLARE Total : INTEGER
DECLARE Average : REAL
AcceptedCount <- 0
Total <- 0
FOR Index <- 1 TO 5
    INPUT Temperature
    IF (Temperature >= 10) AND (Temperature <= 30) THEN
        AcceptedCount <- AcceptedCount + 1
        Total <- Total + Temperature
    ENDIF
NEXT Index
IF AcceptedCount > 0 THEN
    Average <- Total / AcceptedCount
    OUTPUT Average
ELSE
    OUTPUT "No valid readings"
ENDIF
```

- Initialise AcceptedCount to 0 before repetition.
- Initialise Total to 0 before repetition.
- A loop obtains exactly five new temperatures.
- The acceptance test is (Temperature >= 10) AND (Temperature <= 30).
- Only accepted readings increase both Total and AcceptedCount.
- After the loop, test AcceptedCount > 0.
- For a positive count, divide Total by AcceptedCount and output that mean.
- For zero accepted readings, output "No valid readings"; the separate path avoids division by zero.
- The supplied readings produce a mean of 20.

Award one mark for each listed independent point, accepting equivalent correct solutions. Apply the rules and data stated in this question.

### 6. write - 10 marks

Write complete pseudocode to input five INTEGER values into Values[1:5] and a target, then output the first matching index or 0 if the target is absent. State the output for values [21,9,14,9,30] and target 9, and explain why 0 is unambiguous. Separately, trace one ascending bubble-sort pass on [7,3,6,2], comparing adjacent values from left to right, and explain the final position reached by 7.

**Answer and guidance:**

```text
DECLARE Values : ARRAY[1:5] OF INTEGER
DECLARE Index : INTEGER
DECLARE Target : INTEGER
DECLARE Position : INTEGER
FOR Index <- 1 TO 5
    INPUT Values[Index]
NEXT Index
INPUT Target
Index <- 1
Position <- 0
WHILE (Index <= 5) AND (Position = 0)
    IF Values[Index] = Target THEN
        Position <- Index
    ELSE
        Index <- Index + 1
    ENDIF
ENDWHILE
OUTPUT Position
```

- Declare the five-element INTEGER array and scalar INTEGER search variables.
- Input every element using indices 1 through 5, then input the target.
- Initialise Index to 1 and Position to 0.
- Continue only while the index is valid and no match has been recorded.
- On a match save Index in Position; on a mismatch advance Index.
- Output Position after the search finishes.
- The specified search outputs 2, the first matching index.
- 0 is outside the declared 1-based bounds, so it cannot be a valid match position.
- After each comparison: [3,7,6,2], then [3,6,7,2], then [3,6,2,7].
- 7 is the greatest value and each adjacent comparison moves it one position to the right until it reaches the end.

Award one mark for each listed point. Accept equivalent correct declarations, algorithms and explanations that satisfy the stated task.

### 7. write - 10 marks

Write a complete program that inputs integers until sentinel 0, which may be the first input. Accept only values from 1 to 5 inclusive and output their sum, excluding all other values. Define Acceptable(Value : INTEGER) returning a BOOLEAN, and Accumulate(BYVAL Value : INTEGER, BYREF Total : INTEGER) to add an accepted value. Use both subprograms in the main program. Justify the loop and state the output for inputs 2, 8, 5, 0.

**Answer and guidance:**

```text
FUNCTION Acceptable(Value : INTEGER) RETURNS BOOLEAN
    RETURN (Value >= 1) AND (Value <= 5)
ENDFUNCTION
PROCEDURE Accumulate(BYVAL Value : INTEGER, BYREF Total : INTEGER)
    Total <- Total + Value
ENDPROCEDURE
DECLARE Value, Total : INTEGER
Total <- 0
INPUT Value
WHILE Value <> 0
    IF Acceptable(Value) THEN
        CALL Accumulate(Value, Total)
    ENDIF
    INPUT Value
ENDWHILE
OUTPUT Total
```

- The Acceptable function header specifies the INTEGER parameter and RETURNS BOOLEAN.
- RETURN (Value >= 1) AND (Value <= 5) implements the inclusive validity test, followed by ENDFUNCTION.
- The Accumulate procedure receives Value BYVAL and Total BYREF in the specified order.
- Its body assigns Total <- Total + Value and closes with ENDPROCEDURE.
- The main program declares its integer data and initialises Total to zero.
- INPUT Value occurs before WHILE Value <> 0, allowing a first sentinel to skip processing.
- IF Acceptable(Value) THEN guards CALL Accumulate(Value, Total), so 8 is excluded in the supplied case.
- A new INPUT Value occurs at the end of every loop body, followed by ENDWHILE.
- OUTPUT Total occurs after repetition and gives 7 for 2, 8, 5, 0.
- A pre-condition loop suits an unknown number of inputs and permits zero data values; the sentinel never enters the total.

Award one mark for each listed independent point. Accept equivalent correct pseudocode and explanations that implement the stated rules.

### 8. identify - 10 marks

(a) A school repairs a duplicated result, supports a new operating-system interface and adds a user-selected pass threshold. Identify the type of each change (3 marks). (b) Analyse and amend the supplied fixed-50 program to read one INTEGER PassMark in 0–100 before four validated INTEGER marks in 0–100. All five inputs have already passed validation. Count marks at least PassMark and output the final count. Include the complete amended program and state the outputs for two independent runs with thresholds 50 and 60 using marks 49, 50, 69, 70 in each run (7 marks).

Use this supplied program and the stated assumptions.

```text
FUNCTION IsPass(Mark : INTEGER) RETURNS BOOLEAN
    RETURN Mark >= 50
ENDFUNCTION

DECLARE Index : INTEGER
DECLARE Mark : INTEGER
DECLARE PassCount : INTEGER
PassCount <- 0
FOR Index <- 1 TO 4
    INPUT Mark
    IF IsPass(Mark) THEN
        PassCount <- PassCount + 1
    ENDIF
NEXT Index
OUTPUT PassCount
```

**Answer and guidance:**

```text
FUNCTION IsPass(Mark : INTEGER, PassMark : INTEGER) RETURNS BOOLEAN
    RETURN Mark >= PassMark
ENDFUNCTION

DECLARE Index : INTEGER
DECLARE Mark : INTEGER
DECLARE PassCount : INTEGER
DECLARE PassMark : INTEGER
INPUT PassMark
PassCount <- 0
FOR Index <- 1 TO 4
    INPUT Mark
    IF IsPass(Mark, PassMark) THEN
        PassCount <- PassCount + 1
    ENDIF
NEXT Index
OUTPUT PassCount
```

- (a) Repairing the duplicated result is corrective.
- (a) Supporting the new operating-system interface is adaptive.
- (a) Adding the user-selected threshold is perfective.
- (b) The old function compares each mark against 50; main reads four marks and counts TRUE results.
- (b) Add an INTEGER PassMark parameter and return Mark >= PassMark.
- (b) Declare and read PassMark once before the existing loop.
- (b) Update the function call to supply Mark followed by PassMark.
- (b) Preserve the four-mark traversal, zero initialisation, conditional increment and final output, with complete constructs.
- (b) Threshold 50 gives 3, matching the original rule.
- (b) Threshold 60 gives 2, reflecting the requested changed rule.

Award one mark per numbered point, up to the stated subpart allocation. Accept equivalent correct charts, wording and pseudocode that satisfy the supplied requirements.
