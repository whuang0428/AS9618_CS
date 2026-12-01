// The teaching visuals use local assets and HTML so they work offline, without JavaScript.
const figure = (body, caption) => `<figure class="s5-visual s5-os-figure">${body}<figcaption>${caption}</figcaption></figure>`;
const panel = (heading, body, tone = '') => `<div class="os-panel ${tone}"><h4>${heading}</h4>${body}</div>`;
const pair = (left, right) => `<div class="os-pair">${left}${right}</div>`;
const flow = nodes => `<ol class="os-flow">${nodes.map(([name, detail]) => `<li><strong>${name}</strong><span>${detail}</span></li>`).join('')}</ol>`;
const blocks = (cells, start = 0) => `<div class="os-blocks" style="--os-count:${cells.length}">${cells.map(([owner, label], i) =>
  `<div class="os-block os-${owner}"><small>${start + i}</small><b>${label}</b></div>`).join('')}</div>`;

// QP and MS are printed page numbers in the Cambridge originals.
const citation = (paper, part, command, qp, ms) =>
  `<span>9618/${paper} · ${part} · ${command} <span class="os-pages">(QP p${qp}, MS p${ms})</span></span>`;
const sources = (...references) => `<aside class="os-sources" aria-label="Sources"><strong>Sources</strong>${references.join('')}</aside>`;
const check = (prompt, answer, label = 'Check your understanding') => `<div class="s5-understanding-check"><p><strong>${label}</strong> · ${prompt}</p><details class="s5-choice"><summary>Show explanation</summary><p>${answer}</p></details></div>`;
const recap = body => `<details class="s5-recap"><summary>Quick recap</summary><p>${body}</p></details>`;
const management = citation('13/M/J/22', 'Q4(a)', 'Describe', 9, 6);
const toolChoice = citation('12/O/N/23', 'Q8(b)', 'Identify and explain', 13, 9);
const libraries = citation('12/M/J/23', 'Q7(a)(i–ii)', 'Define and explain', 13, 9);

const osPurposeAsset = '/assets/course-v3/section-5/os-purpose.png';
const osPurposeAlt = 'Open report.txt by selecting its icon in a graphical user interface (GUI) or typing a command in a command-line interface (CLI). The OS provides a platform for the editor and browser. The editor sends a print request to the OS, whose driver communicates with the printer. The OS manages RAM, CPU time, files, permissions and devices.';

const operatingSystem = {
  id: 'os-print-comparison', title: 'Why does a computer need an operating system?',
  asset: osPurposeAsset, alt: osPurposeAlt,
  html: '<p>An <strong>operating system (OS)</strong> is system software that manages the computer’s resources and provides services for users and applications. It lets an application request a common operation, such as printing, without implementing every hardware detail itself.</p>' +
    '<p>A <strong>user interface</strong> lets a person give instructions and receive feedback: a graphical user interface (GUI) uses items such as icons and windows; a command-line interface (CLI) accepts typed commands. A <strong>device driver</strong> is software that lets the OS communicate with a particular device.</p>' + figure(
    `<div class="os-purpose-picture" role="region" aria-label="Operating system illustration" tabindex="0"><img src="../..${osPurposeAsset}" width="1672" alt="${osPurposeAlt}"></div>`,
    'When the user selects Print, the OS hides the hardware details by using a driver to handle printer-specific commands.') +
    check('One person selects Print from a menu; another types a print command. What differs, and why can both applications use the same printer?', 'The user interfaces differ: GUI and CLI. Both applications can request the OS printing service; the device driver handles the printer-specific commands.') +
    sources(citation('11/M/J/25', 'Q6(b)', 'Describe', 11, 10), citation('12/O/N/23', 'Q8(a)', 'State', 13, 9)),
};

const memory = {
  id: 'os-memory-protection', title: 'Memory management',
  html: figure(
    '<p class="os-label">RAM map · two running tasks and their private data</p>' +
    blocks([['a','Task A'], ['a','Task A'], ['b','Task B'], ['b','Task B'], ['free','Free'], ['free','Free']], 100) +
    pair(panel('A stores 7 at address 101', '<p><b class="os-allow">Allowed.</b> The OS has allocated 101 to A.</p><div class="os-allocation"><b>A[101]</b><span>7</span></div>', 'os-positive'),
      panel('B tries to store 99 at the same address', '<p><b class="os-deny">Blocked.</b> B has no write access to A’s private location.</p><div class="os-allocation"><b>A[101]</b><span>Still 7</span></div>', 'os-caution')) +
    '<div class="os-footnote">When B exits, the OS releases 102–103 and can allocate them to another task.</div>',
    'The OS tracks free and occupied memory, allocates space and protects each task’s private allocation. This lets several programs keep their instructions and data in RAM at the same time.') +
    sources(citation('12/M/J/24', 'Q6', 'Explain', 13, 9), citation('12/M/J/26', 'Q7(a)(ii)', 'Identify', 12, 15), management),
};

const files = {
  id: 'os-file-directory', title: 'File management',
  html: '<p>A <strong>file system</strong> organises named files and their storage. A <strong>directory</strong> records file names and how to find their data; <strong>allocation records</strong> track which storage blocks are free or in use. File management maintains these records when files change.</p>' + figure(pair(
    panel('Create report.txt', '<div class="os-tree"><strong>School/</strong><div><strong>Science/</strong><div><code>report.txt</code></div></div></div><div class="os-map-line"><code>report.txt</code><span aria-hidden="true">→</span><b>blocks 3 and 8</b></div>'),
    panel('Rename it to results.txt', '<div class="os-tree"><strong>School/</strong><div><strong>Science/</strong><div><code>results.txt</code></div></div></div><div class="os-map-line"><code>results.txt</code><span aria-hidden="true">→</span><b>blocks 3 and 8</b></div>')) +
    flow([['Create or save','Allocate blocks 3 and 8 and record the file in the directory.'],['Rename and reopen','Open School/Science/results.txt. The updated entry leads back to the same blocks.'],['Delete','Remove the entry and release blocks 3 and 8 for reuse.']]),
    'A file name is useful because the OS maintains the directory and the allocation records behind it. It also supports operations such as searching, opening, copying and closing files.') +
    sources(citation('11/O/N/24', 'Q4(a)(i)', 'Describe', 9, 7), management),
};

const security = {
  id: 'os-authentication-permissions', title: 'Security management',
  html: '<p><strong>Authentication</strong> checks who is making a request using credentials, such as an account name and password. <strong>Access rights</strong> specify the operations that account is allowed to perform. An <strong>audit log</strong> records events such as attempted access and whether it was allowed.</p>' + figure(
    flow([['Sign in','Check the credentials of each account.'],['Request the same file','Both accounts attempt to update marks.csv.'],['Check rights','The OS checks the permissions assigned to each account.']]) +
    pair(panel('Teacher · read and write', '<p><b class="os-allow">Write permitted.</b> Save the teacher’s updated mark.</p>', 'os-positive'),
      panel('Student · read only', '<p><b class="os-deny">Write denied.</b> The student can view the new mark but cannot change it.</p>', 'os-caution')) +
    '<p class="os-footnote"><b>Audit log</b> · Student account · requested write to marks.csv · denied</p>',
    'Authentication establishes who is making a request. Access rights then control which operations that user or process may perform. The OS can record attempts in an audit log.') +
    check('A student signs in with the correct password but cannot change a mark. Has authentication failed? What should the audit log record?', 'Authentication succeeded. The account has read-only rights, so the write is denied. The log can record the student account, attempted write and denied outcome.') +
    sources(management, citation('11/O/N/25', 'Q5(a)(ii)', 'State', 10, 8)),
};

const hardware = {
  id: 'os-printer-transfer', title: 'Hardware management',
  html: figure(
    '<p class="os-label">A document editor sends job A to print while a browser submits job B.</p>' +
    flow([['Job queue','The OS starts the editor’s job A. The browser’s job B waits.'],
      ['Device driver','The OS uses the installed driver to send instructions the printer understands.'],
      ['Buffer','Bytes for job A wait temporarily while the slower printer takes them.'],
      ['Printer','Prints the page. Its driver receives the device’s completion signal.']]) +
    '<div class="os-return">↳ <strong>Completion back to the application</strong> · The OS handles the hardware interrupt, marks A complete, reports completion to the editor and services B.</div>',
    'A driver enables communication with a particular device. Buffers let a producer and a peripheral transfer data at different speeds. The OS also receives input from peripherals such as keyboards.') +
    sources(citation('11/M/J/23', 'Q3(a)', 'Describe', 8, 5), management),
};

const processes = {
  id: 'os-processor-timeline', title: 'Process management',
  html: '<p>A <strong>process</strong> is a program in execution. Process management shares CPU time between processes and preserves their state so paused work can resume.</p>' + figure(
    '<p class="os-label">One CPU core · time moves from left to right</p>' +
    '<div class="os-timeline"><div class="os-a"><small>1 · running</small><b>Editor A</b><span>Requests a disk read.</span></div>' +
    '<div class="os-b"><small>2 · running</small><b>Player B</b><span>A waits for the disk.</span></div>' +
    '<div class="os-b"><small>3 · running</small><b>Player B</b><span>The disk finishes. A is ready.</span></div>' +
    '<div class="os-a"><small>4 · running</small><b>Editor A</b><span>Resumes with its saved state.</span></div></div>' +
    '<div class="os-return">↳ <strong>Scheduler</strong> · The OS component that chooses a ready process to run. The ready queue holds processes able to use the CPU; priorities indicate their relative importance when choosing between them.</div>',
    'At a switch, the OS preserves the paused process’s state. Sharing processor time lets other work progress while a process waits; becoming ready does not itself mean the process has already resumed.') +
    sources(citation('12/M/J/23', 'Q5(d)(i)', 'Describe', 11, 8), citation('12/M/J/24', 'Q6', 'Explain', 13, 9), management),
};

const formatSource = () => sources(citation('13/O/N/23', 'Q5(b)(ii)', 'Describe', 8, 6));
const storageBlocks = state => '<div class="os-storage-blocks"><p>File-data area · eight numbered blocks</p>' +
  blocks(Array.from({ length: 8 }, (_, i) => state === 'saved' && [2, 5].includes(i)
    ? ['a', 'Photo'] : ['free', state === 'unformatted' ? 'Space' : 'Free'])) + '</div>';
const storageNote = 'Simplified model: the blocks already exist. File-system records occupy storage too; they are shown separately from these eight file-data blocks. Real file systems organise their records in different ways.';
const formatter = [
  {
    id: 'utility-disk-formatter', title: 'Disk formatter · why is storage space not enough?',
    html: '<p><strong>Utility software</strong> performs a maintenance or support task. A <strong>disk formatter</strong> is a utility program that prepares a storage area, called a <strong>volume</strong>, by creating a file system. The file system supplies the organisation that lets the OS save named files and find their data again.</p>' +
      '<p>The storage device is working, but the empty volume in this example has no file system yet. We want to save a photo and find it again later. An empty volume may already have a file system; this example deliberately starts without one.</p>' +
      recap('A file is named data, such as a photo. A block is a numbered unit of storage. The preceding file-management example used a directory and allocation records to connect a file name to its data blocks.') +
      figure(storageBlocks('unformatted') + panel('Missing organisation', '<p>The space exists, but there is no directory of file names or allocation record to track which space belongs to which file.</p><p><strong>Our task:</strong> create this organisation before saving files in it.</p>'), storageNote) +
      check('What must the OS be able to find when you later select photo.jpg?', 'It needs a record connecting the file name to the stored photo data, and records of which space is in use. Knowing only that the device has storage space is insufficient.') + formatSource(),
  },
  {
    id: 'utility-format-create', title: 'Format · create an empty file system',
    html: figure(flow([['Run the formatter', 'Prepare this known-empty volume using the chosen file system.'], ['Create management records', 'Create an empty directory and records for allocating the file-data space.']]) +
      pair(panel('Directory · file names', '<div class="os-tree"><strong>Root directory /</strong><span>No files yet</span></div>'),
        panel('Allocation record · space use', '<div class="os-allocation"><b>Blocks 0–7</b><span>Free for file data</span></div>')) + storageBlocks('formatted'),
      'Formatting establishes the file-system structures. It does not save a photo or create new physical blocks. FAT is one example of an allocation table, not a requirement of every file system.') +
      check('Immediately after formatting, why are no photos listed?', 'The formatter has created the organisation for storing files, but no photo has been saved. An empty directory is the expected result in this example.') + formatSource(),
  },
  {
    id: 'utility-format-save', title: 'Save · connect photo.jpg to its stored data',
    html: '<p>Now the OS saves photo.jpg. Assume its data needs two blocks and the OS selects free blocks 2 and 5.</p>' +
      figure(storageBlocks('saved') + pair(
        panel('File record · where is this photo?', '<div class="os-map-line"><code>photo.jpg</code><span>→</span><b>blocks 2 and 5</b></div><p>The file name leads to the locations of its data.</p>'),
        panel('Allocation record · what space remains?', '<div class="os-allocation"><b>2 and 5: in use</b><span>0, 1, 3, 4, 6, 7: free</span></div><p>A later file must not overwrite the blocks still used by this photo.</p>')),
      'Saving writes the photo data and updates the file-system records. The two blocks belong to one file even though they are not adjacent in this simplified map.') +
      check('Another file needs one block. Can the OS allocate block 5 to it while retaining this photo unchanged? Explain.', 'No. Block 5 is recorded as in use by photo.jpg. Overwriting it would damage the photo. The OS can choose a free block, such as block 3.') + formatSource(),
  },
  {
    id: 'utility-format-open', title: 'Open · use the records to find the photo again',
    html: figure(flow([['Choose photo.jpg', 'Find the file name in the directory.'], ['Follow its file record', 'Locate the photo data in blocks 2 and 5.'], ['Read the data', 'Retrieve the data in the recorded order and supply it to the application.']]),
      'The records created during formatting and updated during saving let the OS organise and locate named files. Renaming the photo changes its name record; it does not require moving these data blocks.') +
      '<p><strong>Exam description:</strong> A disk formatter prepares a storage volume for use by creating a file system, including structures for organising files and recording their storage locations. A full format may also check for errors. Formatting a volume that already holds files can make them inaccessible.</p>' +
      check('A drive is almost full, but its files open normally. Which utility would help you investigate the space usage? Explain.', 'Use disk contents analysis to identify the files or folders occupying space. This situation gives no missing file system to create and no inconsistency to repair. Formatting is not the appropriate investigation.', 'Apply it') +
      '<p>Next, compare tools that scan for threats, rearrange file placement, analyse or repair records, compress files, and make backups.</p>' + formatSource(),
  },
];

const virus = {
  id: 'utility-virus-background', title: 'Virus checker',
  html: '<p>A <strong>virus checker</strong> is utility software that detects and handles malicious code. One detection method compares files with known patterns called <strong>virus signatures</strong>. These patterns are stored in an updated detection database; they are different from the digital signatures used to verify messages in Section 6.</p>' + figure(
    '<div class="os-lanes"><div><h4>Foreground · document editor</h4><div class="os-document"><strong>lab-report.txt</strong><span>Results from experiment two…</span><span class="os-cursor">The student continues typing.</span></div></div>' +
    '<div><h4>Background · real-time protection</h4>' +
    flow([['Monitor','A downloaded file arrives while the editor remains open.'],['Scan','Check the file against current virus definitions. Refresh the definitions regularly.'],['Quarantine','A signature matches. Isolate the file to prevent it running, or remove it.']]) + '</div></div>',
    'A virus checker can monitor files in the background as they arrive or open. Regular scans and updated definitions help it recognise known malware. The foreground and background lanes show work during the same interval.') +
    '<p class="os-footnote">A <strong>virus signature</strong> is a recognised pattern used to identify known malicious code. For example, a file contains pattern V2 and an updated detection database recognises V2. This is different from the private-key digital signatures used to verify messages in Section 6.</p>' +
    sources(citation('13/M/J/23', 'Q6(b)', 'Identify and describe', 11, 9), citation('13/O/N/23', 'Q8(c)', 'Explain', 12, 9),
      '<span>Background operation · Hodder AS &amp; A Level Computer Science, “Virus checker”, PDF pp227–228.</span>'),
};

const defrag = {
  id: 'utility-defrag-blocks', title: 'Defragmentation software',
  html: figure(
    '<p class="os-label">Magnetic hard disk · read file A in the order A1, A2, A3</p><h4>Before · separated parts</h4>' +
    blocks([['a','A1'],['b','B1'],['free','Free'],['a','A2'],['b','B2'],['a','A3']]) +
    '<p class="os-trace">Read positions <b>0 → 3 → 5</b></p><h4>After · contiguous parts</h4>' +
    blocks([['a','A1'],['a','A2'],['a','A3'],['b','B1'],['b','B2'],['free','Free']]) +
    '<p class="os-trace">Read positions <b>0 → 1 → 2</b></p>',
    'The utility moves file parts together on the HDD. Reading the contiguous file can require less mechanical head movement, reducing access time. A has the same three parts before and after.') +
    sources(citation('11/M/J/23', 'Q3(c)', 'Explain', 8, 6)),
};

const repair = {
  id: 'utility-disk-analysis-repair', title: 'Disk contents analysis and disk repair',
  html: figure(pair(panel('Analyse storage use', `<p>How is a 10 GB volume being used?</p>
      <div class="os-capacity" aria-hidden="true"><i></i><i></i><i></i></div>
      <ul class="os-key"><li><b>6 GB</b> video</li><li><b>3 GB</b> documents</li><li><b>1 GB</b> free</li></ul>
      <p>The report shows which files take up space.</p>`),
    panel('Check and repair', `<p>Is any occupied block incorrectly listed as free?</p>
      <div class="os-allocation"><b>Block 17</b><span class="os-deny">The file uses it, but the allocation record marks it free.</span></div>
      <div class="os-connector">↓ Cross-check directory and allocation records</div>
      <div class="os-result">Mark block 17 in use, so a second file cannot overwrite its data.</div>`, 'os-caution')),
    'A contents analysis can identify large files. A repair utility checks for inconsistent file records and corrects recoverable errors. It may also identify bad sectors, mark them unusable and attempt to recover readable data.') +
    sources(toolChoice, '<span>The mark scheme covers fault detection and recovery. Storage use · Hodder AS &amp; A Level Computer Science, “Disk contents analysis/repair software”, PDF p230.</span>'),
};

const compression = {
  id: 'utility-file-compression', title: 'File compression',
  html: figure(
    '<p class="os-label">Lossless run-length example · the file contains only A and B</p>' +
    pair(panel('Original · 12 bytes', '<div class="os-byte-stream"><code>AAAAAAAA</code><code>BBBB</code></div><p>Each character occupies one byte.</p>'),
      panel('Encoded · 4 bytes', '<div class="os-byte-stream"><code>8A</code><code>4B</code></div><p>Each pair stores a one-byte count and a one-byte character. Header size is omitted.</p>', 'os-positive')) +
    '<div class="os-return"><strong>Transfer at 4 bytes per second</strong> · Original 12 ÷ 4 = 3 seconds. Encoded 4 ÷ 4 = 1 second, ignoring transfer overhead.<br><strong>Decompress</strong> · Eight As followed by four Bs reproduces all 12 original bytes.</div>',
    'For this repeated data, compression means fewer bytes to store or transmit. At the same transfer rate the download takes less time. Other inputs may compress by a different amount.') +
    sources(citation('13/O/N/23', 'Q5(b)(i)', 'Explain', 8, 6), citation('11/O/N/24', 'Q4(b)(ii)', 'Describe', 9, 7)),
};

const backup = {
  id: 'utility-backup-restore', title: 'Back-up software',
  html: figure(
    flow([['09:00 · scheduled copy','The utility copies report v1 from the working drive to a separate backup device.'],
      ['10:00 · edit','The working drive now holds v2. The latest completed backup still holds v1.'],
      ['11:00 · drive failure','The working drive fails. The backup device still contains v1.']]) +
    '<div class="os-restore"><b>Backup device · v1</b><span>→ restore →</span><b>Replacement drive · v1</b></div>',
    'Back-up software automatically makes regular copies so data can be restored after loss or corruption. Changes made after the last completed backup are absent from this restored version.') +
    sources(citation('11/O/N/24', 'Q4(a)(ii)', 'Explain', 9, 7)),
};

const libraryCall = {
  id: 'library-import-call', title: 'What is a program library?',
  html: '<p>A <strong>program library</strong> is a collection of pre-written subroutines that can be called from other programs. A <strong>routine</strong> is a named piece of code that performs a task. Calling it asks it to perform that task; the input values supplied by the caller are its <strong>arguments</strong>.</p>' +
    '<p>The caller can use a returned result without writing the routine’s algorithm itself. Examples include maths routines for square roots, image routines for resizing pictures and compression routines for producing smaller files.</p>' +
    figure(flow([['Make the library available','<code>import math</code><br>This Python statement makes the maths library available.'],
      ['Input → named operation','<code>side = math.sqrt(81)</code><br>The argument 81 is the input; <code>math.sqrt</code> names the square-root routine.'],
      ['Returned result → stored value','The routine returns <code>9.0</code>. Here <code>=</code> stores that result in the variable named <code>side</code>; it does not display it.']]),
    'Input 81 → square-root operation → returned result 9.0. The caller can use this value as a side length. You only need to read this call here, not write Python programs.') +
    check('For side = math.sqrt(49), identify the argument and returned value. Does this statement display the result?', '49 is the argument. The library routine returns 7.0, which is stored in side. Displaying it needs a separate output statement; the caller reuses the routine without writing its square-root algorithm.') + sources(libraries),
};

const dll = {
  id: 'library-dll-loading', title: 'DLL · two applications use one drawing routine',
  html: '<p>A <strong>Dynamic Link Library (DLL)</strong> is a separate file of compiled routines that applications link to when they load or while they run. <strong>Compiled</strong> means already translated for execution; an <strong>executable</strong> is a built program file, such as <code>Results.exe</code>. Linking connects a caller to the library routine it needs.</p>' +
    '<p>Results and GraphEditor both need to draw a graph. Compare where their drawing code is stored.</p>' +
    '<p>Calling <code>DrawPlot</code> asks the named routine to draw a graph from the supplied values. Each application uses the drawing code without writing that algorithm itself.</p>' +
    figure(pair(panel('Separate copies inside the applications', '<div class="os-apps"><b>Results.exe<br>Own DrawPlot code</b><b>GraphEditor.exe<br>Own DrawPlot code</b></div><p>The same drawing code is included in two application files.</p>'),
      panel('One separate library file', '<div class="os-apps"><b>Results.exe</b><b>GraphEditor.exe</b></div><div class="os-connector">Both call DrawPlot ↓</div><div class="os-service os-dll"><strong>Plots.dll</strong><span>The drawing code is stored here.</span></div>', 'os-positive')),
      'In the second design, each application calls the routine in a separate Dynamic Link Library (DLL). Its executable does not need its own incorporated copy of that routine.') +
    check('If the drawing routine needs a correction, which design allows its code to be replaced in one separate installed file?', 'The DLL design. A corrected, compatible Plots.dll can serve both applications. In the first design, each application contains its own copy that must be updated.') + sources(libraries),
};

const dllUpdate = {
  id: 'library-dll-update', title: 'DLL · follow a compatible correction',
  html: '<p>A <strong>compatible</strong> replacement still supplies the interface its callers expect: the routine’s name, accepted arguments and expected result. This lets a corrected DLL replace the old one without rebuilding each calling application.</p>' + figure(flow([['Before the correction', 'Both applications call DrawPlot(values). A bug in Plots.dll draws the labels incorrectly.'],
    ['Replace Plots.dll', 'The corrected routine still accepts the same arguments and supplies the expected result.'],
    ['Run the applications again', 'Each loads the corrected library and draws the labels correctly. Neither application executable needs rebuilding.']]),
    'Compatible applications can also share the DLL’s read-only code in memory. Changing the expected interface can break an existing call, even if the new routine works by itself.') +
    '<p><strong>Exam description:</strong> A Windows DLL is a separate file containing compiled routines that applications link to when they load or while they run. Sharing separately compiled code can save storage and allow a compatible library correction without recompiling each calling program.</p>' +
    check('An update renames DrawPlot to DrawChart and removes DrawPlot. Will unchanged applications necessarily work?', 'No. They still request DrawPlot. The update no longer supplies the expected interface, so the call can fail. A shared library update helps only if it remains compatible.', 'Apply it') + sources(libraries),
};

const benefits = {
  id: 'library-developer-benefits', title: 'How library files help a developer',
  html: figure(`<dl class="os-benefits">
    <div><dt>Reuse existing code</dt><dd>Calling a documented routine saves time writing the algorithm. It also makes complex operations available to a developer who could not implement them unaided.</dd></div>
    <div><dt>Reuse tested routines</dt><dd>Prior testing reduces the testing needed for the routine itself. Test the arguments, result and integration in the new application.</dd></div>
    <div><dt>Share separately compiled code</dt><dd>A DLL can serve several applications. Each executable can be smaller, and a compatible library fix can be distributed once.</dd></div>
    </dl>`, 'A benefit is easier to explain when you connect what the developer reuses to the work or storage it saves.') +
    sources(citation('11/O/N/24', 'Q4(c)', 'Explain', 10, 7), citation('11/O/N/25', 'Q5(b)(i)', 'Describe', 10, 8), libraries),
};

export const osMaterials = {
  '5.1.1': [operatingSystem],
  '5.1.2': [memory, files, security, hardware, processes],
  '5.1.3': [...formatter, virus, defrag, repair, compression, backup],
  '5.1.4': [libraryCall, dll, dllUpdate, benefits],
};
