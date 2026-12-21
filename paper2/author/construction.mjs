// Original worked tasks use different data from the papers. Keep the paper-specific
// scoring maps at the end of this file out of the classroom until the teacher reveals them.
const table=(headers,rows)=>({headers,rows});
const read=(title,body,headers,rows)=>({title,body,table:table(headers,rows)});
const write=(title,body,code)=>({title,body,code});
// A separate task must also replace the brief and the enlarged source.
const variant=(brief,title,body,code)=>({brief,title,body,code,listing:code});

const accumulate = {
  title:'Add a value or count a visit?',
  brief:'A pool records four group sizes. Prompt for each integer. Only groups of at least four use the large changing room. Display the total number of people using that room.',
  steps:[
    read('Underline the unit of the answer','Three people arrive together. Do they change the total? What about a group of exactly four?',
      ['Words in the brief','Decision'],[
        ['Four groups','Read exactly four values.'],
        ['At least four','Include the boundary.'],
        ['Number of people','Add the group size for each qualifying group.']
      ]),
    write('Write the loop first','Keep Total across all four inputs. Add the prompt and final output. // starts a comment for the reader. Skip it when tracing.',
`DECLARE I, Size, Total : INTEGER
Total ← 0
FOR I ← 1 TO 4
    OUTPUT "Enter group size"
    INPUT Size
    // Which groups change Total?
NEXT I
OUTPUT Total`),
    write('Fill the gap inside FOR','The test runs after every input. Adding one here would count groups.',
`IF Size >= 4 THEN
    Total ← Total + Size
ENDIF`),
    read('Check an exact fit and a rejected group','A programming construct controls the order of steps. Trace sequence (in order), selection (IF) and iteration (FOR). Now try four groups of size 2. How many outputs are there?',
      ['I','Size','Size >= 4','Total after IF'],[
        ['1','3','FALSE','0'],['2','4','TRUE','4'],['3','6','TRUE','10'],['4','1','FALSE','10']
      ])
  ],
  listing:
`DECLARE I, Size, Total : INTEGER
Total ← 0
FOR I ← 1 TO 4
    OUTPUT "Enter group size"
    INPUT Size
    IF Size >= 4 THEN
        Total ← Total + Size
    ENDIF
NEXT I
OUTPUT Total`
};

const rowCheck=`IF (R MOD 2 = 1) AND
   ((Scores[R, 1] < 2) OR (Scores[R, 3] < 2)) THEN
    OUTPUT "Check row ", R
ENDIF`;
const matrixListing=(check='')=>`DECLARE Scores : ARRAY[1:2, 1:3] OF INTEGER
// Scores already filled
DECLARE R, C, RowSum, Grand : INTEGER
Grand ← 0
FOR R ← 1 TO 2
    RowSum ← 0
    FOR C ← 1 TO 3
        RowSum ← RowSum + Scores[R, C]
        Grand ← Grand + Scores[R, C]
    NEXT C
    OUTPUT RowSum
${check}NEXT R
OUTPUT Grand`;

const matrix = {
  title:'Two indices, two totals',
  brief:'Scores is a filled INTEGER array with rows 1 to 2 and columns 1 to 3. Output one total per row, then one total for the entire grid.',
  steps:[
    read('Name the positions','A global array is declared outside routines so they can share it. Use DECLARE as usual for Scores. Which index changes first across row 1?',
      ['Scores','Col 1','Col 2','Col 3'],[['Row 1','2','4','1'],['Row 2','3','0','5']]),
    write('Match each loop to an index','Write RowSum ← 0 once per row. Where must you set Grand ← 0 so it still contains row 1 when row 2 begins?',
`DECLARE Scores : ARRAY[1:2, 1:3] OF INTEGER
// Scores already filled
DECLARE R, C, RowSum, Grand : INTEGER
FOR R ← 1 TO 2
    FOR C ← 1 TO 3
        // Add the current cell to both totals
    NEXT C
    OUTPUT RowSum
NEXT R
OUTPUT Grand`),
    write('Add the value at [R, C]','The inner loop starts at column 1 for each row. Move the row output inside it and you would get six partial results.',
`Grand ← 0
FOR R ← 1 TO 2
    RowSum ← 0
    FOR C ← 1 TO 3
        RowSum ← RowSum + Scores[R, C]
        Grand ← Grand + Scores[R, C]
    NEXT C
    OUTPUT RowSum
NEXT R
OUTPUT Grand`),
    read('Test the first cell of row 2','RowSum starts again at zero. Grand already holds 7. Check the three outputs against your own trace.',
      ['Point','RowSum','Grand','Displayed'],[
        ['End of row 1','7','7','7'],['After [2, 1]','3','10','—'],['End of row 2','8','15','8'],['After both rows','8','15','15']
      ]),
    {...write('Check each row once','Extra rule. After NEXT C and before NEXT R, flag an odd row if either end score is below 2. MOD gives the remainder. If Scores[2, 3] becomes 1, is row 2 flagged?',rowCheck),
      listing:matrixListing(rowCheck.split('\n').map(line=>'    '+line+'\n').join(''))}
  ],
  listing:matrixListing()
};

const search = {
  title:'Find the first match',
  brief:'In a filled INTEGER array Values[1:5], find the first occurrence of an input Target. Output its index, or −1 if absent. Stop when the answer is known.',
  steps:[
    read('Distinguish the value from its position','Try 3. Which index should you output? Now try 9. Explain why −1 can signal failure here.',
      ['Index','1','2','3','4','5'],[['Values','8','3','5','3','1']]),
    write('Write two reasons to continue','The loop needs another valid index and no match so far. The array access belongs inside the loop, after the bounds check.',
`DECLARE I, Target, Position : INTEGER
INPUT Target
Position ← -1
I ← 1
WHILE (I <= 5) AND (Position = -1)
    // Save I on success or move to the next index
ENDWHILE
OUTPUT Position`),
    write('Make progress on both paths','Saving I ends the search on the next test. Increment I only on a miss. Without either change the same cell could be read forever.',
`WHILE (I <= 5) AND (Position = -1)
    IF Values[I] = Target THEN
        Position ← I
    ELSE
        I ← I + 1
    ENDIF
ENDWHILE`),
    read('Check a repeated value and a miss','For target 9 the final test fails at I = 6. There is no read of Values[6]. For target 3 the later 3 is never visited.',
      ['Target','Indices read','I on exit','Output'],[
        ['3','1, 2','2','2'],['9','1, 2, 3, 4, 5','6','−1'],['1','1, 2, 3, 4, 5','5','5']
      ])
  ],
  listing:
`DECLARE Values : ARRAY[1:5] OF INTEGER
// Values already filled
DECLARE I, Target, Position : INTEGER
INPUT Target
Position ← -1
I ← 1
WHILE (I <= 5) AND (Position = -1)
    IF Values[I] = Target THEN
        Position ← I
    ELSE
        I ← I + 1
    ENDIF
ENDWHILE
OUTPUT Position`
};

const bubble = {
  title:'An efficient bubble sort of paired rows',
  brief:'The main program filled the global INTEGER array Race[1:4, 1:2]. Rank() updates that same array. Sort by increasing time with bibs attached. Skip settled rows. Stop after a pass with no swaps.',
  steps:[
    read('Which column decides? Which cells move?','Use bib numbers for A to D so both columns hold integers. After Rank() returns, where will the main program find bib 31? Try the first comparison.',
      ['Start row · runner','Time · column 1','Bib · column 2'],[
        ['1 · A','6','31'],['2 · B','2','48'],['3 · C','6','20'],['4 · D','1','75']
      ]),
    write('Find the last safe comparison','J is the left index. It compares row J with row J + 1. Last is the last unsettled row, so four rows allow three comparisons in the first pass.',
`PROCEDURE Rank()
    DECLARE J, C, Last, Temp : INTEGER
    DECLARE Swapped : BOOLEAN
    Last ← 4
    REPEAT
        // Start a pass
        FOR J ← 1 TO Last - 1
            // Compare adjacent times and move both columns
        NEXT J
        // End the pass and reduce Last
    UNTIL (NOT Swapped) OR (Last = 1)
ENDPROCEDURE`),
    write('Compare times, then move the pair','Only a larger left time triggers a swap. C = 1 moves the times. C = 2 moves the corresponding bibs. Copy each left value before overwriting it.',
`IF Race[J, 1] > Race[J + 1, 1] THEN
    FOR C ← 1 TO 2
        Temp ← Race[J, C]
        Race[J, C] ← Race[J + 1, C]
        Race[J + 1, C] ← Temp
    NEXT C
    Swapped ← TRUE
ENDIF`),
    write('Decide when the next pass is needed','Reset Swapped once per pass, never once per pair. After one complete pass the largest remaining time occupies its final row. The next pass stops one comparison earlier.',
`REPEAT
    Swapped ← FALSE
    FOR J ← 1 TO Last - 1
        // Insert the comparison and swap here
    NEXT J
    Last ← Last - 1
UNTIL (NOT Swapped) OR (Last = 1)`),
    read('Trace one pass using time / bib','The middle pair ties, so the earlier swap still counts. At the end Swapped is TRUE and Last becomes 3. Check the bib beside each 6.',
      ['J','Action','Rows after this comparison'],[
        ['1','6 > 2 · swap','2/48   6/31   6/20   1/75'],
        ['2','6 = 6 · keep','2/48   6/31   6/20   1/75'],
        ['3','6 > 1 · swap','2/48   6/31   1/75   6/20']
      ]),
    read('Test both stopping rules','After pass 3 there is only one unsettled row. Start a fresh run with this sorted result. All three comparisons will keep their pairs, so it stops after one pass.',
      ['Pass','J values','Times','Bib order','Last after pass'],[
        ['1','1, 2, 3','2, 6, 1, 6','48, 31, 75, 20','3'],
        ['2','1, 2','2, 1, 6, 6','48, 75, 31, 20','2'],
        ['3','1','1, 2, 6, 6','75, 48, 31, 20','1']
      ])
  ],
  listing:
`PROCEDURE Rank()
    DECLARE J, C, Last, Temp : INTEGER
    DECLARE Swapped : BOOLEAN
    Last ← 4
    REPEAT
        Swapped ← FALSE
        FOR J ← 1 TO Last - 1
            IF Race[J, 1] > Race[J + 1, 1] THEN
                FOR C ← 1 TO 2
                    Temp ← Race[J, C]
                    Race[J, C] ← Race[J + 1, C]
                    Race[J + 1, C] ← Temp
                NEXT C
                Swapped ← TRUE
            ENDIF
        NEXT J
        Last ← Last - 1
    UNTIL (NOT Swapped) OR (Last = 1)
ENDPROCEDURE`
};

const files = {
  title:'Read two lines, write one record',
  brief:'Each delivery in "In.txt" occupies two lines, a street followed by a postcode. Rebuild "Out.txt" with one street|postcode line per delivery. Each pair is complete. Neither field contains |.',
  steps:[
    read('Mark the record boundaries','Underline the input lines for one delivery. How many reads must run before each write? Decide whether the old output file should be retained.',
      ['Line','In.txt','Field'],[
        ['1','Hill Road','Street'],['2','Q7','Postcode'],['3','Mill Lane','Street'],['4','R1','Postcode']
      ]),
    write('Open once, then guard every pair','WRITE replaces any old output. EOF is tested before the first read of each pair. Complete pairs are guaranteed here. An empty input therefore causes no reads.',
`DECLARE Street, Postcode : STRING
OPENFILE "In.txt" FOR READ
OPENFILE "Out.txt" FOR WRITE
WHILE NOT EOF("In.txt")
    // Process one complete delivery here
ENDWHILE
CLOSEFILE "In.txt"
CLOSEFILE "Out.txt"`),
    write('Join only after both fields have arrived','A pair shares one output line. The vertical bar must appear between the strings. What happens if the first street contains that character?',
`READFILE "In.txt", Street
READFILE "In.txt", Postcode
WRITEFILE "Out.txt", Street & "|" & Postcode`),
    read('Check your read position','If a task instead says “keep earlier output”, open Out.txt for APPEND. A blank line in the input is still a line.',
      ['EOF before pair','Input lines','Line written'],[
        ['FALSE','1, 2','Hill Road|Q7'],['FALSE','3, 4','Mill Lane|R1'],['TRUE','No read','No write']
      ])
  ],
  listing:
`DECLARE Street, Postcode : STRING
OPENFILE "In.txt" FOR READ
OPENFILE "Out.txt" FOR WRITE
WHILE NOT EOF("In.txt")
    READFILE "In.txt", Street
    READFILE "In.txt", Postcode
    WRITEFILE "Out.txt", Street & "|" & Postcode
ENDWHILE
CLOSEFILE "In.txt"
CLOSEFILE "Out.txt"`
};

const strings = {
  title:'Extract and rebuild a code',
  brief:'An input Code consists of two letters followed by at least one digit. Keep the digits as text. Display the digits, a slash and the two letters, then display the length of the new label.',
  steps:[
    read('Mark the first digit','For AB007, which part starts at position 3? Write its length in terms of LENGTH(Code) so the same expression also works for AB9.',
      ['Position','1','2','3','4','5'],[['Character','A','B','0','0','7']]),
    write('Use a start and a count','The third argument of MID is a character count. Starting at 3 leaves LENGTH(Code) − 2 characters. The two letters always occupy positions 1 and 2.',
`DECLARE Code, Letters, Digits, Label : STRING
INPUT Code
Letters ← MID(Code, 1, 2)
Digits ← MID(Code, 3, LENGTH(Code) - 2)`),
    write('Assemble before measuring','Keep the leading zeroes. Include the slash when finding the new length. Predict both outputs for AB007.',
`Label ← Digits & "/" & Letters
OUTPUT Label
OUTPUT LENGTH(Label)`),
    read('Check different input lengths','The shortest valid input needs only one digit. If the digit count were fixed at three, which row would fail?',
      ['Code','Digit count','Label','Length'],[
        ['AB007','3','007/AB','6'],['WX9','1','9/WX','4']
      ])
  ],
  listing:
`DECLARE Code, Letters, Digits, Label : STRING
INPUT Code
Letters ← MID(Code, 1, 2)
Digits ← MID(Code, 3, LENGTH(Code) - 2)
Label ← Digits & "/" & Letters
OUTPUT Label
OUTPUT LENGTH(Label)`
};

const func = {
  title:'Return a complete string',
  brief:'Write a function Compact that accepts a string and returns it without spaces. Keep every other character in its original case and order. An empty input must return an empty string.',
  steps:[
    write('Start with the interface','The caller supplies one string and expects a string back. Use a local result. What should it contain before any characters have been read?',
`FUNCTION Compact(Text : STRING) RETURNS STRING
    DECLARE I : INTEGER
    DECLARE Result : STRING
    // Set up and build Result
    RETURN Result
ENDFUNCTION`),
    write('Visit every character','Read one character with MID. The test uses a single space between the quotes. Append to the existing result so earlier characters are preserved.',
`Result ← ""
FOR I ← 1 TO LENGTH(Text)
    IF MID(Text, I, 1) <> " " THEN
        Result ← Result & MID(Text, I, 1)
    ENDIF
NEXT I
RETURN Result`),
    read('Test Compact("a B ")','At what point is the result complete? Returning inside the loop would lose the B. Returning after it also covers an empty input.',
      ['I','Character','Append?','Result'],[
        ['1','a','Yes','"a"'],['2','Space','No','"a"'],['3','B','Yes','"aB"'],['4','Space','No','"aB"']
      ]),
    variant('New function: FirstSpace returns the first space position, counting from 1, or −1 if none.','Change the contract to first match','Compact("a B ") returns "aB". FirstSpace("a B ") returns 2. Where can the search stop?',
`FUNCTION FirstSpace(Text : STRING) RETURNS INTEGER
    DECLARE I : INTEGER
    FOR I ← 1 TO LENGTH(Text)
        IF MID(Text, I, 1) = " " THEN
            RETURN I
        ENDIF
    NEXT I
    RETURN -1
ENDFUNCTION`)
  ],
  listing:
`FUNCTION Compact(Text : STRING) RETURNS STRING
    DECLARE I : INTEGER
    DECLARE Result : STRING
    Result ← ""
    FOR I ← 1 TO LENGTH(Text)
        IF MID(Text, I, 1) <> " " THEN
            Result ← Result & MID(Text, I, 1)
        ENDIF
    NEXT I
    RETURN Result
ENDFUNCTION`
};

const booking = {
  title:'Separate attempts from accepted bookings',
  brief:'Accept three bookings. Prompt until a function validates each integer as 1–6 seats. Use a procedure to update two results. Display total seats and the number of bookings for at least three seats.',
  steps:[
    read('Choose control structures from the brief','Three successful bookings may require more than three attempts. Draw a line between retrying an input and updating the totals.',
      ['Requirement','Control or interface'],[
        ['Exactly three accepted','FOR over accepted slots'],['At least one attempt per slot','REPEAT until valid'],
        ['Decide if valid','Function returns BOOLEAN'],['Keep both totals','Procedure updates two caller variables']
      ]),
    write('Write the caller first','The procedure must run once per accepted booking. Place it outside REPEAT and inside FOR. The counters start before either loop.',
`DECLARE I, Seats, Total, Groups : INTEGER
Total ← 0
Groups ← 0
FOR I ← 1 TO 3
    REPEAT
        OUTPUT "Seats required?"
        INPUT Seats
    UNTIL ValidSeats(Seats)
    CALL RecordBooking(Seats, Total, Groups)
NEXT I
OUTPUT Total, Groups`),
    write('Preserve the two different units','Take the quantity by value. The two reference parameters let the caller retain the updated counts. Add Q seats, but only one qualifying group.',
`FUNCTION ValidSeats(Q : INTEGER) RETURNS BOOLEAN
    RETURN (Q >= 1) AND (Q <= 6)
ENDFUNCTION
PROCEDURE RecordBooking(BYVAL Q : INTEGER,
    BYREF Total : INTEGER, BYREF Groups : INTEGER)
    Total ← Total + Q
    IF Q >= 3 THEN
        Groups ← Groups + 1
    ENDIF
ENDPROCEDURE`),
    read('Trace 0, 3, 7, 2, 4, 6','The 6 stays unread. Which two inputs would have produced extra procedure calls if the update were inside REPEAT?',
      ['Slot','Seats','Returned','Total','Groups'],[
        ['1','0','FALSE','0','0'],['1','3','TRUE','3','1'],['2','7','FALSE','3','1'],
        ['2','2','TRUE','5','1'],['3','4','TRUE','9','2']
      ]),
    variant('New rule for one booking: draw a limit of 2 to 6 and keep it for all retries. RAND(5) returns a real in [0, 5).','What belongs outside a retry loop?','For three orders, put the draw inside FOR but before REPEAT. Why must a retry keep its limit?',
`FUNCTION Fits(Q : INTEGER, Max : INTEGER) RETURNS BOOLEAN
    RETURN (Q >= 1) AND (Q <= Max)
ENDFUNCTION
DECLARE Seats, Limit : INTEGER
Limit ← INT(RAND(5)) + 2
REPEAT
    OUTPUT "Choose 1 to ", Limit, " seats"
    INPUT Seats
UNTIL Fits(Seats, Limit)`)
  ],
  listing:
`FUNCTION ValidSeats(Q : INTEGER) RETURNS BOOLEAN
    RETURN (Q >= 1) AND (Q <= 6)
ENDFUNCTION

PROCEDURE RecordBooking(BYVAL Q : INTEGER,
    BYREF Total : INTEGER, BYREF Groups : INTEGER)
    Total ← Total + Q
    IF Q >= 3 THEN
        Groups ← Groups + 1
    ENDIF
ENDPROCEDURE

DECLARE I, Seats, Total, Groups : INTEGER
Total ← 0
Groups ← 0
FOR I ← 1 TO 3
    REPEAT
        OUTPUT "Seats required?"
        INPUT Seats
    UNTIL ValidSeats(Seats)
    CALL RecordBooking(Seats, Total, Groups)
NEXT I
OUTPUT Total, Groups`
};

const patch = {
  title:'Amend a report without losing its total',
  brief:'Keep the seat total for three bookings. Also count groups of three or more.',
  listingFrom:4, // The combined program includes the writer introduced after the counting task.
  steps:[
    write('Mark the lines that must survive','Keep the original loop, addition and final total. Mark where a second counter starts, changes and appears in the output.',
`DECLARE I, Seats, Total : INTEGER
Total ← 0
FOR I ← 1 TO 3
    INPUT Seats
    Total ← Total + Seats
NEXT I
OUTPUT Total`),
    write('Count once per qualifying booking','Initialise Groups before FOR. Test the same Seats value used by the original addition. Predict both outputs for 2, 3 and 6.',
`Groups ← 0
// After adding Seats, inside the loop:
IF Seats >= 3 THEN
    Groups ← Groups + 1
ENDIF
// After the loop, following OUTPUT Total:
OUTPUT Groups`),
    read('New requirement: a log for each booking','The cinema also needs a booking ID and a note of 0–9 characters. Only notes can contain |. Splitting A2|R|B gives three fields. Instead, after the first | read one length digit, then that many characters.',
      ['ID','Note','Old line','New line'],[
        ['A2','R|B','A2|R|B','A2|3R|B'],['B1','Empty','B1|','B1|0'],['C4','7','C4|7','C4|17']
      ]),
    write('Change the writer and plan the reader','In the new log, ID|lengthNote stores one booking per line. "0123456789" has positions 1 to 10. Position N + 1 gives the digit for a length N. Why must a reader also change?',
`OPENFILE "Log.txt" FOR WRITE
FOR I ← 1 TO 3
    // Keep the original input and both updates
    INPUT ID
    INPUT Note
    N ← LENGTH(Note)
    Digit ← MID("0123456789", N + 1, 1)
    WRITEFILE "Log.txt", ID & "|" & Digit & Note
NEXT I
CLOSEFILE "Log.txt"`),
    read('Test new and preserved outputs','Compare the original total with the amended program on the same data. Read each new line back and compare the recovered ID and note with their inputs.',
      ['Seat inputs','Old total','New total','Groups'],[
        ['2, 3, 6','11','11','2'],['1, 1, 1','3','3','0'],['3, 3, 3','9','9','3']
      ])
  ],
  listing:
`DECLARE I, Seats, Total, Groups, N : INTEGER
DECLARE ID, Note, Digit : STRING
Total ← 0
Groups ← 0
OPENFILE "Log.txt" FOR WRITE
FOR I ← 1 TO 3
    INPUT Seats
    Total ← Total + Seats
    IF Seats >= 3 THEN
        Groups ← Groups + 1
    ENDIF
    INPUT ID
    INPUT Note
    N ← LENGTH(Note)
    Digit ← MID("0123456789", N + 1, 1)
    WRITEFILE "Log.txt", ID & "|" & Digit & Note
NEXT I
CLOSEFILE "Log.txt"
OUTPUT Total
OUTPUT Groups`
};

export const constructions = {accumulate,matrix,search,bubble,files,strings,func,booking,patch};

// Numbers refer to the displayed teacher listing (including blank lines).
// One row per marking point unless a row explicitly combines several marks.
// Caps apply to the indicated part, even if a complete answer meets every point.
const lines = (rows, heading='Evidence in this solution') => table(['Code lines',heading],rows);
const parts = rows => table(['Part','What earns credit'],rows);

const pairedSort = [
  ['1, 20','Define and close the parameterless procedure Sort().'],
  ['3, 5–6, 19','Declare a Boolean and initialise it inside the conditional loop.'],
  ['7, 17','Use an inner loop for adjacent pairs.'],
  ['4, 7','Boundary plays the role of Last − 1. J runs from 1 to 1999, so J + 1 can reach 2000.'],
  ['8','Compare adjacent speeds. Swap if the left speed is greater.'],
  ['2, 9–11','Declare Temp. Save the left value before copying over it.'],
  ['9–14','Exchange both speeds and their corresponding sensor IDs.'],
  ['6, 15, 19','Reset NoSwaps each pass. A swap clears it. Stop after an unchanged pass.'],
  ['18','Reduce the comparison boundary after every pass.']
];
const sensorTests = [
  ['Lower boundary','0 is accepted.'],
  ['Upper boundary','60 is accepted.'],
  ['Abnormal','61 is rejected. The sensor cannot produce a negative reading.'],
  ['Normal','15 is accepted.']
];

export const scoring = {
  E076:lines([
    ['1, 7','Start TYPE Component and close it with ENDTYPE.'],
    ['2–3','Declare both Item_Num as INTEGER and Reject as BOOLEAN.'],
    ['4','Stage stores one CHAR.'],
    ['5–6','Both Limit_1 and Limit_2 are REAL.']
  ]),
  E077:parts([
    ['1(d)(i)','Two indices give two dimensions.'],
    ['1(d)(ii)','Allow for zero at both starts. (99 − 0 + 1) × (9 − 0 + 1) = 1000.'],
    ['1(d)(iii) · bounds','Specify both inclusive ranges, 0:99 and 0:9.'],
    ['1(d)(iii) · declaration','Use DECLARE Product with ARRAY syntax and OF INTEGER.']
  ]),
  E079:lines([
    ['1','Row MOD 2 = 0 restricts the test to even rows.'],
    ['2','Compare Search with each column and join the matches with OR.'],
    ['1–4','Apply AND to the whole OR group in a complete IF. Nested IFs also work.']
  ]),
  E079L:parts([
    ['5(a)(i)','−1 lies outside 1 to 10000, so it cannot represent a match.'],
    ['5(a)(ii)','The outer IF checks whether the current element matches the target.'],
    ['5(a)(iii)','The inner IF saves an index only while FoundAt = −1. The first match survives.'],
    ['5(b)(i)','The FOR loop keeps checking elements after a match.'],
    ['5(b)(ii) · loop','Use a conditional loop such as WHILE.'],
    ['5(b)(ii) · reason','The first match can terminate the search immediately.']
  ]),
  E079B:lines(pairedSort,'6(b) · up to 8 marks from 9 points'),
  E080:table(['Step or part','What earns credit'],[
    ['1','Open OldFile.txt for READ.'],
    ['2','Open NewFile.txt for WRITE.'],
    ['4','Read the second line into LineY.'],
    ['6','Join LineX, LineY and LineZ in order with a backslash between fields.'],
    ['7','Write NewString to NewFile.txt as one line.'],
    ['8','Repeat from step 3 until the end of OldFile.txt.'],
    ['3(b)','A backslash cannot occur in these data items, so each one marks a boundary.']
  ]),
  E086:lines([
    ['1','Declare the loop counter, current input and total as INTEGER.'],
    ['3, 9','Run the input loop exactly 100 times.'],
    ['4–5','Prompt and read on every iteration.'],
    ['6','Select positive integers with > 0.'],
    ['2, 7','Start at zero and add the value of each qualifying input.'],
    ['10','Output the total once, after the loop.']
  ],'2(a) · up to 5 marks from 6 points'),
  E088:parts([
    ['1(c)(i)','TRUE, FALSE, TRUE, TRUE. Any two correct earn 1 mark and all four earn 2.'],
    ['1(c)(ii)','Active OR NOT Active is always TRUE, leaving NOT Exempt.']
  ]),
  E089:table(['Row','One mark per result'],[
    ['1','9 < 10 and NOT FALSE are both TRUE. The result is TRUE.'],
    ['2','9 = 2 × 4 + 1. The remainder is 1.'],
    ['3','Position 3 holds A. Lower case gives "a".'],
    ['4','7 + 2 = 9. Equality satisfies >=, so the result is TRUE.']
  ]),
  E091:lines([
    ['1','4(a) · Declare CheckTotal with indices 0 to 35 and type BOOLEAN.'],
    ['2','Declare an INTEGER counter.'],
    ['3–5','Visit all 36 elements, including index 0.'],
    ['4','Initialise each element to FALSE.'],
    ['8','4(b) · Start EasyQ at 0.'],
    ['8','Use STEP 3 for easy points.'],
    ['9','The maximum hard score is 20.'],
    ['9','Use STEP 5 for hard points.'],
    ['10','The array index is the sum HardQ + EasyQ.']
  ]),
  E094:parts([
    ['5(a) · link','BYREF makes ThisNum refer to the caller’s Num.'],
    ['5(a) · change','Assigning SQRT(ThisNum) overwrites Num.'],
    ['5(a) · effect','The loop increments that new value, changing the sequence.'],
    ['5(b)','The instructions obey the syntax rules, so a compiler need not flag the logic error.']
  ]),
  E095:lines([
    ['1, 10','Define GetNum with STRING and CHAR parameters, an INTEGER result and ENDFUNCTION.'],
    ['2','Declare the two local INTEGER variables.'],
    ['4, 8','Traverse positions 1 through LENGTH(ThisString).'],
    ['5','Extract a single character and compare it with ThisChar in the original case.'],
    ['3, 6','Initialise Count to zero. Increment only on a match.'],
    ['9','Return the final count after the loop.']
  ]),
  E096:lines([
    ['3, 10','Search within the 7000 valid record positions.'],
    ['8','End the search immediately after using the first free record.'],
    ['4–7','Use indexed records and dot notation for individual fields.'],
    ['4','Identify a free record by testing StudentID against the empty string.'],
    ['5–6','Copy both supplied IDs to that same record.'],
    ['7','Set its OnLoan field to TRUE.'],
    ['8, 11','Return TRUE on success and FALSE only after the full search fails.']
  ]),
  E097:lines([
    ['1','Declare both integers.'],
    ['2','Use RAND to generate one target before the guessing loop.'],
    ['2','Use INT to obtain an integer.'],
    ['2','Shift the range 0 to 99 up by one to give 1 to 100 inclusive.'],
    ['3, 12','Repeat until the guess equals the target.'],
    ['4–5','Prompt for and input each guess inside the loop.'],
    ['6','Test whether the guess exceeds the target.'],
    ['9','Test whether the guess is below the target.'],
    ['7, 10, 13','Give the correct high, low and success messages.']
  ],'Q3 · up to 8 marks from 9 points'),
  E101:parts([
    ['5(a)(i) · syntax 1','NEXT Index cannot close WHILE. Use ENDWHILE.'],
    ['5(a)(i) · syntax 2','The final & joins a string and an integer. Use separate OUTPUT arguments.'],
    ['5(a)(i) · other','Data[0] is outside 1 to 200. Remove the extra INPUT.'],
    ['5(a)(ii) · statement','Identify OTHERWISE as unnecessary.'],
    ['5(a)(ii) · reason','Index MOD 2 can only give 0 or 1 and both are covered.'],
    ['5(b)','Identify a run-time error.']
  ]),
  E104:table(['Test type','One mark per complete row'],sensorTests),
  E107:table(['Format change','3(c) · up to 3 marks from 4 points'],[
    ['Start','Insert a separator after the third original item, the email address.'],
    ['Measure','Calculate the lengths of both encrypted items.'],
    ['Store','Include both lengths in the new line.'],
    ['Decode','Use fixed-width lengths such as 03 and 02, or give each length its own delimiter.']
  ]),
  E108:table(['Part or code lines','6(a) · 4 marks. 6(b) · up to 8 from 9 points'],[
    ...sensorTests.map(([test,evidence])=>['6(a) · '+test,evidence]),
    ...pairedSort.map(([code,evidence])=>['6(b) · '+code,evidence])
  ]),
  E109:table(['Part or code lines','Evidence in this solution'],[
    ['8(a) · stages','Separate tasks make faults easier to isolate.'],
    ['8(a) · files','Inspect each intermediate file to find the first stage with incorrect output.'],
    ['8(c) · 1, 20','Define and close Stage_2 with both filename parameters.'],
    ['5–6, 17–18','Open F1 for READ and F2 for APPEND. Close both.'],
    ['7, 16','Test EOF on the input file before each iteration.'],
    ['8','Read one input line inside the loop.'],
    ['9–10','Store each result in Line, removing spaces before comments.'],
    ['11–12','Write the transformed line only if it still contains text.'],
    ['4, 13–15','Start at zero and count each line that becomes or remains empty.'],
    ['19','Report the number of blank lines after processing the file.']
  ])
};


// On paper, complete the indicated missing statements before the next frame.
// The draft and the solution share one listing so edits cannot leave two competing answers.
const pause=(step,lines,prompt)=>({step,lines,prompt});
export const writing={
  accumulate:[pause(3,[1,2],'Which sizes qualify? Write the test and update. For a group of four, how much should Total increase?')],
  matrix:[pause(3,[1,3,5,6],'Initialise and update both totals. Which initialisation runs again for the second row?')],
  search:[pause(2,[5],'Write a condition that protects the upper bound and stops after the first match.'),
    pause(3,[3,5],'Complete both branches. On a miss, what prevents the same cell being checked forever?')],
  bubble:[pause(3,[1,3,4,5,7],'Write the comparison, the three assignments and the flag update. Check what happens when two times match.'),
    pause(4,[2,6,7],'Reset the flag, shrink the range and write the exit condition. Try already sorted input.')],
  files:[pause(2,[2,3,4],'Choose both modes and guard the first read. If the input is empty, what should be in the output file?'),
    pause(3,[1,2,3],'Read one complete record. Write one output line with the required separator.')],
  strings:[pause(2,[3,4],'Extract the two parts using MID. For AB007, give both the start and length of the second part.')],
  func:[pause(2,[3,4,7],'Write the filter, update and return statement. What must the function return if every character is a space?')],
  booking:[pause(2,[8,9],'Finish the validation loop and make the updating call. The sequence 0, 3 must count as just one booking.'),
    pause(3,[2,6,7,8],'Write the inclusive validity test. Update the seat total and the group count in their own units.')],
  patch:[pause(2,[1,3,4,7],'Keep the old total. Add the new count. Write the initialisation, test, update and output at the indicated positions.')]
};
export function draft(key,step){
  const problem=writing[key].find(p=>p.step===step);
  if(!problem)return;
  const lines=constructions[key].steps[step-1].code.split('\n');
  for(const n of problem.lines){
    if(!lines[n-1]?.trim()||lines[n-1].trim().startsWith('//'))throw Error('Check gap '+key+' line '+n);
    lines[n-1]=lines[n-1].replace(/\S.*$/,'_____________________');
  }
  return {prompt:problem.prompt,code:lines.join('\n')};
}
