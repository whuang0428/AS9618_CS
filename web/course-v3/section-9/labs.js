/* Deterministic classroom models. Amounts are calculated in whole cents. */
const section9Models = (() => {
  'use strict';
  const integer = (value, name, min = -99, max = 100) => {
    if (!Number.isInteger(value) || value < min || value > max) throw new RangeError(`${name} must be a whole number from ${min} to ${max}.`);
    return value;
  };
  const choice = (value, choices, name) => {
    if (!choices.includes(value)) throw new RangeError(`Choose a valid ${name}.`);
    return value;
  };
  const boolean = (value, name) => {
    if (typeof value !== 'boolean') throw new TypeError(`${name} must be TRUE or FALSE.`);
    return value;
  };
  function cents(value) {
    if (!['string', 'number'].includes(typeof value) || !/^\d+(?:\.\d{1,2})?$/.test(String(value))) throw new RangeError('Enter a non-negative amount with at most two decimal places.');
    const [whole, fraction = ''] = String(value).split('.');
    const amount = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
    if (!Number.isSafeInteger(amount) || amount > 10000000) throw new RangeError('The amount must not exceed 100000.00.');
    return amount;
  }
  const money = amount => (amount / 100).toFixed(2);
  function inputList(value) {
    const values = Array.isArray(value) ? [...value] : typeof value === 'string' && value.trim() ? value.split(',').map(part => {
      if (!/^-?\d+$/.test(part.trim())) throw new RangeError('Enter whole numbers separated by commas.');
      return Number(part.trim());
    }) : [];
    if (!values.length || values.length > 8) throw new RangeError('Enter between 1 and 8 values.');
    values.forEach(number => integer(number, 'Each value'));
    return values;
  }
  function recorder(code, initial = {}) {
    const variables = { ...initial };
    const output = [];
    const frames = [];
    const lines = code.map(([id, text]) => ({ id, text }));
    const record = (node, explanation, changes = {}, emitted = []) => {
      Object.assign(variables, changes);
      output.push(...emitted);
      const line = lines.find(item => item.id === node);
      if (!line) throw new Error(`Missing statement: ${node}`);
      frames.push(Object.freeze({ node, statement: line.text, explanation, variables: Object.freeze({ ...variables }), output: Object.freeze([...output]) }));
    };
    return { variables, record, finish: (meta = {}) => ({ code: lines, initial: Object.freeze({ ...initial }), frames: Object.freeze(frames), ...meta }) };
  }
  // -1 is the prediction state. Frames are immutable; going back never reverses arithmetic.
  function moveStep(step, action, count) {
    integer(count, 'Frame count', 1, 500);
    integer(step, 'Current step', -1, count - 1);
    if (action === 'reset') return -1;
    if (action === 'next') return Math.min(count - 1, step + 1);
    if (action === 'previous') return Math.max(-1, step - 1);
    throw new RangeError('Unknown navigation action.');
  }
  const formatValue = value => value === null ? 'Not assigned' : typeof value === 'boolean' ? String(value).toUpperCase() : String(value);

  function trace({ quantity = 2, student = true, variant = 'ipo', earlyOutput = false } = {}) {
    integer(quantity, 'Quantity', 0, 100);
    boolean(student, 'Student');
    choice(variant, ['ipo', 'assignment', 'selection'], 'trace');
    boolean(earlyOutput, 'Move output before assignment');
    const output = variant === 'assignment' ? 'OUTPUT Quantity, Total' : 'OUTPUT Total';
    const code = [['input', 'INPUT Quantity'], ...(earlyOutput ? [['early', output]] : []), ['cost', 'Total ← Quantity * 25.00']];
    if (variant === 'assignment') code.push(['change', 'Quantity ← Quantity + 1']);
    if (variant === 'selection') code.push(['student', 'INPUT Student'], ['test', 'IF Student THEN'], ['discount', '    Total ← Total * 0.90'], ['endif', 'ENDIF']);
    if (!earlyOutput) code.push(['output', output]);
    const r = recorder(code, { Quantity: null, Total: null, ...(variant === 'selection' ? { Student: null } : {}) });
    r.record('input', `Read ${quantity} from the order. Quantity now stores this value.`, { Quantity: quantity });
    if (earlyOutput) {
      r.record('early', 'Total has not been assigned a value. This order cannot produce a defined total; stop and fix the dependency instead of inventing a value.');
      return r.finish({ variant, error: 'unassigned-output', moneyKeys: ['Total'] });
    }
    let total = quantity * 2500;
    r.record('cost', `Multiply ${quantity} by 25.00. Store the result in Total.`, { Total: total / 100 });
    if (variant === 'assignment') r.record('change', `Read the old Quantity (${quantity}), add 1, then replace Quantity with ${quantity + 1}. Total keeps its earlier value.`, { Quantity: quantity + 1 });
    if (variant === 'selection') {
      r.record('student', `Read Student as ${formatValue(student)}.`, { Student: student });
      r.record('test', student ? 'The condition is TRUE, so execute the discount assignment.' : 'The condition is FALSE, so skip the discount assignment.');
      if (student) { total = total * 9 / 10; r.record('discount', 'The student pays 90% of the subtotal: a 10% discount.', { Total: total / 100 }); }
      r.record('endif', 'Both possible paths continue here. Only the selected path has run.');
    }
    r.record('output', 'Display the stored result. OUTPUT does not change either variable.', {}, [variant === 'assignment' ? `${quantity + 1}, ${money(total)}` : money(total)]);
    return r.finish({ variant, moneyKeys: ['Total'] });
  }

  function condition({ quantity = 2, places = 8, operator = 'AND', inclusive = true } = {}) {
    integer(quantity, 'Quantity', -99, 101); integer(places, 'Places left', 0, 100); boolean(inclusive, 'Include upper boundary');
    choice(operator, ['AND', 'OR', 'NOT'], 'logical operator');
    const a = quantity >= 1, b = inclusive ? quantity <= places : quantity < places;
    const inner = `(Quantity >= 1) ${operator === 'OR' ? 'OR' : 'AND'} (Quantity ${inclusive ? '<=' : '<'} PlacesLeft)`;
    const expression = operator === 'NOT' ? `NOT (${inner})` : inner;
    const result = operator === 'OR' ? a || b : operator === 'NOT' ? !(a && b) : a && b;
    const r = recorder([['lower', 'Quantity >= 1'], ['upper', `Quantity ${inclusive ? '<=' : '<'} PlacesLeft`], ['combine', expression]], { Quantity: quantity, PlacesLeft: places });
    r.record('lower', `${quantity} >= 1 is ${formatValue(a)}. This excludes a zero or negative request.`, { Lower: a });
    r.record('upper', `${quantity} ${inclusive ? '<=' : '<'} ${places} is ${formatValue(b)}. ${inclusive ? 'The last available ticket is included.' : 'The strict comparison excludes a request equal to the available places.'}`, { Upper: b });
    r.record('combine', `${operator === 'AND' ? 'Both comparisons must be TRUE.' : operator === 'OR' ? 'At least one comparison must be TRUE.' : 'NOT reverses the result of the whole AND expression.'} The expression is ${formatValue(result)}.`, { Result: result }, [formatValue(result)]);
    const fits = quantity >= 1 && quantity <= places;
    const reject = operator === 'NOT';
    return r.finish({ result, correct: reject ? !fits : fits, target: reject ? 'Reject' : 'Fits', fits, expression });
  }

  function selection({ quantity = 2, places = 8 } = {}) {
    integer(quantity, 'Quantity'); integer(places, 'Places left', 0, 100);
    const code = [['input', 'INPUT Quantity'], ['test', 'IF (Quantity >= 1) AND (Quantity <= PlacesLeft) THEN'], ['yes', '    OUTPUT "Accepted"'], ['else', 'ELSE'], ['no', '    OUTPUT "Rejected"'], ['end', 'ENDIF']];
    const r = recorder(code, { PlacesLeft: places, Quantity: null });
    r.record('input', `The order requests ${quantity} tickets.`, { Quantity: quantity });
    const accepted = quantity >= 1 && quantity <= places;
    r.record('test', `${quantity} >= 1 is ${formatValue(quantity >= 1)}; ${quantity} <= ${places} is ${formatValue(quantity <= places)}. AND gives ${formatValue(accepted)}.`);
    r.record(accepted ? 'yes' : 'no', accepted ? 'The quantity fits both limits. This check does not yet take payment or change the stock.' : 'At least one limit fails. Follow only the rejection branch.', {}, [accepted ? 'Accepted' : 'Rejected']);
    r.record('end', 'The paths rejoin. The other branch was not executed.');
    return r.finish({ variant: 'selection', accepted });
  }

  function positiveLoop({ values = [0, -2, 3], reversed = false } = {}) {
    const entries = inputList(values);
    boolean(reversed, 'Reverse condition');
    const r = recorder([['repeat', 'REPEAT'], ['prompt', '    OUTPUT "Enter a positive quantity"'], ['input', '    INPUT Quantity'], ['test', `UNTIL Quantity ${reversed ? '<=' : '>'} 0`], ['output', 'OUTPUT Quantity']], { Quantity: null });
    let attempts = 0;
    for (const quantity of entries) {
      r.record('repeat', 'Enter the body before testing the quantity.');
      r.record('prompt', 'Ask for a new value on every attempt.', {}, ['Enter a positive quantity']);
      attempts += 1;
      r.record('input', `Read ${quantity} on attempt ${attempts}.`, { Quantity: quantity });
      const accepted = reversed ? quantity <= 0 : quantity > 0;
      r.record('test', `${quantity} ${reversed ? '<=' : '>'} 0 is ${formatValue(accepted)}. UNTIL stops when its condition is TRUE.`);
      if (accepted) {
        r.record('output', quantity > 0 ? 'The input is positive. Display the accepted quantity.' : 'This reversed condition has stopped on an invalid quantity. The input does not meet the stated positive-quantity rule.', {}, [quantity]);
        return r.finish({ variant: 'repeat', mode: 'positive', iterations: attempts, inputsRead: attempts, stopped: true, waiting: false, accepted: quantity > 0 });
      }
    }
    r.record('input', 'Another attempt is required, but the supplied inputs have ended. Add a positive input to continue.');
    return r.finish({ variant: 'repeat', mode: 'positive', iterations: attempts, inputsRead: attempts, stopped: false, waiting: true, accepted: false });
  }
  function loop({ values = [2, 3, 1], variant = 'for', reversed = false, resetInside = false, mode = 'sentinel' } = {}) {
    const entries = inputList(values);
    choice(variant, ['for', 'conditional', 'while', 'repeat'], 'loop'); boolean(reversed, 'Reverse condition'); boolean(resetInside, 'Initialise inside loop');
    choice(mode, ['sentinel', 'positive'], 'REPEAT task');
    if (variant === 'repeat' && mode === 'positive') return positiveLoop({ values: entries, reversed });
    const counted = ['for', 'conditional'].includes(variant);
    if (!counted && entries.some(value => value < 0)) throw new RangeError('Use non-negative ticket quantities; 0 ends this sequence.');
    let total = 0, iterations = 0, read = 0;
    if (counted) {
      const code = resetInside ? [['test', `FOR Index ← 1 TO ${entries.length}`], ['init', '    Total ← 0'], ['input', '    INPUT Quantity']] : [['init', 'Total ← 0'], ['test', `FOR Index ← 1 TO ${entries.length}`], ['input', '    INPUT Quantity']];
      let matches = 0;
      if (variant === 'conditional') {
        code.unshift(['startCount', 'Matches ← 0']);
        code.push(['positive', '    IF Quantity > 0 THEN'], ['match', '        Matches ← Matches + 1']);
      }
      code.push(['add', `${variant === 'conditional' ? '        ' : '    '}Total ← Total + Quantity`]);
      if (variant === 'conditional') code.push(['endif', '    ENDIF']);
      code.push(['next', 'NEXT Index'], ['output', 'OUTPUT Total']);
      const r = recorder(code, { Total: null, Index: null, Quantity: null, ...(variant === 'conditional' ? {Matches:null} : {}) });
      if (variant === 'conditional') r.record('startCount','No values have qualified yet.',{Matches:0});
      if (!resetInside) r.record('init', 'Start the accumulator at zero before any inputs are added.', { Total: 0 });
      for (let index = 1; index <= entries.length; index += 1) {
        r.record('test', `Iteration ${index} of ${entries.length}. The FOR control permits this iteration.`, { Index: index });
        if (resetInside) { total = 0; r.record('init', 'Resetting the accumulator inside the body discards the sum from all earlier iterations.', { Total: 0 }); }
        const quantity = entries[index - 1]; read += 1; iterations += 1;
        r.record('input', variant === 'conditional' ? `Input ${read} is ${quantity}. Check whether Matches and Total should change.` : `Read the next value, ${quantity}. Replace the previous Quantity.`, { Quantity: quantity });
        if (variant === 'conditional') r.record('positive', `${quantity} > 0 is ${formatValue(quantity > 0)}. ${quantity > 0 ? 'Add this value.' : 'Keep both Matches and Total unchanged.'}`);
        if (variant !== 'conditional' || quantity > 0) {
          if (variant === 'conditional') r.record('match', 'Count this entry once, regardless of its size.', { Matches: ++matches });
          const before = total; total += quantity;
          r.record('add', `The running total becomes ${before} + ${quantity} = ${total}.`, { Total: total });
        }
        if (variant === 'conditional') r.record('endif', 'Continue to the loop control, whether or not the addition ran.');
        r.record('next', `Advance the FOR control to ${index + 1}. Check whether another iteration is permitted.`, { Index: index + 1 });
      }
      r.record('test', `The next index would be ${entries.length + 1}, beyond the limit ${entries.length}. The loop control now exits without another input.`);
      r.record('output', 'Output once, after the complete loop.', {}, [total]);
      return r.finish({ variant, iterations, inputsRead: read, total, stopped: true, waiting: false });
    }
    const isWhile = variant === 'while';
    const comparison = isWhile ? (reversed ? '<=' : '>') : (reversed ? '<>' : '=');
    const code = [['init', 'Total ← 0']];
    if (isWhile) code.push(['input', 'INPUT Quantity'], ['test', `WHILE Quantity ${comparison} 0`], ['add', '    Total ← Total + Quantity'], ['read', '    INPUT Quantity'], ['end', 'ENDWHILE']);
    else code.push(['repeat', 'REPEAT'], ['input', '    INPUT Quantity'], ['nonzero', '    IF Quantity <> 0 THEN'], ['add', '        Total ← Total + Quantity'], ['endif', '    ENDIF'], ['test', `UNTIL Quantity ${comparison} 0`]);
    code.push(['output', 'OUTPUT Total']);
    const r = recorder(code, { Total: null, Quantity: null });
    r.record('init', 'Initialise the total once, before processing the sequence.', { Total: 0 });
    let quantity;
    const takeInput = node => {
      if (read >= entries.length) {
        r.record(node, 'The algorithm needs another input. The supplied list has ended, so execution is paused. Add another value or change the condition.');
        return false;
      }
      quantity = entries[read++];
      r.record(node, `Read ${quantity}. ${quantity === 0 ? 'Zero is the sentinel, not an order.' : 'This is the next ticket quantity.'}`, { Quantity: quantity });
      return true;
    };
    if (isWhile) {
      takeInput('input');
      while (true) {
        const continueLoop = comparison === '>' ? quantity > 0 : quantity <= 0;
        r.record('test', `${quantity} ${comparison} 0 is ${formatValue(continueLoop)}. WHILE continues when its condition is TRUE.`);
        if (!continueLoop) break;
        iterations += 1;
        const before = total; total += quantity;
        r.record('add', `Add ${quantity} to ${before}, giving ${total}.`, { Total: total });
        if (!takeInput('read')) return r.finish({ variant, total, iterations, inputsRead: read, stopped: false, waiting: true });
        r.record('end', 'Return to the WHILE condition before another addition.');
      }
    } else {
      while (true) {
        r.record('repeat', 'Enter the body before checking the stopping condition.');
        iterations += 1;
        if (!takeInput('input')) return r.finish({ variant, total, iterations, inputsRead: read, stopped: false, waiting: true });
        r.record('nonzero', `${quantity} <> 0 is ${formatValue(quantity !== 0)}. The sentinel must not be processed as an order.`);
        if (quantity !== 0) {
          const before = total; total += quantity;
          r.record('add', `Add ${quantity} to ${before}, giving ${total}.`, { Total: total });
        }
        r.record('endif', 'Continue to the test at the end of the body.');
        const stop = comparison === '=' ? quantity === 0 : quantity !== 0;
        r.record('test', `${quantity} ${comparison} 0 is ${formatValue(stop)}. UNTIL stops when its condition is TRUE.`);
        if (stop) break;
      }
    }
    r.record('output', 'The stopping rule has been met. Output the accumulated total once.', {}, [total]);
    return r.finish({ variant, total, iterations, inputsRead: read, stopped: true, waiting: false });
  }

  function twoStage({ values = [0, 5, 27, 4, 27, 0] } = {}) {
    const entries = inputList(values);
    const r = recorder([
      ['waiting', 'REPEAT'], ['first', '    INPUT Value'], ['gate', 'UNTIL Value = 27'], ['init', 'Total ← 0'],
      ['collectInput', 'INPUT Value'], ['collectTest', 'WHILE Value <> 0'], ['add', '    Total ← Total + Value'], ['more', '    INPUT Value'], ['collectEnd', 'ENDWHILE'], ['output', 'OUTPUT Total']
    ], { Total: null, Value: null });
    let read = 0, total = 0, ignored = 0, added = 0, number;
    const take = (node, explanation) => {
      if (read >= entries.length) { r.record(node, 'The supplied list has ended. Another input is required, so execution pauses without a final output.'); return false; }
      number = entries[read++];
      r.record(node, `Read ${number}. ${explanation}`, { Value: number });
      return true;
    };
    const finish = waiting => r.finish({ variant: 'two-stage', inputsRead: read, total, ignored, added, waiting, stopped: !waiting });
    while (true) {
      r.record('waiting', 'Enter the input body at least once. The first loop waits for 27.');
      if (!take('first', 'Values before the first 27 are not added.')) return finish(true);
      r.record('gate', `${number} = 27 is ${formatValue(number === 27)}. UNTIL stops this waiting loop only when the start signal is found; a zero here is ignored.`);
      if (number === 27) break;
      ignored += 1;
    }
    r.record('init', 'The waiting loop has finished. Initialise the total before collection.', { Total: 0 });
    if (!take('collectInput', 'The first 27 only started collection. Read a new value for the second loop.')) return finish(true);
    while (true) {
      r.record('collectTest', `${number} <> 0 is ${formatValue(number !== 0)}. This second condition uses zero as its stopping signal.`);
      if (number === 0) break;
      const before = total; total += number; added += 1;
      r.record('add', `Add ${number} to ${before}, giving ${total}. ${number === 27 ? 'A later 27 is ordinary data in this loop.' : 'Only values after the first 27 reach this addition.'}`, { Total: total });
      if (!take('more', 'Test this new value against zero.')) return finish(true);
      r.record('collectEnd', 'Return to the second condition, not the first one.');
    }
    r.record('output', 'The second loop has stopped. Output the accumulated total.', {}, [total]);
    return finish(false);
  }
  function flowLoop({ values = [2, 3, 1] } = {}) {
    const entries = inputList(values);
    const r = recorder([['init', 'Total ← 0'], ['index', 'Index ← 1'], ['test', `WHILE Index <= ${entries.length}`], ['input', '    INPUT Quantity'], ['add', '    Total ← Total + Quantity'], ['next', '    Index ← Index + 1'], ['endwhile', 'ENDWHILE'], ['output', 'OUTPUT Total']], { Total: null, Index: null, Quantity: null });
    let total = 0;
    r.record('init', 'Initialise the accumulator before the loop.', { Total: 0 });
    r.record('index', 'Make the first iteration index explicit.', { Index: 1 });
    for (let index = 1; index <= entries.length + 1; index += 1) {
      const continues = index <= entries.length;
      r.record('test', `${index} <= ${entries.length} is ${formatValue(continues)}. ${continues ? 'Follow the body.' : 'Exit to the final output.'}`);
      if (!continues) break;
      const quantity = entries[index - 1];
      r.record('input', `Read input ${index}: ${quantity}.`, { Quantity: quantity });
      const before = total; total += quantity;
      r.record('add', `${before} + ${quantity} = ${total}.`, { Total: total });
      r.record('next', `Increase Index from ${index} to ${index + 1}, then return to the comparison.`, { Index: index + 1 });
    }
    r.record('output', 'All supplied values have been processed. Output after the failed condition.', {}, [total]);
    return r.finish({ variant: 'loop', total, iterations: entries.length, inputsRead: entries.length, stopped: true, waiting: false });
  }

  const facts = {
    Quantity: { label: 'Requested quantity', value: '2' }, Performance: { label: 'Performance identifier', value: 'A or B' }, PlacesLeft: { label: 'Places left by performance', value: 'A: 8; B: 0' },
    TicketPrice: { label: 'Price per ticket', value: '25.00' }, Student: { label: 'Student discount applies', value: 'TRUE' },
    PosterColour: { label: 'Poster colour', value: 'Blue' }, EventName: { label: 'Event name', value: 'School concert' }
  };
  const purposes = {
    availability: { label: 'Decide whether the quantity is available', required: ['Quantity', 'Performance', 'PlacesLeft'], explanation: 'Match the requested performance to its availability: A has 8 places, B has 0. Quantity 2 is available for A but unavailable for B. Without the identifier those two requests cannot be distinguished.' },
    charge: { label: 'Calculate the basic ticket cost', required: ['Quantity', 'TicketPrice'], explanation: 'At this stage there is no discount. The quantity and ticket price determine the basic cost.' },
    poster: { label: 'Reproduce the event poster', required: ['EventName', 'PosterColour', 'TicketPrice'], explanation: 'For this simplified poster, reproduce the event name, background colour and advertised ticket price.' }
  };
  function abstraction({ purpose = 'availability', selected = ['Quantity', 'Performance', 'PlacesLeft'] } = {}) {
    choice(purpose, Object.keys(purposes), 'purpose');
    if (!Array.isArray(selected) || new Set(selected).size !== selected.length) throw new TypeError('Select each information item at most once.');
    selected.forEach(key => choice(key, Object.keys(facts), 'information item'));
    const required = purposes[purpose].required;
    const missing = required.filter(key => !selected.includes(key));
    const extra = selected.filter(key => !required.includes(key));
    return { purpose, missing, extra, sufficient: missing.length === 0, rows: selected.map(key => [facts[key].label, facts[key].value, required.includes(key) ? 'Needed for this purpose' : 'Not needed for this purpose']), explanation: purposes[purpose].explanation,
      result: missing.length ? `Cannot answer reliably: the model is missing ${missing.map(key => facts[key].label.toLowerCase()).join(', ')}.` : purpose === 'availability' ? 'Request 2 for A: available within 8. Request 2 for B: unavailable with 0 places.' : purpose === 'charge' ? '2 × 25.00 = 50.00 basic cost.' : 'The model can reproduce “School concert”, a blue background and price 25.00.' };
  }

  function modules({ quantity = 2, unitPrice = '25.00', student = true, mode = 'return' } = {}) {
    integer(quantity, 'Quantity', 1, 100); choice(mode, ['return', 'display'], 'module result');
    boolean(student, 'Student');
    const price = cents(unitPrice), subtotal = quantity * price, amount = student ? Math.round(subtotal * 9 / 10) : subtotal;
    const code = [['call', 'Charge ← CalculateCharge(Quantity, Student, TicketPrice)'], ['calculate', '    Result ← Quantity * TicketPrice'], ['discount', '    IF Student THEN Result ← Result * 0.90'], ['result', mode === 'return' ? '    RETURN Result' : '    OUTPUT Result'], ['caller', 'Caller uses Charge for payment and receipt']];
    const r = recorder(code, { Quantity: quantity, Student: student, TicketPrice: price / 100, Charge: null, Result: null });
    r.record('call', 'The caller supplies the quantity, discount status and price, and expects a numeric return value.');
    r.record('calculate', `Inside the module, ${quantity} × ${money(price)} gives ${money(subtotal)} before discount.`, { Result: subtotal / 100 });
    r.record('discount', student ? `Student is TRUE: the amount due becomes ${money(amount)}. Round to the nearest cent only if the chosen price produces a fractional cent.` : 'Student is FALSE: retain the undiscounted amount.', { Result: amount / 100 });
    r.record('result', mode === 'return' ? 'RETURN supplies this numeric value to the caller. It does not display a message.' : 'OUTPUT displays a value. It does not return that value to the caller.', mode === 'return' ? { Charge: amount / 100 } : {}, mode === 'display' ? [money(amount)] : []);
    r.record('caller', mode === 'return' ? 'Charge now holds the result. Both payment and receipt can use the same value.' : 'The assignment cannot obtain a numeric return value from this output-only module. The caller cannot continue using Charge; revise the interface.');
    return r.finish({ validInterface: mode === 'return', moneyKeys: ['TicketPrice', 'Charge', 'Result'] });
  }

  function payment({ quantity = 2, places = 8, total = '45.00', paid = '50.00' } = {}) {
    integer(quantity, 'Quantity', 1, 100); integer(places, 'Places left', quantity, 100);
    const due = cents(total), offered = cents(paid);
    const r = recorder([['input', 'INPUT Paid'], ['test', 'IF Paid >= Total THEN'], ['change', '    Change ← Paid - Total'], ['stock', '    PlacesLeft ← PlacesLeft - Quantity'], ['yes', '    OUTPUT "Confirmed", Change, PlacesLeft'], ['else', 'ELSE'], ['no', '    OUTPUT "Insufficient payment"'], ['end', 'ENDIF']], { Quantity: quantity, PlacesLeft: places, Total: due / 100, Paid: null, Change: null });
    r.record('input', `The earlier work established Total ${money(due)} and a valid quantity. Read the payment.`, { Paid: offered / 100 });
    const enough = offered >= due;
    r.record('test', `${money(offered)} >= ${money(due)} is ${formatValue(enough)}; equality is sufficient.`);
    if (enough) {
      r.record('change', 'Subtract the amount due from the payment.', { Change: (offered - due) / 100 });
      r.record('stock', 'Decrease available places only on the successful path.', { PlacesLeft: places - quantity });
      r.record('yes', 'Display Confirmed, the change and the remaining seat count.', {}, [`Confirmed ${money(offered - due)} ${places - quantity}`]);
    } else r.record('no', 'Report failure and leave PlacesLeft unchanged.', {}, ['Insufficient payment']);
    r.record('end', 'The payment responsibility is complete.');
    return r.finish({ moneyKeys: ['Total', 'Paid', 'Change'], outcome: enough ? 'confirmed' : 'unpaid' });
  }
  function points({ amount = '99.77', truncateFirst = false } = {}) {
    const original = cents(amount), whole = Math.floor(original / 100);
    boolean(truncateFirst, 'Choose band after truncating');
    const basis = truncateFirst ? whole * 100 : original;
    const rate = basis < 1000 ? 5 : basis <= 10000 ? 7 : 10;
    const r = recorder([['input', 'Read Amount'], ...(truncateFirst ? [['early', 'Discard the fraction before choosing the band']] : []), ['rate', 'Choose Rate: below 10 → 5; up to 100 → 7; above 100 → 10'], ['whole', 'Discard the fraction to obtain WholeDollars'], ['points', 'Points ← WholeDollars * Rate'], ['output', 'Output Points']], { Amount: null, Rate: null, WholeDollars: null, Points: null });
    r.record('input', `Keep the complete original amount, ${money(original)}.`, { Amount: original / 100 });
    if (truncateFirst) r.record('early', `This changed order uses ${whole} to choose the band. It can discard information needed at a boundary.`, { WholeDollars: whole });
    r.record('rate', `The ${truncateFirst ? 'truncated' : 'original'} amount ${money(basis)} selects rate ${rate}. The rate applies to all whole dollars.`, { Rate: rate });
    r.record('whole', `Discard the fraction of ${money(original)} to obtain ${whole}; do not round up.`, { WholeDollars: whole });
    r.record('points', `${whole} × ${rate} = ${whole * rate}.`, { Points: whole * rate });
    r.record('output', 'Display the calculated points.', {}, [whole * rate]);
    const correctRate = original < 1000 ? 5 : original <= 10000 ? 7 : 10;
    return r.finish({ moneyKeys: ['Amount'], correctPoints: whole * correctRate, calculatedPoints: whole * rate });
  }
  // The refinement and the complete sale use the same two-branch calculation.
  const priceCode = missing => [
    ['student', 'INPUT Student'], ['subtotal', missing === 'price' ? 'Work out a suitable subtotal' : 'Subtotal ← Quantity * 25.00'],
    ...(missing === 'discount' ? [['discountTest', 'Apply a suitable discount']] : [
      ['discountTest', 'IF Student THEN'], ['discount', '    Total ← Subtotal * 0.90'],
      ['priceElse', 'ELSE'], ['regular', '    Total ← Subtotal'], ['priceEnd', 'ENDIF']
    ])
  ];
  function recordPrice(r, quantity, student) {
    r.record('student', `Read Student as ${formatValue(student)}.`, { Student: student });
    const subtotal = quantity * 2500, total = student ? subtotal * 9 / 10 : subtotal;
    r.record('subtotal', `${quantity} × 25.00 gives ${money(subtotal)} before any discount.`, { Subtotal: subtotal / 100 });
    r.record('discountTest', `Student is ${formatValue(student)}. Choose one pricing branch.`);
    r.record(student ? 'discount' : 'regular', student ? `Pay 90% of ${money(subtotal)}: ${money(total)}.` : 'Keep the complete subtotal; no discount applies.', { Total: total / 100 });
    return total;
  }
  function refinement({ quantity = 2, student = true, detail = 'outline', missing = 'none', variant = 'charge', total = '45.00', paid = '50.00', places = 8, amount = '99.77', truncateFirst = false } = {}) {
    integer(quantity, 'Quantity', 1, 100); boolean(student, 'Student');
    choice(variant, ['charge', 'payment', 'points'], 'refinement task');
    choice(detail, ['goal', 'outline', 'operations'], 'detail level'); choice(missing, ['none', 'price', 'discount', 'output'], 'omitted rule');
    if (variant !== 'charge') {
      const isPayment = variant === 'payment';
      const rules = isPayment ? ['INPUT Paid', missing === 'price' ? 'Decide whether payment is sufficient' : 'IF Paid >= Total THEN', missing === 'discount' ? 'Update the sale appropriately' : 'Change ← Paid - Total; PlacesLeft ← PlacesLeft - Quantity', missing === 'output' ? 'Report the outcome appropriately' : 'Output confirmation, change and places on success; otherwise output insufficient payment']
        : ['Read the complete Amount', missing === 'price' ? 'Choose a suitable rate' : 'Choose Rate from original Amount: < 10 uses 5; <= 100 uses 7; otherwise 10', missing === 'discount' ? 'Use an appropriate whole-dollar value' : 'Discard the fractional part to obtain WholeDollars', 'Points ← WholeDollars * Rate', missing === 'output' ? 'Report appropriately' : 'Output Points'];
      if (!isPayment && truncateFirst) {
        [rules[1], rules[2]] = [rules[2], missing === 'price' ? 'Choose a suitable rate' : 'Changed order: choose Rate from WholeDollars, using the same band boundaries'];
      }
      const leaves = detail === 'goal' ? [isPayment ? 'Complete payment' : 'Award reward points'] : detail === 'outline' ? (isPayment ? ['Obtain payment', 'Check whether it is sufficient', 'Complete the sale or report failure'] : ['Obtain spending', 'Choose a rate', 'Determine earning units', 'Calculate and report points']) : rules;
      const ready = detail === 'operations' && missing === 'none';
      const unresolved = ready ? [] : [detail !== 'operations' ? 'The broad tasks still hide comparisons, calculations and output rules.' : missing === 'price' ? 'The condition and its boundaries have not been specified.' : missing === 'discount' ? 'The required calculation or state change is still unspecified.' : 'The required output is still unspecified.'];
      return { variant, leaves, ready, unresolved, run: ready ? isPayment ? payment({ quantity, places, total, paid }) : points({ amount, truncateFirst }) : null };
    }
    const code = [['quantity', 'INPUT Quantity'], ...priceCode(missing), ['due', missing === 'output' ? 'Report the result appropriately' : 'OUTPUT Total']];
    const leaves = detail === 'goal' ? ['Process an order'] : detail === 'outline' ? ['Obtain the quantity and discount status', 'Calculate the amount due', 'Report the amount due'] : code.map(([, line]) => line);
    const ready = detail === 'operations' && missing === 'none';
    const unresolved = detail === 'goal' ? ['The input, calculation, decision and output rules are unspecified.'] : detail === 'outline' ? ['The price and discount formula are still hidden inside “Calculate”. The final operations are not yet defined.'] : missing === 'none' ? [] : [missing === 'price' ? 'The subtotal has no stated unit price or multiplication rule.' : missing === 'discount' ? 'The discount condition and percentage are unspecified.' : 'The value to display is unspecified.'];
    if (!ready) return { variant, leaves, ready, unresolved, run: null };
    const r = recorder(code, { Quantity: null, Student: null, Subtotal: null, Total: null });
    r.record('quantity', `Read the requested ${quantity} tickets.`, { Quantity: quantity });
    const due = recordPrice(r, quantity, student);
    r.record('due', 'Display the amount due from the selected branch.', {}, [money(due)]);
    return { variant, leaves, ready, unresolved, run: r.finish({ moneyKeys: ['Subtotal', 'Total'] }) };
  }

  function ticket({ quantity = 2, places = 8, student = true, paid = '50.00' } = {}) {
    integer(quantity, 'Quantity'); integer(places, 'Places left', 0, 100); boolean(student, 'Student');
    const payment = cents(paid);
    const r = recorder([
      ['quantity', 'INPUT Quantity'], ['places', 'INPUT PlacesLeft'], ['available', 'IF (Quantity >= 1) AND (Quantity <= PlacesLeft) THEN'],
      ...priceCode().map(([id, line]) => [id, '    ' + line]), ['due', '    OUTPUT Total'],
      ['paid', '    INPUT Paid'], ['payment', '    IF Paid >= Total THEN'], ['change', '        Change ← Paid - Total'],
      ['stock', '        PlacesLeft ← PlacesLeft - Quantity'], ['confirmed', '        OUTPUT "Confirmed", Change, PlacesLeft'],
      ['paymentElse', '    ELSE'], ['unpaid', '        OUTPUT "Insufficient payment"'], ['paymentEnd', '    ENDIF'], ['quantityElse', 'ELSE'], ['unavailable', '    OUTPUT "Unavailable"'], ['quantityEnd', 'ENDIF']
    ], { Quantity: null, PlacesLeft: null, Student: null, Subtotal: null, Total: null, Paid: null, Change: null });
    r.record('quantity', `Read the requested ${quantity} tickets.`, { Quantity: quantity });
    r.record('places', `Read ${places} available places.`, { PlacesLeft: places });
    const available = quantity >= 1 && quantity <= places;
    r.record('available', `${quantity} >= 1 is ${formatValue(quantity >= 1)}; ${quantity} <= ${places} is ${formatValue(quantity <= places)}. AND gives ${formatValue(available)}.`);
    if (!available) {
      r.record('unavailable', 'The quantity fails the availability rule. Do not calculate a charge, read payment or change the stock.', {}, ['Unavailable']);
      return r.finish({ outcome: 'unavailable', placesLeft: places, moneyKeys: ['Subtotal', 'Total', 'Paid', 'Change'] });
    }
    const total = recordPrice(r, quantity, student);
    r.record('due', 'Display the amount due before asking for payment.', {}, [money(total)]);
    r.record('paid', `Read payment of ${money(payment)}.`, { Paid: payment / 100 });
    const enough = payment >= total;
    r.record('payment', `${money(payment)} >= ${money(total)} is ${formatValue(enough)}. Exact payment is sufficient.`);
    if (enough) {
      r.record('change', `${money(payment)} − ${money(total)} gives the change.`, { Change: (payment - total) / 100 });
      r.record('stock', `Payment succeeded. Only now reduce the stock: ${places} − ${quantity} = ${places - quantity}.`, { PlacesLeft: places - quantity });
      r.record('confirmed', 'After Confirmed, the first number is the change and the second is the remaining seat count.', {}, [`Confirmed ${money(payment - total)} ${places - quantity}`]);
    } else r.record('unpaid', 'Do not confirm or reduce the stock. The available places remain unchanged.', {}, ['Insufficient payment']);
    return r.finish({ outcome: enough ? 'confirmed' : 'unpaid', placesLeft: enough ? places - quantity : places, totalCents: total, changeCents: enough ? payment - total : null, moneyKeys: ['Subtotal', 'Total', 'Paid', 'Change'] });
  }
  function rider(height, swapped = false) {
    integer(height, 'Height', 0, 300);
    const [first, second] = swapped ? [100, 140] : [140, 100];
    const route = height < first ? 'stop' : height < second ? 'adult' : 'solo';
    return { first, second, route };
  }
  function parking(hours) {
    if (!Number.isFinite(hours) || hours < 1 || hours > 5) throw new RangeError('Choose a stay from 1 to 5 hours.');
    const whole = Math.floor(hours);
    const rate = hours > 3 ? 3 : 2;
    return { whole, rate, fee: whole * rate, early: whole * (whole > 3 ? 3 : 2) };
  }
  return { rider, parking, integer, cents, money, inputList, formatValue, moveStep, trace, condition, selection, loop, flowLoop, positiveLoop, twoStage, facts, purposes, abstraction, modules, payment, points, refinement, ticket };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = section9Models;
if (typeof window !== 'undefined') window.Section9Models = section9Models;

;
/* All activity state belongs to its own container; no network or code evaluation. */
(() => {
  'use strict';
  const M = window.Section9Models;
  const labs = [...document.querySelectorAll('[data-s9-lab]')];
  if (!M || !labs.length) return;
  const initial = new Map(labs.map(lab => [lab, lab.innerHTML]));
  const states = new WeakMap();
  const esc = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const find = (lab, role) => lab.querySelector(`[data-s9-role="${role}"]`);
  const value = (lab, role) => find(lab, role)?.value;
  const checked = (lab, role) => Boolean(find(lab, role)?.checked);
  const numeric = (lab, role) => {
    const raw = value(lab, role);
    if (typeof raw !== 'string' || !raw.trim()) throw new RangeError('Complete the number fields before stepping.');
    return Number(raw);
  };
  const state = lab => states.get(lab);
  const status = (lab, text) => { find(lab, 'status').textContent = text; };
  const table = (caption, headings, rows) => `<div class="s9-lab-table" tabindex="0" role="region" aria-label="${esc(caption)}"><table><caption>${esc(caption)}</caption><thead><tr>${headings.map(heading => `<th scope="col">${esc(heading)}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${row.map((cell, index) => index ? `<td>${esc(cell)}</td>` : `<th scope="row">${esc(cell)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  function hide(lab) {
    const output = find(lab, 'output');
    output.hidden = true;
    output.innerHTML = '';
    states.set(lab, { step: -1, run: null });
    lab.querySelectorAll('[data-s9-action="previous"]').forEach(button => { button.disabled = true; });
    lab.querySelectorAll('[data-s9-action="next"]').forEach(button => { button.disabled = false; });
  }
  function show(lab, html) {
    const output = find(lab, 'output');
    output.innerHTML = html;
    output.hidden = false;
  }
  const loopInputs = { for: '2, 3, 1', conditional: '2, -1, 3', while: '2, 3, 0', repeat: '0, -2, 3' };
  const allowedVariants = {
    abstraction: ['availability', 'charge', 'poster'], trace: ['ipo', 'assignment', 'selection'], conditions: ['quantity', 'logic'], loops: ['for', 'conditional', 'while', 'repeat'],
    representations: ['selection', 'quantity', 'sequence', 'loop', 'two-stage'], modules: ['return', 'display'], refinement: ['charge', 'payment', 'points'], ticket: ['complete']
  };
  function configure(lab, first = false) {
    const kind = lab.dataset.s9Lab;
    if (first && lab.dataset.variant && !allowedVariants[kind]?.includes(lab.dataset.variant)) throw new RangeError(`Unknown ${kind} activity variant: ${lab.dataset.variant}.`);
    const variant = find(lab, 'variant');
    if (first && variant && [...variant.options].some(option => option.value === lab.dataset.variant)) variant.value = lab.dataset.variant;
    if (kind === 'trace') lab.querySelector('[data-s9-option="student"]').hidden = value(lab, 'variant') !== 'selection';
    if (kind === 'conditions') find(lab, 'target').textContent = value(lab, 'operator') === 'NOT' ? 'Reject' : 'Fits';
    if (kind === 'loops') {
      const current = value(lab, 'variant');
      if (first) {
        if (lab.dataset.mode && !['positive', 'sentinel'].includes(lab.dataset.mode)) throw new RangeError('Unknown REPEAT task.');
        if (lab.dataset.mode) find(lab, 'repeatMode').value = lab.dataset.mode;
        find(lab, 'values').value = lab.dataset.values ?? loopInputs[current];
      }
      lab.querySelector('[data-s9-option="reverse"]').hidden = !['while', 'repeat'].includes(current);
      lab.querySelector('[data-s9-option="reset-inside"]').hidden = !['for', 'conditional'].includes(current);
      lab.querySelector('[data-s9-option="repeat-mode"]').hidden = current !== 'repeat';
      const positive = current === 'repeat' && value(lab, 'repeatMode') === 'positive';
      find(lab, 'loop-intro').textContent = positive ? 'Try a sequence of whole-number attempts. Follow each input and the test that accepts the first positive quantity.' : 'Supply a short input sequence. Follow the loop control, the current input and the running total.';
      find(lab, 'loop-predict').textContent = positive ? 'Predict: How many attempts will be made? Which quantity will be accepted?' : 'Predict: How often will the body execute? Which values contribute to Total?';
      find(lab, 'loop-note').textContent = ['for', 'conditional'].includes(current)
        ? 'The number of supplied inputs sets the FOR limit. Use 1–8 whole numbers. Compare a zero, a positive value and a negative value.'
        : positive ? 'Use whole-number attempts, ending with a positive quantity. UNTIL Quantity > 0 tests after input and stops on TRUE. Reversing it produces a different result.' : 'Use non-negative quantities and a final 0. WHILE tests before its body; REPEAT tests after its body. A missing next input pauses this model.';
    }
    if (kind === 'representations') {
      if (first) find(lab, 'view').value = 'both';
      const variantName = value(lab, 'variant');
      find(lab, 'quantity').closest('label').hidden = ['loop', 'two-stage'].includes(variantName);
      find(lab, 'places').closest('label').hidden = variantName !== 'quantity';
      lab.querySelector('[data-s9-option="student"]').hidden = variantName !== 'selection';
      find(lab, 'values').closest('label').hidden = !['loop', 'two-stage'].includes(variantName);
      if (first) find(lab, 'values').value = lab.dataset.values ?? (variantName === 'two-stage' ? '0, 5, 27, 4, 27, 0' : '2, 3, 1');
    }
    if (kind === 'abstraction') {
      if (first && Object.hasOwn(M.purposes, lab.dataset.variant)) find(lab, 'purpose').value = lab.dataset.variant;
      find(lab, 'purpose-note').textContent = value(lab, 'purpose') === 'poster'
        ? 'The poster shows the event name and ticket price on a coloured background. Which facts must you keep?'
        : 'Select the facts needed for the chosen purpose.';
    }
    if (kind === 'modules' && first && ['return', 'display'].includes(lab.dataset.variant)) find(lab, 'mode').value = lab.dataset.variant;
    if (kind === 'refinement') {
      const task = value(lab, 'variant');
      if (first) find(lab, 'detail').value = 'outline';
      lab.querySelector('[data-s9-option="charge-fields"]').hidden = task === 'points';
      lab.querySelector('[data-s9-option="student"]').hidden = task !== 'charge';
      lab.querySelector('[data-s9-option="payment-fields"]').hidden = task !== 'payment';
      lab.querySelector('[data-s9-option="points-fields"]').hidden = task !== 'points';
    }
  }
  function reset(lab) {
    lab.innerHTML = initial.get(lab);
    configure(lab, true);
    hide(lab);
    status(lab, 'Experiment restarted. Predict before revealing a step.');
  }
  function buildRun(lab) {
    const kind = lab.dataset.s9Lab;
    if (kind === 'trace') return M.trace({ quantity: numeric(lab, 'quantity'), student: checked(lab, 'student'), variant: value(lab, 'variant'), earlyOutput: checked(lab, 'earlyOutput') });
    if (kind === 'conditions') return M.condition({ quantity: numeric(lab, 'quantity'), places: numeric(lab, 'places'), operator: value(lab, 'operator'), inclusive: value(lab, 'boundary') === 'inclusive' });
    if (kind === 'loops') return M.loop({ values: value(lab, 'values'), variant: value(lab, 'variant'), reversed: checked(lab, 'reversed'), resetInside: checked(lab, 'resetInside'), mode: value(lab, 'repeatMode') });
    if (kind === 'representations') {
      const variant = value(lab, 'variant');
      if (variant === 'quantity') return M.selection({ quantity: numeric(lab, 'quantity'), places: numeric(lab, 'places') });
      if (variant === 'selection') return M.trace({ quantity: numeric(lab, 'quantity'), student: checked(lab, 'student'), variant: 'selection' });
      if (variant === 'sequence') return M.trace({ quantity: numeric(lab, 'quantity') });
      if (variant === 'two-stage') return M.twoStage({ values: value(lab, 'values') });
      if (variant === 'loop') return M.flowLoop({ values: value(lab, 'values') });
      throw new RangeError('Unknown representation algorithm.');
    }
    if (kind === 'modules') return M.modules({ quantity: numeric(lab, 'quantity'), unitPrice: value(lab, 'price'), student: checked(lab, 'student'), mode: value(lab, 'mode') });
    if (kind === 'ticket') return M.ticket({ quantity: numeric(lab, 'quantity'), places: numeric(lab, 'places'), student: checked(lab, 'student'), paid: value(lab, 'paid') });
    throw new RangeError('This activity uses its Check button.');
  }
  function codeMarkup(run, current) {
    return `<div class="s9-lab-code" tabindex="0" role="region" aria-label="Algorithm statements"><pre>${run.code.map(line => `<span class="s9-code-line" data-current="${line.id === current}"${line.id === current ? ' aria-current="step"' : ''}>${esc(line.text)}</span>`).join('\n')}</pre></div>`;
  }
  function graph(lab, run, current) {
    const variant = value(lab, 'variant');
    const marker = `s9-arrow-${labs.indexOf(lab)}`;
    const active = ({ waiting: 'first', collectEnd: 'collectTest' })[current] ?? current;
    const node = (id, x, y, lines, shape = 'box', width = 300, height = 66) => {
      const outline = shape === 'diamond' ? `<polygon points="${x},${y - height / 2} ${x + width / 2},${y} ${x},${y + height / 2} ${x - width / 2},${y}"/>`
        : shape === 'io' ? `<polygon points="${x - width / 2 + 20},${y - height / 2} ${x + width / 2},${y - height / 2} ${x + width / 2 - 20},${y + height / 2} ${x - width / 2},${y + height / 2}"/>`
        : `<rect x="${x - width / 2}" y="${y - height / 2}" width="${width}" height="${height}" rx="${['start', 'end', 'finish'].includes(id) ? height / 2 : 0}"/>`;
      return `<g class="s9-flow-node" data-current="${id === active}" fill="${id === active ? '#fff2bf' : '#edf5f7'}" stroke="${id === active ? '#865700' : '#345b70'}" stroke-width="${id === active ? 4 : 2}">${outline}<text text-anchor="middle" fill="#153047" stroke="none" font-family="Arial, sans-serif" font-size="21">${lines.map((line, index) => `<tspan x="${x}" y="${y + 7 + (index - (lines.length - 1) / 2) * 26}">${esc(line)}</tspan>`).join('')}</text></g>`;
    };
    const edge = (path, label = '', x = 0, y = 0) => `<path d="${path}" fill="none" stroke="#345b70" stroke-width="3" marker-end="url(#${marker})"/>${label ? `<text x="${x}" y="${y}" fill="#153047" font-size="22" font-family="Arial, sans-serif">${label}</text>` : ''}`;
    let elements;
    if (variant === 'two-stage') elements = [
      edge('M260 60V107'), edge('M260 173V215'), edge('M90 270H40V140H120', 'No', 53, 247), edge('M430 270H580V100H700', 'Yes', 478, 250),
      edge('M840 133V187'), edge('M840 253V300'), edge('M840 410V437', 'Yes', 860, 432), edge('M840 503V552'), edge('M710 585H600V355H670'), edge('M1010 355H1110V437', 'No', 1053, 338), edge('M1110 503V590'),
      node('start', 260, 40, ['START'], 'box', 180, 40), node('first', 260, 140, ['INPUT Value'], 'io'), node('gate', 260, 270, ['Value = 27?'], 'diamond', 340, 110),
      node('init', 840, 100, ['Total ← 0'], 'box', 280), node('collectInput', 840, 220, ['INPUT Value'], 'io', 280), node('collectTest', 840, 355, ['Value <> 0?'], 'diamond', 340, 110), node('add', 840, 470, ['Total ←', 'Total + Value'], 'box', 240), node('more', 840, 585, ['INPUT Value'], 'io', 280), node('output', 1110, 470, ['OUTPUT', 'Total'], 'io', 160), node('finish', 1110, 610, ['END'], 'box', 160, 40)
    ].join('');
    else if (variant === 'selection') elements = [
      edge('M430 50V80'), edge('M430 130V160'), edge('M430 210V240'), edge('M430 290V315'), edge('M290 365H200V445', 'Yes', 221, 346), edge('M570 365H685V530H560', 'No', 607, 347),
      edge('M200 505V530H300'), '<path d="M300 530H560" stroke="#345b70" stroke-width="3"/>',
      edge('M430 530V560'), edge('M430 620V660'),
      `<circle class="s9-flow-node" data-current="${active === 'endif'}" cx="430" cy="530" r="${active === 'endif' ? 9 : 4}" stroke="#345b70" stroke-width="2" fill="${active === 'endif' ? '#fff2bf' : '#345b70'}"/>`,
      node('start', 430, 30, ['START'], 'box', 180, 40), node('input', 430, 105, ['INPUT Quantity'], 'io', 300, 50), node('cost', 430, 185, ['Total ← Quantity * 25.00'], 'box', 390, 50), node('student', 430, 265, ['INPUT Student'], 'io', 300, 50), node('test', 430, 365, ['Student?'], 'diamond', 280, 100), node('discount', 200, 475, ['Total ← Total * 0.90'], 'box', 340, 60), node('output', 430, 590, ['OUTPUT Total'], 'io', 300, 60), node('finish', 430, 680, ['END'], 'box', 180, 40)
    ].join('');
    else if (variant === 'quantity') elements = [
      edge('M430 55V107'), edge('M430 173V220'), edge('M210 285H185V427', 'Yes', 137, 376), edge('M650 285H675V427', 'No', 696, 376), edge('M185 493V600H280'), edge('M675 493V600H580'),
      node('start', 430, 35, ['START'], 'box', 180, 40), node('input', 430, 140, ['INPUT Quantity'], 'io'), node('test', 430, 285, ['Quantity >= 1 AND', 'Quantity <= PlacesLeft'], 'diamond', 440, 130), node('yes', 185, 460, ['OUTPUT "Accepted"'], 'io'), node('no', 675, 460, ['OUTPUT "Rejected"'], 'io'), node('end', 430, 600, ['END'])
    ].join('');
    else if (variant === 'sequence') elements = [
      edge('M430 55V117'), edge('M430 183V257'), edge('M430 323V397'), edge('M430 463V540'), node('start', 430, 35, ['START'], 'box', 180, 40), node('input', 430, 150, ['INPUT Quantity'], 'io'), node('cost', 430, 290, ['Total ← Quantity * 25.00'], 'box', 400), node('output', 430, 430, ['OUTPUT Total'], 'io'), node('finish', 430, 560, ['END'], 'box', 180, 40)
    ].join('');
    else elements = [
      edge('M300 55V82'), edge('M300 148V182'), edge('M300 248V285'), edge('M300 405V442', 'Yes', 322, 429), edge('M300 508V552'), edge('M300 618V652'), edge('M150 685H45V345H120'), edge('M480 345H685V442', 'No', 577, 330), edge('M685 508V580'),
      node('start', 300, 35, ['START'], 'box', 180, 40), node('init', 300, 115, ['Total ← 0']), node('index', 300, 215, ['Index ← 1']), node('test', 300, 345, [`Index <= ${run.inputsRead}?`], 'diamond', 360, 120), node('input', 300, 475, ['INPUT Quantity'], 'io'), node('add', 300, 585, ['Total ← Total + Quantity'], 'box', 380), node('next', 300, 685, ['Index ← Index + 1']), node('output', 685, 475, ['OUTPUT Total'], 'io'), node('finish', 685, 600, ['END'], 'box', 180, 40)
    ].join('');
    return `<div class="s9-lab-flow" tabindex="0" role="region" aria-label="Flowchart; use horizontal scrolling on a narrow display"><svg viewBox="0 0 ${variant === 'two-stage' ? '1200 700' : '860 750'}"${variant === 'two-stage' ? ' class="s9-flow-wide"' : ''} role="img" aria-label="The same algorithm as a flowchart; the current operation is highlighted"><defs><marker id="${marker}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#345b70"/></marker></defs>${elements}</svg></div>`;
  }
  function english(lab, run, current) {
    const variant = value(lab, 'variant');
    const descriptions = variant === 'two-stage' ? { waiting: 'Repeat input until the start signal appears.', first: 'Read a value without adding it.', gate: 'Stop waiting only when the value is 27.', init: 'After the waiting loop, set the total to zero.', collectInput: 'Read a new value after the first 27.', collectTest: 'While this value is not zero, process it.', add: 'Add the value to the total; a later 27 is ordinary data.', more: 'Read the next value.', collectEnd: 'Return to the condition that checks for zero.', output: 'Display the final total.' } : variant === 'quantity' ? {
      input: 'Read the number of tickets requested.', test: 'Check that the quantity is at least one and no more than the available places.', yes: 'If it fits both limits, display Accepted.', else: 'Otherwise, take the alternative path.', no: 'If it does not fit both limits, display Rejected.', end: 'Continue after the decision.'
    } : ['sequence', 'selection'].includes(variant) ? { input: 'Read the requested quantity.', cost: 'Multiply the quantity by the ticket price of 25.00 and store the total.', student: 'Read whether the student discount applies.', test: 'If Student is true, apply the discount.', discount: 'Replace Total with 90% of its current value.', endif: 'Continue after the decision.', output: 'Display the total.' }
      : { init: 'Set the running total to zero.', index: 'Set the input index to one.', test: `While the index is no more than ${run.inputsRead}, execute the body.`, input: 'Read the next quantity.', add: 'Add that quantity to the running total.', next: 'Increase the index by one.', endwhile: 'Return to the condition.', output: 'Display the final total after the loop finishes.' };
    return `<ol class="s9-english-steps">${run.code.map(line => `<li class="s9-code-line" data-current="${line.id === current}">${esc(descriptions[line.id] ?? line.text)}</li>`).join('')}</ol>`;
  }
  function draw(lab, followCurrent = false) {
    const current = state(lab);
    const { step, run } = current;
    current.scroll ??= {};
    for (const [name, selector] of [['flow', '.s9-lab-flow'], ['code', '.s9-lab-code']]) {
      const panel = find(lab, 'output').querySelector(selector);
      if (panel) current.scroll[name] = { left: panel.scrollLeft, top: panel.scrollTop };
    }
    lab.querySelector('[data-s9-action="previous"]').disabled = step < 0;
    lab.querySelector('[data-s9-action="next"]').disabled = step >= run.frames.length - 1;
    if (step < 0) { lab.querySelector('.lab-tools details').open = true; find(lab, 'output').hidden = true; status(lab, 'Back at the prediction. No result is revealed.'); return; }
    const frame = run.frames[step];
    const setup = lab.querySelector('.lab-tools details');
    if (followCurrent) setup.open = false;
    lab.querySelector('.lab-inputs').textContent = [...setup.querySelectorAll('input,select')]
      .filter(input => !input.closest('[hidden]') && input !== find(lab, 'view'))
      .map(input => input.type === 'checkbox' ? input.checked ? input.parentElement.textContent.trim() : '' :
        input.tagName === 'SELECT' ? input.selectedOptions[0].textContent :
        input.parentElement.firstChild.textContent.trim().replace(/, separated by commas$/, '') + ' ' + input.value)
      .filter(Boolean).join(' · ');
    const keys = [...new Set(run.frames.slice(0, step + 1).flatMap(f => Object.keys(f.variables)))];
    const valueOf = (key, value) => value == null ? '—' : run.moneyKeys?.includes(key) ? Number(value).toFixed(2) : M.formatValue(value);
    const from = Math.max(0, step - 4);
    const history = run.frames.slice(from, step + 1).map((item, i) => [from + i + 1, ...keys.map(key => valueOf(key, item.variables[key]))]);
    const transpose = keys.length > 4;
    const trace = transpose ? table('Trace · — means unassigned', ['Step', ...history.slice(-3).map(row => row[0])],
      keys.map((key,i) => [key, ...history.slice(-3).map(row => row[i+1])]))
      : table('Trace · — means unassigned', ['Step', ...keys], history);
    const representation = lab.dataset.s9Lab === 'representations';
    const view = representation ? value(lab, 'view') : 'code';
    const display = representation
      ? `<div class="s9-lab-grid s9-representation-grid" data-view="${view}">${['both', 'code'].includes(view) ? codeMarkup(run, frame.node) : ''}${['both', 'flow'].includes(view) ? graph(lab, run, frame.node) : ''}${view === 'english' ? english(lab, run, frame.node) : ''}</div>`
      : codeMarkup(run, frame.node);
    let summary = '';
    if (step === run.frames.length - 1 && lab.dataset.s9Lab === 'conditions') {
      const feedback = run.result === run.correct ? 'Matches this input. Try another boundary.' : 'Counterexample. The expression gives the wrong value.';
      summary = `<p class="s9-lab-note">The request should be ${run.fits ? 'accepted' : 'rejected'}, so <strong>${run.target} should be ${M.formatValue(run.correct)}</strong>. ${feedback}</p>`;
    }
    if (step === run.frames.length - 1 && ['loops', 'representations'].includes(lab.dataset.s9Lab) && run.iterations !== undefined) summary += `<p class="s9-lab-note">${run.iterations} body ${run.iterations === 1 ? 'entry' : 'entries'}; ${run.inputsRead} ${run.inputsRead === 1 ? 'input' : 'inputs'} read. ${run.waiting ? 'Paused: another input is required.' : 'Execution finished.'}</p>`;
    show(lab, `<p class="s9-step-reason">${esc(frame.explanation)}</p><div class="s9-lab-grid s9-combined">${display}<section class="lab-trace${transpose ? ' is-compact' : ''}">${trace}<p class="s9-output-console"><strong>Output</strong>  ${frame.output.length ? frame.output.map(esc).join('<br>') : 'No output yet'}</p>${summary}</section></div>`);
    status(lab, `Step ${step + 1} / ${run.frames.length} · ${frame.statement}`);
    if (lab.querySelector('.s9-lab-flow')) {
      const chart = document.createElement('button');
      chart.type = 'button';
      chart.textContent = 'Full chart';
      chart.className = 'chart-open';
      chart.addEventListener('click',() => {
        const source = lab.querySelector('.s9-lab-flow');
        const diagram = source.querySelector('svg');
        const [left,top] = [source.scrollLeft,source.scrollTop];
        const dialog = document.createElement('dialog');
        dialog.className = 'p2-flow-dialog';
        dialog.setAttribute('aria-label', 'Flowchart at step ' + (step + 1));
        dialog.innerHTML = '<header><strong></strong><button type="button">Enlarge</button><button type="button">Close</button></header><div></div>';
        dialog.querySelector('strong').textContent = frame.statement;
        const [zoom,close] = dialog.querySelectorAll('button');
        zoom.onclick = () => { zoom.textContent = dialog.classList.toggle('magnified') ? 'Fit' : 'Enlarge'; };
        close.onclick = () => dialog.close();
        dialog.addEventListener('close',() => {
          source.append(diagram);
          source.scrollTo(left,top);
          dialog.remove();
          chart.focus({preventScroll:true});
        });
        dialog.querySelector('div').append(diagram);
        document.body.append(dialog);
        dialog.showModal();
      });
      find(lab,'status').append(chart);
    }
    const previous = step ? run.frames[step - 1].variables : run.initial;
    lab.querySelectorAll(transpose ? '.lab-trace tbody td:last-child' : '.lab-trace tr:last-child td').forEach((td, index) => {
      const key = keys[index];
      if (previous[key] !== frame.variables[key]) td.classList.add('is-changed');
    });
    const renderToken = (current.renderToken ?? 0) + 1;
    current.renderToken = renderToken;
    requestAnimationFrame(() => {
      if (state(lab) !== current || current.renderToken !== renderToken || find(lab, 'output').hidden) return;
      for (const [name, selector] of [['flow', '.s9-lab-flow'], ['code', '.s9-lab-code']]) {
        const panel = find(lab, 'output').querySelector(selector);
        const saved = current.scroll[name];
        if (panel && saved) panel.scrollTo({ ...saved, behavior: 'instant' });
      }
      // A representation switch preserves its position. Only an executed step follows a node.
      if (!followCurrent) return;
      for (const target of lab.querySelectorAll('.s9-flow-node[data-current="true"],.s9-code-line[data-current="true"]')) {
        const panel = target.closest('.s9-lab-flow, .s9-lab-code, .s9-english-steps');
        if (panel) {
          const item = target.getBoundingClientRect();
          const box = panel.getBoundingClientRect();
          panel.scrollTo({ left: panel.scrollLeft + item.left + item.width / 2 - box.left - panel.clientWidth / 2, top: panel.scrollTop + item.top + item.height / 2 - box.top - panel.clientHeight / 2, behavior: 'instant' });
        }
      }
    });
  }
  function calculation({ variant, run }) {
    const charge = variant === 'charge';
    const note = charge ? '<p>Follow the line numbers above. Only the selected branch runs.</p>' : '';
    const lines = run.frames.map(frame => {
      const number = charge ? ` value="${run.code.findIndex(line => line.id === frame.node) + 1}"` : '';
      return `<li${number}><code>${esc(frame.statement)}</code><p>${esc(frame.explanation)}</p></li>`;
    });
    return `${note}<ol>${lines.join('')}</ol>`;
  }
  function reveal(lab) {
    if (lab.dataset.s9Lab === 'abstraction') {
      const result = M.abstraction({ purpose: value(lab, 'purpose'), selected: [...lab.querySelectorAll('[data-s9-fact]:checked')].map(input => input.dataset.s9Fact) });
      show(lab, `${result.rows.length ? table('Your selected model', ['Information', 'Value', 'Role'], result.rows) : '<p>No information has been selected.</p>'}<p><strong>${esc(result.result)}</strong></p><p>${esc(result.explanation)}</p><p>${result.extra.length ? `Unnecessary for this purpose: ${result.extra.map(key => esc(M.facts[key].label)).join(', ')}. Removing these makes the model smaller without losing its required answer.` : 'No selected item is unnecessary for this purpose.'}</p>`);
      status(lab, result.sufficient ? 'The model keeps enough information for this purpose. Try changing its purpose.' : 'Essential information is missing. Add it and check again.');
    } else if (lab.dataset.s9Lab === 'refinement') {
      const variant = value(lab, 'variant');
      const result = M.refinement({ variant, quantity: variant === 'points' ? 2 : numeric(lab, 'quantity'), student: checked(lab, 'student'), detail: value(lab, 'detail'), missing: value(lab, 'missing'), places: variant === 'payment' ? numeric(lab, 'places') : 8, total: value(lab, 'total'), paid: value(lab, 'paid'), amount: value(lab, 'amount'), truncateFirst: checked(lab, 'truncateFirst') });
      const comparison = result.ready && variant === 'points' && checked(lab, 'truncateFirst') ? `<p>The stated rules give <strong>${result.run.correctPoints}</strong> points. ${result.run.correctPoints === result.run.calculatedPoints ? 'This example does not expose the changed order; try 100.50.' : 'The changed order selects the wrong band for this amount.'}</p>` : '';
      show(lab, `<h4>Current steps of the solution</h4><ol>${result.leaves.map(leaf => `<li><code>${esc(leaf)}</code></li>`).join('')}</ol><p><strong>${result.ready ? 'Each operation is now defined.' : 'More refinement is needed.'}</strong></p>${result.unresolved.map(text => `<p>${esc(text)}</p>`).join('')}${result.ready ? `<p>Result for these inputs: <strong>${esc(result.run.frames.at(-1).output.at(-1))}</strong>.</p>${comparison}<details><summary>Follow the calculation</summary>${calculation(result)}</details>` : '<p>A result is not computed while a rule remains unspecified.</p>'}`);
      if (variant === 'charge' && result.ready) {
        const trace = find(lab, 'output').querySelector('details');
        trace.ontoggle = () => { if (trace.open) trace.scrollIntoView({block: 'nearest'}); };
      }
      status(lab, result.ready ? 'This refinement can be implemented using the stated rules.' : 'Inspect the unresolved operation before adding detail.');
    }
  }
  function changed(lab, target) {
    if (target !== find(lab, 'view')) lab.querySelector('.lab-inputs')?.replaceChildren();
    if (target === find(lab, 'view') && state(lab)?.run && state(lab).step >= 0) { draw(lab); return; }
    if (lab.dataset.s9Lab === 'loops' && target === find(lab, 'variant')) find(lab, 'values').value = loopInputs[value(lab, 'variant')];
    if (lab.dataset.s9Lab === 'loops' && target === find(lab, 'repeatMode')) find(lab, 'values').value = value(lab, 'repeatMode') === 'positive' ? '0, -2, 3' : '2, 3, 0';
    if (lab.dataset.s9Lab === 'representations' && target === find(lab, 'variant')) find(lab, 'values').value = value(lab, 'variant') === 'two-stage' ? '0, 5, 27, 4, 27, 0' : '2, 3, 1';
    hide(lab);
    configure(lab);
    status(lab, 'Inputs changed. The earlier result is cleared. Predict again.');
  }
  labs.forEach(lab => {
    try { configure(lab, true); } catch (error) {
      hide(lab);
      status(lab, error.message);
      lab.querySelectorAll('button').forEach(button => { button.disabled = true; });
      return;
    }
    hide(lab);
    lab.addEventListener('input', event => { if (event.target.matches('input, select')) changed(lab, event.target); });
    lab.addEventListener('change', event => { if (event.target.matches('input, select')) changed(lab, event.target); });
    lab.addEventListener('click', event => {
      const button = event.target.closest('[data-s9-action]');
      if (!button || !lab.contains(button)) return;
      const action = button.dataset.s9Action;
      try {
        if (action === 'reset') { reset(lab); return; }
        if (action.startsWith('case-')) {
          const places = numeric(lab, 'places');
          M.integer(places, 'Places left', 0, 100);
          find(lab, 'quantity').value = action === 'case-zero' ? 0 : action === 'case-last' ? places : places + 1;
          changed(lab, find(lab, 'quantity')); return;
        }
        if (action.startsWith('payment-')) {
          const quantity = numeric(lab, 'quantity');
          M.integer(quantity, 'Quantity', 1, 100);
          const amount = quantity * (checked(lab, 'student') ? 2250 : 2500);
          find(lab, 'paid').value = M.money(action === 'payment-less' ? amount - 1 : amount);
          changed(lab, find(lab, 'paid')); return;
        }
        if (action === 'reveal') { reveal(lab); return; }
        if (['next', 'previous'].includes(action)) {
          const current = state(lab);
          if (!current.run) current.run = buildRun(lab);
          current.step = M.moveStep(current.step, action, current.run.frames.length);
          draw(lab, true);
        }
      } catch (error) {
        hide(lab);
        status(lab, error instanceof Error ? error.message : 'Check the inputs and try again.');
      }
    });
  });
})();

// The short demonstrations use the same chapter models as the longer trace activities.
(() => {
  const model = window.Section9Models;
  for (const root of document.querySelectorAll('.s9-gates')) {
    const height = root.querySelector('select');
    const status = root.querySelector('[role=status]');
    const button = key => root.querySelector(`[data-gate="${key}"]`);
    let swapped = false;
    function draw(reveal) {
      const { first, second, route } = model.rider(Number(height.value), swapped);
      root.querySelector('[data-route="first"] text').textContent = 'Height >= ' + first;
      root.querySelector('[data-route="second"] text').textContent = 'Height >= ' + second;
      const path = route === 'stop' ? ['first', route] : ['first', 'second', route];
      for (const part of root.querySelectorAll('[data-route]')) {
        part.classList.toggle('traced', reveal && path.includes(part.dataset.route));
      }
      button('swap').textContent = swapped ? 'Restore original tests' : 'Swap the tests';
      if (!reveal) {
        status.textContent = 'Predict the message for ' + height.value + '. Does the second decision run?';
        return;
      }
      const answer = {stop:'Stop', adult:'Adult', solo:'Solo'}[route];
      const tests = route === 'stop' ? 'No. The second test is skipped.' : 'Yes, then ' + (route === 'adult' ? 'No.' : 'Yes.');
      status.textContent = tests + ' Output “' + answer + '”. Does this match the rule?';
    }
    height.addEventListener('change', () => draw(false));
    button('run').addEventListener('click', () => draw(true));
    button('swap').addEventListener('click', () => { swapped = !swapped; draw(false); });
    button('reset').addEventListener('click', () => { height.value = '120'; swapped = false; draw(false); });
  }
  for (const root of document.querySelectorAll('.s9-parking')) {
    const input = root.querySelector('input');
    const result = root.querySelector('.s9-meter output');
    const prompt = result.textContent;
    function update(show) {
      const hours = Number(input.value);
      const { whole, rate, fee, early } = model.parking(hours);
      root.querySelector('label output').value = hours.toFixed(1);
      root.querySelector('.s9-meter div b').textContent = hours.toFixed(1) + ' h';
      root.querySelectorAll('.s9-hours i').forEach((part, i) => {
        part.style.width = Math.round(100 * Math.max(0, Math.min(1, hours - i))) + '%';
      });
      result.value = show ? `${whole} × ${rate} = ${fee}. ${fee === early ? 'Try a time just above 3 hours.' : 'Choosing the rate after discarding the fraction would give ' + early + '.'}` : prompt;
    }
    input.addEventListener('input', () => update(false));
    root.querySelector('[data-bill="show"]').addEventListener('click', () => update(true));
    root.querySelector('[data-bill="reset"]').addEventListener('click', () => { input.value = '3.5'; update(false); });
  }
})();

// One show and a pooled venue have different availability rules.
(() => {
  const demo = document.querySelector('.s9-shows');
  if (!demo) return;
  const show = demo.querySelector('[name=show]'), tickets = demo.querySelector('[name=tickets]');
  const rows = [...demo.querySelectorAll('[data-show]')], status = demo.querySelector('[role=status]');
  const prompt = status.textContent;
  function predict() {
    rows.forEach(row => row.classList.toggle('selected', row.dataset.show === show.value));
    status.textContent = prompt;
  }
  demo.onchange = predict;
  demo.querySelector('[data-seat=check]').onclick = () => {
    const free = row => row.querySelectorAll('i:empty').length;
    const requested = Number(tickets.value);
    const places = free(rows.find(r => r.dataset.show === show.value));
    const total = rows.reduce((sum,row) => sum + free(row),0);
    const result = n => requested <= n ? 'Accept' : 'Reject';
    const reason = result(total) !== result(places) ? 'Seats in A cannot be used for B.' : 'Can this model tell you which seat to take?';
    status.textContent = 'Show ' + show.value + ': ' + requested + ' requested, ' + places + ' free. ' + result(places) + '. Venue total: ' + result(total) + '. ' + reason;
  };
  demo.querySelector('[data-seat=reset]').onclick = () => {
    show.value = 'A';
    tickets.value = '2';
    predict();
  };
  predict();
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
