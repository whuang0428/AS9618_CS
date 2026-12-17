import {entry as e} from './entry.mjs';

export default {
  's9-u01': e('Algorithms and abstraction', [
    ['Algorithm', 'A sequence of defined steps solves a problem. Each action must be clear enough to follow.'],
    ['Abstraction', 'Keep essential features and remove irrelevant detail so the important decisions are easier to see.'],
    ['Purpose', 'Test each detail by asking whether changing it could affect the required result.']
  ], 'To calculate the bill, read the quantity, multiply by 25.00 and display the result. The poster colour cannot change the bill.',
  'A pool displays the number of free lockers. It knows the total lockers, the number in use and each locker colour. Give the steps and justify one omission.',
  'Read the total and the number in use. Subtract the number in use from the total. Display the difference. Colour cannot change how many lockers are free.'),

  's9-u02': e('Building an abstract model', [
    ['Represent', 'Choose entities and the minimum facts needed about each. Include a rule linking the facts to the decision.'],
    ['Check', 'Give a case the model accepts and one it rejects. State any assumption that limits its use.']
  ], 'Store the performance ID and free places. For C, a request for four fits the five free places. The model cannot allocate a particular seat.',
  'A lift has a 500 kg limit. Its current load is 420 kg. Model the decision for groups of 80 kg and 81 kg arriving separately. State one limitation.',
  'Store Limit, Load and GroupMass. Allow entry if Load + GroupMass ≤ Limit. The 80 kg group fits exactly, the 81 kg group exceeds the limit. This assumes there is enough floor space.'),

  's9-u03': e('Identifier tables and data types', [
    ['Identifier', 'Give each data item a meaningful name. Use the same spelling throughout the algorithm.'],
    ['Type', 'Choose INTEGER for whole counts, REAL for fractional amounts, STRING for text and BOOLEAN for a truth value.'],
    ['Purpose', 'Describe what the value represents, including units. A declaration alone supplies no starting value.']
  ], 'Total is a REAL that stores the amount due for the current order. A buyer’s payment may be different.',
  'Give two identifier-table rows for a race timer. It records elapsed seconds to one decimal place and whether the runner has finished. Supply suitable starting values.',
  'ElapsedTime | REAL | seconds since the start | 0.0\nFinished | BOOLEAN | whether the runner has crossed the finish line | FALSE'),

  's9-u04': e('Input, assignment and output', [
    ['INPUT', 'Read the next value into the named variable.'],
    ['Assignment', 'Evaluate the right side using current values, then store the result on the left. Later changes do not recalculate it.'],
    ['OUTPUT', 'Display only the requested values, in the required order.']
  ], 'Change ← Paid − Cost stores 25.00 when Paid is 100.00 and Cost is 75.00. OUTPUT Change displays it.',
  'Dry-run these statements with input 8. Give both displayed values and explain the first.\nINPUT Stock\nSaved ← Stock\nStock ← Stock - 3\nOUTPUT Saved, Stock',
  '8 and 5. Saved receives a copy of 8. The subtraction writes only to Stock.'),

  's9-u05': e('Structured English to pseudocode', [
    ['Read the brief', 'List the data to read, the calculations in dependency order and the required outputs.'],
    ['Translate', 'Declare the variables. Use INPUT for supplied values, ← for storage and OUTPUT for results.'],
    ['Check meaning', 'Quote literal text. Leave an identifier unquoted to display its value.']
  ], 'After INPUT BuyerName and INPUT Quantity, write Total ← Quantity * 25.00, then OUTPUT BuyerName, Total.',
  'Read the distance on an odometer before and after a trip. Display “Trip km” and the distance travelled. Write the pseudocode for readings that can contain fractions.',
  'DECLARE Before, After, Distance : REAL\nINPUT Before\nINPUT After\nDistance ← After - Before\nOUTPUT "Trip km", Distance'),

  's9-u06': e('Selection with IF and ELSE', [
    ['Decision', 'A condition evaluates to TRUE or FALSE. Decide which branch includes an exact boundary.'],
    ['Branches', 'Run THEN when true and ELSE when false. Put actions needed on both paths after ENDIF.']
  ], 'Only a student receives the 10% reduction. For three tickets the two possible totals are 67.50 and 75.00. Both paths display one total.',
  'An alarm sounds when the level exceeds 8 metres. Otherwise display “Safe”. Write the selection for Level and give the outputs for 8.0 and 8.1. Use “Alarm” to sound the warning.',
  'IF Level > 8 THEN\n    OUTPUT "Alarm"\nELSE\n    OUTPUT "Safe"\nENDIF\n8.0 gives Safe. 8.1 gives Alarm.'),

  's9-u07': e('Flowchart symbols and labelled branches', [
    ['Start and stop', 'Use terminals. Arrows show the order to follow.'],
    ['Actions', 'Use a parallelogram for input or output and a rectangle for processing.'],
    ['Decision', 'Put a test in a diamond. Label both exits and trace each path through to its next action.']
  ], 'The diamond Height >= 120 sends 120 along Yes to Enter. The No branch displays Wait. Both paths reach End.',
  'A diagram tests Balance < Fare. Its Yes path deducts Fare, and its No path reports “Low funds”. Explain the fault using Balance = Fare = 3. Correct only the diamond.',
  '3 < 3 is false, so the diagram reports low funds even though the fare can be paid. Change the test to Balance >= Fare. Yes now deducts 3, leaving 0.'),

  's9-u08': e('AND, OR and NOT in compound conditions', [
    ['AND', 'Both tests must be true. Use it to require both a lower and an upper bound.'],
    ['OR', 'At least one test must be true. Either reason for rejection is enough.'],
    ['NOT', 'Reverse the truth of the expression in scope. Use brackets to show the intended grouping.']
  ], 'PaidTicket AND NOT Cancelled rejects an unpaid ticket even when it has not been cancelled.',
  'A pump runs when either sensor is dry, unless the tank is empty. Write the condition and show why DryA OR (DryB AND NOT Empty) can start the pump wrongly.',
  '(DryA OR DryB) AND NOT Empty. With DryA TRUE, DryB FALSE and Empty TRUE, the proposed expression is TRUE but the pump must stay off.'),

  's9-u09': e('Ordered decisions and updates', [
    ['Priority', 'Check a rule that blocks the entire action before doing any dependent work.'],
    ['State', 'Update stored quantities only on the paths that authorise a change. Trace equality and both sides of the boundary.']
  ], 'With 8 places, a request for 2 and a bill of 45.00, payment of 40.00 leaves 8 places. Exact payment leaves 6.',
  'A library card may be blocked. Otherwise it can borrow if Loans < 4. Give the order of decisions and the new count for a blocked card with 2 loans and an unblocked card with 3.',
  'Check Blocked first. If TRUE, refuse and keep 2. Otherwise check Loans < 4. Increase Loans only on success, so the second card reaches 4.'),

  's9-u10': e('FOR loops and running totals', [
    ['Choose FOR', 'Use a count-controlled loop when the required iterations are known. Both bounds are included for a unit step.'],
    ['Accumulate', 'Initialise once before the loop. Read and add each value inside. Display the final total after NEXT.']
  ], 'For 2, 1, 3, 2 the stored totals are 2, 3, 6, 8. Only 8 is displayed because OUTPUT follows NEXT.',
  'A runner wants the cumulative distance after every lap, starting at lap 2. Lap 1 was 400 m. Laps 2 to 4 add 390, 410 and 405 m. Write the loop and give its outputs.',
  'Total ← 400\nFOR Lap ← 2 TO 4\n    INPUT Distance\n    Total ← Total + Distance\n    OUTPUT Total\nNEXT Lap\n790, 1200, 1605'),

  's9-u11': e('Conditional accumulation', [
    ['Iteration', 'Read every required input, including values that do not qualify.'],
    ['Selection', 'Place the test inside the loop. Only the chosen branch changes the total.'],
    ['Count or sum', 'Add 1 to count a match. Add the value itself to total matching values.']
  ], 'All three entries 2, −1, 3 are read. Only 2 and 3 pass the positive test, so the final sum is 5.',
  'Four temperature changes are −3, 0, 2, −1. Count the drops and sum their sizes as positive numbers. Write the part of the loop that updates Drops and Lost, both initially zero.',
  'IF Change < 0 THEN\n    Drops ← Drops + 1\n    Lost ← Lost - Change\nENDIF\nDrops = 2 and Lost = 4.'),

  's9-u12': e('WHILE and sentinel values', [
    ['Pre-condition', 'Test before entering the body. An initially false condition means zero iterations.'],
    ['Sentinel', 'Read the first value before the test, process only data values and read the next value before retesting.']
  ], 'For 2, 1, 0 the last test is 0 > 0, which is FALSE. The sentinel is read but never added. The final sum is 3.',
  'A scanner counts each code until it reads "END". Show pseudocode that excludes the marker. How many reads and how many counted items occur for "END", "B4"?',
  'Count ← 0\nINPUT Code\nWHILE Code <> "END"\n    Count ← Count + 1\n    INPUT Code\nENDWHILE\nOne read, zero items. "B4" is left unread.'),

  's9-u13': e('REPEAT and the stopping condition', [
    ['Post-condition', 'The body runs at least once because the test follows it.'],
    ['UNTIL', 'Write the condition for stopping. When it is false, the loop makes another attempt.']
  ], 'REPEAT reads 0, −2 and then 3. UNTIL Quantity > 0 becomes true on the third test, so only 3 is accepted.',
  'A display requires an integer brightness from 0 to 9. Write an input loop and state which value remains unread for attempts 10, −1, 0, 6.',
  'REPEAT\n    INPUT Brightness\nUNTIL (Brightness >= 0) AND (Brightness <= 9)\n0 is accepted, so 6 remains unread.'),

  's9-u14': e('Translating between algorithm representations', [
    ['From structured English', 'Identify each action, test and repetition. Express them as pseudocode or as connected flowchart symbols.'],
    ['From a flowchart', 'Follow both exits of each decision. A path back to a test usually represents a loop.'],
    ['From pseudocode', 'Draw initialisation, test, body, update, return path and exit. Preserve when data is read and output.']
  ], 'FOR Index ← 1 TO 3 becomes an initial value of 1, a test Index <= 3 and an increment before returning to the test. At 4 the flow exits.',
  'A diagram reads N, then tests N > 1. Yes replaces N by N − 2 and returns to the test. No displays N and ends. Write its pseudocode and trace input 5.',
  'DECLARE N : INTEGER\nINPUT N\nWHILE N > 1\n    N ← N - 2\nENDWHILE\nOUTPUT N\nThe tests use 5, 3, 1. Only 1 is displayed.'),

  's9-u15': e('Two phases and changing sentinel rules', [
    ['Wait', 'Use a separate loop to discard inputs until the start marker arrives.'],
    ['Collect', 'Read a fresh value after the marker. Apply the collecting rule until its own stop condition is met.']
  ], 'For 99, −1, 8, 99 the first 99 is ignored. The −1 starts counting. Only 8 counts before the final 99 stops the loop.',
  'A logger ignores events before "ON", then counts every event except the closing "OFF". Trace "OFF", "ON", "ON", "A", "OFF", "B". What if "OFF" immediately follows the first "ON"?',
  'The second "ON" and "A" both count. The next "OFF" stops collection at 2. "B" is unread. An immediate stop gives 0.'),

  's9-u16': e('Decomposition into program modules', [
    ['Decompose', 'Break the problem into smaller tasks with clear responsibilities. Each task can be developed and tested separately.'],
    ['Connect', 'Name each module and identify the data it receives and supplies. A function returns a value. A procedure can perform an action.']
  ], 'CalculateCharge receives quantity, ticket price and student status. It returns the amount due for CompletePayment to compare with the payment.',
  'A rain gauge must collect readings, calculate the daily mean and issue a warning above a limit. Give three module names, their jobs and the information passed between them. Assume at least one reading.',
  'ReadRain collects the readings and supplies their total and count. MeanRain returns total divided by count. CheckWarning receives the mean and limit and displays a warning if the mean exceeds the limit.'),

  's9-u17': e('Stepwise refinement', [
    ['Start broad', 'State the task, then split each vague action into more detailed operations.'],
    ['Make it precise', 'Define initial values, repetition count or stop rule, conditions, updates and output position. Keep the requested response form.']
  ], 'Refine “total selected values” by setting the total to zero, reading four values, adding each value from 20 through 80 inclusive and displaying the total once.',
  'Refine “record the shortest time” for three positive race times. Use words. Avoid assuming any upper limit on a possible time.',
  'Read the first time and keep it as Shortest. Twice more, read a time and replace Shortest if the new time is smaller. After both comparisons display Shortest.'),

  's9-u18': e('Tracing a complete transaction', [
    ['Before processing', 'Check whether the request is possible. Only read additional data on a path that needs it.'],
    ['After processing', 'Trace every output and each changed value. Check that a failed request leaves protected data unchanged.']
  ], 'A request for 9 places when 8 remain is rejected before payment. A valid request with insufficient cash also leaves the 8 places available.',
  'A printer rejects pages above the remaining quota before asking whether colour is needed. Colour costs two credits per page, plain costs one. With quota 4 and 5 credits, trace a 5-page request, then a 3-page colour request. Only completed jobs consume resources.',
  'The first job is refused before reading colour. The second needs 6 credits and is refused after reading colour. Both quota and credits remain 4 and 5 respectively.'),

  's9-u19': e('Bands, whole units and calculation order', [
    ['Select a rate', 'Test the original measurement against the stated limits. Check which band includes equality.'],
    ['Calculate', 'Discard the fraction of a non-negative value with INT only when whole units are required. Apply the selected rate to the specified units.']
  ], 'Parking for 3.1 hours selects the higher rate of 3. Three complete hours cost 9. Taking whole hours first would wrongly charge 6.',
  'A workshop earns 3 credits per complete hour for sessions up to 4 hours and 5 per complete hour for longer sessions. The rate applies to the whole session. Calculate the credits for 4.0 and 4.1 hours and explain the difference.',
  '4.0 uses the lower rate, so 4 × 3 = 12. The original 4.1 exceeds 4, so its four complete hours earn 4 × 5 = 20.'),

  's9-u20': e('Designing and checking a new algorithm', [
    ['Model', 'Identify the inputs, persistent values, decisions and required results. Give types and purposes for stored items.'],
    ['Construct', 'Set initial values once, process each input under the stated rules and place outputs at the requested time.'],
    ['Verify', 'Trace success, failure and exact limits. Include a case in which no input qualifies.']
  ], 'The equipment stock and the success count survive between requests. A failed payment changes neither. After the three requests only one hire has succeeded.',
  'A lab starts with 7 sample tubes. For three requests, supply the full positive quantity if it fits, otherwise refuse it. Write pseudocode to output the number of refusals and remaining tubes. Trace 8, 4, 3.',
  'DECLARE I, Qty, LeftOver, Refused : INTEGER\nLeftOver ← 7\nRefused ← 0\nFOR I ← 1 TO 3\n    INPUT Qty\n    IF (Qty > 0) AND (Qty <= LeftOver) THEN\n        LeftOver ← LeftOver - Qty\n    ELSE\n        Refused ← Refused + 1\n    ENDIF\nNEXT I\nOUTPUT Refused, LeftOver\nThe stock after each request is 7, 3, 0. Output 1, 0.')
};
