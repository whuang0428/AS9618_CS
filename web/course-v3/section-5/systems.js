(() => {
  'use strict';
  const slides = [];
  const lead = text => '<p class="sys-lead">' + text + '</p>';
  const ask = text => '<p class="sys-ask">' + text + '</p>';
  const event = (text,count,unit='event') => '<p class="sys-event">' +
    (count === undefined ? '' : '<b>' + count + ' ' + unit + (count===1 ? '' : 's') + ' · </b>') + text + '</p>';
  function table(headings, rows) {
    return '<table class="sys-table"><thead><tr>' + headings.map(h => '<th scope="col">' + h + '</th>').join('') +
      '</tr></thead><tbody>' + rows.map(([name,...cells]) => '<tr><th scope="row">' + name + '</th>' +
        cells.map(value => '<td>' + value + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
  }
  function tiles(items) {
    return '<dl class="sys-tiles">' + items.map(([label,value]) => '<div><dt>' + label +
      '</dt><dd>' + value + '</dd></div>').join('') + '</dl>';
  }
  function blocks(values, first = 1, active = -1, contents = []) {
    return '<div class="sys-blocks" style="--blocks:' + values.length + '">' +
      values.map((value,i) => '<div class="' + (active === i ? 'sys-active ' : '') +
        (value === 'Free' || value === '·' ? 'sys-free' : 'sys-used') + '"><small>' + (first+i) +
        '</small><b>' + value + '</b>' + (contents.length ? '<em>' + contents[i] + '</em>' : '') + '</div>').join('') + '</div>';
  }
  function page(unit,id,title,visual,summary = false) {
    slides.push({unit,id,title,visual,summary,...(summary ? {kicker:'Answer writing'} : {})});
  }
  function knowledgeSummary(unit,id,title,headings,rows) {
    slides.push({unit,id,title,summary:true,kicker:'Knowledge summary',
      visual:'<div class="sys-overview">'+table(headings,rows)+'</div>'});
  }
  function steps(unit,id,title,visual,states) {
    slides.push({unit,id,title,visual,frames:states.map(html => ({html}))});
  }
  function choiceSteps(unit,id,title,intro,label,choices,states) {
    const selections = new WeakMap();
    slides.push({unit,id,title,visual:intro + '<div class="sys-setting"><label>' + label +
      ' <select>' + choices.map(name => '<option>' + name + '</option>').join('') + '</select></label></div>',
    frames:states(0).map(() => ({html:''})),
    mount(root,state) {
      const select = root.querySelector('select');
      select.selectedIndex = state.input ?? 0;
      selections.set(root,states(select.selectedIndex));
      select.addEventListener('change',() => {
        state.input = select.selectedIndex;
        selections.set(root,states(state.input));
        root.dispatchEvent(new Event('restart-frames'));
      });
    },
    onFrame(root,index) { root.querySelector('.frame').innerHTML = selections.get(root)[index]; }});
  }
  function task(unit,id,title,marks,prompt,points,sample) {
    slides.push({unit,id,title,task:{marks,prompt,points,sample}});
  }

  function printerDrawing(printing = null) {
    const sheet = printing === null ? '<path d="M66 125h59m-61 9h50m-53 9h43" stroke="#7d9080" stroke-width="3"/>' :
      '<text x="99" y="149" text-anchor="middle" font-size="38" font-weight="700" fill="#183e33">' + printing + '</text>';
    return '<svg viewBox="0 0 210 170" aria-hidden="true">' +
      '<path d="M55 62V12h99v50" fill="#fffef6" stroke="#375a4f" stroke-width="3"/><path d="M67 27h69m-69 9h55" stroke="#a6b5a3" stroke-width="3"/>' +
      '<path d="M43 54h120l22 20H26z" fill="#aec7b9" stroke="#375a4f" stroke-width="3"/><rect x="25" y="73" width="161" height="55" rx="8" fill="#527c70" stroke="#375a4f" stroke-width="3"/>' +
      '<circle cx="168" cy="88" r="4" fill="#d6e99d"/><path d="M48 112h115" stroke="#193a30" stroke-width="9"/>' +
      (printing === '' ? '' : '<path d="M58 113h94l-8 45H48z" fill="#fffef6" stroke="#375a4f" stroke-width="3"/>' + sheet) + '</svg>';
  }

  page(1,'os-need','Why a computer needs an operating system',
    lead('An editor can change a letter. How does it put that letter on paper when the printer model changes?') +
    '<figure class="sys-print"><div class="sys-print-layout"><div class="sys-computer"><h2>On the computer</h2>' +
    '<div class="sys-apps"><div><b>Editor</b><small>Letter · 1 page</small></div><div><b>Browser</b><small>Map · 2 pages</small></div></div>' +
    '<div class="sys-spool"><strong>Operating system · shared print queue</strong>' +
    '<table><thead><tr><th>Job</th><th>Pages</th><th>Status</th></tr></thead><tbody>' +
    '<tr><th>Letter</th><td>1</td><td>Printing</td></tr><tr><th>Map</th><td>2</td><td>Waiting</td></tr></tbody></table>' +
    '<p><b>Device driver</b> supplies commands for the installed printer.</p></div></div>' +
    '<div class="sys-peripheral">' + printerDrawing() +
    '<b>Physical printer</b><span>Printing the letter</span></div></div>' +
    '<figcaption>Both applications request Print. The OS queues their pages for the same device.</figcaption></figure>' +
    ask('A browser can request the same service. Which software needs to know the printer’s particular commands?'));
  page(1,'os-purpose-summary','Operating system services and user interfaces',
    lead('System software manages the computer. Application software performs a user task.') +
    table(['Need','How the OS meets it'],[
      ['Give instructions','Select an icon in a graphical user interface or type a command in a command-line interface.'],
      ['Run applications','Applications use common OS services such as printing.'],
      ['Share hardware','The OS manages access to memory, the processor and peripherals. Drivers hide device commands.'],
      ['Error checking and recovery','When paper runs out, the OS pauses printing, alerts the user and resumes after a refill.']
    ]) + ask('Two apps request Print. Which software issues the commands for that printer?'),true);

  const ramStates = targetIndex => {
    const target = targetIndex === 0 ? 11 : 13;
    const allowed = target === 13;
    const snapshots = [
      ['No applications have started. Predict how many free locations will remain after two are allocated.',0],
      ['The OS allocates 10 and 11 to the editor.',1],
      ['The OS allocates 12 and 13 to the player. Both programs now have working memory.',2],
      ['The editor writes 7 in its private location 11.',3],
      ['The player requests a write of 9 to location '+target+'. Check its owner before deciding.',4],
      [(allowed ? 'Allowed. The player writes in its own area.' : 'Denied. The editor’s private value is protected.'),5],
      ['The editor exits. Its locations become available for another program.',6],
      ['The camera receives the released RAM. The OS allocates space to each process, protects its data and reuses the space when the process exits.',7]
    ];
    return snapshots.map(([message,i]) => {
      const owners = [0,1,2,3,4,5].map(offset => offset < 2 ? (i===7 ? 'Cam' : i>0 && i<6 ? 'Edit' : 'Free') :
        offset < 4 && i>=2 ? 'Play' : 'Free');
      const values = ['·',i>=3 && i<6 ? '7' : '·','·',allowed && i>=5 ? '9' : '·','·','·'];
      const decision = i<4 ? 'None' : i===4 ? 'Pending' : allowed ? 'Allowed' : 'Denied';
      return blocks(owners,10,i===3 ? 1 : i===4 || i===5 ? target-10 : -1,values) +
        tiles([['Free locations',owners.filter(x=>x==='Free').length + ' / 6'],['Player write',decision]]) + event(message,i);
    });
  };
  choiceSteps(1,'os-memory','Memory management',
    lead('RAM holds the instructions and data of active programs. Each box shows a private working location, its owner and its value. A dot means no value is shown.'),
    'Player’s write address',['11','13'],ramStates);

  const processEvents = [
    ['Ready','Ready','Idle','—','—','The OS keeps a ready queue of processes waiting for CPU time. Both processes are ready. Neither has used this core yet.'],
    ['Running','Ready','Editor','—','—','The scheduler chooses the editor. It considers priorities and waiting time to give ready tasks fair access.'],
    ['Waiting','Ready','OS','Line 2','—','The editor requests input. The OS saves where to resume while the editor waits.'],
    ['Waiting','Running','Player','Line 2','—','The scheduler runs the player. The core can do useful work while the editor waits.'],
    ['Ready','Running','Player','Line 2','—','A device interrupt signals that input has arrived. The editor is ready. Who still has the core?'],
    ['Ready','Ready','OS','Line 2','Line 5','The player’s time slice ends. The OS saves line 5 as the next line to run when the player resumes.'],
    ['Running','Ready','Editor','Resumed at 2','Line 5','The scheduler restores the editor at line 2. Separate example: to send a sound clip to the player, an editor can use a shared buffer. Other memory stays private.']
  ];
  steps(1,'os-process','Process management',
    lead('A process is a program in execution. On one CPU core, a scheduler chooses which ready process runs next. One step below is one scheduling or input event.'),
    processEvents.map(([a,b,cpu,as,bs,message],i) => table(['Process','State','Saved position'],[
      ['Editor',a,as],['Player',b,bs]
    ]) + tiles([['Core now executing',cpu]]) + event(message,i)));

  page(1,'os-resource-summary','Memory and process management in multitasking',
    lead('Multitasking lets several active programs make progress. Explain how each resource is shared.') +
    table(['Resource','What the OS does','Why it helps'],[
      ['RAM','Chooses which processes stay in RAM and allocates separate areas.','Several programs and their data can stay in RAM. Protection prevents one process overwriting another’s data.'],
      ['CPU time','Keeps track of ready processes and schedules the next one. Saves the state of a process it pauses.','Another process can use the core while the first waits. Restoring the saved state lets the first process resume.']
    ]) + ask('<b>Explain</b> · “The OS keeps the editor’s data in its protected area of RAM. While the editor waits for input, the scheduler gives the player CPU time.”'),true);

  function bufferChip(data) {
    return '<div class="sys-chip"><samp>' + (data || '—') + '</samp></div>';
  }
  const fileEvents = [
    ['—','','','None','The OS organises storage in allocation units. A file system such as NTFS uses directories to locate the blocks of each file.'],
    ['note.txt','','','Closed','Create an empty file. The OS checks file naming rules and adds the name to the directory.'],
    ['note.txt','','','Open','On opening note.txt the OS checks the application’s access. Other programs may share the file if permissions allow.'],
    ['note.txt','BLUE','','Open','Write BLUE. The OS allocates block 3, writes the data and records its location.'],
    ['note.txt','BLUE','','Closed','Close the file. Its data stays on the storage device.'],
    ['flag.txt','BLUE','','Closed','Rename the file. Predict which stored block its new name will find.'],
    ['flag.txt','BLUE','','Open','Search by the new name. Open flag.txt. Its directory entry still points to block 3.'],
    ['flag.txt','BLUE','BLUE','Open','Read block 3. The application now has a copy of the stored word.'],
    ['flag.txt','BLUE','BLUE','Closed','Close the file. The application keeps its copy. The OS also supports copying or moving files between folders.'],
    ['—','','BLUE','None','Delete flag.txt. Block 3 is free for reuse. Which copy can the application still read?']
  ];
  steps(1,'os-files','File management',
    lead('Follow one file in the Club folder. Compare the data allocated on disk with the copy in RAM.'),
    fileEvents.map(([name,disk,app,handle,message],i) =>
      '<figure class="sys-file-map"><div class="sys-directory"><h3>' +
      '<svg viewBox="0 0 36 26" aria-hidden="true"><path d="M2 24V2h12l4 4h15v18z" fill="#efa" stroke="#365e50" stroke-width="2"/>' +
      '<path d="M2 24L6 10h29l-3 14z" fill="#e5b865" stroke="#365e50" stroke-width="2"/></svg> Directory · Club/</h3>' +
      table(['File name','First block'],[[name,disk ? '3' : '—']]) + '</div>' +
      '<div><h3>Disk blocks</h3><div class="sys-allocation">' +
      '<span>2<small>Other</small></span><span class="sys-block3">3<small>' + (disk ? 'Used' : 'Free') +
      '</small><samp>' + (disk || '—') + '</samp></span><span>4<small>Other</small></span></div></div>' +
      '<div><h3>App read buffer · RAM</h3>' + bufferChip(app) +
      'File access · <b class="sys-file-access">' + handle + '</b></div></figure>' + event(message,i,'operation')));
  const accessEvents = [
    ['Signed out','No request','C','—','Each account starts with a separate copy of the same file. Both people want to save room D.'],
    ['Identity checked','No request','C','—','Both enter the correct account name and password. Authentication checks who the user is.'],
    ['Signed in','Write D requested','C','—','Both request a write. Use the access rights in the top row to predict each result.'],
    ['Signed in','Check rights','C','—','Only the editor account has permission to write. The visitor can read the file.'],
    ['Signed in','Result returned','D','—','Apply the decision. An authorised write changes the stored room.'],
    ['Signed in','Event logged','D','Recorded','The audit log records who tried to write and the result. Security management can also apply updates and arrange recovery of lost files.']
  ];
  steps(1,'os-security','Security management',
    lead('Two independent sessions start with Room C. Each step performs the same operation for both accounts.'),
    accessEvents.map(([auth,request,value,log,message],i) => table(['Record','Editor account','Visitor account'],[
      ['Access rights','Read + write','Read only'],['Account',auth,auth],
      ['Write request',i===3 ? 'Allowed' : request,i===3 ? 'Denied' : request],
      ['Saved room',value,'C'],['Audit event',log==='Recorded' ? 'Editor · write · allowed' : '—',log==='Recorded' ? 'Visitor · write · denied' : '—']
    ]) + event(message,i)));

  function paperIcon(job) {
    return '<svg class="sys-sheet" viewBox="0 0 44 52" role="img" aria-label="Page ' + job + '">' +
      '<path d="M2 1H30L42 13V51H2Z" stroke="#375a4f" stroke-width="2" fill="' + (job==='A' ? '#def0c1' : '#cce5fa') + '"/>' +
      '<path d="M30 1V13H42" fill="#fff" stroke="#375a4f" stroke-width="2"/>' +
      '<text x="22" y="40" text-anchor="middle" font-size="30" font-weight="700" fill="#183e33">' + job + '</text></svg>';
  }
  const printEvents = [
    // Waiting jobs, transfer buffer, page in the printer, output tray, interrupt.
    ['','','','','—','The editor has page A and the browser has page B. Neither has submitted a print job.'],
    ['A','','','','—','The editor submits A. The OS puts the request in the job queue.'],
    ['AB','','','','—','The browser submits B. It waits behind A. Which job will the driver send first?'],
    ['B','A','','','—','The driver issues printer commands. The buffer holds A’s data until the slower printer can take it.'],
    ['B','','A','','—','The printer takes the data from the buffer. B remains queued.'],
    ['B','','','A','A complete','The printer finishes A and signals completion with an interrupt.'],
    ['','B','','A','Handled A','The OS handles the signal. The driver can now prepare the next job.'],
    ['','','B','A','—','The printer takes B’s data from the buffer.'],
    ['','','','AB','B complete','The second page has printed. The device reports completion.']
  ];
  steps(1,'os-hardware','Hardware management',
    lead('The OS installs drivers to communicate with peripherals. It receives keyboard input and sends pages to a printer. Track pages A and B.'),
    printEvents.map(([queue,buffer,printing,done,interrupt,message]) => {
      const status = printing ? 'Printing ' + printing : buffer ? 'Ready for ' + buffer : done ? done.at(-1) + ' complete' : 'Idle';
      const pulse = interrupt.endsWith('complete');
      return '<figure class="sys-print-jobs"><div><h3>OS print queue</h3><ol>' +
        [0,1].map(n => '<li>' + (queue[n] ? paperIcon(queue[n]) + (queue[n]==='A' ? 'Editor' : 'Browser') : '—') + '</li>').join('') +
        '</ol></div><div class="sys-transfer"><h3>Transfer buffer</h3>' + bufferChip(buffer) + '</div>' +
        '<div class="sys-device">' + printerDrawing(printing) + '<b>' + status + '</b></div>' +
        '<div><h3>Output tray</h3><div class="sys-tray">' + [...done].map(paperIcon).join('') + '</div>' +
        'Pages printed · <b>' + done.length + '</b></div>' +
        '<figcaption>Interrupt <svg viewBox="0 0 88 24" aria-hidden="true"><path fill="none" stroke-width="3" ' +
        (pulse ? 'stroke="#9a4a1b" d="M1 21H20V3H47V21H87"' : 'stroke="#54746a" d="M1 21H87"') + '/></svg>' +
        '<b>' + interrupt + '</b></figcaption></figure>' + event(message);
    }));

  const management = [
    ['Memory management','Allocate, protect and release RAM.','One process cannot overwrite another’s protected area.'],
    ['Process management','Schedule ready work and save state.','Another program runs while the first waits, then the first can resume.'],
    ['File management','Track names, directories and storage blocks.','Users can rename a file without moving its data.'],
    ['Security management','Authenticate users, check rights and log attempts.','A read-only user cannot overwrite the file.'],
    ['Hardware management','Use drivers, buffers and interrupts.','A slow printer receives data at its own rate.']
  ];
  slides.push({unit:1,id:'os-management-summary',title:'Operating system management tasks',summary:true,kicker:'Knowledge summary',
    frames:Array.from({length:6},(_,n)=>({html:'<div class="sys-overview">'+
      table(['Task','Action','Effect'],management.map(([name,act,effect],i)=>[name,i<n?act:'—',i<n?effect:'—']))+'</div>'+
      ask(n===5?'A print job pauses after a fault. How can error checking and recovery help the user finish it?':'Before the next row, predict one action and its effect.')}))});
  task(1,'os-lab-transfer','The audio booth',4,
    'Mira signs in successfully in a recording booth. Her account may read a shared track but cannot replace it. A recording program waits for microphone input while a metronome program is ready.\n\nExplain why the old track survives Mira’s attempted save [2] and how the metronome can keep sounding on a single core [2].',
    ['Authentication identifies Mira.','The OS checks her account’s read-only permission and denies the write.','The scheduler selects the ready metronome while the recording process is waiting.','The OS preserves the waiting process’s state so it can resume when the input is available.'],
    'The OS recognises Mira from her sign-in. Her account lacks write permission, so the OS rejects the replacement. The scheduler gives the ready metronome the core while the recording process waits. The OS saves the recording process’s state so it can resume when input arrives.');

  task(1,'os-file-transfer','A shared map file',4,
    'Two different applications use a map stored on a memory card. A user renames maps/old.dat to maps/town.dat. The allocation record still points to blocks 8 and 12. One application tries to open the old path, and the other tries the new path. Both accounts have read access.\n\nPredict each result and explain why [2]. Both applications now use maps/town.dat. Explain how the operating system and the card reader’s driver help them read the map [2].',
    ['The old path no longer has a directory entry, so opening it fails.','The new path leads to the same blocks and returns the original map.','Both applications can request the same OS file-reading service.','The driver handles the commands needed to transfer data from the card reader.'],
    'The old name is absent from the directory, so the first open fails. The new entry still leads to blocks 8 and 12, so the second application reads the same map. Both applications can use the OS file service. The reader’s driver supplies the device-specific commands to read the blocks.');

  page(2,'utility-need','Why an operating system provides utility software',
    lead('The OS can open a saved file. Who helps when the storage is nearly full, a file is damaged, or the whole drive fails?') +
    table(['What you observe','Maintenance work needed'],[
      ['“Only 2 GB free”','Find which folders occupy the space so the user can decide what to move or remove.'],
      ['“Cannot read this file”','Check for a storage fault and attempt to recover readable data.'],
      ['“Drive unavailable”','Restore a previously made copy on another device.']
    ]) + ask('Utilities configure, analyse, optimise or maintain a system. Which symptom calls for a fault check?'));

  function readings(items) {
    return '<figcaption class="sys-totals">' + items.map(([name,value]) =>
      '<span>' + name + ' · <b>' + value + '</b></span>').join('') + '</figcaption>';
  }
  const formatEvents = [
    ['None','None','—','This region already has six data blocks and space for file records. Which records must the formatter create?'],
    ['Empty','All free','—','Run the formatter. It creates an empty directory and allocation map. Formatting an old volume can lose files without securely erasing every byte.'],
    ['bird.img','2 and 5 used','—','Save bird.img. File management allocates two blocks and stores the two parts of the image.'],
    ['bird.img','2 and 5 used','File open','Open bird.img. Look up the addresses in its record. Which block will the application read first?'],
    ['bird.img','2 and 5 used','Part A','Read block 2. One part has reached the application.'],
    ['bird.img','2 and 5 used','Part A + B','Read block 5. Both parts have arrived in file order.']
  ];
  steps(2,'utility-format','Disk formatter',
    lead('Partitioning divides a disk into regions. Here one region forms a volume the OS can use separately. Formatting sets up its file system.'),
    formatEvents.map(([dir,alloc,app,message],i) => {
      const disk = i<2 ? ['·','·','·','·','·','·'] : ['·','A','·','·','B','·'];
      return '<figure class="sys-utility">' + blocks(disk,1,i===4 ? 1 : i===5 ? 4 : -1) +
        table(['Directory','First part · A','Next part · B'],[[dir,...['A','B'].map(part =>
          disk.includes(part) ? 'Block ' + (disk.indexOf(part)+1) : '—')]]) +
        readings([['Allocation',alloc],['Application',app]]) + '</figure>' + event(message,i,'operation');
    }));

  const scanEvents = [
    'A signature is a recognition pattern for a known threat. This model uses letters for patterns.',
    'Update the database. It now includes pattern M from a newly identified virus.',
    'The checker reads the file. Compare its pattern with each signature. Will it match?',
    'The comparison is complete. Only a recognised pattern can trigger this signature check.',
    'Quarantine isolates a matched file from normal use. A scan can miss a threat whose pattern is unknown.'
  ];
  choiceSteps(2,'utility-virus','Virus checker',
    lead('A virus checker scans a downloaded file before it runs. Change the pattern to test another download.'),
    'Pattern found in download',['M','Z'],index => scanEvents.map((message,i)=>{
      const pattern = index===0 ? 'M' : 'Z';
      const db = i===0 ? ['K'] : ['K','M'];
      const hit = db.includes(pattern);
      const result = i<2 ? 'Not checked' : i===2 ? 'Reading file' : hit ? 'Match' : 'No match';
      const file = i<4 ? 'Held for scanning' : hit ? 'Quarantined' : 'Released by this check';
      return '<figure class="sys-utility">' + table(['Known signature','File pattern','Matches?'],
        db.map(signature=>[signature,pattern,i<3 ? '—' : signature===pattern ? '<b>Yes</b>' : 'No'])) +
        readings([['Files checked',i<3 ? 0 : 1],['Comparison',result],['File status',file]]) + '</figure>' + event(message);
    }));

  const scattered = ['A1','·','B1','A2','·','A3'];
  const tidy = ['A1','A2','A3','B1','·','·'];
  const defragMoves = [[4,2],[3,4],[6,3]];
  const layouts = [[...scattered]];
  for (const [from,to] of defragMoves) {
    const next = [...layouts[layouts.length-1]];
    next[to-1] = next[from-1];
    next[from-1] = '·';
    layouts.push(next);
  }
  steps(2,'utility-defragment','Defragmentation software',
    lead('On this magnetic hard disk (HDD), keep A1 in block 1. Put A1, A2 and A3 next to each other in order. Move one part at a time to a free block (·).'),
    layouts.map((layout,i) => '<figure class="sys-utility">' + blocks(layout,1,i ? defragMoves[i-1][1]-1 : -1) +
      table(['File part','A1','A2','A3','B1'],[['Block',...['A1','A2','A3','B1'].map(part=>layout.indexOf(part)+1)]]) +
      readings([['Blocks moved',i],['Free blocks',layout.filter(part=>part==='·').length + ' / ' + layout.length]]) + '</figure>' +
      event(i ? 'Move '+layout[defragMoves[i-1][1]-1]+' from '+defragMoves[i-1][0]+' to '+defragMoves[i-1][1]+'. '+
        (i===3?'A now occupies adjacent positions. Its three parts contain the same bytes.':'Which block must move next to make A contiguous?') :
        'Which free block immediately follows A1? What occupies the place A3 will need?')));

  // Each action reads one block beneath the head or moves the head one position.
  // A completed reader preserves its last action, head position and counters.
  function readerStates(layout) {
    let head = 0;
    let read = 0;
    let moves = 0;
    const states = [{head,read,moves,action:'Ready'}];
    while (read < 3) {
      const target = layout.indexOf('A'+(read+1));
      let action;
      if (head === target) {
        read++;
        action = 'Read A'+read;
      } else {
        head += Math.sign(target-head);
        moves++;
        action = 'Move to '+(head+1);
      }
      states.push({head,read,moves,action});
    }
    return states;
  }
  function readerLane(label,layout,state) {
    const total = state.read + state.moves;
    return '<section class="sys-lane"><h3>'+label+'</h3>'+blocks(layout,1,state.head)+
      '<p class="sys-reading"><b>'+state.read+'/3 read</b><span>'+state.moves+' moves</span><span>'+total+' actions</span>'+
      '<span>'+ (state.read===3 ? 'Complete' : state.action) +'</span></p></section>';
  }
  choiceSteps(2,'utility-hdd-read','Defragmentation and HDD head movement',
    lead('Read A1, A2, A3 from position 1. Each step moves the outlined head or reads a block.'),
    'Original position of A2',['4','5'],choice=>{
      const before = choice===0 ? scattered : ['A1','·','B1','·','A2','A3'];
      const first = readerStates(before);
      const second = readerStates(tidy);
      return first.map((state,i)=>readerLane('Before defragmentation',before,state)+
        readerLane('After defragmentation',tidy,second[Math.min(i,second.length-1)])+
        event(i===first.length-1 ? 'The contiguous layout needed fewer head moves. Real HDD access time also depends on rotation and transfer. An SSD has no moving head.' :
          'Predict each head’s next action. Positions represent neighbouring tracks.'));
    });

  page(2,'utility-analysis','Disk contents analysis and disk repair',
    lead('Check the space totals. Which report calls for a repair?')+
    '<div class="disk-evidence"><figure><figcaption>100 GB total · 95 GB used · 5 GB free</figcaption>'+
    '<div class="space-use" role="img" aria-label="70 GB media, 25 GB other files and 5 GB free"><span>70</span><span>25</span><span>5</span></div></figure>'+
    '<figure><figcaption>Read test · one faulty sector</figcaption>'+
    '<svg viewBox="0 0 300 72" role="img" aria-label="A small area of a disk track with an unreadable sector marked by a cross">'+
    '<path d="M10 43Q150 -21 290 43L276 70Q150 12 24 70Z" fill="#d9e5df" stroke="#405e56"/>'+
    '<path d="M65 23L76 51M118 13L122 42M180 13L176 42" stroke="#405e56" fill="none"/>'+
    '<path d="M180 13Q207 15 235 23L224 51Q200 44 176 42Z" fill="#ffd4b2" stroke="#8a3518"/>'+
    '<path d="M196 21L214 40M215 23L194 37" stroke="#8a3518" stroke-width="4"/></svg></figure></div>'+
    table(['Evidence','Nearly full volume','File read error'],[
      ['Observation','70 GB media, 25 GB other files, 5 GB free.','One sector (a storage unit) cannot be read.'],
      ['Action','An analyser totals space by file or folder.','A repair utility checks for faults, marks bad sectors and tries to recover data.'],
      ['Why use it?','The user sees which files to review first.','Recovered data or a corrected record may make a file usable.']
    ]) + ask('If repair cannot recover the data, which earlier copy could help?'));

  page(2,'utility-disk-summary','Disk formatting, analysis, repair and defragmentation',
    table(['Starting condition','Action to describe'],[
      ['New volume needs a file system','A formatter prepares the volume. It sets up a file system and allocation records, such as a file allocation table (FAT). A full format can check for errors.'],
      ['Find what uses the space','Contents analysis reports space used per file or folder.'],
      ['Unreliable sectors or damaged file records','Disk repair marks bad sectors and attempts to recover data or correct file records.'],
      ['Parts of a file are scattered on an HDD','Defragmentation groups file blocks contiguously. Less head movement can shorten access time.']
    ]) + ask('<b>Explain</b> · “The analyser shows that media uses 70 GB, so the user can review that folder first.”'),true);

  const runs = ['XXX','YYYYY'];
  const compressStates = [
    'Lossless compression lets us recover the original bytes exactly. Which repeated characters could we group?',
    'Encode the first run. A count and its character replace XXX.',
    'Encode the second run. Four bytes now describe all eight original bytes.',
    'Extract the first pair. Three X characters return.',
    'Extract the second pair. Compare all eight restored characters with the original.'
  ];
  function byteRow(label,groups) {
    const bytes = groups.map((group,i)=>[...group].map(value=>'<samp class="sys-run-'+i+'">'+value+'</samp>').join('')).join('');
    return [label,'<div class="sys-byte-lane">'+(bytes || '—')+'</div>',groups.join('').length];
  }
  steps(2,'utility-compress','File compression',
    lead('Each letter or single-digit count takes one byte. Each step encodes or extracts one run of repeated letters.'),
    compressStates.map((message,i)=>'<figure class="sys-utility sys-bytes">' + table(['File','One byte per cell','Bytes'],[
      byteRow('Original',runs),
      byteRow('Encoded',runs.slice(0,i).map(run=>run.length+run[0])),
      byteRow('Extracted',runs.slice(0,Math.max(0,i-runs.length)))
    ]) + '</figure>' + event(message,i,'operation')));
  page(2,'utility-compression-use','File compression for storage and transfer',
    lead('A 24 MB file compresses to 6 MB. The connection carries 3 MB each second. Ignore overhead and the time taken to compress or extract.') +
    table(['Same file','Original','Compressed'],[
      ['Storage used','24 MB','6 MB'],['Time to transfer','24 ÷ 3 = 8 s','6 ÷ 3 = 2 s']
    ]) + ask('Which quantity is fixed? The transfer rate is the same. Sending fewer bytes saves time and storing fewer bytes saves space. Compression saves space only when the new representation is smaller.'));

  function backupStates(lateEdit) {
    const laterCopy = lateEdit ? 'V1' : 'V2';
    const schedule = [
      ['09:00','V1','None','None','None','The laptop holds V1. Each schedule uses a separate backup device.'],
      ['09:05','V1','V1','V1','None','Both schedules make a copy of the working file.'],
      lateEdit
        ? ['09:20','V1','V1','V1','None','The second schedule copies V1 again. The user has not edited the file yet.']
        : ['09:15','V2','V1','V1','None','The user saves V2. Predict which device will capture this edit at 09:20.'],
      lateEdit
        ? ['09:22','V2','V1','V1','None','The user saves V2 after the second backup. Which copies contain it?']
        : ['09:20','V2','V1','V2','None','Only the second schedule makes a backup at 09:20.'],
      ['09:25','Lost','V1',laterCopy,'None','The laptop drive fails. Use each surviving backup to predict the restore result.'],
      ['09:30','Lost','V1',laterCopy,'Restored','Restore each surviving copy to a replacement drive. Change the edit time and predict which schedule will capture it.']
    ];
    return schedule.map(([time,working,one,two,recovery,message]) =>
      table(['At '+time,'09:05 copy','09:05 + 09:20 copies'],[
        ['Laptop drive',working,working],['Separate backup',one,two],
        ['Replacement drive',recovery==='Restored'?one:'None',recovery==='Restored'?two:'None']
      ]) + event(message));
  }
  choiceSteps(2,'utility-backup','Back-up software',
    lead('Automatic schedules make regular copies without relying on someone to remember. Compare two schedules when the drive fails at 09:25.'),
    'Time V2 is saved',['09:15','09:22'],backupStates);

  knowledgeSummary(2,'utility-choice-summary','Utility software and when to use it',
    ['Utility','When and why to use it'],[
      ['Disk formatter','Create the file system and allocation records on a volume.'],
      ['Virus checker','Scan files against up-to-date signatures. Quarantine a recognised threat to stop it running.'],
      ['Defragmentation software','Group scattered HDD blocks so the head travels less.'],
      ['Disk contents analysis','Report usage by file or folder so the user can review large files.'],
      ['Disk repair','Check damaged file records or unreadable sectors. Attempt to fix records, recover readable data and mark bad sectors.'],
      ['File compression','Use fewer bytes to store or send. Lossless extraction restores the original bytes.'],
      ['Back-up software','Make regular copies on separate storage. If the original fails, restore the version captured in a surviving copy.']
    ]);
  task(2,'utility-field-transfer','The survey team’s storage log',5,
    'An outdoor survey team has two incidents. On Monday a working disk has only 1 GB free. On Friday that disk fails completely. Their only surviving copy was made on Wednesday, before Thursday’s new survey.\n\nIdentify a utility and explain its use for Monday [2]. State one recovery action for Friday, which survey data it can recover, and why Thursday’s data is missing [3].',
    ['Monday: disk contents analysis.','Its report shows which files or folders use the most space, so the team can decide what to move or remove.','Friday: restore the surviving backup to another drive.','The Wednesday copy can recover the data present when that copy was made.','The only surviving copy predates Thursday’s survey.'],
    'Use disk contents analysis on Monday to locate the folders using most of the disk space. On Friday restore the Wednesday backup to a replacement drive. This recovers the files as they were on Wednesday. The new survey was created afterwards and was never included in the surviving copy.');
  task(2,'utility-archive-transfer','The sound archive',4,
    'A studio stores an exact 30 MB recording in separated blocks on a magnetic hard disk. One engineer wants the head to move less while reading the recording. A second engineer wants to send an exact copy through a 20 MB upload limit. A trial lossless archive occupies 18 MB.\n\nFor each engineer choose a suitable utility and explain how it meets that engineer’s need. [2 + 2]',
    ['First engineer: defragmentation software.','It gathers the file blocks into contiguous positions so the head travels less.','Second engineer: lossless file compression.','The 18 MB archive fits the 20 MB limit and extraction restores the exact original data.'],
    'Use defragmentation for local reading. It brings the recording’s blocks together so the HDD head can read them with less movement. Use lossless compression for the upload. The 18 MB archive fits below 20 MB and the recipient can extract the original recording exactly.');
  window.SystemsSlides = slides;
})();
