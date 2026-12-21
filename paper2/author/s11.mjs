import {entry as e} from './entry.mjs';

export default {
  'program-booking-data': e('Declaring variables', [
    ['Name and type', 'DECLARE introduces an identifier and its data type. Choose the type from the range of possible values and required operations.'],
    ['Initial value', 'Use INPUT or assignment before reading a variable. Validate any further restrictions imposed by the problem.']
  ], 'DECLARE Seats : INTEGER permits a whole count. The program must still check that the count is positive and fits the booking limit.',
  'A race records a lane letter, a time in seconds with fractions and whether the result is official. Declare the three variables and initialise the flag to false.',
  'DECLARE Lane : CHAR\nDECLARE TimeTaken : REAL\nDECLARE Official : BOOLEAN\nOfficial ← FALSE'),

  'program-booking-constants': e('Named constants and maintenance', [
    ['Definition', 'Use CONSTANT followed by a meaningful name, = and a fixed value. A constant keeps its value throughout a run.'],
    ['Reuse', 'Reference the name wherever the same rule applies. A change to the definition then updates those uses consistently.']
  ], 'CONSTANT BookingFee = 2.50 supplies one shared rate for all four fee calculations.',
  'A game starts with three lives and allows three players. Only the initial lives may rise next year. Give suitable definitions and explain why one shared constant would cause a defect.',
  'CONSTANT StartLives = 3\nCONSTANT MaxPlayers = 3\nThe rules can change independently. Raising a shared value would also allow an extra player.'),

  'program-booking-assignment': e('Assignment and current values', [
    ['Read first', 'Calculate the right side using the current values. Store the result in the target on the left.'],
    ['Trace in order', 'The next line uses the updated value. A copied value stays unchanged until its own variable is assigned again.']
  ], 'Saving 3 before increasing Seats to 4 preserves the original 3. OUTPUT displays a value without consuming it.',
  'Trace P ← 6, Q ← 2, P ← P + Q, Q ← P - Q, P ← P - Q. Give P and Q after each of the final three statements.',
  '(8, 2), (8, 6), (2, 6). Each subtraction uses the most recently stored values. The original numbers have exchanged places.'),

  'program-booking-input-output': e('Prompts, INPUT and OUTPUT', [
    ['Prompt and read', 'Use OUTPUT to request a value. INPUT stores the response in a variable of the required type.'],
    ['Display', 'Output expressions or identifiers for calculated values. Quote only the literal text that should appear.']
  ], 'After reading 3 seats, the expression Seats * 12.50 gives 37.5. The label and amount can appear in one OUTPUT statement.',
  'Prompt for the number of weeks and output the equivalent number of days with a label. Write the pseudocode and distinguish what is typed from what is displayed for 2 weeks.',
  'DECLARE Weeks : INTEGER\nOUTPUT "Enter weeks"\nINPUT Weeks\nOUTPUT "Days ", Weeks * 7\nThe user types 2. The program displays the prompt and then Days 14.'),

  'program-booking-arithmetic': e('Arithmetic expressions and precedence', [
    ['Order', 'Evaluate bracketed operations first. Multiplication and division take priority over addition and subtraction.'],
    ['Meaning', 'Check which amounts are charged per item and which are applied once. Use brackets to show the intended grouping.']
  ], '3 * 12.50 + 2.00 charges one fee and gives 39.50. Multiplying the fee by three instead gives 43.50.',
  'A team shares a 48.00 entry fee and a 12.00 transport charge equally among 5 members. Write one expression. What would 48 + 12 / 5 calculate?',
  '(48 + 12) / 5 gives 12.00 each. The unbracketed expression gives 50.40 because only the transport charge is divided.'),

  'program-booking-div-mod': e('DIV and MOD', [
    ['DIV', 'For a non-negative integer divided by a positive integer, DIV counts complete groups.'],
    ['MOD', 'The remainder gives the units left over. Check that groups × size + remainder reconstructs the original amount.']
  ], '125 DIV 60 gives 2 hours and 125 MOD 60 gives 5 minutes. Two complete hours plus 5 minutes account for all 125 minutes.',
  'Seats are numbered from 1 with 8 seats per row. Use DIV and MOD to find the row and position for seats 8, 9 and 16. Both outputs start at 1.',
  'Offset ← Seat - 1\nRow ← Offset DIV 8 + 1\nPlace ← Offset MOD 8 + 1\nSeat 8 has offset 7, row 1, place 8.\nSeat 9 has offset 8, row 2, place 1.\nSeat 16 has offset 15, row 2, place 8.'),

  'program-booking-comparisons': e('Relational operators and equality', [
    ['Compare', 'A comparison returns TRUE or FALSE. Use = for equal and <> for unequal.'],
    ['Boundary', 'Use <= or >= to include equality. Use < or > to exclude it. Test the exact limit as well as nearby values.']
  ], 'At six places available, Seats <= Available accepts a request for six. A strict < test wrongly rejects it.',
  'A fee applies only to stays longer than 90 minutes. Write the condition and identify the single input that distinguishes it from a rule charging for at least 90 minutes.',
  'Minutes > 90. Exactly 90 gives FALSE. Minutes >= 90 would give TRUE at that point.'),

  'program-booking-logic': e('Boolean expressions and equivalence', [
    ['AND and OR', 'AND needs both operands true. OR needs at least one true.'],
    ['NOT', 'Negate the whole intended condition using brackets. To negate an AND, negate both operands and join them with OR.'],
    ['Equivalence', 'Two expressions must agree for every permitted input. One counterexample disproves equivalence.']
  ], 'Free OR NOT Free is always true, so (Free OR NOT Free) AND Paid gives exactly the value of Paid.',
  'A site denies access when the account is inactive or the pass has expired. Write the denial and permission conditions without putting NOT around the entire expression. Test an inactive account with an unexpired pass.',
  'Deny ← (NOT Active) OR Expired\nPermit ← Active AND (NOT Expired)\nWith Active FALSE and Expired FALSE, Deny is TRUE and Permit is FALSE.'),

  'program-booking-numeric-routines': e('Numeric routines, INT and RAND', [
    ['Interface', 'Built-in and library functions supply reusable operations. Check the arguments and returned type before using one.'],
    ['Range', 'For positive N, RAND(N) supplies a REAL from 0 up to but excluding N. INT takes the integer part of a non-negative result.'],
    ['Shift', 'For an inclusive integer interval use INT(RAND(High - Low + 1)) + Low.']
  ], 'INT(RAND(6)) + 1 produces desk numbers 1 through 6. Even 5.999 becomes 5 before adding 1.',
  'A spinner must choose one even value from 4, 6, 8, 10. Give a single expression and justify both extremes.',
  '4 + 2 * INT(RAND(4))\nThe integer part ranges from 0 to 3. Doubling gives 0, 2, 4, 6 and adding 4 gives the required values.'),

  'program-booking-string-positions': e('LENGTH, MID and character case', [
    ['Length', 'LENGTH counts characters including spaces. The empty string has length zero.'],
    ['Extract', 'MID(Text, Start, Count) uses one-based positions here. RIGHT(Text, Count) takes the final characters.'],
    ['Case', 'UCASE and LCASE convert a CHAR to upper or lower case. Use a string routine when supplied for several characters.']
  ], 'MID("ART0072", 4, 4) extracts "0072". The length is four because the zeros remain part of the code.',
  'Tag is "X-054-Q". Use MID to extract the three digits. Give LENGTH(Tag), RIGHT(Tag, 2) and LCASE(\'Q\').',
  'MID(Tag, 3, 3) gives "054". LENGTH(Tag) gives 7. RIGHT(Tag, 2) gives "-Q". LCASE(\'Q\') gives \'q\'.'),

  'program-booking-string-join': e('String concatenation with &', [
    ['Join', 'Use & to create a single string in the required order. Include spaces, separators and leading zeros explicitly.'],
    ['Check', 'Add the lengths of all joined parts. A combined display alone does not store a new string.']
  ], 'Joining "ART", "-" and "0072" makes "ART-0072". Its length is 3 + 1 + 4 = 8.',
  'Name is "Li" and Code is "09". Store the label "[09] Li". Write the expression and calculate its length.',
  'Label ← "[" & Code & "] " & Name\n1 + 2 + 2 + 2 = 7 characters, including the space.'),

  'program-booking-supplied-interface': e('Using a supplied routine or insert', [
    ['Read the interface', 'Check parameter order, data types, position numbering, allowed values and the returned type.'],
    ['Nest calls', 'Evaluate the inner routine first. Pass its result to the outer routine only when their types agree.']
  ], 'The supplied TO_LOWER accepts a STRING. TO_LOWER(MID("HQB28", 2, 1)) converts the extracted "Q" into "q".',
  'The supplied PICK(Start, Text) returns one character using positions starting at 0. DOUBLE(Letter) returns two copies as a STRING. Evaluate DOUBLE(PICK(2, "FROG")) and explain the position.',
  'The positions are F at 0, R at 1, O at 2 and G at 3. PICK returns \'O\', so DOUBLE returns "OO".'),

  'program-booking-if': e('IF, THEN, ELSE and ENDIF', [
    ['Branch', 'Evaluate the condition once. TRUE selects the THEN statements. FALSE selects ELSE if present.'],
    ['Continue', 'Execution resumes after ENDIF. Put shared actions there to avoid repeating them.']
  ], 'A request for five when four seats remain selects the refusal message. Check complete still appears after ENDIF.',
  'If Credit covers Cost, reduce Credit by Cost. Otherwise display "Top up". Always display the final credit. Write the code and trace Credit = 7, Cost = 9.',
  'IF Credit >= Cost THEN\n    Credit ← Credit - Cost\nELSE\n    OUTPUT "Top up"\nENDIF\nOUTPUT Credit\nThe outputs are Top up and 7.'),

  'program-booking-nested-if': e('Nested decisions', [
    ['Reachability', 'An inner test is reached only through its enclosing branch. Place dependent tests inside that branch.'],
    ['Pairing', 'Match each ELSE and ENDIF to its own IF. Indent the nested block so the alternatives are clear.']
  ], 'When a request exceeds capacity, the payment decision is skipped. Only a request that fits needs the Paid test.',
  'A shop sends overseas orders only if a customs form is present. Local orders are always sent. Use nested IF to display "Local", "Overseas" or "Hold".',
  'IF Overseas THEN\n    IF FormPresent THEN\n        OUTPUT "Overseas"\n    ELSE\n        OUTPUT "Hold"\n    ENDIF\nELSE\n    OUTPUT "Local"\nENDIF'),

  'program-booking-case': e('CASE labels, ranges and OTHERWISE', [
    ['Selection', 'Compare one selector with ordered labels or ranges. The first matching branch runs.'],
    ['Coverage', 'Use non-overlapping labels to keep branches reachable. OTHERWISE handles a value that matches no label.']
  ], 'A range 1 TO 8 already catches size 4. A later 3 TO 5 branch cannot be reached.',
  'Sizes 1 to 3 need S, 4 to 6 need M and 7 needs L. All other integer inputs must produce "Invalid". Write CASE and trace 0, 4, 7.',
  'CASE OF Size\n    1 TO 3 : OUTPUT "S"\n    4 TO 6 : OUTPUT "M"\n    7 : OUTPUT "L"\n    OTHERWISE : OUTPUT "Invalid"\nENDCASE\nThe outputs are Invalid, M and L.'),

  'program-booking-for-bounds': e('Inclusive FOR boundaries', [
    ['Count', 'With a positive unit step, count from the start up to and including the end. If the start exceeds the end, the body runs zero times.'],
    ['Placement', 'Actions inside FOR … NEXT repeat. The next statement outside the loop runs once after completion.']
  ], 'FOR Index ← 2 TO 5 visits 2, 3, 4, 5. A completion message after NEXT appears once.',
  'A guide prints one label per shelf numbered 0 to 12 except the first and last shelves. Give the FOR header and the number of labels. Where should one final message go?',
  'FOR Shelf ← 1 TO 11 visits 11 shelves. Place the final message after NEXT Shelf.'),

  'program-booking-running-total': e('Running totals and initialisation', [
    ['Initialise once', 'Start with the correct value before the loop. For an ordinary sum the initial value is zero.'],
    ['Accumulate', 'Add each new contribution to the stored total. Output after the loop for one final result.']
  ], 'Adding 3, 2 and 4 gives totals 3, 5 and 9. Resetting Total inside the loop would lose the earlier requests.',
  'A collector starts with 15 cards. On four days the net changes are 2, −4, 0, 3. Write the loop and trace every updated count.',
  'Cards ← 15\nFOR Day ← 1 TO 4\n    INPUT Change\n    Cards ← Cards + Change\nNEXT Day\nOUTPUT Cards\n17, 13, 13, 16. Only 16 is displayed.'),

  'program-booking-for-step': e('FOR with a positive or negative STEP', [
    ['Direction', 'A positive step moves towards a higher bound. A negative step moves towards a lower one.'],
    ['Stop', 'Use the bound only if a step lands on it. Stop before executing the body with a value past the bound.']
  ], '8 TO 1 STEP -3 visits 8, 5 and 2. The next value would be −1, already below the lower bound.',
  'A countdown prints every fourth number starting at 19 and stops before it would go below 2. Give the loop header, final printed value and number of executions.',
  'FOR N ← 19 TO 2 STEP -4\nThe values are 19, 15, 11, 7 and 3. The final value printed is 3 after five executions.'),

  'program-booking-nested-for': e('Nested FOR loops and combinations', [
    ['Enumerate', 'For each outer value run the complete inner range. With fixed ranges, multiply their iteration counts.'],
    ['Record results', 'Different pairs can give the same outcome. Initialise a Boolean array to FALSE and mark reachable outcomes TRUE.']
  ], 'Small tables supply 0, 2 or 4 seats and large ones supply 0, 4 or 8. Nine pairs give seven totals. Both 4 + 0 and 0 + 4 give four seats.',
  'Choose 0, 1 or 2 one-unit coins and 0 or 1 two-unit coins. How many combinations are examined? Which totals can occur? Give the update to a Boolean array CanMake.',
  'Singles and Doubles count coins worth 1 and 2 respectively. Set CanMake[0:4] to FALSE. The 3 × 2 = 6 pairs give totals 0–4. Two singles or one double make 2.\nCanMake[Singles + 2 * Doubles] ← TRUE'),

  'program-booking-while': e('WHILE and a pre-condition', [
    ['Prepare', 'Obtain a first value before testing a data-dependent loop. A false first test skips the body.'],
    ['Progress', 'Process valid data and obtain the next value before testing again. Ensure the stopping rule can be reached.']
  ], 'For requests 3, 2, 4, 0, the body adds the first three values. Reading 0 makes the next test false. Total is 9.',
  'An animal shelter counts names until a blank entry. Write a WHILE loop. State what happens when the first input is blank.',
  'Count ← 0\nINPUT Name\nWHILE Name <> ""\n    Count ← Count + 1\n    INPUT Name\nENDWHILE\nOUTPUT Count\nAn initial blank skips the body and displays 0.'),

  'program-booking-repeat': e('REPEAT … UNTIL validation', [
    ['Attempt', 'Run the body before testing. Put the prompt and input together when both must repeat.'],
    ['Accept', 'UNTIL states the valid stopping condition. Processing after the loop uses the accepted value.']
  ], 'Attempts 0, 7, 3 require three inputs for one quantity in the range 1 to 6. The accepted value is 3.',
  'A form accepts only the letter Y or N in upper case. Prompt until a valid CHAR is supplied. Trace \'y\', \'?\', \'N\'.',
  'REPEAT\n    OUTPUT "Enter Y or N"\n    INPUT Reply\nUNTIL (Reply = \'Y\') OR (Reply = \'N\')\nThere are three prompts and the stored reply is \'N\'.'),

  'program-booking-loop-polarity': e('Continuation and stopping conditions', [
    ['WHILE', 'Continue when the test is true. Perform a first read before the loop if the condition needs input.'],
    ['REPEAT', 'Finish when the test is true. A translation must preserve initial actions, prompts and all reads.']
  ], 'For the same attempts, WHILE repeats on an invalid quantity while UNTIL accepts a valid quantity. Both accept 3 after 0 and 7.',
  'A procedure repeats input UNTIL (Mark >= 0) AND (Mark <= 20). Rewrite using WHILE. Explain why AND between the two invalid cases would fail.',
  'INPUT Mark\nWHILE (Mark < 0) OR (Mark > 20)\n    INPUT Mark\nENDWHILE\nA mark cannot be both below 0 and above 20 at once.'),

  'program-booking-loop-choice': e('Justifying the choice of loop', [
    ['FOR', 'Choose a known number of repetitions or a fixed set of index values.'],
    ['WHILE', 'Choose a pre-condition when the body may need to run zero times.'],
    ['REPEAT', 'Choose a post-condition when the body must run once before the first test.']
  ], 'A sensor may send its stop marker first. WHILE can skip all processing and needs no guessed number of readings.',
  'An empty text file is permitted. A second task must ask a user for a valid file name at least once. Choose and justify a loop for each.',
  'WHILE NOT EOF checks before each read and skips an empty file. REPEAT asks for the name before it can check whether the reply is valid.'),

  'program-booking-attempt-limit': e('Stopping at success or an attempt limit', [
    ['Continue', 'Repeat only while attempts remain AND success has not occurred. Count each attempt exactly once.'],
    ['Finish', 'Stop on success OR exhaustion. Use the success flag to distinguish a successful final attempt from failure.']
  ], 'When the third entry is correct, Attempts is 3 and the success flag is TRUE. The count alone cannot tell whether it succeeded.',
  'A sensor can retry until a reading is valid, with at most four readings including the first. Write an UNTIL condition. Compare the flags and read counts for four failures and for success on the fourth.',
  'UNTIL Valid OR (Reads = 4)\nBoth consume four readings. Valid is FALSE after four failures and TRUE for a successful fourth reading.'),

  'program-booking-capacity-sentinel': e('A sentinel and a storage limit', [
    ['Capacity', 'Track the number stored or the next free index. Make the last legal position usable.'],
    ['Order', 'Check for room before reading again if surplus input must remain unread. Test for the marker before storing any value.']
  ], 'For A[1:3], Count is the number stored. Filling cell 3 makes Count = 3. Stop before another read. A next-free index would instead be 4.',
  'A buffer uses indices 0 to 2. Stop on −1 or a full buffer without reading ahead. Trace the stored data, next free index and unread values for 8, 0, 5, −1, 7 and for 8, −1, 7.',
  'First run stores 8, 0, 5. The next index is 3 and −1, 7 are unread. Second run stores only 8. The next index is 1 and 7 is unread.'),

  'program-booking-structured-english': e('Translating a written design into code', [
    ['Scope', 'Separate one-off initialisation, repeated work, conditional updates and final output. Declare all data needed by the design.'],
    ['Meaning', 'Translate the required operation precisely. Counting uses an increment of 1. Totalling adds the data value.']
  ], 'For −2, 0, 5 only 5 is positive. A count displays 1 whereas a sum would display 5.',
  'Read exactly four whole numbers. Display the number of zeros and the sum of the non-zero inputs once. Write complete pseudocode and trace 0, −3, 0, 8.',
  'DECLARE I, N, Zeros, Total : INTEGER\nZeros ← 0\nTotal ← 0\nFOR I ← 1 TO 4\n    INPUT N\n    IF N = 0 THEN\n        Zeros ← Zeros + 1\n    ELSE\n        Total ← Total + N\n    ENDIF\nNEXT I\nOUTPUT Zeros, Total\nThe outputs are 2 and 5.'),

  'program-booking-flowchart': e('Translating a flowchart into code', [
    ['Follow the exits', 'A decision may select alternatives or control a loop. Locate the return arrow and decide when the test is made.'],
    ['Preserve progress', 'Include each action shared by both branches. Trace both possible routes before checking the final output.']
  ], 'Every input advances Index, including a non-positive one. Both the chart and the loop count one positive value for −2, 0, 5.',
  'A chart sets X to 10. While X > 0 it displays X only when X < 6, then subtracts 3 on either path and returns to the test. Write the code and give the outputs.',
  'X ← 10\nWHILE X > 0\n    IF X < 6 THEN\n        OUTPUT X\n    ENDIF\n    X ← X - 3\nENDWHILE\nThe displayed values are 4 and 1.'),

  'program-booking-procedure': e('Defining and calling a procedure', [
    ['Define', 'Use PROCEDURE … ENDPROCEDURE for a named task, with zero or more parameters. Define it once for reuse.'],
    ['Call', 'CALL runs its body. Control resumes at the next statement after the call. A procedure supplies no value to an expression.']
  ], 'Both calls to the same heading procedure run the body. Defining the procedure alone would display nothing.',
  'Define a procedure with no parameters that displays a separator of three stars. Use it to display a line of stars above and below "Results".',
  'PROCEDURE Divider()\n    OUTPUT "***"\nENDPROCEDURE\nCALL Divider()\nOUTPUT "Results"\nCALL Divider()'),

  'program-booking-procedure-interface': e('Procedure headers, parameters and arguments', [
    ['Header', 'Specify the name, ordered formal parameters, data types and passing modes.'],
    ['Call', 'Supply matching arguments in the declared order. A parameter is a name in the definition. An argument is supplied at the call.']
  ], 'CALL ShowBooking(Attendee, Requested) gives Name the value Mina and Seats the value 3. Caller names may differ from parameter names.',
  'A procedure has header PrintTag(BYVAL Code : STRING, BYVAL Copies : INTEGER). ID is "027" and N is 2. Correct CALL PrintTag(N, ID) and identify the formal parameter receiving 2.',
  'CALL PrintTag(ID, N)\nThe first argument supplies a STRING. The second supplies the INTEGER 2 to Copies.'),

  'program-booking-by-value': e('Passing a parameter by value', [
    ['BYVAL', 'The parameter receives a copy of the argument’s value. A compatible literal, expression or variable can supply it.'],
    ['Trace', 'Track the local copy and the caller separately. Changing the parameter alone leaves the original variable unchanged.']
  ], 'PreviewExtra adds 2 to a copy of 3 and displays 5. When the procedure ends, the caller still displays 3.',
  'A BYVAL procedure halves its INTEGER parameter with DIV 2 and displays it. N is 8. Trace CALL Half(N + 3), then OUTPUT N. Is the call valid?',
  'Yes. The expression supplies 11. The procedure displays 5, then the caller displays 8.'),

  'program-booking-by-reference': e('Passing a parameter by reference', [
    ['BYREF', 'The parameter refers to the caller’s storage. Supply a compatible variable that can receive an update.'],
    ['Effect', 'An assignment through the parameter changes the original immediately. Use this mode only when that change is intended.']
  ], 'Doubling a reference parameter for a label also doubles the caller’s Row. Using a local calculation avoids disturbing the loop counter.',
  'With X = 5, CALL Adjust(X, X) uses BYREF Current and BYVAL Start. It adds 3 to Current then displays Start. Give both the displayed value and final X. Could the first argument be 5?',
  'Start captured 5 and displays 5. Current writes 8 into X. A literal such as 5 cannot supply caller storage for BYREF.'),

  'program-booking-function-return': e('Functions, RETURN and OUTPUT', [
    ['Function', 'Use a function to calculate a result for an expression. Its header declares the return type with RETURNS.'],
    ['RETURN', 'End the call and supply a value of that type. OUTPUT displays data and cannot replace this operation.']
  ], 'Charge(3) returns 37.5, which the caller can assign to Total. Returning that amount alone displays nothing.',
  'Define a REAL function that returns half of a REAL width. Use the result to store a radius for width 15.0. How many values are displayed?',
  'FUNCTION Half(Width : REAL) RETURNS REAL\n    RETURN Width / 2\nENDFUNCTION\nRadius ← Half(15.0)\nRadius stores 7.5. There are no displayed values.'),

  'program-booking-function-interface': e('Implementing a function interface', [
    ['Contract', 'Match the specified name, parameter order, argument types and returned type. Declare working variables inside the function.'],
    ['Result', 'Initialise a result for empty input. For a whole-input calculation, return only after all positions have been examined.']
  ], 'CountKept("abAab", \'a\') skips two lowercase a characters, keeping b, A, b. It returns 3. A question counting matches instead would give 2.',
  'Write a function CountSpaces(Text : STRING) returning an INTEGER. Count every space, including leading spaces. Give the results for "" and " A B".',
  'FUNCTION CountSpaces(Text : STRING) RETURNS INTEGER\n    DECLARE I, N : INTEGER\n    N ← 0\n    FOR I ← 1 TO LENGTH(Text)\n        IF MID(Text, I, 1) = " " THEN\n            N ← N + 1\n        ENDIF\n    NEXT I\n    RETURN N\nENDFUNCTION\nThe results are 0 and 2.'),

  'program-booking-return-paths': e('Early return and unsuccessful searches', [
    ['On success', 'A function can return as soon as the required answer is certain. Later statements in that call are skipped.'],
    ['On failure', 'Return a valid failure value after every permitted candidate has failed. Cover all execution paths.']
  ], 'An empty position at index 2 lets the search return 2 immediately. A full register requires a separate failure result.',
  'A Boolean function must report whether any entry of global A[1:4] is negative. A learner returns FALSE at the first non-negative value. Give a counterexample and write a corrected function.',
  'For 3, −1, 0, 2 the first test misses −1.\nFUNCTION HasNegative() RETURNS BOOLEAN\n    DECLARE I : INTEGER\n    FOR I ← 1 TO 4\n        IF A[I] < 0 THEN\n            RETURN TRUE\n        ENDIF\n    NEXT I\n    RETURN FALSE\nENDFUNCTION'),

  'program-booking-repeated-decisions': e('Removing repeated decisions', [
    ['Check equivalence', 'Combine tests only if the condition has the same value at both points and moving the actions is safe.'],
    ['Preserve effects', 'Keep the required order of all messages and updates. Verify the boundary as well as cases on both sides.']
  ], 'One Seats >= 3 test can control both the count update and the group message because neither changes Seats. Preserve their order.',
  'A program tests Stock > 0 and subtracts 1 when true. It then tests Stock > 0 again before displaying "Still available". Can the two branches be merged? Give evidence.',
  'No. Starting at 1, the first branch reduces Stock to 0. The second test is now false. A merged branch would display an incorrect message.'),

  'program-booking-invariant': e('Moving a fixed calculation outside a loop', [
    ['Identify', 'A calculation is invariant if its inputs stay fixed and repeating it has no required side effect.'],
    ['Improve', 'Calculate once and reuse the result. Keep per-item inputs, changes and required repeated outputs inside the loop.']
  ], 'For three identical receipts, 3 * 12.50 can be evaluated once. The amount 37.5 must still be printed three times.',
  'A display refreshes 20 times. Each frame reads a new angle and multiplies it by Width / 2. Width is fixed. Which work can move out, and how many divisions are saved?',
  'Store Radius ← Width / 2 before the loop. Read the angle and calculate the product inside. One division replaces 20, saving 19.'),

  'program-booking-shared-traversal': e('Combining array traversals', [
    ['Share a pass', 'Independent calculations over the same range can use one traversal. Initialise each result before the loop.'],
    ['Measure', 'Count reads or iterations for the same input. A calculation needing the final result of the first pass may still require a second pass.']
  ], 'Loading each of five requests once gives both total 13 and group count 3. Separate passes would read ten elements.',
  'For 12 readings, calculate the total, count the zeros and later list every reading above the final mean. Which calculations can share the first pass? Explain why a running mean is unsafe.',
  'Accumulate the sum and zero count together in 12 reads. Determine the final mean after the pass, then compare the stored readings with that mean. A later reading can change an earlier decision.'),

  'program-booking-complete-design': e('Designing a modular solution', [
    ['Separate jobs', 'Identify the inputs, validity decision, updates to shared totals and final report. Give each operation one clear responsibility.'],
    ['Connect', 'Return a Boolean for a test. Pass accepted data to a procedure that updates the correct caller variables.']
  ], 'With attempts 0, 3, 7, 2, 4 only 3, 2 and 4 reach the update. Their total is 9 and two meet the group threshold.',
  'A judge needs the total of five valid scores from 0 to 10 and the number equal to 10. Propose a function and a procedure. State what each receives and changes.',
  'ValidScore receives one score and returns whether it lies in 0 to 10 inclusive. RecordScore receives a valid score by value and updates Total and Tens by reference. Only a 10 increases Tens.'),

  'program-booking-complete-control': e('Validation inside a counted loop', [
    ['Outer loop', 'Count the accepted items required by the task. Initialise totals before this loop.'],
    ['Inner loop', 'Repeat input until one item is valid. Update the results once after validation and before the next outer iteration.']
  ], 'Attempts 0, 1, 7, 6, 3 fill three slots with 1, 6 and 3. Rejected attempts consume input but no slot.',
  'Collect exactly two even integers in 2 to 8 inclusive. Write the loops to total them. Which values are read for 1, 4, 10, 5, 8, 2?',
  'Total ← 0\nFOR I ← 1 TO 2\n    REPEAT\n        INPUT N\n    UNTIL (N >= 2) AND (N <= 8) AND (N MOD 2 = 0)\n    Total ← Total + N\nNEXT I\nThe first five values are read. Total is 12 and the final 2 remains unread.'),

  'program-booking-complete-interfaces': e('Combining functions and procedures', [
    ['Decision', 'Use the function result directly as a Boolean expression. Keep repeated inputs inside validation and any fixed target outside.'],
    ['Update', 'Call the procedure only on valid input. Pass values to read and references to change, matching the declared order.']
  ], 'ValidSeats returns a Boolean. RecordBooking receives the accepted quantity by value and updates the caller’s Total and Groups by reference.',
  'A program uses Valid(N) and CALL Save(N, Sum, Count). After inputs −1 then 5, Valid returns FALSE then TRUE. Save adds 5 to Sum and 1 to Count, but only Count changes in the caller. Diagnose the interface and write the corrected procedure header.',
  'Sum was passed by value, so its copy changed. Both running results need reference parameters.\nPROCEDURE Save(BYVAL N : INTEGER, BYREF Sum : INTEGER, BYREF Count : INTEGER)')
};
