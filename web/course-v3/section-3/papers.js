// Original extracts are local files. Each sample is a classroom response.
// Assessment navigation and the two teacher-controlled reveals are provided by deck.js.
(() => {
  'use strict';

  function question(id, title, label, marks, prompt, points, sample, options = {}) {
    const stem = id.startsWith('E3D') ? 's3-' + id.toLowerCase() : id.toLowerCase();
    const sheets = (kind, count) =>
      Array.from({ length: count }, (_, index) => 'papers/' + stem + '-' + kind + '-' + (index + 1) + '.png');
    return {
      title, label, marks, prompt, points, sample,
      qp: sheets('qp', options.questionSheets || 1),
      ms: sheets('ms', options.markSheets || 1),
      ...options
    };
  }

  function table(headings, rows) {
    return '<div class="question-table"><table><thead><tr>' +
      headings.map(h => '<th scope="col">' + h + '</th>').join('') + '</tr></thead><tbody>' +
      rows.map(row => '<tr>' + row.map(value => '<td>' + value + '</td>').join('') + '</tr>').join('') +
      '</tbody></table></div>';
  }

  function rows(outputs, numbered = false) {
    return Array.from({ length: 8 }, (_, index) => {
      const inputs = index.toString(2).padStart(3, '0').split('');
      const row = [...inputs, outputs ? outputs[index] : '____'];
      return numbered ? [index + 1, ...row] : row;
    });
  }

  function figure(file, description, width) {
    return '<img src="papers/' + file + '" alt="' + description + '" style="width:100%;max-width:' +
      width + 'px;height:auto;display:block;margin:6px auto">';
  }

  function pair(first, second) {
    return '<div style="display:flex;flex-wrap:wrap;gap:12px 24px;align-items:center"><div style="flex:1 1 315px;min-width:0">' +
      first + '</div><div style="flex:1 1 315px;min-width:0">' + second + '</div></div>';
  }

  const cctv = 'A networked closed-circuit television (CCTV) system in a house uses sensors and cameras to detect the presence of a person. It then tracks the person and records a video of their movements. Data from the CCTV cameras is transmitted to a central computer.';
  const game = 'A computer game is being designed that users will be able to play using a virtual reality (VR) headset.';

  window.HardwarePapers = {
    E021: question('E021', 'Machines in a factory', '9618/12 · Oct/Nov 2023 · 1(c)(i–ii)', 3,
      'A factory makes chocolate bars. The factory uses a conveyor belt that moves the products from one stage of production to the next stage.\nThe factory has many different machines with embedded systems.\n(i) Identify two features of embedded systems. [2]\n(ii) Identify one drawback of embedded systems. [1]',
      ['(i) One mark per feature, up to two. Accepted features include integration into a larger device, a dedicated task or limited set of tasks, and dedicated hardware with a processor, memory and input/output.', '(ii) Give one limitation, such as difficulty updating the firmware, adapting the device or repairing it.'],
      '(i) The computer is built into a larger machine. It is dedicated to a limited set of tasks.\n(ii) Adapting its firmware for a new task is difficult for an ordinary user.', { questionSheets: 2 }),

    E022: question('E022', 'A game headset', '9618/12 · May/June 2024 · 2(a)', 4,
      game + '\nComplete the description of the principal operation of a VR headset.\nA headset can have one or two ______ that output the image to the user. The headset has speakers that output surround sound to give a realistic experience. The user’s head movements are detected using a sensor. This sensor is a ______. The data is transmitted to a microprocessor that analyses the data to identify the ______ of movement. Some headsets use ______ that record the user’s eye movements for analysis.',
      ['One mark for each blank in its correct place.', 'Use a display component in the first blank. For head movement the scheme accepts gyroscope or accelerometer, then direction or speed. For eye tracking it specifies digital cameras.'],
      'In order: LCD displays · gyroscope · direction · digital cameras.'),

    E023: question('E023', 'Selecting items from a menu', '9618/12 · Oct/Nov 2025 · 8(b)(i)', 4,
      'A restaurant accesses software and stores data using cloud computing. The restaurant uses touchscreens as input devices to allow staff to select items from a menu.\nExplain how a touchscreen converts the point of touch to a selection from the menu.',
      ['Up to two marks for ways to detect a touch. Each distinct method earns one. Accepted routes include two resistive layers making contact, a capacitive change, an interrupted infrared beam, an optical shadow or an absorbed acoustic wave.', 'Up to two marks for selection. Obtain the touch coordinates, then recognise the corresponding menu item and add it to the order.'],
      'A capacitive screen detects a change in charge at the touched position. An alternative is a resistive screen, where the two layers touch and complete a circuit. The device determines the x and y coordinates. The software finds the menu item at those coordinates and adds it to the order.', { questionSheets: 2 }),

    E024: question('E024', 'A computer transferring data', '9618/13 · Oct/Nov 2024 · 2(a–b)', 6,
      'A memory buffer uses Dynamic RAM (DRAM).\n(a) Identify two differences between DRAM and Static RAM (SRAM). [2]\n(b) Explain how a memory buffer is used when a computer is transferring data to its magnetic hard disk drive. [4]',
      ['(a) One mark for each paired difference. Compare refresh, capacity per chip or access time.', '(b) Up to four points. Establish the different rates, the temporary store, faster transfer into it, slower transfer from it and the work the computer can continue doing.'],
      '(a) DRAM needs periodic refreshing while SRAM retains its bit without refresh while powered. DRAM generally has a longer access time than SRAM.\n(b) The computer supplies data faster than the disk can write it. It transfers data at its higher rate into a buffer, which holds the data temporarily. The disk takes the data from the buffer at its own slower rate, so the computer can continue with other work while space is available.'),

    E025: question('E025', 'A road bridge warning sign', '9618/12 · Oct/Nov 2024 · 9(a–b)', 4,
      'A road bridge has a weight limit and a height limit for vehicles. For example, a vehicle must weigh less than 10 000 kg and must have a height of less than 3 m. The bridge has a warning system. If a vehicle is approaching the bridge and it exceeds one or both limits, a sign displays a warning telling the driver of the vehicle to stop.\n(a) The bridge warning system uses sensors to detect if a vehicle exceeds the limits. Complete the table by identifying two different sensors that could be used by the system and describe how each sensor is used by the system. [2]\n(b) Explain whether the bridge warning system is an example of a monitoring system or of a control system. [2]',
      ['(a) One mark per suitable sensor paired with its specific use. Infrared checks height and pressure checks weight.', '(b) The name earns no mark. Give two justifications, such as the warning-only output and the absence of a corrective change to the measured inputs.'],
      '(a) Infrared sensor: a vehicle breaking a beam at the height limit is too tall. Pressure sensor: the load on the road sensor is used to check vehicle weight.\n(b) It monitors the vehicles. The sign only warns the driver. Switching it on does not automatically change the vehicle’s height or weight, so it supplies no corrective feedback to these inputs.',
      { table: { headings: ['Sensor', 'Use in bridge warning system'], rows: [['', ''], ['', '']] } }),

    E026: question('E026', 'Doors that open automatically', '9618/12 · Oct/Nov 2025 · 11', 3,
      'An automated system opens doors when a person is detected within 2 metres. The system closes the doors when there is no longer a person within 2 metres.\nIdentify whether the automated system is an example of a monitoring system or a control system. Justify your choice.',
      ['The identification itself earns no mark.', 'One mark each for the actuator, the way its output affects the next input, and the autonomous response to sensor feedback.'],
      'It is a control system. An actuator opens the doors. People can then pass through, changing what the sensor detects. When the sensor no longer detects anyone within two metres, the system automatically closes the doors.'),

    E027: question('E027', 'Four gate operations', '9618/12 · May/June 2024 · 1(a)', 4,
      'Describe the operation of each of the following logic gates:\nNAND\nNOR\nXOR\nOR',
      ['One mark for the complete operation of each gate. Give the deciding input condition and account for the other cases.', 'For XOR the inputs must differ to produce 1. OR also produces 1 for the input pair 11.'],
      'NAND outputs 0 only for 11, otherwise 1.\nNOR outputs 1 only for 00, otherwise 0.\nXOR outputs 1 when the two inputs differ, otherwise 0.\nOR outputs 0 only for 00, otherwise 1.'),

    E028: question('E028', 'Two expressions for output Z', '9618/12 · May/June 2023 · 6(a–b)', 4,
      '(a) Draw the logic circuit for this logic expression: [2]\nZ = (R XOR S) AND (NOT T NOR P)\n(b) Complete the truth table for this logic expression: [2]\nZ = (NOT P OR Q) XOR (R NOR Q)',
      ['(a) One mark for XOR and the final AND connected to their correct inputs. One mark for NOT and NOR connected to their correct inputs.', '(b) The first four correct outputs earn one mark. The last four correct outputs earn one mark.'],
      '(a) The two branches feed the final AND, as shown.\n(b) In PQR order 000 to 111, the Z column is 0, 1, 1, 1, 1, 0, 1, 1.',
      { questionHtml: table(['P', 'Q', 'R', 'Z'], rows()), sampleDiagram: '<figure style="margin:0">' +
        figure('e028-figure-ms-1.png', 'R XOR S and NOT T NOR P supply the two inputs to the final AND gate.', 540) +
        '<figcaption>Part (a) · Accepted drawing from the Cambridge mark scheme</figcaption></figure>' }),

    E3D01: question('E3D01', 'An architect’s model', '9618/11 · Oct/Nov 2025 · 10(a)', 3,
      'An architect needs a model of a building.\nExplain how the model will be printed using a 3D printer.',
      ['Up to three distinct points. Generic points include a digital CAD or 3D model, additive manufacture, making one layer at a time and repeating for successive layers.', 'Details specific to a printing process have a combined limit of one mark, for example heating and extruding material in FDM.'],
      'The printer uses a digital model made in CAD software. It deposits material to form one layer of the building. It repeats the process for successive layers until the whole model has been built.'),

    E3D02: question('E3D02', 'A programmer buying a computer', '9618/11 · May/June 2025 · 6(a)(i)', 4,
      'A programmer is buying a new computer. The programmer is considering the following two computers.',
      ['One mark for each correct blank. Distinguish the magnetised surfaces, the rotating shaft, the moving component and the physical field that changes.'],
      'In order: platters · spindle · read/write head · magnetic field.',
      { questionHtml: pair(table(['Computer 1', 'Computer 2'], [
          ['Quad-core 2.2 GHz processor', 'Dual-core 3.8 GHz processor'], ['16-bit architecture', '32-bit architecture'],
          ['1 GB Random Access Memory (RAM)', '2 GB RAM'], ['500 GB magnetic hard disk', '500 GB solid state drive (SSD)']
        ]), '<p>Computer 1 has a magnetic hard disk. Complete the description of the principal operation of a magnetic hard disk by writing the missing words.</p>' +
        '<p>The magnetic hard disk has one or more ______ that can be magnetised. These are mounted on a ______ and rotate at high speed. A ______ is moved across the surface on an arm. When data is read, the changes in the ______ produce a change in the electric current.</p>') }),

    E3D03: question('E3D03', 'Storing readings on a disc', '9618/11 · Oct/Nov 2024 · 3(d)(i–ii)', 7,
      'The computer system is used to store data received from a temperature sensor every five seconds. The data is stored on an optical disc using an optical disc reader/writer.\n(i) Describe the principal operation of an optical disc reader/writer. [4]\n(ii) The computer uses a buffer when writing data to the optical disc. Explain the use of a buffer when writing data to the optical disc. [3]',
      ['(i) Up to four points. Follow the spinning disc, positioning of the laser head on its spiral track and the optical changes used to store and recover bits.', '(ii) Up to three points. Link the different speeds to temporary storage, fast entry, slower removal, avoiding overload or allowing the computer to continue.'],
      '(i) The disc spins. The optical head positions the laser along the spiral track. A write laser changes the recording layer. On reading, the head detects differences in reflected light and the drive decodes the changes as bits.\n(ii) The computer supplies data faster than the drive writes it. It puts data into a temporary buffer at the higher rate. The drive takes the data from the buffer at its own rate.'),

    E3D04: question('E3D04', 'Three memory technologies', '9618/13 · Oct/Nov 2025 · 4(c)', 3,
      'Complete the table by writing the name of the type of memory technology for each description.',
      ['One mark for each correct row. Match the erase method and the requirement to remove the chip. The final row describes a single write after manufacture.'],
      '1. EEPROM (electrically erasable programmable ROM)\n2. EPROM (erasable programmable ROM)\n3. PROM (programmable ROM)',
      { table: { headings: ['Description', 'Memory technology'], rows: [
        ['A read only memory where the contents can be erased using a voltage pulse. The contents can be changed multiple times without physically removing the memory.', ''],
        ['A read only memory where the contents are erased using ultraviolet (UV) light. The memory must be physically removed to be reprogrammed.', ''],
        ['A read only memory where the contents can be written only once after manufacture.', '']
      ] } }),

    E3P09: question('E3P09', 'Memory for a laptop', '9618/13 · Oct/Nov 2023 · 7(a)', 2,
      'A laptop computer has Static RAM (SRAM). A virtual reality headset and a laser printer are connected to the laptop.\nExplain why Static RAM is used in the laptop instead of Dynamic RAM.',
      ['One mark per point, up to two. SRAM has a shorter access time and it does not require periodic refresh. Its speed suits processor cache.'],
      'SRAM has a shorter access time than DRAM. A powered SRAM cell holds its bit without periodic refresh, making SRAM suitable for the laptop processor’s fast cache.'),

    E3P01: question('E3P01', 'Memory in a central computer', '9618/11 · May/June 2023 · 4(a)(i–ii)', 4,
      cctv + '\nThis computer has both Read Only Memory (ROM) and Random Access Memory (RAM).\n(i) Describe the contents of the ROM in the central computer. [2]\n(ii) The central computer has Dynamic RAM (DRAM). Identify two advantages of using DRAM instead of Static RAM (SRAM). [2]',
      ['(i) Give any two. ROM may hold the central computer’s bootstrap program, CCTV firmware if the computer also controls the system, or parts of the operating system.', '(ii) One mark each for two advantages. Accepted reasons include lower unit cost, higher bit density and a simpler cell using fewer transistors.'],
      '(i) ROM stores the bootstrap instructions that start the central computer. If this computer also controls CCTV, its ROM can hold the firmware that starts the CCTV system.\n(ii) DRAM costs less per unit of capacity. It can fit more bits into the same chip area.'),

    E3P02: question('E3P02', 'Storing the CCTV recordings', '9618/11 · May/June 2023 · 4(b)', 4,
      cctv + '\nThe central computer stores the video files on secondary storage.\nDescribe two reasons why magnetic storage is more appropriate than solid state storage for this computer.',
      ['Two reason-and-application pairs, worth two marks each.', 'Link lower cost per storage unit to the capacity required for large video files. Link continuous read/write activity to the expected longevity of magnetic storage under this recording workload.'],
      'Magnetic storage costs less per gigabyte, so the high capacity needed for large video files is more affordable. If people pass often, the system may repeatedly record and overwrite video. Under that heavy workload a magnetic drive can last longer because it avoids the write/erase limit of flash cells.', { questionSheets: 2 }),

    E3P03: question('E3P03', 'Memory in a game headset', '9618/12 · May/June 2024 · 2(c)', 3,
      game + '\nThe VR headset has Electrically Erasable Programmable Read Only Memory (EEPROM).\nExplain the benefits of using EEPROM instead of other types of Read Only Memory (ROM) in the VR headset.',
      ['Up to three accepted benefits. EEPROM permits repeated firmware changes. Relate these to new features, updating selected bytes or updating with the chip in place.'],
      'EEPROM can be erased and reprogrammed repeatedly, so firmware updates can add new features to the headset. The updates can be made without removing the chip from the headset.', { questionSheets: 2 }),

    E3P04: question('E3P04', 'Reading a logic diagram', '9618/12 · Oct/Nov 2025 · 9(a)', 2,
      'Consider the following logic circuit. Write the logic expression for the logic circuit. Do not simplify the expression.',
      ['One mark for the inverted XOR of A and B.', 'One mark for the final NAND with the OR of the B AND C branch and A. Keep the original structure.'],
      'X = (NOT (A XOR B)) NAND ((B AND C) OR A)',
      { questionHtml: figure('e3p04-figure-qp-1.png', 'Question 9(a), original logic circuit from inputs A, B and C to output X.', 840) }),

    E3P05: question('E3P05', 'Checking a completed table', '9618/12 · Oct/Nov 2025 · 9(b)', 2,
      'Consider the following logic expression: X = NOT ((A NAND B) XOR (NOT A OR NOT C)).\nA truth table for the logic expression is given. There are three errors in the truth table. Identify the three errors in the truth table by writing the row numbers with an incorrect output.',
      ['One mark for one or two correct row numbers. Both marks require all three correct row numbers.'],
      'Row 2, row 4 and row 7.\nCheck row 2 (001). A NAND B = 1 and NOT A OR NOT C = 1. Their XOR gives 0. The last NOT makes X = 1, but the table shows 0. Check rows 4 and 7 the same way.',
      { questionHtml: table(['Row number', 'A', 'B', 'C', 'X'], rows('10101011', true)) }),

    E3P06: question('E3P06', 'An expression for output Q', '9618/11 · Oct/Nov 2025 · 3(b)', 2,
      'Write the logic expression for the following truth table.',
      ['One mark for a correct AND term for one of the rows in which Q is 1.', 'For the second mark, supply the other correct term and join the two terms with OR.'],
      'Q = (NOT R AND NOT S AND T) OR (R AND S AND NOT T)',
      { questionHtml: table(['R', 'S', 'T', 'Q'], rows('01000010')) }),

    E3P07: question('E3P07', 'A diagram and an empty table', '9618/13 · May/June 2023 · 1(b)', 2,
      'Complete the truth table for this logic circuit.',
      ['The first four correct outputs earn one mark. The last four correct outputs earn one mark.'],
      'In ABC order 000 to 111, write the X column as 1, 0, 1, 0, 1, 0, 0, 1.',
      { questionHtml: pair(figure('e3p07-figure-qp-1.png', 'Question 1(b), original circuit with inputs A, B and C and output X.', 650), table(['A', 'B', 'C', 'X'], rows())) }),

    E3P08: question('E3P08', 'Floodlight and audio alarm', '9618/11 · Oct/Nov 2024 · 5(b)', 2,
      'A security system has both a floodlight (very bright light) and an audio alarm. The floodlight (X) and audio alarm (Y) operate according to the following criteria.',
      ['One mark for each correct expression. The light has three simultaneous conditions.', 'For the alarm, the enabled input must apply to every alternative trigger. Group the alternative triggers together.'],
      'X = E AND A AND C\nY = E AND (B OR C OR D)',
      { questionSheets: 2, questionHtml: pair(table(['Parameter', 'Meaning', '1', '0'], [
        ['A', 'External daylight level', 'Low', 'High'], ['B', 'Front door', 'Open', 'Closed'],
        ['C', 'Person within 2 m', 'Detected', 'Not detected'], ['D', 'Back door', 'Open', 'Closed'], ['E', 'Security system', 'Switched on', 'Switched off']
      ]), '<p><b>The floodlight turns on (X = 1) if:</b><br>• the security system is switched on <b>and</b><br>• the external daylight level is low <b>and</b><br>• a person is detected within 2 m.</p>' +
        '<p><b>The audio alarm turns on (Y = 1) if:</b><br>• the security system is switched on <b>and</b><br>• one or more doors are open, or a person is detected within 2 m.</p>' +
        '<p><strong>Write logic expressions for the security system.</strong><br>X = ______<br>Y = ______</p>') }),
  };
})();
