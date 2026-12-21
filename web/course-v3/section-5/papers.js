// Local facsimiles, PDF identities and crop coordinates are registered in papers/sources.json.
(() => {
  'use strict';
  const papers = {};
  function add(id, afterTopic, label, title, marks, prompt, points, sample, options = {}) {
    const stem = (id.startsWith('E5') ? 's5-' : '') + id.toLowerCase();
    const { questionSheets = 1, ...attributes } = options;
    papers[id] = {
      afterTopic, label, title, marks, prompt, points, sample, ...attributes,
      qp: Array.from({length: questionSheets}, (_, index) => 'papers/' + stem + '-qp-' + (index + 1) + '.png'),
      ms: ['papers/' + stem + '-ms-1.png']
    };
  }

  add('E039', 'os-management-summary', '9618/12 · May/June 2024 · Q6', 'Multitasking on a computer', 4,
    'A computer has an Operating System (OS). Memory management and process management are two OS tasks. Explain how memory management and process management support multi-tasking.',
    ['Give evidence from both tasks. The limit is three marks for either task and four overall.',
     'Memory management can keep data from several active programs in RAM at once and protect their separate areas.',
     'Process management selects the next process and pauses or switches processes so they share processor time.'],
    'The OS keeps data for several active programs in RAM at once. It protects their memory areas so one cannot overwrite another. The OS chooses which process will run next. It pauses one process and switches to another so both share the processor.', {recall: true});

  add('E5D01', 'os-management-summary', '9618/11 · Oct/Nov 2025 · Q5(a)(i–ii)', 'Tasks performed by an operating system', 4,
    'The Operating System (OS) is responsible for hardware and security management in a computer system. (i) State two tasks that are performed by hardware management. [2] (ii) State two tasks that are performed by security management. [2]',
    ['Hardware earns one mark per task, up to two. Examples include installing drivers, managing device communication and handling hardware interrupts.',
     'Security earns one mark per task, up to two. Examples include authenticating users, enforcing permissions and keeping an activity log.'],
    '(i) It manages communication with devices and handles hardware interrupts.\n(ii) It authenticates users and enforces access permissions.', {recall: true});

  add('E5C01', 'utility-choice-summary', '9618/12 · Oct/Nov 2022 · Q1(a)', 'Five utilities and six purposes', 5,
    'Draw one line from each utility software to its most appropriate purpose. On paper, you may give the five number–letter pairs.',
    ['Award one mark for each complete match.',
     'Virus checking scans for malicious code. Formatting initialises a disk. Backup makes a recoverable copy.',
     'Disk repair addresses inconsistencies. Defragmentation groups file blocks contiguously.'],
    '1–B, 2–D, 3–E, 4–F, 5–A.', {
      recall: true,
      table: {
        headings: ['Utility', 'Possible purpose'],
        rows: [
          ['1  Virus checker', 'A  To reorganise files so they are contiguous'],
          ['2  Disk formatter', 'B  To scan for malicious program code'],
          ['3  Backup', 'C  To decrease the file size'],
          ['4  Disk repair', 'D  To initialise a disk'],
          ['5  Defragmentation', 'E  To create copies of files in case the original is lost'],
          ['—', 'F  To check for and fix inconsistencies on a disk']
        ]
      }
    });

  add('E5D03', 'utility-choice-summary', '9618/13 · Oct/Nov 2023 · Q5(b)(i–ii)', 'Downloading an air-quality program', 5,
    'A programmer uses an Integrated Development Environment (IDE) to develop a program that monitors air quality. The program is distributed by downloading the source code and its library files from a web server. (i) Explain the reasons for compressing the files. [2] (ii) The program files are stored on a new hard disk after they have been downloaded. Describe the reasons why a hard disk formatter is needed for the new hard disk. [3]',
    ['Compression earns up to two marks. Explain the shorter transfer time and the reduced storage requirement.',
     'Formatting earns up to three marks. Credit preparation for first use, creating a file system, setting up its file allocation table and checking the disk for errors.'],
    '(i) Fewer bytes have to travel, so the download takes less time at the same data rate. The compressed files also occupy less storage space.\n(ii) The new disk must be prepared for use. The formatter creates a file system and sets up its allocation records, such as a file allocation table.', {questionSheets: 2, recall: true});

  add('S5R1', 'utility-choice-summary', '9618/12 · Oct/Nov 2025 · Q8(b)(ii)', 'A restaurant touchscreen', 2,
    'A restaurant accesses software and stores data using cloud computing. The restaurant uses touchscreens as input devices to allow staff to select items from a menu. The image files that are displayed on the touchscreen have been corrupted. Identify two examples of utility software that could be used to recover the images.',
    ['One mark for disk repair (the scheme also accepts disk contents analysis here). Counting space alone cannot restore files. Repair software tries to recover readable data.',
     'One mark for backup software. Recovery from a backup requires a usable earlier copy.'],
    'Disk repair software and backup software.', {questionSheets: 3});

  add('S5R4', 'libraries-summary', '9618/23 · Oct/Nov 2023 · Q1(c)', 'Complex statistical functions', 1,
    'A program is being developed in pseudocode before being converted into a programming language. The program makes use of complex statistical functions. The required functions are not built-in to the programming language and are too complicated for the programmer to write. One solution would be to employ another programmer who has experience of writing these functions, as there is no time to train the existing programmer. State one other way that these functions may be provided for inclusion in the program.',
    ['One mark for identifying the use of routines from a program library.'],
    'Import a suitable statistics library and call its routines from the program.', {questionSheets: 2});

  add('E040', 'libraries-summary', '9618/12 · May/June 2023 · Q7(a)(i–ii)', 'A shared program library', 6,
    'A software developer is working in a team writing a program for a client. The developer is writing a new program library to be used by the other team members. (i) Define the term program library. [2] (ii) Explain two benefits to the developer of choosing to create a Dynamic Link Library (DLL). [4]',
    ['For the definition, identify pre-written routines and how other programs can import or call them. Maximum two marks.',
     'Give two DLL benefits. Each earns one mark for the benefit and one for the linked explanation.',
     'Examples include smaller executables because the library code is separate, and independent fixes because a compatible DLL can be replaced without recompiling its callers.'],
    '(i) A program library is a collection of pre-written routines that other programs can call.\n(ii) The application executable is smaller because it need not include all the library code. A compatible fix can be made in the separate DLL, so the developer can update it without rebuilding the application.', {recall: true});

  add('S5R2', 'libraries-summary', '9618/23 · Oct/Nov 2025 · Q1(a)', 'An encryption program', 3,
    'A user requires a program that implements complex data encryption to a recognised international standard. A programmer has started the design of the program. The programmer decides to use a library routine to provide part of the solution. One reason for this is that library routines may perform functions that the programmer is unable to program themselves. State three other benefits of using library routines in the development of the program.',
    ['Give three distinct benefits. The reason already given is excluded.',
     'A tested routine has already been checked. A ready-made routine saves development time. Selecting an implementation of the required standard can satisfy the specification.',
     'An update supplied by the maintainer can also reduce maintenance work. Maximum three marks.'],
    'The routine has already been tested. Reusing it speeds up development. The programmer can select an implementation that complies with the required encryption standard.');

  add('E5D04', 'translator-types-summary', '9618/13 · May/June 2025 · Q3(a)', 'Complete the translator descriptions', 4,
    'A programmer is writing a program in a high-level language. Complete the description of compilers and interpreters by writing the missing words.',
    ['One mark per correct term, in the supplied order.',
     'Compilation: (1) an executable file or .exe, (2) source code or program code.',
     'Interpretation: (3) stops, (4) immediately or in real time.'],
    '1. an executable file\n2. source code\n3. stops\n4. immediately', {
      recall: true,
      questionHtml: '<div class="question-text"><p>A compiler checks all the code before attempting to translate the program. If any errors are found, they are all reported at the same time and the program does not translate or run. If there are no errors found, the compiler produces <b>(1) ____</b>, which can run without access to the <b>(2) ____</b>.</p><p>An interpreter translates one line of code and then runs it, before moving to the next line of code. If the line of code has an error, the interpreter <b>(3) ____</b> and displays the error. The programmer can correct the error <b>(4) ____</b> and then the interpreter continues from that point.</p></div>'
    });

  add('E043', 'translator-choice-summary', '9618/12 · May/June 2023 · Q7(b)', 'A team writing a client program', 3,
    'A software developer is working in a team writing a program for a client. The development team needs to use a translator whilst writing the program for the client. Identify whether an interpreter or a compiler would be more appropriate at this stage of the program development. Justify your choice.',
    ['The choice earns zero by itself. Award up to three marks for reasons on the chosen route.',
     'Interpreter route: test incomplete sections, change the code during development and see the effect immediately, enabling debugging at each stage.',
     'Compiler route: identify several errors together, produce an executable and use that executable for repeated tests without recompiling unchanged code.'],
    'I would use an interpreter. The team can test a small section while the rest is unfinished. They can change it and see the result immediately, so they can debug the program at each stage of development.\n\nAlternatively, I would use a compiler. It can identify several errors in a single build. Once the code translates, the team has an executable. They can try many test inputs on that executable without recompiling the unchanged source.', {questionSheets: 2, recall: true});

  add('E5D05', 'java-summary', '9618/11 · Oct/Nov 2023 · Q6(b)', 'A high-level language', 1,
    'A programmer uses both a compiler and an interpreter to translate a program written in a high-level language. State one reason why some high-level languages are partially compiled and partially interpreted.',
    ['One reason earns the mark. For portability, connect the intermediate program with an interpreter on each target platform.',
     'The scheme also accepts reusing the compiled intermediate program without recompiling the source, or CPU-specific optimisation when the runtime generates native machine code.'],
    'The same intermediate code can run on different platforms because each platform can interpret it using a compatible runtime.', {questionSheets: 2, recall: true});

  add('E5D06', 'ide-editor-summary', '9618/11 · Oct/Nov 2024 · Q4(d)(i)', 'Displaying source code', 2,
    'A student uses a laptop to write a program that is saved as a text file. The program code is written using an Integrated Development Environment (IDE). One presentation feature found in a typical IDE is prettyprint. Identify and describe one other presentation feature found in a typical IDE.',
    ['One mark for an eligible feature and one for its matching description.',
     'Expanding and collapsing shows or hides the statements in a code block. The scheme also accepts automatic indentation or formatting as you type. For example, the editor indents the next line after IF. Explain this action separately from prettyprint, which can reformat existing code.'],
    'Expand and collapse code blocks. The programmer can hide the statements inside a block to see the surrounding structure, then expand the block to read them again.', {questionSheets: 2, recall: true});

  add('E044', 'debugger-summary', '9618/12 · May/June 2023 · Q7(c)', 'Features used by a development team', 4,
    'A software developer is working in a team writing a program for a client. The development team uses an Integrated Development Environment (IDE). Complete the table by describing the typical features found in an IDE.',
    ['Breakpoint: pause execution at a chosen line to inspect progress or values.',
     'Dynamic syntax checking: flag syntax errors while code is being entered.',
     'Context-sensitive prompt: suggest suitable code or complete the current statement.',
     'Single stepping: execute one line at a time so values can be checked. One mark per description.'],
    'Breakpoints pause execution at a selected line so the programmer can inspect current values. Dynamic syntax checks underline syntax errors as code is entered. Context-sensitive prompts suggest code that can follow at the cursor. Single stepping runs one statement at a time so its effect on values can be checked.', {
      recall: true, questionSheets: 2,
      table: {headings: ['Feature', 'Description'], rows: [
        ['Breakpoints', ''], ['Dynamic syntax checks', ''], ['Context-sensitive prompts', ''], ['Single stepping', '']
      ]}
    });

  add('S5R3', 'debugger-summary', '9618/22 · Oct/Nov 2024 · Q1(b)', 'An incorrect result from Lookup()', 3,
    'A program has been developed and released for general use. After a few months of use an error is detected where under certain circumstances it outputs an unexpected value. The program contains a function Lookup(). After investigation, it is found that this is the function that sometimes returns an incorrect value. An Integrated Development Environment (IDE) is used to help locate the error. The IDE features of watch window, single stepping and breakpoint will be used. Explain these features including the order that they will be used in to locate the error in Lookup().',
    ['Start by setting a breakpoint in Lookup() and explain that it stops execution at the selected statement.',
     'Then execute one statement at a time using single stepping.',
     'Use the watch window to see the values of variables as the statements run. Each described action earns one mark.'],
    'Set a breakpoint at the start of Lookup() and run until execution stops there. Single-step through the function, executing one statement at a time. After each step, read the variables in the watch window to find the first value that differs from the expected value.', {questionSheets: 2});
  window.SoftwarePapers = papers;
})();
