import {entry as e} from './entry.mjs';

export default {
  'booking-number-types': e('INTEGER and REAL', [
    ['INTEGER', 'Use for whole values, including negative ones. Range rules still apply.'],
    ['REAL', 'Use when any permitted value may have a fractional part. Consider all possible inputs.']
  ], 'Seats is INTEGER because only whole seats can be booked. Equipment mass is REAL because another load may weigh 20.4 kg.',
  'A tank holds up to 500 litres. Readings are taken to the nearest 0.1 litre. Choose types for the level and number of readings. Is −1 a valid count?',
  'Use REAL for the level and INTEGER for the count. −1 is an integer but a count cannot be negative.'),

  'booking-text-types': e('CHAR and STRING', [
    ['CHAR', 'Store exactly one character, such as a category letter. Use single quotes for a literal.'],
    ['STRING', 'Store a sequence, possibly empty. Double quotes delimit the text. Leading zeros and spaces are significant.']
  ], 'The identifier "0072" needs STRING because converting it to the number 72 would discard its leading zeros.',
  'A parcel label includes a one-letter depot code and a four-digit route code. Write suitable literals for depot K and route 0020. Why can both be text?',
  'Use CHAR \'K\' and STRING "0020". The codes identify a destination. They need no arithmetic and all four digits must survive.'),

  'booking-boolean-state': e('BOOLEAN values and conditions', [
    ['Store a state', 'A BOOLEAN holds TRUE or FALSE. Quotes would create text.'],
    ['Use a state', 'A comparison produces a Boolean result. A Boolean variable can itself be the condition of an IF.']
  ], 'Confirmed changes from FALSE to TRUE when the booking is accepted. IF Confirmed THEN now selects the confirmation message.',
  'A locker opens only when the card is valid and the locker is free. Assign a Boolean CanOpen and evaluate it when Valid is TRUE and Free is FALSE.',
  'CanOpen ← Valid AND Free\nCanOpen is FALSE because both conditions must hold.'),

  'booking-calendar-date': e('DATE values and calendar checks', [
    ['Represent', 'Use dd/mm/yyyy for a DATE literal. The quoted version is a STRING. Verify that the calendar day exists.'],
    ['Inspect', 'DAY, MONTH and YEAR extract numeric parts. DAYINDEX gives a weekday index according to the specified convention.']
  ], '06/11/2027 means 6 November 2027. The same pattern cannot make 31 November a valid date.',
  'Issued and Visit are dates. MONTH(d) returns the month number of date d. YEAR(d) returns its year. A pass applies only to the same calendar month as Issued. Write a condition for Visit. Explain why comparing month numbers alone fails.',
  '(MONTH(Visit) = MONTH(Issued)) AND (YEAR(Visit) = YEAR(Issued))\nMarch 2027 and March 2028 both have month number 3.'),

  'booking-declare-and-update': e('Declaration, initialisation and update', [
    ['Declare', 'Choose a meaningful name and type. Give a value before reading it.'],
    ['Update', 'Evaluate the right side using current values. Only the target receives the result.']
  ], 'Seats ← Seats + 1 reads the previous seat count before storing the new count. Display it with a separate OUTPUT.',
  'Declare two INTEGER variables. Set Score to 9, save its value in Best, then subtract 2 from Score. Give both final values.',
  'DECLARE Score, Best : INTEGER\nScore ← 9\nBest ← Score\nScore ← Score - 2\nScore is 7. Best is 9.'),

  'booking-working-and-saved-data': e('Single values, arrays and files', [
    ['Working data', 'A scalar stores one value. An array holds several elements of one type for indexed access during a run.'],
    ['Persistent data', 'Write data to a file on secondary storage so another run can load it.']
  ], 'The array gives access to Mina, Jo and Sam during registration. Saving the names in a file makes tomorrow’s list available.',
  'A music player must show the current track number, select the next song by position and reopen the playlist next week. Choose storage for each job.',
  'Use an INTEGER for the current number, an array of STRING for titles by position and a file containing the ordered titles for reopening.'),

  'booking-record-definition': e('Defining a record type', [
    ['TYPE … ENDTYPE', 'Group related fields under one type name. Declare each field with its own name and appropriate type.'],
    ['Instance', 'Declare a variable of the new type to hold one actual record.']
  ], 'A booking can keep a STRING name, INTEGER seat count, BOOLEAN payment status and REAL price together.',
  'Define a type for one probe with a text ID, a fractional temperature and a working flag. Declare a probe called Roof.',
  'TYPE Probe\n    DECLARE ID : STRING\n    DECLARE Temp : REAL\n    DECLARE Working : BOOLEAN\nENDTYPE\nDECLARE Roof : Probe'),

  'booking-record-fields': e('Reading and changing record fields', [
    ['Access', 'Use the record variable, a dot and the field name. Each field keeps its declared type.'],
    ['Change', 'Assign to the required field only. Other fields retain their current values.']
  ], 'Booking.Seats ← Booking.Seats + 1 updates 3 to 4. Booking.Name still holds Mina.',
  'A Plant record has Height 9.5 and Watered FALSE. Read a new height into the field, then set Watered true only if it was already true or an input flag Rain is true. Trace 10.1 and FALSE.',
  'INPUT Plant.Height\nINPUT Rain\nPlant.Watered ← Plant.Watered OR Rain\nHeight becomes 10.1 and Watered remains FALSE.'),

  'booking-array-elements': e('Array indices and stored values', [
    ['Select', 'An index identifies one element. Evaluate the expression inside the brackets first.'],
    ['Replace', 'An assignment to A[I] changes the element at I. The index itself is unchanged.']
  ], 'With Index = 4, Request[Index - 1] reads position 3, which contains 5.',
  'A[0:3] contains 2, 0, 3, 1. Trace A[A[0]] ← A[3] + 4. Give the index changed and the final contents.',
  'A[0] is 2. The right side gives 1 + 4 = 5. Write 5 at index 2. The array becomes 2, 0, 5, 1.'),

  'booking-array-bounds': e('Inclusive array bounds', [
    ['Capacity', 'Include both end positions. The number of elements is upper bound − lower bound + 1.'],
    ['Access', 'Check both limits before looking up an element. An index is valid only within the declared range.']
  ], 'Names[3:5] has three elements. Names[6] lies outside the allocation even when its new value is valid text.',
  'Declare an array to store hourly REAL readings for hours 6 through 18. How many entries? Give the first invalid index above the range.',
  'DECLARE Reading : ARRAY[6:18] OF REAL\n18 − 6 + 1 = 13 entries. Index 19 is too high.'),

  'booking-one-dimensional-choice': e('One-dimensional arrays and lookups', [
    ['Choose one index', 'Use a 1D array when one position identifies an item of the common element type.'],
    ['Retain detail', 'A running total loses individual values. Use indexed storage if later access to an earlier item matters.']
  ], 'Total = 20 cannot recover request 3. Request[3] still supplies the original value 5.',
  'A keypad generates digits 0 to 9. A different note name is assigned to each digit. Declare a lookup table and display the note for digit D. Explain your lower bound.',
  'DECLARE Note : ARRAY[0:9] OF STRING\nOUTPUT Note[D]\nAfter the table is filled, digit 0 can index its own entry directly.'),

  'booking-array-traversal': e('Forward and reverse traversal', [
    ['Forward', 'Start at the lower bound. Use the loop counter as an index and stop after the upper bound.'],
    ['Reverse', 'Start at the upper bound and use STEP -1. Reading in reverse leaves the stored order intact.']
  ], 'Indices 5 down to 1 display 1, 3, 5, 3, 8. There is no attempt to read index 0.',
  'A route stores junctions in J[4:8]. The traveller is already at J[8]. Write a loop to display the remaining junctions on the return journey, including J[4].',
  'FOR I ← 7 TO 4 STEP -1\n    OUTPUT J[I]\nNEXT I\nThe visited indices are 7, 6, 5 and 4.'),

  'booking-count-matches': e('Counting matches in an array', [
    ['Position or value', 'I describes the position. A[I] supplies its data. MOD tests the remainder of the chosen quantity.'],
    ['Count once', 'Start at zero and add 1 once per element that satisfies the whole condition. Group alternatives with brackets.']
  ], 'At index 3 the value 5 qualifies by value, but the index is odd. A rule requiring an even position excludes it.',
  'Scores[1:5] holds 6, 3, 8, 2, 5. Count even scores at odd positions. Write the condition and list the matching indices.',
  '(I MOD 2 = 1) AND (Scores[I] MOD 2 = 0)\nIndices 1 and 3 qualify. The count is 2.'),

  'booking-find-extremes': e('Finding a maximum or minimum', [
    ['Initialise', 'For a non-empty array use the first actual value. Handle an empty range separately.'],
    ['Compare', 'Inspect every remaining item. Update the best value and its index together. Strict comparison keeps the first tie.']
  ], 'For A[1:4] holding −4, −8, −2, −6, start Best at index 1. A[0] does not exist. A maximum value of 0 would exceed every reading. The real maximum is A[3] = −2.',
  'Times[2:5] contains 7, 4, 4, 8. Write the loop to find the index of the first fastest time. Explain what changes with <=.',
  'Fastest ← 2\nFOR I ← 3 TO 5\n    IF Times[I] < Times[Fastest] THEN\n        Fastest ← I\n    ENDIF\nNEXT I\nThe result is 3. With <= the later tie gives 4.'),

  'booking-two-dimensional-choice': e('Two-dimensional arrays', [
    ['Coordinates', 'Use two indices when both a row and a column are needed. Keep their order consistent.'],
    ['Capacity', 'Check each dimension against its own bounds. Multiply the numbers of rows and columns.']
  ], 'For ARRAY[0:2, 0:3], [2, 3] is valid but [3, 2] exceeds the row limit.',
  'A pool records lanes 1 to 6 at hours 8 to 11. Declare a Boolean array with lanes first. Mark lane 4 occupied at 10. How many slots are there?',
  'DECLARE Busy : ARRAY[1:6, 8:11] OF BOOLEAN\nBusy[4, 10] ← TRUE\n6 × 4 = 24 slots.'),

  'booking-nested-traversal': e('Nested loops through a grid', [
    ['Outer loop', 'Fix one coordinate for the duration of the inner loop.'],
    ['Inner loop', 'Visit the full range of the other coordinate for each outer value. Restart at its lower bound each time.']
  ], 'For the second row, the column loop starts at 1 again. Adding 3, 0 and 5 gives a row total of 8.',
  'Grid[1:2, 1:3] must be printed down each column before moving right. Give the two loops and the first four coordinate pairs.',
  'FOR C ← 1 TO 3\n    FOR R ← 1 TO 2\n        OUTPUT Grid[R, C]\n    NEXT R\nNEXT C\n(1,1), (2,1), (1,2), (2,2)'),

  'booking-grid-totals-and-conditions': e('Row totals and whole-grid totals', [
    ['Scope', 'Reset a row total once per row. Reset a grand total once before both loops. Exchange row and column roles for column totals.'],
    ['Row condition', 'Combine the relevant tests, then count a qualifying row once even if several cells match.']
  ], 'A row containing Art twice still fails the odd-row rule if its row index is 4.',
  'Rows are [2, 2], [2, 0], [1, 1]. Count rows containing 2 and also sum every cell. Give the two results and where to initialise the counters.',
  '2 rows qualify and the grand total is 8. Initialise both counters before traversing the grid. Reset the match flag for each row.'),

  'booking-linear-search-method': e('Linear search and first matches', [
    ['Search', 'Compare elements in order until a match or the end. Unsorted data is allowed.'],
    ['Report', 'Return the requested item or position. State what an unsuccessful search returns.']
  ], 'In 8, 3, 5, 3, 1 indexed from 1, the first 3 is at 2. The later duplicate need never be examined.',
  'Keys[5:8] contains "P", "R", "P", "Q". A search must return the last occurrence of "P". Choose a direction that can stop early. List the comparisons and result.',
  'Search backwards from 8. Compare "Q" and then "P". Return index 7 after two comparisons.'),

  'booking-linear-search-code': e('Writing a bounded linear search', [
    ['Guard', 'Start at the first valid index. Use a result outside the bounds to mean missing. Test the index before reading an element.'],
    ['Stop', 'Advance on failure. On success record the position and stop. In a function RETURN sends the result to the caller.']
  ], 'After a miss at position 5, Index becomes 6. The next loop test stops the search before Values[6] can be read.',
  'In A[0:3] a programmer uses result 0 for absence. Explain the ambiguity and write a loop to store the first index of Key or −1.',
  '0 is a valid position.\nI ← 0\nResult ← -1\nWHILE (I <= 3) AND (Result = -1)\n    IF A[I] = Key THEN\n        Result ← I\n    ELSE\n        I ← I + 1\n    ENDIF\nENDWHILE'),

  'booking-bubble-pass': e('One bubble sort pass', [
    ['Compare neighbours', 'For ascending order, exchange adjacent items if the left value is larger. Save one value temporarily before overwriting it.'],
    ['Complete a pass', 'Move one position at a time. After a left-to-right pass, a largest remaining value is at the right end.']
  ], 'One pass over 8, 3, 5, 1 leaves 3, 5, 1, 8. The last item is settled, but 5 still precedes 1.',
  'Sort 2, 6, 1, 4 into descending order. Show the array after each comparison of the first left-to-right pass. Which item is now settled?',
  '6, 2, 1, 4\n6, 2, 1, 4\n6, 2, 4, 1\nSwap when the left neighbour is smaller. The minimum 1 is settled.'),

  'booking-bubble-complete': e('Bubble sort bounds and early exit', [
    ['Shorten the pass', 'For each completed left-to-right pass exclude the settled last element from the next pass.'],
    ['Detect completion', 'Reset the swap flag before each pass. Stop if a complete pass makes no exchanges or fewer than two items remain.']
  ], 'For 1, 3, 5, 8 all three comparisons succeed without a swap, so one pass suffices.',
  'Sort 1, 3, 2, 4, 5 into ascending order using shrinking passes and a swap flag. Give comparisons and swaps per pass. Why is the first comparison alone inconclusive?',
  'Pass 1 makes 4 comparisons and 1 swap. Pass 2 makes 3 comparisons and 0 swaps, then stops. The first ordered pair hides the inversion 3, 2.'),

  'booking-sort-paired-rows': e('Keeping paired data together when sorting', [
    ['Compare by key', 'Read the sort field of adjacent rows. Use the comparison direction specified by the task.'],
    ['Swap entire rows', 'Move every associated field with its key. Use a temporary value for each field and update the swap flag.']
  ], 'Sorting (40, 7) and (10, 3) by their first fields must move 3 with 10. Otherwise the reading belongs to the wrong ID.',
  'A table lists (bib, time) as (7, 12), (3, 11), (5, 11). Sort fastest first using strict comparisons. Which column controls swaps? Explain the order of the tie.',
  'Compare column 2. Exchange both columns when the left time is greater. The result is (3, 11), (5, 11), (7, 12). Equal times do not swap, keeping bib 3 first.'),

  'booking-file-persistence': e('Why use a text file?', [
    ['Save', 'A file preserves data on secondary storage after the program ends. Write the required lines and close the file.'],
    ['Recover', 'A later run opens the file for reading and uses the saved values in the expected order.']
  ], 'A registration program saves Mina today. Tomorrow it can read the stored line even though today’s variables have gone.',
  'A robot must resume a route after a restart. It can reload the route itself. What extra value should it save after each move, and why?',
  'Save the index of the next move in a file. Reloading that index lets the robot continue at the correct instruction instead of repeating the route.'),

  'booking-file-write-and-append': e('WRITE and APPEND modes', [
    ['WRITE', 'Open a fresh output file. Existing contents are lost on opening for WRITE.'],
    ['APPEND', 'Keep the existing lines and add new lines at the end. Use WRITEFILE and CLOSEFILE in either mode.']
  ], 'Appending Sam to a register containing Mina and Jo leaves three lines in that order.',
  'Each evening save one total in a running history and put that same total alone in a display file. Write the two file operations, including open and close.',
  'OPENFILE "History.txt" FOR APPEND\nWRITEFILE "History.txt", Total\nCLOSEFILE "History.txt"\nOPENFILE "Display.txt" FOR WRITE\nWRITEFILE "Display.txt", Total\nCLOSEFILE "Display.txt"'),

  'booking-file-read-eof': e('Reading lines until EOF', [
    ['Guard each read', 'Open FOR READ. WHILE NOT EOF(filename) allows a read only when another line exists.'],
    ['Blank lines', 'A blank line is data of length zero. EOF means there is no next line. Close the file after the loop.']
  ], 'Ada, a blank line and Bo require three reads. The next EOF test prevents a fourth read.',
  'Log.txt is open for reading. It contains a blank line, "A", a single space and "B". Count only non-empty lines. Give the loop and the count.',
  'Count ← 0\nWHILE NOT EOF("Log.txt")\n    READFILE "Log.txt", Line\n    IF Line <> "" THEN\n        Count ← Count + 1\n    ENDIF\nENDWHILE\nCLOSEFILE "Log.txt"\nThe count is 3, including the space.'),

  'booking-file-round-trip': e('Verifying saved data', [
    ['Save and reload', 'Close after writing. Reopen for reading from the beginning. Check each recovered line against the expected contents.'],
    ['Diagnose', 'Check the opening mode, sequence of writes and read loop. A correct count alone cannot verify order or content.']
  ], 'Reopening for WRITE removes the old names before saving the new one. A correct read loop then recovers only one line.',
  'A save test expects Red, Blue, Green. Reload gives Red, Green, Blue. Which checks pass and which fail? Give an extra test for accidental APPEND.',
  'The line count and names pass. The order fails at lines 2 and 3. Save the same list twice and expect exactly three lines after replacement.'),

  'booking-file-transform': e('Reading records and writing a new format', [
    ['Read a record', 'Identify the order and number of fields. Check for more data before each complete record and handle incomplete input if allowed.'],
    ['Build a line', 'Place fields in the required order with an unambiguous separator. Write once per accepted record.'],
    ['Finish', 'Keep any end marker distinct from data. Close both files and report the required count.']
  ], 'Six input lines form two three-field records. One line per record produces Mina|Art|A3 and Jo|Music|B2.',
  'Each record uses a name line followed by a room line. Input lines are Jo, B, Kai, A, Lin, B. Write only B records as room/name. Give the output lines and count. What if the last room is missing?',
  'B/Jo\nB/Lin\nCount = 2. If the last room is missing, detect EOF after Lin and report an incomplete record without writing it.'),

  'booking-adt-contract': e('Abstract data types', [
    ['Data', 'An abstract data type (ADT) defines a collection of data and the operations permitted on it.'],
    ['Behaviour', 'State what each operation does and which item it affects. The same values can behave differently under different removal rules.']
  ], 'After adding A, B and C, a latest-first rule removes C. An earliest-first rule removes A.',
  'A bag of letter tiles allows duplicate letters. Specify the data and two operations, including what a failed removal should do.',
  'Keep a collection of letters with repeated values allowed. Add inserts one copy. Remove deletes one copy of the requested letter if present, otherwise reports failure and leaves the bag unchanged.'),

  'booking-adt-representation': e('ADT behaviour and array implementation', [
    ['Logical contents', 'The ADT defines accessible members and legal operations.'],
    ['Physical storage', 'Array cells hold values. Pointers, links or counts identify active cells and their logical order. Old bytes may remain in unused cells.']
  ], 'If only cells 0 and 1 are active, the three old labels in cells 2 to 4 are outside the collection.',
  'A stack uses array cells 1 to 5 containing R, S, T, U, V. Top is the last occupied index and equals 2. Give the next removal and explain why a scan for non-empty cells fails.',
  'The next removal returns S. Only cells 1 and 2 are active. Non-empty cells 3 to 5 contain old data.'),

  'booking-stack-behaviour': e('Stack operations and LIFO', [
    ['Push and pop', 'Push adds an item at the top. Pop removes and returns the top item. The last item added leaves first.'],
    ['Justify', 'Use a stack when the most recent unfinished or reversible action must be handled next.']
  ], 'Undo removes the latest action first. After pushing A, B, C, popping C and pushing D, the next pop returns D.',
  'A reader opens pages 4, 6 and 9. Each new page pushes the old page onto a Back stack. The reader goes Back, opens page 8 and goes Back twice. Which pages appear on the last two presses?',
  'The first Back returns to 6, leaving 4. Opening 8 pushes 6. The last two presses display 6 and then 4.'),

  'booking-stack-array': e('An array-backed stack and Top', [
    ['Top marks last item', 'When space exists, advance Top then store. On a valid pop, read the current top before reducing Top.'],
    ['Top marks next free', 'Store then advance on push. Decrease before reading on pop. Check which convention the task gives.']
  ], 'With indices 0 to 4 and Top marking the last item, pushing C above index 1 stores C at 2. Popping it restores Top to 1.',
  'A stack uses cells 1 to 4. Top marks the next free cell and equals 3. Push P then Q. Give both write indices, the final Top and the next pop result.',
  'Write P at 3 and Q at 4. Top becomes 5, signalling full. Decrease Top to 4 before popping Q.'),

  'booking-queue-behaviour': e('Queue operations and FIFO', [
    ['Enqueue and dequeue', 'Add at the rear and remove from the front. The earliest remaining arrival leaves first.'],
    ['Justify', 'Choose a queue when waiting items must retain their arrival order.']
  ], 'After A leaves and D joins, B is still at the front ahead of C and D.',
  'Requests 5, 9 and 2 arrive in that order. Serve one. Request 5 is resubmitted as a new job. Give the remaining service order and explain why job number cannot decide it.',
  '9, 2, 5. The resubmission joins at the rear. FIFO depends on arrival time, regardless of the numerical labels.'),

  'booking-queue-circular-array': e('Circular queues and wrap-around', [
    ['Pointers', 'Front marks the next removal. Check whether Rear marks the last item or the next free position.'],
    ['Wrap', 'After the upper bound, continue at the lower bound. Count prevents overwriting active data and distinguishes full from empty.']
  ], 'With Rear at the last active index 4 in a 0 to 4 queue, a new item can occupy index 0 while the item at 4 stays ahead.',
  'A circular queue uses indices 1 to 4. Front is 3, Rear is the next free index 1 and Count is 2. Enqueue X, then dequeue once. Give both accessed cells and the final pointers and count.',
  'Store X in 1 and move Rear to 2. Remove the item at 3 and move Front to 4. Count returns to 2. The active positions are 4 then 1.'),

  'booking-queue-lifecycle': e('Queue edits and failed operations', [
    ['Edit', 'If editing is permitted, locate the active item and change its data without changing its place in the queue.'],
    ['Failure', 'Refuse an insertion when full or a removal when empty. Keep all pointers, data and counts consistent.']
  ], 'Correcting the front item at 4 leaves the queue order unchanged. Only dequeue moves Front to 0.',
  'A full three-cell queue contains M, N, P in order. Enqueue R, correct N to Q, then dequeue. Describe every outcome and state the number of spaces left.',
  'R is refused because the queue is full. Q replaces N in place. Dequeue returns M, leaving Q, P and one space.'),

  'booking-linked-nodes': e('Linked list nodes and traversal', [
    ['Structure', 'A node contains data and a link to the next node. The head identifies the first node. A null link marks the end.'],
    ['Traversal', 'Begin at the head and follow each link. Check for null before accessing the next node.']
  ], 'Head = 3 and links through 0 and 2 give the order Welcome, Workshop, Questions even though the indices are not consecutive.',
  'Head = 2. Cells 1, 2, 3, 4 contain D, B, C, A. Their next links are 0, 4, 0, 1 respectively. Null is 0. List the active values and identify the unreachable cell.',
  'Visit indices 2, 4, 1 and stop at 0. The active values are B, A, D. Cell 3 is unreachable.'),

  'booking-linked-middle-operations': e('Editing, inserting and deleting linked nodes', [
    ['Insert', 'Store the new value and connect its link to the old successor. Then point the predecessor at the new node.'],
    ['Edit or delete', 'Edit data in place if order is unaffected. To delete, bypass the node using its saved successor and release the removed slot.']
  ], 'To insert 1 between 0 and 2, set Next[1] to 2 before setting Next[0] to 1.',
  'A list visits cells 5, 2, 7. Remove 2 and then insert a newly allocated node 4 after 5. Which links change at each stage?',
  'First set Next[5] to Next[2], which is 7, and release 2. Then set Next[4] to 7 and Next[5] to 4. The order is 5, 4, 7.'),

  'booking-linked-ends': e('Head, tail and empty-list cases', [
    ['First node', 'For a new first item, link it to the old head and update Head. To remove the first item, move Head to its successor.'],
    ['Last node', 'The final link is null. Removing the only item leaves Head null. Update a separate tail pointer if used.']
  ], 'Removing the sole item at 2 sets Head to −1. A further removal must stop before reading an invalid index.',
  'Null is 0. Head stores the index of the first active node. Tail stores the index of the last active node. A list has Head = Tail = 3. Append node 6, then remove the first node. Give Head, Tail and the last link after each operation.',
  'Append sets Next[3] to 6 and Next[6] to 0. Head = 3, Tail = 6. Removal advances Head to 6. Both pointers are now 6 and Next[6] remains 0.'),

  'booking-implementation-guards': e('Overflow, underflow and safe updates', [
    ['Before insertion', 'Check space using the stated capacity and pointer convention. A full structure cannot accept another item.'],
    ['Before removal', 'Check for an empty structure before dereferencing a pointer or changing the count.']
  ], 'With Top = −1 marking an empty stack, pop must report underflow and leave Top at −1.',
  'A queue has capacity 2 and count 1. Try to add twice, then remove three times. Give the count after each attempt and identify failures.',
  'Counts are 2, 2, 1, 0, 0. The second addition fails because the queue is full. The final removal fails because it is empty.'),

  'booking-linked-free-list': e('Active and free lists in one array', [
    ['Allocate', 'Take the first free node. Save its old link to advance FreeHead before using that link in the active chain.'],
    ['Release', 'Unlink the deleted node from the active list. Point it at the old FreeHead and make it the new FreeHead.']
  ], 'Releasing 1 first links active node 0 to 2. Next[1] then becomes 4 and FreeHead becomes 1.',
  'Active indices are 2, 4. Free indices are 1, 3. Null is −1. Allocate the first free node at the front of the active list, then delete 4. Give both chains after each operation.',
  'After allocation, active is 1, 2, 4 and free is 3. After deletion, active is 1, 2 and free is 4, 3. Next[2] and Next[3] are −1.'),

  'booking-combine-indexed': e('Arrays of records and grids', [
    ['Array of records', 'Index the required record, then select its named field. A common record type can contain fields of different types.'],
    ['Two-dimensional array', 'Use two indices when two coordinates identify one value of a common type.']
  ], 'Bookings[2].Paid ← TRUE changes only Jo’s payment field. Mina is in a different record.',
  'A league keeps a name and captain for each team. Each pair of teams has a match score. Give expressions for team 3’s captain and the score for home team 3 against away team 5. Justify the different structures.',
  'Teams[3].Captain selects a field of one team record. Score[3, 5] needs two team indices to locate the result.'),

  'booking-combine-access-rules': e('Choosing an ADT by access order', [
    ['Stack or queue', 'Use LIFO for the latest item first. Use FIFO for arrival order. Track the output of each removal when transferring items.'],
    ['Linked list', 'Use explicit links for a sequence that needs insertions and removals between known neighbours without shifting later values.']
  ], 'Popping A, B, C from a stack with C on top supplies C, B, A to the queue. The queue preserves that arrival order.',
  'A theatre serves callers in turn, undoes the latest stage edit and inserts a scene between two known scenes. Select and justify one ADT per task.',
  'A queue serves the earliest caller first. A stack reverses the most recent edit first. A linked list inserts the scene by changing the neighbouring links.'),

  'booking-complete-outcome': e('Consistent updates across structures', [
    ['Decide', 'Check the requested position and availability. Apply the specified rule for a conflict.'],
    ['Undo', 'Save enough previous data to restore every affected structure and its ordering. Restore the latest change first.']
  ], 'Undoing Jo’s waiting entry leaves Mina’s seat occupied. Undoing Mina’s earlier assignment releases it.',
  'A desk seats A and has B then C waiting. A cancels and B is immediately promoted. What information must one undo retain, and what is the exact restored state?',
  'Retain the previous seat holder A, the promoted person B and B’s original position at the front. Restore A to the seat and B before C in the queue.')
};
