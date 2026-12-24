/* Bounded teaching models: each trace describes only the rules displayed in its panel. */
const Section12Models = (() => {
  'use strict';
  const clone = value => JSON.parse(JSON.stringify(value));
  const shown = value => value === null ? 'Not set' : typeof value === 'boolean' ? String(value).toUpperCase() : typeof value === 'number' ? String(Number(value.toFixed(8))) : String(value);
  const number = (value, name, min, max, integer = true) => {
    if (!['string', 'number'].includes(typeof value) || String(value).trim() === '' || !Number.isFinite(Number(value)) || Number(value) < min || Number(value) > max || (integer && !Number.isInteger(Number(value)))) throw new RangeError(`${name}: enter ${integer ? 'a whole number' : 'a number'} from ${min} to ${max}.`);
    return Number(value);
  };
  const choose = (value, choices, name) => { if (!choices.includes(value)) throw new RangeError(`${name}: choose ${choices.join(' or ')}.`); return value; };
  const n = (name, label, value, min, max, step = 1, when) => ({ name, label, value, type: 'number', min, max, step, when });
  const s = (name, label, value, options, when) => ({ name, label, value, type: 'select', options, when });
  const t = (name, label, value, maxlength = 120) => ({ name, label, value, type: 'text', maxlength });
  const definitions = {
    lifecycle: { title: 'Follow a requirement into working software', note: 'One independent booking requests 1–6 seats. A user then asks for a larger limit. Compare when feedback arrives and which work must be revisited.', fields: [s('model', 'Development approach', 'Iterative', ['Waterfall', 'Iterative', 'RAD']), n('newLimit', 'Requested new upper limit (7–12)', 8, 7, 12)] },
    structure: { title: 'Follow a call, its data and its return', note: 'ReadBooking, CalculateCharge and DisplayCharge are children of BookingController. This example assumes validated input: Seats 1–6, Price 0–100. Repeated receipts do not create more bookings.', fields: [n('seats', 'Seats (1–6)', 3, 1, 6), n('price', 'Price per seat (0–100)', 12.5, 0, 100, 0.5), n('copies', 'Receipt copies (0–3)', 1, 0, 3)] },
    states: { title: 'Change a booking state with events', note: 'Each booking is independent. Available is a fixed per-request limit, not a shared stock counter. submit is allowed only for a whole-number Seats from 1 to Available. pay confirms a Pending booking; cancel returns Pending or Confirmed to Draft. Other events leave the state unchanged.', fields: [n('seats', 'Seats to request (−1–9)', 3, -1, 9), n('available', 'Available for this request (1–8)', 6, 1, 8), t('events', 'Events, separated by commas (1–8)', 'submit, pay, pay, cancel')] },
    debug: { title: 'Locate a fault, repair it, then run again', note: 'Choose one error. Observe the faulty version before revealing the repair. Syntax uses this pseudocode grammar: IF must end with THEN. Runtime division by zero stops the shown run. Logic uses the requirement 1 ≤ Seats ≤ Available.', fields: [s('kind', 'Error type', 'Logic', ['Syntax', 'Logic', 'Runtime']), n('seats', 'Seats (−1–9)', 6, -1, 9, 1, { kind: ['Syntax', 'Logic'] }), n('available', 'Available (1–8)', 6, 1, 8, 1, { kind: ['Syntax', 'Logic'] }), n('total', 'Total seats (0–60)', 0, 0, 60, 1, { kind: ['Runtime'] }), n('groups', 'Number of groups (0–10)', 0, 0, 10, 1, { kind: ['Runtime'] })] },
    testing: { title: 'Test a caller with a stub, then a real module', note: 'The caller prints Accepted or Rejected. The real ValidSeats function accepts integer requests from 1 to 6. Choose a constant TRUE or FALSE stub result to exercise a caller path. Neither constant validates the real rule.', fields: [s('implementation', 'ValidSeats implementation', 'Stub', ['Stub', 'Real module']), s('stubResult', 'Stub return value', 'TRUE', ['TRUE', 'FALSE'], { implementation: ['Stub'] }), s('view', 'Test design view', 'Black-box', ['Black-box', 'White-box']), t('requests', 'Test requests (1–8 integers, −1–9)', '0, 3, 6, 7')] },
    boundary: { title: 'Test both sides of each boundary', note: 'This rule accepts whole numbers in an inclusive interval. Change the limits and predict results before revealing the test log. Decimal and non-numeric validation are outside this model.', fields: [n('lower', 'Lowest accepted integer (0–19)', 1, 0, 19), n('upper', 'Highest accepted integer (1–20)', 6, 1, 20), n('probe', 'One extra integer to test (−1–21)', 3, -1, 21), s('implementation', 'Program condition', 'Faulty upper boundary', ['Faulty upper boundary', 'Correct inclusive rule'])] },
    maintenance: { title: 'Carry a changed requirement through the system', note: 'Version 1 accepts 1–6 seats. A larger event now allows 1–NewLimit. Keep the form, validation code and expected test results consistent. The test harness calls the validator directly; the final integration check also includes the form.', fields: [n('newLimit', 'New limit (7–12)', 8, 7, 12), n('seats', 'Request for the integration check (0–13)', 7, 0, 13), s('patch', 'Changes to apply', 'Form only', ['Form only', 'Form and code', 'Form, code and tests'])] }
  };
  function builder(key, inputs, nodes, code = []) {
    const run = { key, inputs: clone(inputs), nodes, code: typeof code === 'string' ? code.split('\n') : code, frames: [] };
    const state = { title: 'Ready to predict', explanation: 'No step has been revealed.', predict: 'What should happen first?', focus: '', flow: '', variables: {}, artifact: '', output: [], table: null, lines: [], code: run.code, complete: false };
    const add = patch => { Object.assign(state, clone(patch)); run.frames.push(clone(state)); };
    const finish = (patch = {}) => { add({ complete: true, predict: 'Change one input, prepare a new example and explain what you expect to change.', ...patch }); return run; };
    return { run, state, add, finish };
  }
  const list = (value, name, min, max) => {
    const parts = String(value).split(',').map(item => item.trim());
    if (!parts.length || parts.length > 8) throw new RangeError(`${name}: provide 1–8 comma-separated values.`);
    return parts.map(item => number(item, name, min, max));
  };
  const validSeats = (seats, limit = 6, lower = 1) => Number.isInteger(seats) && seats >= lower && seats <= limit;
  function bookingTransition(state, event, seats, available) {
    choose(state, ['Draft', 'Pending', 'Confirmed'], 'State'); choose(event, ['submit', 'pay', 'cancel'], 'Event');
    if (state === 'Draft' && event === 'submit') return { state: validSeats(seats, available) ? 'Pending' : 'Draft', reason: validSeats(seats, available) ? 'The guard is TRUE: the request can wait for payment.' : 'The guard is FALSE: reject the request and stay in Draft.', guard: validSeats(seats, available) };
    if (state === 'Pending' && event === 'pay') return { state: 'Confirmed', reason: 'Payment confirms this pending booking.', guard: null };
    if (state !== 'Draft' && event === 'cancel') return { state: 'Draft', reason: 'Cancellation returns this booking to Draft.', guard: null };
    return { state, reason: `There is no state-changing ${event} transition from ${state}. This model ignores the event.`, guard: null };
  }
  function prepare(key, raw = {}) {
    if (!Object.prototype.hasOwnProperty.call(definitions, key)) throw new RangeError('Unknown Section 12 activity.');
    const supplied = Object.fromEntries(definitions[key].fields.map(field => [field.name, raw[field.name] ?? field.value]));
    const i = {}, read = (name, min, max, integer = true) => i[name] = number(supplied[name], name, min, max, integer);
    const select = name => i[name] = choose(supplied[name], definitions[key].fields.find(field => field.name === name).options, name);
    if (key === 'lifecycle') {
      const model = select('model'), newLimit = read('newLimit', 7, 12);
      const q = builder(key, i, ['Analysis', 'Design', 'Coding', 'Testing', 'Maintenance']);
      q.add({ title: 'A user needs a booking form', explanation: 'The existing requirement accepts independent whole-number requests from 1 to 6 seats. First decide what evidence the developer needs.', predict: 'What must analysis make precise?', variables: { Approach: model, AgreedLimit: 6, ImplementedLimit: 'Not built' }, artifact: 'User brief: “Let me request seats and tell me whether the request is valid.”' });
      q.add({ title: 'Analysis produces a testable requirement', focus: 'Analysis', artifact: 'Requirement R1: accept integer Seats from 1 to 6 inclusive; otherwise display Rejected. Each request is independent.', explanation: '“Valid” now has an exact meaning. The examples 0, 1, 6 and 7 can check the requirement.', predict: 'Which design would meet R1?' });
      q.add({ title: 'Design divides the work', focus: 'Design', artifact: 'BookingController calls ReadBooking for input. It tests ValidSeats(Seats, Limit), then calls DisplayDecision with the Boolean result.', explanation: 'This list is execution order. The controller calls the modules; the child modules do not call one another.', predict: model === 'RAD' ? 'Can a clickable prototype already prove that validation works?' : 'What must the validation function return for 6?' });
      if (model === 'RAD') {
        q.add({ title: 'Build a prototype for user feedback', focus: 'Coding', variables: { Approach: model, AgreedLimit: 6, ImplementedLimit: 'Prototype only' }, artifact: 'Prototype form: [Seats] [Submit]. Clicking Submit displays a sample message; it does not yet run real validation.', explanation: 'This prototype helps the user judge the screen and workflow. Its sample response is not evidence that the rule works.', predict: 'The user requests a limit of ' + newLimit + '. Which artifact must change first?' });
        q.add({ title: 'Review the prototype with the user', focus: 'Analysis', variables: { Approach: model, AgreedLimit: newLimit, ImplementedLimit: 'Prototype only' }, artifact: `Feedback: allow ${newLimit} seats. Revised R1: accept 1–${newLimit} inclusive. Update the form label and the validation design.`, explanation: 'In this RAD example, users review prototypes frequently. The revised requirement still needs working code and tests.', predict: 'Which boundary tests should the final product pass?' });
      }
      const firstLimit = model === 'RAD' ? newLimit : 6;
      q.add({ title: 'Coding implements the agreed rule', focus: 'Coding', variables: { Approach: model, AgreedLimit: firstLimit, ImplementedLimit: firstLimit }, artifact: `ValidSeats(Seats, Limit) returns (Seats >= 1) AND (Seats <= Limit). The caller passes Limit = ${firstLimit}.`, explanation: 'A Boolean return value lets the caller select Accepted or Rejected. This is working validation, rather than a sample prototype response.', predict: `Predict the outputs for 0, 1, ${firstLimit} and ${firstLimit + 1}.` });
      q.add({ title: 'Testing compares expected and actual results', focus: 'Testing', table: { headers: ['Seats', 'Expected', 'Actual'], rows: [0, 1, firstLimit, firstLimit + 1].map(v => [v, validSeats(v, firstLimit) ? 'Accepted' : 'Rejected', validSeats(v, firstLimit) ? 'Accepted' : 'Rejected']) }, artifact: 'Boundary tests pass for the currently agreed requirement.', explanation: 'Passing tests supports this requirement for these cases. It does not prove the program contains no faults.', predict: model === 'RAD' ? 'What evidence supports release beyond the prototype?' : `What happens when the user now requests ${newLimit} seats?` });
      if (model !== 'RAD') {
        q.add({ title: model === 'Waterfall' ? 'A released version receives a change request' : 'Review an increment and choose the next improvement', focus: model === 'Waterfall' ? 'Maintenance' : 'Analysis', table: null, artifact: `New request: increase the allowed maximum from 6 to ${newLimit}. Existing code still rejects ${newLimit}.`, explanation: model === 'Waterfall' ? 'This example follows planned phases before release. The later change still needs analysis, design, implementation and testing; waterfall does not make later change impossible.' : 'This example delivers a small working increment, gathers feedback and then repeats the relevant activities for the next increment.', predict: 'Can changing only the form label implement the request?' });
        q.add({ title: 'Revisit the affected artifacts', focus: 'Design', variables: { Approach: model, AgreedLimit: newLimit, ImplementedLimit: 6 }, artifact: `Requirement and form: 1–${newLimit}. Validation design: upper limit ${newLimit}. New boundary tests: ${newLimit} must be accepted; ${newLimit + 1} must be rejected.`, explanation: 'The requirement, interface and test expectations change together. The running validator has not been updated yet.', predict: `What will the old code actually do with ${newLimit}?` });
        q.add({ title: 'Implement the change', focus: 'Coding', variables: { Approach: model, AgreedLimit: newLimit, ImplementedLimit: newLimit }, artifact: `The caller now passes Limit = ${newLimit}. ValidSeats still checks (Seats >= 1) AND (Seats <= Limit).`, explanation: 'Only the argument changes. Test the new limit and check that earlier valid bookings still pass.', predict: 'Should 0 still be rejected after this change?' });
        q.add({ title: 'Retest the changed and unchanged behaviour', focus: 'Testing', table: { headers: ['Seats', 'Expected', 'Actual'], rows: [0, 1, 6, newLimit, newLimit + 1].map(v => [v, validSeats(v, newLimit) ? 'Accepted' : 'Rejected', validSeats(v, newLimit) ? 'Accepted' : 'Rejected']) }, artifact: '0 remains invalid; 1 and 6 remain valid; the new upper boundary is included.', explanation: 'The new requirement intentionally changes the result for requests above 6. Unchanged behaviour must still work.', predict: 'Which artifacts would need attention if the rule changes again?' });
      }
      return q.finish({ title: 'Explain the development approach', explanation: model === 'Waterfall' ? 'This path used planned phases for the first release and a controlled change cycle afterwards.' : model === 'Iterative' ? 'This path used a working increment, feedback and another iteration.' : 'This path used a prototype for rapid user feedback, followed by real implementation and testing.', artifact: 'All three need clear requirements, a suitable design, working code and evidence from testing. Timing and organisation differ.' });
    }
    if (key === 'structure') {
      const seats = read('seats', 1, 6), price = read('price', 0, 100, false), copies = read('copies', 0, 3);
      const code = `PROCEDURE ReadBooking(BYREF Seats : INTEGER, BYREF Price : REAL)\n    INPUT Seats\n    INPUT Price\nENDPROCEDURE\nFUNCTION CalculateCharge(BYVAL Quantity : INTEGER, BYVAL PriceEach : REAL) RETURNS REAL\n    RETURN Quantity * PriceEach\nENDFUNCTION\nPROCEDURE DisplayCharge(BYVAL Amount : REAL)\n    OUTPUT Amount\nENDPROCEDURE\nPROCEDURE BookingController()\n    DECLARE Seats, Copy : INTEGER\n    DECLARE Price, Total : REAL\n    CALL ReadBooking(Seats, Price)\n    Total ← CalculateCharge(Seats, Price)\n    FOR Copy ← 1 TO ${copies}\n        CALL DisplayCharge(Total)\n    NEXT Copy\nENDPROCEDURE\nCALL BookingController()`;
      const q = builder(key, i, ['BookingController', 'ReadBooking', 'CalculateCharge', 'DisplayCharge'], code);
      const variables = { Seats: null, Price: null, Total: null, Copy: null };
      q.add({ title: 'The controller is ready to start', focus: 'BookingController', variables, explanation: 'Execution will begin with CALL BookingController() after the subprogram definitions. No module body has run yet. Seats and Price have not received input.', predict: 'Where does the final CALL transfer control?', artifact: `Prepared input: Seats = ${seats}; Price = ${price}. Receipt copies = ${copies}.` });
      q.add({ title: 'The controller begins', lines: [20, 11, 12, 13], explanation: 'The main call enters BookingController. Its declarations establish local storage without assigning starting values.', predict: 'Which child module receives control first?' });
      q.add({ title: 'Call ReadBooking', focus: 'ReadBooking', lines: [14, 1], flow: 'ReadBooking binds its reference parameters to Seats and Price in BookingController.', variables: { ...variables, 'ReadBooking.Seats (BYREF)': 'alias of caller Seats', 'ReadBooking.Price (BYREF)': 'alias of caller Price' }, explanation: 'ReadBooking has reference parameters with the same names as the caller’s variables. Each refers to the corresponding caller variable; a matching name alone would not create this link without BYREF.', predict: 'Which caller variable changes when INPUT Seats runs?' });
      variables.Seats = seats;
      q.add({ title: 'Input through a reference', lines: [2], variables: { ...variables, 'ReadBooking.Seats (BYREF)': seats, 'ReadBooking.Price (BYREF)': 'alias of caller Price' }, explanation: `INPUT Seats inside ReadBooking stores ${seats} in the controller’s Seats variable through the reference parameter.`, predict: 'Which caller variable receives the next input?' });
      variables.Price = price;
      q.add({ title: 'Read the price', lines: [3], variables: { ...variables, 'ReadBooking.Seats (BYREF)': seats, 'ReadBooking.Price (BYREF)': price }, explanation: `INPUT Price stores ${price} in the controller’s Price. The values remain when ReadBooking ends.`, predict: 'Where does control return?' });
      q.add({ title: 'Return to the controller', focus: 'BookingController', lines: [4], flow: 'ReadBooking ends. BookingController resumes after CALL.', variables, explanation: 'ENDPROCEDURE returns control. It does not return a function value; the two caller variables were updated through references.', predict: 'What values will CalculateCharge receive?' });
      q.add({ title: 'Call the function with copies', focus: 'CalculateCharge', lines: [15, 5], flow: `BookingController calls CalculateCharge with Quantity = ${seats} and PriceEach = ${price}.`, variables: { ...variables, 'local.Quantity': seats, 'local.PriceEach': price }, explanation: 'BYVAL gives the function local copies. Parameter position pairs Seats with Quantity and Price with PriceEach.', predict: 'What will the function return? Is Total assigned yet?' });
      const total = seats * price;
      q.add({ title: 'Return a value', lines: [6], flow: `The calling expression receives ${shown(total)} from CalculateCharge.`, variables: { ...variables, 'local.Quantity': seats, 'local.PriceEach': price, 'Returned value': total }, explanation: `RETURN evaluates ${seats} × ${price}. It sends the value ${shown(total)} to the calling expression. It does not display a receipt.`, predict: 'Which statement stores the returned value?' });
      variables.Total = total;
      q.add({ title: 'Store the function result', focus: 'BookingController', lines: [15], flow: `BookingController stores ${shown(total)} in Total.`, variables, explanation: 'The assignment stores the returned value in Total. Function-local names no longer exist.', predict: copies ? 'How many times will the receipt module be called?' : 'Will a FOR loop from 1 to 0 call the receipt module?' });
      for (let copy = 1; copy <= copies; copy++) {
        variables.Copy = copy;
        q.add({ title: `Receipt ${copy} of ${copies}`, focus: 'DisplayCharge', lines: [16, 17, 8], flow: `DisplayCharge receives Amount = ${shown(total)} from BookingController.`, variables: { ...variables, 'local.Amount': total }, explanation: 'The controller repeats this child-module call. It passes the same Total value each time; it does not calculate or book the seats again.', predict: 'What is displayed, and which variable remains unchanged?' });
        q.add({ title: 'Display this copy', lines: [9], output: [...q.state.output, shown(total)], explanation: `OUTPUT writes ${shown(total)}. DisplayCharge is a procedure, so it does not supply a returned value to an expression.`, predict: 'Does control return to the controller or to CalculateCharge?' });
        q.add({ title: 'Return after the receipt call', focus: 'BookingController', lines: [10, 18], flow: 'DisplayCharge returns control to the receipt loop in BookingController.', variables, explanation: 'Control returns to the statement after CALL, then NEXT advances the counter.', predict: copy < copies ? 'Which child module is called again?' : 'Has the final receipt been produced?' });
      }
      variables.Copy = copies + 1;
      return q.finish({ title: 'The controller finishes', focus: 'BookingController', lines: [19], variables, flow: 'BookingController returns after the last call.', artifact: 'Final recorded controller values. Its local variables end when it returns.', explanation: `${copies} receipt(s) were displayed. Seats was ${seats}, Price was ${price}, and Total was ${shown(total)}. ${copies === 0 ? 'The FOR loop made zero calls to DisplayCharge.' : 'The repeated calls changed neither Seats nor Total.'}` });
    }
    if (key === 'states') {
      const seats = read('seats', -1, 9), available = read('available', 1, 8);
      const events = String(supplied.events).split(',').map(value => value.trim().toLowerCase());
      if (!events.length || events.length > 8) throw new RangeError('Events: provide 1–8 events, separated by commas.');
      events.forEach(event => choose(event, ['submit', 'pay', 'cancel'], 'Event')); i.events = events.join(', ');
      const q = builder(key, i, ['Draft', 'Pending', 'Confirmed']); let state = 'Draft';
      q.add({ title: 'Start in Draft', focus: state, variables: { State: state, Seats: seats, Available: available }, artifact: 'State describes the booking now. An event is something that happens; a guard is a condition that must be true.', explanation: 'No event has occurred. “Pending” means a valid request is waiting for payment.', predict: `The first event is ${events[0]}. Will the state change?` });
      const rows = [];
      for (let index = 0; index < events.length; index++) {
        const event = events[index], before = state, transition = bookingTransition(state, event, seats, available); state = transition.state;
        rows.push([before, event, transition.guard === null ? 'No guard on this transition' : shown(transition.guard), state]);
        q.add({ title: `Event ${index + 1}: ${event}`, focus: state, variables: { State: state, Seats: seats, Available: available, 'Guard on submit from Draft': validSeats(seats, available) }, table: { headers: ['Before', 'Event', 'Guard', 'After'], rows }, explanation: transition.reason + (before === state ? ' The event occurred even though the state did not change.' : ''), predict: index + 1 < events.length ? `Next event: ${events[index + 1]}. Predict the next state from ${state}.` : 'Which events changed the state, and which produced a self-loop?' });
      }
      return q.finish({ title: 'Read the event history', explanation: `The final state is ${state}. Available stayed at ${available}: this model follows one independent request and does not manage a shared seat inventory.` });
    }
    if (key === 'debug') {
      const kind = select('kind');
      const seats = kind === 'Runtime' ? null : read('seats', -1, 9), available = kind === 'Runtime' ? null : read('available', 1, 8);
      const total = kind === 'Runtime' ? read('total', 0, 60) : null, groups = kind === 'Runtime' ? read('groups', 0, 10) : null;
      const selection = (operator, then = true) => `DECLARE Seats, Available : INTEGER\nINPUT Seats\nINPUT Available\nIF (Seats >= 1) AND (Seats ${operator} Available)${then ? ' THEN' : ''}\n    OUTPUT "Accepted"\nELSE\n    OUTPUT "Rejected"\nENDIF`;
      const faulty = kind === 'Runtime' ? 'DECLARE Total, Groups : INTEGER\nINPUT Total\nINPUT Groups\nOUTPUT Total / Groups' : selection(kind === 'Logic' ? '<' : '<=', kind !== 'Syntax');
      const fixed = kind === 'Runtime' ? 'DECLARE Total, Groups : INTEGER\nINPUT Total\nINPUT Groups\nIF Groups > 0 THEN\n    OUTPUT Total / Groups\nELSE\n    OUTPUT "No data"\nENDIF' : selection('<=');
      const expected = kind === 'Runtime' ? groups === 0 ? 'No data' : shown(total / groups) : validSeats(seats, available) ? 'Accepted' : 'Rejected';
      const variables = kind === 'Runtime' ? { Total: total, Groups: groups } : { Seats: seats, Available: available };
      const q = builder(key, i, ['Predict', 'Observe fault', 'Locate', 'Repair', 'Retest'], faulty);
      q.add({ title: 'Read the requirement before the result', focus: 'Predict', variables: { ...variables, Expected: expected, Version: 'Faulty' }, artifact: kind === 'Runtime' ? 'Report Total / Groups when Groups > 0; otherwise report No data. Inputs are non-negative integers. Total must be 0 when Groups is 0 in a real consistent dataset; this model also permits inconsistent input to check the guard.' : `Accept a whole-number request only when 1 ≤ Seats ≤ ${available}.`, explanation: 'Use the requirement to check Expected. Open the pseudocode below to predict what the program actually does.', predict: 'Does the program run to the end? If so, what does it output? If not, where does it fail?' });
      const actual = kind === 'Syntax' ? 'Syntax error: THEN missing; no statements execute' : kind === 'Runtime' ? groups === 0 ? 'Runtime error: division by zero; execution stops' : shown(total / groups) : seats >= 1 && seats < available ? 'Accepted' : 'Rejected';
      q.add({ title: 'Observe the faulty version', focus: 'Observe fault', lines: kind === 'Runtime' ? [4] : [4], variables: { ...variables, Expected: expected, Actual: actual, Version: 'Faulty' }, output: kind === 'Syntax' || (kind === 'Runtime' && groups === 0) ? [] : [actual], explanation: kind === 'Syntax' ? 'The missing THEN breaks the stated pseudocode grammar. The program cannot begin executing.' : kind === 'Runtime' && groups === 0 ? 'The statements are syntactically valid. Execution reaches division by zero and stops before OUTPUT can produce a value.' : actual === expected ? 'This input produces the expected output. One passing case does not show that the program is fault-free.' : 'The program runs to the end, but the actual result disagrees with the requirement.', predict: 'Which statement is responsible, and what minimal change addresses it?' });
      q.add({ title: 'Locate the cause', focus: 'Locate', artifact: kind === 'Syntax' ? 'Fault: line 4 needs THEN at the end of the IF header.' : kind === 'Logic' ? 'Fault: Seats < Available excludes the upper boundary. The requirement includes it.' : 'Fault: division is attempted without checking Groups. A zero divisor has no valid quotient.', explanation: kind === 'Logic' ? `At Seats = Available = ${available}, the faulty comparison is FALSE. Test the exact upper boundary to expose this fault.` : kind === 'Runtime' ? 'Set Groups to 0 to exercise the failure path. A non-zero Groups value may conceal the missing guard.' : 'A syntax checker can identify a grammar problem, but the programmer must make a valid correction.', predict: 'After the correction, what should this same input produce?' });
      q.add({ title: 'Reveal the repair', focus: 'Repair', code: fixed.split('\n'), lines: [4], variables: { ...variables, Expected: expected, Version: 'Fixed; not yet rerun' }, output: [], explanation: kind === 'Syntax' ? 'Add THEN. Do not change the required acceptance condition.' : kind === 'Logic' ? 'Replace < with <=. Preserve the lower-bound check.' : 'Check Groups > 0 before dividing; otherwise output No data.', artifact: 'The prepared pseudocode has changed. Open it to inspect the repair. The repaired version has not yet been rerun.', predict: 'Will the rerun now match the expected result?' });
      q.add({ title: 'Rerun the same input', focus: 'Retest', lines: kind === 'Runtime' ? [groups > 0 ? 5 : 7] : [validSeats(seats, available) ? 5 : 7], variables: { ...variables, Expected: expected, Actual: expected, Version: 'Fixed', Match: true }, output: [expected], artifact: 'Expected and actual now agree for this input.', explanation: 'Repeating the same input checks the correction. Other relevant inputs are still needed to test the program more widely.', predict: kind === 'Runtime' ? 'Which second test checks the other branch?' : 'Which tests check just below and just above each accepted boundary?' });
      return q.finish({ title: 'Choose another revealing input', lines: [], explanation: 'Syntax faults prevent this program from starting; runtime faults occur during an attempted execution; logic faults can finish with a wrong result. Inputs determine which runtime and logic faults become visible.' });
    }
    if (key === 'testing') {
      const implementation = select('implementation'), stubResult = select('stubResult') === 'TRUE', view = select('view'), requests = list(supplied.requests, 'Test requests', -1, 9); i.requests = requests.join(', ');
      const source = `FUNCTION ValidSeats(BYVAL Seats : INTEGER) RETURNS BOOLEAN\n    RETURN ${implementation === 'Stub' ? shown(stubResult) : '(Seats >= 1) AND (Seats <= 6)'}\nENDFUNCTION\nDECLARE Seats : INTEGER\nINPUT Seats\nIF ValidSeats(Seats) THEN\n    OUTPUT "Accepted"\nELSE\n    OUTPUT "Rejected"\nENDIF`;
      const q = builder(key, i, ['Requirement', 'Prepare', 'Execute', 'Compare'], view === 'White-box' ? source : []);
      const rows = [], seen = new Set(); let failures = 0;
      q.add({ title: 'Choose test cases before running', focus: 'Requirement', variables: { Implementation: implementation, 'Stub return': implementation === 'Stub' ? stubResult : 'Not used', View: view, TestsRun: 0, Failures: 0 }, artifact: view === 'Black-box' ? 'Interface: ValidSeats(INTEGER) RETURNS BOOLEAN. Required rule: accept 1–6 inclusive. Choose cases from this specification without reading the implementation.' : 'Inspect the caller’s IF. Choose cases to exercise its TRUE and FALSE outcomes. Statement and branch coverage refer to executed code, not proof of correctness.', explanation: implementation === 'Stub' ? `The selected substitute returns ${shown(stubResult)} for every test. It isolates the caller while the real function is unavailable.` : 'The selected function implements the stated rule. Each request runs independently.', predict: `The first input is ${requests[0]}. What does the requirement say?` });
      requests.forEach((seats, index) => {
        const expected = validSeats(seats) ? 'Accepted' : 'Rejected', accepted = implementation === 'Stub' ? stubResult : validSeats(seats), actual = accepted ? 'Accepted' : 'Rejected';
        q.add({ title: `Prepare test ${index + 1}`, focus: 'Prepare', lines: [], variables: { Implementation: implementation, View: view, Seats: seats, Expected: expected, TestsRun: index, Failures: failures }, table: { headers: ['Input', 'Expected', 'Actual', 'Result'], rows: [...rows, [seats, expected, 'Not run', 'Not checked']] }, explanation: 'Record the expected result from the requirement before executing the program.', predict: `Will the selected ${implementation.toLowerCase()} return TRUE or FALSE for ${seats}?` });
        seen.add(accepted); failures += actual === expected ? 0 : 1;
        rows.push([seats, expected, actual, actual === expected ? 'PASS' : 'FAIL']);
        q.add({ title: `Run and compare test ${index + 1}`, focus: 'Compare', lines: view === 'White-box' ? [2, 6, accepted ? 7 : 9] : [], variables: { Implementation: implementation, View: view, Seats: seats, Returned: accepted, Expected: expected, Actual: actual, TestsRun: index + 1, Failures: failures, 'Caller IF outcomes visited': `${seen.size} of 2` }, table: { headers: ['Input', 'Expected', 'Actual', 'Result'], rows }, output: [...q.state.output, `Test ${index + 1}: ${actual}`], explanation: actual === expected ? 'The observed output matches this test’s expected output.' : 'The observed output fails the real booking rule. A stub is a planned substitute, so this identifies a limitation of the substitute rather than a discovered fault in the unavailable real module.', predict: index + 1 < requests.length ? `Next input: ${requests[index + 1]}. Which outcome should it exercise?` : 'Did these tests exercise both caller branches? What can the evidence establish?' });
      });
      return q.finish({ title: 'Interpret the evidence', focus: 'Compare', lines: [], explanation: `${requests.length} tests ran; ${failures} failed against the real requirement. ${seen.size} of the caller’s 2 IF outcomes were visited. ${implementation === 'Stub' ? 'A constant stub checks only one caller path. Change its return value to check the other path; then replace the stub with the real module and rerun the tests.' : 'Passing these cases and visiting both branches still cannot prove that every possible fault is absent.'}`, artifact: view === 'Black-box' ? 'Black-box cases were selected from the input/output rule. The results can be checked without inspecting the implementation.' : 'White-box evidence: the caller’s TRUE/FALSE outcomes. This activity does not claim full path or condition coverage.' });
    }
    if (key === 'boundary') {
      const lower = read('lower', 0, 19), upper = read('upper', 1, 20), probe = read('probe', -1, 21), implementation = select('implementation');
      if (lower >= upper) throw new RangeError('The lower bound must be smaller than the upper bound.');
      const faulty = implementation === 'Faulty upper boundary';
      const q = builder(key, i, ['Rule', 'Select data', 'Execute', 'Compare'], `FUNCTION ValidSeats(BYVAL Seats : INTEGER) RETURNS BOOLEAN\n    RETURN (Seats >= ${lower}) AND (Seats ${faulty ? '<' : '<='} ${upper})\nENDFUNCTION`);
      const values = [...new Set([lower - 1, lower, lower + 1, upper - 1, upper, upper + 1, probe])], rows = []; let failures = 0;
      q.add({ title: 'Separate the rule from the implementation', focus: 'Rule', variables: { Lower: lower, Upper: upper }, artifact: `Specification: accept integer Seats from ${lower} to ${upper}, inclusive. Program condition: Seats >= ${lower} AND Seats ${faulty ? '<' : '<='} ${upper}.`, explanation: 'The specification decides the expected result. The actual result comes from the selected implementation.', predict: faulty ? 'Which value is most likely to expose a disagreement?' : 'How can you check that both endpoints are accepted?' });
      values.forEach((value, index) => {
        const expected = validSeats(value, upper, lower), actual = value >= lower && (faulty ? value < upper : value <= upper);
        const role = value < lower || value > upper ? 'Outside: invalid' : value === lower || value === upper ? 'Boundary: valid' : 'Inside: valid';
        q.add({ title: `Predict Seats = ${value}`, focus: 'Select data', lines: [], table: { headers: ['Seats', 'Data role', 'Expected', 'Actual', 'Result'], rows: [...rows, [value, role, expected ? 'TRUE' : 'FALSE', 'Not run', 'Not checked']] }, variables: { Lower: lower, Upper: upper, Seats: value }, explanation: `${value} is ${role.toLowerCase()}. Classify it using the requirement, then predict the program’s result.`, predict: `Will the shown condition return ${shown(expected)}?` });
        failures += expected === actual ? 0 : 1; rows.push([value, role, shown(expected), shown(actual), expected === actual ? 'PASS' : 'FAIL']);
        q.add({ title: `Reveal Seats = ${value}`, focus: 'Compare', lines: [2], variables: { Lower: lower, Upper: upper, Seats: value, Expected: expected, Actual: actual, Failures: failures }, table: { headers: ['Seats', 'Data role', 'Expected', 'Actual', 'Result'], rows }, explanation: expected === actual ? 'The implementation agrees with the requirement for this input.' : `The strict comparison excludes ${upper}, even though the requirement includes it.`, predict: index + 1 < values.length ? `Next input: ${values[index + 1]}. Predict its result.` : faulty ? 'Which single change would fix the boundary fault?' : 'Which input would fail if you replaced <= with < at the upper limit?' });
      });
      return q.finish({ title: 'Use the test log to justify a conclusion', lines: [], explanation: `${values.length} distinct values were tested; ${failures} failed. Adjacent limits can make boundary-neighbour values overlap, so duplicates are tested once. ${faulty ? `Replacing < ${upper} with <= ${upper} fixes the excluded upper endpoint in this model.` : 'Every tested value matched the inclusive rule.'}` });
    }
    if (key === 'maintenance') {
      const newLimit = read('newLimit', 7, 12), seats = read('seats', 0, 13), patch = select('patch');
      const codeChanged = patch !== 'Form only', testsChanged = patch === 'Form, code and tests';
      const code = limit => [`FUNCTION ValidSeats(BYVAL Seats : INTEGER) RETURNS BOOLEAN`, `    RETURN (Seats >= 1) AND (Seats <= ${limit})`, 'ENDFUNCTION'];
      const q = builder(key, i, ['Requirement', 'Form', 'Code', 'Tests', 'Integration'], code(6));
      const variables = { RequiredLimit: 6, FormLimit: 6, CodeLimit: 6, TestExpectedLimit: 6 };
      q.add({ title: 'Version 1 is consistent', focus: 'Requirement', variables, artifact: 'Requirement, form, code and tests all use the inclusive range 1–6.', explanation: 'The user now asks to support a larger event. This is a changed requirement, not evidence that version 1 broke its original rule.', predict: `If the new maximum is ${newLimit}, which artifacts must be reviewed?` });
      variables.RequiredLimit = newLimit;
      q.add({ title: 'Agree the new requirement', focus: 'Requirement', variables, artifact: `Version 2 must accept independent requests from 1 to ${newLimit}. Keep 0 invalid.`, explanation: 'The new requirement intentionally changes the expected outcome for some values that were previously invalid.', predict: 'Does changing the visible form also change the validator?' });
      variables.FormLimit = newLimit;
      q.add({ title: 'Update the form', focus: 'Form', variables, artifact: `Form label: Seats (1–${newLimit}). Form upper-limit check: ${newLimit}. Selected change set: ${patch}.`, explanation: `The form now allows up to ${newLimit}, but the validator still stops at 6. Predict what happens to the separate integration request for ${seats} seats.`, predict: 'What will the selected change set do to the code?' });
      if (codeChanged) variables.CodeLimit = newLimit;
      q.add({ title: codeChanged ? 'Update the validation code' : 'Leave the validation code unchanged', focus: 'Code', code: code(variables.CodeLimit), lines: [2], variables, artifact: `Code upper limit = ${variables.CodeLimit}; required upper limit = ${newLimit}.`, explanation: codeChanged ? 'The real validator now implements the new requirement.' : 'This incomplete change set leaves a mismatch between the form and the validator.', predict: 'Should a test for 7 still expect rejection under the new requirement?' });
      if (testsChanged) variables.TestExpectedLimit = newLimit;
      q.add({ title: testsChanged ? 'Update affected test expectations' : 'Keep the old test expectations', focus: 'Tests', lines: [], variables, artifact: testsChanged ? `Expected results now use 1–${newLimit}. Add the new upper boundary and its neighbour; retain 0, 1 and 6.` : 'Expected results still use 1–6. The test record has not caught up with the agreed requirement.', explanation: testsChanged ? 'The expected results come from the new requirement. Tests for unchanged behaviour remain useful.' : 'An old expected result can be wrong after an intentional requirement change. A green test log against a stale requirement is not enough.', predict: 'Will the actual results agree with these saved expected results?' });
      const rows = [], values = [...new Set([0, 1, 6, 7, newLimit, newLimit + 1])]; let failures = 0;
      for (const value of values) {
        const savedExpected = validSeats(value, variables.TestExpectedLimit), required = validSeats(value, newLimit), actual = validSeats(value, variables.CodeLimit);
        failures += savedExpected === actual ? 0 : 1;
        rows.push([value, shown(savedExpected), shown(actual), savedExpected === actual ? 'PASS' : 'FAIL', savedExpected === required ? 'Current' : 'STALE']);
        q.add({ title: `Run validator test: ${value}`, focus: 'Tests', lines: [2], variables: { ...variables, TestsRun: rows.length, Failures: failures }, table: { headers: ['Seats', 'Saved expected', 'Actual', 'Test result', 'Expectation'], rows }, explanation: savedExpected !== required ? `The saved expectation for ${value} contradicts the new requirement. Update it from the requirement, not simply to match the code.` : savedExpected === actual ? 'The current expected result matches the validator output.' : 'The expected result follows the new requirement, but the validator output does not.', predict: 'Do the test outcomes alone establish that all artifacts are consistent?' });
      }
      const formAllows = validSeats(seats, variables.FormLimit), validatorAllows = validSeats(seats, variables.CodeLimit), accepted = formAllows && validatorAllows, required = validSeats(seats, newLimit);
      return q.finish({ title: 'Check the integrated booking path', focus: 'Integration', lines: [], variables: { ...variables, TestsRun: rows.length, Failures: failures, Request: seats, 'Form permits': formAllows, 'Validator permits': formAllows ? validatorAllows : 'Not called', 'System accepts': accepted, 'New requirement expects': required, 'All artifacts aligned': codeChanged && testsChanged }, flow: `Request for ${seats}: the form returns ${shown(formAllows)}. ${formAllows ? 'Validator result: ' + shown(validatorAllows) + '.' : 'The validator is never called.'} The user sees ${accepted ? 'Accepted' : 'Rejected'}.`, explanation: `The request is ${accepted ? 'accepted' : 'rejected'}. ${accepted === required ? 'This case matches the new requirement.' : 'This case fails the new requirement.'} ${codeChanged && testsChanged ? 'Form, code and test expectations are aligned.' : 'The change remains incomplete: inspect the artifact limits, even if this particular request or saved test log passes.'}`, artifact: 'After changing a requirement: update affected artifacts, rerun relevant tests, and check the integrated user path.' });
    }
    throw new RangeError('The requested activity is not implemented.');
  }
  return { definitions, prepare, shown, validSeats, bookingTransition };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = Section12Models;
if (typeof window !== 'undefined') window.Section12Models = Section12Models;

;
/* Input edits invalidate the current trace. Every panel owns independent state. */
(() => {
  'use strict';
  const Models = window.Section12Models;
  if (!Models) return;
  const sessions = new WeakMap(), original = new WeakMap();
  const find = (lab, role) => lab.querySelector(`[data-s12-role="${role}"]`);
  const esc = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
  const read = lab => Object.fromEntries([...lab.querySelectorAll('[data-s12-input]')].map(input => [input.dataset.s12Input, input.value]));
  function tell(lab, message, error = false) { const status = find(lab, 'status'); status.textContent = message; status.dataset.error = String(error); }
  function controls(lab, session) {
    lab.querySelector('[data-s12-action="back"]').disabled = !session || session.pending || session.index === 0;
    lab.querySelector('[data-s12-action="next"]').disabled = !session || session.pending || session.index === session.run.frames.length - 1;
  }
  function fields(lab) {
    const values = read(lab);
    Models.definitions[lab.dataset.s12Lab].fields.forEach(field => {
      const wrapper = lab.querySelector(`[data-s12-field="${field.name}"]`);
      if (wrapper) wrapper.hidden = Boolean(field.when && Object.entries(field.when).some(([name, options]) => !options.includes(values[name])));
    });
  }
  function stateTable(run, frame) {
    const events = ['submit', 'pay', 'cancel'];
    const last = frame.table?.rows.at(-1);
    const {seats, available} = run.inputs;
    const rows = run.nodes.map(before => {
      const cells = events.map(event => {
        const result = Models.bookingTransition(before, event, seats, available);
        const current = before === last?.[0] && event === last[1];
        const guard = result.guard === null ? '' : `<small>Guard ${Models.shown(result.guard)}</small>`;
        return `<td${current ? ' class="s12-transition-taken"' : ''}>${esc(result.state)}${guard}${current ? '<small>Last event</small>' : ''}</td>`;
      }).join('');
      const here = before === frame.focus ? '<small>Current state</small>' : '';
      return `<tr><th scope="row">${esc(before)}${here}</th>${cells}</tr>`;
    }).join('');
    return `<table class="s12-transition-matrix"><caption>Next state for ${seats} requested, ${available} available</caption><thead><tr><th scope="col">Current state</th>${events.map(event => `<th scope="col">${event}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>`;
  }
  function stateDiagram(run, frame) {
    const last = frame.table?.rows.at(-1);
    // Each transition has the same trigger and destination in both layouts.
    const edges = [
      ['Draft', ['submit'], 'Pending', 'submit [Valid]', ['M180 150H365',272,138], ['M126 85H279',202,73]],
      ['Pending', ['pay'], 'Confirmed', 'pay', ['M485 150H670',577,138], ['M315 157V195',342,181]],
      ['Pending', ['cancel'], 'Draft', 'cancel', ['M425 210V233Q425 246 412 246H169Q156 246 156 233V198',290,236], ['M279 139H126',202,158]],
      ['Confirmed', ['cancel'], 'Draft', 'cancel', ['M730 210V271Q730 284 717 284H97Q84 284 84 271V198',577,274], ['M270 240H103Q90 240 90 227V157',180,229]],
      ['Draft', ['submit','pay','cancel'], 'Draft', 'submit [NOT Valid],\npay, cancel', ['M84 102C34 48 206 48 156 102',120,23], ['M63 76C24 34 156 34 117 76',90,16]],
      ['Pending', ['submit'], 'Pending', 'submit', ['M389 102C339 48 511 48 461 102',425,44], ['M288 76C249 34 381 34 342 76',315,33]],
      ['Confirmed', ['submit','pay'], 'Confirmed', 'submit, pay', ['M694 102C644 48 816 48 766 102',730,44], ['M288 276C249 318 381 318 342 276',315,328]]
    ];
    function diagram(mobile) {
      const marker = mobile ? 'small-booking-arrow' : 'booking-arrow';
      const size = mobile ? 11 : 14;
      const tip = (id, colour) => `<marker id="${id}" markerUnits="userSpaceOnUse" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="${size}" markerHeight="${size}" orient="auto"><polygon points="0,0 10,5 0,10" fill="${colour}"/></marker>`;
      const nodes = run.nodes.map((name,i) => {
        const x = mobile ? [90,315,315][i] : 120+i*305;
        const y = mobile ? [112,112,240][i] : 150;
        return `<g transform="translate(${x} ${y})" class="${frame.focus === name ? 'here' : ''}"><circle r="${mobile ? 45 : 60}"/><text y="${mobile ? 5 : 7}">${name}</text></g>`;
      });
      const paths = edges.map(([from, events, to, label, wide, narrow]) => {
        const hit = last && last[0] === from && last[3] === to && events.includes(last[1]);
        const [d,x,y] = mobile ? narrow : wide;
        const lines = label.split('\n').map((line,i) => `<text x="${x}" y="${y+i*(mobile ? 18 : 23)}">${line}</text>`).join('');
        return `<g class="${hit ? 'travelled' : ''}"><path d="${d}" marker-end="url(#${marker}${hit ? '-active' : ''})"/>${lines}</g>`;
      });
      return `<svg ${mobile ? 'class="s12-mobile" viewBox="0 0 380 338"' : 'viewBox="0 0 820 294"'} role="img" aria-label="Start in Draft. A valid submit enters Pending. Pay in Pending confirms the booking. Cancel returns either state to Draft. The other events loop back to their current state.">
        <defs>${tip(marker,'#155849')}${tip(marker+'-active','#965613')}</defs>
        <circle cx="12" cy="${mobile ? 112 : 150}" r="6" fill="#155849"/>
        <path d="${mobile ? 'M18 112H45' : 'M18 150H60'}" marker-end="url(#${marker})"/>
        ${nodes.join('')}${paths.join('')}</svg>`;
    }
    return `<div class="s12-machine" tabindex="0" role="region" aria-label="Booking transition diagram">${diagram(false)}${diagram(true)}</div>`;
  }
  function visual(run, frame) {
    const box = (node, index) => `<span class="s12-lab-node${frame.focus === node ? ' is-current' : ''}"${frame.focus === node ? ' aria-current="step"' : ''}><small>${run.key === 'structure' ? index ? 'Child module' : 'Main module' : 'Stage / state'}</small>${esc(node)}</span>`;
    if (run.key === 'structure') return `<div class="s12-lab-tree"><div>${box(run.nodes[0], 0)}</div>
      <svg class="s12-lab-tree-branches" viewBox="0 0 900 60" preserveAspectRatio="none" role="img" aria-label="Grey lines connect the controller to the three modules it calls.">
        <path d="M450 0V60 M150 60V24H750V60" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke"/>
      </svg>
      <div class="s12-lab-children">${run.nodes.slice(1).map((node, index) => box(node, index + 1)).join('')}</div></div>`;
    if (run.key === 'states') return stateDiagram(run, frame);
    return `<div class="s12-lab-stages">${run.nodes.map(box).join('')}</div>`;
  }
  function tableMarkup(table) {
    if (!table) return '';
    return `<div class="s12-lab-table" tabindex="0" role="region" aria-label="Evidence table, scroll if needed"><table><thead><tr>${table.headers.map(header => `<th scope="col">${esc(header)}</th>`).join('')}</tr></thead><tbody>${table.rows.map(row => `<tr>${row.map(value => `<td${value === 'FAIL' || value === 'STALE' ? ' class="s12-lab-fail"' : value === 'PASS' ? ' class="s12-lab-pass"' : ''}>${esc(Models.shown(value))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  function draw(lab) {
    const session = sessions.get(lab), frame = session.run.frames[session.index];
    find(lab, 'visual').innerHTML = visual(session.run, frame);
    find(lab, 'flow').textContent = frame.flow; find(lab, 'flow').hidden = !frame.flow;
    find(lab, 'title').textContent = frame.title;
    find(lab, 'artifact').textContent = frame.artifact;
    find(lab, 'artifact').hidden = !frame.artifact || Boolean(frame.table && session.run.key === 'states');
    find(lab, 'variables').innerHTML = `<table><thead><tr><th scope="col">Name</th><th scope="col">Value</th></tr></thead><tbody>${Object.entries(frame.variables).map(([name, value]) => `<tr><th scope="row">${esc(name)}</th><td>${esc(Models.shown(value))}</td></tr>`).join('')}</tbody></table>`;
    let table = frame.table;
    if (session.run.key === 'testing' && table) {
      const real = session.run.inputs.implementation === 'Real module';
      const alt = session.parallel.frames[session.index].table;
      const alternateTitle = real ? 'Stub (' + session.parallel.inputs.stubResult + ')' : 'Real module';
      table = {headers: ['Input','Expected', real ? 'Real module' : 'Stub (' + session.run.inputs.stubResult + ')', 'Result', alternateTitle],
        rows: table.rows.map((row,i) => [...row,alt.rows[i][2]])};
    }
    find(lab, 'table').innerHTML = tableMarkup(table);
    if (session.run.key === 'states') {
      const matrix = lab.querySelector('.s12-state-detail');
      matrix.querySelector('div').innerHTML = stateTable(session.run,frame);
    }
    find(lab, 'output').innerHTML = frame.output.length ? `<h4>Output so far</h4><ol class="s12-lab-output">${frame.output.map(value => `<li>${esc(value)}</li>`).join('')}</ol>` : '';
    const code = find(lab, 'code');
    find(lab, 'source').hidden = !frame.code.length;
    const sourceText = frame.code.join('\n');
    if (session.sourceText !== sourceText) { code.innerHTML = `<ol>${frame.code.map((line, index) => `<li data-s12-line="${index + 1}"><code>${esc(line) || ' '}</code></li>`).join('')}</ol>`; session.sourceText = sourceText; }
    code.querySelectorAll('[data-s12-line]').forEach(row => { const active = frame.lines.includes(Number(row.dataset.s12Line)); row.classList.toggle('is-current', active); if (active) row.setAttribute('aria-current', 'step'); else row.removeAttribute('aria-current'); });
    const active = code.querySelector('.is-current');
    if (active && code.clientHeight) { const top = active.getBoundingClientRect().top - code.getBoundingClientRect().top + code.scrollTop, bottom = top + active.offsetHeight; if (top < code.scrollTop) code.scrollTop = Math.max(0, top - 12); else if (bottom > code.scrollTop + code.clientHeight) code.scrollTop = bottom - code.clientHeight + 12; }
    find(lab, 'prediction').innerHTML = `<strong>Predict:</strong> ${esc(frame.predict)}`;
    find(lab, 'progress').textContent = session.index === 0 ? 'Ready · no result revealed' : `${frame.complete ? 'Complete' : 'Step'} ${session.index} / ${session.run.frames.length - 1}`;
    tell(lab, frame.explanation); controls(lab, session);
  }
  function prepare(lab) {
    const run = Models.prepare(lab.dataset.s12Lab, read(lab));
    const parallel = run.key === 'testing' ? Models.prepare('testing', {...read(lab), implementation: run.inputs.implementation === 'Stub' ? 'Real module' : 'Stub'}) : null;
    sessions.set(lab, { run, parallel, index: 0, pending: false, sourceText: null });
    lab.querySelector('.lab-tools details').open = false;
    lab.querySelector('.lab-inputs').textContent = [...lab.querySelectorAll('.lab-tools label')].filter(l => !l.hidden)
      .map(l => l.firstChild.textContent.split(' (')[0] + ' ' + l.querySelector('input,select').value).join(' · ');
    fields(lab); draw(lab);
  }
  function reset(lab) {
    const values = original.get(lab);
    if (!values) return;
    lab.querySelectorAll('[data-s12-input]').forEach(input => { input.value = values[input.dataset.s12Input]; });
    lab.querySelectorAll('details').forEach(d => { d.open = false; });
    prepare(lab);
  }
  document.querySelectorAll('.s12-lab').forEach(lab => {
    original.set(lab, read(lab));
    try { prepare(lab); } catch (error) { tell(lab, error.message, true); controls(lab); }
  });
  document.addEventListener('click', event => {
    const button = event.target.closest('.s12-lab [data-s12-action]');
    if (!button || button.disabled) return;
    const lab = button.closest('.s12-lab'), action = button.dataset.s12Action;
    try {
      if (action === 'prepare') { prepare(lab); return; }
      if (action === 'reset') { reset(lab); return; }
      const session = sessions.get(lab);
      if (!session || session.pending) { tell(lab, 'Prepare the changed inputs before continuing.', true); return; }
      if (action === 'next' || action === 'back') { session.index = Math.max(0, Math.min(session.run.frames.length - 1, session.index + (action === 'next' ? 1 : -1))); draw(lab); }
    } catch (error) { tell(lab, error.message, true); }
  });
  function edited(event) {
    const input = event.target.closest('.s12-lab [data-s12-input]');
    if (!input) return;
    const lab = input.closest('.s12-lab'), session = sessions.get(lab);
    if (session) session.pending = true;
    fields(lab); controls(lab, session);
    tell(lab, 'Inputs changed. The evidence still belongs to the previous prepared example. Select Prepare example to validate and use the new inputs.');
  }
  document.addEventListener('input', edited);
  document.addEventListener('change', edited);
})();

;
// Keep each example self-contained so a direct bookmark works without visiting earlier slides.
(() => {
  const {validSeats}=window.Section12Models;
  const decision=ok=>ok?'Accept':'Reject';
  const attempt=(n,fixed=false)=>decision(fixed?validSeats(n,6):n>=1&&n<6);
  for(const root of document.querySelectorAll('[data-life]')){
    const find=s=>root.querySelector(s);
    const all=s=>[...root.querySelectorAll(s)];
    const action=name=>find('[data-life-action="'+name+'"]');
    const on=(name,fn)=>action(name)?.addEventListener('click',fn);
    const quantity=find('.life-quantity output');
    if(quantity){
      const initial=Number(quantity.value);
      const prototype=root.dataset.life==='rad';
      const limit=prototype?6:12,minimum=prototype?1:0;
      const result=find('.life-response');
      const paint=n=>{
        quantity.value=n;
        action('minus').disabled=n===minimum;
        action('plus').disabled=n===limit;
        all('.chairs i').forEach((chair,i)=>chair.classList.toggle('picked',i<n));
        if(root.dataset.life==='analysis'){
          find('.requested').textContent=n+(n===1?' seat':' seats');
          find('.agreed').textContent=validSeats(n)?'Accept '+n+'. It fits both limits.':n===0?'Reject 0. Each booking needs at least one seat.':'Reject '+n+' even though seats are available.';
        }
        if(root.dataset.life==='coding')result.textContent='Choose a quantity, then run the code.';
        all('.life-versions output').forEach((out,i)=>out.value=decision(validSeats(n,i?8:6)));
      };
      for(const [key,delta] of [['minus',-1],['plus',1]]){
        action(key).setAttribute('aria-label',delta===1?'Add one seat':'Remove one seat');
        on(key,()=>paint(Number(quantity.value)+delta));
      }
      on('reset',()=>paint(initial));
      on('try',()=>{result.textContent='Program output · '+attempt(Number(quantity.value));});
      on('reuse',()=>{
        const stepper=find('.mock-stepper');
        stepper.hidden=!stepper.hidden;
        find('.life-quantity input').hidden=!stepper.hidden;
        action('reuse').textContent=stepper.hidden?'Try a reusable seat selector':'Restore text field';
        paint(initial);
      });
      paint(initial);
    }
    if(root.dataset.life==='testing'){
      const test=phase=>{
        const fixed=phase==='fixed';
        find('.life-condition b').textContent=fixed?'<=':'<';
        action('fix').disabled=phase!=='run';
        action('run').disabled=phase!=='ready';
        let errors=0;
        for(const row of all('tbody tr')){
          const [key,expected,actual,verdict]=row.cells;
          const pending=phase==='ready';
          actual.textContent=pending?'—':attempt(Number(key.textContent),fixed);
          const ok=actual.textContent===expected.textContent;
          if(!ok&&!pending)errors++;
          verdict.textContent=pending?'—':ok?'Pass':'Fail';
          row.classList.toggle('life-fail',!pending&&!ok);
        }
        find('[role="status"]').textContent=phase==='ready'?'Predict which row will fail.':errors?
          'The program rejects 6. Which operator needs changing?':'All four tests pass. The upper limit is now included.';
      };
      on('run',()=>test('run'));
      on('fix',()=>test('fixed'));
      on('reset',()=>test('ready'));
      test('ready');
    }
    const form=find('.life-match');
    if(form){
      const choices=all('[data-stage]');
      function clear(){
        for(const field of choices){
          field.nextElementSibling.hidden=true;
          field.removeAttribute('aria-invalid');
        }
        find('output').value='';
      }
      on('grade',()=>{
        if(choices.some(el=>!el.value)){
          find('output').value='Choose all five stages first.';
          return;
        }
        let score=0;
        for(const field of choices){
          const ok=field.value===field.dataset.stage;
          if(ok)score++;
          field.setAttribute('aria-invalid',String(!ok));
          field.nextElementSibling.hidden=ok;
        }
        find('output').value=score+' / '+choices.length+' correct';
      });
      form.addEventListener('change',clear);
      on('reset',()=>{form.reset();clear();});
    }
  }
})();

;
(() => {
  const lamp=document.querySelector('.s12-switch');
  if(!lamp)return;
  let state='Off';
  lamp.addEventListener('click',e=>{
    const event=e.target.dataset.event;
    if(!event)return;
    const from=state;
    state=event==='Press'&&from==='Off'?'On':'Off';
    lamp.classList.toggle('lit',state==='On');
    for(const path of lamp.querySelectorAll('[data-arc]'))path.classList.toggle('used',path.dataset.arc===from+event);
    const text=from===state?'The self-loop returns to Off.':from+' changes to '+state+'.';
    lamp.querySelector('[role=status]').textContent=event==='Clear'?'Start in Off.':event+' · '+text;
  });

  const tests=document.querySelector('.s12-boxes'),branches=new Set();
  tests.addEventListener('click',e=>{
    const value=e.target.dataset.probe,clear=e.target.hasAttribute('data-clear');
    if(!clear&&value===undefined)return;
    const n=Number(value),expected=window.Section12Models.validSeats(n),actual=n>=1&&n<6;
    if(clear){
      branches.clear();
      tests.querySelector('details').open=false;
      for(const btn of tests.querySelectorAll('[data-probe]'))btn.removeAttribute('data-result');
    }else{
      branches.add(actual);
      e.target.dataset.result=actual===expected?'pass':'fail';
    }
    const label=ok=>ok?'Accept':'Reject';
    tests.querySelector('[role=status]').textContent=clear?'No inputs tested yet.':
      value+' · Expected '+label(expected)+' · Actual '+label(actual)+(expected===actual?' · Pass':' · Fail');
    tests.querySelector('[data-paths]').textContent=branches.size+' / 2 branches reached';
  });

  const root=document.querySelector('.s12-record');
  const fields=[...root.querySelectorAll('input')],chunks=[...root.querySelectorAll('.s12-strip code')];
  const back=root.querySelector('[data-back]'),next=root.querySelector('[data-read]');
  let step=0;
  function paint(index){
    const ok=fields.every(field=>/^[ -~]{0,10}$/.test(field.value));
    const raw=ok?fields.map(field=>String(field.value.length).padStart(2,'0')+field.value).join(''):'';
    const offsets=[],parts=[];
    let pos=0;
    for(let i=0;i<2;i++){
      const width=raw.slice(pos,pos+2);
      offsets.push(pos+1);
      pos+=2;
      parts.push(width,raw.slice(pos,pos+Number(width)));
      pos+=Number(width);
    }
    step=index;
    chunks.forEach((el,i)=>{
      el.textContent=parts[i];
      el.classList.toggle('selected',i===step-1);
      el.classList.toggle('read',step>i+1);
    });
    back.disabled=!step;
    next.disabled=!ok||step===4;
    root.querySelector('[data-position]').textContent=step+' / 4';
    const who=step<=2?1:2;
    let message='Predict the end of field 1. Read the first two digits to start.';
    if(!ok)message='Use printable ASCII characters only.';
    else if(step%2)message='At position '+offsets[who-1]+', read '+parts[step-1]+'. Take '+Number(parts[step-1])+' characters for field '+who+'.';
    else if(step===2)message='Field 1 is “'+parts[1]+'”. The next length starts at position '+offsets[1]+'.';
    else if(step===4)message='Recovered fields · “'+parts[1]+'” and “'+parts[3]+'”. Compare them with your inputs.';
    root.querySelector('[role=status]').textContent=message;
  }
  for(const el of fields)el.addEventListener('input',()=>paint(0));
  root.querySelector('[data-restart]').onclick=()=>{fields.forEach(el=>el.value=el.defaultValue);paint(0);};
  back.onclick=()=>paint(step-1);
  next.onclick=()=>paint(step+1);
  paint(0);
})();

(() => {
  const diagram=document.querySelector('.s12-arrows');
  if(!diagram)return;
  const edges=[...diagram.querySelectorAll('[data-edge]')],rows=[...diagram.querySelectorAll('tbody tr')];
  const hints=[
    'Predict the destination of Start from Idle.',
    'Start | Ready enters Busy. What happens if Start occurs again?',
    'Start | Wait returns to Busy. This self-loop still produces output.',
    'Finish | Done returns to Idle. Trace Start, Start, Finish on paper.'
  ];
  let count=0;
  function draw(n){
    count=n;
    rows.forEach((row,i)=>row.classList.toggle('selected',i===n-1));
    edges.forEach((g,i)=>g.style.display=i<n?'':'none');
    diagram.querySelector('[role=status]').textContent=n+' / '+edges.length+' · '+hints[n];
    diagram.querySelector('[data-prev-row]').disabled=!n;
    diagram.querySelector('[data-next-row]').disabled=n===edges.length;
  }
  diagram.querySelector('[data-prev-row]').onclick=()=>draw(count-1);
  diagram.querySelector('[data-next-row]').onclick=()=>draw(count+1);
  diagram.querySelector('[data-clear-rows]').onclick=()=>draw(0);
  draw(0);

})();

(() => {
  // The faulty loop is deliberately bounded to two visits in the simulator.
  const watch=document.querySelector('.s12-watch');
  if(!watch)return;
  const listing=[...watch.querySelectorAll('.line')];
  let frames=[],index=0;
  function show(i){
    const {line,n,log,note}=frames[i];
    index=i;
    listing.forEach((el,j)=>el.classList.toggle('selected',j+1===line));
    watch.querySelector('[data-n]').textContent=n;
    watch.querySelector('[data-log]').textContent=log||'—';
    watch.querySelector('[role=status]').textContent=(line?'Paused before line '+line+'. ':'')+note;
    watch.querySelector('[data-step-back]').disabled=!i;
    watch.querySelector('[data-step-code]').disabled=i===frames.length-1;
  }
  function run(increment){
    let n=1;
    const printed=[];
    frames=[];
    const pause=(line,note)=>frames.push({line,n,log:printed.join(', '),note});
    listing[3].querySelector('code').textContent='    N ← N + '+increment;
    watch.querySelector('[data-patch-code]').disabled=!!increment;
    pause(2,'The breakpoint stops execution. Is the condition true?');
    while(n<=2&&printed.length<2){
      pause(3,'The condition is true. Predict the output.');
      printed.push(n);
      pause(4,'The output used the current N. What value will be stored next?');
      n+=increment;
      pause(5,'Watch N. The next step returns to the test.');
      pause(2,n>2?'Will the body run again?':'Check the condition again.');
    }
    if(n<=2)frames.at(-1).note='The same value keeps passing the test. The simulator pauses after two visits. Which line needs to change?';
    else pause(0,'The test is now false. The loop ends after printing 1 and 2.');
    show(0);
  }
  watch.querySelector('[data-step-code]').onclick=()=>show(index+1);
  watch.querySelector('[data-step-back]').onclick=()=>show(index-1);
  watch.querySelector('[data-patch-code]').onclick=()=>run(1);
  watch.querySelector('[data-watch-reset]').onclick=()=>run(0);
  run(0);

})();

(() => {
  const scale=document.querySelector('.s12-scale');
  if(!scale)return;
  const status=scale.querySelector('[role=status]'),start=status.textContent;
  scale.addEventListener('click',e=>{
    if(!e.target.matches('[data-grams],[data-tare]'))return;
    const n=Number(e.target.dataset.grams);
    for(const b of scale.querySelectorAll('[data-grams]'))b.setAttribute('aria-pressed',String(e.target===b));
    const attainable=Number.isInteger(n)&&n>=5&&n<=50;
    scale.querySelector('[data-reading]').textContent=attainable?n+' g':'—';
    status.textContent=Number.isNaN(n)?start:!attainable?n+' g cannot reach the program. Choose a whole number from 5 to 50.':
      n>25?n+' g · Abnormal. The scale can send it. Expect rejection.':
      n+' g · '+(n===5||n===25?'Valid extreme':'Normal')+'. Expect acceptance.';
  });
})();

;
/* The deck calls this before paging. Check, submit and reset are always explicit. */
(() => {
  const action = (lab, key) => lab.querySelector('[data-s' + lab.dataset.chapter + '-action="' + key + '"]');
  for (const lab of document.querySelectorAll('.p2-lab')) {
    lab.dataset.chapter = lab.className.match(/\bs(\d+)-lab\b/)[1];
    const slide = lab.closest('section.slide');
    const prompt = slide?.querySelector('.lab-prompt');
    if (!prompt) continue;
    const task = document.createElement('details');
    task.className = 'lab-task';
    task.open = true;
    const title = document.createElement('summary');
    title.textContent = 'Task';
    prompt.before(task);
    task.append(title, prompt);
    const actionName = 'data-s' + lab.dataset.chapter + '-action';
    document.addEventListener('click', event => {
      const control = event.target.closest('[' + actionName + ']');
      if (!control || !event.composedPath().includes(lab) || document.body.classList.contains('reading')) return;
      // Once a trace starts, let the results use the space below the title.
      const name = control.getAttribute(actionName);
      const back = action(lab, lab.dataset.chapter === '9' ? 'previous' : 'back');
      const start = name === 'reset' || name === 'prepare' ||
        (['back','previous'].includes(name) && back?.disabled);
      if (name.startsWith('case-') || name.startsWith('payment-')) return;
      task.open = start;
      lab.classList.toggle('is-running', !start);
      slide.scrollTop = 0;
    });
  }
  window.p2LabStep = dir => {
    const lab = document.querySelector('section.slide.active .p2-lab');
    if (!lab) return false;
    const forward = dir === 1 || dir === 'next' || dir === 'forward';
    const control = action(lab, forward ? 'next' : lab.dataset.chapter === '9' ? 'previous' : 'back');
    if (!control || control.disabled) return false;
    control.click();
    return true;
  };
})();
