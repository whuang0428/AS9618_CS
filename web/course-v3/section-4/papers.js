// Each record has a corresponding QP and MS entry in papers/sources.json.
// Only short classroom renderings are shown on the slide. The originals include the supplied tables.
(() => {
  'use strict';
  const papers = {};
  const table = (headings, rows) => '<div class="question-table"><table><thead><tr>' +
    headings.map(h => '<th scope="col">' + h + '</th>').join('') + '</tr></thead><tbody>' +
    rows.map(row => '<tr>' + row.map(v => '<td>' + v + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
  // Read down the first half, then the second. The same order works when the tables stack on a phone.
  const pairedTable = (headings, rows) => '<div class="paired-tables">' +
    table(headings, rows.map(row => row.slice(0,2))) +
    table(headings, rows.filter(row => row[2] !== '—').map(row => row.slice(2))) + '</div>';
  function question(id, anchor, title, marks, prompt, points, sample, options = {}) {
    const meta = source[id];
    const stem = /^E4[CD]/.test(id) ? 's4-' + id.toLowerCase() : id.toLowerCase();
    const sheets = (count, kind) => Array.from({length:count}, (_,i) => 'papers/' + stem + '-' + kind + '-' + (i+1) + '.png');
    papers[id] = {title, marks, prompt, points, sample, afterTopic:anchor, label:meta[0],
      qp:sheets(meta[1],'qp'), ms:sheets(meta[2],'ms'), ...options};
  }
  const source = {
    E029: ['9618/12 · Oct/Nov 2024 · Q3(a)', 1, 1],
    E030: ['9618/12 · Oct/Nov 2024 · Q3(b)', 1, 1],
    E031: ['9618/12 · Oct/Nov 2025 · Q3(c)', 1, 1],
    E032: ['9618/13 · May/June 2023 · Q7(c)', 1, 1],
    E033: ['9618/13 · Oct/Nov 2025 · Q6(b)', 1, 1],
    E034: ['9618/12 · May/June 2025 · Q1(c)', 1, 1],
    E035: ['9618/12 · May/June 2023 · Q3(a)', 1, 1],
    E036: ['9618/12 · Oct/Nov 2023 · Q9(b)', 3, 1],
    E037: ['9618/12 · May/June 2024 · Q5(b)', 1, 1],
    E038: ['9618/12 · Oct/Nov 2024 · Q8(b)(ii)', 2, 1],
    E4C01: ['9618/12 · May/June 2025 · Q1(a)', 1, 1],
    E4C02: ['9618/13 · Oct/Nov 2023 · Q9(a)(ii)', 2, 1],
    E4C03: ['9618/11 · Oct/Nov 2023 · Q5(c)(ii)', 2, 1],
    E4C04: ['9618/11 · May/June 2025 · Q6(a)(iii)', 2, 1],
    E4C05: ['9618/11 · Oct/Nov 2024 · Q3(b)(ii)', 1, 1],
    E4C06: ['9618/13 · May/June 2025 · Q2(c)', 1, 1],
    E4C07: ['9618/13 · Oct/Nov 2023 · Q9(c)', 1, 1],
    E4C08: ['9618/13 · Oct/Nov 2023 · Q9(d)', 1, 1],
    E4D01: ['9618/12 · Oct/Nov 2025 · Q3(b)', 1, 1],
    E4D02: ['9618/13 · Oct/Nov 2024 · Q8(c)', 1, 1],
    E4D03: ['9618/11 · Oct/Nov 2025 · Q4(a)', 1, 1],
    E4P01: ['9618/11 · Oct/Nov 2023 · Q5(b)', 1, 1],
    E4P02: ['9618/11 · Oct/Nov 2024 · Q8(a)', 1, 1],
    E4P03: ['9618/12 · May/June 2023 · Q5(a)', 1, 1],
    E4P04: ['9618/12 · Oct/Nov 2025 · Q3(a)(i)', 1, 1],
    E4P05: ['9618/13 · Oct/Nov 2025 · Q2(c)', 1, 1],
    E4P06: ['9618/11 · May/June 2025 · Q8(b)(i)', 2, 1],
    E4P07: ['9618/13 · May/June 2025 · Q5(b)', 1, 1],
    E4P08: ['9618/11 · Oct/Nov 2023 · Q8(b)(i)', 1, 1],
    E4P09: ['9618/13 · May/June 2025 · Q2(a)(i)', 1, 1],
    E4P11: ['9618/12 · Oct/Nov 2023 · Q8(c)(ii)', 2, 1],
    E4P10: ['9618/13 · May/June 2025 · Q2(a)(ii)', 2, 1],
  };

  question('E4P01','architecture-summary','Immediate Access Store',2,
    'Describe what is meant by the Immediate Access Store (IAS) in a computer system.',
    ['The IAS holds instructions and data currently in use.', 'Two points maximum. Fast access and volatility are also accepted for the IAS in this model.'],
    'The IAS holds the program instructions and data currently in use. The processor can access them quickly.',{recall:true});
  question('E029','register-summary','Four register roles',4,
    'For each register, describe the purpose it serves in this computer. Write one answer for PC, MAR, MDR and IX.',
    ['PC holds the address of the next instruction to fetch.', 'MAR holds the address selected for a memory read or write. MDR holds the value read from that address or the value to write there.', 'IX holds the offset added to the address operand. Each correct register role earns one mark.'],
    'PC holds the address of the next instruction. MAR holds the address being accessed. MDR holds the value read from memory or about to be written there. IX holds an offset that is added to the operand to form the data address.',{recall:true});
  question('E4C02','register-summary','Two register classes',2,
    'Identify two differences between general-purpose and special-purpose registers.',
    ['One difference is the range of uses. A general-purpose register can hold working values for many purposes. A special-purpose register has a designated role.', 'Another difference is instruction access. Most instructions can use a general-purpose register. Only particular instructions or processor operations use a given special-purpose register. One mark per distinct difference.'],
    'A programmer can reuse a general-purpose register for different working values. A special-purpose register has a fixed role, such as holding the next instruction address. Many instructions can use a general-purpose register, while only certain instructions can use a given special-purpose register.',{recall:true});
  question('E4P02','register-summary','Status register',2,
    'Describe the purpose of the status register.',
    ['It holds flags. Operations can set or clear individual flag bits according to their results.', 'It can be tested so that a result changes the instruction sequence. Maximum two relevant points.'],
    'The status register stores flag bits. An arithmetic operation can set the zero flag when its result is zero.',{recall:true});
  question('E4P03','architecture-summary','Signals in a laptop',2,
    'Identify two types of signal that a control bus can transfer.',
    ['One mark per distinct signal, up to two. The scheme accepts read, write, timing and interrupt signals.'],
    'Memory read and memory write.',{recall:true});
  question('E4P09','architecture-summary','The control unit and the clock',2,
    'Explain how the control unit and the system clock work together.',
    ['Describe how the CU synchronises processor actions.', 'Link the issuance of a control command or signal to a timing pulse from the system clock. The control bus carries these commands.'],
    'The CU coordinates processor operations. On a clock pulse it sends the control signal for the next operation on the control bus.',{recall:true});
  question('E4C01','architecture-summary','Correct three processor statements',3,
    'Three statements below are incorrect. Give each incorrect number and replace its statement with a correct one.',
    ['1: PC stores the address of the next instruction to fetch.', '3: CU signals travel on the control bus.', '4: MDR holds the data read from, or to be written to, the location addressed by MAR. Distinguish storage from transfer. In STO 6, MAR holds 6 and MDR holds 42. The data bus carries 42 when the CU signals WRITE.'],
    '1. PC holds the address of the next instruction.\n3. The CU sends signals to other components on the control bus.\n4. MDR holds data read from or to be written to the location selected by MAR.',
    {questionHtml:table(['No.','Statement'],[[1,'PC stores the next instruction to be fetched from memory.'],[2,'The ALU performs mathematical and logical operations.'],[3,'The CU sends signals to other components on the data bus.'],[4,'MDR transfers data to the memory address stored in MAR.'],[5,'MAR stores an address from memory.'],[6,'ACC stores the result of calculations.']])});
  question('E4P11','architecture-summary','Writing to an optical disc',3,
    'An optical disc reader/writer is connected to the computer. Describe the roles of the address bus, the data bus and a buffer when data is written to the drive.',
    ['Address bus: before writing to the drive, the CPU reads the data from RAM. The bus carries the RAM address of that data. In the printer example, 40 selected the data in RAM. Only later did 80 select the printer interface.', 'Data bus: carries the actual data on its way to the buffer or device.', 'Buffer: holds the data temporarily until the device is ready to receive it. One mark per component.'],
    'The address bus carries the address in RAM of the data to be copied. The data bus transfers the bytes themselves to the buffer. The buffer holds the bytes temporarily until the drive is ready to take them.');
  question('E031','performance-summary','A student buys a new computer',4,
    'Explain how the changes in clock speed and cache memory improve performance.',
    ['Clock speed: more cycles per second can allow more instructions to be processed per second (up to two marks).', 'Cache: more frequently used instructions can be held nearby. Fewer requests have to reach slower RAM (up to two marks).'],
    'The higher clock speed allows more fetch–execute cycles per second, so the processor can complete more instructions in a given time. The larger cache holds more frequently used instructions close to the CPU, reducing the need to fetch them from slower RAM.',
    {questionHtml:table(['Feature','Old','New'],[['Processor','1.8 GHz, dual core','2.3 GHz, dual core'],['Cache','16 MB','32 MB']])});
  question('E4C03','performance-summary','Two computers at 2.1 GHz',5,
    'One CPU has a single 2.1 GHz core. A second CPU has two 2.1 GHz cores. Explain why the second computer does not always run twice as fast.',
    ['Core coordination adds overhead because the cores must communicate.', 'Software may run serially, leaving a core idle. Slow memory access can also force cores to wait.', 'Other hardware can differ too. Give distinct points or linked consequences. Five marks maximum.'],
    'The software may contain steps that must run in sequence, leaving one core idle. Parallel work creates extra coordination overhead because the cores must communicate. Memory may supply data too slowly for both cores, so they must sometimes wait.');
  question('E4C04','performance-summary','A programmer compares two systems',2,
    'The computers have different bus widths. Explain how bus width can affect performance.',
    ['A wider data bus carries more bits per transfer. The processor may spend less time fetching a block of data.', 'Another route links a wider address bus to a larger range of address values and hence more directly addressable locations. Maximum two marks.'],
    'A wider data bus transfers more bits at a time. Fewer transfers may therefore be necessary to fetch the same block of data.',
    {questionHtml:table(['Feature','Computer 1','Computer 2'],[['CPU','Quad-core, 2.2 GHz','Dual-core, 3.8 GHz'],['Architecture','16-bit','32-bit'],['RAM / drive','1 GB / 500 GB hard disk','2 GB / 500 GB SSD']])});
  question('E4C05','ports-summary','A flash drive is plugged in',3,
    'Identify an appropriate port for a flash drive. Explain how the computer automatically recognises the drive when it is plugged in.',
    ['Name USB (one mark).', 'Two further marks for recognition stages. The host detects a change in voltage. The drive sends identification information. The operating system matches it and loads a suitable driver.'],
    'Use a USB port. The host detects the voltage change when the drive is connected. The host receives the device identification and the operating system uses it to select a suitable driver.');
  question('E4C06','ports-summary','A monitor connected with HDMI',2,
    'Explain how HDMI provides a connection to peripheral devices such as a monitor.',
    ['One cable can carry both audio and video.', 'Other accepted details include high bandwidth and transmission as a digital stream. Maximum two marks.'],
    'HDMI streams digital video to the monitor and carries audio for its speakers through the same cable.',{recall:true});
  question('E030','ports-summary','A high-resolution monitor with speakers',4,
    'A monitor has 2560 × 1600 pixels and built-in speakers. The computer has a VGA port and an HDMI port. Explain the benefits of using HDMI for this monitor.',
    ['Link high-resolution video to the capability of the HDMI connection.', 'Audio and video share one cable. The separate audio connection needed with VGA is avoided.', 'The signal stays digital, avoiding a conversion to analogue and back. The scheme also accepts less susceptibility to interference. Maximum four marks.'],
    'HDMI supports the monitor’s high-resolution picture. It carries video and sound together, so the speakers need no separate audio cable. The video stays digital from computer to monitor, avoiding conversion to analogue and back.');
  question('E032','fetch-summary','Two register transfers',2,
    'Write one register transfer for each action. (i) Increment the program counter. (ii) Copy the contents of the memory location addressed by MAR into MDR.',
    ['One mark for adding one to the contents of PC and writing the result back to PC.', 'One mark for reading memory using the address in MAR and assigning the fetched contents to MDR.'],
    '(i) PC ← [PC] + 1\n(ii) MDR ← [[MAR]]');
  question('E033','fetch-summary','The roles of MAR and MDR in a fetch',4,
    'Describe the roles of the Memory Address Register and Memory Data Register during the fetch–execute cycle.',
    ['Describe what MAR holds and where it gets the next instruction address during a fetch.', 'Describe what MDR holds and where the fetched instruction goes next. Each of the four details earns one mark.'],
    'MAR receives the next instruction address from PC and holds the address to be read. MDR holds the instruction read from that memory location. The instruction then passes from MDR to CIR for decoding and execution.',{recall:true});
  question('E4P10','fetch-summary','Write the register transfers in order',4,
    'Write the stages of the fetch–execute cycle using register transfer notation.',
    ['The scheme groups the transfer from PC to MAR with the increment of PC for one mark.', 'The memory read into MDR earns one mark. Moving the fetched instruction to CIR earns one mark.', 'Give the transfers in the correct order for the fourth mark. These four transfers cover fetch. No instruction is specified. After decoding, LDD copies data from MDR to ACC, but STO copies ACC into MDR before writing.'],
    'MAR ← [PC]\nPC ← [PC] + 1\nMDR ← [[MAR]]\nCIR ← [MDR]',{recall:true});
  question('E4C07','interrupt-summary','An event originating in software',1,
    'State one cause of a software interrupt.',
    ['One suitable example. The scheme accepts an attempted division by zero, a runtime error or a program requesting device input.'],
    'A program attempts an integer division by zero.',{recall:true});
  question('E4C08','interrupt-summary','A processor services an interrupt',3,
    'Fill positions 2, 4 and 6 with the letters of the missing actions. The other actions are alternatives.',
    ['One mark for each correct position.', '2 D: check the source and priority. 4 A: load the ISR address into PC. 6 B: re-enable lower-priority requests.'],
    '2 D     4 A     6 B',
    {questionHtml:table(['Position','Given sequence'],[['1 → 2','At the end of an F–E cycle, check the interrupt flag. → ____'],['3 → 4','If priority is high enough, save the current registers. → ____'],['5 → 6','After servicing, restore the registers. → ____']]) +
      '<p>A · Load the ISR address into PC. &nbsp; B · Re-enable lower-priority interrupts. &nbsp; C · The device transfers data to the CPU. &nbsp; D · Identify the source and check priority. &nbsp; E · Increment the ISR.</p>'});
  question('E034','interrupt-summary','An input device requests attention',4,
    'Explain how an interrupt from an input device is detected and handled in the fetch–execute cycle.',
    ['Check the interrupt register at a cycle boundary. Check priority and service the request when its priority permits.', 'Save the register contents on the stack. Call the appropriate ISR to service the input.', 'At the end of the ISR, check for higher-priority requests. Restore context and resume the next cycle when appropriate. Maximum four marks.'],
    'At the end of the current instruction the processor checks the interrupt register. If the input request has sufficient priority, the registers are saved on the stack. The appropriate ISR handles the device. The processor restores the saved state and resumes the program when no higher-priority request requires service first.',{recall:true});
  question('E035','two-pass-summary','Match actions to assembler passes',3,
    'For each action write “first pass”, “second pass” or both. (1) Generate object code. (2) Read the source one line at a time. (3) Remove white space. (4) Add labels to the symbol table.',
    ['Object code must be connected to the second pass.', 'Reading line by line must connect to both passes.', 'White-space removal and adding labels must both connect to the first pass. This pair earns one mark.'],
    '1. Second.\n2. First and second.\n3. First.\n4. First.',{recall:true});
  question('E4P04','addressing-summary','Relative addressing',1,
    'State what is meant by relative addressing.',
    ['Give the whole relationship: the operand supplies an offset. Adding it to a base value forms the address from which the data is obtained.'],
    'The operand is an offset added to a base value to form the address from which the value is loaded.',{recall:true});
  question('E4D01','addressing-summary','Three loads from one memory',3,
    'IX contains 2. Give the value in ACC after each instruction: LDM #98, LDI 101 and LDX 100.',
    ['LDM uses 98 as its value.', 'LDI follows the pointer: M[101] = 98, then M[98] = 8.', 'LDX uses 100 + 2 = 102, then loads M[102] = 32. One mark per result.'],
    'LDM #98 → 98\nLDI 101 → 8\nLDX 100 → 32',
    {questionHtml:table(['Address','98','99','100','101','102'],[['Contents','8','16','3','98','32']])});
  question('E4P08','instruction-groups-summary','Choose instructions from a supplied set',3,
    'Give one instruction for data movement, one for an arithmetic operation and one for a conditional instruction. Use only the instructions below. Supply a suitable operand for each example.',
    ['Each group needs an instruction of the right type, with a suitable operand.', 'Data movement: LDR with a denary immediate or STO with an address. Arithmetic: ADD with an address or INC with a register. Conditional: JPE with a jump target.'],
    'Data movement: LDR #6\nArithmetic: INC IX\nConditional: JPE 96',
    {questionHtml:'<p><code>LDR #n · STO address · ADD address · INC register · CMP #n · JPE address · OUT</code></p><p>The available registers are ACC and IX.</p>'});
  const program = [
    [10,'LDR #0',17,'ADD #16'],[11,'IN',18,'INC IX'],[12,'STO 101',19,'STO 100'],[13,'LDX 110',20,'JMP 13'],
    [14,'CMP 100',21,'OUT'],[15,'JPE 21',22,'END'],[16,'LDD 101','—','—']
  ];
  question('E036','trace-summary','Trace a program with character input',4,
    'Input is the character “1”. Trace every executed address on paper. Record changes to ACC, IX, memory and output. The original question includes a blank trace table and the instruction set.',
    ['The official table awards one mark per group of rows: 10–12, the first 13–16, 17–20, then the second 13–15 followed by 21–22.', 'Only the character is output. Keep the second visit to the loop and the unchanged memory locations visible in the trace.'],
    'The comparison first fails, then succeeds. M[110] stays 51 and M[111] stays 65.',
    {questionHtml:pairedTable(['Address','Instruction'],program) +
      '<p>Initial memory: M[100] = 0, M[101] = 0, M[110] = 51, M[111] = 65. ASCII: “1”–“4” = 49–52, “A”–“D” = 65–68.</p>',
     sampleDiagram:pairedTable(['Executed address','Change on that row'],[
       [10,'IX = 0',18,'IX = 1'],[11,'ACC = 49',19,'M[100] = 65'],[12,'M[101] = 49',20,'Jump to 13'],
       [13,'ACC = 51',13,'ACC = 65'],[14,'Unequal',14,'Equal'],[15,'Continue at 16',15,'Jump to 21'],
       [16,'ACC = 49',21,'Output A'],[17,'ACC = 65',22,'End']
     ])});
  question('E4D02','shift-summary','Two right shifts',2,
    'Describe the difference between a logical right shift and an arithmetic right shift.',
    ['Logical right: shift toward the least significant end and fill vacated left positions with zero.', 'Arithmetic right: shift right and fill vacated positions with copies of the original sign bit.'],
    'A logical right shift fills the left positions with zeros. An arithmetic right shift fills them with copies of the original most significant bit, preserving the sign.',{recall:true});
  question('E4D03','shift-summary','From one byte to another',1,
    'The ACC contains the positive binary integer 00011110. Write a shift instruction that changes it to 01111000. The supplied instructions include LSL #n and LSR #n.',
    ['The bits move two places to the left and zeros enter from the right. Give the instruction with its immediate shift count.'],
    'LSL #2');
  question('E4P05','shift-summary','Shift a negative byte',1,
    'An 8-bit two’s complement register holds 10010011. Give the result of an arithmetic shift three places to the right.',
    ['The original sign bit is 1. Three copies enter at the left. The final eight bits earn the mark.'],
    '11110010');
  question('E037','mask-summary','Three programs on the same byte',3,
    'Reload ACC with 01000110 before each program. Give the eight bits left in ACC after (1) XOR 29, (2) AND #29 and (3) OR B11111111.',
    ['Read M[29] for the first operand. XOR gives 01001001.', 'Use the denary literal 29 (00011101) for the second. AND gives 00000100.', 'The third mask contains eight ones. OR gives 11111111. One mark per byte.'],
    '1. 01001001\n2. 00000100\n3. 11111111',
    {questionHtml:table(['Address','25','26','27','28','29'],[['Contents','11000110','11100001','10000001','11001101','00001111']])});
  question('E038','mask-summary','Test the number in ACC',3,
    'ACC contains 10011010. Explain how bit manipulation can test whether a binary integer in ACC is odd. Write the instruction used.',
    ['In an odd integer, the least significant bit is 1. Mask off all other bits and compare the result with 1. Up to two explanation marks.', 'One separate mark for AND B00000001 or an equivalent immediate denary or hexadecimal operand.'],
    'An odd integer has bit 0 set. AND B00000001 clears every other bit. If the result equals 1, the original number was odd.');
  question('E4P06','mask-summary','Change one bit in an unknown byte',1,
    'Write one bit manipulation instruction that sets the least significant bit to 1. All other bits must remain unchanged for any initial eight-bit value.',
    ['Apply OR with an immediate mask whose only 1 is at bit 0. The scheme accepts binary, hexadecimal or denary notation.'],
    'OR B00000001');
  question('E4P07','mask-summary','Produce a specified register state',2,
    'An eight-bit accumulator can start with any value. Use the supplied AND, XOR and OR instruction set to make the most significant bit the only 1 in the register.',
    ['First clear all eight bits so that the result is independent of the original pattern.', 'Then set the most significant bit. The published method gives one mark for each instruction.'],
    'AND B00000000\nOR B10000000');
  window.ProcessorPapers = papers;
})();
