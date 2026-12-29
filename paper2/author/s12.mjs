import {entry as e} from './entry.mjs';

export default {
  'develop-booking-requirement': e('The program development life cycle', [
    ['Analysis', 'Agree the problem, inputs, outputs, constraints and measurable requirements with users.'],
    ['Design and coding', 'Plan data, algorithms and interfaces. Implement the design in a programming language.'],
    ['Testing and maintenance', 'Compare behaviour with requirements. After delivery, correct or improve the system and retest affected features.']
  ], 'The agreed range includes 6. A test that rejects 6 gives evidence of a defect in the implementation or its design.',
  'A cafe wants a receipt to include a service fee exactly once. State a design decision, a test with numbers and a possible change after delivery.',
  'Add the fee after totalling all items. For two items at 3 each and a fee of 1, expect 7. After delivery, a revised charging rule may require updates to the calculation and tests.'),

  'develop-waterfall': e('Waterfall and stable requirements', [
    ['Approach', 'Complete and review a stage before moving to the next. Its agreed outputs guide later work.'],
    ['Strength', 'A stable specification supports planned milestones, documentation and review of progress.'],
    ['Risk', 'Late changes can invalidate approved design, implementation and tests, requiring substantial rework.']
  ], 'Discovering the discount during final testing means revisiting the price rule, calculation and expected receipts.',
  'A report layout must match an approved form for the next five years. The client requires written sign-off at each stage. Justify waterfall and identify a risk if a mandatory field is added late.',
  'Fixed fields allow a design to be approved before coding, matching the sign-off process. A late field could require a new layout, changed data capture and revised comparison tests.'),

  'develop-iterations': e('Iterative development and feedback', [
    ['Cycle', 'Build and test a working version. Review it with users, choose improvements and repeat development.'],
    ['Benefit', 'Users can try early versions and uncover unclear requirements before the whole product is finished.'],
    ['Cost', 'Repeated changes require time, scope control and retesting of existing behaviour.']
  ], 'A revised rejection message can be released for review while ordinary valid bookings still follow the same tested path.',
  'A map app already gives correct routes, but users struggle to find the start control. Plan one iteration, including feedback evidence and a check for an existing feature.',
  'Observe where users hesitate. Revise the start control and try the task with users again, measuring successful starts. Repeat a known route and compare the directions with the previous correct result.'),

  'develop-rad-choice': e('Rapid application development (RAD)', [
    ['Approach', 'Build a working prototype quickly, often with reusable components or development tools. Refine it through frequent user feedback.'],
    ['Suitable project', 'Choose RAD when users are available, the interface is uncertain and rapid trials can clarify the workflow.'],
    ['Limitations', 'Limited user access delays decisions. A rushed prototype may need further engineering, testing and documentation.']
  ], 'Staff can try a booking prototype early and specify which steps need changing before the team commits to the final interface.',
  'A school wants a kiosk demonstration in ten days. Pupils can try it daily and standard screen components exist. Justify RAD, then explain what changes if pupils become unavailable.',
  'Reusable controls allow a quick prototype and daily trials reveal navigation problems. Without pupils, the team loses prompt evidence that each revision meets user needs.'),

  'develop-module-responsibilities': e('Structure charts and decomposition', [
    ['Purpose', 'Show a hierarchy of modules, their responsibilities and the data passed between them. Smaller tasks can be developed separately.'],
    ['Calls', 'Place a controlling module above its submodules. A connection identifies a call relationship. Use a flowchart for individual decisions and execution paths.']
  ], 'The controller calls ReadBooking, CalculateCharge and DisplayCharge. A direct line from reader to display would assign the call to the wrong module.',
  'A weather report reads observations, calculates an average and publishes the result. Give the controller and its three direct children. Which module should call the publisher if only the controller coordinates work?',
  'WeatherReport controls ReadObservations, CalculateMean and PublishResult. The chart needs a call from WeatherReport to PublishResult because the controller coordinates the work.'),

  'develop-module-data': e('Parameters and data direction on charts', [
    ['Input to a module', 'Label data passed from caller to child. A value parameter gives the child a copy.'],
    ['Back to the caller', 'Show returned results or data written through reference parameters in the correct direction. Use them only after the call.']
  ], 'CalculateCharge receives 3 and 12.50 and returns 37.50 to the controller. The controller then passes the total to DisplayCharge.',
  'ReadRadius supplies Radius through a reference parameter. Area receives Radius and returns Result. Display receives Result. Identify each data direction relative to the controller.',
  'Radius travels from ReadRadius to the controller, then to Area. Result travels from Area to the controller, then to Display. The display module needs no radius.'),

  'develop-module-code': e('Structure chart to pseudocode', [
    ['Definitions', 'Give each module a matching header. Use a function for a returned result and a procedure for an action. Declare local working data.'],
    ['Controller', 'Call modules in dependency order. Supply matching arguments and use any function result. Include the call that starts the controller.']
  ], 'The controller stores the result of CalculateCharge before calling DisplayCharge. Three seats at 12.50 produce one displayed value of 37.50.',
  'The controller Run calls ReadSide(BYREF Side : REAL), obtains Square(Side) as a REAL and calls Show(Result). The children are already defined. Write Run and the starting call.',
  'PROCEDURE Run()\n    DECLARE Side, Result : REAL\n    CALL ReadSide(Side)\n    Result ← Square(Side)\n    CALL Show(Result)\nENDPROCEDURE\nCALL Run()'),

  'develop-module-control': e('Repetition and selection of module calls', [
    ['Repetition', 'Identify which calls belong inside the repeated block. A count of zero may skip them all.'],
    ['Selection', 'Identify the condition choosing a child. Execute only the required alternatives and continue with any shared steps.']
  ], 'For the member order, MemberCost returns 9.00. There is no call to StandardCost on that order.',
  'A controller calls Read once per record, then calls Flag if that record is faulty. It always calls Summary once after the loop. List the calls for four records with faults on 1 and 4. Repeat for no records.',
  'Read, Flag, Read, Read, Read, Flag, Summary. For no records only Summary runs. Flag belongs inside the conditional within the loop.'),

  'develop-state-events': e('State-transition diagrams and events', [
    ['State', 'Represent each distinct system state as a node. Begin in the specified initial state.'],
    ['Transition', 'Follow a directed transition for the current state and event. Keep the resulting state for the next event. A self-loop returns to the same state.']
  ], 'After a valid Submit and Pay the booking is Confirmed. A further Pay leaves this model in Confirmed.',
  'A lamp starts Off. Press switches between Off and On. Reset from either state leads to Off. Trace Press, Press, Reset, Press. Which transition is a self-loop?',
  'The successive states are On, Off, Off, On. Reset from Off returns to Off, so that transition is a self-loop.'),

  'develop-state-guards': e('Events, guard conditions and actions', [
    ['Event and guard', 'An event triggers a possible transition. Its guard must be true before that path is taken.'],
    ['Action', 'Label outputs or updates on the chosen transition. A self-loop can still perform an action. Follow the notation supplied.']
  ], 'In Uploading, complete with Valid FALSE enters Error. Retry returns to Uploading, where a valid completion can return to Ready.',
  'A turnstile starts Locked. A valid tap unlocks it, an invalid tap displays "Retry" and keeps it locked, and a push when unlocked locks it again. Give three transition rows, including guards and outputs. Assume no other messages.',
  'Locked | Tap [Valid] | no message | Unlocked\nLocked | Tap [NOT Valid] | Retry | Locked\nUnlocked | Push | no message | Locked'),

  'develop-error-types': e('Syntax, logic and runtime errors', [
    ['Syntax', 'A statement breaks a rule of the language. Translation reports the invalid structure.'],
    ['Logic', 'The program can run but its algorithm produces an incorrect result for some input.'],
    ['Runtime', 'An operation fails during execution, for example division by zero. Identify the triggering data.']
  ], 'An average calculation must guard the zero-booking case before dividing. Otherwise a run with no bookings can fail.',
  'Classify three faults in a percentage calculator. A closing bracket is missing. A valid expression divides by 10 instead of 100. Another expression divides by a variable that becomes zero. Give one correction each.',
  'Missing bracket is syntax, so supply it. Wrong divisor is logic, so use 100. Division by zero is a runtime error, so test the divisor before executing the division.'),

  'develop-error-location': e('Locating the cause of an error', [
    ['Trace', 'Compare the actual path and intermediate values with a correct manual solution. Find the earliest unexpected difference.'],
    ['Check reachability', 'Consider every possible value of the decision expression. A branch may be unreachable because earlier cases cover the entire range.']
  ], 'For non-negative Index, Index MOD 2 gives only 0 and 1. When both labels are present, OTHERWISE cannot run.',
  'A ticket machine charges 4 instead of 5 for age 16. Its rules charge 4 below 16 and 5 otherwise. The trace shows Age = 16, Age <= 16 TRUE, Fee = 4. Identify the first deviation and give two retests.',
  'The input is correct. The comparison includes age 16 incorrectly. Use Age < 16. Check that 15 costs 4 and 16 costs 5.'),

  'develop-error-retest': e('Correcting and retesting an algorithm', [
    ['Correct', 'Change the responsible statement while keeping the specified behaviour. For a risky operation check its precondition first.'],
    ['Retest', 'Repeat the failing case, then test nearby boundaries and unaffected paths. Compare each outcome with its expected result.']
  ], 'Changing the upper check to include 6 needs a successful retest at 6, continued rejection at 7 and an ordinary accepted input.',
  'A maximum search initialises Best to 0 and returns 0 for −7, −4. Give a correction for non-empty input, the retest result and a different regression case.',
  'Use the first actual element as Best and compare the rest. The retest returns −4. A positive increasing sequence such as 2, 5, 9 must still return 9.'),

  'develop-manual-review': e('Dry runs and walkthroughs', [
    ['Dry run', 'Execute the algorithm manually for chosen inputs. Record changed variables, decisions and outputs in a trace table.'],
    ['Walkthrough', 'The author guides reviewers through the logic. Participants question assumptions, identify faults and propose corrections.']
  ], 'A trace reveals when Total is cleared. A reviewer can ask whether the reset belongs before the loop so earlier bookings are retained.',
  'A loop should count two positive inputs, 3 and 4, but uses Count ← Count + Value. Starting at 0, give the dry-run values and one specific walkthrough question.',
  'Count becomes 3 and then 7. Ask whether each accepted input should contribute one occurrence or its numerical value. For a count, add 1.'),

  'develop-box-testing': e('Black-box and white-box testing', [
    ['Black-box', 'Choose cases and expected results from requirements, without needing the implementation. Include limits and invalid input.'],
    ['White-box', 'Inspect internal logic to exercise branches and paths. Executing both branches can still miss an incorrect boundary.']
  ], 'Requests 3 and 7 take both branches of Seats < 6, yet neither exposes the rejection of the valid value 6.',
  'A discount starts at 50. The implementation tests Amount > 50. Explain why tests at 20 and 80 can cover both branches yet miss the fault. Give a requirement-based test.',
  '20 takes the regular path and 80 the discount path. Both outcomes match the requirement. At exactly 50 a discount is expected, but the code omits it.'),

  'develop-integration-stubs': e('Integration testing and stubs', [
    ['Stub', 'Use a temporary routine with the required interface and controlled responses to test a caller before a dependency is ready.'],
    ['Integration', 'Connect the real modules. Verify argument order, values, returned results and behaviour on both success and failure.']
  ], 'An always-TRUE stub lets all four requests through. The real validator rejects 0 and 7 and accepts 3 and 6.',
  'A delivery caller adds a fee returned by a missing function. The stub always returns 2. The real rule is 2 locally and 5 elsewhere. Give an integration test with an order of 10 that the stub cannot establish.',
  'Pass a non-local address and an order of 10 to the integrated system. Expect 15. The fixed stub yields 12 and cannot demonstrate correct address handling.'),

  'develop-alpha-beta': e('Alpha and beta testing', [
    ['Alpha', 'Use a controlled development environment so testers and developers can reproduce failures and inspect them closely.'],
    ['Beta', 'Give a trial version to selected users in their own environments. Collect evidence from varied equipment, data and workflows.']
  ], 'A clipped confirmation on a user’s display can emerge in beta. Record the screen settings to reproduce it under controlled conditions.',
  'A team needs repeatable timing results on known hardware and feedback on school printers at several sites. Allocate the two tasks and justify each decision.',
  'Use alpha for timings because the hardware can be held constant. Use beta for printing because users can expose differences between their real printers and drivers.'),

  'develop-acceptance': e('Acceptance testing against agreed criteria', [
    ['Authority', 'The customer or user representatives assess the completed system against agreed requirements.'],
    ['Evidence', 'Compare actual results with specific acceptance criteria. Record unmet criteria for correction and retesting before sign-off.']
  ], 'Rejecting the agreed maximum of six seats is an acceptance failure even after the earlier testing stages have finished.',
  'A contract requires every receipt to show the order ID and total. Earlier trials found no crashes. Two receipts show the total only. Decide whether this criterion is met and specify a retest.',
  'It fails because the required ID is missing. Repeat those purchases after correction and compare both ID and total with their saved order records.'),

  'develop-test-strategy': e('A testing strategy', [
    ['Scope', 'Identify the requirements, risks, components and interfaces to cover. Prioritise failures with serious consequences.'],
    ['Approach', 'Choose test stages, techniques, environments, data and responsible testers. Specify when substitutes are needed.'],
    ['Decision', 'Define expected evidence and completion criteria. Record defects, retest fixes and repeat important existing cases.']
  ], 'A booking strategy tests charges, input restrictions and availability responses separately and together before seeking customer acceptance.',
  'A library app has a search screen and a loan update that can lose records. Propose a priority, two test stages and one measurable completion criterion.',
  'Prioritise the loan update because losing records affects later loans. Test its rules separately, then integrate it with storage. Require every accepted loan to survive reopening and every rejected loan to leave the stored record unchanged.'),

  'develop-test-record': e('Test plans, actual results and retests', [
    ['Plan', 'Record a case ID, purpose, setup, input or steps and expected result derived from the specification before running the test.'],
    ['Execute', 'Record the observed result and decide pass or fail by comparison. Leave these entries pending until execution.'],
    ['Retest', 'Keep the original evidence. Record the corrected version and new result separately.']
  ], 'The scale can supply 26 g even though the packing rule permits only 5 to 25 g. The test plan must expect rejection before the run.',
  'A pass is valid for 1 to 7 days. Build a test record for 7. The first run rejects it and a corrected version accepts it. State whether the expected result changes.',
  'T1 | maximum valid duration | 7 days | expect acceptance\nVersion 1 rejects, so fail. Version 2 accepts, so pass. The agreed requirement and expected result stay the same.'),

  'develop-test-data': e('Normal, abnormal, extreme and boundary data', [
    ['Normal', 'Use a typical valid value and state its expected effect.'],
    ['Abnormal', 'Use a value that violates the rule and check the required handling.'],
    ['Extreme', 'Exercise both the minimum and maximum permitted values.'],
    ['Boundary', 'Try values at and immediately around each limit, using the actual input precision.']
  ], 'For 1 to 6 inclusive, 3 is typical and 1 and 6 are extreme valid values. Neighbours 0 and 7 must be refused.',
  'A probe supplies temperatures to 0.1°C. Valid values run from −2.0 to 3.0 inclusive. Give one typical case and a set of boundary tests with expected outcomes.',
  '0.0 is typical and valid. Accept −2.0, −1.9, 2.9 and 3.0. Reject −2.1 and 3.1. The valid extremes are −2.0 and 3.0.'),

  'develop-test-sequences': e('Testing complete input sequences', [
    ['Distinct paths', 'Choose sequences that exercise different behaviours, such as zero iterations, one category only and mixed input.'],
    ['Termination', 'Include the required marker, calculate the complete expected output and state which inputs must remain unread.']
  ], 'A sequence starting with the stop marker 99 tests whether both counts stay at zero. A mixed sequence exercises both update paths.',
  'A program counts temperatures below zero until 100 is entered. Give three sequences that distinguish immediate termination, the treatment of 0 and repeated negative readings. State all expected counts.',
  '100 gives 0 with no data. 0, 100 gives 0 because zero is excluded. −2, −2, 100 gives 2 because both occurrences count.'),

  'develop-maintenance-need': e('Why maintenance is needed', [
    ['Trigger', 'After delivery, faults, a changed operating environment or new user needs can require amendments.'],
    ['Impact', 'Trace the change through the specification, design, interface, code, documentation and tests. Retest changed and unchanged behaviour.']
  ], 'A new limit of 8 must appear in both the prompt and validation rule. An old test expecting rejection at 7 now has an obsolete expectation.',
  'A school moves the daily cut-off from 15:00 to 16:00. Orders at the cut-off are allowed. Identify one changed expectation and two unchanged tests. What else should be revised?',
  '15:30 changes from rejected to accepted. 15:00 still succeeds and 16:01 still fails. Revise the published rule, prompt, time comparison, documentation and test plan.'),

  'develop-maintenance-types': e('Corrective, adaptive and perfective maintenance', [
    ['Corrective', 'Fix a fault so the original requirement is met.'],
    ['Adaptive', 'Adjust to an external change in the environment, equipment, interfaces or rules.'],
    ['Perfective', 'Improve performance, usability or features beyond requirements already satisfied.']
  ], 'A new printer library changes the required interface. Adapting the call keeps printing available in the changed environment.',
  'A school app uses a wrong fee from the original contract. The payment service later changes its format. Users also request an optional fee chart. Classify each change and explain why.',
  'Corrective restores the contracted fee. Adaptive handles the new service format. Perfective adds a useful chart beyond the existing requirements.'),

  'develop-amend-baseline': e('Analysing code before an amendment', [
    ['Baseline', 'Trace the existing inputs, decisions, changes and outputs. Record correct behaviour that must remain.'],
    ['Impact', 'Compare existing and revised requirements. Locate affected statements and design tests for both preserved and new results.']
  ], 'For 2, 3, 6 the original total must remain 11. The enhancement adds a second output of 2 group bookings.',
  'An existing program counts sales. It must also report their value. Use 5, 5, 8 as the three prices. Give the baseline, new expected output and a design change that preserves the original result.',
  'Keep the original count of 3. Add a total of 18. Initialise a separate variable before the loop and add each price to it, leaving the count update unchanged.'),

  'develop-amend-count': e('Adding a counter without losing existing results', [
    ['Placement', 'Initialise the new counter before repeated input. Test and update it within the loop. Output its final value afterwards.'],
    ['Overlap', 'Use independent tests if one input can belong to both categories. Verify exact thresholds and multiple matches.']
  ], 'A mark of at least 70 is both a pass and a merit. Separate IF statements let the same mark contribute to both counts.',
  'A store counts orders of at least 10 units. Add a count of orders of at least 20 while preserving the first. Write the two updates and trace 20, 9, 10, 22 from zero.',
  'IF Qty >= 10 THEN\n    Large ← Large + 1\nENDIF\nIF Qty >= 20 THEN\n    Bulk ← Bulk + 1\nENDIF\nLarge = 3 and Bulk = 2.'),

  'develop-amend-interface': e('Changing an interface and its callers', [
    ['Amend', 'Revise the header, body and every call site. Check argument order, types, passing modes and result use.'],
    ['Verify', 'Choose different argument values that expose reversed order or a hard-coded old limit. Test both the module and its caller.']
  ], 'When the limit rises to 8, a request for 7 must be accepted. A body still checking 6 would defeat the revised interface.',
  'Fee(Qty) formerly used a fixed unit price of 4. Change it to Fee(Qty, Price) with INTEGER quantity and REAL price. Write the new header, body and a call that detects an unchanged old rate.',
  'FUNCTION Fee(Qty : INTEGER, Price : REAL) RETURNS REAL\n    RETURN Qty * Price\nENDFUNCTION\nOUTPUT Fee(3, 2.50)\nExpect 7.50. The old rate would give 12.'),

  'develop-amend-record': e('Amending stored record formats', [
    ['Boundaries', 'A separator inside data can split a field incorrectly. A fixed-width length prefix tells the reader how many data characters to take.'],
    ['Compatibility', 'Agree the field order and encoding. Amend writer, reader, documentation and test records together.'],
    ['Check', 'Write and read back empty, maximum-length and separator-containing fields. Compare the recovered values with the originals.']
  ], '03A|B02xy decodes to A|B and xy because 03 makes the vertical bar part of the first three characters.',
  'Two new fields contain "00" and "|7". Use two decimal digits per length, with no separator between the encoded fields. Encode them and explain how to distinguish the first field from an empty one.',
  '020002|7. Read 02 then the two characters 00. Read 02 then |7. An empty first field would start with length 00 and consume no data characters.')
};
