/* Teaching models for hardware roles, dedicated controllers and memory. */
(() => {
  'use strict';

  function table(headings, rows) {
    return '<div class="sys-table"><table><thead><tr>' +
      headings.map(heading => '<th scope="col">' + heading + '</th>').join('') +
      '</tr></thead><tbody>' + rows.map(row => '<tr><th scope="row">' + row[0] +
        '</th>' + row.slice(1).map((cell,i) => '<td data-heading="' + headings[i+1] + '">' + cell + '</td>').join('') + '</tr>').join('') +
      '</tbody></table></div>';
  }
  function model(text) {
    return '<p class="sys-example"><strong>Worked answer</strong> ' + text + '</p>';
  }
  function frame(html, note) { return {html, note}; }
  function prompt(text) { return '<p class="sys-prompt">' + text + '</p>'; }
  function heading(text) { return '<h2>' + text + '</h2>'; }
  function devicePhoto() {
    return '<figure class="sys-photo"><div class="sys-pins"><img src="media/uno.webp" alt="Arduino Uno development board. A row of digital connectors runs across the top, with the main microcontroller at lower right.">' +
      '<b style="left:64%;top:9%">1</b><b style="left:70%;top:61%">2</b></div>' +
      '<figcaption>Arduino Uno Rev3 · real development board</figcaption></figure>';
  }
  const groupOne = [
    window.DeviceScenes.recorder,
    {id:'hardware-roles-summary',unit:1,title:'Input, output, primary memory and secondary storage',kicker:'Answer workshop · Explain the need',
      visual:table(['Role','Question to ask','What this provides'],[
        ['Input','Where does the value come from?','A device supplies data or instructions to the computer.'],
        ['Output','Who needs the result?','A device presents a result or carries out an action.'],
        ['Primary memory','What does the processor use now?','Holds instructions and data the processor can access directly.'],
        ['Secondary storage','What must survive shutdown?','Keeps programs and saved data for later use. A removable device can carry a separate copy.'],
      ]) + model('The counter needs RAM to change the current total. Saving the total on the internal drive lets the walker retrieve it after power is removed.')},
    {id:'field-sketch',unit:1,title:'A field sketch',task:{marks:3,prompt:'A student edits a sketch on a tablet. The saved file is version 1. Only the working copy contains the new drawing. Explain why a sudden shutdown matters and how to take the new drawing to a second, offline computer.',
      points:['The new drawing is held in volatile working memory and can be lost when power is removed.','Save the edited version to non-volatile secondary storage before shutdown.','Copy that saved version onto removable storage and connect it to the second computer.'],
      sample:'The edit is in RAM, so a power cut would lose it and leave version 1 on the drive. Save the new version, copy it to a USB drive and take the drive to the other computer.'}},
    {id:'embedded-board',unit:1,title:'Embedded systems and the microcontroller',visual:
      '<div class="sys-photo-layout">' + devicePhoto() + '<div>' + heading('Find the computer on the board') +
      '<ol><li><b>Digital pins.</b> A button can supply an input here. Another pin can send an output to a lamp circuit.</li>' +
      '<li><b>Microcontroller.</b> This chip contains a processor, memory and input/output circuits.</li></ol>' +
      '<p>Imagine fitting this board inside a timer and giving it just the program for timing handwashing.</p></div></div>'},
    window.DeviceScenes.timer,
    {id:'embedded-choices',unit:1,title:'Benefits and drawbacks of embedded systems',
      visual:heading('A timer fixed to a sink')+table(['Design choice','Consequence for this timer'],[
        ['The built-in timing program is firmware. The controller can run firmware directly without an operating system to manage multiple applications.','One simple task needs little processing. A small, low-power chip fits the case and can extend battery life.'],
        ['Build many units with the same small set of parts.','Each unit can cost less to make.'],
        ['Provide only enough memory and pins for the timing program.','Adding a camera may require a different controller.'],
        ['Seal the controller with no user update facility.','Repairing a fault or updating its built-in software (firmware) may need a specialist. Discarding the timer creates electronic waste.'],
      ])},
    {id:'embedded-summary',unit:1,title:'Embedded systems: identify, explain and justify',kicker:'Answer workshop · Feature and consequence',
      visual:table(['Command','How to organise the answer','Handwashing timer example'],[
        ['Identify two features','Name the larger device. Name the dedicated job.','The controller is built into the timer. It runs the handwashing countdown.'],
        ['Explain a benefit','Link one design property to a user need.','A low-power controller extends battery life at a sink without a mains supply.'],
        ['Explain a drawback','State a limitation and its effect.','Adding image processing may need a larger board. Sealed units can be hard to repair or update, increasing waste.'],
      ])},
    {id:'portable-label-maker',unit:1,title:'A portable label maker',task:{marks:3,prompt:'A portable label maker must run for a whole shift on a small battery. Next year it may need to translate text between several languages. Explain one benefit and one possible limitation of a controller designed just for the current job.',
      points:['Hardware sized for printing simple labels can use little power.','This helps the label maker last a shift between charges.','Limited memory or processing capacity can make the new translation feature difficult to add.'],
      sample:'A low-power controller can run the label maker for longer between charges. Its memory may be too small for translation dictionaries, so a future upgrade may need a replacement controller.'}},
  ];

  const groupThree=[
    ...window.BufferSlides,
    {id:'buffer-summary',unit:3,title:'Buffers: explain the speed mismatch',kicker:'Answer workshop · Explain a transfer',
      visual:table(['Step','Technical statement'],[
        ['Identify the mismatch','Name the faster producer and slower consumer. Use the direction of transfer in the question.'],
        ['Place data in temporary storage','The producer can do other work after sending a burst. Sensor samples can wait here for processing.'],
        ['Follow the data out','The consumer reads at its own rate. An interrupt is a device signal requesting processor attention. A full buffer can signal the processor to pause sending.'],
      ])+model('An empty printer buffer can trigger an interrupt requesting another burst from the processor. A camera can buffer recent frames for rewind and overwrite the oldest frames as new ones arrive.')+
      prompt('A headset plays frames faster than they arrive. Which device should request more data, and when?')},
    {id:'buffer-transfer-task',unit:3,title:'A display receives a burst',task:{marks:3,prompt:'Six blocks fill a display buffer. This display removes two blocks together at the end of each second. How many remain in the buffer after two seconds? Wait until the buffer is empty. Eight blocks arrive together. Explain how a larger buffer would help.',
      points:['Two seconds remove 2 × 2 = 4 blocks, leaving 6 − 4 = 2.','An eight-block buffer could accept all eight blocks immediately.','The display would still take two blocks per second.'],
      sample:'Two blocks remain after two seconds. With capacity for eight, the sender could pass the whole next burst into an empty buffer without waiting. The display would still remove two blocks per second.'}},
    window.DeviceScenes.camera,
    {id:'ram-rom-summary',unit:3,title:'RAM and ROM compared',kicker:'Answer workshop · Paired differences',
      visual:table(['Compare','RAM','ROM family'],[
        ['Normal operation','Read and write current programs, readings or results.','Read persistent instructions or data. Some types allow special updates.'],
        ['Power removed','Ordinary RAM loses its contents. Two common types are static RAM (SRAM) and dynamic RAM (DRAM).','Programmed contents remain available.'],
        ['Digital camera','Holds current image data while editing.','Supplies firmware when the camera starts.'],
        ['Network router','Holds current packets and working tables.','Supplies persistent startup instructions.'],
      ])+model('A router changes its packet buffer repeatedly, so it uses writable RAM. Startup instructions must survive a power cut, so non-volatile firmware memory is suitable.')},
    {id:'startup-instructions',unit:3,title:'ROM in a computer and its peripherals',
      visual:prompt('A museum workstation starts up before its label printer is ready.')+
        table(['Power-on event','Host computer','Label printer'],[
          ['Firmware location','ROM on the host board','ROM on the printer controller'],
          ['First work','Initialises host hardware and starts loading the operating system.','Initialises its own print mechanism.'],
          ['Printer still starting','The operating system can already be running.','Cannot accept the label until its mechanism is ready.']
        ])+
        model('The host BIOS starts the computer. The printer has its own startup code. If the host also controls a museum display directly, its ROM can hold the display’s startup code too. Some systems keep operating-system components in ROM.')},
    ...window.MemoryCellSlides,
    {id:'choose-ram',unit:3,title:'SRAM and DRAM for a cache or a large workspace',
      visual:prompt('Compare two example chips. Access time is the wait for data. A nanosecond (ns) is one billionth of a second. Capacity is measured here in mebibytes (MiB).')+
        table(['Example component','Read access','Capacity','Price per MiB'],[
          ['SRAM chip','3 ns','1 MiB','8 cost units'],
          ['DRAM chip','40 ns','256 MiB','1 cost unit'],
        ]),
      frames:[
        frame(heading('A processor needs a small cache'),'A cache holds frequently used data near the processor. The design needs 1 MiB with access in at most 5 ns. Which chip meets both conditions?'),
        frame(heading('Compare the limit with both read times'),'3 ns ≤ 5 ns; 40 ns > 5 ns. The SRAM chip meets the cache timing limit. Now choose 256 MiB for a photo editor. Either access time is acceptable, but the budget is 300 cost units.'),
        frame(heading('Use the price for the required capacity'),'SRAM would cost 256 × 8 = 2048 units. DRAM costs 256 × 1 = 256 units. In this design the larger DRAM workspace fits the budget. The figures illustrate two choices, not specifications for all memory chips.'),
      ]},
    {id:'sram-dram-summary',unit:3,title:'SRAM and DRAM: choose for the device',kicker:'Answer workshop · Compare and justify',
      visual:table(['Compare','Static RAM','Dynamic RAM'],[
        ['After a write','Linked inverters form a latch that holds one bit.','A capacitor stores the bit as a charge level.'],
        ['As time passes','Powered feedback holds the bit without refresh.','Charge leaks. Refresh restores the charge before the bit is lost.'],
        ['Access and cost','Typically faster access and more expensive per bit.','Typically slower access and cheaper per bit.'],
        ['Capacity in the same area','More circuitry per bit; lower density.','Fewer transistors per bit, higher density.'],
      ])+model('Fast SRAM cuts cache delays. When open photos fill RAM, the system may move parts to slower storage and read them back later. This is paging. How could more RAM reduce the wait when switching photos?')},
    {id:'eprom-window',unit:3,title:'PROM, EPROM and EEPROM: change a stored setting',visual:
      '<div class="sys-photo-layout"><figure class="sys-photo"><div class="sys-pins"><img src="media/eprom.webp" alt="Close-up of an EPROM chip with the silicon die visible through its round erase window."><b class="window-pin" style="left:52%;top:30%">↓</b></div><figcaption>EPROM · the round window admits ultraviolet light</figcaption></figure>' +
      '<div>'+heading('An empty scale reads 2 g. Store a correction that survives shutdown and can change after sealing.')+
      '<p><b>PROM</b> (programmable ROM) can be programmed once. Permanent links in a fuse-based chip encode the bits.</p>'+
      '<p><b>EPROM</b> (erasable programmable ROM) is normally removed, erased as a whole with ultraviolet light through the window, then programmed again.</p>'+
      '<p><b>EEPROM</b> (electrically erasable programmable ROM) can be erased and rewritten electrically, including while installed in a suitable circuit.</p></div></div>'},
    {id:'rom-updates-summary',unit:3,title:'PROM, EPROM and EEPROM compared',kicker:'Answer workshop · Select an update method',
      visual:table(['Question','PROM','EPROM','EEPROM'],[
        ['Keeps data without power?','Yes','Yes','Yes'],
        ['Can the programmed contents change?','No. Program once.','Yes. Erase the chip with UV light, then reprogram.','Yes. Erase and reprogram electrically; selected bytes can be updated on byte-addressable devices.'],
        ['When is this useful?','Fixed contents throughout the product’s life.','Whole-chip changes possible with access to the window and an eraser.','A device needs repeated updates while installed.'],
      ])+model('A sealed scale can accept new features or calibration data through a user update. Programming EEPROM after assembly can save factory labour. The setting survives shutdown.')},
    {id:'lab-timer-service',unit:3,title:'Servicing a laboratory timer',task:{marks:3,prompt:'A timer already contains a windowed UV-erasable chip. A technician must replace the whole program using the same chip. Explain the update procedure and predict what happens to the new program when the timer is unplugged.',
      points:['Expose the EPROM window to ultraviolet light to erase its contents.','Use a programmer to write the replacement program after erasure.','The newly programmed contents remain without power because EPROM is non-volatile.'],
      sample:'Erase the EPROM with ultraviolet light through its window, then electrically program the cleared chip with the replacement instructions. The program remains stored when the timer is unplugged.'}},
  ];
  window.SystemSlides=[...groupOne,...groupThree];
})();
