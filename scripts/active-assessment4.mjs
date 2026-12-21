import { classifyCommand } from './cie-command-words.mjs';
import section4Programs from './curriculum/assessment-programs.json' with {type:'json'};

function programListing(program) {
  return program.lines.map((line, index) => `${String(program.origin + index).padStart(3, "0")}  ${line}`).join("\n");
}

function programQuestionData(key) {
  const program = section4Programs[key];
  const memory = key === 'deviceReady'
    ? 'Start two independent runs at the PC above. Set Memory[900]=17 for run 1 and Memory[900]=1 for run 2'
    : Object.entries(program.memory).map(([address, value]) => `Memory[${address}]=${value}`).join(", ");
  return {
    programKey: key,
    code: programListing(program),
    codeCaption: `Initial ACC=${program.acc}, IX=${program.ix}, PC=${program.origin}; comparison result unset. ${memory ? `${memory}.` : "Data declarations are included below."} ${program.input ? `Input character: ${program.input}.` : "No input is needed."} Addresses are denary; each listed instruction or data item occupies one location.`,
  };
}

const ids = (requirement, numbers = [1]) => numbers.map((n) => `S4.${String(requirement).padStart(2, "0")}.A${String(n).padStart(2, "0")}`);
const rows = (values) => values.map(([address, acc, ix, next, output = "—"]) => [String(address), String(acc), String(ix), next === null ? "Return to OS" : String(next), output]);
const traceData = (key, expectedTrace, finalMemory = {}) => {
 const program=section4Programs[key], memory={...program.memory};
 const literal=s=>s.startsWith('#')?Number(s.slice(1)):s.startsWith('B')?parseInt(s.slice(1),2):s.startsWith('&')?parseInt(s.slice(1),16):memory[Number(s)];
 let compare='Unset';
 const complete=rows(expectedTrace).map((row,i)=>{
  const [opcode,operand]=(program.lines[expectedTrace[i][0]-program.origin]??'').replace(/^\w+:\s*/,'').split(/\s+/);
  if(opcode==='CMP')compare=expectedTrace[i][1]===literal(operand)?'True':'False';
  if(opcode==='CMI')compare=expectedTrace[i][1]===memory[memory[Number(operand)]]?'True':'False';
  let write='—';if(opcode==='STO'){memory[Number(operand)]=expectedTrace[i][1];write=`Memory[${operand}]=${expectedTrace[i][1]}`;}
  return [...row.slice(0,4),compare,write,row[4]];
 });
 const headers=['Executed address','ACC','IX','Next PC','Last CMP/CMI','Memory write','Output this step'];
 return {
  ...programQuestionData(key), expectedTrace, finalMemory,
  table: { title: "Trace table: state after each executed instruction", headers, rows: expectedTrace.map((_, i) => [`Step ${i + 1}`, "", "", "", "", "", ""]) },
  answerTable: { title: "Completed trace", headers, rows: complete },
 };
};

const bank=(id,prompt,objectiveIds,answerPoints,extra={})=>({id,section:4,sourceType:'original',commandWord:classifyCommand(prompt,objectiveIds[0].replace(/\.A\d+$/,'')).word,prompt,syllabusIds:[...new Set(objectiveIds.map(x=>x.replace(/\.A\d+$/,'')))],objectiveIds,answerPoints,marks:answerPoints.length,guidance:'Original marking guidance: award one mark per numbered point within the stated allocation. Accept equivalent correct explanations. A completed trace is evidence; its rows are not separate automatic marks.',semanticFingerprint:`authored|${id}|processor-execution`,...extra});
export const section4Assessment={id:'SECTION-4-CHECK',title:'Section 4: Processor fundamentals - cumulative check',section:4,paper:1,totalMarks:20,questions:[
 bank('A-S4-1','(a) PC=160 and Memory[160] contains LDD 300. Describe the fetch, including the address, data and control buses, in a one-location-per-instruction model (3 marks). (b) An empty cache retains both A and B during reads A,B,A,B. State the hits/misses and explain the RAM-read count (2 marks).',[...ids(7,[1,2]),...ids(4),...ids(5,[5])],['(a) MAR receives 160 from PC. The address bus selects location 160 and PC advances to 161.','(a) A read signal on the control bus causes the instruction to return on the data bus into MDR.','(a) CIR receives the instruction from MDR and the CU decodes LDD.','(b) The sequence is miss,miss,hit,hit.','(b) Only the first A and B require RAM reads, giving two; later reads use retained copies.']),
 bank('A-S4-2','(a) Give the complete pass-one symbol table for the supplied program (2 marks). (b) Give the resolved load and store instructions and explain why the data value 25 is not VALUE’s symbol-table address (2 marks). (c) Explain why execution ends before the data declarations (1 mark).',[...ids(10,[1,2]),...ids(15,[15,16])],['(a) ENTRY=60.','(a) VALUE=63 and COPY=64.','(b) The instructions are LDD 63 and STO 64.','(b) VALUE names address 63; 25 is the separate initial content at that address.','(c) END at 62 returns control to the OS before addresses 63–64 would be fetched as instructions.'],programQuestionData('assemblerExam')),
 bank('A-S4-3','Complete the supplied indexed-output trace. ASCII uppercase letters have consecutive codes from A (65) to Z (90). State the effective data address, loaded value and output, and show unchanged register state and termination (5 marks).',[...ids(11),...ids(13,[1,4,5,6]),...ids(14)],['LDR sets IX=2 while ACC remains 0.','LDX forms effective address 200+2=202.','It loads Memory[202]=72 into ACC and keeps IX=2.','OUT outputs ASCII H and retains ACC=72.','The execution addresses are 30,31,32,33 with next PC 31,32,33,then return to OS.'],traceData('assessmentTrace',[[30,0,2,31],[31,72,2,32],[32,72,2,33,'H'],[33,72,2,null]])),
 bank('A-S4-4','An 8-bit interface byte uses bit 4 for ready and bit 2 for motor enable. It is stable during this sequence and writes replace the byte. Use the supplied program. State the AND test result and final stored byte for initial 00010001 (2 marks) and 00000001 (2 marks), then explain why reloading before OR is necessary (1 mark).',ids(15,[2,5,6]),['Ready case: AND produces 00010000, which is not zero.','The ready case stores 00010101.','Not-ready case: AND produces 00000000, so JPE DONE is taken.','The not-ready byte remains 00000001 because no store executes.','Reloading recovers unselected original bits before OR sets bit 2; storing the AND result would corrupt the status.'],programQuestionData('deviceReady')),
]};
export const section4MockQuestion=bank('A-P1-4','(a) An interrupt saves PC=330 and a comparison result of TRUE. The ISR changes the comparison result to FALSE. On return, PC and ACC are restored but the comparison result is not. The next user instruction at 330 is JPE 410, which should branch when the saved comparison is TRUE. Explain the incorrect next address and why restoring PC alone does not repair the fault (3 marks). (b) Start a separate run at PC=50. The program, initial values and trace table below apply only to this part. Complete the indirect-load trace and state the final contents of Memory[302] (4 marks). (c) Separately, logically shift unsigned 8-bit 00110110 right by two places, then set bit 7 using OR; give the intermediate byte, mask and result (3 marks).',[...ids(8,[4,5,6]),...ids(11),...ids(13,[1,2,5,6]),...ids(14),...ids(15,[4,5,6,11,14])],['(a) The ISR’s FALSE comparison result prevents the conditional jump, so execution incorrectly continues at 331.','(a) Restoring the saved TRUE comparison result makes JPE take its target address 410.','(a) The comparison result is separate saved processor state; restoring the instruction address and ACC does not reconstruct it.','(b) LDI follows Memory[300]=301 and reads Memory[301]=5 into ACC.','(b) SUB #2 gives ACC=3.','(b) STO 302 writes 3, retaining ACC=3 and IX=0.','(b) Execute addresses 50,51,52,53 and return to OS at END; final Memory[302]=3.','(c) Logical right by two gives 00001101.','(c) The OR mask is 10000000.','(c) The final byte is 10001101.'],traceData('mockTrace',[[50,5,0,51],[51,3,0,52],[52,3,0,53],[53,3,0,null]],{302:3}));

